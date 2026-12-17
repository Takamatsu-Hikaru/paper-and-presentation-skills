---
name: presentationskill
description: Design and polish research PPTs, paper-style figures, and visual explanations, with reference-led layouts, formula typography, dense evidence, AstraDraw diagrams, and rendered review. Also supports animated PPTX talks with native PowerPoint motion (narrative-order entrances, orbiting logo/demo covers, overview-to-detail morph, 3D layers) via a tested pptxgenjs template, plus storyboarded HTML/SVG/Canvas animations and Remotion films with narration and sound. Use for research presentations, slide redesign, animated pipelines, and technical histories.
---

# presentationskill

让图表与画面承担解释：科研 PPT 组织问题、方法与证据；动态演示让观众看见输入怎样变化、为什么出现结果。按交付形态进入相应分支，沿用用户已经确认的内容与视觉判断。

## 开始与恢复：读全相关上下文

先读完整相关对话、当前文件、计划、用户图例和最近实际产物，逐条核对要求、已认可内容、否定版本与未完成修改。压缩摘要只作索引；原始对话与文件可访问时回到原记录，长上下文分批读取，不能只凭 compression 开工。

用户反馈到来时更新同一任务，不丢掉前面的有效约束。恢复后先确认当前接受稿与最新修改差异，避免重新交付旧文件。只改一个局部时，相关上下文要完整，无关章节与工具日志不必反复载入。

## 作者图例与综述图表的硬要求

作者已经提供并要求沿用参考图时，必须先复制原图到项目、实际查看，再按其布局临摹候选。优先迁移面板比例、层级、读序、对齐、图例、icon、径向／雷达表达和密集表格语法，再填当前研究内容。先读 [reference-first-surveys.md](references/reference-first-surveys.md) ，按 U01–U09 选择构图，并查看作者提供的原图。

综述总览／分类主图、part组成、part内部架构、统计图和表格均沿作者认可的视觉语法组织。密度来自可读对象、关系与证据；图形内容要实际出现，不能用几个大文字框充当主图。表格按参考的分组、booktabs、对齐、底色和强调方式制作。具体图组随论文内容确定，图表清单作为素材与候选。

## 先确定交付形态

沿用用户已经确认的范围和风格，不重复询问已知偏好。

| 用户要看什么 | 默认选择 | 交付重点 |
|---|---|---|
| 科研 PPT、汇报重做、图表密集的静态讲述 | 先读 [PPT 流程](references/ppt-workflow.md) | 参考构图、公式与图表层级、有效信息密度、实际投影尺寸；PPT 文件制作遵循可用的 Presentations 技能 |
| 要“动态”的讲解 PPT、课堂报告、综述讲解 | [PPT 流程](references/ppt-workflow.md) + [PPTX 原生动态](references/pptx-native-motion.md)，脚本用 [scripts/pptx](scripts/pptx/README.md) | 讲述顺序入场、封面环绕、总览→详情平滑切换、立体层级；用真 PowerPoint 计数并导出视频抽帧验收；故事线参考[综述讲解案例](references/case-embodied-harness-talk.md) |
| 放进文章、方向介绍里的示意动画 | HTML + SVG／Canvas，自动循环 | 无声、简洁、响应式；有过程、有结果 |
| 跟解说同步的连续分镜、编年史 | Remotion + React + SVG／Canvas，按需 3D | 按帧控制、声音同步、可回看导出 |
| 只润色既有演示 | 先读现有实现 | 保留好的画面、内容和功能，修最弱的镜头 |
| 学习参考作品、提出意见 | 查看参考后分析 | 不擅自开始改版或发布 |

Remotion 提供时间线、合成、预览与渲染能力；美感仍取决于构图、分镜、材质、节奏和画面设计。不要为了“更高级”把已合适的 SVG 换成 3D。

PPT 任务进入独立 PPT 分支；下面的分镜、运动和声音步骤用于网页与影片交付。PPT 的动态用 PowerPoint 原生动画实现，规则见 [PPTX 原生动态](references/pptx-native-motion.md)，不要求普通幻灯片额外制作影片。

## 本技能的表达标准

- **画面承担解释。** 把“输入→操作→可见变化→结果”落实到对象、位置和状态。不能只让流程框轮流亮。
- **变化有因果。** 工具返回后 Agent 才改变行为；计算完成才出现结果；物体被夹住后才随手臂移动。
- **动效有层次。** 主事件清楚，辅助流动克制。不要每个角落同时闪、飘、转。
- **简洁不等于空。** 去掉说明后同时调整画布、布局和留白；视觉主体应撑得起展示区域。
- **标题说清楚对象和动作。** 避免“认识这个方向”“走向未来的可能”等泛化小字。必要的年份、模块名、坐标和图例保留。
- **陈述，不设问。** 标题、卡片、分隔页导语、讲稿都用陈述句，例如“执行契约规定模型可见的观测与可调用的工具”，不写“模型能看到什么？”。连续的问题卡改成“名词 + 一句陈述”。
- **不写解释腔。** 删除“先……”“用一个……来……”“一条主线”“怎么看 / 如何看”“我们来看”“这一页”“先 A 再 B”等替页面解释自己的说法，直接给内容。页面上不放示意用的假数字。
- **不写 defensive 文案。** 不给演示追加“不代表……”“这里只是……”“比记住名字更重要”等预防性解释。先查事实、改图和措辞；需要说明的真实约束应简明告诉用户，不能隐瞒。
- **风格与宿主协调。** 继承字体、底色、圆角、线条、强调色；借鉴参考作品的分镜和运动，不整套照搬配色。
- **保留用户内容。** 论文小卡、引用、经验文章和已经认可的表述，不因动画改版而消失。
- **参考必须实际看。** 作者指定参考布局时，先复制原图并临摹构图，再替换为当前内容。其他图例先拆清内容职责、主次比例、对齐与视觉编码，选择适合当前内容的布局。
- **删除无意义碎字与声明。** 不允许孤立的编辑标签、重复页脚、泛泛解释和预防性声明留在成品。确有作用的定义、条件和单位进入清楚、协调的标题、图例或公式注，不能塞成角落小字。
- **静态架构图用 AstraDraw，PPT 动态结构图用原生形状。** 论文图、静态 teaser、方法架构、pipeline 和机制图用 AstraDraw 原生对象绘制与导出，保留可编辑场景。PPT 里需要按讲述顺序逐块出场、平滑切换或立体呈现的结构图，直接用 PowerPoint 原生形状绘制（[scripts/pptx](scripts/pptx/README.md)），每个元素单独命名、单独加动画；论文中已有的静态图仍可裁切复用。官方没有架构图时，按一手描述用原生形状画，并在图下注明依据。imagegen 用于需要精细形象、场景、材质或插画的资产；公式、统计图与精确数值分别用排版和绘图工具。
- **需要大改就重构。** 图型、构图或信息组织承载不了目标时，果断重画、拆分或替换。已认可候选的局部修改则保留其关键视觉属性，不借微调另起设计。

## 工作流

### 1. 读现状，明确这一轮改哪里

查看目标页面／组件、参考作品、相邻章节、已有音频与素材、版本状态。先辨认哪些已经有效，哪些确实要重做。大改前保留可运行旧版或隔离分支；不要把无关未提交文件带入提交。

用一句话写下“观众看完应当理解什么”。再确定页面循环或视频、有没有声音、语言、尺寸、是否需要发布。已有信息足够时直接开展，不把这些变成固定问卷。

### 2. 内容和分镜先于装饰

技术／历史演示核对原论文、官方项目页或一手历史材料。把机制拆成能看见的变化，确定镜头之间交接的对象。读 [分镜与视觉](references/storyboard-and-visuals.md)；题材例子见 [实例与 bad case](references/examples-and-badcases.md)。

每个镜头记录：时间、要表达的事情、画面主体、动作与结果、注意力落点、必要文字、声音（若有）、依据。可复制 [分镜工作表](assets/storyboard-template.md)，按任务删减字段，不向观众展示工作表。

### 3. 先完成一段，再扩展

选最能代表难度的一段，完成从开始到结果的视觉与时间变化。先审构图和因果，再加辅助运动、质感和声音。小任务直接完整制作；长片先做代表镜头，避免批量复制一个尚未成立的模板。

根据 [工具与实现](references/tools-and-implementation.md) 选择实现。网页演示默认无声循环；仅在需要时加入控制。视频采用统一时间线，先粗排解说，按句子改变画面，再精修声音。

### 4. 连续看，逐帧查，跨尺寸检查

既看完整播放，也看关键帧。重点检查：开始、变化中段、结果停留、交接、循环复位。网页在桌面、窄容器和手机检查实际阅读效果。视频额外检查旁白和音效是否清楚、事件是否同步。

按 [检查与交付](references/review-and-delivery.md) 做与改动相称的验证。可用 [截帧脚本](scripts/capture-frames.cjs) 对实现了 `window.presentation.seek(seconds)` 的网页确定性截帧；已有项目可接适配器，不必重写其播放接口。

### 5. 集中修最影响观感的地方

优先级：机制／时间错误 → 观众不知道看哪里 → 空白或溢出 → 转场和速度 → 声音 → 微小装饰。不要用更多文字补救表达失败。通过检查后交付，不为追求抽象的“完美”无休止加效果。

提供能直接看的预览，说明改了什么、实际检查了什么。发布依用户授权执行；只要求 demo 时保留在预览位置。

## 按需参考

- [PPTX 原生动态](references/pptx-native-motion.md)：入场编排、环绕轨道、陀螺旋、平滑切换、立体透视各自什么时候用；实现要点；用 PowerPoint 计数与视频抽帧验收；常见坑。
- [综述讲解案例](references/case-embodied-harness-talk.md)：综述讲解的叙事次序、分组对照和制作方法。
- [scripts/pptx](scripts/pptx/README.md)：通用 pptxgenjs 模板（设计系统、页型函数、动画注入、PowerPoint 渲染、视频检查、素材生成）与可直接运行的示例 deck。
- [PPT 流程](references/ppt-workflow.md)：科研汇报的上下文与逐页图文映射；公式字体、密度、视觉、信息量和重叠的具体精修。
- [科研图例库](references/figure-library.md)：九种图表布局、四种机器人架构图和两组图表编排案例，按比较、组成、机制与结果用途选择。
- [机器人架构图详解](references/case-robotics-architectures.md)：R10–R13 的构图分析；制作系统与训练总览、数据到任务流程、时序多模态、共享分支、监督和 attention mask 时按用途选读，可直接借用构图关系。
- [分镜与视觉](references/storyboard-and-visuals.md)：画面组织、动态语法、版式、循环与转场。
- [工具与实现](references/tools-and-implementation.md)：HTML／Remotion／3D 选择、统一时钟、资源与响应式实现。
- [声音与解说](references/sound-and-narration.md)：仅制作有声内容时读；事件音色、响度、旁白同步。
- [实例与 bad case](references/examples-and-badcases.md)：LLM、Agent、具身、生成、世界模型、AI4X、历史，与演示常见问题。
- [检查与交付](references/review-and-delivery.md)：视觉、时间、语义和声音验收，工具用法与真实检查边界。

大量分镜可以在获授权后分派素材调查或独立检查；统一分镜、色彩和时间线仍由主执行者负责。不把并行堆人当作默认工作流。
