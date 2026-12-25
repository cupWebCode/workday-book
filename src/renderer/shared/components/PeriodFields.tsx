// "From" and "To" dates side by side, for dialogs that ask for a period.
// The checks are in checkPeriod (shared/dates/period.ts): show its message under these fields
import Stack from '@mui/material/Stack';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import type { Dayjs } from 'dayjs';

interface PeriodFieldsProps {
  from: Dayjs | null;
  to: Dayjs | null;
  onFromChange: (value: Dayjs | null) => void;
  onToChange: (value: Dayjs | null) => void;
  /** The earliest day the calendar lets you choose */
  minDate?: Dayjs;
}

// size is set again: slotProps from a component replace the ones from the theme
const fieldProps = { textField: { size: 'small', fullWidth: true } } as const;

export function PeriodFields({ from, to, onFromChange, onToChange, minDate }: PeriodFieldsProps) {
  return (
    <Stack direction="row" spacing={2}>
      <DatePicker label="From" value={from} onChange={onFromChange} minDate={minDate} slotProps={fieldProps} />
      <DatePicker
        label="To"
        value={to}
        onChange={onToChange}
        minDate={from?.isValid() ? from : minDate}
        slotProps={fieldProps}
      />
    </Stack>
  );
}
