# 可复现测试用例

四套工程均为合法的嘉立创EDA专业版 folder 工程（`.eprj3` + `pcb/*.epcb2`），已用官方 `validate-source.js` 校验，并在 **嘉立创EDA专业版 4.1.128** 中实际打开。

## 通用步骤

1. 启动嘉立创EDA专业版 4.1.128。
2. `文件 → 打开`，选择下表中的 `.eprj3` 文件（或直接把 `.eprj3` 拖入窗口）。
3. 在工程树中双击 `Board1 → main`，打开 PCB 文档。
4. 顶部 **高级 → 差分对合规 → 打开合规仪表盘**。
5. 保持默认参数：h=0.12mm，εr=4.2，t=0.035mm，等长阈值 5mil，间距突变 2mil。
6. 点击 **重新扫描**，按下表核对结果；需要回流检查时再点 **回流检查**。

## 用例 1：USB 干净板

- 工程：`case1_usb_clean/case1_usb_clean.eprj3`
- 输入：USB_DP/DM、USB3_TX_P/N、USB3_RX_P/N + VCC/GND
- 预期：
  - 已扫描 **8 个网络 / 3 对**
  - KPI：3 通过 / 0 需关注 / 0 高风险
  - 3 对均为“待写入”，按钮显示 **写入缺失差分对 (3)**
  - 点击写入 → 二次确认 → toast“写入完成：成功 3 对”，行状态变“已配置 · 已写入”
  - 保存后重新打开，3 对仍存在

实测：写入成功 3 对；`pcb/main.epcb2` 中 `NET` 记录的 `differentialName` 已写入；重新扫描不再出现“待写入”。

## 用例 2：以太网长度差

- 工程：`case2_eth_length/case2_eth_length.eprj3`
- 输入：ETH_TX_P/N（N 比 P 长 25mil）、ETH_RX_P/N
- 预期：
  - 已扫描 **6 个网络 / 2 对**
  - `ETH_TX`：长度差 **25.0mil** → **高风险**
  - `ETH_RX`：长度差 0 → 通过

实测：`ETH_TX` 25.0mil，高风险；`ETH_RX` 0.0mil，通过。

## 用例 3：混合接口 / 间距波动

- 工程：`case3_mixed/case3_mixed.eprj3`
- 输入：USB、PCIE_TX、RS485、CAN_H/L、VBUS/GND
- 预期：
  - 已扫描 **10 个网络 / 3 对**
  - `USB`：90Ω 目标，95.8Ω（+6.5%）→ 通过
  - `RS485`：120Ω 目标，104.7Ω（−12.8%），间距 **6.0–14.0mil** → 需关注
  - `PCIE_TX`：85Ω 目标，95.8Ω（+12.8%）→ 需关注
  - `CAN_H/L` 不按差分对误配

实测：1 通过 / 2 需关注 / 0 高风险；RS485 行“间距”列显示 `6.0–14.0 mil`。

### 规则写入附加验证（case3）

1. 打开 case3 仪表盘；左栏“规则线宽/规则间距”应读出默认 10mil / 6mil；等长阈值默认 5mil（用于本次检查与规则公差）。
2. 改为 8 / 7 / 5mil，点 **写入默认规则** → 确认。
3. 预期 toast：“规则已写入并保存：differentialPair · 宽 8.0 / 距 7.0 mil”。
4. 重新扫描或重开工程，规则输入应仍为 8 / 7 / 5。
5. 验证后从 Git 恢复 case3，避免测试值进入提交。

实测：写后 `getCurrentRuleConfiguration()` 回读 `defaultValue=0.2032/0.1778mm`、`differentailPairLenTolerMax=0.127mm`；`pcb/main.epcb2` mtime 更新；随后已从 Git 恢复。


## 用例 4：参考平面分割 / 回流路径

- 工程：`ref_split/pn_case.eprj3`
- 构造：Bottom 层两块 GND 覆铜，左侧 0–450mil、右侧 550–1200mil，中间留 100mil 分割缝；Top 层放 `TXP`（0–800mil）、`TEST_TX`（0–800mil，y=0）、`TEST_RX`（200–1200mil，y=300mil）、`USB_OK`（50–300mil，完整落在左侧铜上）。
- 预期：
  - 点击 **回流检查** → 参与检查 9 条高速网络/层组合；
  - `TEST_TX`、`TEST_RX`、`TXP` 等跨分割 → 风险，覆盖率约 68%–88%，检测到 100mil 跨分割；
  - `USB_OK` → 覆盖 100%、最大缺口 0mil、通过；
  - 点“定位”可在画布高亮对应网络。
- 复现时若报告为空：确认当前文档是 PCB、GND 覆铜已重建，且先点过一次 **重新扫描**。

实测（4.1.128）：9 条参与检查，1 通过 / 0 关注 / 8 风险；`USB_OK` 100%，`TEST_TX` 68.6% / 220mil 缺口、跨分割 100mil。

## 无下划线 P/N 命名

EDA 自带“自动生成差分对”允许把正/负网络特征设为 `P` / `N`，因此真实工程里常见 `TXP/TXN`、`RXP/RXN`。v1.0.7 已支持这种写法：按末尾单字符 P/N 配对，前缀必须一致；`DP/DN` 这类前缀以 D 结尾的命名会被排除，避免与 `DP/DM` 混淆。

已在真实「蓝桥14」工程的 PCB 上验证：`TXP/TXN` → TX、`RXP/RXN` → RX，均显示为 `P/N` 规则；连同 `USB3_RX_P/N` 共识别 3 对。

## 格式校验

```bash
node /path/to/validate-source.js tests/cases/case1_usb_clean/pcb/main.epcb2 --json
```

四份 PCB 记录流均返回 `ok: true`，0 error / 0 warning；仅有 `REF_UNVERIFIABLE` info（META.board 指向完整工程中的板对象，单 PCB 文件无法解析，属预期）。

## 说明

- 仓库中的 `case1` 为初始状态；写入测试会修改工程文件，复测前请从 Git 恢复该目录。
- 四个用例的几何均为手工构造的直线段，仅用于验证识别、长度、间距、阻抗与写入链路，不代表真实板厂叠层。
