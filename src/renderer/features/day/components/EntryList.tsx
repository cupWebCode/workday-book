// List of the day's entries. One row at a time can be in edit mode
import List from '@mui/material/List';
import type { Dayjs } from 'dayjs';
import type { Entry } from '../../../shared/api/types';
import { EntryEditRow } from './EntryEditRow';
import { EntryRow } from './EntryRow';

interface EntryListProps {
  entries: Entry[];
  editingId: number | null;
  onEdit: (id: number) => void;
  onCancelEdit: () => void;
  onSave: (entry: Entry, text: string, time: Dayjs, minutes: number | null) => Promise<void>;
  onDelete: (id: number) => void;
}

export function EntryList({ entries, editingId, onEdit, onCancelEdit, onSave, onDelete }: EntryListProps) {
  return (
    <List disablePadding sx={{ mt: 1 }}>
      {entries.map((entry) => (entry.id === editingId ? (
        <EntryEditRow
          key={entry.id}
          entry={entry}
          onSave={(text, time, minutes) => onSave(entry, text, time, minutes)}
          onCancel={onCancelEdit}
        />
      ) : (
        <EntryRow
          key={entry.id}
          entry={entry}
          onEdit={() => onEdit(entry.id)}
          onDelete={() => onDelete(entry.id)}
        />
      )))}
    </List>
  );
}
