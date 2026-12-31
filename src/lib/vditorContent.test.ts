import { describe, expect, it } from "vitest";
import type { AppDbStore } from "./sqliteStore";
import {
  VEDITOR_STORE_KEY,
  VEDITOR_STORE_NAMESPACE,
  loadVditorContent,
  saveVditorContent,
} from "./vditorContent";

function storageKey(namespace: string, key: string): string {
  return `${namespace}/${key}`;
}

function memoryStore(initial: Record<string, string> = {}): AppDbStore & {
  values: Map<string, string>;
} {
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

describe("Vditor 内容持久化", () => {
  const id = `${VEDITOR_STORE_NAMESPACE}/${VEDITOR_STORE_KEY}`;

  it("无记录返回 null，空串保持为空串", async () => {
    const store = memoryStore();
    expect(await loadVditorContent(store)).toBeNull();

    store.values.set(id, "");
    expect(await loadVditorContent(store)).toBe("");
  });

  it("保存写入 vditor/demo 并可读回", async () => {
    const store = memoryStore();
    expect(await saveVditorContent("# 标题", store)).toBe(true);
    expect(store.values.get(id)).toBe("# 标题");
    expect(await loadVditorContent(store)).toBe("# 标题");
  });

  it("存储异常时回退并上报", async () => {
    const messages: string[] = [];
    const broken: AppDbStore = {
      get: async () => {
        throw new Error("unavailable");
      },
      set: async () => {
        throw new Error("readonly");
      },
      delete: async () => {
        throw new Error("readonly");
      },
    };
    expect(await loadVditorContent(broken, (message) => messages.push(message))).toBeNull();
    expect(await saveVditorContent("x", broken, (message) => messages.push(message))).toBe(false);
    expect(messages).toEqual([
      "[sqlite] 读取Vditor 内容失败：unavailable",
      "[sqlite] 保存Vditor 内容失败：readonly",
    ]);
  });
});
