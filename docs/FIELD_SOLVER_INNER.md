# 内层带状线二维 FEM 校准

v1.7.1 使用修正线间介电常数后的模型。原始样本见 [inner_validation.json](../data/inner_validation.json)，可执行脚本见 [validate_inner.py](../tools/field_solver/validate_inner.py)。

- 15 个对称截面用于最小二乘拟合，相对残差为模型值除以 FEM 值再减一。
- 16 个不同的对称截面作为留出集，未参与拟合。另用 9 个偏置截面对照最坏偏差。
- 输入数组按 h1、h2、ε1、ε2、t、w、s 排列。厚度单位为 μm，线宽和线间距为 mil。记录中的 resolution 为 12。

[偏差和实机复验步骤](VALIDATION_1.7.1.md)与[实际计算公式](FORMULAS.md)列出了新旧对照和适用范围。样本尚未覆盖所有材料与几何组合，也未做独立网格收敛研究或阻抗测试条实测。
