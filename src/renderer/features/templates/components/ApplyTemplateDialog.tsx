// Apply a template: choose the period, the time of the entry and the time spent, then add the
// entry to every day of the period. main.js asks for the final confirmation (native dialog).
// An entry with the same text on a day is overwritten, so applying twice does not create copies.
// MUI Dialog is used, because a native dialog cannot show date pickers
import { useState, type FormEvent } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormHelperText from '@mui/material/FormHelperText';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import dayjs, { type Dayjs } from 'dayjs';
import type { ApplyResult, Template } from '../../../shared/api/types';
import { MinutesField } from '../../../shared/components/MinutesField';
import { useSnackbar } from '../../../shared/components/snackbar/SnackbarContext';
import { countDays, startOfDay } from '../../../shared/dates/days';
import { parseMinutes } from '../../../shared/dates/duration';
import { TIME_FORMAT } from '../../../shared/dates/format';
import { DEFAULT_APPLY_HOUR, MAX_APPLY_DAYS } from '../constants';

interface ApplyTemplateDialogProps {
  template: Template;
  onClose: () => void;
}

// "Added 5 entries." / "Added 1 entry, overwrote 2."
function resultText({ added, updated }: ApplyResult) {
  const entries = (count: number) => `${count} ${count === 1 ? 'entry' : 'entries'}`;
  if (updated === 0) return `Added ${entries(added)}.`;
  return added === 0 ? `Overwrote ${entries(updated)}.` : `Added ${entries(added)}, overwrote ${updated}.`;
}

export function ApplyTemplateDialog({ template, onClose }: ApplyTemplateDialogProps) {
  const [from, setFrom] = useState<Dayjs | null>(() => startOfDay());
  const [to, setTo] = useState<Dayjs | null>(() => startOfDay());
  const [time, setTime] = useState<Dayjs | null>(() => dayjs().hour(DEFAULT_APPLY_HOUR).minute(0));
  const [minutes, setMinutes] = useState('');
  const [skipWeekends, setSkipWeekends] = useState(false);
  const [busy, setBusy] = useState(false);
  const { showMessage } = useSnackbar();

  // ---------- Checks: Apply is disabled while something is wrong ----------

  const datesValid = Boolean(from?.isValid() && to?.isValid());
  const span = datesValid ? countDays(from!, to!) : 0; // days of the period, weekends included
  const count = datesValid ? countDays(from!, to!, skipWeekends) : 0;

  let problem = '';
  if (datesValid && span === 0) problem = 'The end date is before the start date.';
  else if (span > MAX_APPLY_DAYS) problem = `The period is longer than ${MAX_APPLY_DAYS} days.`;
  else if (datesValid && count === 0) problem = 'There are no days to add: only weekends are selected.';

  const isValid = datesValid && Boolean(time?.isValid()) && problem === '';

  // ---------- Apply ----------

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!isValid || !from || !to || !time) return;

    setBusy(true);
    try {
      const result = await window.api.applyTemplate(
        template.id, from.startOf('day').toISOString(), to.startOf('day').toISOString(),
        time.format(TIME_FORMAT), parseMinutes(minutes), skipWeekends,
      );
      // null: the user pressed Cancel in the confirmation, so this dialog stays open
      if (result) {
        showMessage(resultText(result), 'success');
        onClose();
      }
    } catch {
      showMessage('Could not add the entries.', 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog
      open
      onClose={busy ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      // The dialog is a form: Enter applies, and the minutes field is checked before sending
      slotProps={{ paper: { component: 'form', onSubmit } }}
    >
      <DialogTitle>Apply template</DialogTitle>
      <DialogContent>
        <Stack spacing={2.5} sx={{ pt: 1 }}>
          {/* The template text, at most 3 lines */}
          <Typography
            sx={{
              color: 'text.secondary', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere',
              display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden',
            }}
          >
            {template.text}
          </Typography>

          <Stack direction="row" spacing={2}>
            <DatePicker
              label="From"
              value={from}
              onChange={setFrom}
              slotProps={{ textField: { size: 'small', fullWidth: true } }}
            />
            <DatePicker
              label="To"
              value={to}
              onChange={setTo}
              minDate={from?.isValid() ? from : undefined}
              slotProps={{ textField: { size: 'small', fullWidth: true } }}
            />
          </Stack>

          <Stack direction="row" spacing={2}>
            <TimePicker
              label="Time"
              value={time}
              onChange={setTime}
              slotProps={{ textField: { size: 'small', fullWidth: true } }}
            />
            <MinutesField label="Spent, min" placeholder="" value={minutes} onChange={setMinutes} sx={{ width: '100%' }} />
          </Stack>

          <Box>
            <FormControlLabel
              control={<Switch checked={skipWeekends} onChange={(event) => setSkipWeekends(event.target.checked)} />}
              label="Skip weekends"
            />
            {problem && <FormHelperText error>{problem}</FormHelperText>}
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button variant="outlined" color="inherit" disabled={busy} onClick={onClose}>Cancel</Button>
        <Button type="submit" variant="contained" disabled={!isValid || busy}>Apply</Button>
      </DialogActions>
    </Dialog>
  );
}
