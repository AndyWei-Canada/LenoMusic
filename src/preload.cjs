const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("leno", {
  downloadTrack: (track) => ipcRenderer.invoke("download-track", track)
});
