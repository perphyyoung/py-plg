export interface SymbolIcon {
  codePoint: string;
  glyph: string;
  name: string;
}

/** 常用 SF Symbols 图标：码点对应 SF-SYMBOLS4.TTF 的字形 */
export const SYMBOL_ICONS: readonly SymbolIcon[] = [
  { codePoint: "EB46", glyph: "\uEB46", name: "展开" },
];
