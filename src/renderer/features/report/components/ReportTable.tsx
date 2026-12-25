// Report table: Time, Task, Spent. A week report has a header row for each day.
// A report of several weeks (Monday to Sunday) also has a total row after each week.
// The last row is the total time, only if at least one entry has it.
// '@media print' rules keep the table readable in the PDF: black text, light borders, white page
import type { ReactNode } from 'react';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import type { Entry } from '../../../shared/api/types';
import { isSameDay, startOfWeek } from '../../../shared/dates/days';
import { sumMinutes, toDuration } from '../../../shared/dates/duration';
import { toLongDate, toTime } from '../../../shared/dates/format';
import { colors, printColors } from '../../../shared/theme/tokens';

// ---------- Styles ----------

const cellSx = {
  border: `1px solid ${colors.border}`,
  verticalAlign: 'top',
  '@media print': { color: printColors.text, borderColor: printColors.border },
};
const headerSx = {
  ...cellSx,
  fontWeight: 600,
  backgroundColor: colors.surface,
  '@media print': { ...cellSx['@media print'], backgroundColor: printColors.headerBackground },
};
const dayRowSx = {
  ...headerSx,
  backgroundColor: colors.selected,
  color: colors.textStrong,
  '@media print': { ...cellSx['@media print'], backgroundColor: printColors.dayBackground },
};
// Total of one week: bigger, bold and coloured, so the weeks are easy to tell apart
const weekTotalSx = {
  ...headerSx,
  fontSize: '1rem',
  fontWeight: 700,
  backgroundColor: colors.accent,
  color: colors.textStrong,
  '@media print': { ...cellSx['@media print'], backgroundColor: printColors.weekBackground },
};
const textSx = { ...cellSx, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' };
const spentSx = { width: 110, whiteSpace: 'nowrap' };

// ---------- Table ----------

interface ReportTableProps {
  entries: Entry[];
  /** true for a week: a header row before the first entry of each day */
  groupByDay: boolean;
}

export function ReportTable({ entries, groupByDay }: ReportTableProps) {
  const rows: ReactNode[] = [];
  const weekKey = (entry: Entry) => startOfWeek(entry.happened_at).valueOf();
  // With one week only, its total would repeat the final one
  const weekTotals = groupByDay && new Set(entries.map(weekKey)).size > 1;

  // Total row of the week that ends with entries[last]
  const addWeekTotal = (last: number) => {
    const key = weekKey(entries[last]);
    let sum = 0;
    for (let i = last; i >= 0 && weekKey(entries[i]) === key; i--) sum += entries[i].minutes ?? 0;
    if (sum === 0) return;
    rows.push(
      <TableRow key={`week-${entries[last].id}`}>
        <TableCell component="th" colSpan={2} sx={weekTotalSx}>Week total</TableCell>
        <TableCell component="th" sx={{ ...weekTotalSx, ...spentSx }}>{toDuration(sum)}</TableCell>
      </TableRow>,
    );
  };

  entries.forEach((entry, index) => {
    const previous = entries[index - 1];
    if (weekTotals && previous && weekKey(previous) !== weekKey(entry)) addWeekTotal(index - 1);
    if (groupByDay && (!previous || !isSameDay(previous.happened_at, entry.happened_at))) {
      rows.push(
        <TableRow key={`day-${entry.id}`}>
          <TableCell component="th" colSpan={3} sx={dayRowSx}>{toLongDate(entry.happened_at)}</TableCell>
        </TableRow>,
      );
    }
    rows.push(
      <TableRow key={entry.id}>
        <TableCell sx={cellSx}>{toTime(entry.happened_at)}</TableCell>
        <TableCell sx={textSx}>{entry.text}</TableCell>
        <TableCell sx={{ ...cellSx, ...spentSx }}>{entry.minutes ? toDuration(entry.minutes) : ''}</TableCell>
      </TableRow>,
    );
  });

  if (weekTotals) addWeekTotal(entries.length - 1);

  const total = sumMinutes(entries);

  return (
    <Table size="small" sx={{ borderCollapse: 'collapse' }}>
      <TableHead>
        <TableRow>
          <TableCell sx={{ ...headerSx, width: 60 }}>Time</TableCell>
          <TableCell sx={headerSx}>Task</TableCell>
          <TableCell sx={{ ...headerSx, ...spentSx }}>Spent</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {rows}
        {total > 0 && (
          <TableRow>
            <TableCell component="th" colSpan={2} sx={headerSx}>Total time</TableCell>
            <TableCell component="th" sx={{ ...headerSx, ...spentSx }}>{toDuration(total)}</TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}
