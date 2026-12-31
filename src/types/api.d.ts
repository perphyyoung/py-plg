export interface StoreApi {
  get(namespace: string, key: string): Promise<string | null>;
  set(namespace: string, key: string, value: string): Promise<void>;
  delete(namespace: string, key: string): Promise<void>;
}

export interface Api {
  log(level: string, message: string): Promise<void>;
  copyText(text: string): Promise<void>;
  store: StoreApi;
}

declare global {
  interface Window {
    api: Api;
  }
}
