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
    spacing_level,
    stripline_z0,
    total_length,
)


class FormulaReferenceTest(unittest.TestCase):
    def setUp(self):
        self.h = mm_to_mil(0.12)
        self.t = mm_to_mil(0.035)

    def test_case3_microstrip(self):
        z = differential_z(self.h, 6.0, 6.0, self.t, 4.2, "microstrip")
        self.assertIsNotNone(z)
        self.assertAlmostEqual(z, 95.84, places=1)

    def test_usb_recommendation(self):
        z = differential_z(self.h, 8.5, 18.0, self.t, 4.2, "microstrip")
        self.assertAlmostEqual(z, 89.95, places=1)
        self.assertEqual(impedance_level(z, 90.0)[0], "pass")

    def test_stripline_lower_than_microstrip_for_same_geometry(self):
        zm = differential_z(self.h, 6.0, 6.0, self.t, 4.2, "microstrip")
        zs = differential_z(self.h, 6.0, 6.0, self.t, 4.2, "stripline")
        self.assertLess(zs, zm)

    def test_recommend_90(self):
        rec = recommend(90.0, self.h, 4.2, self.t, "microstrip")
        self.assertIsNotNone(rec)
        self.assertLessEqual(abs(rec["z"] - 90.0), 90.0 * 0.04)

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
