// Report as plain text: entries grouped by day. No Electron here, only formatting.

const toDate = (date) => date.toLocaleDateString('en-GB', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
});
const toTime = (date) => date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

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
    // Next lines of a multi-line entry are aligned under the first one
    lines.push(`${toTime(date)}  ${entry.text.replace(/\r?\n/g, '\n       ')}`);
  });

  return `${lines.join('\n')}\n`;
}

module.exports = { toText };