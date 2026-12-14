#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""公式参考脚本的回归测试。"""

import unittest

from scripts.impedance_reference import (
    differential_z,
    impedance_level,
    length_level,
    microstrip_z0,
    mm_to_mil,
    recommend,
    sensitivity,
    solve_gap,
    solve_width,
    spacing_level,
    stripline_z0,
    stripline_z0_asymmetric,
    total_length,
)


class FormulaReferenceTest(unittest.TestCase):
    def setUp(self):
        self.h = mm_to_mil(0.12)
        self.t = mm_to_mil(0.035)

    def test_case3_microstrip(self):
        z = differential_z(self.h, 6.0, 6.0, self.t, 4.2, "microstrip")
        self.assertIsNotNone(z)
        self.assertAlmostEqual(z, 93.53, places=1)

    def test_usb_recommendation(self):
        z = differential_z(self.h, 8.5, 18.0, self.t, 4.2, "microstrip")
        self.assertAlmostEqual(z, 89.78, places=1)
        self.assertEqual(impedance_level(z, 90.0)[0], "pass")

    def test_stripline_lower_than_microstrip_for_same_geometry(self):
        zm = differential_z(self.h, 6.0, 6.0, self.t, 4.2, "microstrip")
        zs = differential_z(self.h, 6.0, 6.0, self.t, 4.2, "stripline")
        self.assertLess(zs, zm)

    def test_asymmetric_stripline_continuity(self):
        zs = stripline_z0(self.h, 6.0, self.t, 4.2)
        za = stripline_z0_asymmetric(self.h, self.h, 6.0, self.t, 4.2, 4.2)
        self.assertAlmostEqual(zs, za, places=6)

    def test_asymmetric_stripline_closer_plane_lowers_z(self):
        h1 = mm_to_mil(0.08)
        h2 = mm_to_mil(0.16)
        z_asym = stripline_z0_asymmetric(h1, h2, 6.0, self.t, 4.2, 4.2)
        z_sym = stripline_z0((h1 + h2) / 2.0, 6.0, self.t, 4.2)
        self.assertLess(z_asym, z_sym)

    def test_asymmetric_differential_stripline(self):
        h1 = mm_to_mil(0.08)
        h2 = mm_to_mil(0.16)
        z = differential_z(h1, 6.0, 6.0, self.t, 4.2, "stripline", h2, 4.5)
        self.assertIsNotNone(z)
        self.assertTrue(45.0 < z < 65.0)

    def test_recommend_90(self):
        rec = recommend(90.0, self.h, 4.2, self.t, "microstrip")
        self.assertIsNotNone(rec)
        self.assertLessEqual(abs(rec["z"] - 90.0), 90.0 * 0.04)

    def test_solve_width_fixed_gap(self):
        sol = solve_width(90.0, 6.0, self.h, 4.2, self.t, "microstrip")
        self.assertIsNotNone(sol)
        self.assertAlmostEqual(sol["w"], 6.46, places=2)
        self.assertAlmostEqual(sol["z"], 90.0, places=1)
        self.assertFalse(sol["clamped"])

    def test_solve_gap_fixed_width(self):
        sol = solve_gap(80.0, 6.0, self.h, 4.2, self.t, "microstrip")
        self.assertIsNotNone(sol)
        self.assertGreater(sol["s"], 0.0)
        self.assertAlmostEqual(differential_z(self.h, 6.0, sol["s"], self.t, 4.2), 80.0, places=1)
        # 10mil 线宽在该叠层下最高差分阻抗约 81Ω，90Ω 不可达
        self.assertIsNone(solve_gap(90.0, 10.0, self.h, 4.2, self.t, "microstrip"))

    def test_sensitivity_orders_parameters(self):
        items = sensitivity(self.h, 6.0, 6.0, self.t, 4.2)
        self.assertEqual(len(items), 4)
        self.assertEqual(items[0]["label"], "线宽 w")
        self.assertGreater(items[0]["pct"], items[-1]["pct"])
        self.assertAlmostEqual(sum(x["pct"] for x in items) > 0, True)

    def test_impedance_level_boundaries(self):
        self.assertEqual(impedance_level(110.0, 100.0)[0], "pass")
        self.assertEqual(impedance_level(115.0, 100.0)[0], "warn")
        self.assertEqual(impedance_level(126.0, 100.0)[0], "fail")

    def test_single_ended_helpers(self):
        self.assertGreater(microstrip_z0(self.h, 6.0, self.t, 4.2) or 0, 0)
        self.assertGreater(stripline_z0(self.h, 6.0, self.t, 4.2) or 0, 0)

    def test_length_and_levels(self):
        self.assertAlmostEqual(total_length(100.0, 2, 63.0), 226.0)
        self.assertEqual(length_level(4.0, 5.0), "pass")
        self.assertEqual(length_level(6.0, 5.0), "warn")
        self.assertEqual(length_level(11.0, 5.0), "fail")
        self.assertEqual(spacing_level(2.0, 6.0, 0.0, 2.0), "fail")
        self.assertEqual(spacing_level(4.0, 6.0, 0.0, 2.0), "warn")
        self.assertEqual(spacing_level(6.0, 6.0, 3.0, 2.0), "warn")


if __name__ == "__main__":
    unittest.main()
