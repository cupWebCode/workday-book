// Quick entry window: text, date, time, minutes, Cancel and Save.
// Keys: Enter saves, Shift+Enter adds a new line, Esc closes.
// Date and time are keyboard fields without a popup: the window is only 260px high,
// a calendar popup would not fit. Arrow Up/Down change the selected part.
import { useEffect, useRef, type FormEvent, type KeyboardEvent } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { DateField } from '@mui/x-date-pickers/DateField';
import { TimeField } from '@mui/x-date-pickers/TimeField';
import { MinutesField } from '../../../shared/components/MinutesField';
import { useQuickEntry } from '../hooks/useQuickEntry';

export function QuickEntryForm() {
  const entry = useQuickEntry();
  const formRef = useRef<HTMLFormElement>(null);

  // Esc closes the window from any field
  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') window.api.closeQuickWindow();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    entry.save();
  }

  // Enter in the text saves. requestSubmit runs the native checks of the minutes field
  function onTextKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      formRef.current?.requestSubmit();
    }
  }

  return (
    <Box
      component="form"
      ref={formRef}
      onSubmit={onSubmit}
      sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 1.5, p: 2 }}
    >
      <TextField
        autoFocus
        multiline
        // A fixed "rows" turns off auto-growing: the text area fills the free height and scrolls
        rows={1}
        placeholder="What did you do?"
        value={entry.text}
        onChange={(event) => entry.setText(event.target.value)}
        onKeyDown={onTextKeyDown}
        sx={{
          flex: 1,
          minHeight: 0,
          '& .MuiInputBase-root': { height: '100%', alignItems: 'stretch' },
          '& textarea': { height: '100% !important', overflow: 'auto' },
        }}
      />

      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        <DateField value={entry.day} onChange={entry.setDay} sx={{ width: 130 }} />
        <TimeField value={entry.time} onChange={entry.setTime} sx={{ width: 90 }} />
        <MinutesField value={entry.minutes} onChange={entry.setMinutes} />
        <Box sx={{ flex: 1 }} />
        <Button variant="outlined" color="inherit" onClick={entry.close}>Cancel</Button>
        <Button type="submit" variant="contained" disabled={!entry.isValid}>Save</Button>
      </Stack>
    </Box>
  );
}
