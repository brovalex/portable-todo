# portable-todo

A personal todo app for Android + web, backed by a plain `todo.txt` file synced via Syncthing.

## Design goal

Sub-2-second capture from anywhere on Android via:

1. **Persistent notification** action → bottom sheet
2. **Home screen widget** → tap → bottom sheet
3. **Long-press app icon** shortcut → bottom sheet
4. **In-app FAB** → bottom sheet

## Stack

| Layer | Tech |
|---|---|
| App | Expo SDK 56 (EAS Build, Android + web) |
| Routing | Expo Router v4 |
| State | Zustand |
| File I/O | expo-file-system v2 |
| Date parsing | chrono-node |
| Notifications | expo-notifications + expo-task-manager |
| Sync | Syncthing + Express REST shim (Linode) |

## Repository layout

```
todo.txt          # Live data (Syncthing watches this)
done.txt          # Completed task archive
app/              # Expo app
server/           # Express REST shim
CLAUDE.md         # Schema reference for Claude Code
```

## Quick start

```bash
# App (Expo Go)
cd app && npm start

# Server
cd server && npm run dev
```

## todo.txt format

See [CLAUDE.md](./CLAUDE.md) for the full schema.

```
(A) 2026-05-23 Call dentist @phone due:2026-05-25 id:...
x 2026-05-22 2026-05-20 Buy groceries +Errands @town id:...
```

## Sync architecture

```
Android ←→ Syncthing ←→ Linode /home/sync/todo.txt ←→ Express shim (port 3000)
```

Local file is always source of truth. The REST shim is a fallback for when Syncthing isn't reachable.

## Android file path

Default Syncthing folder: `/storage/emulated/0/Sync/todo.txt`  
Configurable in app Settings.

## Server deploy

```bash
# server/.env
TODO_FILE_PATH=/home/sync/todo.txt
DONE_FILE_PATH=/home/sync/done.txt
API_KEY=<random-32-char-hex>
PORT=3000
```
