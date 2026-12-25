// Pages of the main window and the sidebar items
import type { SvgIconComponent } from '@mui/icons-material';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import DateRangeOutlinedIcon from '@mui/icons-material/DateRangeOutlined';
import HelpOutlineIcon from '@mui/icons-material/HelpOutlineOutlined';
import ListAltOutlinedIcon from '@mui/icons-material/ListAltOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import TodayOutlinedIcon from '@mui/icons-material/TodayOutlined';

export type Page = 'dashboard' | 'day' | 'week' | 'templates' | 'report' | 'settings' | 'help';

/** Report has no sidebar item: it is opened from Dashboard, Day and Week */
export const NAV_ITEMS: { page: Page; label: string; icon: SvgIconComponent }[] = [
  { page: 'dashboard', label: 'Dashboard', icon: DashboardOutlinedIcon },
  { page: 'day', label: 'Day', icon: TodayOutlinedIcon },
  { page: 'week', label: 'Week', icon: DateRangeOutlinedIcon },
  { page: 'templates', label: 'Templates', icon: ListAltOutlinedIcon },
  { page: 'settings', label: 'Settings', icon: SettingsOutlinedIcon },
  { page: 'help', label: 'Help', icon: HelpOutlineIcon },
];
