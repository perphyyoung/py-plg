import { describe, expect, it } from "vitest";
import {
  ALL_FONT_RECENT_KEY,
  ALL_FONT_SELECTED_KEY,
  MAX_RECENT_FONTS,
  MONO_FONT_RECENT_KEY,
  MONO_FONT_SELECTED_KEY,
  SEARCHABLE_DROPDOWN_SELECTED_KEY,
  loadAllFontFamilySelection,
  loadAllFontRecent,
  loadMonoFontFamilySelection,
  loadMonoFontRecent,
  loadSearchableDropdownSelected,
  parseRecentFonts,
  pushRecentFont,
  removeRecentFont,
  saveAllFontFamilySelection,
  saveAllFontRecent,
  saveMonoFontFamilySelection,
  saveMonoFontRecent,
  saveSearchableDropdownSelected,
} from "./dropdownSelections";
import type { KeyValueStorage } from "./storage";

function memoryStorage(initial: Record<string, string> = {}): KeyValueStorage {
  const store = new Map(Object.entries(initial));
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
  };
}

function failingStorage(): KeyValueStorage {
  return {
    getItem: () => {
      throw new Error("blocked");
    },
    setItem: () => {
      throw new Error("blocked");
    },
  };
}

describe("下拉框选择持久化", () => {
  const options = ["Apple 苹果", "Banana 香蕉"];

  it("可搜索下拉框写入后能读回，失效值回退空串", () => {
    const storage = memoryStorage();
    saveSearchableDropdownSelected("Apple 苹果", storage);
    expect(storage.getItem(SEARCHABLE_DROPDOWN_SELECTED_KEY)).toBe("Apple 苹果");
    expect(loadSearchableDropdownSelected(options, storage)).toBe("Apple 苹果");

    const stale = memoryStorage({ [SEARCHABLE_DROPDOWN_SELECTED_KEY]: "已删除选项" });
    expect(loadSearchableDropdownSelected(options, stale)).toBe("");
  });

  it("字体家族写入前清洗，读取时非法字符同样清洗", () => {
    const storage = memoryStorage();
    saveAllFontFamilySelection('"Microsoft YaHei"', storage);
    expect(storage.getItem(ALL_FONT_SELECTED_KEY)).toBe("Microsoft YaHei");
    expect(loadAllFontFamilySelection(storage)).toBe("Microsoft YaHei");

    saveMonoFontFamilySelection("Arial;color:red", storage);
    expect(storage.getItem(MONO_FONT_SELECTED_KEY)).toBe("Arial");
    expect(loadMonoFontFamilySelection(storage)).toBe("Arial");
  });

  it("存储缺失或抛异常时回退空串并上报", () => {
    const empty = memoryStorage();
    expect(loadAllFontFamilySelection(empty)).toBe("");
    expect(loadMonoFontFamilySelection(empty)).toBe("");
    expect(loadSearchableDropdownSelected(options, empty)).toBe("");

    const messages: string[] = [];
    const broken = failingStorage();
    expect(loadSearchableDropdownSelected(options, broken, (m) => messages.push(m))).toBe("");
    expect(loadAllFontFamilySelection(broken, (m) => messages.push(m))).toBe("");
    saveAllFontFamilySelection("KaiTi", broken, (m) => messages.push(m));
    saveMonoFontFamilySelection("Consolas", broken, (m) => messages.push(m));
    saveSearchableDropdownSelected("Apple 苹果", broken, (m) => messages.push(m));
    expect(messages).toHaveLength(5);
  });

  it("最近使用字体：解析非法值回退空数组，清洗、去重并截断 5 项", () => {
    expect(parseRecentFonts(null)).toEqual([]);
    expect(parseRecentFonts("not json")).toEqual([]);
    expect(parseRecentFonts('[1,"KaiTi","KaiTi","","Arial;color:red"]')).toEqual([
      "KaiTi",
      "Arial",
    ]);
    const many = JSON.stringify(["F1", "F2", "F3", "F4", "F5", "F6"]);
    expect(parseRecentFonts(many)).toEqual(["F1", "F2", "F3", "F4", "F5"]);
    expect(MAX_RECENT_FONTS).toBe(5);
  });

  it("记录最近使用：移到最前、去重、最多 5 项", () => {
    expect(pushRecentFont(["A", "B"], "B")).toEqual(["B", "A"]);
    expect(pushRecentFont(["A", "B"], "C")).toEqual(["C", "A", "B"]);
    expect(pushRecentFont(["A", "B"], "")).toEqual(["A", "B"]);
    expect(pushRecentFont(["F1", "F2", "F3", "F4", "F5"], "F6")).toEqual([
      "F6",
      "F1",
      "F2",
      "F3",
      "F4",
    ]);
  });

  it("从最近使用移除字体：存在项移除、不存在项保持不变、空值保持不变", () => {
    expect(removeRecentFont(["A", "B"], "A")).toEqual(["B"]);
    expect(removeRecentFont(["A", "B"], "C")).toEqual(["A", "B"]);
    expect(removeRecentFont(["A"], "A")).toEqual([]);
    expect(removeRecentFont(["A"], "  ")).toEqual(["A"]);
  });

  it("最近使用字体存取与异常上报", () => {
    const storage = memoryStorage();
    saveAllFontRecent(["KaiTi", "SimSun"], storage);
    expect(storage.getItem(ALL_FONT_RECENT_KEY)).toBe('["KaiTi","SimSun"]');
    expect(loadAllFontRecent(storage)).toEqual(["KaiTi", "SimSun"]);
    expect(loadMonoFontRecent(storage)).toEqual([]);

    saveMonoFontRecent(["Consolas"], storage);
    expect(storage.getItem(MONO_FONT_RECENT_KEY)).toBe('["Consolas"]');
    expect(loadMonoFontRecent(storage)).toEqual(["Consolas"]);

    const messages: string[] = [];
    const broken = failingStorage();
    expect(loadAllFontRecent(broken, (m) => messages.push(m))).toEqual([]);
    saveMonoFontRecent(["Consolas"], broken, (m) => messages.push(m));
    expect(messages).toHaveLength(2);
  });
});
