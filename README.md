# 科研汇报与论文精修

[English](README_EN.md) · [下载两个技能](https://github.com/Takamatsu-Hikaru/paper-and-presentation-skills/releases/latest/download/paper-and-presentation-skills.zip) · [版本与校验值](https://github.com/Takamatsu-Hikaru/paper-and-presentation-skills/releases/latest)

两个可以独立安装的 Codex 技能。用同一组研究材料做组会报告时，`presentationskill` 帮你把方法、证据和讲述顺序落实到每一页。准备投稿时，`paper-polish` 处理正文逻辑、表格、配图和最终版面。

| 技能 | 适用任务 | 单独下载 |
| --- | --- | --- |
| [presentationskill](presentationskill/SKILL.md) | 科研 PPT、架构图、公式排版、PowerPoint 原生动画、网页分镜与截帧 | [ZIP](https://github.com/Takamatsu-Hikaru/paper-and-presentation-skills/releases/latest/download/presentationskill.zip) |
| [paper-polish](paper-polish/SKILL.md) | 局部改稿、主张与证据核对、图表重排、同宽版本对照 | [ZIP](https://github.com/Takamatsu-Hikaru/paper-and-presentation-skills/releases/latest/download/paper-polish.zip) |

## 安装

将这段话发给装有 `skill-installer` 的 Codex。只需要其中一个时，保留对应的目录名即可。

```text
请用 $skill-installer 从 GitHub 仓库 Takamatsu-Hikaru/paper-and-presentation-skills 安装两个目录 presentationskill 和 paper-polish。
```

也可以解压上方 ZIP，把需要的技能文件夹复制到 `~/.codex/skills/`。设置过 `CODEX_HOME` 时使用其下的 `skills/`。已有同名技能时先备份。每个技能的入口应直接位于对应目录下。

```text
skills/
├── presentationskill/SKILL.md
└── paper-polish/SKILL.md
```

重启 Codex，打开包含论文或演示文件的项目，在新对话中调用技能。阅读指南与运行脚本可以分开，只有用到相应脚本时才需要安装依赖。

## 从论文到组会报告

```text
用 $presentationskill 把这篇论文改成 12 分钟的组会报告。
用一个失败案例引入问题，再演示方法如何修正它。主结果保留基线、单位和样本数。
把总览图中的关键模块放大到下一页，检查投影时公式和图例能否读清。
```

[图表布局指南](presentationskill/references/figure-library.md)按比较目的选择构图。[PPTX 模板](presentationskill/scripts/pptx/README.md)包含 9 页可运行示例。下图是 PowerPoint 导出的第 6 页，左侧的层与右侧表头按颜色对应。

![同一组机器人任务在规划、接口与执行层的分工](docs/pptx-example.png)

## 从结果表到论文章节

```text
用 $paper-polish 只改 Results 的前两段和表 1，保留现有结论和数据。
把逐格复述改成有依据的比较，标明分母。给我同一栏宽下的修改前后对照，先保留为候选稿。
```

[检索案例](paper-polish/references/case-evidence.md)用虚构数据展示一次修改。两种方法共用的评价条件移到表注，命中数和命中率各占一列。

![相同数据在修改前后的表格排版](paper-polish/references/examples/table-comparison.png)

## 运行工具

| 用途 | 环境与入口 |
| --- | --- |
| 生成动态 PPTX | 复制 [pptx](presentationskill/scripts/pptx/) 到工作目录，按 [示例步骤](presentationskill/scripts/pptx/README.md#示例)运行。使用 Node.js 20+、npm 和 Python 3.11+。 |
| 检查放映 | `render.ps1` 和 `video_check.ps1` 使用 Windows 桌面版 PowerPoint。FFmpeg 可用于视频抽帧。 |
| 网页截帧 | [capture-frames.cjs](presentationskill/scripts/capture-frames.cjs) 使用 Playwright 和 Chromium。页面需提供 `window.presentation` 的 `pause()`、`seek(seconds)` 和 `duration`，用 `--help` 查看选项。 |
| 对照论文图表 | [compare_versions.py](paper-polish/scripts/compare_versions.py) 使用 Pillow，读取 PDF 还需 PyMuPDF。页码从 1 开始，输出使用新文件名。 |

在仓库根目录运行下面两行，将文件名和页码换成自己的版本。

```sh
python -m pip install -r paper-polish/scripts/requirements.txt
python paper-polish/scripts/compare_versions.py --before draft.pdf --before-page 3 --after revision.pdf --after-page 4 --output comparison.png --width 1400
```

## 许可与素材

原创指南、脚本和示例采用 [MIT](LICENSE) 许可。公开版保留构图分析，配有教学用例。使用时请提供自己的论文、数据与参考图。私人稿件、第三方论文插图、标识和原始截图未随包分发。PowerPoint、AstraDraw、Remotion 等外部工具需按任务另行准备。
