# Research presentations and paper revision

[中文](README.md) · [Download both skills](https://github.com/Takamatsu-Hikaru/paper-and-presentation-skills/releases/latest/download/paper-and-presentation-skills.zip) · [Releases and checksums](https://github.com/Takamatsu-Hikaru/paper-and-presentation-skills/releases/latest)

Two independent Codex skills for presenting research. Most of the detailed guides are in Chinese. You can prompt either skill in English.

| Skill | Use it for | Download |
| --- | --- | --- |
| [presentationskill](presentationskill/SKILL.md) | Research talks, diagrams, equation typography, native PowerPoint animation and web storyboards | [ZIP](https://github.com/Takamatsu-Hikaru/paper-and-presentation-skills/releases/latest/download/presentationskill.zip) |
| [paper-polish](paper-polish/SKILL.md) | Revising prose, aligning claims with evidence, editing tables and figures, comparing rendered pages | [ZIP](https://github.com/Takamatsu-Hikaru/paper-and-presentation-skills/releases/latest/download/paper-polish.zip) |

## Install

With the Codex skill installer available, send this prompt.

```text
Use $skill-installer to install the presentationskill and paper-polish directories from Takamatsu-Hikaru/paper-and-presentation-skills on GitHub.
```

For manual installation, extract the ZIP and copy either or both skill folders into `~/.codex/skills/` or `$CODEX_HOME/skills/`. Back up existing copies first. Each skill should have its own entry point such as `~/.codex/skills/paper-polish/SKILL.md`. Restart Codex and open a new conversation in your project.

## Prepare a talk

```text
Use $presentationskill to turn this paper into a 12-minute lab talk. Start with a failure case. Show how the method addresses it. Keep the baselines, units and sample sizes in the results. Zoom from the overview to the key module and check the equations at projection size.
```

The [PowerPoint template](presentationskill/scripts/pptx/) includes a nine-slide demo. The sixth slide links a stack of layers to the columns of a task comparison.

![Robot tasks by planning, interface and execution layer](docs/pptx-example.png)

Copy the entire `presentationskill/scripts/pptx` directory to `build` in a new project. Run these commands in `build` with Node.js 20+, npm and Python 3.11+.

```sh
npm ci
node make_assets.js decor
node make_assets.js placeholders
node build.js example/deck.config.js ../output/example.pptx
python -P post.py ../output/example.pptx ../output/example.anim.json ../output/example-anim.pptx
```

The second PPTX contains native animation. On Windows with desktop PowerPoint, `render.ps1` exports slides and counts effects. `video_check.ps1` exports selected slides to MP4. Web capture uses [Playwright](presentationskill/scripts/capture-frames.cjs) and Chromium with a page that implements `window.presentation.pause()`, `seek(seconds)` and a numeric `duration`.

## Revise a paper

```text
Use $paper-polish to revise only the first two Results paragraphs and Table 1. Keep the values and conclusions intact. State the denominator, replace repeated cell values with a comparison and show both versions at the same column width. Leave the revision as a candidate.
```

The [worked example](paper-polish/references/case-evidence.md) uses synthetic data. The revision moves the shared evaluation setup into the caption and gives counts and rates separate columns.

![Two layouts of the same retrieval results](paper-polish/references/examples/table-comparison.png)

From the repository root, substitute your own PDFs and one-based page numbers. Select a new output path each time. Image inputs need Pillow. PDF inputs also need PyMuPDF.

```sh
python -m pip install -r paper-polish/scripts/requirements.txt
python paper-polish/scripts/compare_versions.py --before draft.pdf --before-page 3 --after revision.pdf --after-page 4 --output comparison.png --width 1400
```

## License and materials

The original guides, scripts and examples are available under the [MIT License](LICENSE). Supply your own papers, data and reference artwork. Private manuscripts, third-party paper figures, logos and source screenshots are excluded. External programs such as PowerPoint, AstraDraw and Remotion are separate installations.
