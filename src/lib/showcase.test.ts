import { describe, expect, it, vi } from "vitest";
import {
  DEFAULT_SHOWCASE_ID,
  SELECTED_SHOWCASE_STORAGE_KEY,
  SHOWCASE_ITEMS,
  isShowcaseId,
  loadSelectedShowcase,
  resolveShowcaseId,
  saveSelectedShowcase,
} from "./showcase";
import type { KeyValueStorage } from "./storage";

function createStorage(initial: Record<string, string> = {}): KeyValueStorage {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

describe("showcase 注册表", () => {
  it("id 唯一且字段完整", () => {
    const ids = SHOWCASE_ITEMS.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const item of SHOWCASE_ITEMS) {
      expect(item.title.length).toBeGreaterThan(0);
      expect(item.description.length).toBeGreaterThan(0);
    }
  });

  it("默认选中第一项", () => {
    expect(DEFAULT_SHOWCASE_ID).toBe(SHOWCASE_ITEMS[0].id);
  });
});

describe("resolveShowcaseId", () => {
  it("合法 id 原样返回", () => {
    expect(isShowcaseId("logout-button")).toBe(true);
    expect(resolveShowcaseId("logout-button")).toBe("logout-button");
  });

  it("非法值回退默认项", () => {
    expect(resolveShowcaseId("not-exist")).toBe(DEFAULT_SHOWCASE_ID);
    expect(resolveShowcaseId(null)).toBe(DEFAULT_SHOWCASE_ID);
    expect(resolveShowcaseId(123)).toBe(DEFAULT_SHOWCASE_ID);
  });
});

describe("选中项持久化", () => {
  it("保存后可读回", () => {
    const storage = createStorage();
    saveSelectedShowcase("logout-button", storage);
    expect(storage.getItem(SELECTED_SHOWCASE_STORAGE_KEY)).toBe("logout-button");
    expect(loadSelectedShowcase(storage)).toBe("logout-button");
  });

  it("无记录或非法记录回退默认项", () => {
    expect(loadSelectedShowcase(createStorage())).toBe(DEFAULT_SHOWCASE_ID);
    expect(
      loadSelectedShowcase(createStorage({ [SELECTED_SHOWCASE_STORAGE_KEY]: "unknown" })),
    ).toBe(DEFAULT_SHOWCASE_ID);
  });

  it("存储异常时报告错误并回退默认项", () => {
    const onError = vi.fn();
    const broken: KeyValueStorage = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("quota");
      },
    };
    expect(loadSelectedShowcase(broken, onError)).toBe(DEFAULT_SHOWCASE_ID);
    expect(onError).toHaveBeenCalledWith(expect.stringContaining("读取选中项失败"));
    saveSelectedShowcase("logout-button", broken, onError);
    expect(onError).toHaveBeenCalledWith(expect.stringContaining("保存选中项失败"));
  });
});
