# 工具选择与实现

## 选择最适合交付的组合

| 工具 | 适合做什么 | 选择判断 |
|---|---|---|
| AstraDraw | 论文与静态页用的科研架构、方法框架、结构型 teaser、pipeline、机制与对象关系 | 原生可编辑场景，实际导入与导出；网页动画可在其 SVG 上分组实现 |
| pptxgenjs + `scripts/pptx` | 动态讲解 PPT：结构图原生形状、讲述顺序入场、环绕、旋转、平滑切换、立体 | 每个元素命名并配组号，`post.py` 注入动画，`render.ps1` 用真 PowerPoint 计数，`video_check.ps1` 导出视频抽帧 |
| HTML/CSS + SVG | 演示宿主、布局、已有图形的动态状态、token 和少量可辨识对象 | 架构图源来自 AstraDraw；页面与运动由 HTML/SVG 实现 |
| imagegen | 精细插画、场景、材质和具有形象要求的视觉资产 | 生成具体资产，再与可编辑标签和结构组合；不替代架构与数值图 |
| LaTeX 与统计绘图工具 | 公式、真实数据图与数值结果 | 保留数学语义、字体层级、坐标和可复现数据 |
| Canvas 2D | 噪声、粒子、密集特征图、很多重复对象 | 自己处理 DPR、文本与生命周期 |
| Remotion + React | 有声影片、固定分镜、多轨合成、逐帧渲染 | 动画状态由帧计算；适合与解说精确对齐 |
| Three.js／React Three Fiber | 需要空间关系的相机、机械结构、体积和材质 | 3D 对讲清内容确有帮助才引入；控制光照与渲染成本 |
| Blender | 复杂模型、物理、预渲染镜头 | 导出资产或镜头再合成；不是普通流程图的前置依赖 |
| FFmpeg／ffprobe | 音视频编码、混音、时长与响度检查 | 检查本机可用性与实际输出，不猜编码参数 |
| 浏览器自动化 + 截图 | 时间点、响应式、溢出与错误检查 | 截图不能替代连续运动和音频回看 |
| Python + NumPy／wave | 原创合成计算音、提示音、基础声学处理 | 避免纯正弦哔哔声覆盖全片；打字／机械声可用有来源的样本 |

Remotion 并不决定画面质量，也不要求全部图形都用 HTML。可在同一时间线上组合 SVG、Canvas、视频和 3D。网页无声循环通常直接用浏览器实现更轻便。

图片生成工具适合制作必要的插画或纹理；历史文献、论文主图、真实实验结果应取原始来源。截图、像素角色、粒子效果不意味着作者一定使用了 AI 绘图或 3D，不从成品静帧猜生产链。

## AstraDraw 的真实对象流程

定位已有本地编辑器或生成器，读取当前项目说明，再用原生对象创建分组、文字、边界与箭头。保存 `.excalidraw`，在独立场景实际导入，核对对象数、标签与连接，再通过原生导出得到 SVG/PNG；需要矢量 PDF 时继续转换并复看。

仅手写 SVG 或把 SVG 展示在预览网页里，不算实际使用 AstraDraw。保留最新原生源和导出的一致性；用于动画的后续变换单独记录。已有工具路径可复用，不为简单架构重新部署认证与多人后端。

查阅当前项目的启动说明，确认编辑器与导出工具可用。在新的输出目录保存候选，保留已接受版本。

## 查看环境再动手

先读项目说明和包配置，查看已有动画、样式、资源与构建方式。复用已有依赖，不为一段动画升级全站。Remotion 核心、CLI、Player 使用相容版本，优先保持项目锁定版本。

本项目参考版本曾使用 Remotion 4.0.533，但这不是今后强制的版本。API 不确定时查对应安装版本的官方文档。

## 一个时钟，一份场景状态

网页以 `requestAnimationFrame` 驱动，动画从同一个逻辑时间推导：

```js
function renderAt(seconds) {
  const t = ((seconds % duration) + duration) % duration;
  const scene = deriveScene(t); // 包含阶段、位置、透明度、连接、结果
  draw(scene);
}
```

不要让多个 `setInterval`、CSS 无限循环和独立 GSAP timeline 各自控制关键状态。它们会在暂停、后台恢复和截帧时错位。使用 GSAP／WAAPI 时也将关键动画绑定到一个可暂停、可 seek 的总时间线。

布局或噪声需要随机性时固定种子，并使某时刻的画面可重复。不要在每次渲染中调用无种子的随机数。

建议给开发检查提供一个小接口，不必暴露为用户控件：

```js
window.presentation = {
  duration,             // 秒
  seek(seconds) { pause(); renderAt(seconds); },
  play,
  pause,
};
```

`seek` 应设置所有可见状态，而不是只能播放到下一阶段。若当前播放器按 0–1 进度 seek，只需在预览入口添加秒到进度的适配器。不要改坏生产接口。

## 网页运行细节

- 用 `ResizeObserver` 根据容器而不是仅根据窗口调整布局。SVG 明确 `viewBox` 和比例；Canvas 按 CSS 尺寸与 DPR 设置缓冲区，必要时限制 DPR。
- `IntersectionObserver` 与页面可见性控制屏幕外暂停。恢复时重置上一帧时间，避免后台经过数分钟后画面突然跨段。
- 用实际 delta time；不要假定每秒 60 帧。动画状态仍由逻辑时刻推导，防止帧率改变演示速度。
- 图片、字体准备好后再开始关键镜头；导出时等待资源，不让字体换位进入录屏。
- 尊重 reduced motion；保留可理解的静态画面、相应替代说明和键盘可操作的必要控件，不加冗余可见免责声明。
- 卸载时释放 rAF、观察器和音频节点，防止页面切换后多个演示继续运行。
- 文件预览需要离线运行时避免依赖 `fetch` 本地 JSON 的跨域行为；使用内嵌数据或项目既有服务器。不要把 API 密钥嵌入 HTML。

## Remotion 实现

`useCurrentFrame()` 配合 `useVideoConfig().fps` 得到本段时间；用 `Sequence` 表示分镜范围。注意 Sequence 内是局部帧，避免把全局开始时间又减一次。

```tsx
const frame = useCurrentFrame();
const {fps} = useVideoConfig();
const t = frame / fps;
// 用 t 推导所有状态。插值在边界处 clamp，按语义选 easing。
```

重要不变量：同一帧在预览、暂停、跳转和渲染时有同一画面。不要用 wall-clock、后台 CSS animation、React effect 累计进度来控制最终渲染。外部资源加载用对应版本支持的等待方式，缺失资产应显式报错。

视频的镜头边界、字幕、旁白与音效共享同一份时间数据。常见做法是先生成／录制旁白、测量实际时长，再根据语句时间切镜头；不要估计英文阅读速度后把声音硬塞进固定段落。

制作代表片段时使用较快的预览设置；最终再以交付尺寸和帧率导出。60 fps 能改善快速运动，但不能补救构图和分镜；选择与宿主、性能和交付相符的帧率。

## 资源与导出

给论文图、历史材料、声音、字体保留来源和必要署名。来源记录可在制作笔记或页面既有参考区，不要变成画面底部挤满小字。需要授权的资源按许可使用。

短本地 demo 可以内嵌资源获得单文件预览；正式网站优先独立压缩资产、相对路径和按需加载，避免每个页面都内嵌大段 base64 音视频。

浏览器有声自动播放通常受限制。视频提供播放入口；网页循环按请求无声播放。不要用伪装交互或重复弹窗绕过浏览器限制。

## 官方资料

下列接口资料于 2026-10-08 核对。遇到版本差异时按项目实际版本查证。

- Remotion 帧与 Composition：https://www.remotion.dev/docs/the-fundamentals
- Remotion Sequence：https://www.remotion.dev/docs/sequence
- Remotion Player：https://www.remotion.dev/docs/player
- 浏览器动画帧：https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame
- 浏览器音频：https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API

## PPTX 原生动态路线

Windows + PowerPoint 工作流：把 `scripts/pptx/` 复制到 `<deck>/build/`，运行 `npm install`，按 README 走完 生成 → 后处理 → 渲染 → 视频检查。依赖为 pptxgenjs 3.12、sharp、react-icons；Python 只用标准库；ffmpeg 用于抽帧。

- 字体默认微软雅黑；用 LibreOffice 预览会替换字体并丢失动画，验收以 PowerPoint 渲染为准。
- 论文图从 PDF 原图重渲成 3600px 再裁切（PyMuPDF），不用论文包里 180dpi 的 PNG。
- 网页截图用 Playwright。线上站点慢或超时时，可以对同一仓库的本地构建产物起本地服务截图，并在交付时说明。
- 讲解次序与设计取舍见 [综述讲解案例](case-embodied-harness-talk.md)。
