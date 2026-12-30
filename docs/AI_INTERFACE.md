# AI 只读接口（AI Snapshot + MCP）

## v1.7.5 局部估算

平行覆盖率低于 80% 时，若有有效截面，parallelOnlyOhm 给出局部估算值，estimatedOhm 和 deviationPct 为空。读取时请同时显示 parallelCoveragePct，不应将局部结果解释为整对通过。旧快照缺失该字段时按空值处理。

## 定位

插件把“当前工程情况、每对差分的检查结果、风险原因、修改建议”导出为稳定 JSON，外部 AI 读取后可以解释、排序、生成建议或交给后续 Agent。

**第一版只读**：AI 不直接改工程；需要写回时由工程师确认后使用插件现有按钮（写入差分对 / 写入默认规则）。

## 1. 导出快照

1. 在 EDA 打开 PCB，打开阻抗匹配助手；
2. 点击“重新扫描”；
3. 点击顶部 **AI 快照**，浏览器/EDA 会保存 `diffpair-ai.json`（同时尝试复制到剪贴板）。

## 2. 快照结构

v1.7.2 在每对结果中增加 nextAction。title 和 body 为首要建议，kind 用于界面排序，after 为可选的试算尺寸 w、s（mil）和差分阻抗 z（Ω）。未给出具体改线尺寸时 after 为 null。原有 status 和 issues 继续提供完整判级与原因。

v1.7.1 新增 parallelCoveragePct、intervals 和 connectivity，包含最窄及最宽区段、分离组、飞线及缺失证据。summary.demo 标记演示数据。无法估算时阻抗或长度差为 null。MCP 不再回退到仓库样例，建议显式提供本次工程快照路径。下方示例仅示意基本字段。


```json
{
  "schema": "diffpair.ai.snapshot/v1",
  "generatedAt": "2026-12-15T12:00:00.000Z",
  "plugin": { "name": "阻抗匹配助手", "version": "1.6.0", "readOnly": true },
  "project": {
    "stackSource": "manual | jlc | eda",
    "stackName": "JLC04161H-3313A | null",
    "layerCount": 4,
    "boardThicknessMil": 63,
    "layers": [
      { "layerNo": 1, "inner": false, "hMil": 8.1, "er": 4.1, "tMil": 1.38 }
    ]
  },
  "settings": {
    "lengthSkewThresholdMil": 5,
    "spacingSwingThresholdMil": 2,
    "defaultRuleWidthMil": 6,
    "defaultRuleGapMil": 6,
    "model": "IPC-2141 microstrip/stripline + coupling correction",
    "uncertaintyNote": "外层约 ±8%、内层/6层约 ±12%，手填约 ±15%"
  },
  "summary": {
    "scanned": true,
    "scannedAt": "2026-12-15T12:00:00.000Z",
    "netCount": 20,
    "pairCount": 8,
    "pass": 5,
    "review": 2,
    "highRisk": 1
  },
  "pairs": [
    {
      "name": "USB3_TX",
      "positiveNet": "USB3_TX_P",
      "negativeNet": "USB3_TX_N",
      "interface": "USB 3.2",
      "category": "USB / Thunderbolt",
      "standard": "USB 3.2 差分 90Ω±10%",
      "targetOhm": 90,
      "estimatedOhm": 93.5,
      "deviationPct": 3.9,
      "uncertaintyPct": 15,
      "lengthSkewMil": 20,
      "lengthToleranceMil": 5,
      "spacingMinMil": 6,
      "spacingMaxMil": 6,
      "measuredWidthMil": 6,
      "status": "fail",
      "statusLabel": "高风险",
      "issues": [{ "level": "error", "text": "长度差 20.0mil > 2×阈值 5.0mil：先做等长。" }],
      "recommendation": { "widthMil": 8.5, "gapMil": 19, "estimatedOhm": 90 },
      "inverseWidth": { "fixedGapMil": 6, "widthMil": 6.46, "estimatedOhm": 90, "clamped": false },
      "options": [],
      "sensitivity": []
    }
  ],
  "notes": ["阻抗为经验公式筛查，不是场求解器签核。"]
}
```

字段说明：

- `status`: `pass`（通过）/ `warn`（建议复核）/ `fail`（高风险）；
- `issues`: 该对差分所有风险原因；
- `recommendation`: 同时调整线宽/间距的组合建议；
- `inverseWidth`: 固定当前间距，用同一正向模型二分反推线宽；
- `options` / `sensitivity`: 可选 W/S 组合与最敏感参数；
- `layers`: EDA 自动叠层或 JLC 叠层逐层参数；手填时为空数组。

## 3. MCP 只读服务

`ai/mcp_server.py` 是零依赖 stdio MCP 服务，读取快照文件，不访问 EDA。

```bash
python ai/mcp_server.py --snapshot /path/to/diffpair-ai.json
# 或不传 --snapshot，设置环境变量：
DIFFPAIR_SNAPSHOT=/path/to/diffpair-ai.json python ai/mcp_server.py
```

未指定时依次查找：当前目录 `diffpair-ai.json`、下载目录 `diffpair-ai.json`、`tests/fixtures/ai_snapshot.json`。

### 工具

| 工具 | 参数 | 返回 |
| --- | --- | --- |
| `get_diffpair_snapshot` | 无 | 完整快照 |
| `list_diffpairs` | `status?`, `limit?` | 摘要列表 + 汇总 |
| `get_pair_report` | `name` | 单对完整报告 |
| `get_high_risk_pairs` | 无 | 所有高风险差分对摘要 |

AI 的典型用法：

> 读取 `list_diffpairs(status="fail")`，按问题严重度排序；对每对调用 `get_pair_report`，给出先改长度差还是先调阻抗的建议。

## 4. 安全边界

- 快照只包含当前 PCB 的检查结果，不含工程文件内容；
- MCP 服务只读快照文件，不调用 EDA API，不改工程；
- AI 生成的建议必须由工程师确认；
- 写回工程仍走插件内的“写入缺失差分对 / 写入默认规则”，带二次确认、回读校验和保存。

## 5. 后续扩展（未实现）

- MCP 工具直接调用插件实时状态（需要本机桥接进程与 EDA 宿主通信权限）；
- 受控写入工具：`propose_changes` / `apply_changes` + confirm token；
- 把 AI 方案转成可审计的 plan/diff 文件。
