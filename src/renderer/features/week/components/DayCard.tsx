// One day of the week: name, number of entries, the first few entries and the day total.
// Today has a blue border. A click opens the day
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Typography from '@mui/material/Typography';
import dayjs, { type Dayjs } from 'dayjs';
import type { Entry } from '../../../shared/api/types';
import { DurationText } from '../../../shared/components/DurationText';
import { isSameDay } from '../../../shared/dates/days';
import { sumMinutes, WORKDAY_MINUTES } from '../../../shared/dates/duration';

const PREVIEW_COUNT = 3; // how many entries a card shows

interface DayCardProps {
  date: Dayjs;
  entries: Entry[];
  onOpen: () => void;
}

export function DayCard({ date, entries, onOpen }: DayCardProps) {
  const isToday = isSameDay(date, dayjs());
  const hidden = entries.length - PREVIEW_COUNT;

  return (
    <Card sx={{ borderColor: isToday ? 'secondary.main' : undefined }}>
      <CardActionArea
        onClick={onOpen}
        sx={{
          height: '100%', minHeight: 140, p: 1.5,
          display: 'flex', flexDirection: 'column', alignItems: 'stretch', justifyContent: 'flex-start', gap: 0.75,
        }}
      >
        <Typography sx={{ fontWeight: 600 }}>{date.format('dddd D MMM')}</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {entries.length === 1 ? '1 entry' : `${entries.length} entries`}
        </Typography>
        {entries.slice(0, PREVIEW_COUNT).map((entry) => (
          <Typography key={entry.id} noWrap>{entry.text}</Typography>
        ))}
        {hidden > 0 && <Typography variant="body2" sx={{ color: 'text.secondary' }}>+{hidden} more</Typography>}
        {/* Time spent on the day, in the bottom right corner */}
        <Typography variant="caption" sx={{ mt: 'auto', alignSelf: 'flex-end' }}>
          <DurationText minutes={sumMinutes(entries)} limit={WORKDAY_MINUTES} muted />
        </Typography>
      </CardActionArea>
    </Card>
  );
}
