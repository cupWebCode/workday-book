// A period of whole days: one day, a week. Used by lists, reports, sync and Delete all
import type { Dayjs } from 'dayjs';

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
