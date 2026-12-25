// One numbered step of a help topic. Put it inside <List component="ol">
import type { ReactNode } from 'react';
import ListItem from '@mui/material/ListItem';

export function HelpStep({ children }: { children: ReactNode }) {
  return <ListItem sx={{ display: 'list-item', py: 0.5, pl: 0.5 }}>{children}</ListItem>;
}
