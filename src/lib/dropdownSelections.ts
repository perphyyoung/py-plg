/**
 * 下拉框选择持久化：第 1 节可搜索下拉框、第 2 节全部字体与等宽字体两个面板的选择。
 * 与主题/当前展示项一致，写 localStorage（Chromium 数据落在应用数据目录）；读写异常不抛出，交给上报。
 */
import { sanitizeFontFamily } from "./font";

export interface SelectionStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export type StorageErrorReporter = (message: string) => void;

export const SEARCHABLE_DROPDOWN_SELECTED_KEY = "plg:dropdown-selected";
export const ALL_FONT_SELECTED_KEY = "plg:font-all-selected";
export const MONO_FONT_SELECTED_KEY = "plg:font-mono-selected";

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** 读取可搜索下拉框的已选值：不在当前候选项里视为失效，回退空串 */
export function loadSearchableDropdownSelected(
  storage: SelectionStorage,
  options: readonly string[],
  onError?: StorageErrorReporter,
): string {
  try {
    const value = storage.getItem(SEARCHABLE_DROPDOWN_SELECTED_KEY) ?? "";
    return options.includes(value) ? value : "";
  } catch (error) {
    onError?.(`[dropdown] 读取已选项失败：${describeError(error)}`);
    return "";
  }
}

export function saveSearchableDropdownSelected(
  storage: SelectionStorage,
  value: string,
  onError?: StorageErrorReporter,
): void {
  try {
    storage.setItem(SEARCHABLE_DROPDOWN_SELECTED_KEY, value);
  } catch (error) {
    onError?.(`[dropdown] 保存已选项失败：${describeError(error)}`);
  }
}

function loadFontFamilyValue(
  storage: SelectionStorage,
  key: string,
  label: string,
  onError?: StorageErrorReporter,
): string {
  try {
    return sanitizeFontFamily(storage.getItem(key) ?? "");
  } catch (error) {
    onError?.(`[dropdown] 读取${label}字体失败：${describeError(error)}`);
    return "";
  }
}

function saveFontFamilyValue(
  storage: SelectionStorage,
  key: string,
  label: string,
  value: string,
  onError?: StorageErrorReporter,
): void {
  try {
    storage.setItem(key, sanitizeFontFamily(value));
  } catch (error) {
    onError?.(`[dropdown] 保存${label}字体失败：${describeError(error)}`);
  }
}

export function loadAllFontFamilySelection(
  storage: SelectionStorage,
  onError?: StorageErrorReporter,
): string {
  return loadFontFamilyValue(storage, ALL_FONT_SELECTED_KEY, "全部字体", onError);
}

export function saveAllFontFamilySelection(
  storage: SelectionStorage,
  value: string,
  onError?: StorageErrorReporter,
): void {
  saveFontFamilyValue(storage, ALL_FONT_SELECTED_KEY, "全部字体", value, onError);
}

export function loadMonoFontFamilySelection(
  storage: SelectionStorage,
  onError?: StorageErrorReporter,
): string {
  return loadFontFamilyValue(storage, MONO_FONT_SELECTED_KEY, "等宽", onError);
}

export function saveMonoFontFamilySelection(
  storage: SelectionStorage,
  value: string,
  onError?: StorageErrorReporter,
): void {
  saveFontFamilyValue(storage, MONO_FONT_SELECTED_KEY, "等宽", value, onError);
}
