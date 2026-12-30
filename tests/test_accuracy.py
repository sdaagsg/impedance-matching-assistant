"""Regression tests of the runtime code, including the packaged iframe."""
import json
import math
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest
import zipfile
import sys

from scripts.impedance_reference import differential_z, solve_width, solve_gap

ROOT = Path(__file__).resolve().parents[1]
NODE = shutil.which("node")


class AccuracyTest(unittest.TestCase):
    @unittest.skipUnless(NODE, "Node.js required")
    def test_numerical_sections(self):
        subprocess.run([NODE, "tests/sections.cjs"], cwd=ROOT, check=True)

    @unittest.skipUnless(NODE, "Node.js required")
    def test_real_js_and_mocked_board(self):
        subprocess.run([NODE, "tests/verify.cjs"], cwd=ROOT, check=True)

    @unittest.skipUnless(NODE, "Node.js required")
    def test_packaged_iframe(self):
        with tempfile.TemporaryDirectory() as td:
            dest = Path(td)
            shutil.copy(ROOT / "build.py", dest)
            for folder in ("iframe", "images", "dist"):
                (dest / folder).mkdir()
            for f in ["extension.json", "README.md", "LICENSE", "dist/index.js", "images/logo.png"]:
                shutil.copy(ROOT/f, dest/f)
            for f in (ROOT/"iframe").glob("*.*"):
                shutil.copy(f, dest/"iframe"/f.name)
            subprocess.run([sys.executable, "-B", "build.py"], cwd=dest, check=True)
            with zipfile.ZipFile(next((dest/"dist").glob("*.eext"))) as z:
                self.assertIsNone(z.testzip())
                z.extractall(dest/"unpacked")
            subprocess.run([NODE, "tests/verify.cjs", str(dest/"unpacked")], cwd=ROOT, check=True)

    def test_inner_holdout(self):
        rows = json.loads((ROOT/"data/inner_validation.json").read_text(encoding="utf8"))
        errors = []
        for row in rows:
            if row["set"] != "holdout":
                continue
            h, h2, er, er2, t, w, s = row["input"]
            value = differential_z(h/25.4,w,s,t/25.4,er,"stripline",h2/25.4,er2)
            errors.append(abs(value/row["fem"]-1))
        self.assertEqual(len(errors),16)
        self.assertLess(sum(errors)/len(errors),.04)
        self.assertLess(max(errors),.09)

    def test_1680_round_trips(self):
        count=0
        for model in ("stripline","microstrip"):
            for h in [3,4.7,6,8,10]:
                for h2 in ([3,4.7,8,12,20,40] if model=="stripline" else [h]):
                    for w in [3,4,5,6,8,10]:
                        for g in [3,5,7,9]:
                            for t in [.6,1.38]:
                                z=differential_z(h,w,g,t,4.2,model,h2,4.4)
                                self.assertTrue(z>0 and math.isfinite(z))
                                self.assertAlmostEqual(solve_width(z,g,h,4.2,t,model,h2,4.4)["w"],w,2)
                                self.assertAlmostEqual(solve_gap(z,w,h,4.2,t,model,h2,4.4)["s"],g,6)
                                count+=1
        self.assertEqual(count,1680)
