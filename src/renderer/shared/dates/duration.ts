// Time spent on entries. The same rules are in report.js (TXT export)

/** More than this per day is shown in red */
export const WORKDAY_MINUTES = 8 * 60;
/** More than this per week is shown in red */
export const WORKWEEK_MINUTES = 5 * WORKDAY_MINUTES;
/** The largest value main accepts (checkMinutes) */
export const MAX_MINUTES = 1440;

/** 30 -> "30 min", 60 -> "1 h", 90 -> "1 h 30 min" */
export function toDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

/** Total time of all entries, an entry without time counts as 0 */
export const sumMinutes = (entries: { minutes: number | null }[]) =>
  entries.reduce((sum, entry) => sum + (entry.minutes ?? 0), 0);

/** Text of a minutes field to the API value: empty field means no time */
export const parseMinutes = (value: string) => (value.trim() === '' ? null : Number(value));
