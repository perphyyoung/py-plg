import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { log } from "./logger";

export const DATABASE_FILE_NAME = "plg.db";

const MIGRATIONS: readonly string[] = [
  `CREATE TABLE IF NOT EXISTS kv_store (
    namespace TEXT NOT NULL,
    key TEXT NOT NULL,
    value TEXT NOT NULL,
    updated_at INTEGER NOT NULL,
    PRIMARY KEY (namespace, key)
  ) WITHOUT ROWID;`,
];

let database: DatabaseSync | null = null;

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function migrate(instance: DatabaseSync): void {
  const row = instance.prepare("PRAGMA user_version").get() as
    | { user_version?: number }
    | undefined;
  const current = typeof row?.user_version === "number" ? row.user_version : 0;
  if (current > MIGRATIONS.length) {
    throw new Error(`数据库版本 ${current} 高于当前支持的 ${MIGRATIONS.length}`);
  }
  for (let index = current; index < MIGRATIONS.length; index += 1) {
    instance.exec("BEGIN");
    try {
      instance.exec(MIGRATIONS[index]);
      instance.exec(`PRAGMA user_version = ${index + 1}`);
      instance.exec("COMMIT");
    } catch (error) {
      instance.exec("ROLLBACK");
      throw error;
    }
    log.info(`[db] 迁移到版本 ${index + 1}`);
  }
}

export function initDatabase(dbPath: string): void {
  if (database) return;
  let instance: DatabaseSync | null = null;
  try {
    mkdirSync(dirname(dbPath), { recursive: true });
    instance = new DatabaseSync(dbPath);
    instance.exec(
      "PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;",
    );
    migrate(instance);
    database = instance;
    const row = instance.prepare("SELECT sqlite_version() AS version").get() as
      | { version?: string }
      | undefined;
    log.info(`[db] 打开 ${dbPath} sqlite=${row?.version ?? "unknown"}`);
  } catch (error) {
    if (instance) {
      try {
        instance.close();
      } catch (closeError) {
        log.warn(`[db] 初始化失败后关闭连接失败：${describeError(closeError)}`);
      }
    }
    log.error(`[db] 初始化失败：${describeError(error)}`);
  }
}

export function getDatabase(): DatabaseSync | null {
  return database;
}

export function closeDatabase(): void {
  if (!database) return;
  try {
    database.close();
    log.info("[db] 已关闭");
  } catch (error) {
    log.error(`[db] 关闭失败：${describeError(error)}`);
  }
  database = null;
}
