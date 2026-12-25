// Report as plain text: entries grouped by day. No Electron here, only formatting.

const toDate = (date) => date.toLocaleDateString('en-GB', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
});
const toTime = (date) => date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

// Time spent: 30 -> "30 min", 60 -> "1 h", 90 -> "1 h 30 min".
// The same function is in src/renderer/shared/dates/duration.ts: a page cannot use require
function toDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

function toText(title, entries) {
  const lines = [title];
  let currentDay = '';

  entries.forEach((entry) => {
    const date = new Date(entry.happened_at);

    // A header before the first entry of each day
    if (toDate(date) !== currentDay) {
      currentDay = toDate(date);
      lines.push('', currentDay);
    }
    const spent = entry.minutes ? ` (${toDuration(entry.minutes)})` : '';
    lines.push(`${toTime(date)}  ${entry.text.replace(/\r?\n/g, '\n       ')}${spent}`);
  });

  // The last line: total time, only if at least one entry has it
  const total = entries.reduce((sum, entry) => sum + (entry.minutes ?? 0), 0);
  if (total > 0) lines.push('', `Total time: ${toDuration(total)}`);

  return `${lines.join('\n')}\n`;
}

module.exports = { toText };