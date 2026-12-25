// Short status messages at the bottom of the window (MUI Snackbar).
// Any component calls useSnackbar().showMessage(...); SnackbarProvider shows it.
import { createContext, useContext } from 'react';

export type MessageSeverity = 'success' | 'info' | 'warning' | 'error';

export interface SnackbarApi {
  showMessage(text: string, severity?: MessageSeverity): void;
}

export const SnackbarContext = createContext<SnackbarApi>({ showMessage: () => {} });

export const useSnackbar = () => useContext(SnackbarContext);
