// Creates the one-time code for choosing the admin password in the browser
// (see src/lib/admin-setup.ts) and prints it. deploy/admin-setup-link.sh runs
// this inside the app container and turns the code into the full link.
// Locally: DATA_DIR=./data node deploy/admin-setup-link.cjs
//
// Only the code's SHA-256 and its expiry are stored. A new code replaces the
// previous one, so this also serves as a password reset.
const { DatabaseSync } = require('node:sqlite');
const { createHash, randomBytes } = require('node:crypto');
const { mkdirSync } = require('node:fs');
const { join } = require('node:path');

const MINUTES = 30;
const dir = process.env.DATA_DIR || join(process.cwd(), 'data');
mkdirSync(dir, { recursive: true });

const db = new DatabaseSync(join(dir, 'site.db'));
db.exec('PRAGMA busy_timeout = 5000');
// Same table as migration 2 in src/lib/db.ts, in case the app has not created it yet.
db.exec('CREATE TABLE IF NOT EXISTS admin_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL)');

const token = randomBytes(32).toString('base64url');
const now = new Date();
const save = db.prepare(
  `INSERT INTO admin_settings (key, value, updated_at) VALUES (?, ?, ?)
   ON CONFLICT (key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
);
save.run('setup_token_sha256', createHash('sha256').update(token).digest('hex'), now.toISOString());
save.run('setup_token_expires', new Date(now.getTime() + MINUTES * 60 * 1000).toISOString(), now.toISOString());
db.close();

process.stdout.write(`${token}\n`);
