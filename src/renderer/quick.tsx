// Entry of the quick entry window (quick.html)
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AppProviders } from './app/AppProviders';
import { QuickEntryForm } from './features/quick-entry';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProviders>
      <QuickEntryForm />
    </AppProviders>
  </StrictMode>,
);
