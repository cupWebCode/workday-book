// Google Calendar: downloads calendars by their secret iCal links and returns meetings for a period.
// Read only. Runs in main, so the pages never see the links.
const { app, net, safeStorage } = require('electron');
const { randomUUID } = require('crypto');
const fs = require('fs/promises');
const path = require('path');
const ical = require('node-ical');

const TIMEOUT = 30 * 1000; // stop waiting after 30 seconds

// ---------- List of calendars: links work like passwords, so the file is encrypted ----------

// One calendar: { id, name, link, enabled }
let calendars = null;            // the list in memory, null until it is loaded
let lastSave = Promise.resolve(); // saves go one after another

const listFile = () => path.join(app.getPath('userData'), 'calendars.key');
const oldLinkFile = () => path.join(app.getPath('userData'), 'calendar.key'); // version 1.3.0, one link

// Returns null if the file does not exist or cannot be decrypted
async function readEncrypted(file) {
  try {
    const { result } = await safeStorage.decryptStringAsync(await fs.readFile(file));
    return result;
  } catch {
    return null;
  }
}

async function loadCalendars() {
  if (calendars) return calendars;

  const saved = await readEncrypted(listFile());
  const oldLink = saved ? null : await readEncrypted(oldLinkFile());

  if (calendars) return calendars; // another call has loaded the list while we were reading
  if (saved) calendars = JSON.parse(saved);
  else if (oldLink) calendars = [{ id: randomUUID(), name: 'My calendar', link: oldLink, enabled: true }];
  else calendars = [];
  return calendars;
}

function saveCalendars() {
  lastSave = lastSave.catch(() => {}).then(async () => {
    if (!await safeStorage.isAsyncEncryptionAvailable()) throw new Error('Encryption is not available.');
    await fs.writeFile(listFile(), await safeStorage.encryptStringAsync(JSON.stringify(calendars)));
  });
  return lastSave;
}

// For the page: everything except the links
async function listCalendars() {
  return (await loadCalendars()).map(({ id, name, enabled }) => ({ id, name, enabled }));
}

async function addCalendar(name, link) {
  // Only Google Calendar iCal links are accepted
  if (!/^https:\/\/calendar\.google\.com\/calendar\/ical\/.+\.ics$/.test(link)) {
    throw new Error('This is not a Google Calendar iCal link.');
  }
  const list = await loadCalendars();
  if (list.some((item) => item.link === link)) throw new Error('This calendar is already in the list.');
  list.push({ id: randomUUID(), name, link, enabled: true });
  await saveCalendars();
}

async function setCalendarEnabled(id, enabled) {
  const item = (await loadCalendars()).find((calendar) => calendar.id === id);
  if (!item) return;
  item.enabled = enabled;
  await saveCalendars();
}

async function removeCalendar(id) {
  calendars = (await loadCalendars()).filter((item) => item.id !== id);
  await saveCalendars();
}

// ---------- Reading events ----------

// Text values can come as a string or as { val, params }
const toPlainText = (value) => (value?.val ?? value ?? '').toString().trim();

// Meetings that start inside the period. "to" is not included
function findMeetings(icsText, from, to) {
  const start = new Date(from);
  const end = new Date(to);
  const events = Object.values(ical.sync.parseICS(icsText)).filter((item) => item?.type === 'VEVENT');

  return events
    // Repeating events become separate meetings, one for each date
    .flatMap((event) => ical.expandRecurringEvent(event, { from: start, to: end })
      .map((item) => ({ ...item, series: event })))
    .filter((item) => item.start >= start && item.start < end)
    .filter((item) => !item.isFullDay) // holidays, birthdays, vacations
    .filter((item) => item.event.status !== 'CANCELLED')
    .map((item) => ({
      // The id is the same on every sync, so a meeting is never added twice
      sourceId: item.series.rrule
        ? `${item.series.uid}/${(item.event.recurrenceid ?? item.start).toISOString()}`
        : item.series.uid,
      text: toPlainText(item.summary) || 'Meeting',
      happenedAt: item.start.toISOString(),
    }));
}

// ---------- Download ----------

// One calendar: download and read
async function loadCalendarMeetings(link, from, to) {
  const response = await net.fetch(link, { cache: 'no-store', signal: AbortSignal.timeout(TIMEOUT) });
  if (!response.ok) throw new Error(`Google Calendar error ${response.status}`);
  return findMeetings(await response.text(), from, to);
}

// All enabled calendars at once. If one fails, the others still work:
// returns { meetings, failed }, where failed is the names of calendars that were not loaded
async function loadMeetings(from, to) {
  const list = await loadCalendars();
  if (list.length === 0) throw new Error('Add a calendar in Settings first.');

  const enabled = list.filter((item) => item.enabled);
  if (enabled.length === 0) throw new Error('All calendars are turned off in Settings.');

  const results = await Promise.allSettled(enabled.map((item) => loadCalendarMeetings(item.link, from, to)));
  const meetings = results.flatMap((result) => result.value ?? []);

  return {
    // The same meeting can be in two calendars: keep one
    meetings: [...new Map(meetings.map((meeting) => [meeting.sourceId, meeting])).values()],
    failed: enabled.filter((item, index) => results[index].status === 'rejected').map((item) => item.name),
  };
}

module.exports = { listCalendars, addCalendar, setCalendarEnabled, removeCalendar, loadMeetings, findMeetings };