import { createHash, timingSafeEqual } from 'node:crypto';
import { getDb } from './db';
import { hashPassword } from './admin-auth';

/**
 * Choosing the admin password in the browser, through a one-time link.
 *
 * deploy/admin-setup-link.sh (run on the server) creates a random code, stores
 * only its SHA-256 and an expiry time (30 minutes) here, and prints the link
 * /admin/setup?token=<code>. The setup page accepts the code once: saving a
 * password deletes it. Running the script again replaces any earlier link, so
 * it also works as a password reset.
 */

const TOKEN = 'setup_token_sha256';
const EXPIRES = 'setup_token_expires';

const sha256hex = (value: string) => createHash('sha256').update(value).digest('hex');

function setting(key: string): string | undefined {
  const row = getDb().prepare('SELECT value FROM admin_settings WHERE key = ?').get(key) as { value: string } | undefined;
  return row?.value;
}

/** True when the code is the current, unexpired one. */
export function setupTokenValid(token: unknown): token is string {
  if (typeof token !== 'string' || token.length < 32 || token.length > 128) return false;
  try {
    const expected = setting(TOKEN);
    const expires = setting(EXPIRES);
    if (!expected || !expires || !(Date.parse(expires) > Date.now())) return false;
    const given = sha256hex(token);
    return given.length === expected.length && timingSafeEqual(Buffer.from(given), Buffer.from(expected));
  } catch {
    return false;
  }
}

/** Saves the new password and uses up the code. False if the code is not valid (any more). */
export async function setPasswordWithToken(token: string, password: string): Promise<boolean> {
  if (!setupTokenValid(token)) return false;
  const hash = await hashPassword(password);
  const db = getDb();
  const now = new Date().toISOString();
  db.exec('BEGIN IMMEDIATE');
  try {
    // Checked again inside the transaction, so the code cannot be used twice.
    if (!setupTokenValid(token)) {
      db.exec('ROLLBACK');
      return false;
    }
    db.prepare(
      `INSERT INTO admin_settings (key, value, updated_at) VALUES ('password_hash', ?, ?)
       ON CONFLICT (key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    ).run(hash, now);
    db.prepare('DELETE FROM admin_settings WHERE key IN (?, ?)').run(TOKEN, EXPIRES);
    db.exec('COMMIT');
    return true;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
