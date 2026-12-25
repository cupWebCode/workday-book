// Entries of a week, split into seven days from Monday to Sunday
import { useCallback, useMemo } from 'react';
import type { Dayjs } from 'dayjs';
import { isSameDay } from '../../../shared/dates/days';
import { sumMinutes } from '../../../shared/dates/duration';
import { toIsoRange, type Period } from '../../../shared/dates/period';
import { useEntries } from '../../../shared/hooks/useEntries';

export function useWeekDays(weekStart: Dayjs) {
  const period: Period = { from: weekStart, days: 7 };
  const { entries, reload } = useEntries(period);

  const days = useMemo(() => [0, 1, 2, 3, 4, 5, 6].map((shift) => {
    const date = weekStart.add(shift, 'day');
    return { date, entries: entries.filter((entry) => isSameDay(entry.happened_at, date)) };
  }), [weekStart, entries]);

  /** main asks for a confirmation and returns false after Cancel */
  const removeAll = useCallback(async () => {
    if (await window.api.deleteAllEntries(...toIsoRange({ from: weekStart, days: 7 }))) await reload();
  }, [weekStart, reload]);

  return { period, days, total: sumMinutes(entries), count: entries.length, reload, removeAll };
}
