// List of Google calendars for Settings. The page gets names and switches, never the secret links
import { useCallback, useEffect, useState } from 'react';
import type { CalendarInfo } from '../../../shared/api/types';

export function useCalendars() {
  const [calendars, setCalendars] = useState<CalendarInfo[]>([]);

  const reload = useCallback(async () => {
    setCalendars(await window.api.listCalendars());
  }, []);

  useEffect(() => { reload(); }, [reload]);

  /** Returns the error text from main, or undefined when the calendar was added */
  async function add(name: string, link: string) {
    const { error } = await window.api.addCalendar(name, link);
    if (!error) await reload();
    return error;
  }

  async function setEnabled(id: string, enabled: boolean) {
    // Move the switch at once, main saves in the background
    setCalendars((list) => list.map((item) => (item.id === id ? { ...item, enabled } : item)));
    await window.api.setCalendarEnabled(id, enabled);
  }

  async function remove(id: string) {
    await window.api.removeCalendar(id);
    await reload();
  }

  return { calendars, add, setEnabled, remove };
}
