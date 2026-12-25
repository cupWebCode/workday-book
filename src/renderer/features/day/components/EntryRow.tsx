// One entry: time, text, time spent, Edit and Delete
import IconButton from '@mui/material/IconButton';
import ListItem from '@mui/material/ListItem';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlineOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import type { Entry } from '../../../shared/api/types';
import { DurationText } from '../../../shared/components/DurationText';
import { toTime } from '../../../shared/dates/format';

interface EntryRowProps {
  entry: Entry;
  onEdit: () => void;
  onDelete: () => void;
}

export function EntryRow({ entry, onEdit, onDelete }: EntryRowProps) {
  return (
    <ListItem divider disableGutters sx={{ gap: 1, alignItems: 'flex-start' }}>
      <Typography sx={{ width: 50, flexShrink: 0, color: 'text.secondary' }}>
        {toTime(entry.happened_at)}
      </Typography>
      {/* pre-wrap: keeps the new lines of multi-line entries */}
      <Typography sx={{ flex: 1, minWidth: 0, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
        {entry.text}
      </Typography>
      <Typography component="span" sx={{ flexShrink: 0 }}>
        <DurationText minutes={entry.minutes} muted />
      </Typography>
      <Stack direction="row" sx={{ flexShrink: 0, mt: -0.5 }}>
        <Tooltip title="Edit">
          <IconButton aria-label="Edit" onClick={onEdit}>
            <EditOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title="Delete">
          <IconButton aria-label="Delete" onClick={onDelete}>
            <DeleteOutlineIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Stack>
    </ListItem>
  );
}
