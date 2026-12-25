// Day toolbar: previous / date / next / Today, then Sync calendar, Generate report and Delete all
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import type { Dayjs } from 'dayjs';
import { ToolbarActions } from '../../../shared/components/ToolbarActions';
import { startOfDay } from '../../../shared/dates/days';
import type { Period } from '../../../shared/dates/period';
import { SyncCalendarButton } from '../../calendar';
import { GenerateReportButton } from '../../report';

interface DayToolbarProps {
  day: Dayjs;
  period: Period;
  onDayChange: (day: Dayjs) => void;
  onSynced: () => void;
  onOpenReport: (period: Period) => void;
  onDeleteAll: () => void;
  canDeleteAll: boolean;
}

export function DayToolbar({ day, period, onDayChange, onSynced, onOpenReport, onDeleteAll, canDeleteAll }: DayToolbarProps) {
  return (
    <>
      <Tooltip title="Previous day">
        <IconButton aria-label="Previous day" onClick={() => onDayChange(day.subtract(1, 'day'))}>
          <ChevronLeftIcon />
        </IconButton>
      </Tooltip>
      <DatePicker
        value={day}
        // While the date is being typed it can be incomplete: change the day only when it is valid
        onChange={(value) => { if (value?.isValid()) onDayChange(startOfDay(value)); }}
        sx={{ width: 160 }}
      />
      <Tooltip title="Next day">
        <IconButton aria-label="Next day" onClick={() => onDayChange(day.add(1, 'day'))}>
          <ChevronRightIcon />
        </IconButton>
      </Tooltip>
      <Button variant="outlined" color="inherit" onClick={() => onDayChange(startOfDay())}>Today</Button>

      <ToolbarActions>
        <SyncCalendarButton period={period} onSynced={onSynced} />
        <GenerateReportButton initial={period} onOpenReport={onOpenReport} />
        <Button variant="outlined" color="error" disabled={!canDeleteAll} onClick={onDeleteAll}>
          Delete all
        </Button>
      </ToolbarActions>
    </>
  );
}
