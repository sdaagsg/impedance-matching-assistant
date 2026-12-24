#!/usr/bin/env python3
"""打包嘉立创EDA专业版扩展 .eext（zip，无第三方依赖）。"""
from __future__ import annotations

import json
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
INCLUDE = [
    "extension.json",
    "dist/index.js",
    "iframe/index.html",
    "images/logo.png",
    "README.md",
    "LICENSE",
]


def main() -> int:
    manifest = json.loads((ROOT / "extension.json").read_text(encoding="utf-8"))
    out = ROOT / "dist" / f"impedance-matching-assistant_v{manifest['version']}.eext"
    missing = [name for name in INCLUDE if not (ROOT / name).is_file()]
    if missing:
        raise SystemExit("缺少文件: " + ", ".join(missing))
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as zf:
        for name in INCLUDE:
            zf.write(ROOT / name, name)
    print(f"built {out} ({out.stat().st_size} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
