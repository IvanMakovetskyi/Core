# Files, replicas and data ownership

[Knowledge](../features/knowledge.md) · [Synchronization](SYNCHRONIZATION.md) · [Backups](BACKUPS.md)

## Authority by data type

| Content | Authority | Other representations |
|---|---|---|
| Structured tasks, plans, events, measures and links | PostgreSQL after accepted changes | Typed client views, projections and scoped offline replicas |
| Markdown text and front matter | Accepted document version with physical .md content | Search index and editable copies in authorized directories |
| Drawings | Editable source revision with object IDs and styles | Linked SVG for portability, optional PNG for sharing |
| Attachments and photos | Original file under an explicit storage policy | Authorized derived previews, manifests and optional encrypted copies |
| Graph positions and analytics | Saved display or query configuration | Disposable layout and report caches |
| Demo workspace | Existing origin-scoped IndexedDB | Manual compatible export. Never auto-upload. |

Maintain the current vault layout. The following illustrates a new managed root only.

```text
Notes/Computer Science/Indexes.md
Drawings/Indexes.drawing.json
Drawings/Indexes.svg
Attachments/example.pdf
Journal/2026-12-22.md
```

Private albums can live under a separately protected root. Never put private files, secrets, exports or recovery bundles in source control. File display names and paths can change without changing document identity. Preserve relative links, unknown YAML and encoding. One note can participate in multiple collections without file copies.

## Save protocol

1. Validate an authorized file ID and resolve a path inside its assigned root. Reject traversal, root escape, symlink redirection and case collisions. A remote message cannot select an arbitrary filesystem location.
2. Stage bytes in a protected area. Validate type, size, parseability where required and expected prior content digest. Preserve originals and any opaque Markdown constructs.
3. Commit metadata, link changes, prior version and a pending operation together. An accepted draft can show pending file materialization. Keep source bytes recoverable before acknowledging durability.
4. The file worker rechecks the previous digest, writes a temporary sibling, replaces the destination safely and verifies the result. Publish the new manifest only after verification. Keep pending or conflicted state on failure.
5. Reconcile interrupted saves on restart using operation IDs and digests. A matching destination already written needs only receipt completion. A divergent destination needs review. Garbage collection waits for version and backup retention plus reference checks.

## Access and portability

Support local-only, selected devices and synchronized policies. Sync permission is distinct from cloud backup and external AI permission. The most restrictive policy follows an asset into a note, preview, chart, export and search result. Block exporting restricted assets or request a deliberate scoped export. Keep unrelated content usable when a file is missing. Render untrusted HTML and SVG as constrained content.

Browser access relies on an authorized host adapter. A future desktop companion can watch authorized directories. Always keep readable Markdown and portable illustrations available after Obsidian retirement. A local-only file lost with its only device cannot be restored from a server lacking a copy. Surface that limitation in backup coverage.
