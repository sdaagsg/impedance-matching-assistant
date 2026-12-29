#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""AI 只读快照与 MCP 服务的回归测试。"""

import json
import os
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SNAPSHOT = ROOT / "tests" / "fixtures" / "ai_snapshot.json"


class AiInterfaceTest(unittest.TestCase):
    def test_snapshot_schema_and_summary(self):
        data = json.loads(SNAPSHOT.read_text(encoding="utf-8"))
        self.assertEqual(data["schema"], "diffpair.ai.snapshot/v1")
        self.assertTrue(data["plugin"]["readOnly"])
        self.assertTrue(data["summary"]["scanned"])
        self.assertEqual(len(data["pairs"]), data["summary"]["pairCount"])
        self.assertIn("targetOhm", data["pairs"][0])
        self.assertIn("recommendation", data["pairs"][0])
        self.assertIn("status", data["pairs"][0])

    def test_mcp_initialize_and_tools(self):
        messages = [
            {"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {}},
            {"jsonrpc": "2.0", "method": "notifications/initialized"},
            {"jsonrpc": "2.0", "id": 2, "method": "tools/list"},
            {
                "jsonrpc": "2.0",
                "id": 3,
                "method": "tools/call",
                "params": {"name": "list_diffpairs", "arguments": {"status": "fail"}},
            },
            {
                "jsonrpc": "2.0",
                "id": 4,
                "method": "tools/call",
                "params": {"name": "get_pair_report", "arguments": {"name": "USB3_TX"}},
            },
        ]
        raw = "\n".join(json.dumps(m, ensure_ascii=False) for m in messages) + "\n"
        proc = subprocess.Popen(
            [sys.executable, str(ROOT / "ai" / "mcp_server.py"), "--snapshot", str(SNAPSHOT)],
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            encoding="utf-8",
            cwd=str(ROOT),
            env={**os.environ, "DIFFPAIR_SNAPSHOT": str(SNAPSHOT)},
        )
        out, err = proc.communicate(raw, timeout=20)
        self.assertEqual(proc.returncode, 0, err)
        replies = [json.loads(line) for line in out.splitlines() if line.strip()]
        by_id = {r.get("id"): r for r in replies}
        self.assertEqual(by_id[1]["result"]["serverInfo"]["name"], "diffpair-inspector-ai")
        self.assertEqual(by_id[1]["result"]["protocolVersion"], "2024-11-05")
        names = {t["name"] for t in by_id[2]["result"]["tools"]}
        self.assertEqual(names, {"get_diffpair_snapshot", "list_diffpairs", "get_pair_report", "get_high_risk_pairs"})
        payload = json.loads(by_id[3]["result"]["content"][0]["text"])
        self.assertGreaterEqual(payload["summary"]["highRisk"], 0)
        self.assertTrue(all(p["status"] == "fail" for p in payload["pairs"]))
        pair_payload = json.loads(by_id[4]["result"]["content"][0]["text"])
        self.assertEqual(pair_payload["pair"]["name"], "USB3_TX")


if __name__ == "__main__":
    unittest.main()
