#!/usr/bin/env python3
"""差分对合规官 · 只读 AI 接口（MCP stdio server，无第三方依赖）。

AI 客户端通过 MCP 调用本服务，读取插件导出的 diffpair-ai.json。
本服务只读快照，不直接修改 EDA 工程。

用法：
    python ai/mcp_server.py --snapshot /path/to/diffpair-ai.json
    DIFFPAIR_SNAPSHOT=/path/to/diffpair-ai.json python ai/mcp_server.py

未指定路径时依次查找当前目录和下载目录下的 diffpair-ai.json。
"""
from __future__ import annotations

import argparse
import json
import os
import sys
from pathlib import Path
from typing import Any

PROTOCOL_VERSION = "2024-11-05"
SERVER_INFO = {"name": "diffpair-inspector-ai", "version": "1.7.5"}

TOOLS = [
    {
        "name": "get_diffpair_snapshot",
        "description": "读取插件的完整只读快照：工程、叠层、设置、汇总、每对差分的风险与建议。",
        "inputSchema": {"type": "object", "properties": {}, "additionalProperties": False},
    },
    {
        "name": "list_diffpairs",
        "description": "列出差分对摘要，可按 status 过滤：pass（通过）/ warn（建议复核）/ fail（高风险）。",
        "inputSchema": {
            "type": "object",
            "properties": {
                "status": {"type": "string", "enum": ["pass", "warn", "fail"]},
                "limit": {"type": "integer", "minimum": 1, "maximum": 200},
            },
            "additionalProperties": False,
        },
    },
    {
        "name": "get_pair_report",
        "description": "读取指定差分对的完整报告：阻抗、长度差、间距、风险原因、推荐组合、反推线宽。",
        "inputSchema": {
            "type": "object",
            "properties": {"name": {"type": "string"}},
            "required": ["name"],
            "additionalProperties": False,
        },
    },
    {
        "name": "get_high_risk_pairs",
        "description": "只列出高风险差分对及其问题原因，供 AI 优先处理。",
        "inputSchema": {"type": "object", "properties": {}, "additionalProperties": False},
    },
]


def _candidate_paths() -> list[Path]:
    env = os.environ.get("DIFFPAIR_SNAPSHOT")
    out = [Path.cwd() / "diffpair-ai.json", Path.home() / "Downloads" / "diffpair-ai.json"]
    if env:
        return [Path(env).expanduser()]
    return out


def _load_snapshot(path: Path | None) -> tuple[dict[str, Any], Path]:
    candidates = [path] if path else _candidate_paths()
    for p in candidates:
        if p and p.is_file():
            try:
                data = json.loads(p.read_text(encoding="utf-8"))
            except Exception as exc:  # noqa: BLE001
                raise RuntimeError(f"无法读取快照 {p}: {exc}") from exc
            if data.get("schema") != "diffpair.ai.snapshot/v1":
                raise RuntimeError(f"快照 schema 不匹配: {p}")
            return data, p
    tried = ", ".join(str(p) for p in candidates if p)
    raise RuntimeError("未找到 diffpair-ai.json；请先在插件中点击“导出 AI 快照”。已尝试: " + tried)


def _pair_summary(pair: dict[str, Any]) -> dict[str, Any]:
    return {
        "name": pair.get("name"),
        "positiveNet": pair.get("positiveNet"),
        "negativeNet": pair.get("negativeNet"),
        "interface": pair.get("interface"),
        "targetOhm": pair.get("targetOhm"),
        "estimatedOhm": pair.get("estimatedOhm"),
        "parallelOnlyOhm": pair.get("parallelOnlyOhm"),
        "deviationPct": pair.get("deviationPct"),
        "lengthSkewMil": pair.get("lengthSkewMil"),
        "spacingMinMil": pair.get("spacingMinMil"),
        "spacingMaxMil": pair.get("spacingMaxMil"),
        "parallelCoveragePct": pair.get("parallelCoveragePct"),
        "connectivity": pair.get("connectivity"),
        "status": pair.get("status"),
        "statusLabel": pair.get("statusLabel"),
        "issues": [i.get("text") for i in pair.get("issues", [])],
        "recommendation": pair.get("recommendation"),
        "inverseWidth": pair.get("inverseWidth"),
    }


def call_tool(name: str, args: dict[str, Any]) -> Any:
    data, source = _load_snapshot(Path(args["snapshot"]).expanduser() if args.get("snapshot") else None)
    if name == "get_diffpair_snapshot":
        return {**data, "_source": str(source)}
    if name == "list_diffpairs":
        status = args.get("status")
        limit = int(args.get("limit") or 50)
        pairs = data.get("pairs", [])
        if status:
            pairs = [p for p in pairs if p.get("status") == status]
        return {"source": str(source), "summary": data.get("summary"), "pairs": [_pair_summary(p) for p in pairs[:limit]]}
    if name == "get_pair_report":
        target = str(args.get("name") or "")
        for pair in data.get("pairs", []):
            if pair.get("name") == target:
                return {"source": str(source), "pair": pair}
        return {"error": f"未找到差分对: {target}", "available": [p.get("name") for p in data.get("pairs", [])]}
    if name == "get_high_risk_pairs":
        pairs = [p for p in data.get("pairs", []) if p.get("status") == "fail"]
        return {"source": str(source), "count": len(pairs), "pairs": [_pair_summary(p) for p in pairs]}
    raise ValueError(f"未知工具: {name}")


def respond(rid: Any, result: Any = None, error: dict[str, Any] | None = None) -> None:
    msg: dict[str, Any] = {"jsonrpc": "2.0", "id": rid}
    if error is not None:
        msg["error"] = error
    else:
        msg["result"] = result
    sys.stdout.write(json.dumps(msg, ensure_ascii=False) + "\n")
    sys.stdout.flush()


def handle(msg: dict[str, Any]) -> None:
    method = msg.get("method")
    rid = msg.get("id")
    params = msg.get("params") or {}
    if rid is None:  # notification
        return
    if method == "initialize":
        respond(rid, {"protocolVersion": PROTOCOL_VERSION, "capabilities": {"tools": {}}, "serverInfo": SERVER_INFO})
    elif method == "ping":
        respond(rid, {})
    elif method == "tools/list":
        respond(rid, {"tools": TOOLS})
    elif method == "tools/call":
        name = params.get("name")
        args = params.get("arguments") or {}
        try:
            value = call_tool(name, args)
            text = json.dumps(value, ensure_ascii=False, indent=2)
            respond(rid, {"content": [{"type": "text", "text": text}], "isError": False})
        except Exception as exc:  # noqa: BLE001
            respond(rid, {"content": [{"type": "text", "text": str(exc)}], "isError": True})
    elif method == "resources/list":
        respond(rid, {"resources": []})
    elif method == "prompts/list":
        respond(rid, {"prompts": []})
    else:
        respond(rid, error={"code": -32601, "message": f"Method not found: {method}"})


def main() -> int:
    # Windows 下 stdout 默认可能是 GBK；MCP 客户端按 UTF-8 解析 JSON。
    try:
        sys.stdout.reconfigure(encoding="utf-8")
        sys.stderr.reconfigure(encoding="utf-8")
    except Exception:  # noqa: BLE001
        pass
    parser = argparse.ArgumentParser(description="DiffPair Inspector 只读 MCP server")
    parser.add_argument("--snapshot", help="diffpair-ai.json 路径")
    args = parser.parse_args()
    if args.snapshot:
        os.environ["DIFFPAIR_SNAPSHOT"] = str(Path(args.snapshot).expanduser())
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            msg = json.loads(line)
        except json.JSONDecodeError:
            respond(None, error={"code": -32700, "message": "Parse error"})
            continue
        try:
            handle(msg)
        except Exception as exc:  # noqa: BLE001
            respond(msg.get("id"), error={"code": -32603, "message": str(exc)})
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
