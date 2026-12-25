// Updates: finds new versions in GitHub Releases, downloads them in the background
// and installs them when the app quits. Works only in the installed app.
const { app, Notification } = require('electron');
const { autoUpdater } = require('electron-updater');

// ---------- Settings ----------

const FIRST_CHECK = 10 * 1000;            // 10 seconds after the start
const CHECK_EVERY = 4 * 60 * 60 * 1000;   // then every 4 hours

// ---------- State ----------

// state: idle, checking, latest, downloading, ready, error, dev
let status = { state: app.isPackaged ? 'idle' : 'dev' };
let notifyPage = () => {};
let notification = null; // kept here, otherwise the click may stop working

function setStatus(next) {
  status = next;
  notifyPage(status);
}

const getStatus = () => status;

// ---------- Check and install ----------

async function checkForUpdates() {
  // Nothing to do: not installed, already busy, or an update is waiting for restart
  if (['dev', 'checking', 'downloading', 'ready'].includes(status.state)) return;

  setStatus({ state: 'checking' });
  try {
    const result = await autoUpdater.checkForUpdates();
    await result?.downloadPromise; // a new version starts downloading by itself
  } catch (error) {
    console.error('Update failed:', error.message);
    setStatus({ state: 'error' });
  }
}

// Close the app, install silently and start the new version
function installUpdate() {
  if (status.state === 'ready') autoUpdater.quitAndInstall(true, true);
}

// ---------- Start ----------

// onStatus: called on every change. onRestart: called when the user clicks the notification
function startUpdater(onStatus, onRestart) {
  notifyPage = onStatus;
  if (status.state === 'dev') return;

  autoUpdater.on('update-not-available', () => setStatus({ state: 'latest' }));
  autoUpdater.on('update-available', ({ version }) => setStatus({ state: 'downloading', version, percent: 0 }));
  autoUpdater.on('download-progress', ({ percent }) => setStatus({ ...status, percent: Math.round(percent) }));
  autoUpdater.on('update-downloaded', ({ version }) => {
    setStatus({ state: 'ready', version });
    notification = new Notification({
      title: `Version ${version} is ready`,
      body: 'Click to restart and update. Or it will be installed when you quit.',
    });
    notification.on('click', onRestart);
    notification.show();
  });
  autoUpdater.on('error', () => {}); // handled in checkForUpdates

  setTimeout(checkForUpdates, FIRST_CHECK);
  setInterval(checkForUpdates, CHECK_EVERY);
}

module.exports = { startUpdater, checkForUpdates, installUpdate, getStatus };