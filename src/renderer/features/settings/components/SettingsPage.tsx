// Settings: app version and updates side by side, then Google calendars
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import HelpOutlineIcon from '@mui/icons-material/HelpOutlineOutlined';
import { PageHeader } from '../../../shared/components/PageHeader';
import { CalendarSettings } from '../../calendar';
import { UpdatePanel } from '../../updates';
import { VersionInfo } from './VersionInfo';

interface SettingsPageProps {
  /** The "?" button next to Google Calendar: opens Help on the calendar topic */
  onOpenCalendarHelp: () => void;
}

export function SettingsPage({ onOpenCalendarHelp }: SettingsPageProps) {
  return (
    <>
      <PageHeader title="Settings" />

      {/* One row: the second block wraps under the first one when the window is narrow */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 4 }}>
        <VersionInfo />
        <UpdatePanel />
      </Box>

      <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', mt: 4, mb: 1.5 }}>
        <Typography variant="h2">Google Calendar</Typography>
        <Tooltip title="Where do I find the address?">
          <IconButton aria-label="Where do I find the address?" onClick={onOpenCalendarHelp}>
            <HelpOutlineIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Stack>
      <CalendarSettings />
    </>
  );
}
