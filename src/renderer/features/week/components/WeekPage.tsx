// Week page: seven day cards, toolbar and the week total in the title
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import type { Dayjs } from 'dayjs';
import { DurationText } from '../../../shared/components/DurationText';
import { PageHeader } from '../../../shared/components/PageHeader';
import { ToolbarActions } from '../../../shared/components/ToolbarActions';
import { startOfWeek } from '../../../shared/dates/days';
import { WORKWEEK_MINUTES } from '../../../shared/dates/duration';
import { toDateText } from '../../../shared/dates/format';
import type { Period } from '../../../shared/dates/period';
import { SyncCalendarButton } from '../../calendar';
import { GenerateReportButton } from '../../report';
import { useWeekDays } from '../hooks/useWeekDays';
import { DayCard } from './DayCard';

interface WeekPageProps {
  weekStart: Dayjs;
  onWeekChange: (weekStart: Dayjs) => void;
  onOpenDay: (day: Dayjs) => void;
  onOpenReport: (period: Period) => void;
}

export function WeekPage({ weekStart, onWeekChange, onOpenDay, onOpenReport }: WeekPageProps) {
  const week = useWeekDays(weekStart);

  return (
    <>
      <PageHeader
        title={`Week of ${toDateText(weekStart)}`}
        total={<DurationText minutes={week.total} limit={WORKWEEK_MINUTES} prefix="– " />}
      >
        <Tooltip title="Previous week">
          <IconButton aria-label="Previous week" onClick={() => onWeekChange(weekStart.subtract(7, 'day'))}>
            <ChevronLeftIcon />
          </IconButton>
        </Tooltip>
        <Tooltip title="Next week">
          <IconButton aria-label="Next week" onClick={() => onWeekChange(weekStart.add(7, 'day'))}>
            <ChevronRightIcon />
          </IconButton>
        </Tooltip>
        <Button variant="outlined" color="inherit" onClick={() => onWeekChange(startOfWeek())}>This week</Button>

        <ToolbarActions>
          <SyncCalendarButton period={week.period} onSynced={week.reload} />
          <GenerateReportButton initial={week.period} onOpenReport={onOpenReport} />
          <Button variant="outlined" color="error" disabled={week.count === 0} onClick={week.removeAll}>
            Delete all
          </Button>
        </ToolbarActions>
      </PageHeader>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: 1.5 }}>
        {week.days.map(({ date, entries }) => (
          <DayCard key={date.toISOString()} date={date} entries={entries} onOpen={() => onOpenDay(date)} />
        ))}
      </Box>
    </>
  );
}
