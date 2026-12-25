// Sidebar menu: one item per page, the current one is highlighted (see MuiListItemButton in the theme)
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import { NAV_ITEMS, type Page } from './pages';

interface SidebarNavProps {
  selected: Page;
  onSelect: (page: Page) => void;
}

export function SidebarNav({ selected, onSelect }: SidebarNavProps) {
  return (
    <List component="nav" sx={{ pt: 1 }}>
      {NAV_ITEMS.map(({ page, label, icon: Icon }) => (
        <ListItemButton key={page} selected={page === selected} onClick={() => onSelect(page)}>
          <ListItemIcon><Icon fontSize="small" /></ListItemIcon>
          <ListItemText primary={label} />
        </ListItemButton>
      ))}
    </List>
  );
}
