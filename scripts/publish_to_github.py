# -*- coding: utf-8 -*-
"""Publish new local commits to GitHub through the Git Data API.

Why this exists: on some networks github.com:443 is unreachable for git
smart-HTTP while api.github.com works. This script appends commits (with the
original author/committer dates and messages) to the remote `main` branch.

State is kept in .git/diffpair_publish_state.json so the next run only uploads
new commits. Use `--full` only when bootstrapping a fresh repository.

Usage:
    python scripts/publish_to_github.py            # publish new commits
    python scripts/publish_to_github.py --dry-run  # show what would upload
"""
import argparse
import base64
import json
import os
import subprocess
import time
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

REPO = os.environ.get("DIFFPAIR_GITHUB_REPO", "sdaagsg/impedance-matching-assistant")
ROOT = Path(__file__).resolve().parent.parent
STATE = ROOT / ".git" / "diffpair_publish_state.json"
SKIP_PREFIXES = ("pip-",)


def run(*args, binary=False):
    p = subprocess.run(args, cwd=str(ROOT), capture_output=True)
    if p.returncode != 0:
        raise RuntimeError(f"{args}: {p.stderr.decode('utf-8', 'replace')[:500]}")
    return p.stdout if binary else p.stdout.decode("utf-8", "replace")


def token():
    p = subprocess.run(
        ["git", "-c", "credential.helper=wincred", "credential", "fill"],
        input="protocol=https\nhost=github.com\n\n",
        text=True, capture_output=True, timeout=20,
    )
    for line in p.stdout.splitlines():
        if line.startswith("password="):
            return line.split("=", 1)[1]
    raise RuntimeError("no GitHub credential found in Windows Credential Manager")


TOKEN = token()


def upload_release_asset(upload_url_template, path):
    # upload_url comes as https://uploads.github.com/...{?name,label}
    base = upload_url_template.split("{", 1)[0]
    url = base + "?name=" + urllib.parse.quote(path.name)
    raw = path.read_bytes()
    req = urllib.request.Request(url, data=raw, method="POST", headers={
        "Authorization": "Bearer " + TOKEN,
        "User-Agent": "diffpair-inspector-publisher",
        "Accept": "application/vnd.github+json",
        "Content-Type": "application/octet-stream",
        "Content-Length": str(len(raw)),
        "Connection": "close",
    })
    with urllib.request.urlopen(req, timeout=120) as r:
        if r.status not in (201, 202):
            raise RuntimeError(f"asset upload HTTP {r.status}")


def api(method, path, payload=None, retries=5, timeout=60, raw_status=False):
    url = "https://api.github.com" + path
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    for attempt in range(retries):
        req = urllib.request.Request(
            url, data=data, method=method,
            headers={
                "Authorization": "Bearer " + TOKEN,
                "User-Agent": "diffpair-inspector-publisher",
                "Accept": "application/vnd.github+json",
                "Content-Type": "application/json",
                "Connection": "close",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                body = r.read()
                status = r.status
            if raw_status:
                return status, (json.loads(body) if body else {})
            return json.loads(body) if body else {}
        except urllib.error.HTTPError as e:
            text = e.read().decode("utf-8", "replace")
            if raw_status and e.code == 404:
                return 404, text
            if e.code in (403, 429, 500, 502, 503, 504) and attempt < retries - 1:
                wait = min(60, 5 * (attempt + 1))
                print(f"  API {e.code}; retry in {wait}s: {text[:120]}", flush=True)
                time.sleep(wait)
                continue
            raise RuntimeError(f"API {e.code} {method} {path}: {text[:500]}")
        except (urllib.error.URLError, TimeoutError, ConnectionError, OSError) as e:
            if attempt < retries - 1:
                wait = min(60, 5 * (attempt + 1))
                print(f"  API net error: {e}; retry in {wait}s", flush=True)
                time.sleep(wait)
                continue
            raise
    raise RuntimeError("unreachable")


def skipped(path):
    return any(path.startswith(p) or ("/" + p) in path for p in SKIP_PREFIXES)


def commit_entries(commit):
    out = run("git", "ls-tree", "-r", "-z", commit, binary=True)
    entries = []
    for rec in out.split(b"\0"):
        if not rec:
            continue
        meta, path = rec.split(b"\t", 1)
        mode, typ, sha = meta.decode().split(" ")
        path_s = path.decode("utf-8", "surrogateescape")
        if typ == "blob" and not skipped(path_s):
            entries.append((mode, sha, path_s))
    return entries


def remote_blob_shas():
    ref = api("GET", f"/repos/{REPO}/git/ref/heads/main")
    tree = api("GET", f"/repos/{REPO}/git/trees/{ref['object']['sha']}?recursive=1")
    return {e["sha"] for e in tree.get("tree", []) if e.get("type") == "blob"}, ref["object"]["sha"]


def load_state():
    if STATE.exists():
        return json.loads(STATE.read_text(encoding="utf-8"))
    return {}


def save_state(state):
    STATE.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    head = run("git", "rev-parse", "HEAD").strip()
    state = load_state()
    if not state.get("local") or not state.get("remote"):
        raise SystemExit("No publish state. Run the bootstrap publisher once to create .git/diffpair_publish_state.json.")
    base_local, base_remote = state["local"], state["remote"]
    p = subprocess.run(["git", "merge-base", "--is-ancestor", base_local, head], cwd=str(ROOT))
    if p.returncode != 0:
        raise SystemExit(f"Local history was rewritten (state base {base_local[:10]} is not an ancestor of HEAD). Refusing to publish; reconcile manually.")

    commits = run("git", "rev-list", "--reverse", "--topo-order", f"{base_local}..HEAD").split()
    if not commits:
        print("Nothing new to publish. Remote is up to date with state.local.")
        return

    ref = api("GET", f"/repos/{REPO}/git/ref/heads/main")
    if ref["object"]["sha"] != base_remote:
        raise SystemExit("Remote main moved since the last publish; refusing to overwrite. Fetch/reconcile first.")
    existing_blobs, remote_head = remote_blob_shas()
    if remote_head != base_remote:
        raise SystemExit("Remote head mismatch during publish.")

    print(f"publishing {len(commits)} commit(s) on top of {base_remote[:10]}", flush=True)
    if args.dry_run:
        for c in commits:
            print("  ", c[:10], run("git", "show", "-s", "--format=%s", c).strip())
        return

    entries_by_commit = {c: commit_entries(c) for c in commits}
    needed = {sha for entries in entries_by_commit.values() for _, sha, _ in entries if sha not in existing_blobs}
    print(f"blobs to upload: {len(needed)}", flush=True)

    def upload(sha):
        raw = run("git", "cat-file", "blob", sha, binary=True)
        r = api("POST", f"/repos/{REPO}/git/blobs",
                {"content": base64.b64encode(raw).decode("ascii"), "encoding": "base64"})
        return sha, r["sha"]

    with ThreadPoolExecutor(max_workers=8) as pool:
        futs = [pool.submit(upload, sha) for sha in needed]
        done = 0
        for fut in as_completed(futs):
            local_sha, remote_sha = fut.result()
            existing_blobs.add(local_sha)
            done += 1
            if done % 20 == 0 or done == len(futs):
                print(f"  blob {done}/{len(futs)}", flush=True)

    parent = base_remote
    for idx, c in enumerate(commits, 1):
        tree_payload = [
            {"path": path, "mode": mode, "type": "blob", "sha": sha}
            for mode, sha, path in entries_by_commit[c]
        ]
        tr = api("POST", f"/repos/{REPO}/git/trees", {"tree": tree_payload})
        meta = run("git", "show", "-s", "--format=%an%x00%ae%x00%aI%x00%cn%x00%ce%x00%cI%x00%B", c)
        an, ae, ad, cn, ce, cd, msg = meta.split("\x00", 6)
        cr = api("POST", f"/repos/{REPO}/git/commits", {
            "message": msg,
            "tree": tr["sha"],
            "parents": [parent] if parent else [],
            "author": {"name": an, "email": ae, "date": ad},
            "committer": {"name": cn, "email": ce, "date": cd},
        })
        parent = cr["sha"]
        state = {"local": c, "remote": parent}
        save_state(state)
        print(f"  [{idx}/{len(commits)}] {c[:10]} -> {parent[:10]}", flush=True)

    api("PATCH", f"/repos/{REPO}/git/refs/heads/main", {"sha": parent, "force": False})
    print("published", parent, flush=True)

    # Create a lightweight version tag and a GitHub Release with the .eext
    # asset when this publish introduces a new extension version.
    try:
        version = json.loads((ROOT / "extension.json").read_text(encoding="utf-8"))["version"]
        tag = "v" + version
        try:
            api("GET", f"/repos/{REPO}/git/ref/tags/{tag}")
            print("tag already exists:", tag, flush=True)
        except RuntimeError:
            api("POST", f"/repos/{REPO}/git/refs", {"ref": "refs/tags/" + tag, "sha": parent})
            print("created tag", tag, flush=True)

        status, rel = api("GET", f"/repos/{REPO}/releases/tags/{tag}", raw_status=True)
        if status == 200:
            print("release already exists:", tag, flush=True)
        else:
            status, rel = api("POST", f"/repos/{REPO}/releases", {
                "tag_name": tag,
                "name": f"阻抗匹配助手 {tag}",
                "body": "自动发布：包含本版本源码与 `.eext` 安装包，详见仓库 README 与 docs/。",
                "draft": False,
                "prerelease": False,
                "make_latest": "true",
            }, raw_status=True)
            if status >= 400:
                print("release create skipped:", status, str(rel)[:160], flush=True)
            else:
                print("created release", tag, flush=True)
                asset = ROOT / "dist" / f"impedance-matching-assistant_{tag}.eext"
                if asset.exists():
                    try:
                        upload_release_asset(rel["upload_url"], asset)
                        print("uploaded asset", asset.name, flush=True)
                    except Exception as e:
                        print("asset upload skipped:", e, flush=True)
    except Exception as e:  # tagging/release should never fail a publish
        print("release step skipped:", e, flush=True)


if __name__ == "__main__":
    main()
