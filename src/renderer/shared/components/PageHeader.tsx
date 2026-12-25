// Page title (with an optional total) and a toolbar under it.
// MUI has no "page header" component, so it is built from Typography and Stack.
// The toolbar is hidden in the PDF export (class no-print).
import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

interface PageHeaderProps {
  title: ReactNode;
  /** Shown after the title, for example "– 1 h 30 min" */
  total?: ReactNode;
  /** Toolbar buttons. Wrap the right side in <ToolbarActions> */
  children?: ReactNode;
}

export function PageHeader({ title, total, children }: PageHeaderProps) {
  return (
    <Box sx={{ mb: 2 }}>
      <Typography variant="h1" sx={{ mb: 2 }}>
        {title} {total}
      </Typography>
      {children && (
        <Stack
          direction="row"
          spacing={1}
          useFlexGap
          className="no-print"
          sx={{ alignItems: 'center', flexWrap: 'wrap' }}
        >
          {children}
        </Stack>
      )}
    </Box>
  );
}
