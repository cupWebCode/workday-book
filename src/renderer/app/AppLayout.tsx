// Window layout: a permanent sidebar on the left, the page on the right (scrolls on its own).
// Class names app-layout / app-content / no-print are used by the print styles (PDF export)
import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import { sizes } from '../shared/theme/tokens';

interface AppLayoutProps {
  sidebar: ReactNode;
  children: ReactNode;
}

export function AppLayout({ sidebar, children }: AppLayoutProps) {
  return (
    <Box className="app-layout" sx={{ display: 'flex', height: '100%' }}>
      <Drawer
        variant="permanent"
        className="no-print"
        sx={{
          width: sizes.sidebarWidth,
          flexShrink: 0,
          // relative: the drawer takes its place in the row instead of covering the page
          '& .MuiDrawer-paper': { width: sizes.sidebarWidth, position: 'relative', boxSizing: 'border-box' },
        }}
      >
        {sidebar}
      </Drawer>
      <Box component="main" className="app-content" sx={{ flex: 1, minWidth: 0, overflowY: 'auto', p: 3 }}>
        {children}
      </Box>
    </Box>
  );
}
