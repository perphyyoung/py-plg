import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("api", {
  launch: {
    e2e: process.env["E2E"] === "1",
  },
  log: (level: string, message: string): Promise<void> =>
    ipcRenderer.invoke("log:renderer", level, message),
  copyText: (text: string): Promise<void> => ipcRenderer.invoke("clipboard:write", text),
  store: {
    get: (namespace: string, key: string): Promise<string | null> =>
      ipcRenderer.invoke("store:get", namespace, key),
    set: (namespace: string, key: string, value: string): Promise<void> =>
      ipcRenderer.invoke("store:set", namespace, key, value),
    delete: (namespace: string, key: string): Promise<void> =>
      ipcRenderer.invoke("store:delete", namespace, key),
  },
});
