// Report title. It is also the default file name of the export
import { toDateText, toLongDate } from '../../shared/dates/format';
import type { Period } from '../../shared/dates/period';

/**
 * One day:           "Daily report: Friday, 25 December 2026"
 * A week (Mon-Sun):  "Weekly report: 21 December 2026 to 27 December 2026"
 * Any other period:  "Report: 1 December 2026 to 15 December 2026"
 */
export function reportTitle(period: Period) {
  if (period.days === 1) return `Daily report: ${toLongDate(period.from)}`;
  const range = `${toDateText(period.from)} to ${toDateText(period.from.add(period.days - 1, 'day'))}`;
  // day() is 1 for Monday
  const isWeek = period.days === 7 && period.from.day() === 1;
  return `${isWeek ? 'Weekly report' : 'Report'}: ${range}`;
}
