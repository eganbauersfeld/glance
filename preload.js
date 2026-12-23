// The only bridge between the page and Windows: save, print, and files opened from Explorer.
const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('glance', {
  save: (filename, data) => ipcRenderer.invoke('save', { filename, data }),
  saveTo: (filePath, data) => ipcRenderer.invoke('save-to', { filePath, data }),
  confirm: (message, detail, buttons) => ipcRenderer.invoke('confirm', { message, detail, buttons }),
  print: () => ipcRenderer.invoke('print'),
  // Where on disk a picked or dropped file lives ('' if it didn't come from disk).
  pathFor: (file) => { try { return webUtils.getPathForFile(file) || ''; } catch { return ''; } },
  onOpenFiles: (cb) => ipcRenderer.on('open-files', (_e, files, fromShell) => cb(files, fromShell)),
  ready: () => ipcRenderer.send('ready'),
});
