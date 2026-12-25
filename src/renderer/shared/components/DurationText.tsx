// Time spent as text: "1 h 30 min". Red when it is more than the limit (8 h a day, 40 h a week).
// Shows nothing when there is no time.
import Box from '@mui/material/Box';
import { toDuration } from '../dates/duration';

interface DurationTextProps {
  minutes: number | null;
  /** More than this is shown in red */
  limit?: number;
  /** Text before the duration, for example "– " */
  prefix?: string;
  /** Grey text when not over the limit */
  muted?: boolean;
}

export function DurationText({ minutes, limit, prefix = '', muted = false }: DurationTextProps) {
  if (!minutes) return null;
  const isOver = limit !== undefined && minutes > limit;
  const color = isOver ? 'error.main' : muted ? 'text.secondary' : 'inherit';

  return (
    <Box component="span" sx={{ color, whiteSpace: 'nowrap' }}>
      {prefix}{toDuration(minutes)}
    </Box>
  );
}
