// Main process: windows, tray, global shortcut, database and answers to the pages (IPC).
const {
  app, BrowserWindow, dialog, globalShortcut, ipcMain, Menu, nativeImage, shell, Tray,
} = require('electron');
const path = require('path');
const db = require('./db');
const fs = require('fs/promises');
const { toText } = require('./report');
const { showReminder, startReminders } = require('./reminder');
const calendar = require('./calendar');
const updater = require('./updater');
const { buildApplyDays } = require('./templates');
const { createConfirm } = require('./confirm');

// ---------- Settings ----------

// Development copy (npm start) has its own data and shortcut,
// so it can run next to the installed app and does not touch real entries
const isDev = !app.isPackaged;
if (isDev) app.setPath('userData', `${app.getPath('userData')}-dev`);
// Windows shows notifications only for apps with an id
app.setAppUserModelId(isDev ? process.execPath : 'com.ivan.notes');

const QUICK_SHORTCUT = isDev ? 'CommandOrControl+Alt+D' : 'CommandOrControl+Alt+N';

// Tray icon: a small PNG stored as text, so no extra file is needed
const TRAY_ICON = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgAgMAAAAOFJJnAAAACVBMVEUAAAAAesz///8MJGYCAAAAAXRSTlMAQObYZgAAAE5JREFUeNpjYIACRoZQBgYGBobVTIwQAQcmFghDgEkAwmBhginGZLAwMIQyMDCsxi61Gocuqmp/fYCBRO0fIPQfpj8Qxgem/xDGAZgSBgAq2w1JMoRpoAAAAABJRU5ErkJggg==';

// Security settings, the same for both windows
const webPreferences = {
  preload: path.join(__dirname, '..', 'preload', 'preload.js'),
  contextIsolation: true,
  nodeIntegration: false,
  sandbox: true,
};

// Confirmation questions: our own modal window instead of the native dialog
const confirmAction = createConfirm({
  pageFile: path.join(__dirname, '..', '..', 'out', 'renderer', 'confirm.html'), // built by Vite
  webPreferences,
});

// ---------- State ----------

let mainWin = null;     // main window, null when closed
let quickWin = null;    // quick entry window, null when closed
let quickDirty = false; // true when the quick window has unsaved text
let isQuitting = false; // true when the user chose Quit
let tray = null;        // kept here, otherwise the icon can disappear

// ---------- Main window ----------

function showMainWindow() {
  // Already open: bring it to the front
  if (mainWin) {
    if (mainWin.isMinimized()) mainWin.restore();
    mainWin.show();
    mainWin.focus();
    return;
  }

  // Closed: create it again
  mainWin = new BrowserWindow({
    width: 900,
    height: 600,
    backgroundColor: '#1e1e1e',
    webPreferences,
  });
  // No menu bar (File, Edit, View, Window). The menu still exists, so Ctrl+R (reload)
  // and Ctrl+Shift+I (developer tools) keep working
  mainWin.setMenuBarVisibility(false);
  mainWin.loadFile(path.join(__dirname, '..', '..', 'out', 'renderer', 'index.html')); // built by Vite
  mainWin.on('closed', () => { mainWin = null; });
}

// ---------- Quick entry window ----------

function openQuickWindow() {
  // Already open: bring it to the front
  if (quickWin) {
    quickWin.show();
    quickWin.focus();
    return;
  }

  quickDirty = false;
  quickWin = new BrowserWindow({
    width: 660,
    height: 260,
    useContentSize: true,
    resizable: false,
    minimizable: false,
    maximizable: false,
    alwaysOnTop: true,
    show: false,
    backgroundColor: '#1e1e1e',
    webPreferences,
  });
  quickWin.removeMenu();
  quickWin.loadFile(path.join(__dirname, '..', '..', 'out', 'renderer', 'quick.html')); // built by Vite
  quickWin.once('ready-to-show', () => quickWin.show());
  quickWin.on('close', confirmQuickClose);
  quickWin.on('closed', () => { quickWin = null; });
}

// Ask before closing if the text has not been saved
async function confirmQuickClose(event) {
  if (!quickDirty) return;
  event.preventDefault(); // stop closing until the user answers

  const confirmed = await confirmAction(quickWin, {
    type: 'question',
    message: 'Discard this entry?',
    detail: 'The text has not been saved.',
    confirmLabel: 'Discard',
    cancelLabel: 'Keep editing',
  });

  if (confirmed) {
    quickWin.destroy(); // closes without the 'close' event
    if (isQuitting) app.quit(); // continue the exit that was stopped above
  } else {
    isQuitting = false;
  }
}

// ---------- Updates ----------

// Restart into the new version, but never lose unsaved text in the quick window
function restartToUpdate() {
  if (quickWin && quickDirty) openQuickWindow();
  else updater.installUpdate();
}

// ---------- Tray ----------

function createTray() {
  tray = new Tray(nativeImage.createFromDataURL(TRAY_ICON));
  tray.setToolTip('Notes');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Open', click: showMainWindow },
    { label: 'Quick entry', accelerator: QUICK_SHORTCUT, click: openQuickWindow },
    // Only in development: check the notification without waiting two hours
    ...(isDev ? [{ label: 'Test reminder', click: () => showReminder(openQuickWindow) }] : []),
    { type: 'separator' },
    { label: 'Quit', click: () => app.quit() },
  ]));
  tray.on('click', showMainWindow); // left click
}

// ---------- Validation: main does not trust data from the pages ----------

function checkText(text) {
  if (typeof text !== 'string' || !text.trim()) throw new Error('Text is required');
  return text.trim();
}

function checkDate(value) {
  const date = new Date(value);
  if (typeof value !== 'string' || Number.isNaN(date.getTime())) throw new Error('Invalid date');
  return date.toISOString();
}

function checkId(id) {
  if (!Number.isInteger(id)) throw new Error('Invalid id');
  return id;
}

// Time spent: a whole number of minutes up to one day, or null if it is not set
function checkMinutes(minutes) {
  if (minutes === null) return null;
  if (!Number.isInteger(minutes) || minutes < 0 || minutes > 1440) throw new Error('Invalid minutes');
  return minutes;
}

// ---------- Texts for the confirmation windows ----------

// A text in a dialog is one short line: new lines become spaces, a long text is cut
const shorten = (text) => {
  const line = text.replace(/\s+/g, ' ').trim();
  return line.length > 50 ? `${line.slice(0, 50)}…` : line;
};

const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;

// ---------- IPC requests: a page asks and waits for an answer (invoke / handle) ----------

// App info
ipcMain.handle('app:get-version', () => app.getVersion());

// Entries: read, add, update, delete
ipcMain.handle('entries:list', (event, from, to) =>
  db.listEntries(checkDate(from), checkDate(to))
);

ipcMain.handle('entries:add', (event, text, happenedAt, minutes) =>
  db.addEntry(checkText(text), checkDate(happenedAt), checkMinutes(minutes))
);

ipcMain.handle('entries:update', (event, id, text, happenedAt, minutes) =>
  db.updateEntry(checkId(id), checkText(text), checkDate(happenedAt), checkMinutes(minutes))
);

ipcMain.handle('entries:delete', async (event, id) => {
  const entry = db.getEntry(checkId(id));
  if (!entry) return false;

  const confirmed = await confirmAction(BrowserWindow.fromWebContents(event.sender), {
    message: 'Delete this entry?',
    detail: shorten(entry.text),
    confirmLabel: 'Delete',
  });
  if (!confirmed) return false;

  db.deleteEntry(id);
  return true;
});

// Delete all entries of a period (a day or a week), after a confirmation
ipcMain.handle('entries:delete-all', async (event, from, to) => {
  const entries = db.listEntries(checkDate(from), checkDate(to));
  if (entries.length === 0) return false;

  // "25 December 2026" for a day, "21 December 2026 to 27 December 2026" for a week
  const formatDay = (date) => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const firstDay = formatDay(new Date(from));
  const lastDay = formatDay(new Date(new Date(to) - 1)); // "to" is not included
  const period = firstDay === lastDay ? firstDay : `${firstDay} to ${lastDay}`;

  const confirmed = await confirmAction(BrowserWindow.fromWebContents(event.sender), {
    message: `Delete all entries for ${period}?`,
    detail: `Entries to delete: ${entries.length}. This cannot be undone.`,
    confirmLabel: 'Delete all',
  });
  if (!confirmed) return false;

  // Only the entries counted in the dialog are deleted
  db.deleteEntries(entries.map((entry) => entry.id));
  return true;
});

// Templates: texts that can be added to many days at once
ipcMain.handle('templates:list', () => db.listTemplates());

ipcMain.handle('templates:add', (event, text) => db.addTemplate(checkText(text)));

ipcMain.handle('templates:update', (event, id, text) => db.updateTemplate(checkId(id), checkText(text)));

ipcMain.handle('templates:delete', async (event, id) => {
  const template = db.getTemplate(checkId(id));
  if (!template) return false;

  const confirmed = await confirmAction(BrowserWindow.fromWebContents(event.sender), {
    message: 'Delete this template?',
    detail: shorten(template.text),
    confirmLabel: 'Delete',
  });
  if (!confirmed) return false;

  db.deleteTemplate(id);
  return true;
});

ipcMain.handle('templates:delete-all', async (event) => {
  const count = db.listTemplates().length;
  if (count === 0) return false;

  const confirmed = await confirmAction(BrowserWindow.fromWebContents(event.sender), {
    message: 'Delete all templates?',
    detail: `Templates to delete: ${count}. This cannot be undone.`,
    confirmLabel: 'Delete all',
  });
  if (!confirmed) return false;

  db.deleteAllTemplates();
  return true;
});

// Apply: add the template to every day of a period. The days are counted here, not in the page.
// Returns { added, updated }, or null if the user pressed Cancel in the confirmation
ipcMain.handle('templates:apply', async (event, id, from, to, time, minutes, skipWeekends) => {
  const template = db.getTemplate(checkId(id));
  if (!template) throw new Error('Template not found');
  const days = buildApplyDays(checkDate(from), checkDate(to), time, Boolean(skipWeekends));
  if (days.length === 0) throw new Error('No days in this period');
  const spent = checkMinutes(minutes);

  // Show what will happen, including the entries that will be overwritten
  const { overwrite } = db.previewTemplateApply(template.text, days);
  const warning = overwrite > 0
    ? `\n\n${plural(overwrite, 'existing entry', 'existing entries')} with the same text will be overwritten.`
    : '';
  const confirmed = await confirmAction(BrowserWindow.fromWebContents(event.sender), {
    type: 'question',
    message: `Add this entry to ${plural(days.length, 'day', 'days')}?`,
    detail: `${shorten(template.text)}${warning}`,
    confirmLabel: 'Apply',
  });
  if (!confirmed) return null;

  return db.applyTemplateEntries(template.text, days, spent);
});

// Quick window: save an entry and tell the main window to refresh its list
ipcMain.handle('quick:save', (event, text, happenedAt, minutes) => {
  db.addEntry(checkText(text), checkDate(happenedAt), checkMinutes(minutes));
  quickDirty = false;
  mainWin?.webContents.send('entries:changed'); // main -> renderer
});

// The current page as PDF, with print styles from src/renderer/shared/theme/PrintStyles.tsx.
// The window background fills the page margins, so it is white while printing
async function printReport(win) {
  win.setBackgroundColor('#ffffff');
  try {
    return await win.webContents.printToPDF({ pageSize: 'A4', printBackground: true });
  } finally {
    win.setBackgroundColor('#1e1e1e');
  }
}

// Report: ask where to save, then write a PDF or a text file.
// Returns the file path, or null if the user pressed Cancel
ipcMain.handle('report:export', async (event, title, from, to) => {
  const reportTitle = checkText(title);
  const entries = db.listEntries(checkDate(from), checkDate(to));
  const fileName = reportTitle.replace(/[\\/:*?"<>|]/g, ''); // not allowed in Windows file names

  const win = BrowserWindow.fromWebContents(event.sender);
  const { canceled, filePath } = await dialog.showSaveDialog(win, {
    title: 'Export report',
    defaultPath: path.join(app.getPath('documents'), `${fileName}.pdf`),
    filters: [
      { name: 'PDF', extensions: ['pdf'] },
      { name: 'Text', extensions: ['txt'] },
    ],
  });
  if (canceled) return null;

  const isPdf = path.extname(filePath).toLowerCase() === '.pdf';
  const content = isPdf
    ? await printReport(win)
    : toText(reportTitle, entries);
  await fs.writeFile(filePath, content);
  return filePath;
});

// Google Calendar: the page sees names and switches, but never the links
ipcMain.handle('calendar:list', () => calendar.listCalendars());

ipcMain.handle('calendar:add', async (event, name, link) => {
  try {
    await calendar.addCalendar(checkText(name), checkText(link));
    return { ok: true };
  } catch (error) {
    return { error: error.message };
  }
});

ipcMain.handle('calendar:set-enabled', (event, id, enabled) =>
  calendar.setCalendarEnabled(checkText(id), Boolean(enabled))
);

ipcMain.handle('calendar:remove', (event, id) => calendar.removeCalendar(checkText(id)));

// Sync: adds meetings of the period, returns { found, added, failed } or { error }
ipcMain.handle('calendar:sync', async (event, from, to) => {
  try {
    const { meetings, failed } = await calendar.loadMeetings(checkDate(from), checkDate(to));
    return { found: meetings.length, added: db.addMeetings(meetings), failed };
  } catch (error) {
    return { error: error.message };
  }
});

// Updates: current status, for example { state: 'downloading', version: '1.6.0', percent: 40 }
ipcMain.handle('update:get-status', () => updater.getStatus());

// ---------- IPC events: a page tells, no answer (send / on) ----------

ipcMain.on('quick:dirty', (event, dirty) => { quickDirty = Boolean(dirty); });
ipcMain.on('quick:close', () => quickWin?.close());
// Updates: buttons in Settings
ipcMain.on('update:check', () => updater.checkForUpdates());
ipcMain.on('update:install', restartToUpdate);

// The address is fixed here, so a page cannot open any other link
ipcMain.on('help:open-calendar-settings', () => {
  shell.openExternal('https://calendar.google.com/calendar/r/settings');
});

// ---------- App lifecycle ----------

// Only one copy of the app: the first one gets the lock
if (!app.requestSingleInstanceLock()) {
  app.quit(); // another copy is already running
} else {
  // Runs in the first copy when the user starts the app again
  app.on('second-instance', showMainWindow);

  app.whenReady().then(() => {
    db.initDb();
    createTray();
    startReminders(openQuickWindow);
    updater.startUpdater((status) => mainWin?.webContents.send('update:status', status), restartToUpdate);
    showMainWindow();

    if (!globalShortcut.register(QUICK_SHORTCUT, openQuickWindow)) {
      dialog.showErrorBox('Shortcut is not available', `${QUICK_SHORTCUT} is used by another app.`);
    }
  });
}

// Keep running in the tray when all windows are closed.
// Without this empty handler Electron quits by default.
app.on('window-all-closed', () => {});

app.on('before-quit', () => { isQuitting = true; });

app.on('will-quit', () => globalShortcut.unregisterAll());