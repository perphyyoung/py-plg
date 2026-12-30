import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("api", {
  log: (level: string, message: string): Promise<void> =>
    ipcRenderer.invoke("log:renderer", level, message),
  copyText: (text: string): Promise<void> => ipcRenderer.invoke("clipboard:write", text),
});
