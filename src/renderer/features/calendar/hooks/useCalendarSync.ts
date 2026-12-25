// Google Calendar sync for a day or a week. The result is shown as a message (Snackbar)
import { useState } from 'react';
import { useSnackbar } from '../../../shared/components/snackbar/SnackbarContext';
import { toDateText } from '../../../shared/dates/format';
import { toIsoRange, type Period } from '../../../shared/dates/period';

/** onSynced: called after every sync, so the page can load the new meetings */
export function useCalendarSync(period: Period, onSynced: () => void) {
  const [syncing, setSyncing] = useState(false);
  const { showMessage } = useSnackbar();

  async function sync() {
    const name = period.days > 1 ? `the week of ${toDateText(period.from)}` : toDateText(period.from);
    setSyncing(true);
    try {
      const result = await window.api.syncCalendar(...toIsoRange(period));
      if (result.error !== undefined) {
        showMessage(result.error, 'error');
        return;
      }
      let text = result.found === 0
        ? `No meetings for ${name}.`
        : `Meetings for ${name}: ${result.found}, new: ${result.added}.`;
      if (result.failed.length) text += ` Could not load: ${result.failed.join(', ')}.`;
      showMessage(text, result.failed.length ? 'warning' : 'success');
    } finally {
      setSyncing(false);
      onSynced();
    }
  }

  return { syncing, sync };
}
