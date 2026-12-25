// Entries of one day and all actions on them: add, edit, delete, delete all
import { useCallback, useEffect, useState } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import type { Entry } from '../../../shared/api/types';
import { combineDayAndTime, toDayKey } from '../../../shared/dates/days';
import { toTime } from '../../../shared/dates/format';
import { toIsoRange, type Period } from '../../../shared/dates/period';
import { useEntries } from '../../../shared/hooks/useEntries';

export function useDayEntries(day: Dayjs) {
  // The row being edited. While it is set, outside changes do not reload the list
  const [editingId, setEditingId] = useState<number | null>(null);
  const period: Period = { from: day, days: 1 };
  const { entries, loaded, reload } = useEntries(period, { paused: editingId !== null });

  // Another day was opened: the edited row was on the old day
  const dayKey = toDayKey(day);
  useEffect(() => { setEditingId(null); }, [dayKey]);

  /** After a calendar sync: reload, but not while a row is being edited */
  const refresh = useCallback(() => {
    if (editingId === null) reload();
  }, [editingId, reload]);

  /** New entry: the selected day with the current time */
  async function add(text: string, minutes: number | null) {
    const now = dayjs();
    const happenedAt = day.hour(now.hour()).minute(now.minute()).second(now.second()).millisecond(now.millisecond());
    await window.api.addEntry(text, happenedAt.toISOString(), minutes);
    await reload();
  }

  /** Save an edited row. If the time was not changed, the exact old time (with seconds) is kept */
  async function save(entry: Entry, text: string, time: Dayjs, minutes: number | null) {
    const happenedAt = toTime(time) === toTime(entry.happened_at)
      ? entry.happened_at
      : combineDayAndTime(dayjs(entry.happened_at), time).toISOString();
    await window.api.updateEntry(entry.id, text, happenedAt, minutes);
    setEditingId(null);
    await reload();
  }

  function cancelEdit() {
    setEditingId(null);
    reload(); // changes may have come while editing
  }

  /** main asks for a confirmation and returns false after Cancel */
  async function remove(id: number) {
    if (await window.api.deleteEntry(id)) await reload();
  }

  async function removeAll() {
    if (!await window.api.deleteAllEntries(...toIsoRange(period))) return;
    setEditingId(null);
    await reload();
  }

  return {
    entries, loaded, editingId, period,
    startEdit: setEditingId, cancelEdit, refresh, add, save, remove, removeAll,
  };
}
