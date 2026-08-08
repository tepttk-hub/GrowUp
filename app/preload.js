const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  saveGame: (saveData) => ipcRenderer.invoke('save-game', saveData),
  loadGame: () => ipcRenderer.invoke('load-game'),
  getAppInfo: () => ipcRenderer.invoke('get-app-info')
});
