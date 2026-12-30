import { describe, expect, it, vi } from "vitest";
import {
  THEME_STORAGE_KEY,
  loadThemePreference,
  parseThemePreference,
  resolveThemeMode,
  saveThemePreference,
  toggleThemeMode,
} from "./theme";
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

describe("主题偏好解析", () => {
  it("合法值原样返回，其余回退 system", () => {
    expect(parseThemePreference("light")).toBe("light");
    expect(parseThemePreference("dark")).toBe("dark");
    expect(parseThemePreference(null)).toBe("system");
    expect(parseThemePreference("unknown")).toBe("system");
  });

  it("system 跟随系统，手动选择优先", () => {
    expect(resolveThemeMode("system", true)).toBe("dark");
    expect(resolveThemeMode("system", false)).toBe("light");
    expect(resolveThemeMode("light", true)).toBe("light");
    expect(resolveThemeMode("dark", false)).toBe("dark");
  });

  it("切换在深浅之间往返", () => {
    expect(toggleThemeMode("light")).toBe("dark");
    expect(toggleThemeMode("dark")).toBe("light");
  });
});

describe("主题偏好持久化", () => {
  it("保存后可读回", () => {
    const storage = createStorage();
    saveThemePreference("dark", storage);
    expect(storage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(loadThemePreference(storage)).toBe("dark");
  });

  it("无记录或非法记录回退 system", () => {
    expect(loadThemePreference(createStorage())).toBe("system");
    expect(loadThemePreference(createStorage({ [THEME_STORAGE_KEY]: "auto" }))).toBe("system");
  });

  it("存储异常时报告错误并回退 system", () => {
    const onError = vi.fn();
    const broken: KeyValueStorage = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("quota");
      },
    };
    expect(loadThemePreference(broken, onError)).toBe("system");
    expect(onError).toHaveBeenCalledWith(expect.stringContaining("读取主题偏好失败"));
    saveThemePreference("dark", broken, onError);
    expect(onError).toHaveBeenCalledWith(expect.stringContaining("保存主题偏好失败"));
  });
});
