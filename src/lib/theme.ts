import {
  STORAGE_KEY_PREFIX,
  createPersistedValue,
  type KeyValueStorage,
  type StorageErrorReporter,
} from "./storage";

export type ThemeMode = "light" | "dark";

/** system 表示未手动选择，跟随系统外观 */
export type ThemePreference = ThemeMode | "system";

export const THEME_STORAGE_KEY = `${STORAGE_KEY_PREFIX}theme`;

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

const themePreference = createPersistedValue<ThemePreference>({
  key: THEME_STORAGE_KEY,
  label: "主题偏好",
  parse: parseThemePreference,
  fallback: "system",
});

export function loadThemePreference(
  storage?: KeyValueStorage,
  onError?: StorageErrorReporter,
): ThemePreference {
  return themePreference.load(storage, onError);
}

export function saveThemePreference(
  mode: ThemeMode,
  storage?: KeyValueStorage,
  onError?: StorageErrorReporter,
): void {
  themePreference.save(mode, storage, onError);
}
