// A period of whole days: one day, a week, or any range. Used by lists, reports, sync, Apply and Delete all
import type { Dayjs } from 'dayjs';
import { countDays } from './days';
import { DATE_FORMAT } from './format';

export interface Period {
  /** 00:00 of the first day, local time */
  from: Dayjs;
  /** Number of days: 1 for a day, 7 for a week */
  days: number;
}

/** 00:00 of the day after the period: "to" is not included in the API */
const periodEnd = (period: Period) => period.from.add(period.days, 'day');

/** The period as the API expects it: [from, to] ISO strings in UTC */
export const toIsoRange = (period: Period): [string, string] =>
  [period.from.toISOString(), periodEnd(period).toISOString()];

// ---------- A period chosen by the user in a dialog (Apply template, Generate report) ----------

/** The longest period one dialog accepts: one year. main.js uses the same limit for Apply (MAX_DAYS in templates.js) */
export const MAX_PERIOD_DAYS = 366;

interface PeriodCheckOptions {
  /** Saturdays and Sundays do not count. A period of only weekends is then empty */
  skipWeekends?: boolean;
  /** The earliest day that may be chosen */
  earliest?: Dayjs;
}

/**
 * Checks the "from" and "to" dates of a dialog.
 * valid: the period can be used. problem: what to tell the user (empty while a date is still being typed)
 */
export function checkPeriod(from: Dayjs | null, to: Dayjs | null, { skipWeekends = false, earliest }: PeriodCheckOptions = {}) {
  // A date that is not complete yet is not an error to show, but the dialog cannot continue
  if (!from?.isValid() || !to?.isValid()) return { valid: false, problem: '' };

  if (earliest && from.isBefore(earliest, 'day')) {
    return { valid: false, problem: `The start date is before ${earliest.format(DATE_FORMAT)}.` };
  }
  const span = countDays(from, to); // weekends included
  if (span === 0) return { valid: false, problem: 'The end date is before the start date.' };
  if (span > MAX_PERIOD_DAYS) return { valid: false, problem: `The period is longer than ${MAX_PERIOD_DAYS} days.` };
  if (skipWeekends && countDays(from, to, true) === 0) {
    return { valid: false, problem: 'There are no days in this period: only weekends are selected.' };
  }
  return { valid: true, problem: '' };
}
