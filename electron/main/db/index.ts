// @ts-nocheck
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { getElectronApp } from '../electron-compat';
import * as schema from './schema';

export let db: ReturnType<typeof drizzle>;
export let sqlite: Database.Database;

export function getUserDataPath(): string {
  if (process.env.USER_DATA_PATH) {
    return process.env.USER_DATA_PATH;
  }
  if (process.env.DATABASE_PATH) {
    return path.dirname(path.dirname(process.env.DATABASE_PATH));
  }
  const app = getElectronApp();
  if (app && typeof app.getPath === 'function') {
    return app.getPath('userData');
  }
  const appData = process.env.APPDATA || (process.platform === 'darwin' ? path.join(process.env.HOME || '', 'Library', 'Application Support') : path.join(process.env.HOME || '', '.config'));
  return path.join(appData, 'advocate-management-system');
}

export function initDB(customDbPath?: string) {
  const userDataPath = getUserDataPath();
  const dbDir = path.join(userDataPath, 'database');

  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  const dbPath = customDbPath || process.env.DATABASE_PATH || path.join(dbDir, 'lexpro.db');
  console.log(`[Database] Connecting SQLite database at: ${dbPath}`);
  
  // Initialize SQLite
  sqlite = new Database(dbPath);

  // SQLite Desktop Optimizations
  // WAL (Write-Ahead Logging): Greatly improves concurrency and performance.
  sqlite.pragma('journal_mode = WAL');
  // Enforce foreign key constraints at the database level.
  sqlite.pragma('foreign_keys = ON');
  // Wait up to 5 seconds when the database is locked, avoiding "database is locked" errors.
  sqlite.pragma('busy_timeout = 5000');
  // NORMAL sync mode is safe enough in WAL mode and faster than FULL.
  sqlite.pragma('synchronous = NORMAL');

  // Connect Drizzle ORM
  db = drizzle(sqlite, { schema });

  // Run migrations
  const app = getElectronApp();
  const isDev = app ? !app.isPackaged : true;

  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const candidates = [
    path.join(process.cwd(), 'drizzle'),
    path.resolve(currentDir, '../../../drizzle'),
    path.resolve(currentDir, '../../drizzle'),
    (process as any).resourcesPath ? path.join((process as any).resourcesPath, 'drizzle') : ''
  ].filter(Boolean);

  const migrationsFolder = candidates.find(p => fs.existsSync(p));

  if (migrationsFolder) {
    try {
      migrate(db, { migrationsFolder });
      console.log('[Database] Database migrations applied successfully from:', migrationsFolder);
    } catch (err) {
      console.error('[Database] Failed to apply migrations:', err);
    }
  } else {
    console.log('[Database] No migrations folder found in:', candidates);
  }

  return { db, sqlite };
}

