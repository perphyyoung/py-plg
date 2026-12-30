export type ShowcaseId =
  | "common-icons"
  | "user-info-card"
  | "logout-button"
  | "searchable-dropdown";

export interface ShowcaseItem {
  id: ShowcaseId;
  title: string;
  description: string;
}

export const SHOWCASE_ITEMS: readonly ShowcaseItem[] = [
  {
    id: "common-icons",
    title: "常用图标",
    description: "展示常用 SF Symbols 图标。",
  },
  {
    id: "user-info-card",
    title: "卡片",
    description: "展示头像、姓名、职位与联系信息。",
  },
  {
    id: "logout-button",
    title: "按钮",
    description: "点击后给出操作反馈，展示悬停与按压状态。",
  },
  {
    id: "searchable-dropdown",
    title: "下拉框",
    description: "可搜索下拉框：支持按关键字筛选选项，并可一键清除当前筛选。",
  },
];

export const DEFAULT_SHOWCASE_ID: ShowcaseId = SHOWCASE_ITEMS[0].id;

const SHOWCASE_IDS = new Set<string>(SHOWCASE_ITEMS.map((item) => item.id));

export function isShowcaseId(value: unknown): value is ShowcaseId {
  return typeof value === "string" && SHOWCASE_IDS.has(value);
}

/** 非法或缺失的选中项回退到默认第一项 */
export function resolveShowcaseId(value: unknown): ShowcaseId {
  return isShowcaseId(value) ? value : DEFAULT_SHOWCASE_ID;
}

export interface SelectionStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export type StorageErrorReporter = (message: string) => void;

export const SELECTED_SHOWCASE_STORAGE_KEY = "plg:selected-showcase";

export function loadSelectedShowcase(
  storage: SelectionStorage,
  onError?: StorageErrorReporter,
): ShowcaseId {
  try {
    return resolveShowcaseId(storage.getItem(SELECTED_SHOWCASE_STORAGE_KEY));
  } catch (error) {
    onError?.(`[showcase] 读取选中项失败：${describeError(error)}`);
    return DEFAULT_SHOWCASE_ID;
  }
}

export function saveSelectedShowcase(
  storage: SelectionStorage,
  id: ShowcaseId,
  onError?: StorageErrorReporter,
): void {
  try {
    storage.setItem(SELECTED_SHOWCASE_STORAGE_KEY, id);
  } catch (error) {
    onError?.(`[showcase] 保存选中项失败：${describeError(error)}`);
  }
}

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
