// "Generate report" button for the Day and Week pages: opens the period dialog,
// then asks the app to show the report of the chosen period
import { useState } from 'react';
import Button from '@mui/material/Button';
import type { Period } from '../../../shared/dates/period';
import { ReportPeriodDialog } from './ReportPeriodDialog';

interface GenerateReportButtonProps {
  /** The period the dialog starts with: the day or the week shown on the page */
  initial: Period;
  onOpenReport: (period: Period) => void;
}

export function GenerateReportButton({ initial, onOpenReport }: GenerateReportButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="contained" onClick={() => setOpen(true)}>Generate report</Button>
      {/* Mounted only while open, so every opening starts with the dates of the page */}
      {open && (
        <ReportPeriodDialog
          initial={initial}
          onClose={() => setOpen(false)}
          onGenerate={(period) => { setOpen(false); onOpenReport(period); }}
        />
      )}
    </>
  );
}
