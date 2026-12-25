# Illustrations and drawing library

[Requirements](../product/REQUIREMENTS.md) · [Roadmap](../implementation/ROADMAP.md) · [Acceptance](../implementation/ACCEPTANCE_CRITERIA.md)

**Decisions** Q11, Q22, Q49–50 · **Surface** Drawing `/drawing` · DR and embedded note canvases

## User flow

Sketch immediately, insert a diagram or mathematical explanation into a note, expand to the full board and return to the insertion point. Publish an illustration to the library. Choose linked reuse or an independent copy.

## Records and dependencies

Drawing ID and revision, ordered objects and layers, transforms, positions, styles, editable text, anchors, asset references, reusable component versions and export metadata. Preserve legacy path artwork.

Depends on [storage](../architecture/STORAGE.md), [knowledge](knowledge.md) and linked resource IDs.

## Requirements and acceptance

| ID | Phase | Required behavior | Acceptance example |
|---|---|---|---|
| DRAW-01 | 6 · P1 | Prioritize quick pen, pencil, marker, highlighter and eraser, geometry, arrows, labels, image crop, tracing and annotation. | Reconnect an arrow, edit a label and reload. Text is still editable, anchors follow geometry and line widths survive. |
| DRAW-02 | 6 · P1 | Support polished educational and technical diagrams with layers, groups, locks, alignment, snapping, guides, measuring, styling and infinite pan and zoom. | Move a group without disturbing a locked layer. Undo restores all original coordinates. |
| DRAW-03 | 6 · P1 | Support equations, coordinate planes, functions and plots with editable inputs. | Reopen a saved plot and change its expression. Invalid input keeps the last valid drawing and explains the problem. |
| DRAW-04 | 6 · P1 | Keep editable source and portable SVG on disk. Export PNG and support clipboard. Reuse components, templates and shape links to notes or tasks. | Edit a shared object. A linked instance can update while a detached copy remains independent. A Markdown reader displays the exported preview. |

## Exceptions and recovery

Missing fonts or assets must not flatten original data. Preserve paths imported from older notes as paths. Handle clipboard denial with file export. Keep competing drawing versions during sync. Ask before propagating destructive edits to shared assets.
