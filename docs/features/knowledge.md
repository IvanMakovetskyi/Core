# Knowledge and Markdown

[Requirements](../product/REQUIREMENTS.md) · [Roadmap](../implementation/ROADMAP.md) · [Acceptance](../implementation/ACCEPTANCE_CRITERIA.md)

**Decisions** Q10–11, Q22, Q48–49 · **Surface** Zettelkasten `/knowledge` · ZK

## User flow

Create a note in core or import an existing Markdown file. Write text, link ideas, add an inline illustration and return from its expanded editor. Open the physical Markdown and rendered assets from another authorized tool.

## Records and dependencies

Stable note ID, path history, title, body, YAML, metadata, tags, folder, sources, assets, link anchors, revision and conflict base. Membership in dynamic collections is derived.

Depends on [file storage](../architecture/STORAGE.md), [Obsidian bridge](../architecture/INTEGRATIONS.md) and [drawings](drawing.md) for illustrations.

## Requirements and acceptance

| ID | Phase | Required behavior | Acceptance example |
|---|---|---|---|
| NOTE-01 | 1 · P0 | Preserve current Markdown editing, Recall, vault paths, YAML, titles, note bodies, manual sync and conflict reports through backend changes. | Edit a body and sync twice. Unchanged YAML and unrelated files retain their original bytes. |
| NOTE-02 | 6 · P1 | Use one hybrid editor with Markdown, movable blocks and expandable canvases. Support code, tables, math, images, embeds and annotations. | Move a paragraph above a drawing, save and reopen externally. Text order, references and a portable preview survive. |
| NOTE-03 | 6 · P1 | Support nested folders and tags, properties, templates, daily journals, favorites, pins, saved searches and dynamic collections. | One note appears in two collections with one physical source. Renaming it retains its identity. |
| NOTE-04 | 6 · P1 | Resolve wiki links, heading and paragraph references, backlinks and embeds. Keep revision history and external edits. | Rename a target with duplicate titles elsewhere. Resolve by stable identity or offer disambiguation. |
| NOTE-05 | 11 · P1 | Synchronize permitted files across devices independently of Obsidian after verified round trips. | Disable the bridge after cutover. Editing on a second authorized device preserves readable Markdown and assets. |

## Exceptions and recovery

Preserve unfamiliar syntax as opaque content. Never regenerate an entire vault from a lossy parse. Surface missing embeds, recursive references and simultaneous edits. Keep Obsidian as the interim file transport until the replacement is verified.
