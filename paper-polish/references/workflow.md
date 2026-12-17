# Scoped polishing workflow

## 1. Read review as a diagnosis, not a command queue

针对本轮涉及的意见，区分：

| 类别 | 核查问题 | 合适动作 |
|---|---|---|
| 完整性 | 做了但没写清，还是根本没做？ | 查源事实；补正文概括/appendix 细节，或请作者决定证据缺口 |
| 研究意义与可靠性 | 问题有价值吗？设计与证据回答它吗？ | 解释对主张的影响；需要新实验时单独提出，不偷渡进 polish |
| 故事结构 | 读者为什么此时看到这一段？ | 调整过渡、信息顺序、段落职能与重复内容 |
| Presentation | 图表可读、紧凑、一致吗？ | 改表达形式、密度、层级和版面 |

不要用漂亮图掩盖证据不足，也不要把字号、术语和结构问题变成方法缺陷。不要按审稿分数机械决定重写整篇。

## 2. Establish a small contract

完整 polish 可用一张简短工作表；只改一张图时几行备注即可：

`对象/当前源文件 | 要解决的问题 | 保留的内容/约束 | 建议改法 | 检查方式 | 状态`

状态只需 proposed / candidate / accepted / integrated。已有作者决定不重开讨论；解释反馈时先指出具体视觉/逻辑证据，不无条件赞同。

## 3. Sequence by dependency

- 先补影响理解的关键事实，再调整故事与段落；不必等“所有可能细节”齐全才开始。
- 稳定段落和证据归属后，再选择 table/figure 表达形式。
- 选定图的内容与构图后，再统一字号、线条、颜色和留白。
- 最后把被接受的内容接入最新稿，看真实分页。仅颜色/拼写小改可直接跳到对应步骤。

一般先处理一个段落、一张表或一张图，展示效果再继续。用户授权整批修改时，可以成批推进，但仍分步核验。

### Build a story–evidence map before global layout work

整篇 presentation polish 时，先把主线压成一张轻量映射：

`research question / claim | where introduced | main evidence object | decisive readout | interpretation | next question`

它回答的不是“每节有没有图”，而是：每个中心主张是否有清楚的证据归属，每个主文图表是否推进一个中心问题，上一组证据为何引向下一组分析。图组按研究问题组织，不按脚本输出文件、图表类型或 appendix 顺序组织。

经验结果段优先形成以下链条：

`lead claim → figure/table reference → decisive comparison or value → interpretation → boundary/transition`

不机械要求一小节只配一张图。一个问题可以由协调一致的多子图共同回答；一张 master table 也可以作为多个精确查值主张的共同锚点。关键是引用可追踪、分工明确，而不是对象数量整齐。

## 4. Preserve evidence during compression

对被改动内容记录三个去向即可：保留在正文、移到 appendix、删除真正重复部分。
不可因 table→figure 丢掉单位、分母、多标签说明、完整任务族或指标定义。
Related work 正文简述研究关系；细比较放 appendix。Protocol 正文给理解比较所需事实，appendix 给准确配置和操作机制。补充材料负责交付约定的实际文件，不靠 README 承诺不存在的产物。

## 5. Validate at two levels

**内容级**：数据口径、模式含义、图文指向一致；区别描述不夸大；必要限定保留。

**页面级**：图/表在目标宽度可读，标题与相邻段落不被 wrap 拆坏，短尾行和意外大留白得到处理，结论与声明位置符合当前要求。

初稿与终稿对照不是“越密越好”的证据：看理解是否更直接、视觉关系是否更清楚、信息是否仍然存在。

## 6. Integrate only the accepted delta

核对当前 main 入口和实际引用路径。只更新被授权文件，保留替换前素材；不要用旧 release 重新覆盖最新 section。矢量尺寸不变也要编译检查。已有编译脚本优先复用，不为一次排版变更搭建新工具链。

编译后检查目标图所在页、跨页受影响处与主文结尾；核对未定义引用/缺图。不要在未授权时打包、上传、投稿或发送稿件。交付一个明确的最新入口，避免让用户在多个“final”里猜。

## 7. Final detail pass

使用 [final-check.md](final-check.md) 完成最后一轮细节检查。整篇收尾检查全文；局部修改只查相关项与受影响页。核对源文件与最终 PDF，不把排版检查扩成新实验或重写任务。交付主要修正和仍需作者决定的具体项即可，不输出冗长的逐项打勾报告。
