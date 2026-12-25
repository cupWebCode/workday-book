// Edit mode of an entry: time, text, minutes, Save and Cancel
import { useState, type FormEvent } from 'react';
import Button from '@mui/material/Button';
import ListItem from '@mui/material/ListItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import dayjs, { type Dayjs } from 'dayjs';
import type { Entry } from '../../../shared/api/types';
import { MinutesField } from '../../../shared/components/MinutesField';
import { parseMinutes } from '../../../shared/dates/duration';

interface EntryEditRowProps {
  entry: Entry;
  onSave: (text: string, time: Dayjs, minutes: number | null) => Promise<void>;
  onCancel: () => void;
}

export function EntryEditRow({ entry, onSave, onCancel }: EntryEditRowProps) {
  const [time, setTime] = useState<Dayjs | null>(() => dayjs(entry.happened_at));
  const [text, setText] = useState(entry.text);
  const [minutes, setMinutes] = useState(entry.minutes === null ? '' : String(entry.minutes));

  const isValid = text.trim() !== '' && Boolean(time?.isValid());

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!isValid || !time) return;
    await onSave(text, time, parseMinutes(minutes));
  }

  return (
    <ListItem divider disableGutters>
      <Stack component="form" direction="row" spacing={1} onSubmit={onSubmit} sx={{ width: '100%', alignItems: 'flex-start' }}>
        <TimePicker value={time} onChange={setTime} sx={{ width: 120, flexShrink: 0 }} />
        <TextField
          multiline
          autoFocus
          value={text}
          onChange={(event) => setText(event.target.value)}
          sx={{ flex: 1, minWidth: 0 }}
        />
        <MinutesField value={minutes} onChange={setMinutes} />
        <Button type="submit" variant="contained" disabled={!isValid}>Save</Button>
        <Button variant="outlined" color="inherit" onClick={onCancel}>Cancel</Button>
      </Stack>
    </ListItem>
  );
}
