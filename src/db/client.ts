import { drizzle, type ExpoSQLiteDatabase } from 'drizzle-orm/expo-sqlite';
import { openDatabaseAsync, openDatabaseSync } from 'expo-sqlite';
import { Platform } from 'react-native';

import * as schema from './schema';

const DATABASE_NAME = 'bokseup.db';

export type Database = ExpoSQLiteDatabase<typeof schema>;

/**
 * The app's database. Set by `openDatabase()`, which runs once at startup
 * before any screen is shown (see DataProvider), so screens can use it directly.
 */
export let db: Database;

/**
 * Opens the SQLite file on the phone.
 *
 * - `enableChangeListener` lets Drizzle's `useLiveQuery` re-run a query when a
 *   table it reads from changes, so screens update by themselves.
 * - On web, SQLite runs in a Web Worker that loads asynchronously: we wait for
 *   it once, then the synchronous API works like on iOS and Android.
 */
export async function openDatabase(): Promise<Database> {
  if (db) return db;
  if (Platform.OS === 'web') await openDatabaseAsync(DATABASE_NAME);
  const sqlite = openDatabaseSync(DATABASE_NAME, { enableChangeListener: true });
  // SQLite ignores foreign keys unless asked: needed for ON DELETE CASCADE.
  sqlite.execSync('PRAGMA foreign_keys = ON;');
  db = drizzle(sqlite, { schema });
  return db;
}
