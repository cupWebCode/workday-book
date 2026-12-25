// Export the report: main asks where to save, then writes a PDF (prints this page) or a TXT file
import { useState } from 'react';
import { useSnackbar } from '../../../shared/components/snackbar/SnackbarContext';
import { toIsoRange, type Period } from '../../../shared/dates/period';

export function useReportExport(title: string, period: Period) {
  const [exporting, setExporting] = useState(false);
  const { showMessage } = useSnackbar();

  async function exportReport() {
    setExporting(true);
    try {
      const filePath = await window.api.exportReport(title, ...toIsoRange(period));
      if (filePath) showMessage(`Saved: ${filePath}`, 'success'); // null: the user pressed Cancel
    } catch {
      showMessage('Could not save the file. It may be open in another app.', 'error');
    } finally {
      setExporting(false);
    }
  }

  return { exporting, exportReport };
}
