// Types of window.api: the only bridge to the main process (preload.js).
// Keep this file in sync with preload.js and the IPC handlers in main.js.

// ---------- Data ----------

/** One row of the `entries` table. Dates are ISO strings in UTC */
export interface Entry {
  id: number;
  text: string;
  happened_at: string;
  created_at: string;
  updated_at: string;
  /** Set only for calendar meetings */
  source_id: string | null;
  /** Time spent in minutes, null if it is not set */
  minutes: number | null;
}

/** A Google calendar as the page sees it: the secret link is never sent here */
export interface CalendarInfo {
  id: string;
  name: string;
  enabled: boolean;
}

export type AddCalendarResult = { ok: true; error?: undefined } | { ok?: undefined; error: string };

/** Calendar sync: numbers of meetings, or an error text */
export type SyncResult =
  | { found: number; added: number; failed: string[]; error?: undefined }
  | { error: string; found?: undefined; added?: undefined; failed?: undefined };

/** Update status from updater.js */
export type UpdateStatus =
  | { state: 'idle' | 'dev' | 'checking' | 'latest' | 'error' }
  | { state: 'downloading'; version: string; percent: number }
  | { state: 'ready'; version: string };

// ---------- API ----------

export interface Api {
  getVersion(): Promise<string>;

  // Entries. "from" is included, "to" is not
  listEntries(from: string, to: string): Promise<Entry[]>;
  addEntry(text: string, happenedAt: string, minutes: number | null): Promise<void>;
  updateEntry(id: number, text: string, happenedAt: string, minutes: number | null): Promise<void>;
  /** Shows a native confirmation. Returns false after Cancel */
  deleteEntry(id: number): Promise<boolean>;
  /** Shows a native confirmation. Returns false after Cancel or if there is nothing to delete */
  deleteAllEntries(from: string, to: string): Promise<boolean>;
  /** The listener cannot be removed: use shared/api/events.ts instead of calling this directly */
  onEntriesChanged(callback: () => void): void;
  /** The listener cannot be removed: use shared/api/events.ts instead of calling this directly */
  onUpdateStatus(callback: (status: UpdateStatus) => void): void;

  // Quick entry window
  saveQuickEntry(text: string, happenedAt: string, minutes: number | null): Promise<void>;
  setQuickDirty(dirty: boolean): void;
  closeQuickWindow(): void;

  // Help
  openCalendarSettings(): void;

  // Updates
  checkForUpdates(): void;
  installUpdate(): void;
  getUpdateStatus(): Promise<UpdateStatus>;

  /** Opens a save dialog. Returns the file path, or null after Cancel */
  exportReport(title: string, from: string, to: string): Promise<string | null>;

  // Google Calendar
  listCalendars(): Promise<CalendarInfo[]>;
  addCalendar(name: string, link: string): Promise<AddCalendarResult>;
  setCalendarEnabled(id: string, enabled: boolean): Promise<void>;
  removeCalendar(id: string): Promise<void>;
  syncCalendar(from: string, to: string): Promise<SyncResult>;
}

// ---------- Global ----------

declare global {
  interface Window {
    api: Api;
  }
}
