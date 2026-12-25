// Styles for the PDF export. main.js prints the current page (printToPDF), so while printing:
// - everything with the class no-print is hidden (sidebar, toolbars, messages)
// - the page is white with black text and grows to its full height, so all rows are printed
// The report table adds its own print colors (features/report/components/ReportTable.tsx).
import GlobalStyles from '@mui/material/GlobalStyles';
import { printColors } from './tokens';

export function PrintStyles() {
  return (
    <GlobalStyles
      styles={{
        '@media print': {
          'html, body, #root': {
            height: 'auto',
            overflow: 'visible',
            backgroundColor: printColors.background,
            color: printColors.text,
            colorScheme: 'light',
          },
          '.no-print': { display: 'none !important' },
          // The layout is a full-height flex box with a scrolling content area: undo that
          '.app-layout': { display: 'block !important', height: 'auto !important' },
          '.app-content': { overflow: 'visible !important', padding: '0 !important' },
        },
      }}
    />
  );
}
