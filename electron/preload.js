const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: true,
  copyToClipboard: (text) => ipcRenderer.invoke('copy-to-clipboard', text),
  getPasteboard: () => ipcRenderer.invoke('get-pasteboard'),
  hideWindow: () => ipcRenderer.send('hide-window'),
  onClipboardChanged: (callback) => {
    ipcRenderer.on('clipboard-updated', (_event, value) => callback(value));
  },
  saveDiskBackup: (jsonString) => ipcRenderer.invoke('save-disk-backup', jsonString),
  loadDiskBackup: () => ipcRenderer.invoke('load-disk-backup'),
  getStoragePath: () => ipcRenderer.invoke('get-storage-path'),
  updateGlobalHotkey: (hotkey) => ipcRenderer.invoke('update-global-hotkey', hotkey),
  saveSettingsDisk: (settings) => ipcRenderer.invoke('save-settings-disk', settings),
  loadSettingsDisk: () => ipcRenderer.invoke('load-settings-disk')
});
