// New entry: text, optional minutes and Add. Enter in the text field adds the entry
import { useState, type FormEvent } from 'react';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { MinutesField } from '../../../shared/components/MinutesField';
import { parseMinutes } from '../../../shared/dates/duration';

interface EntryFormProps {
  onAdd: (text: string, minutes: number | null) => Promise<void>;
}

export function EntryForm({ onAdd }: EntryFormProps) {
  const [text, setText] = useState('');
  const [minutes, setMinutes] = useState('');

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!text.trim()) return;
    await onAdd(text, parseMinutes(minutes));
    setText('');
    setMinutes('');
  }

  return (
    <Stack component="form" direction="row" spacing={1} onSubmit={onSubmit} sx={{ alignItems: 'center' }}>
      <TextField
        placeholder="What did you do?"
        autoComplete="off"
        value={text}
        onChange={(event) => setText(event.target.value)}
        sx={{ flex: 1 }}
      />
      <MinutesField value={minutes} onChange={setMinutes} />
      <Button type="submit" variant="contained">Add</Button>
    </Stack>
  );
}
