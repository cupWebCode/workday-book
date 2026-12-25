// Entry of the confirmation window (confirm.html). main.js opens it for every "Are you sure?" question
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AppProviders } from './app/AppProviders';
import { ConfirmDialog } from './features/confirm';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProviders>
      <ConfirmDialog />
    </AppProviders>
  </StrictMode>,
);
