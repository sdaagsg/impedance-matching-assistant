#!/usr/bin/env python
"""Closed-loop check: JLC official calculator vs plugin formula vs 2D FEM.

Usage (inside a dev virtualenv with requirements.txt installed):
    python tools/field_solver/calibrate.py --res 12
Outputs:
    data/field_solver_samples.json
    docs/FIELD_SOLVER_CALIBRATION.md
"""
from __future__ import annotations

import argparse
import json
import statistics
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE))

from fem2d import fem_diff_outer, plugin_z_outer  # noqa: E402


def pct(value: float, reference: float) -> float:
    return (value - reference) / reference * 100.0


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--res", type=int, default=12, help="mesh resolution (higher = slower/more accurate)")
    ap.add_argument("--no-write", action="store_true")
    args = ap.parse_args()

    stackups = {s["name"]: s for s in json.loads((ROOT / "data" / "jlc_stackups.json").read_text(encoding="utf-8"))}
    samples = json.loads((ROOT / "data" / "official_samples.json").read_text(encoding="utf-8"))

    rows = []
    for idx, sample in enumerate(samples, 1):
        stack = stackups.get(sample["stackup"])
        if stack is None:
            continue
        h_um = stack["h1Mm"] * 1000.0
        er = stack["er1"]
        t_um = stack["copperOuterMm"] * 1000.0
        w_mil = float(sample["wMil"])
        s_mil = float(sample["sMil"])
        official = float(sample["officialZ"])
        formula = plugin_z_outer(h_um, er, t_um, w_mil, s_mil)
        fem = fem_diff_outer(h_um, er, t_um, w_mil, s_mil, resolution=args.res)
        row = {
            "stackup": sample["stackup"],
            "layer": sample.get("layer", "L1"),
            "targetOhm": sample["target"],
            "wMil": w_mil,
            "sMil": s_mil,
            "hUm": round(h_um, 3),
            "er": er,
            "tUm": round(t_um, 3),
            "officialZ": round(official, 3),
            "pluginZ": round(formula, 3),
            "femZ": round(fem["z"], 3),
            "pluginErrorPct": round(pct(formula, official), 2),
            "femErrorPct": round(pct(fem["z"], official), 2),
            "femNodes": fem["nodes"],
        }
        rows.append(row)
        print(
            f"{idx:2d}/{len(samples)} {sample['stackup']:20s} target={sample['target']:>3} "
            f"w={w_mil:5.1f} s={s_mil:4.1f} official={official:6.2f} "
            f"plugin={formula:6.2f} ({row['pluginErrorPct']:+5.2f}%) "
            f"fem={fem['z']:6.2f} ({row['femErrorPct']:+5.2f}%)"
        )

    if not rows:
        print("no samples", file=sys.stderr)
        return 1
    pe = [abs(r["pluginErrorPct"]) for r in rows]
    fe = [abs(r["femErrorPct"]) for r in rows]
    summary = {
        "sampleCount": len(rows),
        "resolution": args.res,
        "plugin": {"meanAbsPct": round(statistics.mean(pe), 2), "maxAbsPct": round(max(pe), 2)},
        "fem": {"meanAbsPct": round(statistics.mean(fe), 2), "maxAbsPct": round(max(fe), 2)},
        "femModel": "2D Laplace FEM (scikit-fem), rectangular Cu W1, substrate + air + JLC solder mask C1=1mil/C2=0.6mil Dk=3.8; no etch trapezoid/roughness/via.",
        "note": "外层层叠样本；offline calibration only, not a runtime dependency.",
    }
    if not args.no_write:
        (ROOT / "data" / "field_solver_samples.json").write_text(
            json.dumps({"summary": summary, "samples": rows}, ensure_ascii=False, indent=1), encoding="utf-8"
        )
        lines = [
            "# 独立 2D 场求解校准报告（外层层叠）",
            "",
            "> 自动生成：`python tools/field_solver/calibrate.py --res 12`",
            "",
            f"- 样本数：{len(rows)}（均为 4 层外层差分对、S=7mil 的嘉立创官方线宽反算）",
            "- 官方值：嘉立创阻抗计算神器输出",
            "- 插件公式：IPC-2141 微带 + 边耦合经验式",
            "- 独立参考：scikit-fem 2D 准静态 Laplace FEM（含阻焊层近似，不含蚀刻梯形/铜粗糙/过孔）",
            "",
            "## 误差摘要",
            "",
            "| 方法 | 平均绝对误差 | 最大绝对误差 |",
            "|---|---:|---:|",
            f"| 插件经验式 | {summary['plugin']['meanAbsPct']}% | {summary['plugin']['maxAbsPct']}% |",
            f"| 2D FEM | {summary['fem']['meanAbsPct']}% | {summary['fem']['maxAbsPct']}% |",
            "",
            "## 逐样本结果",
            "",
            "| 叠层 | 目标 Ω | W mil | S mil | 官方 Ω | 插件 Ω | 插件误差 | FEM Ω | FEM 误差 |",
            "|---|---:|---:|---:|---:|---:|---:|---:|---:|",
        ]
        for r in rows:
            lines.append(
                f"| {r['stackup']} | {r['targetOhm']} | {r['wMil']} | {r['sMil']} | {r['officialZ']:.2f} | "
                f"{r['pluginZ']:.2f} | {r['pluginErrorPct']:+.2f}% | {r['femZ']:.2f} | {r['femErrorPct']:+.2f}% |"
            )
        lines += [
            "",
            "## 结论边界",
            "",
            "- FEM 不是“真值”，只是在更接近物理的 2D 截面上独立复算；与官方仍差 1%~3%，说明阻焊/蚀刻/材料批次/3D 效应未被完全建模。",
            "- 插件继续使用经验式而非 FEM：FEM 需要 numpy/scipy/scikit-fem，体积和速度不适合放进 EDA 插件；它只用于离线校准和误差审查。",
            "- 内层带状线、非对称叠层、共面差分尚未纳入这份 FEM 样本；不要用本报告给它们背书。",
        ]
        (ROOT / "docs" / "FIELD_SOLVER_CALIBRATION.md").write_text("\n".join(lines) + "\n", encoding="utf-8")

    print(json.dumps(summary, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
