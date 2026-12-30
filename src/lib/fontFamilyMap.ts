import template from "../assets/font-family-map-template.toml?raw";
import { parseFontFamilyMap } from "./font";

/** 字体家族中文名映射：构建期内嵌模板，规则与 cdown 的 font_map.rs 一致 */
export const FONT_FAMILY_MAP: Record<string, string> = parseFontFamilyMap(template);
