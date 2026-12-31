/**
 * SQLite 存储基础设施（渲染进程侧）：经 IPC 调主进程 kv_store，
 * 集中处理异步读写、校验回退与错误上报。
 */
export interface AppDbStore {
  get(namespace: string, key: string): Promise<string | null>;
  set(namespace: string, key: string, value: string): Promise<void>;
  delete(namespace: string, key: string): Promise<void>;
}

export type DbErrorReporter = (message: string) => void;

/** 默认存储：延迟访问 window.api.store，避免模块加载时依赖浏览器环境 */
export function appDbStore(): AppDbStore {
  return window.api.store;
}

/** 默认错误上报：渲染进程写日志；无 window.api 的环境（单测）回退 console.warn */
export function reportDbError(message: string): void {
  if (typeof window !== "undefined" && window.api) {
    void window.api.log("warn", message);
    return;
  }
  console.warn(message);
}

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** 读取：解析/校验失败或 IPC 抛异常时回退 fallback 并上报 */
export async function readDbValue<T>(
  store: AppDbStore,
  namespace: string,
  key: string,
  parse: (raw: string | null) => T,
  fallback: T,
  label: string,
  onError?: DbErrorReporter,
): Promise<T> {
  try {
    return parse(await store.get(namespace, key));
  } catch (error) {
    (onError ?? reportDbError)(`[sqlite] 读取${label}失败：${describeError(error)}`);
    return fallback;
  }
}

export async function writeDbValue(
  store: AppDbStore,
  namespace: string,
  key: string,
  value: string,
  label: string,
  onError?: DbErrorReporter,
): Promise<boolean> {
  try {
    await store.set(namespace, key, value);
    return true;
  } catch (error) {
    (onError ?? reportDbError)(`[sqlite] 保存${label}失败：${describeError(error)}`);
    return false;
  }
}

export async function removeDbValue(
  store: AppDbStore,
  namespace: string,
  key: string,
  label: string,
  onError?: DbErrorReporter,
): Promise<boolean> {
  try {
    await store.delete(namespace, key);
    return true;
  } catch (error) {
    (onError ?? reportDbError)(`[sqlite] 删除${label}失败：${describeError(error)}`);
    return false;
  }
}
