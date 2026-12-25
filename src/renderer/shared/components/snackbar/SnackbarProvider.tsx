// Shows one message at a time. A new message replaces the old one.
// Hidden in the PDF export (class no-print), so a message never ends up in a report.
import { useMemo, useState, type ReactNode } from 'react';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import { SnackbarContext, type MessageSeverity, type SnackbarApi } from './SnackbarContext';

const HIDE_AFTER = 6000; // milliseconds

interface Message {
  text: string;
  severity: MessageSeverity;
  id: number; // a new id restarts the hide timer and the animation
}

export function SnackbarProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<Message | null>(null);
  const [open, setOpen] = useState(false);

  // The same object on every render, so components that use it do not render again
  const api = useMemo<SnackbarApi>(() => ({
    showMessage: (text, severity = 'info') => {
      setMessage({ text, severity, id: Date.now() });
      setOpen(true);
    },
  }), []);

  return (
    <SnackbarContext.Provider value={api}>
      {children}
      <Snackbar
        key={message?.id}
        open={open}
        autoHideDuration={HIDE_AFTER}
        // A click somewhere else does not close it, only the timer or the X
        onClose={(_event, reason) => { if (reason !== 'clickaway') setOpen(false); }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        className="no-print"
      >
        {message ? (
          <Alert severity={message.severity} variant="filled" onClose={() => setOpen(false)} sx={{ width: '100%' }}>
            {message.text}
          </Alert>
        ) : undefined}
      </Snackbar>
    </SnackbarContext.Provider>
  );
}
