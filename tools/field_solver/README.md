# 离线 2D 场求解校准工具

这不是插件运行时的一部分，而是开发期的独立复核工具：

- `fem2d.py`：用开源 [scikit-fem](https://github.com/kinnala/scikit-fem) 解 2D 准静态 Laplace 方程，计算外层差分对奇模阻抗。
- `calibrate.py`：读取 `data/official_samples.json`、`data/jlc_stackups.json`，对每个样本同时算“插件经验式”和“2D FEM”，和嘉立创官方值比较，生成：
  - `data/field_solver_samples.json`
  - `docs/FIELD_SOLVER_CALIBRATION.md`

## 运行

```bash
python -m venv .venv-solver
.venv-solver\Scripts\python -m pip install -r tools/field_solver/requirements.txt
.venv-solver\Scripts\python tools/field_solver/calibrate.py --res 12
```

Linux/macOS 把 `.venv-solver\Scripts\python` 换成 `.venv-solver/bin/python`。

## 已建模 / 未建模

已建模：矩形铜线（下宽 W1）、介质层、空气、阻焊层（C1=1mil、C2=0.6mil、Dk=3.8）。

未建模：蚀刻梯形（W2=W1-0.5mil）、铜粗糙度、过孔/连接器、有限长、内层非对称带状线、共面差分。

## 依赖与许可

`scikit-fem` 为 BSD-3-Clause；`numpy`/`scipy` 为 BSD。它们只在离线校准环境安装，不打包进 `.eext`，不影响插件“仅 Python 标准库 + 轻量依赖”的定位。
