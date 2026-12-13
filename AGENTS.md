# ORBIT conventions

- Preserve local Git history and user work. No remotes or pushes without explicit authorization. Keep references unchanged. Exclude secrets, real backups and generated files.
- App Router pages compose features. Use shared controls and CSS tokens, Outfit throughout and Lucide or original SVGs. The screenshots guide styling and the Control Matrix reference guides workflows.
- Keep domain validation in src/services/model.ts. Use the workspace store and typed persistence boundary for reads and atomic edits. Avoid storage calls in pages. Use UTC instants for timed events and YYYY-MM-DD for floating calendar dates. Keep money in integer cents.
- Derive cross-module metrics from current records. Ask before destructive actions. Label local commands and disconnected features accurately. Never store tokens or API credentials in browser preferences.
- Future services use FastAPI, Pydantic, SQLAlchemy, PostgreSQL, Alembic and workers. Avoid substitute auth, database or Next API implementations.
- Run npm run typecheck, npm run lint, npm run build and npm test before committing. Update IMPLEMENTATION_STATUS.md when capabilities change.
