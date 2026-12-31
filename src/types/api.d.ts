export interface StoreApi {
  get(namespace: string, key: string): Promise<string | null>;
  set(namespace: string, key: string, value: string): Promise<void>;
  delete(namespace: string, key: string): Promise<void>;
}

export interface Api {
  launch: {
    /** 以 E2E=1 启动（e2e 测试与 playwright-cli 调试）：动效默认关闭 */
    e2e: boolean;
  };
  log(level: string, message: string): Promise<void>;
  copyText(text: string): Promise<void>;
  store: StoreApi;
}

declare global {
  interface Window {
    api: Api;
  }
}
