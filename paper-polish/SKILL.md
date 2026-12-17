---
name: paper-polish
description: Polish an existing research paper's narrative, natural academic prose, tables, figures, and page layout through scoped, author-guided revisions and visual before/after checks. Use for manuscript presentation polish, not automatic new experiments or wholesale rewriting.
---

# Paper Polish

让已有研究讲得清楚、读得顺畅、看得舒服。以作者确认的研究问题、事实和贡献为基础，先解决理解成本，再改视觉表现。不是把每次 polish 变成一场全量审计或重新做研究。

## Start with the actual request

1. 定位当前工作入口、被引用的 section/figure/table 源文件和最新已接受版本。时间戳是线索，正文实际引用与作者确认更重要；不要从旧 release 或候选图继续修改。
2. 提取本轮约束：改哪个对象、是否只讨论/只出候选、是否允许替换、尺寸与页数、不可改的内容、参考风格。用户已说明的不要重复问。
3. 选择下面一个分支；小改不启动整套流程。先读该分支的 reference，再操作。

| 本轮工作 | 必读 reference |
|---|---|
| 正文逻辑、related work、protocol 信息分工、自然行文 | [prose.md](references/prose.md) |
| 表格内容、比较维度、表改图、wrap table | [tables.md](references/tables.md) |
| 实验图、teaser、框架图、图文密度、配色与字号 | [figures.md](references/figures.md) |
| 明确使用 AstraDraw、原生场景或 SVG 编辑 | 同时读 [astradraw.md](references/astradraw.md) |
| 整篇 polish、review 意见转修订次序、最终集成 | [workflow.md](references/workflow.md)，然后只读所需分支 |
| 最后一轮查细节、交稿前检查、局部修改后的收尾 | [final-check.md](references/final-check.md)，局部修改只检查相关项 |
| 研究问题、比较条件与流程图的修改示例 | [从研究问题到实验设计](references/case-study-design.md) |
| 贯穿示例、主结果表与问题驱动的多子图 | [从动机到结果](references/case-evidence.md) |

## Operating contract

- **问题分层。**内容缺失/证据问题、叙事问题、视觉问题分开处理。Review 分数是信号，具体意见决定动作。补说明不等于补实验；明显影响主张的证据缺口要提出，不能靠措辞或图形掩盖。
- **正面、准确、自然地写。**正文说明研究什么、怎样做、发现什么；不用反复自我辩护、自我贬低或宣布“我们不是 benchmark/method”。必要的解释性限定留在相关主张附近；广泛范围限制放 Limitation。不要省略理解结论所必需的事实。
- **细节有去处。**正文负责问题、主线与关键证据；appendix 负责详细 protocol、配置、完整数值与深入工作对照。移动前确认目标确实覆盖原信息，正文有指向。内部管理、无关试错、审稿聊天不进入公开稿。
- **作者控制范围。**“先看看/先画一版”只生成候选；“替换进去”才接入正式稿。明确实施请求直接做，不增加无谓审批。不擅自改 abstract、研究定位、实验数据或整个章节结构。
- **保留信息，压缩重复。**不靠极小字号、负间距或无意义 filler 填页。图的密度来自更多可读关系，不是颜色和 icon 的数量。
- **一轮聚焦。**针对一个目标或少量相关目标，说明改变了什么、保留了什么，提供可检查产物。选定方向后做局部修订，不不断另起设计。
- **真实工具、真实完成。**实际使用 AstraDraw 才说用了 AstraDraw。原生场景、直接 SVG 精修、预览页面、PDF 集成是不同状态。没有看过渲染结果，不声称“无出框/效果好”。

## Default revision loop

`确认对象与约束 → 定位具体问题 → 提出最小改动 → 修改候选 → 对照检查 → 按授权接入最新稿 → 编译看页面 → 简洁交付`

正文先检查原子主张和段落职能；图表先确认它服务哪个问题。不要用固定模板取代作者已有合理结构。

完整 presentation polish 先画一张简短的 story–evidence map：每个中心问题由哪段正文提出、由哪张图或表回答、下一段为什么自然跟上。它用于发现孤立图表、重复证据和缺少过渡，不要求机械地“一小节一张图”。

视觉修改保留真正的 before 快照，after 使用相同目标宽度、背景与合理的比较尺度。对照图用于比较；还要检查最终论文尺寸。需要拼图时可用：

```text
python scripts/compare_versions.py --before BEFORE.png --after AFTER.png --output comparison.png --width 1400
```

支持 PNG/JPG 等与单页 PDF；PDF 的 `--before-page`、`--after-page` 从 1 开始。脚本不修改输入，也不覆盖既有输出。不同高度保留原始长宽比，不拉伸制造改善。

## Finish condition

最后一轮按 [final-check.md](references/final-check.md) 核对引用、小标题、caption、术语和实际分页。只改局部时检查该处及受影响页面，不重开全篇研究评审。

本轮授权的修改已落实；语义和数据未被悄悄改变；相关引用/编号保持有效；图表在实际尺寸下可读且无新裁切；正式替换后检查所在页及受影响的分页。达到就停止，不自行发动下一轮全篇 review。

交付通常只需：主要改动、候选还是已集成、预览/最新 PDF 链接、确实未解决且影响使用的问题。不要堆审计术语、泛泛风险和重复免责声明。
