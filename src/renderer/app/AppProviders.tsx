// Everything a window needs around its content: theme, base styles and date settings.
// Used by both windows (main.tsx and quick.tsx).
import type { ReactNode } from 'react';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DATE_LOCALE } from '../shared/dates/format';
import { theme } from '../shared/theme/theme';

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider theme={theme}>
      {/* enableColorScheme: dark scrollbars and native controls */}
      <CssBaseline enableColorScheme />
      {/* en-gb: weeks in the pickers start on Monday */}
      <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale={DATE_LOCALE}>
        {children}
      </LocalizationProvider>
    </ThemeProvider>
  );
}
