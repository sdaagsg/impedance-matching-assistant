# 可复现测试用例

运行 node tests/sections.cjs 核对反推和数值网格；运行 node tests/osh_external.cjs 核对 OSH Park 外部样本。参见 [反推和精度复核](../docs/VALIDATION_1.7.3.md)。

## v1.7.7 窗口可调与 v1.7.5 精简界面

运行 python -B -m unittest discover -s tests -v，使用 Node.js 执行源码和打包后页面的同一组 133 个检查点。测试使用三套工程的网络和直线记录以及模拟接口。下表按手填 h=0.12 mm、εr=4.2、t=0.035 mm、长度容差 5 mil、规则间距 6 mil 复现。

| 对象 | 首要建议 | 核对要点 |
|---|---|---|
| USB | 保持现状 | 目标 90 Ω，估算 93.5 Ω，差 +3.5 Ω |
| ETH_TX | 补长较短侧 | 长度差 25 mil，至少补 20 mil |
| PCIE_TX | 两线加宽 | 间距保持 6 mil，线宽从 6 改到 7.15 mil，约 85.0 Ω |
| RS485 | 检查断点 | 先检查负线的分离铜段，暂不推荐线宽 |

在浏览器打开 iframe/index.html 使用内置演示数据。内置演示与三套工程是不同的输入，演示中 USB3_TX 的长度差为 20 mil。选中 PCIE_TX 展开试算并把线宽改回 6 mil，结果应为 93.5 Ω。试算不改变规则输入和 PCB。真实编辑器写入仍须用工程副本验证。

## 历史用例与实机验收参考

以下记录沿用旧版判级和按钮名称。v1.7.2 请从检查明细及 CSV 核对原判级。


v1.7.1 的自动化测试使用真实工程的 NET、LINE 数据和模拟接口。实机写入请使用工程副本，参考[验收说明](../docs/VALIDATION_1.7.1.md)。

三套工程均为合法的嘉立创EDA专业版 folder 工程（`.eprj3` + `pcb/*.epcb2`），已用官方 `validate-source.js` 校验，并在 **嘉立创EDA专业版 4.1.128** 中实际打开。

## 通用步骤

1. 启动嘉立创EDA专业版 4.1.128。
2. `文件 → 打开`，选择下表中的 `.eprj3` 文件（或直接把 `.eprj3` 拖入窗口）。
3. 在工程树中双击 `Board1 → main`，打开 PCB 文档。
4. 顶部 **高级 → 阻抗匹配助手 → 打开阻抗匹配助手**。
5. 保持默认参数：h=0.12mm，εr=4.2，t=0.035mm，等长阈值 5mil，间距突变 2mil。
6. 点击 **重新扫描**，按下表核对结果。

## 用例 1：USB 干净板

- 工程：`case1_usb_clean/case1_usb_clean.eprj3`
- 输入：USB_DP/DM、USB3_TX_P/N、USB3_RX_P/N + VCC/GND
- 预期：
  - 已扫描 **8 个网络 / 3 对**
  - KPI：3 通过 / 0 需关注 / 0 高风险
  - 3 对均为“待写入”，按钮显示 **写入缺失差分对 (3)**
  - 点击写入 → 二次确认 → toast“已回读并保存 3 对差分对”，行状态变“已配置 · 已写入”
  - 保存后重新打开，3 对仍存在

旧版实测记录：写入成功 3 对；`pcb/main.epcb2` 中 `NET` 记录的 `differentialName` 已写入；重新扫描不再出现“待写入”。

## 用例 2：以太网长度差

- 工程：`case2_eth_length/case2_eth_length.eprj3`
- 输入：ETH_TX_P/N（N 比 P 长 25mil）、ETH_RX_P/N
- 预期：
  - 已扫描 **6 个网络 / 2 对**
  - `ETH_TX`：长度差 **25.0mil** → **高风险**
  - `ETH_RX`：长度差 0 → 通过

旧版实测记录：`ETH_TX` 25.0mil，高风险；`ETH_RX` 0.0mil，通过。

## 用例 3：混合接口 / 间距波动

- 工程：`case3_mixed/case3_mixed.eprj3`
- 输入：USB、PCIE_TX、RS485、CAN_H/L、VBUS/GND
- 预期：
  - 已扫描 **10 个网络 / 4 对**
  - `USB`：90Ω 目标，约 93.5Ω（+3.9%）→ 通过
  - `RS485`：120Ω 目标，约 93.5Ω（−22.1%），间距 **6.0–14.0mil** → 需关注
  - `PCIE_TX`：85Ω 目标，约 93.5Ω（+10.0%）→ 需关注
  - `CAN_H/L` 识别为 CAN，目标 120 Ω，建议复核

v1.7.1 离线模拟结果为 1 通过 / 3 需关注 / 0 高风险；RS485 行“间距”列显示 `6.0–14.0 mil`。

### 规则写入附加验证（case3）

1. 打开 case3 仪表盘；左栏“规则线宽/规则间距”应读出默认 10mil / 6mil；等长阈值默认 5mil（用于本次检查与规则公差）。
2. 改为 8 / 7 / 5mil，点 **写入默认规则** → 确认。
3. 预期 toast：“默认规则已逐层回读并保存，核对规则名”。
4. 重开工程，在 EDA 规则管理中核对 8 / 7 / 5 mil，插件分析阈值独立设置。
5. 验证后从 Git 恢复 case3，避免测试值进入提交。

旧版实测记录：写后 `getCurrentRuleConfiguration()` 回读 `defaultValue=0.2032/0.1778mm`、`differentailPairLenTolerMax=0.127mm`；`pcb/main.epcb2` mtime 更新；随后已从 Git 恢复。


## 无下划线 P/N 命名

EDA 自带“自动生成差分对”允许把正/负网络特征设为 `P` / `N`，因此真实工程里常见 `TXP/TXN`、`RXP/RXN`。v1.0.7 已支持这种写法：按末尾单字符 P/N 配对，前缀必须一致；`DP/DN` 这类前缀以 D 结尾的命名会被排除，避免与 `DP/DM` 混淆。

已在真实「蓝桥14」工程的 PCB 上验证：`TXP/TXN` → TX、`RXP/RXN` → RX，均显示为 `P/N` 规则；连同 `USB3_RX_P/N` 共识别 3 对。

## 格式校验

```bash
node /path/to/validate-source.js tests/cases/case1_usb_clean/pcb/main.epcb2 --json
```

三份 PCB 记录流均返回 `ok: true`，0 error / 0 warning；仅有 `REF_UNVERIFIABLE` info（META.board 指向完整工程中的板对象，单 PCB 文件无法解析，属预期）。

## 说明

- 仓库中的 `case1` 为初始状态；写入测试会修改工程文件，复测前请从 Git 恢复该目录。
- 三个用例的几何均为手工构造的直线段，仅用于验证识别、长度、间距、阻抗与写入链路，不代表真实板厂叠层。
