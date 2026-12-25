// One calendar in Settings: on/off switch with the name, and Remove
import FormControlLabel from '@mui/material/FormControlLabel';
import IconButton from '@mui/material/IconButton';
import ListItem from '@mui/material/ListItem';
import Switch from '@mui/material/Switch';
import Tooltip from '@mui/material/Tooltip';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlineOutlined';
import type { CalendarInfo } from '../../../shared/api/types';

interface CalendarRowProps {
  calendar: CalendarInfo;
  onToggle: (enabled: boolean) => void;
  onRemove: () => void;
}

export function CalendarRow({ calendar, onToggle, onRemove }: CalendarRowProps) {
  return (
    <ListItem
      divider
      disableGutters
      secondaryAction={(
        <Tooltip title="Remove">
          <IconButton edge="end" aria-label="Remove" onClick={onRemove}>
            <DeleteOutlineIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
    >
      <FormControlLabel
        control={<Switch checked={calendar.enabled} onChange={(event) => onToggle(event.target.checked)} />}
        label={calendar.name}
      />
    </ListItem>
  );
}
