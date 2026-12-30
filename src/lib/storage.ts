/**
 * 本地存储基础设施：集中处理 localStorage 读写、异常上报与校验回退。
 * 功能模块只声明 key、label 与校验规则，不再各自 try/catch。
 */
export const STORAGE_KEY_PREFIX = "plg:";

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export type StorageErrorReporter = (message: string) => void;

/** 默认存储：延迟访问 window.localStorage，避免模块加载时依赖浏览器环境 */
export const appStorage: KeyValueStorage = {
  getItem(key) {
    return window.localStorage.getItem(key);
  },
  setItem(key, value) {
    window.localStorage.setItem(key, value);
  },
};

/** 默认错误上报：渲染进程写日志；无 window.api 的环境（单测）回退 console.warn */
export function reportStorageError(message: string): void {
  if (typeof window !== "undefined" && window.api) {
    void window.api.log("warn", message);
    return;
  }
  console.warn(message);
}

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** 读取：parse 校验/转换失败或存储抛异常时回退 fallback 并上报 */
export function readStoredValue<T>(
  storage: KeyValueStorage,
  key: string,
  parse: (raw: string | null) => T,
  fallback: T,
  label: string,
  onError?: StorageErrorReporter,
): T {
  try {
    return parse(storage.getItem(key));
  } catch (error) {
    (onError ?? reportStorageError)(`[storage] 读取${label}失败：${describeError(error)}`);
    return fallback;
  }
}

export function writeStoredValue(
  storage: KeyValueStorage,
  key: string,
  value: string,
  label: string,
  onError?: StorageErrorReporter,
): void {
  try {
    storage.setItem(key, value);
  } catch (error) {
    (onError ?? reportStorageError)(`[storage] 保存${label}失败：${describeError(error)}`);
  }
}

export interface PersistedValueOptions<T extends string> {
  key: string;
  label: string;
  /** 把原始值转成合法值；非法值由 parse 自行回退 */
  parse: (raw: string | null) => T;
  fallback: T;
}

export interface PersistedValue<T extends string> {
  readonly key: string;
  load(storage?: KeyValueStorage, onError?: StorageErrorReporter): T;
  save(value: T, storage?: KeyValueStorage, onError?: StorageErrorReporter): void;
}

/** 生成某一存储项的 load/save；storage 与 onError 缺省走 appStorage 与日志上报 */
export function createPersistedValue<T extends string>(
  options: PersistedValueOptions<T>,
): PersistedValue<T> {
  return {
    key: options.key,
    load(storage = appStorage, onError) {
      return readStoredValue(
        storage,
        options.key,
        options.parse,
        options.fallback,
        options.label,
        onError,
      );
    },
    save(value, storage = appStorage, onError) {
      writeStoredValue(storage, options.key, value, options.label, onError);
    },
  };
}
