export type ThemeMode = "light" | "dark";

/** system 表示未手动选择，跟随系统外观 */
export type ThemePreference = ThemeMode | "system";

export const THEME_STORAGE_KEY = "plg:theme";

export interface ThemeStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export type ThemeStorageErrorReporter = (message: string) => void;

export function isThemeMode(value: unknown): value is ThemeMode {
  return value === "light" || value === "dark";
}

export function parseThemePreference(value: string | null): ThemePreference {
  return isThemeMode(value) ? value : "system";
}

export function resolveThemeMode(preference: ThemePreference, systemDark: boolean): ThemeMode {
  if (preference === "system") return systemDark ? "dark" : "light";
  return preference;
}

export function toggleThemeMode(current: ThemeMode): ThemeMode {
  return current === "dark" ? "light" : "dark";
}

export function loadThemePreference(
  storage: ThemeStorage,
  onError?: ThemeStorageErrorReporter,
): ThemePreference {
  try {
    return parseThemePreference(storage.getItem(THEME_STORAGE_KEY));
  } catch (error) {
    onError?.(`[theme] 读取主题偏好失败：${describeError(error)}`);
    return "system";
  }
}

export function saveThemePreference(
  storage: ThemeStorage,
  mode: ThemeMode,
  onError?: ThemeStorageErrorReporter,
): void {
  try {
    storage.setItem(THEME_STORAGE_KEY, mode);
  } catch (error) {
    onError?.(`[theme] 保存主题偏好失败：${describeError(error)}`);
  }
}

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
