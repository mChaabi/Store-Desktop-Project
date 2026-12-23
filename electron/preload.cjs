const { contextBridge, ipcRenderer } = require('electron');

const listen = (channel, callback) => {
  const handler = (_event, data) => callback(data);
  ipcRenderer.on(channel, handler);
  return () => ipcRenderer.removeListener(channel, handler);
};

contextBridge.exposeInMainWorld('veloura', {
  login: (email, password) => ipcRenderer.invoke('login', { email, password }),
  logout: () => ipcRenderer.invoke('logout'),
  request: (method, path, body) => ipcRenderer.invoke('request', { method, path, body }),
  onStock: callback => listen('stock', callback),
  onLive: callback => listen('live', callback)
});