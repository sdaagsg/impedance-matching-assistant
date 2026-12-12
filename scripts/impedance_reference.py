#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""差分对合规官的公式参考实现（纯标准库）。

与 iframe/index.html 中的 zSingle()/zDiff()/recommend() 保持一致，
用于复核、离线计算和答辩演示，不依赖 EDA 运行时。

用法：
    python scripts/impedance_reference.py --model microstrip \
        --h-mm 0.12 --er 4.2 --t-mm 0.035 --w-mil 6 --s-mil 6 --target 100
    python scripts/impedance_reference.py --demo

注意：这是工程筛查公式，不是场求解器；绝对精度约 ±10–15%。
"""

from __future__ import annotations

import argparse
import json
import math
from typing import Dict, Iterable, List, Optional, Sequence, Tuple

MIL_PER_MM = 39.37007874015748


def mm_to_mil(value: float) -> float:
    return float(value) * MIL_PER_MM


def microstrip_z0(h_mil: float, w_mil: float, t_mil: float, er: float) -> Optional[float]:
    """IPC-2141 微带线单端阻抗，单位 mil。"""
    denom = 0.8 * w_mil + t_mil
    if not (h_mil > 0 and w_mil > 0 and er > 1 and denom > 0):
        return None
    z = (87.0 / math.sqrt(er + 1.41)) * math.log((5.98 * h_mil) / denom)
    return z if math.isfinite(z) else None


def stripline_z0(h_mil: float, w_mil: float, t_mil: float, er: float) -> Optional[float]:
    """对称带状线近似，b = 2h，单位 mil。"""
    b = 2.0 * h_mil
    denom = 0.67 * math.pi * w_mil * (0.8 + t_mil / w_mil)
    if not (b > 0 and w_mil > 0 and er > 1 and denom > 0):
        return None
    z = (60.0 / math.sqrt(er)) * math.log((4.0 * b) / denom)
    return z if math.isfinite(z) else None


def differential_z(
    h_mil: float,
    w_mil: float,
    s_mil: float,
    t_mil: float,
    er: float,
    model: str = "microstrip",
) -> Optional[float]:
    """边耦合差分阻抗；model = microstrip | stripline。"""
    if model == "stripline":
        z0 = stripline_z0(h_mil, w_mil, t_mil, er)
    else:
        z0 = microstrip_z0(h_mil, w_mil, t_mil, er)
    if z0 is None or not (s_mil > 0 and h_mil > 0):
        return None
    return 2.0 * z0 * (1.0 - 0.48 * math.exp((-0.96 * s_mil) / h_mil))


def recommend(
    target_ohm: float,
    h_mil: float,
    er: float,
    t_mil: float,
    model: str = "microstrip",
) -> Optional[Dict[str, float]]:
    """在 w/s = 4..20 mil、步长 0.5 的网格中搜索推荐组合。"""
    best: Optional[Dict[str, float]] = None
    w = 4.0
    while w <= 20.0001:
        s = 4.0
        while s <= 20.0001:
            z = differential_z(h_mil, w, s, t_mil, er, model)
            if z is not None:
                err = abs(z - target_ohm)
                score = err + (0.4 if w < 5 else 0.0) + (0.4 if s < 5 else 0.0)
                if best is None or score < best["score"]:
                    best = {"w": w, "s": s, "z": z, "err": err, "score": score}
            s += 0.5
        w += 0.5
    if best is None or best["err"] > target_ohm * 0.04:
        return None
    return best


def impedance_level(zdiff: Optional[float], target_ohm: float) -> Tuple[str, Optional[float]]:
    """阻抗判级：10% 内通过，10–25% 需关注，>25% 高风险。"""
    if zdiff is None or target_ohm <= 0:
        return "unknown", None
    deviation = (zdiff - target_ohm) / target_ohm * 100.0
    if abs(deviation) <= 10.0:
        return "pass", deviation
    if abs(deviation) <= 25.0:
        return "warn", deviation
    return "fail", deviation


def copper_length(segments: Iterable[Sequence[float]]) -> float:
    """segments 为 (x1, y1, x2, y2)，单位与 EDA 走线坐标一致。"""
    total = 0.0
    for x1, y1, x2, y2 in segments:
        total += math.hypot(float(x2) - float(x1), float(y2) - float(y1))
    return total


def total_length(copper_mil: float, via_count: int, board_mil: float = 63.0) -> float:
    """铜线 + 过孔×板厚；当前默认 1.6mm=63mil 通孔。"""
    return float(copper_mil) + int(via_count) * float(board_mil)


def length_level(delta_mil: Optional[float], tol_mil: float) -> str:
    if delta_mil is None:
        return "unknown"
    if delta_mil > tol_mil * 2.0:
        return "fail"
    if delta_mil > tol_mil * 0.8:
        return "warn"
    return "pass"


def spacing_level(min_gap: Optional[float], rule_gap: float, swing: Optional[float], swing_tol: float) -> str:
    if min_gap is None:
        return "warn"
    if min_gap < rule_gap * 0.35:
        return "fail"
    if min_gap < rule_gap * 0.85:
        return "warn"
    if swing is not None and swing > swing_tol:
        return "warn"
    return "pass"


def _demo() -> None:
    cases = [
        ("case3 表层 PCIe 6/6", "microstrip", 0.12, 4.2, 0.035, 6.0, 6.0, 85.0),
        ("case3 内层 6/6（同 h）", "stripline", 0.12, 4.2, 0.035, 6.0, 6.0, 85.0),
        ("USB 8.5/18 目标 90", "microstrip", 0.12, 4.2, 0.035, 8.5, 18.0, 90.0),
        ("RS485 6/6 目标 120", "microstrip", 0.12, 4.2, 0.035, 6.0, 6.0, 120.0),
    ]
    for name, model, h_mm, er, t_mm, w, s, target in cases:
        h_mil, t_mil = mm_to_mil(h_mm), mm_to_mil(t_mm)
        z = differential_z(h_mil, w, s, t_mil, er, model)
        level, dev = impedance_level(z, target)
        rec = recommend(target, h_mil, er, t_mil, model)
        print(
            json.dumps(
                {
                    "case": name,
                    "model": model,
                    "h_mil": round(h_mil, 3),
                    "w_mil": w,
                    "s_mil": s,
                    "target_ohm": target,
                    "zdiff_ohm": None if z is None else round(z, 2),
                    "deviation_pct": None if dev is None else round(dev, 2),
                    "level": level,
                    "recommend": None
                    if rec is None
                    else {"w_mil": rec["w"], "s_mil": rec["s"], "z_ohm": round(rec["z"], 2)},
                },
                ensure_ascii=False,
            )
        )


def main() -> int:
    parser = argparse.ArgumentParser(description="差分阻抗/长度/间距公式参考实现")
    parser.add_argument("--model", choices=["microstrip", "stripline"], default="microstrip")
    parser.add_argument("--h-mm", type=float, default=0.12)
    parser.add_argument("--er", type=float, default=4.2)
    parser.add_argument("--t-mm", type=float, default=0.035)
    parser.add_argument("--w-mil", type=float, default=6.0)
    parser.add_argument("--s-mil", type=float, default=6.0)
    parser.add_argument("--target", type=float, default=100.0)
    parser.add_argument("--demo", action="store_true", help="打印四组对照案例")
    args = parser.parse_args()

    if args.demo:
        _demo()
        return 0

    h_mil = mm_to_mil(args.h_mm)
    t_mil = mm_to_mil(args.t_mm)
    z = differential_z(h_mil, args.w_mil, args.s_mil, t_mil, args.er, args.model)
    level, dev = impedance_level(z, args.target)
    rec = recommend(args.target, h_mil, args.er, t_mil, args.model)
    print(
        json.dumps(
            {
                "input": {
                    "model": args.model,
                    "h_mm": args.h_mm,
                    "h_mil": round(h_mil, 3),
                    "er": args.er,
                    "t_mm": args.t_mm,
                    "w_mil": args.w_mil,
                    "s_mil": args.s_mil,
                    "target_ohm": args.target,
                },
                "z0_ohm": None
                if (stripline_z0(h_mil, args.w_mil, t_mil, args.er) if args.model == "stripline" else microstrip_z0(h_mil, args.w_mil, t_mil, args.er)) is None
                else round(
                    stripline_z0(h_mil, args.w_mil, t_mil, args.er)
                    if args.model == "stripline"
                    else microstrip_z0(h_mil, args.w_mil, t_mil, args.er),
                    2,
                ),
                "zdiff_ohm": None if z is None else round(z, 2),
                "deviation_pct": None if dev is None else round(dev, 2),
                "level": level,
                "recommend": None
                if rec is None
                else {"w_mil": rec["w"], "s_mil": rec["s"], "z_ohm": round(rec["z"], 2)},
            },
            ensure_ascii=False,
            indent=2,
        )
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
