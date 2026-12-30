#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""差分对合规官的公式参考实现（纯标准库）。

与 iframe/impedance.js 中的 zSingle()/zDiff()/recommend() 保持一致，
用于复核、离线计算和答辩演示，不依赖 EDA 运行时。

用法：
    python scripts/impedance_reference.py --model microstrip \
        --h-mm 0.12 --er 4.2 --t-mm 0.035 --w-mil 6 --s-mil 6 --target 100
    python scripts/impedance_reference.py --demo

注意：这是工程筛查公式，不是场求解器；样本偏差见 docs/VALIDATION_1.7.1.md。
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
    if t_mil < 0:
        return None
    denom = 0.8 * w_mil + t_mil
    if not (h_mil > 0 and w_mil > 0 and er > 1 and denom > 0):
        return None
    z = (87.0 / math.sqrt(er + 1.41)) * math.log((5.98 * h_mil) / denom)
    return z if math.isfinite(z) and z > 0 else None


def stripline_z0(h_mil: float, w_mil: float, t_mil: float, er: float) -> Optional[float]:
    """对称带状线，b = 2h + t，单位 mil。"""
    if h_mil <= 0 or t_mil < 0 or w_mil <= 0:
        return None
    b = 2.0 * h_mil + t_mil
    denom = 0.67 * math.pi * w_mil * (0.8 + t_mil / w_mil)
    if not (b > 0 and w_mil > 0 and er > 1 and denom > 0):
        return None
    # 2D FEM 校准系数（见 docs/FIELD_SOLVER_CALIBRATION.md）：矩形铜线边缘场
    # 使 IPC-2141 带状线式略低，乘 1.093 后与 FEM 孤立线 76.94Ω 对齐。
    z = (60.0 / math.sqrt(er)) * math.log((4.0 * b) / denom) * 1.093
    return z if math.isfinite(z) and z > 0 else None


def stripline_z0_asymmetric(
    h1_mil: float,
    h2_mil: float,
    w_mil: float,
    t_mil: float,
    er1: float,
    er2: float,
) -> Optional[float]:
    """偏置带状线近似：两侧各算对称带状线，再按谐波组合。

    参考 Johnson & Graham 的 offset stripline 工程近似；h1/h2 分别为
    走线到上/下参考平面的介质厚度，er1/er2 为对应介电常数。
    h1=h2 且 er1=er2 时严格退化为对称带状线。
    """
    z1 = stripline_z0(h1_mil, w_mil, t_mil, er1)
    z2 = stripline_z0(h2_mil, w_mil, t_mil, er2)
    if z1 is None or z2 is None:
        return None
    return 2.0 * z1 * z2 / (z1 + z2)


def coupling(h, h2, er, er2, model):
    """FEM correction fades out with increasing stack imbalance."""
    if model != "stripline":
        return 1.0, 0.55, 0.96
    b = h2 if h2 and h2 > 0 else h
    e = er2 if er2 and er2 > 1 else er
    f = max(0, 1 - 4 * abs(h-b)/(h+b) - 4 * abs(er-e)/(er+e))
    return 1 + f*(1.07343/1.093-1), 0.42 + f*(0.65239-0.42), 1.45 + f*(1.56959-1.45)


def differential_z(
    h_mil: float,
    w_mil: float,
    s_mil: float,
    t_mil: float,
    er: float,
    model: str = "microstrip",
    h2_mil: Optional[float] = None,
    er2: Optional[float] = None,
) -> Optional[float]:
    """边耦合差分阻抗；model = microstrip | stripline。

    stripline 时可传 h2_mil / er2，按偏置带状线计算；不传则退化为对称。
    """
    if model == "stripline":
        h2 = h2_mil if h2_mil and h2_mil > 0 else h_mil
        e2 = er2 if er2 and er2 > 1 else er
        z0 = stripline_z0_asymmetric(h_mil, h2, w_mil, t_mil, er, e2)
        h_eff = (h_mil + h2) / 2.0
    else:
        z0 = microstrip_z0(h_mil, w_mil, t_mil, er)
        h_eff = h_mil
    if z0 is None or not (s_mil > 0 and h_eff > 0):
        return None
    factor, k, beta = coupling(h_mil, h2_mil, er, er2, model)
    z0 *= factor
    return 2.0 * z0 * (1.0 - k * math.exp((-beta * s_mil) / h_eff))


def recommend(
    target_ohm: float,
    h_mil: float,
    er: float,
    t_mil: float,
    model: str = "microstrip",
    h2_mil: Optional[float] = None,
    er2: Optional[float] = None,
) -> Optional[Dict[str, float]]:
    """在 w/s = 4..20 mil、步长 0.5 的网格中搜索推荐组合。"""
    best: Optional[Dict[str, float]] = None
    w = 4.0
    while w <= 20.0001:
        s = 4.0
        while s <= 20.0001:
            z = differential_z(h_mil, w, s, t_mil, er, model, h2_mil, er2)
            ref = min(h_mil,h2_mil) if model == "stripline" and h2_mil and h2_mil>0 else h_mil
            if z is not None and ref>0 and 0.1 <= w/ref <= 2 and 0.2 <= s/ref <= 2:
                err = abs(z - target_ohm)
                score = err + (0.4 if w < 5 else 0.0) + (0.4 if s < 5 else 0.0)
                if best is None or score < best["score"]:
                    best = {"w": w, "s": s, "z": z, "err": err, "score": score}
            s += 0.5
        w += 0.5
    if best is None or best["err"] > target_ohm * 0.04:
        return None
    return best


def solve_width(
    target_ohm: float,
    gap_mil: float,
    h_mil: float,
    er: float,
    t_mil: float,
    model: str = "microstrip",
    h2_mil: Optional[float] = None,
    er2: Optional[float] = None,
    w_lo: float = 1.0,
    w_hi: float = 80.0,
) -> Optional[Dict[str, float]]:
    """固定间距，二分反推线宽。

    线宽越大，差分阻抗越低（单调），所以可二分；目标超出 1–80mil 可达范围时
    返回端点并标记 clamped（插件 UI 会提示改叠层/间距）。
    """
    def calc(w: float) -> Optional[float]:
        return differential_z(h_mil, w, gap_mil, t_mil, er, model, h2_mil, er2)

    z_lo = calc(w_lo)
    if z_lo is None:
        return None
    # 收缩到公式有效分支（单端/差分阻抗均 > 0），避免在负阻抗区间二分。
    hi = w_hi
    if calc(hi) is None:
        valid = w_lo
        for _ in range(54):
            mid = (valid + hi) / 2
            if calc(mid) is None:
                hi = mid
            else:
                valid = mid
        hi = valid
    if hi <= w_lo:
        return None
    z_hi = calc(hi)
    if target_ohm >= z_lo:
        return {"w": w_lo, "z": z_lo, "gap": gap_mil, "clamped": True}
    if target_ohm <= z_hi:
        return {"w": hi, "z": z_hi, "gap": gap_mil, "clamped": True}
    lo = w_lo
    for _ in range(60):
        mid = (lo + hi) / 2.0
        z = calc(mid)
        if z is None:
            return None
        if z > target_ohm:
            lo = mid
        else:
            hi = mid
    w = (lo + hi) / 2.0
    return {"w": w, "z": calc(w), "gap": gap_mil, "clamped": False}


def solve_gap(
    target_ohm: float,
    w_mil: float,
    h_mil: float,
    er: float,
    t_mil: float,
    model: str = "microstrip",
    h2_mil: Optional[float] = None,
    er2: Optional[float] = None,
) -> Optional[Dict[str, float]]:
    """固定线宽，由边耦合指数式反解间距 s。"""
    if model == "stripline":
        hb = h2_mil if h2_mil and h2_mil > 0 else h_mil
        eb = er2 if er2 and er2 > 1 else er
        z0 = stripline_z0_asymmetric(h_mil, hb, w_mil, t_mil, er, eb)
        h_c = (h_mil + hb) / 2.0
    else:
        z0 = microstrip_z0(h_mil, w_mil, t_mil, er)
        h_c = h_mil
    if z0 is None or target_ohm <= 0:
        return None
    factor, k, beta = coupling(h_mil, h2_mil, er, er2, model)
    q = 1.0 - target_ohm / (2.0 * z0 * factor)
    if not (0.0 < q < k):
        return None
    s = -(h_c / beta) * math.log(q / k)
    if s <= 0 or not math.isfinite(s):
        return None
    return {"s": s, "z": differential_z(h_mil, w_mil, s, t_mil, er, model, h2_mil, er2)}


def sensitivity(
    h_mil: float,
    w_mil: float,
    s_mil: float,
    t_mil: float,
    er: float,
    model: str = "microstrip",
    h2_mil: Optional[float] = None,
    er2: Optional[float] = None,
) -> List[Dict[str, float]]:
    """单参数 +10% 扰动，返回阻抗相对变化百分比，按敏感度降序。"""
    base = differential_z(h_mil, w_mil, s_mil, t_mil, er, model, h2_mil, er2)
    if base is None:
        return []
    items = [
        ("线宽 w", differential_z(h_mil, w_mil * 1.1, s_mil, t_mil, er, model, h2_mil, er2)),
        ("介质 h", differential_z(h_mil * 1.1, w_mil, s_mil, t_mil, er, model, h2_mil, er2)),
        ("εr", differential_z(h_mil, w_mil, s_mil, t_mil, er * 1.1, model, h2_mil, er2)),
        ("铜厚 t", differential_z(h_mil, w_mil, s_mil, t_mil * 1.1, er, model, h2_mil, er2)),
    ]
    out = [{"label": label, "pct": abs(z - base) / base * 100.0} for label, z in items if z is not None]
    out.sort(key=lambda x: x["pct"], reverse=True)
    return out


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
    if delta_mil > tol_mil:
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
        ("case3 表层 PCIe 6/6", "microstrip", 0.12, 4.2, 0.035, 6.0, 6.0, 85.0, None, None),
        ("case3 内层 6/6（同 h）", "stripline", 0.12, 4.2, 0.035, 6.0, 6.0, 85.0, None, None),
        ("case3 内层偏置 h1=0.08/h2=0.16", "stripline", 0.08, 4.2, 0.035, 6.0, 6.0, 85.0, 0.16, 4.5),
        ("USB 8.5/18 目标 90", "microstrip", 0.12, 4.2, 0.035, 8.5, 18.0, 90.0, None, None),
        ("RS485 6/6 目标 120", "microstrip", 0.12, 4.2, 0.035, 6.0, 6.0, 120.0, None, None),
    ]
    for name, model, h_mm, er, t_mm, w, s, target, h2_mm, er2 in cases:
        h_mil, t_mil = mm_to_mil(h_mm), mm_to_mil(t_mm)
        h2_mil = mm_to_mil(h2_mm) if h2_mm else None
        z = differential_z(h_mil, w, s, t_mil, er, model, h2_mil, er2)
        level, dev = impedance_level(z, target)
        rec = recommend(target, h_mil, er, t_mil, model, h2_mil, er2)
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
    parser.add_argument("--h-mm", type=float, default=0.12, help="走线到上参考面的介质厚度")
    parser.add_argument("--h2-mm", type=float, default=None, help="走线到下参考面的介质厚度（偏置带状线）")
    parser.add_argument("--er", type=float, default=4.2)
    parser.add_argument("--er2", type=float, default=None, help="下侧介质介电常数（偏置带状线）")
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
    h2_mil = mm_to_mil(args.h2_mm) if args.h2_mm else None
    t_mil = mm_to_mil(args.t_mm)
    z = differential_z(h_mil, args.w_mil, args.s_mil, t_mil, args.er, args.model, h2_mil, args.er2)
    level, dev = impedance_level(z, args.target)
    rec = recommend(args.target, h_mil, args.er, t_mil, args.model, h2_mil, args.er2)
    if args.model == "stripline" and h2_mil:
        z0 = stripline_z0_asymmetric(h_mil, h2_mil, args.w_mil, t_mil, args.er, args.er2 or args.er)
    elif args.model == "stripline":
        z0 = stripline_z0(h_mil, args.w_mil, t_mil, args.er)
    else:
        z0 = microstrip_z0(h_mil, args.w_mil, t_mil, args.er)
    print(
        json.dumps(
            {
                "input": {
                    "model": args.model,
                    "h_mm": args.h_mm,
                    "h_mil": round(h_mil, 3),
                    "h2_mm": args.h2_mm,
                    "h2_mil": None if h2_mil is None else round(h2_mil, 3),
                    "er": args.er,
                    "er2": args.er2,
                    "t_mm": args.t_mm,
                    "w_mil": args.w_mil,
                    "s_mil": args.s_mil,
                    "target_ohm": args.target,
                },
                "z0_ohm": None if z0 is None else round(z0, 2),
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
