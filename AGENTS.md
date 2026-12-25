# core frontend conventions

## Product and architecture

Start at the [project guide](docs/README.md) for product and service work. Follow the [approved delivery order](docs/implementation/ROADMAP.md). Find the relevant IDs in the [requirements register](docs/product/REQUIREMENTS.md) and read their feature contracts, [business rules](docs/product/BUSINESS_RULES.md), [metric definitions](docs/product/METRICS.md) and applicable [acceptance criteria](docs/implementation/ACCEPTANCE_CRITERIA.md). Check the [system boundaries](docs/architecture/SYSTEM.md) and [open decisions](docs/product/OPEN_QUESTIONS.md) before extending storage, APIs or integrations.

These documents describe the target. Use [implementation status](IMPLEMENTATION_STATUS.md) and current code for shipped behavior. Preserve the design authority and compatibility rules below until each change is implemented and verified. Keep product IDs distinct from design IDs in evidence. Generated scheduling always needs explicit owner approval. Actual personal data migration requires separate approval of the [migration plan](docs/implementation/MIGRATION.md) and its preview.

## Design authority

Read [the approved app handoff](docs/design/handoffs/app/README.md), [design](docs/design/handoffs/app/DESIGN.md), [shared components](docs/design/handoffs/app/COMPONENTS.md), [states](docs/design/handoffs/app/STATES.md) and [checks](docs/design/handoffs/app/CHECKS.md). For each affected page, read its file and measures in the app package and compare against its running reference and screenshots. Serve the entire docs/design directory when inspecting the reference. The app text takes precedence over [component details](docs/design/handoffs/components/SPEC.md) and [Fold](docs/design/handoffs/fold/SPEC.md). Keep the design sources intact.

Use Graphite for all 13 pages and 34 views at every width. On narrow windows keep navigation reachable and let wide scenes scroll within the page. Use numeric tabs and the same Graphite sheets for actions from Find, pages and shortcuts. Keep reference HTML, scripts, test clocks and sample data out of the runtime.

## Implementation

- Keep App Router pages thin. Compose screens in src/features/graphite with shared controls, layers, routes, grain fields and motion in src/components/graphite. Scope page styles under src/app/graphite. Use Graphite tokens, local Outfit and Lucide outline icons or original SVGs. Preserve compatibility with saved workspace data. Only Graphite display preferences may style the app.
- The 13 workspace URLs share one App Router entry. Register screens in src/components/workspace-page.tsx. Use the workspace link for all internal navigation. Verify Back, Forward, reload and responsive changes. Measure first visits in Chrome from click to the next rendered screen, including time outside the server request.
- Use the gsap-react skill, scoped useGSAP hooks, context-safe handlers and cleanup. Keep one shared ticker for active grain fields. Compute dates and aggregates before drawing. Cache fixed targets only when the generator is independent of time and mutable refs. Keep the handoff’s density, drift and starting positions. Respect system reduced motion, the user setting and the still query. Support keyboard actions, focus return, interruption and cancellation.
- Use the workspace store and typed persistence boundary. Keep validation in src/services/model.ts. Store timed events as UTC instants, calendar dates as YYYY-MM-DD and currency as integer cents. Use the existing money formatter and derive every value and chart from visible records. Keep unmeasured values explicit.
- Keep overlaps on every planner. Moving or resizing a task must leave unrelated records alone. Backlog includes Inbox and Later. Planned uses Scheduled. Doing uses Next. Keep Waiting and Completed distinct. A priority drop saves the quadrant. Hide unsupported reminder, goal and milestone fields.
- Keep edits atomic. Make reversible changes undoable through the same persistence and sync path. Ask before destructive operations. Label local commands, permissions and disconnected integrations accurately. Keep credentials out of browser settings.
- Preserve PostgreSQL and IndexedDB persistence, Obsidian and Telegram. Defer backend changes to the backend phase. The service stack is FastAPI, Pydantic, SQLAlchemy, PostgreSQL, Alembic and workers. Keep authentication and database work out of Next.js.

## Verification and repository care

Preserve local history and user changes. Do not set remotes or push without explicit authorization. Exclude secrets, real backups, generated output and private data. Use synthetic data and the handoff date for browser checks. Verify 1440 × 900, 1100 × 720 and 1920 × 1080, reduced motion and state previews. Exercise affected flows with real keyboard and pointer input. Update [implementation status](IMPLEMENTATION_STATUS.md) with requirement IDs, evidence and remaining gaps. Run npm run typecheck, npm run lint, npm run build and npm test before committing.
