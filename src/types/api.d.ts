export interface Api {
  log(level: string, message: string): Promise<void>;
  copyText(text: string): Promise<void>;
}

declare global {
  interface Window {
    api: Api;
  }
}
