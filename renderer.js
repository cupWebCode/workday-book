// Handles the UI logic of the app.
// It runs in the renderer process and has access to the DOM, but not Node.js APIs.
// Instead, it uses the `window.api` object exposed by `preload.js` to communicate with the main process.

// ---------- Sidebar ----------
const buttons = document.querySelectorAll('.sidebar button');
const pages = document.querySelectorAll('main section');

buttons.forEach((button) => {
  button.addEventListener('click', () => {
    buttons.forEach((b) => b.classList.toggle('active', b === button));
    pages.forEach((p) => { p.hidden = p.id !== button.dataset.page; });
  });
});

// ---------- Settings ----------
const versionBtn = document.querySelector('#version-btn');
const versionText = document.querySelector('#version-text');

versionBtn.addEventListener('click', async () => {
  const version = await window.api.getVersion();
  versionText.textContent = `Version: ${version}`;
});

// ---------- Day view ----------
const dayInput = document.querySelector('#day');
const entryForm = document.querySelector('#entry-form');
const entryText = document.querySelector('#entry-text');
const entryList = document.querySelector('#entry-list');
const emptyDay = document.querySelector('#empty-day');

// 'sv-SE' formats dates as 2026-12-22 and time as 14:05, exactly what inputs need
const toDay = (date) => date.toLocaleDateString('sv-SE');
const toTime = (date) => date.toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' });

function createElement(tag, props) {
  return Object.assign(document.createElement(tag), props);
}

// Start of the selected day in local time, shifted by N days
function dayStart(shift = 0) {
  const date = new Date(`${dayInput.value}T00:00`);
  date.setDate(date.getDate() + shift);
  return date;
}

async function renderEntries() {
  const entries = await window.api.listEntries(dayStart().toISOString(), dayStart(1).toISOString());
  entryList.replaceChildren(...entries.map(createRow));
  emptyDay.hidden = entries.length > 0;
}

function createRow(entry) {
  const row = createElement('li', { className: 'entry' });
  const time = createElement('span', { className: 'entry-time', textContent: toTime(new Date(entry.happened_at)) });
  const text = createElement('span', { className: 'entry-text', textContent: entry.text });
  const editBtn = createElement('button', { className: 'secondary', textContent: 'Edit' });
  const deleteBtn = createElement('button', { className: 'secondary', textContent: 'Delete' });

  editBtn.addEventListener('click', () => row.replaceWith(createEditRow(entry)));
  deleteBtn.addEventListener('click', async () => {
    if (await window.api.deleteEntry(entry.id)) await renderEntries();
  });

  row.append(time, text, editBtn, deleteBtn);
  return row;
}

// Edit mode: turns a row into a form with time, text, Save and Cancel
function createEditRow(entry) {
  const oldTime = toTime(new Date(entry.happened_at));

  // Form elements
  const row = createElement('li', {});
  const form = createElement('form', { className: 'entry' });
  const time = createElement('input', { type: 'time', value: oldTime, required: true });
  const text = createElement('textarea', { className: 'entry-text', value: entry.text, required: true });
  const saveBtn = createElement('button', { className: 'primary', textContent: 'Save' });
  const cancelBtn = createElement('button', { type: 'button', className: 'secondary', textContent: 'Cancel' });

  // Save: update the entry in the database and redraw the list
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!text.value.trim()) return;
    const happenedAt = time.value === oldTime
      ? entry.happened_at
      : new Date(`${dayInput.value}T${time.value}`).toISOString();
    await window.api.updateEntry(entry.id, text.value, happenedAt);
    await renderEntries();
  });

  // Cancel: redraw the list without saving
  cancelBtn.addEventListener('click', renderEntries);

  form.append(time, text, saveBtn, cancelBtn);
  row.append(form);
  return row;
}

function openDay(date) {
  dayInput.value = toDay(date);
  renderEntries();
}

entryForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!entryText.value.trim()) return;

  // Selected day + current time
  const happenedAt = new Date();
  const day = dayStart();
  happenedAt.setFullYear(day.getFullYear(), day.getMonth(), day.getDate());

  await window.api.addEntry(entryText.value, happenedAt.toISOString());
  entryText.value = '';
  await renderEntries();
});

dayInput.addEventListener('change', () => {
  if (dayInput.value) renderEntries();
  else openDay(new Date());
});
document.querySelector('#prev-day').addEventListener('click', () => openDay(dayStart(-1)));
document.querySelector('#next-day').addEventListener('click', () => openDay(dayStart(1)));
document.querySelector('#today').addEventListener('click', () => openDay(new Date()));

openDay(new Date());

// The quick window saved an entry: refresh, unless a row is being edited
window.api.onEntriesChanged(() => {
  if (!entryList.querySelector('form')) renderEntries();
});