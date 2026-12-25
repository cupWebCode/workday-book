// Reminder: a system notification when nothing has been written for a while.
const { Notification, powerMonitor } = require('electron');
const db = require('./db');

// ---------- Settings ----------

const MINUTE = 60 * 1000;
const REMIND_AFTER = 120 * MINUTE; // time without new entries
const CHECK_EVERY = MINUTE;
const AWAY_AFTER = 5 * 60;         // seconds without mouse or keyboard
const WORK_START = 9;              // hours, Monday to Friday
const WORK_END = 18;

// ---------- State ----------

let lastReminder = 0;    // when the last notification was shown
let notification = null; // kept here, otherwise the click may stop working

// ---------- Logic ----------

// Times are numbers (milliseconds), so this function is easy to test
function isReminderDue(now, lastEntry, lastShown) {
  const date = new Date(now);
  const isWeekend = date.getDay() === 0 || date.getDay() === 6;
  if (isWeekend || date.getHours() < WORK_START || date.getHours() >= WORK_END) return false;

  // Count from the latest of: start of the work day, last entry, last reminder
  const workStart = new Date(now).setHours(WORK_START, 0, 0, 0);
  return now - Math.max(workStart, lastEntry, lastShown) >= REMIND_AFTER;
}

function showReminder(onClick) {
  lastReminder = Date.now();
  notification = new Notification({
    title: 'What have you been working on?',
    body: 'Click to add a quick entry.',
  });
  notification.on('click', onClick);
  notification.show();
}

function startReminders(onClick) {
  setInterval(() => {
    // Nobody at the computer: wait until the user is back
    if (powerMonitor.getSystemIdleTime() > AWAY_AFTER) return;
    if (isReminderDue(Date.now(), db.getLastEntryTime(), lastReminder)) showReminder(onClick);
  }, CHECK_EVERY);
}

module.exports = { isReminderDue, showReminder, startReminders };