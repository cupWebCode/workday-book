// Add a calendar: a name and the secret iCal address.
// The address is a password field: it is a secret and should not be visible on the screen.
import { useState, type FormEvent } from 'react';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';

interface AddCalendarFormProps {
  /** Returns the error text, or undefined on success */
  onAdd: (name: string, link: string) => Promise<string | undefined>;
  onError: (text: string) => void;
}

export function AddCalendarForm({ onAdd, onError }: AddCalendarFormProps) {
  const [name, setName] = useState('');
  const [link, setLink] = useState('');

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || !link.trim()) return;

    const error = await onAdd(name.trim(), link.trim());
    if (error) {
      onError(error);
      return;
    }
    setName('');
    setLink('');
  }

  return (
    <Stack component="form" direction="row" spacing={1} onSubmit={onSubmit} sx={{ alignItems: 'center' }}>
      <TextField
        required
        placeholder="Name, for example Work"
        autoComplete="off"
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <TextField
        required
        type="password"
        placeholder="Secret address in iCal format"
        autoComplete="off"
        value={link}
        onChange={(event) => setLink(event.target.value)}
        sx={{ flex: 1, minWidth: 0 }}
      />
      <Button type="submit" variant="contained">Add calendar</Button>
    </Stack>
  );
}
