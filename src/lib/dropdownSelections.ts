/**
 * 下拉框选择持久化：第 1 节可搜索下拉框、第 2 节全部字体与等宽字体两个面板的选择。
 * 读写、异常上报与回退统一走 storage 基础设施。
 */
import { sanitizeFontFamily } from "./font";
import {
  STORAGE_KEY_PREFIX,
  appStorage,
  createPersistedValue,
  readStoredValue,
  writeStoredValue,
  type KeyValueStorage,
  type StorageErrorReporter,
} from "./storage";

export const SEARCHABLE_DROPDOWN_SELECTED_KEY = `${STORAGE_KEY_PREFIX}dropdown-selected`;
export const ALL_FONT_SELECTED_KEY = `${STORAGE_KEY_PREFIX}font-all-selected`;
export const MONO_FONT_SELECTED_KEY = `${STORAGE_KEY_PREFIX}font-mono-selected`;

/** 读取可搜索下拉框的已选值：不在当前候选项里视为失效，回退空串 */
export function loadSearchableDropdownSelected(
  options: readonly string[],
  storage: KeyValueStorage = appStorage,
  onError?: StorageErrorReporter,
): string {
  return readStoredValue(
    storage,
    SEARCHABLE_DROPDOWN_SELECTED_KEY,
    (raw) => {
      const value = raw ?? "";
      return options.includes(value) ? value : "";
    },
    "",
    "下拉框已选项",
    onError,
  );
}

export function saveSearchableDropdownSelected(
  value: string,
  storage: KeyValueStorage = appStorage,
  onError?: StorageErrorReporter,
): void {
  writeStoredValue(storage, SEARCHABLE_DROPDOWN_SELECTED_KEY, value, "下拉框已选项", onError);
}

const allFontValue = createPersistedValue({
  key: ALL_FONT_SELECTED_KEY,
  label: "全部字体家族",
  parse: (raw) => sanitizeFontFamily(raw ?? ""),
  fallback: "",
});

const monoFontValue = createPersistedValue({
  key: MONO_FONT_SELECTED_KEY,
  label: "等宽字体家族",
  parse: (raw) => sanitizeFontFamily(raw ?? ""),
  fallback: "",
});

export function loadAllFontFamilySelection(
  storage?: KeyValueStorage,
  onError?: StorageErrorReporter,
): string {
  return allFontValue.load(storage, onError);
}

export function saveAllFontFamilySelection(
  value: string,
  storage?: KeyValueStorage,
  onError?: StorageErrorReporter,
): void {
  allFontValue.save(sanitizeFontFamily(value), storage, onError);
}

export function loadMonoFontFamilySelection(
  storage?: KeyValueStorage,
  onError?: StorageErrorReporter,
): string {
  return monoFontValue.load(storage, onError);
}

export function saveMonoFontFamilySelection(
  value: string,
  storage?: KeyValueStorage,
  onError?: StorageErrorReporter,
): void {
  monoFontValue.save(sanitizeFontFamily(value), storage, onError);
}
