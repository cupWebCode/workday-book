// Bold text inside help steps
import type { ReactNode } from 'react';
import Box from '@mui/material/Box';

export function HelpBold({ children }: { children: ReactNode }) {
  return <Box component="span" sx={{ fontWeight: 600 }}>{children}</Box>;
}
