// State and actions of the quick entry window
import { useState } from 'react';
import dayjs, { type Dayjs } from 'dayjs';
import { combineDayAndTime } from '../../../shared/dates/days';
import { parseMinutes } from '../../../shared/dates/duration';

export function useQuickEntry() {
  // Default is the moment the window was opened
  const [text, setTextState] = useState('');
  const [day, setDay] = useState<Dayjs | null>(() => dayjs());
  const [time, setTime] = useState<Dayjs | null>(() => dayjs());
  const [minutes, setMinutes] = useState('');

  // Tell main about unsaved text, so it can ask before closing
  function setText(value: string) {
    setTextState(value);
    window.api.setQuickDirty(value.trim() !== '');
  }

  const isValid = text.trim() !== '' && Boolean(day?.isValid()) && Boolean(time?.isValid());

  async function save() {
    if (!isValid || !day || !time) return;
    const happenedAt = combineDayAndTime(day, time).toISOString();
    await window.api.saveQuickEntry(text, happenedAt, parseMinutes(minutes));
    window.api.closeQuickWindow();
  }

  const close = () => window.api.closeQuickWindow();

  return { text, setText, day, setDay, time, setTime, minutes, setMinutes, isValid, save, close };
}
