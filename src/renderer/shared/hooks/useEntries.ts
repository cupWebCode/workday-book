// Entries of a period from the database.
// Loads again when the period changes and when the quick window saves an entry.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Entry } from '../api/types';
import { subscribeEntriesChanged } from '../api/events';
import { toIsoRange, type Period } from '../dates/period';

interface Options {
  /** true: ignore the "entries changed" event, for example while a row is being edited */
  paused?: boolean;
}

export function useEntries(period: Period, { paused = false }: Options = {}) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loaded, setLoaded] = useState(false); // false until the first answer: no "empty" flash
  const [from, to] = toIsoRange(period);

  // Only the latest request may set the state: fast clicks on "next day" can finish out of order
  const lastRequest = useRef(0);

  const reload = useCallback(async () => {
    const request = ++lastRequest.current;
    const list = await window.api.listEntries(from, to);
    if (request !== lastRequest.current) return;
    setEntries(list);
    setLoaded(true);
  }, [from, to]);

  useEffect(() => { reload(); }, [reload]);

  // Read in the event listener, so changing "paused" does not resubscribe
  const pausedRef = useRef(paused);
  useEffect(() => { pausedRef.current = paused; }, [paused]);

  useEffect(() => subscribeEntriesChanged(() => {
    if (!pausedRef.current) reload();
  }), [reload]);

  return { entries, loaded, reload };
}
