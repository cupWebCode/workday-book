// Google Calendar section of Settings: the form to add a calendar, then the list of calendars
import Box from '@mui/material/Box';
import List from '@mui/material/List';
import { useSnackbar } from '../../../shared/components/snackbar/SnackbarContext';
import { useCalendars } from '../hooks/useCalendars';
import { AddCalendarForm } from './AddCalendarForm';
import { CalendarRow } from './CalendarRow';

export function CalendarSettings() {
  const { calendars, add, setEnabled, remove } = useCalendars();
  const { showMessage } = useSnackbar();

  return (
    <Box sx={{ maxWidth: 700 }}>
      <AddCalendarForm onAdd={add} onError={(text) => showMessage(text, 'error')} />
      {calendars.length > 0 && (
        <List disablePadding sx={{ mt: 2 }}>
          {calendars.map((calendar) => (
            <CalendarRow
              key={calendar.id}
              calendar={calendar}
              onToggle={(enabled) => setEnabled(calendar.id, enabled)}
              onRemove={() => remove(calendar.id)}
            />
          ))}
        </List>
      )}
    </Box>
  );
}
