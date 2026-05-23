# portable-todo — CLAUDE.md

## Overview
Personal todo app: Expo (Android + web) + Express REST shim on Linode.
Data format: todo.txt, synced via Syncthing. Local file is always source of truth.

## Repository Layout
- `todo.txt` — Live task file. Edit freely; Syncthing replicates it to all devices.
- `done.txt` — Completed/archived tasks (append-only).
- `app/` — Expo SDK 56 app (Expo Router v4, EAS Build)
- `server/` — Express REST shim (Node 20+, TypeScript)

---

## todo.txt Schema

### Format per line (each field optional unless noted)

```
[x ] [(A)] [YYYY-MM-DD] [YYYY-MM-DD] <text> [+Project] [@context] [key:value ...]
```

Fields in order:
1. `x ` — completion marker (literal lowercase x followed by space)
2. `(A)` — priority A–Z, only on incomplete items
3. Completion date `YYYY-MM-DD` — only valid when `x` is present
4. Creation date `YYYY-MM-DD` — recommended
5. Task body text (required)
6. `+ProjectName` — project tag, PascalCase by convention
7. `@contextName` — context tag, camelCase by convention
8. `due:YYYY-MM-DD` — hard due date
9. `t:YYYY-MM-DD` — threshold / scheduled date (hide task before this date)
10. `rec:+1w` — recurrence (relative: `+Nd/w/m/y`; absolute: `Nd/w/m/y`)
11. `id:uuid4` — stable identifier assigned by the app on first parse; **do not change**

### Examples

```
(A) 2026-05-23 Call dentist @phone due:2026-05-25 id:f47ac10b-58cc-4372-a567-0e02b2c3d479
x 2026-05-22 2026-05-20 Buy groceries +Errands @town id:3fa85f64-5717-4562-b3fc-2c963f66afa6
2026-05-23 Write tests +portable-todo due:2026-05-24 t:2026-05-23 id:7c8e2f01-9a3b-4d56-e789-0f1g2h3i4j5k
```

### Rules
- Blank lines are preserved on round-trip.
- Do not add duplicate `id:` values. If adding a task manually, omit `id:` — the app will assign one on next load.
- Completed items are moved to `done.txt` by the "Archive completed" action.
- `done.txt` is append-only; do not re-order its lines.

---

## File Paths (Android defaults)
- todo.txt on device: `/storage/emulated/0/Sync/todo.txt`
- done.txt on device: `/storage/emulated/0/Sync/done.txt`
- On Linode: `/home/sync/todo.txt`

These paths are configurable in app Settings.

---

## Dev Commands

```bash
# App
cd app
npm start                           # Start Expo dev server (Expo Go)
npm run android                     # Open on connected Android device
npx tsc --noEmit                    # Type-check

# Server
cd server
npm run dev                         # tsx watch mode
npm run build && npm start          # Production
```

---

## Key Source Files

| File | Purpose |
|---|---|
| `app/src/lib/parser.ts` | todo.txt parse/serialize (pure, no I/O) |
| `app/src/lib/sync.ts` | Sync orchestration (local file + REST fallback) |
| `app/src/store/todoStore.ts` | Zustand store — all mutations go through here |
| `app/src/tasks/notificationTask.ts` | Persistent notification setup |
| `server/src/index.ts` | Express shim entry point |

---

## Server Environment Variables (server/.env)

```
TODO_FILE_PATH=/home/sync/todo.txt
DONE_FILE_PATH=/home/sync/done.txt
API_KEY=<random 32-char hex string>
PORT=3000
```
