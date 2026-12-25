// Entry of the main window (index.html)
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { AppProviders } from './app/AppProviders';
import { SnackbarProvider } from './shared/components/snackbar/SnackbarProvider';
import { PrintStyles } from './shared/theme/PrintStyles';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProviders>
      <PrintStyles />
      <SnackbarProvider>
        <App />
      </SnackbarProvider>
    </AppProviders>
  </StrictMode>,
);
