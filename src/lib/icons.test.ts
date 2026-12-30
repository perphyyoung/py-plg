import { describe, expect, it } from "vitest";
import { SYMBOL_ICONS } from "./icons";

describe("常用图标注册表", () => {
  it("码点为 4 位十六进制且唯一", () => {
    const codePoints = SYMBOL_ICONS.map((icon) => icon.codePoint);
    expect(new Set(codePoints).size).toBe(codePoints.length);
    for (const codePoint of codePoints) {
      expect(codePoint).toMatch(/^[0-9A-F]{4}$/);
    }
  });

  it("按码点升序排列", () => {
    const codePoints = SYMBOL_ICONS.map((icon) => icon.codePoint);
    expect(codePoints).toEqual(codePoints.toSorted());
  });

  it("glyph 与码点一致且字段完整", () => {
    for (const icon of SYMBOL_ICONS) {
      expect(icon.glyph).toBe(String.fromCodePoint(parseInt(icon.codePoint, 16)));
      expect(icon.name.length).toBeGreaterThan(0);
    }
  });
});
