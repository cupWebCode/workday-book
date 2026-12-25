// Renderer: UI logic of the main window.
// Handles user events and talks to main only through window.api (preload.js).

// ---------- Helpers ----------

const $ = (selector) => document.querySelector(selector);

function createElement(tag, props, ...children) {
  const element = Object.assign(document.createElement(tag), props);
  element.append(...children);
  return element;
}

// 'sv-SE' formats dates as 2026-12-22 and time as 14:05, exactly what inputs need
const toDay = (date) => date.toLocaleDateString('sv-SE');
const toTime = (date) => date.toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' });

// Human-readable dates: "22 December 2026" and "Tuesday, 22 December 2026"
const toDateText = (date) => date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const toLongDate = (date) => `${date.toLocaleDateString('en-GB', { weekday: 'long' })}, ${toDateText(date)}`;

// Time spent: 30 -> "30 min", 60 -> "1 h", 90 -> "1 h 30 min"
function toDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

// Total time of all entries, an entry without time counts as 0
const sumMinutes = (entries) => entries.reduce((sum, entry) => sum + (entry.minutes ?? 0), 0);

// Minutes from an input field, null if it is empty
const readMinutes = (input) => (input.value === '' ? null : Number(input.value));

function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

// Monday 00:00 of the week that contains the date
function startOfWeek(date) {
  const day = new Date(`${toDay(date)}T00:00`);
  return addDays(day, -((day.getDay() + 6) % 7)); // getDay(): 0 is Sunday
}

// Entries from the database, "to" is not included
const loadEntries = (from, to) => window.api.listEntries(from.toISOString(), to.toISOString());

// ---------- Navigation ----------

const menuButtons = document.querySelectorAll('.sidebar button');
const pages = document.querySelectorAll('main section');

function showPage(pageId) {
  pages.forEach((page) => { page.hidden = page.id !== pageId; });

  // The report has no menu button, so the previous one stays highlighted
  if (pageId !== 'report-view') {
    menuButtons.forEach((button) => button.classList.toggle('active', button.dataset.page === pageId));
  }
  if (pageId === 'week-view') renderWeek();
  if (pageId === 'dashboard-view') renderDashboard();
}

menuButtons.forEach((button) => {
  button.addEventListener('click', () => showPage(button.dataset.page));
});

// ---------- Day view: list of entries ----------

const dayInput = $('#day');
const entryText = $('#entry-text');
const entryList = $('#entry-list');

const WORKDAY_MINUTES = 8 * 60; // more than this is shown in red
// Start of the selected day in local time
const selectedDay = () => new Date(`${dayInput.value}T00:00`);

async function renderEntries() {
  const entries = await loadEntries(selectedDay(), addDays(selectedDay(), 1));
  entryList.replaceChildren(...entries.map(createRow));
  $('#empty-day').hidden = entries.length > 0;
  const total = sumMinutes(entries);
  $('#day-total').textContent = total > 0 ? `– ${toDuration(total)}` : '';
  $('#day-total').classList.toggle('overtime', total > WORKDAY_MINUTES);
  $('#day-delete-all').disabled = entries.length === 0; // nothing to delete
}

function openDay(date) {
  dayInput.value = toDay(date);
  $('#day-sync-status').textContent = ''; // the message was about another day
  renderEntries();
}

// One entry: time, text, Edit and Delete
function createRow(entry) {
  const time = createElement('span', { className: 'entry-time', textContent: toTime(new Date(entry.happened_at)) });
  const text = createElement('span', { className: 'entry-text', textContent: entry.text });
  const spent = createElement('span', { className: 'muted', textContent: entry.minutes ? toDuration(entry.minutes) : '' });
  const editBtn = createElement('button', { className: 'secondary', textContent: 'Edit' });
  const deleteBtn = createElement('button', { className: 'secondary', textContent: 'Delete' });
  const row = createElement('li', { className: 'entry' }, time, text, spent, editBtn, deleteBtn);

  editBtn.addEventListener('click', () => row.replaceWith(createEditRow(entry)));
  deleteBtn.addEventListener('click', async () => {
    if (await window.api.deleteEntry(entry.id)) await renderEntries();
  });
  return row;
}

// Edit mode: the same entry as a form with Save and Cancel
function createEditRow(entry) {
  const oldTime = toTime(new Date(entry.happened_at));

  const time = createElement('input', { type: 'time', value: oldTime, required: true });
  const text = createElement('textarea', { className: 'entry-text', value: entry.text, required: true });
  const minutes = createElement('input', {
    type: 'number', className: 'entry-minutes', value: entry.minutes ?? '',
    min: 0, max: 1440, placeholder: 'min', title: 'Time spent, in minutes',
  });
  const saveBtn = createElement('button', { className: 'primary', textContent: 'Save' });
  const cancelBtn = createElement('button', { type: 'button', className: 'secondary', textContent: 'Cancel' });
  const form = createElement('form', { className: 'entry' }, time, text, minutes, saveBtn, cancelBtn);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!text.value.trim()) return;
    const happenedAt = time.value === oldTime
      ? entry.happened_at
      : new Date(`${toDay(new Date(entry.happened_at))}T${time.value}`).toISOString();
    await window.api.updateEntry(entry.id, text.value, happenedAt, readMinutes(minutes));
    await renderEntries();
  });
  cancelBtn.addEventListener('click', renderEntries);

  return createElement('li', {}, form);
}

// Add a new entry: selected day + current time
$('#entry-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!entryText.value.trim()) return;

  const happenedAt = new Date();
  const day = selectedDay();
  happenedAt.setFullYear(day.getFullYear(), day.getMonth(), day.getDate());

  await window.api.addEntry(entryText.value, happenedAt.toISOString(), readMinutes($('#entry-minutes')));
  $('#entry-form').reset(); // clears the text and the minutes
  await renderEntries();
});

// Day toolbar
dayInput.addEventListener('change', () => openDay(dayInput.value ? selectedDay() : new Date()));
$('#prev-day').addEventListener('click', () => openDay(addDays(selectedDay(), -1)));
$('#next-day').addEventListener('click', () => openDay(addDays(selectedDay(), 1)));
$('#today').addEventListener('click', () => openDay(new Date()));
$('#day-report').addEventListener('click', () => openReport(selectedDay(), 1, 'day-view'));

// ---------- Week view: cards of days ----------

const PREVIEW_COUNT = 3; // how many entries a card shows
const WORKWEEK_MINUTES = 5 * WORKDAY_MINUTES; // 40 hours, more than this is shown in red

let weekStart = startOfWeek(new Date());

async function renderWeek() {
  const entries = await loadEntries(weekStart, addDays(weekStart, 7));
  const days = [0, 1, 2, 3, 4, 5, 6].map((shift) => addDays(weekStart, shift));

  $('#week-title').textContent = `Week of ${toDateText(weekStart)}`;
  // Total time of the week, next to the title
  const total = sumMinutes(entries);
  $('#week-total').textContent = total > 0 ? `– ${toDuration(total)}` : '';
  $('#week-total').classList.toggle('overtime', total > WORKWEEK_MINUTES);
  $('#week-delete-all').disabled = entries.length === 0; // nothing to delete
  $('#week-cards').replaceChildren(...days.map((day) =>
    createDayCard(day, entries.filter((entry) => toDay(new Date(entry.happened_at)) === toDay(day)))
  ));
}

// One day: name, number of entries and the first few of them
function createDayCard(day, entries) {
  const isToday = toDay(day) === toDay(new Date());
  const title = day.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' });
  const hidden = entries.length - PREVIEW_COUNT;

  const card = createElement('button', { className: isToday ? 'card today' : 'card' },
    createElement('strong', { textContent: title }),
    createElement('span', { className: 'muted', textContent: entries.length === 1 ? '1 entry' : `${entries.length} entries` }),
    ...entries.slice(0, PREVIEW_COUNT).map((entry) =>
      createElement('span', { className: 'card-entry', textContent: entry.text })
    ),
  );
  if (hidden > 0) card.append(createElement('span', { className: 'muted', textContent: `+${hidden} more` }));
  // Time spent on all entries of the day, in the bottom right corner
  const total = sumMinutes(entries);
  if (total > 0) card.append(createElement('span', {
    className: total > WORKDAY_MINUTES ? 'card-total overtime' : 'card-total',
    textContent: toDuration(total),
  }));

  card.addEventListener('click', () => {
    openDay(day);
    showPage('day-view');
  });
  return card;
}

function openWeek(date) {
  weekStart = startOfWeek(date);
  renderWeek();
}

// Week toolbar
$('#prev-week').addEventListener('click', () => openWeek(addDays(weekStart, -7)));
$('#next-week').addEventListener('click', () => openWeek(addDays(weekStart, 7)));
$('#this-week').addEventListener('click', () => openWeek(new Date()));
$('#week-report').addEventListener('click', () => openReport(weekStart, 7, 'week-view'));

// ---------- Delete all: entries of a day or a week ----------

async function deleteAll(from, daysCount) {
  // main asks for a confirmation and returns false after Cancel
  const deleted = await window.api.deleteAllEntries(from.toISOString(), addDays(from, daysCount).toISOString());
  if (!deleted) return;

  await renderEntries();
  if (!$('#week-view').hidden) await renderWeek();
}

$('#day-delete-all').addEventListener('click', () => deleteAll(selectedDay(), 1));
$('#week-delete-all').addEventListener('click', () => deleteAll(weekStart, 7));

// ---------- Report: table for a day or a week ----------

let reportBackPage = 'day-view'; // where the Back button leads

async function openReport(from, daysCount, backPage) {
  const entries = await loadEntries(from, addDays(from, daysCount));
  const isWeek = daysCount > 1;
  const rows = [];
  let currentDay = '';

  entries.forEach((entry) => {
    const date = new Date(entry.happened_at);

    // Week report: a header row before the first entry of each day
    if (isWeek && toDay(date) !== currentDay) {
      currentDay = toDay(date);
      rows.push(createElement('tr', { className: 'report-day' },
        createElement('th', { colSpan: 3, textContent: toLongDate(date) })
      ));
    }
    rows.push(createElement('tr', {},
      createElement('td', { textContent: toTime(date) }),
      createElement('td', { textContent: entry.text }),
      createElement('td', { className: 'report-spent', textContent: entry.minutes ? toDuration(entry.minutes) : '' })
    ));
  });

  // The last row: total time, only if at least one entry has it
  const total = sumMinutes(entries);
  if (total > 0) {
    rows.push(createElement('tr', { className: 'report-total' },
      createElement('th', { colSpan: 2, textContent: 'Total time' }),
      createElement('th', { className: 'report-spent', textContent: toDuration(total) })
    ));
  }

  $('#report-title').textContent = isWeek
    ? `Weekly report: ${toDateText(from)} to ${toDateText(addDays(from, daysCount - 1))}`
    : `Daily report: ${toLongDate(from)}`;
  $('#report-rows').replaceChildren(...rows);
  $('#report-table').hidden = entries.length === 0;
  $('#empty-report').hidden = entries.length > 0;

  reportBackPage = backPage;
  // Remember the period for Export
  reportPeriod = { title: $('#report-title').textContent, from, to: addDays(from, daysCount) };
  $('#report-export').disabled = entries.length === 0;
  $('#export-status').textContent = '';
  showPage('report-view');
}

$('#report-back').addEventListener('click', () => showPage(reportBackPage));

// ---------- Report: export to a file ----------

let reportPeriod = null; // title and dates of the open report

$('#report-export').addEventListener('click', async () => {
  const { title, from, to } = reportPeriod;
  try {
    const filePath = await window.api.exportReport(title, from.toISOString(), to.toISOString());
    if (filePath) $('#export-status').textContent = `Saved: ${filePath}`;
  } catch {
    $('#export-status').textContent = 'Could not save the file. It may be open in another app.';
  }
});

// ---------- Dashboard: summary of today, this week and last week ----------

const LATEST_COUNT = 3; // how many latest entries a summary card shows

async function renderDashboard() {
  const today = new Date(`${toDay(new Date())}T00:00`);
  const thisWeek = startOfWeek(today);

  const cards = await Promise.all([
    createSummaryCard('Today', today, 1),
    createSummaryCard('This week', thisWeek, 7),
    createSummaryCard('Last week', addDays(thisWeek, -7), 7),
  ]);
  $('#dashboard-cards').replaceChildren(...cards);
}

// One period: number of entries, the latest ones, Open and Report buttons
async function createSummaryCard(title, from, daysCount) {
  const entries = await loadEntries(from, addDays(from, daysCount));
  const latest = entries.slice(-LATEST_COUNT).reverse(); // newest first

  const openBtn = createElement('button', { className: 'secondary', textContent: 'Open' });
  const reportBtn = createElement('button', { className: 'primary', textContent: 'Report' });

  // Open: Day view for one day, Week view for seven days
  openBtn.addEventListener('click', () => {
    if (daysCount === 1) {
      openDay(from);
      showPage('day-view');
    } else {
      weekStart = from;
      showPage('week-view');
    }
  });
  reportBtn.addEventListener('click', () => openReport(from, daysCount, 'dashboard-view'));

  return createElement('div', { className: 'summary' },
    createElement('strong', { textContent: title }),
    createElement('span', { className: 'summary-count', textContent: entries.length }),
    createElement('span', { className: 'muted', textContent: entries.length === 1 ? 'entry' : 'entries' }),
    ...latest.map((entry) => createElement('span', { className: 'card-entry', textContent: entry.text })),
    createElement('div', { className: 'summary-buttons' }, openBtn, reportBtn),
  );
}

// ---------- Settings ----------

$('#version-btn').addEventListener('click', async () => {
  $('#version-text').textContent = `Version: ${await window.api.getVersion()}`;
});

// ---------- Google Calendar: sync for a day or a week ----------

// view is 'day' or 'week': the beginning of the ids of the button and its status
async function syncCalendar(view, from, daysCount) {
  const button = $(`#${view}-sync`);
  const status = $(`#${view}-sync-status`);
  const period = daysCount > 1 ? `the week of ${toDateText(from)}` : toDateText(from);

  button.disabled = true;
  status.textContent = 'Loading meetings...';
  const { found, added, failed, error } = await window.api.syncCalendar(
    from.toISOString(), addDays(from, daysCount).toISOString()
  );
  button.disabled = false;

  if (error) status.textContent = error;
  else if (found === 0) status.textContent = `No meetings for ${period}.`;
  else status.textContent = `Meetings for ${period}: ${found}, new: ${added}.`;
  if (failed?.length) status.textContent += ` Could not load: ${failed.join(', ')}.`;

  if (!entryList.querySelector('form')) renderEntries(); // skip while a row is being edited
  if (!$('#week-view').hidden) renderWeek();
}

$('#day-sync').addEventListener('click', () => syncCalendar('day', selectedDay(), 1));
$('#week-sync').addEventListener('click', () => syncCalendar('week', weekStart, 7));

// ---------- Google Calendar: list in Settings ----------

async function renderCalendars() {
  const calendars = await window.api.listCalendars();
  $('#calendar-list').replaceChildren(...calendars.map(createCalendarRow));
}

// One calendar: switch, name and Remove
function createCalendarRow(calendar) {
  const checkbox = createElement('input', { type: 'checkbox', checked: calendar.enabled });
  const label = createElement('label', {}, checkbox, calendar.name);
  const removeBtn = createElement('button', { className: 'secondary', textContent: 'Remove' });

  checkbox.addEventListener('change', () => window.api.setCalendarEnabled(calendar.id, checkbox.checked));
  removeBtn.addEventListener('click', async () => {
    await window.api.removeCalendar(calendar.id);
    await renderCalendars();
  });
  return createElement('li', { className: 'entry' }, label, removeBtn);
}

// Add a new calendar
$('#calendar-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const name = $('#calendar-name').value.trim();
  const link = $('#calendar-link').value.trim();
  if (!name || !link) return;

  const { error } = await window.api.addCalendar(name, link);
  $('#calendar-status').textContent = error ?? '';
  if (error) return;
  $('#calendar-form').reset();
  await renderCalendars();
});

renderCalendars();

// ---------- Help ----------

// From Settings: open Help on the calendar topic
$('#calendar-help').addEventListener('click', () => {
  $('#help-calendar').open = true;
  showPage('help-view');
});

$('#open-calendar-settings').addEventListener('click', () => window.api.openCalendarSettings());

// ---------- Settings: updates ----------

// Text for each state from updater.js
const updateTexts = {
  idle: () => '',
  dev: () => 'Updates work only in the installed app.',
  checking: () => 'Checking for updates...',
  latest: () => 'You have the latest version.',
  downloading: ({ version, percent }) => `Downloading version ${version}: ${percent}%`,
  ready: ({ version }) => `Version ${version} is ready. It will be installed after a restart.`,
  error: () => 'Could not check for updates. Try again later.',
};

function renderUpdateStatus(status) {
  $('#update-status').textContent = updateTexts[status.state](status);
  $('#update-check').disabled = ['dev', 'checking', 'downloading'].includes(status.state);
  $('#update-check').hidden = status.state === 'ready';
  $('#update-install').hidden = status.state !== 'ready';
}

$('#update-check').addEventListener('click', () => window.api.checkForUpdates());
$('#update-install').addEventListener('click', () => window.api.installUpdate());
window.api.getUpdateStatus().then(renderUpdateStatus);

// ---------- Subscriptions: events from main ----------

// The quick window saved an entry: refresh the lists
window.api.onEntriesChanged(() => {
  if (!entryList.querySelector('form')) renderEntries(); // skip while a row is being edited
  if (!$('#week-view').hidden) renderWeek();
  if (!$('#dashboard-view').hidden) renderDashboard();
});

// Update status changed
window.api.onUpdateStatus(renderUpdateStatus);

// ---------- Start ----------

openDay(new Date());
showPage('dashboard-view'); // the main page