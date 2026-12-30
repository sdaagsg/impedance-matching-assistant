#!/usr/bin/env python3
"""打包嘉立创EDA专业版扩展 .eext（zip，无第三方依赖）。"""
from __future__ import annotations

import json
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
INCLUDE = [
    "extension.json",
    "dist/index.js",
    "iframe/index.html",
    "images/logo.png",
    "README.md",
    "LICENSE",
]


def bundle_iframe() -> str:
    """Keep local modules in source and ship a self-contained EDA iframe."""
    html = (ROOT / "iframe/index.html").read_text(encoding="utf8")
    modules = []
    for name in ("impedance.js", "field.js", "section-model.js", "inverse-ui.js", "geometry.js", "board.js", "guidance.js", "rules.js"):
        tag = f'<script src="{name}"></script>'
        if html.count(tag) != 1:
            raise ValueError(f"Unexpected module declaration: {name}")
        html = html.replace(tag, "")
        modules.append((ROOT / "iframe" / name).read_text(encoding="utf8"))
    if html.count("<script>") != 1 or any("</script" in s.lower() for s in modules):
        raise ValueError("Cannot inline iframe modules")
    return html.replace("<script>", "<script>\n" + "\n".join(modules) + "\n", 1)


def main() -> int:
    manifest = json.loads((ROOT / "extension.json").read_text(encoding="utf-8"))
    out = ROOT / "dist" / f"impedance-matching-assistant_v{manifest['version']}.eext"
    missing = [name for name in INCLUDE if not (ROOT / name).is_file()]
    if missing:
        raise SystemExit("缺少文件: " + ", ".join(missing))
    html = bundle_iframe()
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as zf:
        for name in INCLUDE:
            if name == "iframe/index.html":
                zf.writestr(name, html)
            else:
                zf.write(ROOT / name, name)
    print(f"built {out} ({out.stat().st_size} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
