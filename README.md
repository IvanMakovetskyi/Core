# ORBIT

Next.js App Router, strict TypeScript, Tailwind and Outfit. With DATABASE_URL configured, start the personal backend below before opening the app on port 3000. Without DATABASE_URL (or with ORBIT_DEMO=1) the app runs a separate IndexedDB demonstration. Existing browser data stays at its original origin and is never uploaded automatically.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Only the demonstration seeds example records. Change the profile and the time zone under Settings → Appearance. The default palette layers violet orbital graphics on blue-black surfaces. Amber marks reminders, blue marks events and rose marks high priority or overdue work. Alternate palettes are available in Settings.

## Everyday use

- Open Command with Ctrl/⌘ K or /. Use N to create a task and C to capture. Press Esc to dismiss a dialog.
- Click a life area in Mission Control to inspect its tasks. Drag tasks between quadrants or columns. In Calendar, drag a task onto an hour or select a slot and choose a task.
- In Knowledge, type `[[Note title]]` or use Link note. Change the collection field to create a collection. In Edit drawing, select a stroke before choosing its color.
- In Money Flow, use CSV headers and signed decimal USD amounts with ISO dates. Review skipped duplicates and invalid rows. Recurring templates require manual posting.
- JARVIS accepts local commands such as `task Buy a notebook`, `remind Take a break`, `search notes design`, `capture A thought`, `briefing` and `open calendar`. Write commands ask for approval by default.
- Export an unencrypted JSON backup from Settings → Backup & data before clearing browser storage. Restore replaces the whole workspace. Use the same browser profile and origin, including the port. Edit in one tab at a time.

## Checks

```sh
npm run typecheck
npm run lint
npm run build
npm test
```

Tests launch the production build on port 3147 using installed Chrome. For Playwright Chromium run `npx playwright install chromium` and set `ORBIT_BROWSER=chromium`. Screenshots are generated under `test-results/views/`. Use `npm start` to serve the production build.

See [implementation status](IMPLEMENTATION_STATUS.md) for boundaries and integration work.

## Personal backend

Use Python 3.12+ with uv. Set DATABASE_URL in the root .env and optionally TELEGRAM_BOT_TOKEN and ADMIN_TELEGRAM_ID. Keep the API on loopback on a trusted single-user computer. Never expose it through a proxy or tunnel. Browser origin checks do not authenticate local processes.

```sh
uv sync
uv run alembic upgrade head
uv run uvicorn backend.api:app --host 127.0.0.1 --port 8741
# Separate terminal, one Telegram poller per bot
uv run python -m backend.worker
uv run python -m pytest backend
```

Private admin messages become Quicknotes. Send /task Title or /remind 30m Title (m, h or d) for tasks and one-time reminders. Captions are supported, media downloads are not. Outgoing reminders default to off. Delivery retries after failures and may repeat if a send succeeds just before a crash. Acknowledge in Rings to advance recurring reminders.
