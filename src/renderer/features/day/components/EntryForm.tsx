// New entry: the text, optional minutes and Add. Enter adds the entry.
// The text field is a combo box: type the text yourself, or open the list and take a template.
// Taking a template only fills the field: you can change it, set the minutes and press Add
import { useState, type FormEvent } from 'react';
import Autocomplete from '@mui/material/Autocomplete';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { MinutesField } from '../../../shared/components/MinutesField';
import { parseMinutes } from '../../../shared/dates/duration';

interface EntryFormProps {
  /** Texts of the templates for the list */
  suggestions: string[];
  onAdd: (text: string, minutes: number | null) => Promise<void>;
}

export function EntryForm({ suggestions, onAdd }: EntryFormProps) {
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
      <Autocomplete
        freeSolo // any text is allowed, not only the templates
        forcePopupIcon // the arrow that opens the list (freeSolo hides it by default)
        openOnFocus
        options={suggestions}
        value={null} // nothing stays "selected": the text lives in inputValue
        inputValue={text}
        // The field has one line: a template with new lines is shown with spaces instead
        onInputChange={(_event, value) => setText(value.replace(/\s*\n\s*/g, ' '))}
        sx={{ flex: 1 }}
        renderInput={(params) => <TextField {...params} placeholder="What did you do?" />}
      />
      <MinutesField value={minutes} onChange={setMinutes} />
      <Button type="submit" variant="contained">Add</Button>
    </Stack>
  );
}
