import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

let dbInstance: DatabaseSync | null = null;
let currentDbPath: string | null = null;

export function getDb(dbPath?: string): DatabaseSync {
  const target = dbPath ?? currentDbPath;
  if (!target) {
    throw new Error('Database has not been initialized. Call initDb(dbPath) first.');
  }
  if (!dbInstance) {
    if (target !== ':memory:') {
      fs.mkdirSync(path.dirname(target), { recursive: true });
    }
    dbInstance = new DatabaseSync(target);
    currentDbPath = target;
    dbInstance.exec('PRAGMA foreign_keys = ON;');
    if (target !== ':memory:') {
      dbInstance.exec('PRAGMA journal_mode = WAL;');
      dbInstance.exec('PRAGMA synchronous = NORMAL;');
    }
  }
  return dbInstance;
}

export function initDb(dbPath: string): DatabaseSync {
  if (dbInstance && currentDbPath !== dbPath) {
    closeDb();
  }
  currentDbPath = dbPath;
  return getDb(dbPath);
}

export function closeDb(): void {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

export function withTransaction<T>(fn: (db: DatabaseSync) => T): T {
  const db = getDb();
  db.exec('BEGIN');
  try {
    const result = fn(db);
    db.exec('COMMIT');
    return result;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
