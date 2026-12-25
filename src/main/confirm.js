// Confirmation dialog: a small modal window with our own design (React page confirm.html).
// It replaces the native dialog.showMessageBox, but it is still opened and judged by THIS process:
// - the text comes from main, never from the page that asked
// - the answer is accepted only from the dialog window itself (checked by webContents id),
//   so a page cannot confirm a deletion on its own
const { BrowserWindow, ipcMain } = require('electron');

// ---------- Settings ----------

const WIDTH = 440;
const HEIGHT = 240;

// ---------- Factory ----------

// pageFile: the built confirm.html. webPreferences: the same secure settings as the other windows.
// Returns confirmAction(parent, options): Promise<boolean>, true only after the confirming button
function createConfirm({ pageFile, webPreferences }) {
  const finishers = new Map();     // dialog webContents id -> finish(confirmed) of that dialog
  const busyParents = new Set();   // windows that already show a dialog

  // The answer of the page. Only a window that main opened as a dialog can answer
  ipcMain.on('confirm:answer', (event, confirmed) => {
    finishers.get(event.sender.id)?.(confirmed === true);
  });

  // options: message, detail, confirmLabel, cancelLabel (default Cancel),
  // type: 'warning' (red confirm button, for deletions) or 'question'
  return function confirmAction(parent, {
    message, detail = '', confirmLabel, cancelLabel = 'Cancel', type = 'warning',
  }) {
    // One dialog per window: a second click on Delete while it is opening does nothing
    if (!parent || parent.isDestroyed() || busyParents.has(parent.id)) return Promise.resolve(false);

    const parentId = parent.id;
    busyParents.add(parentId);

    return new Promise((resolve) => {
      // In the middle of the parent window
      const bounds = parent.getBounds();
      // Not "modal: true": on Windows, closing a visible modal window makes the parent flicker.
      // The parent is blocked by hand below, so the order of the steps is under our control
      const win = new BrowserWindow({
        parent, // the dialog always stays above its parent
        width: WIDTH,
        height: HEIGHT,
        x: Math.round(bounds.x + (bounds.width - WIDTH) / 2),
        y: Math.round(bounds.y + (bounds.height - HEIGHT) / 2),
        useContentSize: true,
        frame: false,
        resizable: false,
        minimizable: false,
        maximizable: false,
        skipTaskbar: true,
        show: false,
        backgroundColor: '#252526',
        webPreferences,
      });
      win.removeMenu();

      const id = win.webContents.id;
      let confirmed = false; // closing the window in any other way means "no"
      let finished = false;

      // The one way out. The order matters (no flicker of the parent window):
      // 1. hide the dialog, 2. unblock and focus the parent, 3. only then close the dialog
      function finish(answer) {
        if (finished) return;
        finished = true;
        confirmed = answer;
        win.hide();
        if (!parent.isDestroyed()) {
          parent.setEnabled(true);
          parent.focus();
        }
        win.close();
      }
      finishers.set(id, finish);

      // Alt+F4 or any other attempt to close the dialog is a "no" that goes the same way
      win.on('close', (event) => {
        if (finished) return;
        event.preventDefault();
        finish(false);
      });
      win.on('closed', () => {
        finishers.delete(id);
        busyParents.delete(parentId);
        resolve(confirmed);
      });

      // The text is passed in the address of the page: it is there from the first frame, no flash
      win.once('ready-to-show', () => {
        if (finished) return;
        parent.setEnabled(false); // the parent cannot be used until the answer
        win.show();
      });
      win.loadFile(pageFile, { query: { message, detail, confirmLabel, cancelLabel, type } });
    });
  };
}

module.exports = { createConfirm };
