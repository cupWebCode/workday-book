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
