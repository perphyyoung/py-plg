import type { DatabaseSync } from "node:sqlite";
import { getDatabase } from "./database";

const MAX_NAMESPACE_LENGTH = 64;
const MAX_KEY_LENGTH = 128;
const MAX_VALUE_BYTES = 5 * 1024 * 1024;

function requireName(value: unknown, label: "namespace" | "key", maxLength: number): string {
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(`${label} 必须是非空字符串`);
  }
  if (value.length > maxLength) {
    throw new Error(`${label} 长度超过 ${maxLength}`);
  }
  return value;
}

function requireDatabase(): DatabaseSync {
  const database = getDatabase();
  if (!database) throw new Error("数据库不可用");
  return database;
}

export function getKvValue(namespace: unknown, key: unknown): string | null {
  const ns = requireName(namespace, "namespace", MAX_NAMESPACE_LENGTH);
  const itemKey = requireName(key, "key", MAX_KEY_LENGTH);
  const row = requireDatabase()
    .prepare("SELECT value FROM kv_store WHERE namespace = ? AND key = ?")
    .get(ns, itemKey) as { value?: string } | undefined;
  return typeof row?.value === "string" ? row.value : null;
}

export function setKvValue(namespace: unknown, key: unknown, value: unknown): void {
  const ns = requireName(namespace, "namespace", MAX_NAMESPACE_LENGTH);
  const itemKey = requireName(key, "key", MAX_KEY_LENGTH);
  if (typeof value !== "string") throw new Error("value 必须是字符串");
  if (Buffer.byteLength(value, "utf8") > MAX_VALUE_BYTES) {
    throw new Error(`value 超过 ${MAX_VALUE_BYTES} 字节`);
  }
  requireDatabase()
    .prepare(
      `INSERT INTO kv_store (namespace, key, value, updated_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT(namespace, key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    )
    .run(ns, itemKey, value, Date.now());
}

export function deleteKvValue(namespace: unknown, key: unknown): void {
  const ns = requireName(namespace, "namespace", MAX_NAMESPACE_LENGTH);
  const itemKey = requireName(key, "key", MAX_KEY_LENGTH);
  requireDatabase()
    .prepare("DELETE FROM kv_store WHERE namespace = ? AND key = ?")
    .run(ns, itemKey);
}
