import {
  STORAGE_KEY_PREFIX,
  createPersistedValue,
  type KeyValueStorage,
  type StorageErrorReporter,
} from "./storage";

export type ShowcaseId =
  | "common-icons"
  | "user-info-card"
  | "logout-button"
  | "searchable-dropdown"
  | "vditor"
  | "tag";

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
  {
    id: "vditor",
    title: "Vditor",
    description: "浏览器端 Markdown 编辑器，支持所见即所得、即时渲染与分屏预览。",
  },
  {
    id: "tag",
    title: "标签",
    description: "展示 paim 标签组件的各种变体：选中态、尺寸、计数、可移除与悬停操作。",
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

export const SELECTED_SHOWCASE_STORAGE_KEY = `${STORAGE_KEY_PREFIX}selected-showcase`;

const selectedShowcase = createPersistedValue<ShowcaseId>({
  key: SELECTED_SHOWCASE_STORAGE_KEY,
  label: "选中项",
  parse: (raw) => resolveShowcaseId(raw),
  fallback: DEFAULT_SHOWCASE_ID,
});

export function loadSelectedShowcase(
  storage?: KeyValueStorage,
  onError?: StorageErrorReporter,
): ShowcaseId {
  return selectedShowcase.load(storage, onError);
}

export function saveSelectedShowcase(
  id: ShowcaseId,
  storage?: KeyValueStorage,
  onError?: StorageErrorReporter,
): void {
  selectedShowcase.save(id, storage, onError);
}
