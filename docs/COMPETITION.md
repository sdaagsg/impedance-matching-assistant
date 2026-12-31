# 比赛要求对照与合规说明

赛事：**嘉立创EDA AI驱动硬件开发工具生态热身赛 · 工具生态赛道**

官方活动页：<https://oshwhub.com/activities/ai-hardware-tool-ecosystem>
官方 FAQ：<https://oshwhub.com/article/article_lmhssouw>（如链接失效，以活动页为准）

## 一、硬性要求逐条对照

| 官方要求 | 本项目落实情况 | 证据 |
| --- | --- | --- |
| 基于嘉立创EDA工程/CLI/API 做自动化工具 | 是。EDA 内 `.eext` 扩展，调用官方 `eda.*` API 读写当前 PCB | `extension.json`、`dist/index.js`、`iframe/index.html` |
| 实质接入工程，禁止预设结果模拟 | 是。读取当前 PCB 网络/走线/差分对；写入调用 `createDifferentialPair` + `save`；无“演示模式”冒充真实数据 | case1 写入后 `pcb/main.epcb2` 字段变化；`docs/images/write-result.png` |
| 不得单纯复刻现有功能 | 是。官方已有“自动生成差分对”和“差分对雷达”；本项目主卖点是接口目标阻抗、叠层阻抗估算、长度差、间距突变、建议与可视化 | `README.md` 对比表；`docs/APPLICATION.md` |
| 开源到 GitHub 公开仓库 | **已完成**：`https://github.com/sdaagsg/impedance-matching-assistant`，保留分阶段提交与 Release | `docs/DEVELOPMENT_LOG.md` |
| 保留连续开发记录，不得一次性上传 | 已按“骨架→识别→阻抗→UI→写入→文档”分阶段提交；本地可先 `git init` 并逐阶段 commit | 见开发记录 |
| 中文 README | 完成 | `README.md` |
| 目标验收表 | 完成 | `docs/ACCEPTANCE.md` |
| ≥3 个可复现测试案例 + 测试工程 | 完成。3 套真实 `.eprj3`，均可在 4.1.128 打开 | `tests/cases/`、`tests/README.md` |
| 项目介绍/功能/环境/步骤/注意事项 | 完成 | `README.md` |
| 演示视频 | 本地离线演示已完成，待核对公开链接和话题 | `docs/DEMO_SCRIPT.md` |
| 话题标签 `#嘉立创EDA AI生态热身赛` | README 已带；视频简介需带 | `README.md` 第十一节 |
| 赛期内原创，非赛前成品 | 是。2026-12-12 从零开发；算法、UI、测试工程均为本次编写 | 开发记录时间线 |
| 可复现、环境依赖少 | 是。扩展为纯静态 JS/HTML；构建仅需 Python 标准库 | `build.py` |

## 二、原创性与差异化说明

### 官方已有什么

1. **差分对管理器 + 自动生成**：按“前缀相同、后缀不同”把网络配成差分对，支持 `+/-`、`_P/_N`。
2. **官方扩展「差分对雷达」**：识别、勾选写入、规则管理/改名/删除、网络高亮、长度显示、CSV 导出（Apache-2.0）。

### 本项目新增什么

1. **接口目标阻抗知识内置**：USB 90 / 以太网·DDR·LVDS 100 / RS-485·CAN 120 / PCIe 85Ω。
2. **叠层参数化阻抗估算**：h、εr、t、w、s → IPC-2141 + 边耦合修正，按偏差判级。
3. **线宽/间距推荐**：在 4–12mil 工艺窗口搜索，给出预估阻抗。
4. **长度差判级**：铜线逐段 + 过孔×板厚估算，按用户阈值给出通过/需关注/高风险，并标注“含过孔”。
5. **间距一致性**：同层并行段 min/typ/max，突变与过窄告警。
6. **单页可视化审查**：KPI、阻抗表盘、问题清单、建议、网络定位同屏。
7. **默认规则写入**：线宽/间距/等长公差写回当前 PCB 的默认差分规则，写后回读校验并立即保存。
8. **报告留档**：文本 + CSV。

一句话：**把“建差分对”升级为“证明差分对能过高速设计”，并把合规风险提前暴露。**。

## 三、可复现性

- 环境：Windows 10/11 + 嘉立创EDA专业版 4.1.128。
- 安装：`高级 → 扩展管理器 → 导入 dist/impedance-matching-assistant_v1.7.5.eext`。
- 用例：`tests/cases/` 下 3 套 `.eprj3`，步骤与预期见 `tests/README.md`。
- 校验：3 份 `pcb/main.epcb2` 通过官方 `validate-source.js`，0 error / 0 warning。
- 真实打开：3 套工程均已在 4.1.128 中打开并显示走线。

## 四、开源与提交计划

1. 创建公开 GitHub 仓库（建议名 `diffpair-inspector`）。
2. 首次提交：扩展骨架 + manifest + 空 iframe。
3. 第二次：识别/长度/间距/阻抗算法。
4. 第三次：UI 仪表盘 + mock。
5. 第四次：真实 EDA API 接入 + 写入/保存。
6. 第五次：3 套测试工程 + 文档 + 截图。
7. 每次提交信息用中文/英文均可，但需能看出演进，不要 squash 成一次。
8. 推送到 GitHub 后，把仓库地址填到 README 与申报文案。

## 五、风险与应对

| 风险 | 应对 |
| --- | --- |
| `createDifferentialPair` 为 BETA，4.1.x 小版本字段可能变化 | 逐对 try/catch，失败提示；README 标注 BETA；保留手动建对路径 |
| 评委环境不是 4.1.128 | manifest `engines.eda: ^4.1.0`；README 写明实测版本 |
| 阻抗公式被质疑精度 | 明确“前期筛查，不替代场求解器”；给出来源与适用条件 |
| 被认为与官方“差分对雷达”重复 | README/申报/视频都强调“识别是入口，合规是核心”，并给出对比表 |
| GitHub 提交太晚 | 本地按阶段 commit，推送时保留历史；不要只推一个 squash 提交 |

## 六、提交前检查清单

- [ ] 在 4.1.128 复核 v1.7.5 导入和菜单
- [x] 3 套 `.eprj3` 可在 4.1.128 打开
- [x] 3 套用例结果稳定
- [x] README 中文、含安装/使用/限制
- [x] 验收表
- [x] 申报文案
- [x] 演示脚本
- [x] GitHub 公开仓库 + 分阶段提交
- [ ] 公开视频链接 + 视频简介话题标签（**提交前必须完成**）
- [ ] 视频/README 中的仓库地址、团队信息替换为真实值
