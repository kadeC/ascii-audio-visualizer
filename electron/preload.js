'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktopApp', {
  isElectron: true,
  platform: process.platform,
  requestMicAccess: () => ipcRenderer.invoke('audio:request-mic-access'),
});
