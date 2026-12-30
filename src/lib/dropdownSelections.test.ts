import { describe, expect, it } from "vitest";
import {
  ALL_FONT_SELECTED_KEY,
  MONO_FONT_SELECTED_KEY,
  SEARCHABLE_DROPDOWN_SELECTED_KEY,
  loadAllFontFamilySelection,
  loadMonoFontFamilySelection,
  loadSearchableDropdownSelected,
  saveAllFontFamilySelection,
  saveMonoFontFamilySelection,
  saveSearchableDropdownSelected,
  type SelectionStorage,
} from "./dropdownSelections";

function memoryStorage(initial: Record<string, string> = {}): SelectionStorage {
  const store = new Map(Object.entries(initial));
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
  };
}

function failingStorage(): SelectionStorage {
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
    saveSearchableDropdownSelected(storage, "Apple 苹果");
    expect(storage.getItem(SEARCHABLE_DROPDOWN_SELECTED_KEY)).toBe("Apple 苹果");
    expect(loadSearchableDropdownSelected(storage, options)).toBe("Apple 苹果");

    const stale = memoryStorage({ [SEARCHABLE_DROPDOWN_SELECTED_KEY]: "已删除选项" });
    expect(loadSearchableDropdownSelected(stale, options)).toBe("");
  });

  it("字体家族写入前清洗，读取时非法字符同样清洗", () => {
    const storage = memoryStorage();
    saveAllFontFamilySelection(storage, '"Microsoft YaHei"');
    expect(storage.getItem(ALL_FONT_SELECTED_KEY)).toBe("Microsoft YaHei");
    expect(loadAllFontFamilySelection(storage)).toBe("Microsoft YaHei");

    saveMonoFontFamilySelection(storage, "Arial;color:red");
    expect(storage.getItem(MONO_FONT_SELECTED_KEY)).toBe("Arial");
    expect(loadMonoFontFamilySelection(storage)).toBe("Arial");
  });

  it("存储缺失或抛异常时回退空串并上报", () => {
    const empty = memoryStorage();
    expect(loadAllFontFamilySelection(empty)).toBe("");
    expect(loadMonoFontFamilySelection(empty)).toBe("");
    expect(loadSearchableDropdownSelected(empty, options)).toBe("");

    const messages: string[] = [];
    const broken = failingStorage();
    expect(loadSearchableDropdownSelected(broken, options, (m) => messages.push(m))).toBe("");
    expect(loadAllFontFamilySelection(broken, (m) => messages.push(m))).toBe("");
    saveAllFontFamilySelection(broken, "KaiTi", (m) => messages.push(m));
    saveMonoFontFamilySelection(broken, "Consolas", (m) => messages.push(m));
    saveSearchableDropdownSelected(broken, "Apple 苹果", (m) => messages.push(m));
    expect(messages).toHaveLength(5);
  });
});
