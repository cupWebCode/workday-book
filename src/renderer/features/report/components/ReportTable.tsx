// Report table: Time, Task, Spent. A week report has a header row for each day.
// The last row is the total time, only if at least one entry has it.
// '@media print' rules keep the table readable in the PDF: black text, light borders, white page
import type { ReactNode } from 'react';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import type { Entry } from '../../../shared/api/types';
import { isSameDay } from '../../../shared/dates/days';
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

  entries.forEach((entry, index) => {
    const previous = entries[index - 1];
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
