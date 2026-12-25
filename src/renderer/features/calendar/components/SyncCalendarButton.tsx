// "Sync calendar" button for the Day and Week toolbars. Shows a spinner instead of the text while loading
import Button from '@mui/material/Button';
import type { Period } from '../../../shared/dates/period';
import { useCalendarSync } from '../hooks/useCalendarSync';

interface SyncCalendarButtonProps {
  period: Period;
  onSynced: () => void;
}

export function SyncCalendarButton({ period, onSynced }: SyncCalendarButtonProps) {
  const { syncing, sync } = useCalendarSync(period, onSynced);

  return (
    <Button
      variant="outlined"
      color="inherit"
      loading={syncing}
      onClick={sync}
    >
      Sync calendar
    </Button>
  );
}
