# 可复现测试用例

三套工程均为合法的嘉立创EDA专业版 folder 工程（`.eprj3` + `pcb/*.epcb2`），已用官方 `validate-source.js` 校验，并在 **嘉立创EDA专业版 4.1.128** 中实际打开。

## 通用步骤

1. 启动嘉立创EDA专业版 4.1.128。
2. `文件 → 打开`，选择下表中的 `.eprj3` 文件（或直接把 `.eprj3` 拖入窗口）。
3. 在工程树中双击 `Board1 → main`，打开 PCB 文档。
4. 顶部 **高级 → 差分对合规 → 打开合规仪表盘**。
5. 保持默认参数：h=0.12mm，εr=4.2，t=0.035mm，等长阈值 5mil，间距突变 2mil。
6. 点击 **重新扫描**，按下表核对结果。

## 用例 1：USB 干净板

- 工程：`case1_usb_clean/case1_usb_clean.eprj3`
- 输入：USB_DP/DM、USB3_TX_P/N、USB3_RX_P/N + VCC/GND
- 预期：
  - 已扫描 **8 个网络 / 3 对**
  - KPI：3 通过 / 0 警告 / 0 错误
  - 3 对均为“待写入”，按钮显示 **写入缺失差分对 (3)**
  - 点击写入 → 二次确认 → toast“写入完成：成功 3 对”，行状态变“已配置 · 已写入”
  - 保存后重新打开，3 对仍存在

实测：写入成功 3 对；`pcb/main.epcb2` 中 `NET` 记录的 `differentialName` 已写入；重新扫描不再出现“待写入”。

## 用例 2：以太网长度差

- 工程：`case2_eth_length/case2_eth_length.eprj3`
- 输入：ETH_TX_P/N（N 比 P 长 25mil）、ETH_RX_P/N
- 预期：
  - 已扫描 **6 个网络 / 2 对**
  - `ETH_TX`：长度差 **25.0mil** → **错误**
  - `ETH_RX`：长度差 0 → 通过

实测：`ETH_TX` 25.0mil，错误；`ETH_RX` 0.0mil，通过。

## 用例 3：混合接口 / 间距波动

- 工程：`case3_mixed/case3_mixed.eprj3`
- 输入：USB、PCIE_TX、RS485、CAN_H/L、VBUS/GND
- 预期：
  - 已扫描 **10 个网络 / 3 对**
  - `USB`：90Ω 目标，95.8Ω（+6.5%）→ 通过
  - `RS485`：120Ω 目标，104.7Ω（−12.8%），间距 **6.0–14.0mil** → 警告
  - `PCIE_TX`：85Ω 目标，95.8Ω（+12.8%）→ 警告
  - `CAN_H/L` 不按差分对误配

实测：1 通过 / 2 警告 / 0 错误；RS485 行“间距”列显示 `6.0–14.0 mil`。

## 格式校验

```bash
node /path/to/validate-source.js tests/cases/case1_usb_clean/pcb/main.epcb2 --json
```

三份 PCB 记录流均返回 `ok: true`，0 error / 0 warning；仅有 `REF_UNVERIFIABLE` info（META.board 指向完整工程中的板对象，单 PCB 文件无法解析，属预期）。

## 说明

- `case1` 在写入测试后会产生差分对字段；如需回到初始状态，删除工程目录后重新解压/复制原始用例。
- 三个用例的几何均为手工构造的直线段，仅用于验证识别、长度、间距、阻抗与写入链路，不代表真实板厂叠层。
