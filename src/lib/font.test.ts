import { describe, expect, it } from "vitest";
import template from "../assets/font-family-map-template.toml?raw";
import {
  DEFAULT_FONT_STACK,
  DEFAULT_MONO_FONT_STACK,
  buildFontFamilyValue,
  buildMonoFontFamilyValue,
  displayFontFamily,
  filterFontFamilies,
  isMonoFamily,
  parseFontFamilyMap,
  sanitizeFontFamily,
} from "./font";

describe("parseFontFamilyMap", () => {
  it("跳过注释、空行与不规范行，容忍未加引号的键", () => {
    const map = parseFontFamilyMap(
      '# 注释\n\n"Microsoft YaHei" = "微软雅黑"\n没有等号的行\n= "无键"\nSimSun = "宋体"\n',
    );
    expect(map).toEqual({ "Microsoft YaHei": "微软雅黑", SimSun: "宋体" });
  });

  it("内嵌模板能解析出中文字体家族名映射", () => {
    const map = parseFontFamilyMap(template);
    expect(map["Microsoft YaHei"]).toBe("微软雅黑");
  });
});

describe("字体家族工具函数", () => {
  it("sanitizeFontFamily 剥引号并截断非法字符", () => {
    expect(sanitizeFontFamily('"Microsoft YaHei"')).toBe("Microsoft YaHei");
    expect(sanitizeFontFamily('"Arial";color:red')).toBe("Arial");
    expect(sanitizeFontFamily("   ")).toBe("");
  });

  it("buildFontFamilyValue 拼上默认栈兜底", () => {
    expect(buildFontFamilyValue("KaiTi")).toBe(`"KaiTi", ${DEFAULT_FONT_STACK}`);
    expect(buildFontFamilyValue("")).toBe(DEFAULT_FONT_STACK);
  });

  it("buildMonoFontFamilyValue 拼上等宽默认栈兜底", () => {
    expect(buildMonoFontFamilyValue("Consolas")).toBe(`"Consolas", ${DEFAULT_MONO_FONT_STACK}`);
    expect(buildMonoFontFamilyValue("")).toBe(DEFAULT_MONO_FONT_STACK);
  });

  it("isMonoFamily 名称特征词命中即判等宽", async () => {
    await expect(isMonoFamily("Consolas")).resolves.toBe(true);
    await expect(isMonoFamily("LXGW WenKai Mono")).resolves.toBe(true);
    await expect(isMonoFamily("Cascadia Code")).resolves.toBe(true);
  });

  it("displayFontFamily 有映射时显示 中文名 (English)", () => {
    const map = { "Microsoft YaHei": "微软雅黑" };
    expect(displayFontFamily("Microsoft YaHei", map)).toBe("微软雅黑 (Microsoft YaHei)");
    expect(displayFontFamily("Segoe UI", map)).toBe("Segoe UI");
  });

  it("filterFontFamilies 支持中英文搜索且大小写不敏感", () => {
    const map = { "Microsoft YaHei": "微软雅黑" };
    const options = ["Microsoft YaHei", "KaiTi", "Segoe UI"];
    expect(filterFontFamilies(options, "雅黑", map)).toEqual(["Microsoft YaHei"]);
    expect(filterFontFamilies(options, "yahei", map)).toEqual(["Microsoft YaHei"]);
    expect(filterFontFamilies(options, "  ", map)).toEqual(options);
  });
});
