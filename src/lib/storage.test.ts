import { describe, expect, it, vi } from "vitest";
import {
  STORAGE_KEY_PREFIX,
  createPersistedValue,
  readStoredValue,
  reportStorageError,
  writeStoredValue,
  type KeyValueStorage,
} from "./storage";

function memoryStorage(initial: Record<string, string> = {}): KeyValueStorage & {
  dump(): Record<string, string>;
} {
  const store = new Map(Object.entries(initial));
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    dump: () => Object.fromEntries(store),
  };
}

function failingStorage(): KeyValueStorage {
  return {
    getItem: () => {
      throw new Error("denied");
    },
    setItem: () => {
      throw new Error("quota");
    },
  };
}

describe("存储基础设施", () => {
  it("readStoredValue 用 parse 校验并回退", () => {
    const storage = memoryStorage({ k: "dark" });
    expect(readStoredValue(storage, "k", (raw) => raw ?? "system", "system", "主题")).toBe("dark");
    expect(readStoredValue(storage, "missing", (raw) => raw ?? "system", "system", "主题")).toBe(
      "system",
    );
  });

  it("parse 抛错时回退并上报", () => {
    const onError = vi.fn();
    const fallback = readStoredValue(
      memoryStorage({ k: "x" }),
      "k",
      () => {
        throw new Error("bad value");
      },
      "fallback",
      "主题",
      onError,
    );
    expect(fallback).toBe("fallback");
    expect(onError).toHaveBeenCalledWith(expect.stringContaining("读取主题失败：bad value"));
  });

  it("存储读写异常时回退并上报", () => {
    const onError = vi.fn();
    const broken = failingStorage();
    expect(readStoredValue(broken, "k", (raw) => raw ?? "", "", "项目", onError)).toBe("");
    writeStoredValue(broken, "k", "v", "项目", onError);
    expect(onError).toHaveBeenNthCalledWith(1, expect.stringContaining("读取项目失败：denied"));
    expect(onError).toHaveBeenNthCalledWith(2, expect.stringContaining("保存项目失败：quota"));
  });

  it("createPersistedValue 生成可注入的 load/save", () => {
    const storage = memoryStorage();
    const onError = vi.fn();
    const value = createPersistedValue({
      key: `${STORAGE_KEY_PREFIX}demo`,
      label: "演示项",
      parse: (raw) => (raw === "a" || raw === "b" ? raw : "a"),
      fallback: "a",
    });
    expect(value.key).toBe("plg:demo");
    expect(value.load(storage, onError)).toBe("a");
    value.save("b", storage, onError);
    expect(storage.getItem("plg:demo")).toBe("b");
    expect(value.load(storage, onError)).toBe("b");
    expect(onError).not.toHaveBeenCalled();

    expect(value.load(failingStorage(), onError)).toBe("a");
    value.save("b", failingStorage(), onError);
    expect(onError).toHaveBeenCalledTimes(2);
  });

  it("缺省 onError 走 reportStorageError（无 window.api 时 console.warn）", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    reportStorageError("测试消息");
    expect(warn).toHaveBeenCalledWith("测试消息");
    warn.mockRestore();
  });
});
