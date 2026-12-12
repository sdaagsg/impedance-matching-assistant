# 开发记录

> 记录关键决策、踩坑与验证，便于复现与评审。时间为本地时间（Asia/Shanghai）。

## 2026-12-12 · 阶段 0：立项与格式调研

- 确认比赛要求：真实接入 EDA 工程、3 个可复现案例、中文 README、验收表、视频、GitHub 连续提交。
- 确认嘉立创EDA专业版 **4.1.128** 已安装；`.eprj3` 是 4.x 的 folder 工程格式。
- 阅读官方格式文档与 `validate-source.js`；确认 `.eprj3` 只是索引，`.epcb2` 才是逐行记录流。
- 决定放弃“外部 Python GUI 读写文件”的初版形态，改为 EDA 内 `.eext` 扩展：读取当前工程、调用官方 API，避免直接改 JSON 的兼容风险。

**关键教训**：一开始做的独立 tkinter 工具能改文件，但不是用户要的“插件插入 EDA 使用”；形态错误，后续全部重做。需求确认比实现更重要。

## 2026-12-12 · 阶段 1：扩展骨架

- 建立 `extension.json`：`name/uuid/displayName/version/engines/categories/entry/headerMenus`。
- 入口 `dist/index.js` 用 IIFE，导出 `openDiffPairInspector` / `aboutDiffPairInspector`。
- `eda.sys_IFrame.openIFrame('/iframe/index.html', 1280, 820, ...)` 打开面板。
- 踩坑：入口必须挂到 `edaEsbuildExportName`；`.eext` 是 zip，不是单文件。

## 2026-12-12 · 阶段 2：识别与检查算法

- 识别规则：`D+/D-`、`+/-`、`_P/_N`（含 TX/RX 标签）、`DP/DM`；前缀一致；电源地正则排除。
- 长度：逐段中心线求和；与 `eda.pcb_Net.getAllNets().length` 对照，DP2 差 0.84mil、DP4 差 0.97mil、DP3 差 3.14mil，量级一致。
- 间距：同层、方向余弦 ≥cos15°、投影重叠 ≥1mil，边到边计算；统计 min/typ/max。
- 阻抗：IPC-2141 单端 + 边耦合修正 `Zdiff = 2*Z0*(1-0.48*exp(-0.96*s/h))`。
- 判级：长度差、间距突变/过窄、阻抗 ±10%/±25%、未布线。

**关键教训**：EDA 坐标单位是 **mil**，不是 mm；早期把 1040 当 mm 导致阻抗荒谬。所有 UI 参数统一标单位并在内部换算。

## 2026-12-12 · 阶段 3：单页仪表盘 UI

- 三栏：左参数、中 KPI + 表格、右详情 + 阻抗半圆表盘。
- 浏览器 `mockEda()` 注入 8 对演示数据，便于无 EDA 调试；真实 EDA 走 `eda.*`。
- 视觉迭代：修 CSS `v ar` 笔误、mock 间距为 0 导致全红、120Ω 推荐 17mil 不合理（限制 4–12mil，误差 >4% 不硬推）。
- 最终界面截图见 `docs/images/case3-overview.png`。

**关键教训**：表格“间距”列显示中位数会让 6–14mil 被误读为 10mil；改为 `min–max` 展示，详情保留完整范围。

## 2026-12-12 · 阶段 4：真实 EDA 接入

- 安装：`高级 → 扩展管理器 → 导入`，隐藏 `input[type=file]` 可用 CDP `DOM.setFileInputFiles` 自动化。
- 打开空 PCB：插件显示 0 对，不崩溃。
- 打开 tryd 实板：20 网络 / 6 对（DP1–DP6），长度差与 API 对照一致；高亮正网络生效。
- 打开自建 `case3_configured.eprj3`：10 网络 / 3 对，证明生成的 `.eprj3` 能被 4.1.128 真实打开。
- 写入 case1：首次 toast 成功但磁盘未变，根因是调用了 `eda.pnl_Document.save()`；改为 `eda.pcb_Document.save()` 后 mtime 与 `differentialName` 立即落盘。

**关键教训**：EDA 的 `pnl_Document`（面板）与 `pcb_Document`（PCB）不是一回事；保存必须用后者。

## 2026-12-12 · 阶段 5：用例、文档与发布

- 生成 3 套 `.eprj3`：USB 干净板、以太网长度差、混合接口间距波动；均通过官方 validator，并实际打开。
- 修间距列展示（min–max）；版本 1.0.3，重新打包、导入、重启验证。
- 版本迭代到 1.0.5：修保存 API（`pnl_Document` → `pcb_Document`）、报告导出（替代不可靠的剪贴板复制）、报告头 mm 精度、按钮启用时序。
- 版本 1.0.6：新增默认差分规则写入（线宽/间距/等长公差），首次扫描读取 EDA 实际线宽/间距（等长阈值保留用户设置），写前确认、写后回读并保存；修正规则行取值（`defaultValue` 而不是 `value`）。
- 版本 1.0.7：补充无下划线的 `P/N` 后缀识别（如 `TXP/TXN`、`RXP/RXN`），与 EDA 自带“正/负网络特征 P/N”对齐；排除 `DP/DN` 这类以 D 结尾的前缀，避免误配。
- 版本 1.2.1：新增“回流检查”。读取 GND `pcb_PrimitivePour` 的 `complexPolygon`，按层建立参考铜，对高速网络每 20mil 采样，输出覆盖率、最大连续缺口、跨分割/无参考风险，并支持定位；新增 `ref_split` 测试工程（GND 平面中央 100mil 缺口），实测 TEST_TX 覆盖率 68.6%、检测到 100mil 跨分割。
- 版本 1.2.1（续）：回流报告加入绿/红覆盖条和“看缺口”缩放；差分对按 USB/Thunderbolt、显示/摄像头、存储/高速总线、网络、内存、工业总线分组，逐组给标准依据与目标阻抗；问题提示改为“对工程意味着什么”的后果说明。
- 判级校准：长度差 >阈值仅需关注、>2 倍才高风险；阻抗 10%–25% 需关注、>25% 高风险；间距 <35% 规则值才高风险。左栏新增“第一次用？”解释，详情新增“为什么这样判？”与判级尺度，避免一超阈值就红。
- 版本 1.2.2：**移除主界面的“回流检查”入口**。原因：EDA 扩展是弹窗形态，报告会遮住画布；用户必须关掉报告才能看 PCB，关掉后报告与选中行也丢失；“看缺口”只能缩放到矩形区域，无法持续画出可交互回流路径。评审后判断实用性不足，撤掉该功能与截图/文档承诺，保留 `docs/HIGH_SPEED_GUIDE.md` 中的回流理论作为人工检查清单。
- 文档：README、tests/README、ACCEPTANCE、APPLICATION、DEMO_SCRIPT、COMPETITION、HIGH_SPEED_GUIDE、本记录。
- 本地 7 个分阶段提交完成；待办：GitHub 公开仓库、演示视频。

## 实际本地提交

```text
35a340e chore: 初始化差分对合规官扩展骨架
56b8f73 feat: 实现差分对识别、阻抗/长度/间距合规审查与可视化仪表盘
6f13122 test: 增加 3 套可复现 .eprj3 测试用例
9653f75 docs: 完成 README、验收表、申报文案与演示脚本
43e03d9 build: 提交 v1.0.3 可安装扩展包
40743bb feat: 发布 v1.0.5，完善报告导出与交付截图
1227a9b docs: 修正对比口径并补全开发记录
e33060d feat: 增加默认差分规则写入，发布 v1.0.6
6a5114e fix: 支持无下划线 P/N 差分对命名，发布 v1.0.7
b0d27e5 feat: 增加参考平面/回流路径预判，发布 v1.1.0
dfd18be docs: 记录 v1.1.0 提交
2a51dbb docs: 增加新手高速三概念并重打包 v1.2.1
（本条）refactor: 移除遮挡画布的回流检查入口，发布 v1.2.2
（本条）feat: 长度差计入过孔并标注估算口径，发布 v1.2.3
- 实测 4.1.128 `pcb_Net.getNetLength()` 返回 0，暂不能直接采用 EDA 长度；改为“铜线逐段 + 过孔数 × 1.6mm 板厚”估算，并在表格/详情标注“含过孔”。
- 过孔通过 `pcb_PrimitiveVia.getAll()` 读取，按 net 分组；P/N 过孔数量不一致时可在长度差中体现，避免“线看等长、实板因过孔不等长”。
- 明确边：盲埋孔按通孔近似，焊盘内部长度未计，阻抗不把过孔硬塞进 Zdiff。

（本条）feat: 阻抗按层区分表层微带/内层带状线，发布 v1.2.4
- 从 `pcb_Layer.getStackup()` 读取铜层顺序，判断 Top/Bottom/Inner；表层用微带，内层用带状线 b=2h 近似。
- h/εr/铜厚仍为手填，尚未逐层读取介质厚度；内层上下介质不对称时误差更大，界面已注明。
```

## 2026-12-12 · 阶段 11：叠层来源切换（v1.3.0）

- 新增“叠层来源”：手填参数 / EDA 叠层；默认手填，保持 2 层演示工程的历史结果可复现。
- EDA 叠层模式按主走线层读取相邻介质厚度、εr 和铜层厚度；内层取上下介质平均，`b=h上+h下`。
- 2 层 case3 切 EDA 后：h≈59.45mil、εr=4.5、t≈1.379mil，6/6mil 表层约 163.7Ω；证明真实 1.6mm 2层几何不适合 90Ω，而不是公式错误。
- 手填/EDA 切换实测：切回手填恢复 95.8Ω，未污染原案例。
- 界面提示补充“适用约 10GHz 以内”。

## 2026-12-12 · 阶段 12：内层偏置带状线（v1.3.1）

- 内层不再只用上下介质平均值，而是保留 h上/h下、εr上/εr下。
- 对称带状线改为 `b=2h+t`，计入铜厚；偏置时两侧各算 `Z0(h1,er1)`、`Z0(h2,er2)`，再按 `Z0=2Z1Z2/(Z1+Z2)` 组合，耦合高度取 `(h1+h2)/2`。
- 公式参考脚本新增 `stripline_z0_asymmetric()`；回归测试 9 条通过。
- 示例：h1=0.08mm、h2=0.16mm、εr=4.2/4.5、w=s=6mil、t=0.035mm，偏置模型约 53.6Ω；同总厚度对称约 60.5Ω。
- 界面详情显示 h上/h下、εr上/εr下，模型标签改为“内层偏置带状线”。

## 复现命令

```bash
python build.py
# 生成 dist/diffpair-inspector_v1.3.1.eext
```

```bash
node /path/to/validate-source.js tests/cases/case3_mixed/pcb/main.epcb2 --json
# ok: true
```


## 2026-12-12 · 阶段 13：JLC 官方叠层与校准（v1.3.4）

- 从嘉立创阻抗计算神器的 19 个 4 层 1.6mm 叠层中提取；另补入 1 个 6 层 JLC06161H-3313 叠层 L1/L2 介质厚度、εr、铜厚，形成 `data/jlc_stackups.json`；
- 界面增加“JLC 官方叠层（内置）”：选中型号自动带入 L1 的 h/εr/t，内层按 L2/L3 上下介质分别计算；
- 用 21 组官方外层差分结果校准耦合系数：0.48 → **0.55**；平均绝对偏差 **1.47%**，最大 **3.13%**；
- 新增 `scripts/check_official_samples.py` 与 `docs/OFFICIAL_SAMPLES.md`，并把官方工艺参数（T1=1.6mil、C1/C2/C3、CEr=3.8、W2=W1−0.5mil）记录为边界说明；
- 初级提示改为可折叠，避免小窗口左栏溢出；
- 叠层下拉按“常用推荐（已校准）”和“其他叠层（未单独校准，误差略大）”分组，常用组保留 7628/3313/3313A/6层3313；
- 回归测试 9 条通过。

## 复现命令（v1.3.4）

```bash
python build.py
python -m unittest discover tests -v
python scripts/check_official_samples.py
```
