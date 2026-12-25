// Report page for a day or a week: title, Back, Export and the table.
// The PDF export prints this page, so the toolbar and messages are hidden in print
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { PageHeader } from '../../../shared/components/PageHeader';
import { ToolbarActions } from '../../../shared/components/ToolbarActions';
import type { Period } from '../../../shared/dates/period';
import { useEntries } from '../../../shared/hooks/useEntries';
import { useReportExport } from '../hooks/useReportExport';
import { reportTitle } from '../reportTitle';
import { ReportTable } from './ReportTable';

interface ReportPageProps {
  period: Period;
  onBack: () => void;
}

export function ReportPage({ period, onBack }: ReportPageProps) {
  const { entries, loaded } = useEntries(period);
  const title = reportTitle(period);
  const { exporting, exportReport } = useReportExport(title, period);

  return (
    <>
      <PageHeader title={title}>
        <Button variant="outlined" color="inherit" onClick={onBack}>Back</Button>
        <ToolbarActions>
          <Button variant="contained" disabled={entries.length === 0 || exporting} onClick={exportReport}>
            Export
          </Button>
        </ToolbarActions>
      </PageHeader>

      {entries.length > 0 && <ReportTable entries={entries} groupByDay={period.days > 1} />}
      {loaded && entries.length === 0 && (
        <Typography sx={{ color: 'text.secondary' }}>No entries for this period.</Typography>
      )}
    </>
  );
}
