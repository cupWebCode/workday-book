// The content of the confirmation window: an icon, the question, the details and two buttons.
// The window itself is frameless and is the dialog, so this is built from Box and Stack, not MUI Dialog.
// Cancel is focused, so Enter never confirms by accident. Esc means Cancel.
// The answer goes to main (window.api.answerConfirm), which closes the window.
import { useEffect, useMemo } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import HelpOutlineIcon from '@mui/icons-material/HelpOutlineOutlined';
import WarningAmberIcon from '@mui/icons-material/WarningAmberOutlined';
import { readConfirmRequest } from '../request';

export function ConfirmDialog() {
  const request = useMemo(readConfirmRequest, []);
  const isWarning = request.type === 'warning';
  const Icon = isWarning ? WarningAmberIcon : HelpOutlineIcon;

  // Esc closes the dialog with "no"
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') window.api.answerConfirm(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <Box
      sx={{
        height: '100%', boxSizing: 'border-box', p: 3,
        display: 'flex', flexDirection: 'column',
        border: 1, borderColor: 'divider', bgcolor: 'background.paper',
        // The window has no title bar: it can be moved by its body (the buttons stay clickable below)
        WebkitAppRegion: 'drag',
      }}
    >
      <Stack direction="row" spacing={2} sx={{ flex: 1, minHeight: 0 }}>
        <Icon sx={{ fontSize: 32, mt: 0.25, color: isWarning ? 'warning.main' : 'secondary.main' }} />
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontSize: 18, fontWeight: 600, color: 'text.primary' }}>{request.message}</Typography>
          {request.detail && (
            // pre-wrap: keeps the empty line before the warning text; at most 5 lines
            <Typography
              sx={{
                mt: 1, color: 'text.secondary', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere',
                display: '-webkit-box', WebkitLineClamp: 5, WebkitBoxOrient: 'vertical', overflow: 'hidden',
              }}
            >
              {request.detail}
            </Typography>
          )}
        </Box>
      </Stack>

      <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end', WebkitAppRegion: 'no-drag' }}>
        <Button autoFocus variant="outlined" color="inherit" onClick={() => window.api.answerConfirm(false)}>
          {request.cancelLabel}
        </Button>
        <Button variant="contained" color={isWarning ? 'error' : 'primary'} onClick={() => window.api.answerConfirm(true)}>
          {request.confirmLabel}
        </Button>
      </Stack>
    </Box>
  );
}
