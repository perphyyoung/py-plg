import {
  appDbStore,
  readDbValue,
  writeDbValue,
  type AppDbStore,
  type DbErrorReporter,
} from "./sqliteStore";

export const VEDITOR_STORE_NAMESPACE = "vditor";
export const VEDITOR_STORE_KEY = "demo";

/** 读取 Vditor 持久化内容：无记录返回 null（使用示例内容），已清空的空串原样返回 */
export function loadVditorContent(
  store: AppDbStore = appDbStore(),
  onError?: DbErrorReporter,
): Promise<string | null> {
  return readDbValue(
    store,
    VEDITOR_STORE_NAMESPACE,
    VEDITOR_STORE_KEY,
    (raw) => raw,
    null,
    "Vditor 内容",
    onError,
  );
}

export function saveVditorContent(
  markdown: string,
  store: AppDbStore = appDbStore(),
  onError?: DbErrorReporter,
): Promise<boolean> {
  return writeDbValue(
    store,
    VEDITOR_STORE_NAMESPACE,
    VEDITOR_STORE_KEY,
    markdown,
    "Vditor 内容",
    onError,
  );
}
