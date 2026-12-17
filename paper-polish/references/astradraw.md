# AstraDraw and editable-vector workflow

## External editor

AstraDraw is an Excalidraw-based editor, not an image-generation model. A common workflow starts with a native scene and refines selected panels directly in the exported SVG. Do not label all SVG editing “AstraDraw-native editing”.

The editor and its generators are external to this skill. Project repositories include

- https://github.com/AstraDraw/astradraw (orchestration/docs)
- https://github.com/AstraDraw/astradraw-app (frontend)

These are reference locations, not permission to clone/deploy or a promise the APIs are unchanged. Read the current repo instructions and package scripts before running. Do not require the full authentication/backend/collaboration stack for a small figure task when an existing local editor/export route suffices.

## Choose the route honestly

1. **User asks for AstraDraw**: locate the running app/current native scene or the existing generator; use its actual import/edit/export workflow. If blocked, explain the narrow blocker and obtain agreement before substituting a materially different workflow.
2. **Editable SVG accepted**: edit the vector source directly for precise alignment, gradients, fonts and size. Preserve the previous native scene but do not claim it contains later SVG changes.
3. **Only preview**: a localhost gallery can display a PNG/SVG without being the editor. Verify which surface is in use before claiming native editability.

Do not execute old generators blindly: they can overwrite accepted artifacts or contain machine-specific paths. Copy/adapt a generator to a candidate location and inspect its output targets first.

## Native route (adapt to current version)

A frontend generator can use `convertToExcalidrawElements`, `exportToSvg`, and `exportToBlob` from the running frontend. Group editable objects and save the `.excalidraw` scene. Check the installed frontend for the supported exports.

- Build a semantic scene: objects, access boundaries, connections, labels. Separate independent panels for editing.
- Keep a single typography/color specification. Check font loading in the actual editor and export.
- Import into an isolated/blank scene or save the current work before replacement. Do not overwrite an unrelated open drawing.
- Verify actual native import and rendering, then export editable source, SVG, PNG and vector PDF. Merely generating an SVG does not verify native import.

## Direct SVG route

- Preserve the artboard ratio when the author fixes page height; change internal geometry, not the overall canvas.
- Reuse vector symbols with unique IDs and correct nested coordinate systems; a repeated gradient ID can recolor another panel.
- Inspect text weight, font substitution, line breaks and arrow directions after rendering.
- SVG→PDF conversion may change font handling; recheck the PDF at paper scale.
- Keep downloaded logo sources and brand identity separate from illustrative node colors. Do not invent vendor defaults or model versions because a logo is present.

## A useful drawing brief

```text
Purpose: which research question should this figure help answer?
Source facts: task/mode/measurement definitions to preserve.
Layout: left / middle / right roles and reading order.
Objects and connections: what each block, boundary and arrow means.
Fixed constraints: canvas ratio, height, accepted content, unchanged panels.
Style: existing palette, heading hierarchy, icon vocabulary.
This revision only: 1–3 specific changes.
Deliver: candidate source, preview, same-width before/after; no manuscript replacement yet.
```

## Lessons for system diagrams

- Keep the accepted composition and fix identifiable weaknesses rather than repeatedly inventing another layout.
- The initial icon-heavy overview became clearer by drawing access and interaction mechanisms, not simply deleting icons.
- Empty wide colored blocks were an unsuccessful intermediate direction. Colored agent symbols plus short white label areas restored both meaning and balance.
- Restrained label-region gradients, black headings and consistent sidebars reduced color competition.
- One owner of global decisions and several local decision makers must remain distinct after simplification; a relay is transport, not another agent.

See the [study design example](case-study-design.md) for a diagram revision. Choose colors for the comparisons in the current paper.
