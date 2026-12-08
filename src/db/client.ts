import { mkdirSync } from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { drizzle, type BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { env } from '@/lib/env';
import * as schema from './schema';
import { seedIfEmpty } from './seed';

export type Db = BetterSQLite3Database<typeof schema>;

/** Opens a database and brings its schema up to date. */
export function createDb(file: string): Db {
  if (file !== ':memory:') mkdirSync(path.dirname(file), { recursive: true });
  const sqlite = new Database(file);
  sqlite.pragma('busy_timeout = 5000');
  sqlite.pragma('journal_mode = WAL');
  sqlite.pragma('foreign_keys = ON');
  const db = drizzle(sqlite, { schema });
  migrate(db, {
    migrationsFolder: path.resolve(/* turbopackIgnore: true */ process.cwd(), 'drizzle'),
  });
  return db;
}

// Kept on globalThis so hot reload reuses one connection.
const globalForDb = globalThis as unknown as { db?: Db };

export function getDb(): Db {
  if (!globalForDb.db) {
    const db = createDb(env.databasePath);
    if (env.seedOnEmpty) seedIfEmpty(db);
    globalForDb.db = db;
  }
  return globalForDb.db;
}

export function setDbForTests(db: Db | undefined) {
  globalForDb.db = db;
}
