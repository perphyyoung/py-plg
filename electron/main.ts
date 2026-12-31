import { app, BrowserWindow, clipboard, ipcMain, Menu, shell } from "electron";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { closeDatabase, DATABASE_FILE_NAME, initDatabase } from "./database";
import { deleteKvValue, getKvValue, setKvValue } from "./kvStore";
import { log, logPath } from "./logger";

const devUrl = process.env["ELECTRON_RENDERER_URL"];
const dataDirOverride = process.env["PLG_DATA_DIR"];

/** dev 写项目根 plg-data；e2e 通过 PLG_DATA_DIR 隔离；release 用 userData */
function dataRoot(): string {
  if (dataDirOverride) return dataDirOverride;
  return devUrl ? join(app.getAppPath(), "plg-data") : app.getPath("userData");
}

/* localStorage 等 Chromium 数据跟着应用数据目录走：e2e 与 dev 都不污染真实用户配置 */
if (dataDirOverride || devUrl) {
  mkdirSync(dataRoot(), { recursive: true });
  app.setPath("userData", dataRoot());
}

const LOG_LEVELS = new Set(["error", "warn", "info", "debug"]);

ipcMain.handle("log:renderer", (_event, level: unknown, message: unknown): void => {
  if (typeof level !== "string" || !LOG_LEVELS.has(level)) throw new Error("无效日志级别");
  if (typeof message !== "string") throw new Error("无效日志内容");
  log[level as "error" | "warn" | "info" | "debug"](`[renderer] ${message}`);
});

/** 渲染进程复制文本到系统剪贴板（如右键菜单「复制名称」） */
ipcMain.handle("clipboard:write", (_event, text: unknown): void => {
  if (typeof text !== "string") {
    log.warn("[ipc clipboard:write] 忽略非字符串内容");
    return;
  }
  clipboard.writeText(text);
});

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** 主进程 SQLite 通用键值存储 IPC（渲染进程经 preload 的 window.api.store 调用） */
function registerStoreIpc(): void {
  ipcMain.handle("store:get", (_event, namespace: unknown, key: unknown): string | null => {
    try {
      return getKvValue(namespace, key);
    } catch (error) {
      log.warn(`[ipc store:get] ${describeError(error)}`);
      throw error;
    }
  });
  ipcMain.handle("store:set", (_event, namespace: unknown, key: unknown, value: unknown): void => {
    try {
      setKvValue(namespace, key, value);
    } catch (error) {
      log.warn(`[ipc store:set] ${describeError(error)}`);
      throw error;
    }
  });
  ipcMain.handle("store:delete", (_event, namespace: unknown, key: unknown): void => {
    try {
      deleteKvValue(namespace, key);
    } catch (error) {
      log.warn(`[ipc store:delete] ${describeError(error)}`);
      throw error;
    }
  });
}

function appIconPath(): string {
  // dev 读项目根 resources；打包后 extraResources 把它复制到 resourcesPath 顶层
  return devUrl
    ? join(app.getAppPath(), "resources/icon.png")
    : join(process.resourcesPath, "icon.png");
}

function createWindow(): void {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    title: "plg",
    icon: appIconPath(),
    backgroundColor: "#0b0d12",
    webPreferences: {
      preload: join(app.getAppPath(), "out/preload/preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  Menu.setApplicationMenu(null);

  if (devUrl) {
    void win.loadURL(devUrl);
  } else {
    void win.loadFile(join(app.getAppPath(), "out/renderer/index.html"));
  }

  win.webContents.on("preload-error", (_event, preloadPath, error) => {
    log.error(`[preload] ${preloadPath} ${error.message}`);
  });
  win.webContents.on("render-process-gone", (_event, details) => {
    log.error(`[renderer gone] reason=${details.reason} exitCode=${details.exitCode}`);
  });
  win.webContents.setWindowOpenHandler(({ url }) => {
    void shell.openExternal(url);
    return { action: "deny" };
  });
}

app.whenReady().then(() => {
  log.info(
    `[start] electron=${process.versions.electron} node=${process.versions.node} ` +
      `data=${dataRoot()} log=${logPath}`,
  );
  initDatabase(join(dataRoot(), DATABASE_FILE_NAME));
  registerStoreIpc();
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("will-quit", () => {
  closeDatabase();
  log.debug("[quit] 应用退出");
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
