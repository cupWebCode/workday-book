// Report title. It is also the default file name of the export
import { toDateText, toLongDate } from '../../shared/dates/format';
import type { Period } from '../../shared/dates/period';

/** "Daily report: Friday, 25 December 2026" or "Weekly report: 21 December 2026 to 27 December 2026" */
export function reportTitle(period: Period) {
  if (period.days === 1) return `Daily report: ${toLongDate(period.from)}`;
  const lastDay = period.from.add(period.days - 1, 'day');
  return `Weekly report: ${toDateText(period.from)} to ${toDateText(lastDay)}`;
}
