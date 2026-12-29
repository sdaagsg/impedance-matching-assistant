# 参赛提交自查表

核对日期：2026-12-29  
仓库：<https://github.com/sdaagsg/impedance-matching-assistant>  
版本：`v1.6.1`

## 一、硬性要求

| 要求 | 状态 | 说明 / 证据 |
| --- | --- | --- |
| GitHub 公开仓库 | ✅ | 仓库 public，默认分支 `main`，已发布 `v1.6.1` Release |
| 源码 | ✅ | `extension.json`、`dist/`、`iframe/`、`scripts/`、`tests/`、`ai/` |
| 中文 README | ✅ | `README.md` 包含安装、使用、限制、复现步骤、比赛话题 |
| 目标验收表 | ✅ | `docs/ACCEPTANCE.md` |
| 真实、连续的 Commit / PR | ✅ | 保留从骨架到 v1.6.1 的分阶段提交，禁止 squash 成一次 |
| ≥3 个可运行测试案例 | ✅ | `tests/cases/` 下 3 套主用例 + `ref_split` 回流/分割平面专项用例 |
| 安装步骤、运行命令、预期结果 | ✅ | `README.md` 与 `tests/README.md` |
| README 含参赛话题 | ✅ | 顶部与第十一节均含 `#嘉立创EDA AI生态热身赛` |
| 演示视频成片 | ❌ **未完成** | 目前只有脚本 `docs/DEMO_SCRIPT.md`，尚未录制、发布 |
| 视频简介/话题含参赛话题 | ❌ **待视频发布时补** | 简介必须带 `#嘉立创EDA AI生态热身赛` |

> **结论：仓库、文档、测试和安装包已满足要求；演示视频是当前唯一会卡审核的硬性缺项，必须在上传前完成。**

## 二、演示视频发布模板

标题建议：

```
阻抗匹配助手｜嘉立创EDA差分对阻抗与合规审查插件演示 #嘉立创EDA AI生态热身赛
```

简介建议：

```
#嘉立创EDA AI生态热身赛
项目：阻抗匹配助手 · Impedance Matching Assistant
仓库：https://github.com/sdaagsg/impedance-matching-assistant
版本：v1.6.1（嘉立创EDA专业版 4.1.128 实测）

视频内容：
00:00 痛点与定位
00:30 安装与打开
01:00 案例1：USB 识别、写入、保存
02:00 案例2：以太网长度差高风险
03:00 案例3：混合接口与间距波动
04:00 阻抗反推、报告导出、AI 快照
04:40 精度边界与复现方式
```

## 三、视频录制要点

1. 用 1920×1080 以上分辨率，字体不小于 14px；
2. 录制真实 EDA 操作：导入 `.eext` → 高级 → 阻抗匹配助手 → 扫描 → 写入 → 保存 → 重开；
3. 至少演示一个异常场景（例如长度差高风险、未布线、导入失败提示）；
4. 明确说明现有限制：经验公式、不含过孔/阻焊精细建模、部分能力依赖 EDA BETA API；
5. 结尾口播仓库地址、版本、许可证和参赛话题；
6. 发布后把视频链接补到 README 与 `docs/ACCEPTANCE.md` 的 D-10。

## 四、提交前最后一遍

```bash
python -m unittest discover -s tests -v
python build.py
```

- 确认 `dist/impedance-matching-assistant_v1.6.1.eext` 可在 4.1.128 导入；
- 确认 README / 视频简介均含完整话题 `#嘉立创EDA AI生态热身赛`；
- 确认比赛平台填写了正确的仓库链接与视频链接。
