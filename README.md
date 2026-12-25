# Workday Book

A desktop app for keeping a daily work log and turning it into reports.

## Features

- Entries by day and by week
- Quick entry from any app: `Ctrl + Alt + N`
- Meetings from Google Calendar, several calendars at once
- Daily and weekly reports, export to PDF and text
- Reminder if nothing has been written for two hours
- Works in the tray


## Install

Download the latest `Notes-Setup` file from Releases and run it (Windows only).
The app is not signed, so Windows may show a warning on the first start.

## Development

```
npm install
npm start
```

`npm run dist` builds the installer into the `release` folder.

## How it works

- **main**: windows, tray, shortcut, database, calendar sync
- **preload**: a small API for the pages (`window.api`)
- **renderer**: user interface, no access to Node.js
