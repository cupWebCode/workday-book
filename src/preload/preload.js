const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  getVersion: () => ipcRenderer.invoke('app:get-version'),
  listEntries: (from, to) => ipcRenderer.invoke('entries:list', from, to),
  addEntry: (text, happenedAt, minutes) => ipcRenderer.invoke('entries:add', text, happenedAt, minutes),
  updateEntry: (id, text, happenedAt, minutes) => ipcRenderer.invoke('entries:update', id, text, happenedAt, minutes),
  deleteEntry: (id) => ipcRenderer.invoke('entries:delete', id),
  deleteAllEntries: (from, to) => ipcRenderer.invoke('entries:delete-all', from, to),
  onEntriesChanged: (callback) => ipcRenderer.on('entries:changed', () => callback()),
  // Settings: called when the update status has changed
  onUpdateStatus: (callback) => ipcRenderer.on('update:status', (event, status) => callback(status)),

  // Quick entry window
  saveQuickEntry: (text, happenedAt, minutes) => ipcRenderer.invoke('quick:save', text, happenedAt, minutes),
  setQuickDirty: (dirty) => ipcRenderer.send('quick:dirty', dirty),
  closeQuickWindow: () => ipcRenderer.send('quick:close'),
  // Help: open Google Calendar settings in the browser
  openCalendarSettings: () => ipcRenderer.send('help:open-calendar-settings'),
  // Updates: buttons in Settings
  checkForUpdates: () => ipcRenderer.send('update:check'),
  installUpdate: () => ipcRenderer.send('update:install'),
  // Report: save to a file, returns the path or null
  exportReport: (title, from, to) => ipcRenderer.invoke('report:export', title, from, to),
  // Google Calendar: list of calendars (without links) and sync
  listCalendars: () => ipcRenderer.invoke('calendar:list'),
  addCalendar: (name, link) => ipcRenderer.invoke('calendar:add', name, link),
  setCalendarEnabled: (id, enabled) => ipcRenderer.invoke('calendar:set-enabled', id, enabled),
  removeCalendar: (id) => ipcRenderer.invoke('calendar:remove', id),
  syncCalendar: (from, to) => ipcRenderer.invoke('calendar:sync', from, to),
  // Updates: current status
  getUpdateStatus: () => ipcRenderer.invoke('update:get-status'),
  // Confirmation window: the answer (true = confirmed). main accepts it only from the dialog window itself
  answerConfirm: (confirmed) => ipcRenderer.send('confirm:answer', confirmed),
  // Templates: texts that can be added to many days at once
  listTemplates: () => ipcRenderer.invoke('templates:list'),
  addTemplate: (text) => ipcRenderer.invoke('templates:add', text),
  updateTemplate: (id, text) => ipcRenderer.invoke('templates:update', id, text),
  deleteTemplate: (id) => ipcRenderer.invoke('templates:delete', id),
  deleteAllTemplates: () => ipcRenderer.invoke('templates:delete-all'),
  applyTemplate: (id, from, to, time, minutes, skipWeekends) =>
    ipcRenderer.invoke('templates:apply', id, from, to, time, minutes, skipWeekends),
});