import { describe, expect, it, vi } from "vitest";
import {
  readDbValue,
  removeDbValue,
  reportDbError,
  writeDbValue,
  type AppDbStore,
} from "./sqliteStore";

interface MemoryStore extends AppDbStore {
  values: Map<string, string>;
}

function storageKey(namespace: string, key: string): string {
  return `${namespace}/${key}`;
}

function memoryStore(initial: Record<string, string> = {}): MemoryStore {
  const values = new Map(Object.entries(initial));
  return {
    values,
    get: async (namespace, key) => values.get(storageKey(namespace, key)) ?? null,
    set: async (namespace, key, value) => {
      values.set(storageKey(namespace, key), value);
    },
    delete: async (namespace, key) => {
      values.delete(storageKey(namespace, key));
    },
  };
}

describe("SQLite 存储基础设施", () => {
  it("读取有效值并原样保留空串", async () => {
    const store = memoryStore({ "vditor/demo": "hello", "vditor/empty": "" });
    expect(await readDbValue(store, "vditor", "demo", (raw) => raw, null, "Vditor 内容")).toBe(
      "hello",
    );
    expect(
      await readDbValue(store, "vditor", "empty", (raw) => raw, "fallback", "Vditor 内容"),
    ).toBe("");
    expect(await readDbValue(store, "vditor", "missing", (raw) => raw, null, "Vditor 内容")).toBe(
      null,
    );
  });

  it("解析失败时回退并上报", async () => {
    const messages: string[] = [];
    const store = memoryStore({ "vditor/demo": "bad" });
    const value = await readDbValue(
      store,
      "vditor",
      "demo",
      (raw) => {
        if (raw === "bad") throw new Error("非法内容");
        return raw ?? "";
      },
      "fallback",
      "Vditor 内容",
      (message) => messages.push(message),
    );
    expect(value).toBe("fallback");
    expect(messages).toEqual(["[sqlite] 读取Vditor 内容失败：非法内容"]);
  });

  it("读写删异常时回退并上报", async () => {
    const messages: string[] = [];
    const broken: AppDbStore = {
      get: async () => {
        throw new Error("denied");
      },
      set: async () => {
        throw new Error("quota");
      },
      delete: async () => {
        throw new Error("locked");
      },
    };
    expect(
      await readDbValue(
        broken,
        "vditor",
        "demo",
        (raw) => raw,
        null,
        "内容",
        (m) => messages.push(m),
      ),
    ).toBe(null);
    expect(await writeDbValue(broken, "vditor", "demo", "x", "内容", (m) => messages.push(m))).toBe(
      false,
    );
    expect(await removeDbValue(broken, "vditor", "demo", "内容", (m) => messages.push(m))).toBe(
      false,
    );
    expect(messages).toEqual([
      "[sqlite] 读取内容失败：denied",
      "[sqlite] 保存内容失败：quota",
      "[sqlite] 删除内容失败：locked",
    ]);
  });

  it("写入与删除成功时更新存储", async () => {
    const store = memoryStore();
    expect(await writeDbValue(store, "vditor", "demo", "markdown", "内容")).toBe(true);
    expect(store.values.get("vditor/demo")).toBe("markdown");
    expect(await removeDbValue(store, "vditor", "demo", "内容")).toBe(true);
    expect(store.values.has("vditor/demo")).toBe(false);
  });

  it("默认上报优先写渲染进程日志", () => {
    const log = vi.fn(() => Promise.resolve());
    vi.stubGlobal("window", { api: { log } });
    reportDbError("[sqlite] 测试错误");
    expect(log).toHaveBeenCalledWith("warn", "[sqlite] 测试错误");
    vi.unstubAllGlobals();
  });
});
