// Quick entry window: a separate renderer process with its own page
const form = document.querySelector('#quick-form');
const text = document.querySelector('#text');
const day = document.querySelector('#day');
const time = document.querySelector('#time');
const minutes = document.querySelector('#minutes');

// Default is the moment the window was opened
const now = new Date();
day.value = now.toLocaleDateString('sv-SE');
time.value = now.toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' });

// Tell main about unsaved text, so it can ask before closing
text.addEventListener('input', () => window.api.setQuickDirty(text.value.trim() !== ''));

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!text.value.trim()) return;
  const happenedAt = new Date(`${day.value}T${time.value}`).toISOString();
  const spent = minutes.value === '' ? null : Number(minutes.value); // empty field: no time
  await window.api.saveQuickEntry(text.value, happenedAt, spent);
  window.api.closeQuickWindow();
});

document.querySelector('#cancel').addEventListener('click', () => window.api.closeQuickWindow());

// Enter saves, Shift+Enter adds a new line, Esc closes
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') window.api.closeQuickWindow();
  if (event.key === 'Enter' && !event.shiftKey && event.target === text) {
    event.preventDefault();
    form.requestSubmit();
  }
});