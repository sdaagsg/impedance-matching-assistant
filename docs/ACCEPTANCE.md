# 项目目标验收表

项目：**差分对合规官 · DiffPair Inspector**
形态：嘉立创EDA专业版 4.1+ 扩展（`.eext`）
验收环境：Windows 11 + 嘉立创EDA专业版 4.1.128
验收日期：2026-12-12

## 一、功能验收

| 编号 | 验收项 | 验收标准 | 结果 | 证据 |
| --- | --- | --- | --- | --- |
| F-01 | 扩展安装 | 扩展管理器导入 `.eext` 成功，菜单出现 | 通过 | `dist/diffpair-inspector_v1.1.0.eext` 实测导入；菜单「高级 → 差分对合规」 |
| F-02 | 读取当前工程 | 不选文件，直接读取当前打开的 PCB | 通过 | 读取 `pcb_Net.getAllNetsName` / `pcb_PrimitiveLine.getAll` / `pcb_Drc.getAllDifferentialPairs` |
| F-03 | 差分对识别 | 覆盖 `_P/_N`、`P/N`、`+/-`、`DP/DM`、`TX_P/TX_N`、`RX_P/RX_N`、`D+/D-` | 通过 | `case1` 识别 USB/DP-DM 与 USB3 TX/RX；`case2` ETH；`case3` RS485/PCIE；另在真实「蓝桥14」工程验证 `TXP/TXN`、`RXP/RXN` 识别为 TX/RX 两对 |
| F-04 | 电源地排除 | `GND/VCC/VBUS/3V3...` 不参与配对 | 通过 | `case1` 中 VCC/GND 未配对；`case3` 中 VBUS/GND 未配对 |
| F-05 | 接口与目标阻抗 | 按接口映射 90/100/120/85Ω | 通过 | USB 90、ETH 100、RS485 120、PCIE 85 |
| F-06 | 阻抗估算 | 根据 h/εr/t/w/s 估算差分阻抗 | 通过 | case3：h=0.12mm、w=6mil、s=6mil → 95.8Ω |
| F-07 | 阻抗判级 | 偏差 >±10% 警告，>±20% 错误 | 通过 | case3 RS485 −12.8% 警告；case2 −4.2% 通过 |
| F-08 | 线宽/间距建议 | 给出可执行的 w/s 组合与预估阻抗 | 通过 | case1 建议 8.5/18.0mil → 89.9Ω；case2 建议 6.0/7.5mil → 99.9Ω |
| F-09 | 长度差检查 | 逐段求和，默认阈值 5mil，超差报错 | 通过 | case2 ETH_TX 25.0mil → 错误；case1 0.0mil → 通过 |
| F-10 | 间距一致性 | 统计 min/typ/max，突变/过窄告警 | 通过 | case3 RS485 6.0–14.0mil → 警告 |
| F-11 | 未布线检查 | 识别到差分对但无走线时告警 | 通过 | 空 PCB 显示 0 对；无走线网络标记“未布线” |
| F-12 | 一键写入 | 只创建缺失差分对，逐对报告成功/失败 | 通过 | case1 写入 3 对成功；`NET.differentialName` 落盘 |
| F-13 | 保存工程 | 建对或写规则后立即保存，不依赖手动 Ctrl+S | 通过 | 写入后 `pcb/main.epcb2` mtime 与内容立即更新；规则写入同样落盘 |
| F-14 | 幂等 | 重复扫描不重复创建，已存在标记“已写入” | 通过 | case1 写入后重扫显示“已配置 · 已写入”，按钮“差分对已齐全” |
| F-15 | 可视化 | KPI + 表格 + 阻抗表盘 + 问题/建议 | 通过 | `docs/images/case3-overview.png` |
| F-16 | 网络定位 | 点按钮高亮正/负网络 | 通过 | tryd 实板点“定位正网络”画布高亮并 toast |
| F-17 | 报告导出 | 文本报告 / CSV 可保存、可读 | 通过 | 实测保存 `diffpair-report.txt`（报告头叠层正确）与 `diffpair-compliance.csv`（BOM，Excel 不乱码） |
| F-18 | 性能 | 20 网络 / 6 对扫描 + 渲染 < 2s | 通过 | tryd 实板扫描即时返回 |
| F-19 | 规则写入 | 可写默认差分线宽/间距/等长公差，写后回读校验并保存 | 通过 | case3 读取默认线宽/间距 10/6mil，分析阈值 5mil；改为 8/7/5mil 后 toast“规则已写入并保存”；回读 0.2032/0.1778/0.127mm；`main.epcb2` 落盘；测试后从 Git 恢复初始状态 |
| F-20 | 回流路径预判 | 读取 GND 覆铜，沿高速线采样，输出覆盖率、最大连续缺口、跨分割/无参考风险并可定位 | 通过 | `ref_split`：TEST_TX 覆盖率 68.6%、检测到 100mil 跨分割、最大缺口 220mil；USB_OK 覆盖率 100% 判通过 |

## 二、可靠性与兼容性

| 编号 | 验收项 | 验收标准 | 结果 | 证据 |
| --- | --- | --- | --- | --- |
| R-01 | 真实 EDA 打开 | 3 套 `.eprj3` 可被 4.1.128 打开 | 通过 | case1/case2/case3 均实际打开并显示走线 |
| R-02 | 记录流格式 | `validate-source.js` 返回 ok | 通过 | 4 份 PCB 文档 0 error / 0 warning（含 ref_split） |
| R-03 | API 兼容 | 兼容 4.1.128 的 BETA 差分对 API | 通过 | `getAllDifferentialPairs` / `createDifferentialPair` 实测 |
| R-04 | 保存失败处理 | 保存失败不静默，写入结果逐对提示 | 通过 | 代码 catch 并显示“保存失败: ...” |
| R-05 | 空板/无网络 | 不崩溃，显示空状态 | 通过 | 15.eprj2 空 PCB 显示 0 对 |
| R-06 | 非 PCB 页面 | 菜单不误出现/不崩溃 | 通过 | 开始页无「差分对合规」菜单 |
| R-07 | 权限/路径 | 不依赖固定盘符；HOME 异常有说明 | 通过 | 文档说明 HOME/USERPROFILE 问题 |
| R-08 | 纯静态依赖 | 无 Node/Python/网络依赖 | 通过 | 扩展仅 HTML/CSS/JS；构建才用 Python |

## 三、比赛交付物

| 编号 | 交付物 | 状态 | 位置/说明 |
| --- | --- | --- | --- |
| D-01 | 可安装扩展 | 完成 | `dist/diffpair-inspector_v1.1.0.eext` |
| D-02 | 源码 | 完成 | `extension.json`、`dist/index.js`、`iframe/index.html` |
| D-03 | 中文 README | 完成 | `README.md` |
| D-04 | 目标验收表 | 完成 | 本文件 |
| D-05 | 4 个测试案例 | 完成 | `tests/cases/`（含 `ref_split` 回流测试） |
| D-06 | 立项申报文案 | 完成 | `docs/APPLICATION.md` |
| D-07 | 演示视频脚本 | 完成 | `docs/DEMO_SCRIPT.md` |
| D-08 | 开发记录 | 完成 | `docs/DEVELOPMENT_LOG.md` |
| D-09 | GitHub 公开仓库 | **待完成** | 需创建远程仓库并 push，保留分阶段 commit |
| D-10 | 演示视频成片 | **待完成** | 按脚本录制 4–5 分钟 |
| D-11 | 话题标签 | 完成（文档内） | README/视频简介需带 `#嘉立创EDA AI生态热身赛` |

## 四、已知限制

1. 阻抗是经验公式，不是场求解器；只适用于表层微带、常规 FR4。
2. 间距只检查同层并行段，不覆盖过孔/焊盘/跨层换层。
3. 规则写入只作用于“默认差分规则”，不处理已单独指定规则的差分对，也不做逐对规则覆盖。
4. `createDifferentialPair` 为 BETA；不同 4.1.x 小版本如字段变化需适配。
5. 未做多语言；界面为中文。
6. 回流检查是几何预判，不计算真实电流密度；GND 覆铜未重建、铜皮未连 GND、复杂圆弧挖空可能漏判，投产前仍需 SI/PI 复核。

## 五、结论

核心功能、真实工程读写、3 套案例与可视化的验收项均已通过。剩余 D-09（GitHub 公开仓库）与 D-10（演示视频）属于发布动作，需在提交前完成。
