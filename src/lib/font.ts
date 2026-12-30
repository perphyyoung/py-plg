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

/** 等宽默认字体栈：未设置等宽字体家族时的回退 */
export const DEFAULT_MONO_FONT_STACK = '"Monaco", "Menlo", "Consolas", "Courier New", monospace';

/** 回退候选：无法枚举本机字体时至少给出常用中英文与等宽字体 */
export const FALLBACK_FONT_FAMILIES = [
  "Microsoft YaHei",
  "Microsoft YaHei UI",
  "SimHei",
  "SimSun",
  "KaiTi",
  "Segoe UI",
  "Arial",
  "Consolas",
  "Courier New",
  "Cascadia Code",
  "JetBrains Mono",
  "Fira Code",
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

/** 拼出等宽 CSS font-family 值：用户等宽字体在前，等宽默认栈兜底 */
export function buildMonoFontFamilyValue(family: string): string {
  const safe = sanitizeFontFamily(family);
  return safe ? `"${safe}", ${DEFAULT_MONO_FONT_STACK}` : DEFAULT_MONO_FONT_STACK;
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

/** 等宽字体家族名特征词：命中即判等宽，不依赖渲染 */
const MONO_KEYWORDS = [
  "Mono",
  "Menlo",
  "Consolas",
  "Courier",
  "Code",
  "Console",
  "JetBrains",
  "Fira",
  "Cascadia",
  "Term",
];

const monoCache = new Map<string, boolean>();

/**
 * 等宽判定（移植自 chat-manager）：名称关键词命中直接判等宽；否则预加载字体后
 * canvas 采样 i/W/0/l 宽度，全部相等才判等宽（官方无 API，FontFaceSet.check 不可用）。
 */
export async function isMonoFamily(family: string): Promise<boolean> {
  if (MONO_KEYWORDS.some((keyword) => family.includes(keyword))) return true;
  const cached = monoCache.get(family);
  if (cached !== undefined) return cached;
  await document.fonts.load(`16px "${family}"`).catch(() => undefined);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return false;
  ctx.font = `16px "${family}"`;
  const widths = ["i", "W", "0", "l"].map((char) => ctx.measureText(char).width);
  const mono = widths.every((width) => width === widths[0]);
  monoCache.set(family, mono);
  return mono;
}

export interface FontListData {
  /** 全部候选 family 名（枚举成功为字母序，回退为候选表顺序） */
  families: string[];
  /** 与 families 逐项对齐：是否等宽 */
  monoFlags: boolean[];
  status: FontListStatus;
  /** 失败原因摘要（status 非 ok 时给出）：用于提示与日志排查 */
  detail: string;
}

async function buildFontList(): Promise<FontListData> {
  let families: string[];
  let status: FontListStatus;
  let detail: string;

  const w = globalThis.window as FontAwareWindow | undefined;
  if (!w?.queryLocalFonts) {
    families = [...FALLBACK_FONT_FAMILIES];
    status = "unsupported";
    detail = "window.queryLocalFonts 不存在";
  } else {
    try {
      const list = normalizeFontList(await w.queryLocalFonts());
      if (list.length) {
        families = list;
        status = "ok";
        detail = "";
      } else {
        families = [...FALLBACK_FONT_FAMILIES];
        status = "unreadable";
        detail = `枚举到 0 个字体家族；权限状态=${await fontPermissionState()}`;
      }
    } catch (e) {
      const err = e as { name?: string; message?: string };
      families = [...FALLBACK_FONT_FAMILIES];
      status = "unreadable";
      detail = `${err?.name ?? "Error"}: ${err?.message ?? String(e)}；权限状态=${await fontPermissionState()}`;
    }
  }

  // 并行判定等宽性（含字体预加载），与 families 顺序逐项对齐
  const monoFlags = await Promise.all(families.map((family) => isMonoFamily(family)));
  return { families, monoFlags, status, detail };
}

let fontListPromise: Promise<FontListData> | null = null;

/** 加载本机字体列表（单例）：两个子面板共享同一次枚举与授权，必须由用户手势触发 */
export function loadFontList(): Promise<FontListData> {
  fontListPromise ??= buildFontList();
  return fontListPromise;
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
