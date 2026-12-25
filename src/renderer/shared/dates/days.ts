// Days and weeks in local time. A week starts on Monday
import dayjs, { type Dayjs } from 'dayjs';

/** 00:00 of the day in local time */
export const startOfDay = (date: Dayjs | Date | string = dayjs()) => dayjs(date).startOf('day');

/** Monday 00:00 of the week that contains the date */
export function startOfWeek(date: Dayjs | Date | string = dayjs()) {
  const day = startOfDay(date);
  return day.subtract((day.day() + 6) % 7, 'day'); // day(): 0 is Sunday
}

/** The same calendar day, for comparing dates: "2026-12-25" */
export const toDayKey = (date: Dayjs | string) => dayjs(date).format('YYYY-MM-DD');

/** Same day? Works for ISO strings and Dayjs values */
export const isSameDay = (a: Dayjs | string, b: Dayjs | string) => toDayKey(a) === toDayKey(b);

/** Date of `day` with the hours and minutes of `time`, seconds set to 0 */
export const combineDayAndTime = (day: Dayjs, time: Dayjs) =>
  day.hour(time.hour()).minute(time.minute()).second(0).millisecond(0);

/**
 * Number of days from first to last, both included. 0 if last is before first.
 * skipWeekends: Saturday and Sunday are not counted
 */
export function countDays(first: Dayjs, last: Dayjs, skipWeekends = false) {
  const span = startOfDay(last).diff(startOfDay(first), 'day') + 1;
  if (span <= 0) return 0;
  if (!skipWeekends || span > 400) return span; // a very long period is rejected anyway, no need to count it

  let count = 0;
  for (let day = startOfDay(first), i = 0; i < span; day = day.add(1, 'day'), i += 1) {
    if (day.day() !== 0 && day.day() !== 6) count += 1; // day(): 0 is Sunday
  }
  return count;
}
