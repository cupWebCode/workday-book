// Choose the period of a report: From and To dates. The report is made for whole days.
// The limits are the same for every page: at most one year, and the start is not older than two years
import { useState, type FormEvent } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormHelperText from '@mui/material/FormHelperText';
import Stack from '@mui/material/Stack';
import type { Dayjs } from 'dayjs';
import { PeriodFields } from '../../../shared/components/PeriodFields';
import { startOfDay } from '../../../shared/dates/days';
import { checkPeriod, type Period } from '../../../shared/dates/period';
import { REPORT_YEARS_BACK } from '../constants';

interface ReportPeriodDialogProps {
  /** The dates the dialog starts with */
  initial: Period;
  onGenerate: (period: Period) => void;
  onClose: () => void;
}

export function ReportPeriodDialog({ initial, onGenerate, onClose }: ReportPeriodDialogProps) {
  const [from, setFrom] = useState<Dayjs | null>(initial.from);
  const [to, setTo] = useState<Dayjs | null>(() => initial.from.add(initial.days - 1, 'day'));

  const earliest = startOfDay().subtract(REPORT_YEARS_BACK, 'year');
  const { valid, problem } = checkPeriod(from, to, { earliest });

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!valid || !from || !to) return;
    const first = startOfDay(from);
    onGenerate({ from: first, days: startOfDay(to).diff(first, 'day') + 1 });
  }

  return (
    <Dialog
      open
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      // The dialog is a form: Enter generates the report
      slotProps={{ paper: { component: 'form', onSubmit } }}
    >
      <DialogTitle>Generate report</DialogTitle>
      <DialogContent>
        <Stack spacing={1} sx={{ pt: 1 }}>
          <PeriodFields from={from} to={to} onFromChange={setFrom} onToChange={setTo} minDate={earliest} />
          {problem && <FormHelperText error>{problem}</FormHelperText>}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button variant="outlined" color="inherit" onClick={onClose}>Cancel</Button>
        <Button type="submit" variant="contained" disabled={!valid}>Generate</Button>
      </DialogActions>
    </Dialog>
  );
}
