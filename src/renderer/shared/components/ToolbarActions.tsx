// Right side of a toolbar. The buttons stay together: in a narrow window
// the whole group moves to the next line instead of breaking apart
import type { ReactNode } from 'react';
import Stack from '@mui/material/Stack';

export function ToolbarActions({ children }: { children: ReactNode }) {
  return (
    <Stack direction="row" spacing={1} sx={{ ml: 'auto', alignItems: 'center' }}>
      {children}
    </Stack>
  );
}
