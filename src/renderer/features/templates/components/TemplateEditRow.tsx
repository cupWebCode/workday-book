// A template that is being added or edited: a text field, Save and Cancel.
// Enter saves, Shift+Enter adds a new line, Esc cancels (like the quick entry window)
import { useState, type KeyboardEvent } from 'react';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';

interface TemplateEditRowProps {
  /** Text of the template, empty for a new one */
  initialText?: string;
  onSave: (text: string) => Promise<void>;
  onCancel: () => void;
}

export function TemplateEditRow({ initialText = '', onSave, onCancel }: TemplateEditRowProps) {
  const [text, setText] = useState(initialText);
  const isValid = text.trim() !== '';

  function save() {
    if (isValid) onSave(text);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') onCancel();
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      save();
    }
  }

  return (
    <TableRow>
      <TableCell>
        <TextField
          fullWidth
          multiline
          autoFocus
          placeholder="Description of the task"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={onKeyDown}
        />
      </TableCell>
      <TableCell sx={{ verticalAlign: 'top' }}>
        <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
          <Button variant="contained" size="small" disabled={!isValid} onClick={save}>Save</Button>
          <Button variant="outlined" color="inherit" size="small" onClick={onCancel}>Cancel</Button>
        </Stack>
      </TableCell>
    </TableRow>
  );
}
