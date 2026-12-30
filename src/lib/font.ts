/**
 * 字体家族选择的纯逻辑与系统字体枚举（移植自 paim 的 utils/font.ts，去掉字号与持久化）。
 *
 * - 字体家族中文名映射模板在构建期内嵌（`font-family-map-template.toml?raw`），
 *   解析规则与 cdown `src-tauri/src/infra/font_map.rs` 一致：逐行解析，坏行跳过。
 * - 本机字体枚举走 Local Font Access API（`window.queryLocalFonts()`，Chromium 104+），
 *   需要用户手势触发；不可用/被拒/枚举为空时回退常用字体候选表。
 */

/** 家族名长度上限：字体名不会很长，超长视为异常值 */
const FONT_FAMILY_MAX_LEN = 64;

/** 默认字体栈：未设置字体家族时的回退 */
export const DEFAULT_FONT_STACK =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Microsoft YaHei", "PingFang SC", sans-serif';

/** 回退候选：无法枚举本机字体时至少给出常用中文字体 */
export const FALLBACK_FONT_FAMILIES = [
  "Microsoft YaHei",
  "Microsoft YaHei UI",
  "SimHei",
  "SimSun",
  "KaiTi",
  "Segoe UI",
  "Arial",
];

/**
 * 字体家族名清洗：先剥掉引号，再取开头的合法片段（中英文、数字与 `.` `_` `-` 空格），
 * 遇到第一个非法字符即截断并限长；避免 `;` 等字符把 font-family 打崩。
 */
export function sanitizeFontFamily(name: string): string {
  const unquoted = name.replace(/["']/g, "").trim();
  const lead = unquoted.match(/^[\p{L}\p{N} ._-]+/u);
  return (lead?.[0] ?? "").trim().slice(0, FONT_FAMILY_MAX_LEN);
}

/** 拼出 CSS font-family 值：用户字体在前，默认栈兜底（字体被卸载也不破版） */
export function buildFontFamilyValue(family: string): string {
  const safe = sanitizeFontFamily(family);
  return safe ? `"${safe}", ${DEFAULT_FONT_STACK}` : DEFAULT_FONT_STACK;
}

/** 显示名：有中文映射 → `中文名 (English)`，否则原样 */
export function displayFontFamily(family: string, map: Record<string, string>): string {
  const cn = family ? map[family] : "";
  return cn ? `${cn} (${family})` : family;
}

/** 搜索文本：中文名与英文族名都要能被搜到，否则用户搜「雅黑」搜不到 Microsoft YaHei */
export function fontFamilySearchText(family: string, map: Record<string, string>): string {
  const cn = map[family];
  return cn ? `${family} ${cn}` : family;
}

/** 逐行解析 "英文族名" = "中文名"：注释、空行与不规范行跳过（与 font_map.rs 一致） */
export function parseFontFamilyMap(content: string): Record<string, string> {
  const map: Record<string, string> = {};
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const sep = line.indexOf("=");
    if (sep < 0) continue;
    const key = line.slice(0, sep).trim().replace(/^"|"$/g, "").trim();
    const value = line
      .slice(sep + 1)
      .trim()
      .replace(/^"|"$/g, "")
      .trim();
    if (key && value) map[key] = value;
  }
  return map;
}

/** 字体过滤：中英文同时匹配，大小写不敏感 */
export function filterFontFamilies(
  options: string[],
  query: string,
  map: Record<string, string>,
): string[] {
  const q = query.trim().toLowerCase();
  if (!q) return options;
  return options.filter((f) => fontFamilySearchText(f, map).toLowerCase().includes(q));
}

export type FontListStatus = "ok" | "unsupported" | "unreadable";

export interface SystemFontsResult {
  families: string[];
  status: FontListStatus;
  /** 失败原因摘要（status 非 ok 时给出）：用于提示与日志排查 */
  detail: string;
}

interface LocalFont {
  family: string;
}

type FontAwareWindow = Window & {
  queryLocalFonts?: () => Promise<LocalFont[]>;
};

/** 去重 + 排序：queryLocalFonts 按 style 返回，同一 family 会出现多次 */
function normalizeFontList(list: LocalFont[]): string[] {
  const families = new Set<string>();
  for (const font of list) {
    const name = sanitizeFontFamily(font?.family ?? "");
    if (name) families.add(name);
  }
  return [...families].toSorted((a, b) => a.localeCompare(b, "zh"));
}

async function fallbackResult(detail: string): Promise<SystemFontsResult> {
  return {
    families: [...FALLBACK_FONT_FAMILIES],
    status: "unreadable",
    detail: `${detail}；权限状态=${await fontPermissionState()}`,
  };
}

/** 读取本机字体家族名；失败时返回回退候选表并说明原因 */
export async function loadSystemFonts(): Promise<SystemFontsResult> {
  const w = globalThis.window as FontAwareWindow | undefined;
  if (!w?.queryLocalFonts) {
    return {
      families: [...FALLBACK_FONT_FAMILIES],
      status: "unsupported",
      detail: "window.queryLocalFonts 不存在",
    };
  }
  try {
    const families = normalizeFontList(await w.queryLocalFonts());
    if (families.length) return { families, status: "ok", detail: "" };
    return fallbackResult("枚举到 0 个字体家族");
  } catch (e) {
    const err = e as { name?: string; message?: string };
    return fallbackResult(`${err?.name ?? "Error"}: ${err?.message ?? String(e)}`);
  }
}

/** 查询 local-fonts 权限状态；Permissions API 不支持该名字时返回失败原因（仅用于排查） */
async function fontPermissionState(): Promise<string> {
  try {
    const status = await navigator.permissions.query({ name: "local-fonts" as PermissionName });
    return status.state;
  } catch (e) {
    return `查询失败(${(e as { name?: string })?.name ?? "Error"})`;
  }
}
