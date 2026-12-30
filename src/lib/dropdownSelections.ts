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
export const ALL_FONT_RECENT_KEY = `${STORAGE_KEY_PREFIX}font-all-recent`;
export const MONO_FONT_RECENT_KEY = `${STORAGE_KEY_PREFIX}font-mono-recent`;

/** 最近使用字体最多保留的条数 */
export const MAX_RECENT_FONTS = 5;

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

/** 解析最近使用字体：非法 JSON 回退空数组；逐项清洗、去重并截断为最多 5 项 */
export function parseRecentFonts(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const result: string[] = [];
    for (const item of parsed) {
      if (typeof item !== "string") continue;
      const family = sanitizeFontFamily(item);
      if (family && !result.includes(family)) result.push(family);
      if (result.length >= MAX_RECENT_FONTS) break;
    }
    return result;
  } catch {
    return [];
  }
}

/** 记录一次字体选择：移到最前、去重并截断为最多 5 项 */
export function pushRecentFont(list: readonly string[], family: string): string[] {
  const safe = sanitizeFontFamily(family);
  if (!safe) return [...list];
  return [safe, ...list.filter((item) => item !== safe)].slice(0, MAX_RECENT_FONTS);
}

/** 从最近使用中移除某个字体 */
export function removeRecentFont(list: readonly string[], family: string): string[] {
  const safe = sanitizeFontFamily(family);
  if (!safe) return [...list];
  return list.filter((item) => item !== safe);
}

function loadRecentFonts(
  storage: KeyValueStorage,
  key: string,
  label: string,
  onError?: StorageErrorReporter,
): string[] {
  return readStoredValue(storage, key, parseRecentFonts, [], label, onError);
}

function saveRecentFonts(
  list: readonly string[],
  storage: KeyValueStorage,
  key: string,
  label: string,
  onError?: StorageErrorReporter,
): void {
  writeStoredValue(storage, key, JSON.stringify(list), label, onError);
}

export function loadAllFontRecent(
  storage: KeyValueStorage = appStorage,
  onError?: StorageErrorReporter,
): string[] {
  return loadRecentFonts(storage, ALL_FONT_RECENT_KEY, "全部字体最近使用", onError);
}

export function saveAllFontRecent(
  list: readonly string[],
  storage: KeyValueStorage = appStorage,
  onError?: StorageErrorReporter,
): void {
  saveRecentFonts(list, storage, ALL_FONT_RECENT_KEY, "全部字体最近使用", onError);
}

export function loadMonoFontRecent(
  storage: KeyValueStorage = appStorage,
  onError?: StorageErrorReporter,
): string[] {
  return loadRecentFonts(storage, MONO_FONT_RECENT_KEY, "等宽字体最近使用", onError);
}

export function saveMonoFontRecent(
  list: readonly string[],
  storage: KeyValueStorage = appStorage,
  onError?: StorageErrorReporter,
): void {
  saveRecentFonts(list, storage, MONO_FONT_RECENT_KEY, "等宽字体最近使用", onError);
}
