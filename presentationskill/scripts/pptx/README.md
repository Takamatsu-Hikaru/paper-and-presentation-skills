# pptx 模板：原生 PowerPoint 动态的科研讲解 deck

设计判断见 [原生动态](../../references/pptx-native-motion.md)，叙事与查验方法见 [综述讲解案例](../../references/case-embodied-harness-talk.md)。

## 示例

将整个 pptx 目录复制为新项目的 build 目录，保留 example 子目录。在 build 里运行下列命令。使用 Node.js 20+、npm 和 Python 3.11+。生成文件位于同级 output 目录，生成素材位于同级 assets 目录。

示例使用自动生成的素材，涵盖封面、内容、分隔、总览、详情、分层对比、参考文献、致谢和结束页。

```bash
npm ci
node make_assets.js decor
node make_assets.js placeholders
node build.js example/deck.config.js ../output/example.pptx
python -P post.py ../output/example.pptx ../output/example.anim.json ../output/example-anim.pptx
```

## 在 Windows 上检查示例

生成静态文件 `example.pptx` 和带原生动画的 `example-anim.pptx` 后，在同一个 build 目录打开 PowerShell。安装桌面版 PowerPoint 后可以导出每一页、核对动画数量、提取讲稿以及查看第 4 到第 5 页的平滑切换。

```powershell
$deck = (Resolve-Path -LiteralPath "../output/example-anim.pptx").Path
$review = Join-Path (Resolve-Path ..).Path ("review/" + (Get-Date -Format "yyyyMMdd-HHmmss"))
New-Item -ItemType Directory -Path $review -Force | Out-Null
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\render.ps1 -DeckPath $deck -RenderDir $review -PdfPath "$review\example.pdf"
python -P dump_text.py $deck "$review\text.md"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\video_check.ps1 -Src $deck -Mp4 "$review\preview.mp4" -Keep "4,5" -Seconds 4
```

`slides.json` 记录每页的 `anims` 和 `transition`。本例共 9 页，PowerPoint 读到的效果数依次为 41、10、12、34、22、43、7、13、36。第 5 页使用平滑切换。计数用来检查对象是否写入成功，播放视频时再核对入场顺序和运动轨迹。

安装 FFmpeg 后可以在同一 PowerShell 窗口按秒抽帧。

```powershell
New-Item -ItemType Directory -Force -Path "$review\frames" | Out-Null
ffmpeg -i "$review\preview.mp4" -vf "fps=1,scale=640:-1" "$review\frames\f%03d.png"
```

## 换成自己的内容

在 build 内复制 `example` 为一个新子目录，例如 `talk`。编辑 `talk/deck.config.js` 和 `talk/slides/demo.js`。保留目录层级，配置和素材路径就能继续使用。把自己的图片放在项目的 `assets` 目录，按需生成环绕卡片、中心徽章和标识。下列命令假定已准备 `../assets/photo.png` 和 `../assets/logos/`。

```sh
node make_assets.js badge ../assets/photo.png 0.5 0.45 0.1
node make_assets.js card ../assets/photo.png photo-card.png
node make_assets.js logos ../assets/logos
node build.js talk/deck.config.js ../output/talk.pptx
python -P post.py ../output/talk.pptx ../output/talk.anim.json ../output/talk-anim.pptx
```

将 `talk/slides/demo.js` 里的 `orbit` 图片路径指向新文件，删除用来创建示例图片的代码。多章节项目可以在配置的 `modules` 中按讲述顺序列出各个模块。

## API 速记

- `L.slide({ sec, title, sub, src, notes, transition, bg, noNum })`：章节胶囊、结论式标题、来源脚注、页码、讲稿。
- `L.divider(key, { lead, items, notes })`：深色分隔页，导语用陈述句。
- 原语：`rect ellipse text bullets line arrow image icon pill code`；所有原语接受 `anim`。
- `anim`：数字 = 组号；或 `{ g, fx, d, dur, path, then }`。`then` 叠加第二个效果（例如入场后进入 spin/orbit）。
- `L.image(s, file, { crop:{l,t,r,b}, cover, stretch, align, valign, name })`：`cover` 先应用 crop 再居中铺满。
- 平滑切换：两页使用同名 `name: '!!xxx'`，第二页 `transition: 'morph'`；目标页上的同名对象不要再加入场动画。
- 立体：名字以 `__3dL / __3dR / __3dF / __3dI` 结尾；文字不放进透视对象，叠一层平铺文字。
- `L.orbitPath(rx, ry, angle, dir)`：沿椭圆轨道的相对路径，配合 `fx: 'orbit'`。
- `patterns.js`：`cover overview detailPair layerStack references acknowledgements thanks drawOrbit`。
