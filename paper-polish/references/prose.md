# 正文结构与自然行文

## Atomic pass: first preserve meaning

对当前段落列出最少的原子信息：研究对象、问题、设计/操作、事实/结果、解释、适用范围。标出每句的职能与证据来源。只分析正在改的部分，不每次给整篇建大型 claim ledger。

判断：一句是否承担太多职能？两段是否重复介绍同一设置？结论是否比证据更强？术语是否刚出现就被当成读者已知？先解决这些，再润色词语。

## Story and transitions

Intro 可借鉴：已有进展 → 实际问题 → 既有解决方式 → 未回答之处 → 驱动本研究 → 做法概括 → 贡献。这是诊断顺序，不是要求每篇必须有七段。

分析论文也应解释如何把动机变为可比较的研究：问题定义/形式化 → 对照设计 → 测量对象 → 实验落地。不要直接抛出模型、任务、模式清单，也不要把分析方法包装成未经提出的新算法。

段间衔接要表达因果或必要性：为什么上述问题需要这些对照，为什么这些测量能观察问题，为什么引入其他场景。避免空泛的 “To this end” 后面只是另一份清单。

每段一个主要任务；相关论述可合并，别切成很多碎段。小标题后先给结论或概括，再展开。Contribution 正常引入，不重复写两套贡献标题。公式应澄清已有定义，不能暗中增加评分规则。

结果段落应尽量 claim-led：先说读者应学到什么，再指向图表，给决定性的比较或数值，最后解释它改变了什么认识以及下一步为什么必要。不要先逐面板报数，直到段末才揭示结论。

“Motivated by these observations” 之类的过渡只有在上一段事实确实因果性地导向研究设计时才使用。若只是从 related work 跳到方法清单，应先补清楚尚未解决的选择、耦合或失败机制，而不是用连接词伪造逻辑。

运行案例可以把抽象问题、实验实例和机制解释串起来：在形式化中首次定义，在 setup 图中展示实际对象，在结果分析中复用同一身份解释 aggregate finding。主文保留紧凑抽象，完整日志、对话或全部步骤放 appendix；案例不能替代总体证据。

## Main text / appendix / related work

- 正文给研究问题、关键设计、关键结果及其解释，不能把任务是什么、用了哪些模型、比较什么全藏进 appendix。
- Appendix 展开精确模型身份与记录到的参数、工具暴露、初始化、调度/停止、评价与标注机制、完整数值和工作对照。未配置参数不等于知道服务端默认值，不补造值。
- Related work 按研究线索组织，不逐篇堆摘要。正常说明接近工作；详细对照可用同抽象层级的表，避免自己精细、别人含糊或夸耀式 ✓/✗。
- 优先压 Intro 的重复模式介绍、Related work 的重复自我介绍、结果开头的重复方法说明。保留动机、问题、适配原则和必要解释。

## Natural, non-defensive academic prose

让读者看到研究者在解释问题，而非不断预演审稿争论。

- 直接说做了什么、为什么做、看到什么。删去不增加信息的自我评价、道歉、夸张和套话。
- 不反复写 “not a benchmark / not a method / not intended to...” 来划地盘。以实际问题和设计呈现定位。确有必要的概念区分可以保留一次。
- 保留主张强度与不确定性；避免每句话都缀上一个空泛免责声明。关键混杂、样本范围或测量限制不能藏起来。
- Limitation 写具体覆盖范围与尚未验证的条件，不列无限愿望清单，也不自称工作不够好。集中范围讨论不等于正文可以省略关键实验事实。
- 复现事实必须清楚；内部文件管理、无关试错、私人讨论与审稿焦虑不写进公开稿。
- 使用学科常见且准确的词；不是禁用所有技术术语。复杂词换成常见词时核对含义，例如统计语境的 panel 不能随便改成 sample。
- 句首大小写、模型名、连字符、名词短语与计数格式保持一致。强调有层级，避免到处加粗/斜体。

## Micro examples (illustrative, not mandatory replacements)

防御式： “We are not proposing a new coordination algorithm and do not claim to cover all possible systems.”
正面定位： “We compare organization conditions to examine how decision placement affects joint completion.”
若覆盖范围影响外推，再在 Limitation 具体说明哪些调度/交互条件未研究。

绕口： “We conduct an investigation into the utilization of incoming contributions.”
自然： “We examine how agents use incoming contributions.”

重复： Intro 逐一解释六种模式，setup 表再逐一解释。
调整： Intro 保留 matched comparison 的目的；setup 承担具体定义，信息并未删除。

## Prose deliverable

按作者要求提供 atomic 提纲、中文稿、英文稿或实际修改；不要跳过明确要求的预览。核对内容不变、过渡有效、引用仍支持相邻主张。篇幅压力先删重复和冗余，再讨论信息转移，不默认缩字号或大段砍文。
