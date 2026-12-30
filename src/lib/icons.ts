export type SymbolIconTone = "success" | "warning" | "error";

export interface SymbolIcon {
  codePoint: string;
  glyph: string;
  name: string;
  /** 状态图标按 toast 级别取 HIG 语义色；不设表示普通图标（白色 + info toast） */
  tone?: SymbolIconTone;
}

/** 常用 SF Symbols 图标：码点对应 SF-SYMBOLS4.TTF 的字形，按码点升序排列 */
export const SYMBOL_ICONS: readonly SymbolIcon[] = [
  { codePoint: "EB3A", glyph: "\uEB3A", name: "EB3A" },
  { codePoint: "EB46", glyph: "\uEB46", name: "展开" },
  { codePoint: "EBCE", glyph: "\uEBCE", name: "成功", tone: "success" },
  { codePoint: "EC07", glyph: "\uEC07", name: "错误", tone: "error" },
  { codePoint: "EC10", glyph: "\uEC10", name: "警告", tone: "warning" },
];
