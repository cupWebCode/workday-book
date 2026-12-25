// Updates section of Settings: Check for updates / Restart and update, status and download progress
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useUpdateStatus } from '../hooks/useUpdateStatus';
import { toUpdateText } from '../updateTexts';

// States in which a new check makes no sense
const BUSY_STATES = ['dev', 'checking', 'downloading'];

export function UpdatePanel() {
  const status = useUpdateStatus();
  if (!status) return null;

  const text = toUpdateText(status);

  return (
    <Stack spacing={1} sx={{ alignItems: 'flex-start', width: 320 }}>
      {status.state === 'ready' ? (
        <Button variant="contained" onClick={() => window.api.installUpdate()}>Restart and update</Button>
      ) : (
        <Button
          variant="contained"
          disabled={BUSY_STATES.includes(status.state)}
          onClick={() => window.api.checkForUpdates()}
        >
          Check for updates
        </Button>
      )}
      {text && <Typography variant="body2" sx={{ color: 'text.secondary' }}>{text}</Typography>}
      {status.state === 'downloading' && (
        <LinearProgress variant="determinate" value={status.percent} sx={{ width: '100%' }} />
      )}
    </Stack>
  );
}
