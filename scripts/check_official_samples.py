#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""用嘉立创官方阻抗样本回归本工具的估算偏差。

样本只覆盖外层差分（100Ω / 90Ω），不冒充内层或全波结果。
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from scripts.impedance_reference import differential_z
MIL_PER_MM = 39.3700787


def main() -> int:
    stacks = {s["name"]: s for s in json.loads((ROOT / "data/jlc_stackups.json").read_text(encoding="utf-8"))}
    rows = json.loads((ROOT / "data/official_samples.json").read_text(encoding="utf-8"))
    errors = []
    for row in rows:
        stack = stacks[row["stackup"]]
        z = differential_z(
            stack["h1Mm"] * MIL_PER_MM,
            row["wMil"],
            row["sMil"],
            stack["copperOuterMm"] * MIL_PER_MM,
            stack["er1"],
            "microstrip",
            stack["h2Mm"] * MIL_PER_MM,
            stack["er2"],
        )
        err = (z - row["officialZ"]) / row["officialZ"] * 100 if z else float("nan")
        errors.append(abs(err))
        print(f"{row['stackup']:20s} {row['target']:>3}Ω W={row['wMil']:>5} 官方={row['officialZ']:7.2f} 本工具={z:7.2f} 偏差={err:+.2f}%")
    mean = sum(errors) / len(errors)
    worst = max(errors)
    print(f"\n样本 {len(errors)} 组 | 平均绝对偏差 {mean:.2f}% | 最大 {worst:.2f}%")
    return 0 if mean <= 2.5 and worst <= 5.0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
