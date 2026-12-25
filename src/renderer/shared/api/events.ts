// Events from main, with a way to unsubscribe.
// preload.js adds an ipcRenderer listener on every call and gives no way to remove it.
// React effects subscribe and unsubscribe often, so here we subscribe to preload ONCE
// and pass the event on to any number of listeners that can be removed.
import type { UpdateStatus } from './types';

type Listener<T> = (value: T) => void;

// ---------- Hub: one preload subscription, many listeners ----------

function createHub<T>(subscribeOnce: (emit: Listener<T>) => void) {
  const listeners = new Set<Listener<T>>();
  let started = false;

  // Returns the unsubscribe function, so it can be returned from useEffect
  return (listener: Listener<T>) => {
    if (!started) {
      started = true;
      subscribeOnce((value) => listeners.forEach((each) => each(value)));
    }
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  };
}

// ---------- Events ----------

/** The quick window saved an entry */
export const subscribeEntriesChanged = createHub<void>((emit) => window.api.onEntriesChanged(() => emit()));

/** The update status changed (checking, downloading, ready...) */
export const subscribeUpdateStatus = createHub<UpdateStatus>((emit) => window.api.onUpdateStatus(emit));
