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
    z = (ROOT / "iframe/impedance.js").read_text(encoding="utf-8")
    bi = s[s.index("function buildJlcLayerInfo"):s.index("function applyJlcStack")]
    return f"const JLC_STACKUPS = {jlc};\n{z}\n{bi}\n"


@unittest.skipUnless(NODE, "Node.js not available")
class JsCoreRegression(unittest.TestCase):
    def run_node(self, body):
        script = extract_js() + body
        r = subprocess.run([NODE, "-e", script], capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(r.returncode, 0, r.stderr)
        return r.stdout.strip()

    def test_reference_parity(self):
        import json
        from scripts.impedance_reference import differential_z
        out = self.run_node('''
            const rows=[];
            for(const model of ['stripline','microstrip'])
            for(const h of [3,4.7,6,8,10])
            for(const h2 of (model==='stripline'?[3,4.7,8,12,20,40]:[h]))
            for(const w of [3,4,5,6,8,10])
            for(const g of [3,5,7,9])
            for(const t of [.6,1.38]){
                const args=[h,w,g,t,4.2,model,h2,4.4],z=zDiff(...args);
                rows.push([args,z,solveWidth(z,g,h,4.2,t,model,h2,4.4).w,
                    solveGap(z,w,h,4.2,t,model,h2,4.4).s]);
            }
            console.log(JSON.stringify(rows));
        ''')
        data=json.loads(out)
        self.assertEqual(len(data),1680)
        for args,z,w,s in data:
            self.assertAlmostEqual(z,differential_z(*args),9)
            self.assertAlmostEqual(w,args[1],2)
            self.assertAlmostEqual(s,args[2],6)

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
