# Notes: project memory

## What this is

Notes is a Windows desktop app (Electron) for a personal work log. I write down what I did
during the day, with the time and the minutes spent, and make daily and weekly reports from it.

I build it to learn Electron for a Senior position: main process, IPC, packaging,
auto-update, GitHub Actions. So explain important decisions, not only the code.

Repository: `cupWebCode/workday-book` (public).

## How to work with me

- Everything is in English: your answers, UI texts, code comments and commit messages.
- Go step by step: one feature at a time. For anything bigger than a small fix, show a short plan first.
- Keep changes small. Do not rewrite or reformat working code without a reason.
- Do not add features, texts or settings that I did not ask for.
- Split files into sections (`// ---------- Name ----------`) and write useful comments.
- Prefer simple code and few dependencies. Ask before adding a new one.
- Do not commit, push or create tags until I ask.

## Commands

- `npm start`: development version
- `npm run dist`: build the installer into `release/`, nothing is published

There are no automated tests. After a change, tell me what to check by hand.

## Files

| File | What it does |
| --- | --- |
| `main.js` | Main process: windows, tray, shortcut, dialogs, all IPC handlers, input checks |
| `preload.js` | The only bridge: `window.api` through `contextBridge` |
| `index.html`, `renderer.js` | Main window: Dashboard, Day, Week, Report, Settings, Help |
| `quick.html`, `quick.js` | Quick entry window, opens with a global shortcut |
| `style.css` | Styles of both windows, dark VS Code colors, print styles for PDF |
| `db.js` | SQLite (`better-sqlite3`): table `entries` and migrations |
| `calendar.js` | Google Calendar sync by secret iCal addresses (`node-ical`) |
| `report.js` | Report as plain text (TXT export). PDF is printed from the Report page |
| `reminder.js` | Notification when nothing has been written for 2 hours, Mon-Fri 9:00-18:00 |
| `updater.js` | Auto-update from GitHub Releases (`electron-updater`) |

## Data

- Installed app: `%APPDATA%\notes-app\notes.db`, shortcut Ctrl+Alt+N. This is my real data.
- Development: `%APPDATA%\notes-app-dev\notes.db`, shortcut Ctrl+Alt+D. Both can run together.
- Table `entries`: `id`, `text`, `happened_at`, `created_at`, `updated_at`, `source_id`, `minutes`.
- Dates are ISO strings in UTC, days and weeks are counted in local time. A week starts on Monday.
- `minutes` is the time spent, it is optional (`null`).
- `source_id` is set only for calendar meetings. It is unique, so a repeated sync adds no copies.
- A new column needs a migration in `initDb`: the installed app must keep its old entries.

## Rules that must not break

- `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, CSP `default-src 'self'`.
  Only the style rule of the CSP may be relaxed if Material UI needs it. Scripts stay `'self'`.
- Pages never touch Node, the database or files. They only call `window.api`.
- `main.js` checks every value that comes from a page (`checkText`, `checkDate`, `checkId`, `checkMinutes`).
- Deleting entries always asks for a confirmation, Cancel is the default button.
- iCal addresses are secrets. They are stored encrypted (`safeStorage`, file `calendars.key`)
  and are never sent to a page, printed to a log or committed.
- The repository is public: no keys, tokens, `*.key`, `*.db`, `release/` or `node_modules/` in git.

## Behavior that is easy to miss

- Closing the main window does not quit the app, it stays in the tray. Real exit: Quit in the tray menu.
- Only one copy of each version can run (`requestSingleInstanceLock`).
- Minutes are shown in Day, Week, reports and exports. More than 8 hours a day or 40 hours a week is red.
- Updates do not work in development. The installed app checks 10 seconds after the start and every 4 hours,
  downloads in the background and installs after "Restart and update" or on Quit.

## Release

1. Change `version` in `package.json`.
2. Commit and push.
3. `git tag vX.Y.Z` and `git push origin vX.Y.Z`. The tag must match the version.
4. GitHub Actions (`.github/workflows/release.yml`) builds the installer and creates the release with
   three files: `.exe`, `.exe.blockmap`, `latest.yml`. The app needs `latest.yml` to find the update.

Known problems, already solved. Do not undo:

- `electron-builder --publish always` created the same release twice (race condition).
  So the workflow only builds, and one `gh release create` command uploads everything.
- `npm ci --ignore-scripts` and `npmRebuild: false`: `better-sqlite3` already has ready-made binaries.
- A new source file must be added to `build.files` in `package.json`, otherwise the installed app will not start.
- The installer is not signed, so Windows shows a SmartScreen warning. This is expected.

## Next steps

1. Check the repository and the whole git history for secrets.
2. Move the UI (main window and quick entry window) to React and TypeScript, screen by screen,
   with Material UI and MUI X date and time pickers (free Community version only).
   Keep the main process, `preload.js`, `db.js` and the IPC API as they are, unless there is a real reason.
   All current features must keep working. The look may change, but the app stays dark.