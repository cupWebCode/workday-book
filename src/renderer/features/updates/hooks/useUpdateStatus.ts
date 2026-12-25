// Current update status: asked once, then updated by events from main
import { useEffect, useState } from 'react';
import type { UpdateStatus } from '../../../shared/api/types';
import { subscribeUpdateStatus } from '../../../shared/api/events';

export function useUpdateStatus() {
  const [status, setStatus] = useState<UpdateStatus | null>(null); // null until main answers

  useEffect(() => {
    let active = true;
    window.api.getUpdateStatus().then((current) => { if (active) setStatus(current); });
    const unsubscribe = subscribeUpdateStatus(setStatus);
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return status;
}
