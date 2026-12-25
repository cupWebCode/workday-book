// Templates: the list of days for "Apply". No Electron here, only dates, so it is easy to test.
// Days are counted in local time, like everywhere in the app.

const MAX_DAYS = 366; // the longest period one Apply may cover

// ---------- Time ----------

// "09:30" -> { hours: 9, minutes: 30 }. Throws if the value is not a 24-hour time
function parseTime(time) {
  const match = typeof time === 'string' && /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
  if (!match) throw new Error('Invalid time');
  return { hours: Number(match[1]), minutes: Number(match[2]) };
}

// ---------- Days ----------

// Every day from the first to the last one (both included), at the given time.
// fromDay and toDay are ISO strings, only the local day of each is used.
// Returns [{ happenedAt, from, to }]: the moment of the entry and the start and the end of that day
// (the end is not included), all as ISO strings in UTC, ready for the database
function buildApplyDays(fromDay, toDay, time, skipWeekends) {
  const { hours, minutes } = parseTime(time);
  const first = new Date(fromDay);
  const last = new Date(toDay);
  // new Date(y, m, d) is local midnight. Adding days to the date number is safe at the clock change
  const midnight = (date, shift = 0) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + shift);

  const days = [];
  for (let day = midnight(first), count = 0; day <= midnight(last); day = midnight(day, 1)) {
    if (++count > MAX_DAYS) throw new Error(`The period is longer than ${MAX_DAYS} days`);
    if (skipWeekends && (day.getDay() === 0 || day.getDay() === 6)) continue;

    days.push({
      happenedAt: new Date(day.getFullYear(), day.getMonth(), day.getDate(), hours, minutes).toISOString(),
      from: day.toISOString(),
      to: midnight(day, 1).toISOString(),
    });
  }
  return days;
}

module.exports = { MAX_DAYS, buildApplyDays };
