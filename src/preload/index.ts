import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('api', {
  getConfig: () => ipcRenderer.invoke('get-config'),
  downloadMedia: (url: string, id: string) => ipcRenderer.invoke('download-media', url, id)
});
