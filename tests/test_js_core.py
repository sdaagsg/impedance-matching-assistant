import os
import re
import shutil
import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
NODE = os.environ.get("NODE") or shutil.which("node") or shutil.which("node.exe")
if not NODE:
    for candidate in (Path("E:/dsh/_research/node/node-v22.14.0-win-x64/node.exe"), Path("/usr/bin/node")):
        if candidate.exists():
            NODE = str(candidate)
            break


def extract_js():
    s = (ROOT / "iframe/index.html").read_text(encoding="utf-8")
    jlc = re.search(r"const JLC_STACKUPS = (\[.*?\]);", s, re.S).group(1)
    z = s[s.index("function zSingle"):s.index("function issuesFor")]
    bi = s[s.index("function buildJlcLayerInfo"):s.index("function applyJlcStack")]
    return f"const JLC_STACKUPS = {jlc};\n{z}\n{bi}\n"


@unittest.skipUnless(NODE, "Node.js not available")
class JsCoreRegression(unittest.TestCase):
    def run_node(self, body):
        script = extract_js() + body
        r = subprocess.run([NODE, "-e", script], capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(r.returncode, 0, r.stderr)
        return r.stdout.strip()

    def test_inverse_width_valid_branch(self):
        out = self.run_node(
            "const z=zDiff(4.7,6,5,0.6,4.2,'stripline',12,4.4);"
            "const inv=solveWidth(z,5,4.7,4.2,0.6,'stripline',12,4.4);"
            "console.log(JSON.stringify({z,inv,neg:zDiff(4.7,80,5,0.6,4.2,'stripline',12,4.4)}));"
        )
        import json
        d = json.loads(out)
        self.assertAlmostEqual(d["z"], 83.0882, places=3)
        self.assertAlmostEqual(d["inv"]["w"], 6.0, places=2)
        self.assertIsNone(d["neg"])

    def test_jlc_stackup_inverse_all_inner_layers(self):
        out = self.run_node(
            "let total=0,bad=0;"
            "for (const st of JLC_STACKUPS) for (const [id,meta] of buildJlcLayerInfo(st)) {"
            " if (!meta.inner) continue;"
            " for (const target of [85,90,100,120]) for (const gap of [4,6,8,10]) {"
            "  total++;"
            "  const s=solveWidth(target,gap,meta.h1Mil,meta.er1,meta.tMil,'stripline',meta.h2Mil,meta.er2);"
            "  if (!s || s.clamped || Math.abs(s.z-target)>0.05) bad++;"
            " }"
            "}"
            "console.log(JSON.stringify({total,bad}));"
        )
        import json
        d = json.loads(out)
        self.assertEqual(d["total"], 672)
        self.assertEqual(d["bad"], 0)


if __name__ == "__main__":
    unittest.main()
