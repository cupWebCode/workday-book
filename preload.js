const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  getVersion: () => ipcRenderer.invoke('app:get-version'),
  listEntries: (from, to) => ipcRenderer.invoke('entries:list', from, to),
  addEntry: (text, happenedAt) => ipcRenderer.invoke('entries:add', text, happenedAt),
  updateEntry: (id, text, happenedAt) => ipcRenderer.invoke('entries:update', id, text, happenedAt),
  deleteEntry: (id) => ipcRenderer.invoke('entries:delete', id),
  onEntriesChanged: (callback) => ipcRenderer.on('entries:changed', () => callback()),

  // Quick entry window
  saveQuickEntry: (text, happenedAt) => ipcRenderer.invoke('quick:save', text, happenedAt),
  setQuickDirty: (dirty) => ipcRenderer.send('quick:dirty', dirty),
  closeQuickWindow: () => ipcRenderer.send('quick:close'),
  // Report: save to a file, returns the path or null
  exportReport: (title, from, to) => ipcRenderer.invoke('report:export', title, from, to),
  
  // Gemini: the key goes only to main, the page cannot read it back
  saveGeminiKey: (key) => ipcRenderer.invoke('gemini:save-key', key),
  hasGeminiKey: () => ipcRenderer.invoke('gemini:has-key'),
  summarizeReport: (title, from, to) => ipcRenderer.invoke('report:summarize', title, from, to),
});