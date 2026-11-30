import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

/**
 * The website's own database: one SQLite file, using Node's built-in driver,
 * so there is no separate database server to run or update.
 *
 * Where it lives: DATA_DIR (set to /data in compose.yaml, a Docker volume that
 * survives redeploys), or ./data when running locally. ./data is in
 * .gitignore and .dockerignore, so local test data never reaches git or the
 * server image. How to back it up: README, "Leads and the admin area".
 */
const dataDir = process.env.DATA_DIR || join(process.cwd(), 'data');

let db: DatabaseSync | undefined;

/** Opens the database on first use and brings its tables up to date. */
export function getDb(): DatabaseSync {
  if (!db) {
    mkdirSync(dataDir, { recursive: true });
    const opened = new DatabaseSync(join(dataDir, 'site.db'));
    // secure_delete overwrites deleted rows, so a deleted lead is really gone
    // from the file (deletion requests, Privacy Policy section 9).
    opened.exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON; PRAGMA secure_delete = ON;');
    migrate(opened);
    db = opened;
  }
  return db;
}

/**
 * Schema changes, applied in order. The database records how many it has run
 * (PRAGMA user_version), so each runs once. Only ever append to this list.
 */
const migrations = [
  `CREATE TABLE leads (
     id           INTEGER PRIMARY KEY AUTOINCREMENT,
     created_at   TEXT NOT NULL,              -- ISO 8601, UTC
     updated_at   TEXT NOT NULL,
     name         TEXT NOT NULL,
     email        TEXT NOT NULL,
     phone        TEXT NOT NULL DEFAULT '',
     service      TEXT NOT NULL,
     message      TEXT NOT NULL,
     consent      INTEGER NOT NULL,           -- 1 when the SMS/email consent box was ticked
     consent_text TEXT NOT NULL,              -- the consent wording shown on the form
     ip           TEXT NOT NULL,
     user_agent   TEXT NOT NULL,
     page_url     TEXT NOT NULL,
     email_status TEXT NOT NULL DEFAULT 'pending',  -- sent | failed | unconfigured | pending
     status       TEXT NOT NULL DEFAULT 'new',      -- new | contacted | closed
     notes        TEXT NOT NULL DEFAULT ''
   );
   CREATE INDEX leads_by_date ON leads (created_at DESC);`,
  // Admin password hash and the one-time setup link (src/lib/admin-setup.ts).
  // IF NOT EXISTS: deploy/admin-setup-link.cjs may create it before the app does.
  `CREATE TABLE IF NOT EXISTS admin_settings (
     key        TEXT PRIMARY KEY,
     value      TEXT NOT NULL,
     updated_at TEXT NOT NULL
   );`,
];

function migrate(database: DatabaseSync) {
  const { user_version: done } = database.prepare('PRAGMA user_version').get() as { user_version: number };
  for (let i = done; i < migrations.length; i++) {
    database.exec('BEGIN');
    try {
      database.exec(migrations[i]);
      database.exec(`PRAGMA user_version = ${i + 1}`);
      database.exec('COMMIT');
    } catch (error) {
      database.exec('ROLLBACK');
      throw error;
    }
  }
}
