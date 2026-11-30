import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { getDb } from './db';

/**
 * Password protection for /admin (checked in src/middleware.ts).
 *
 * The browser asks for a user name and password (HTTP Basic authentication,
 * sent over HTTPS). No login page, no session, no cookie.
 *
 * Where the password (an scrypt hash of it) comes from, first match wins:
 *   1. ADMIN_PASSWORD_HASH in the server's .env (deploy/set-admin-password.sh)
 *   2. the website's database, set in the browser through a one-time link
 *      (deploy/admin-setup-link.sh and /admin/setup, src/lib/admin-setup.ts)
 * With neither, the admin area only says it is not set up yet.
 *
 *   ADMIN_USER  user name, "admin" if unset
 *
 * After 10 wrong attempts from one IP address within 15 minutes, that address
 * gets 429 until the window ends. A correct password is remembered for
 * 15 minutes, so every click does not re-run the (deliberately slow) hash.
 */

export const adminUser = process.env.ADMIN_USER?.trim() || 'admin';

const envHash = process.env.ADMIN_PASSWORD_HASH?.trim() || undefined;
const fromEnv = parseHash(envHash);

if (envHash && !fromEnv) {
  console.warn('ADMIN_PASSWORD_HASH is not in the format made by deploy/hash-password.mjs, so it is ignored.');
}

/** True when the password is set in .env, which the setup page cannot change. */
export const passwordSetInEnv = fromEnv !== undefined;

export const isAdminPath = (pathname: string) => pathname === '/admin' || pathname.startsWith('/admin/');

type Stored = { N: number; r: number; p: number; salt: Buffer; key: Buffer };

function parseHash(value: string | undefined): Stored | undefined {
  const parts = value?.split('.');
  if (!parts || parts.length !== 6 || parts[0] !== 'scrypt') return undefined;
  const [N, r, p] = parts.slice(1, 4).map(Number);
  const salt = Buffer.from(parts[4], 'base64url');
  const key = Buffer.from(parts[5], 'base64url');
  if (![N, r, p].every(Number.isInteger) || salt.length < 16 || key.length !== 32) return undefined;
  return { N, r, p, salt, key };
}

/** The current password hash (raw text and parsed), or undefined when none is set. */
function currentHash(): { raw: string; parsed: Stored } | undefined {
  if (fromEnv && envHash) return { raw: envHash, parsed: fromEnv };
  try {
    const row = getDb().prepare("SELECT value FROM admin_settings WHERE key = 'password_hash'").get() as { value: string } | undefined;
    const parsed = parseHash(row?.value);
    return parsed && row ? { raw: row.value, parsed } : undefined;
  } catch (error) {
    console.error('admin: could not read the password from the database', error instanceof Error ? error.message : 'unknown error');
    return undefined;
  }
}

export const isAdminConfigured = () => currentHash() !== undefined;

const derive = (password: string, salt: Buffer, length: number, N: number, r: number, p: number) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password, salt, length, { N, r, p, maxmem: 64 * 1024 * 1024 }, (error, derived) => (error ? reject(error) : resolve(derived))),
  );

/** Same format as deploy/hash-password.mjs: scrypt.<N>.<r>.<p>.<salt>.<key> (base64url). */
export async function hashPassword(password: string): Promise<string> {
  const [N, r, p] = [16384, 8, 1];
  const salt = randomBytes(16);
  const key = await derive(password, salt, 32, N, r, p);
  return `scrypt.${N}.${r}.${p}.${salt.toString('base64url')}.${key.toString('base64url')}`;
}

const sha256 = (value: string) => createHash('sha256').update(value).digest();
const sameText = (a: string, b: string) => timingSafeEqual(sha256(a), sha256(b));

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 10;
const failures = new Map<string, { count: number; until: number }>();
const remembered = new Map<string, number>(); // sha256(Authorization header + current hash) -> expiry

function prune(now: number) {
  for (const [ip, entry] of failures) if (entry.until <= now) failures.delete(ip);
  for (const [key, until] of remembered) if (until <= now) remembered.delete(key);
}

export type AdminCheck = { ok: true } | { ok: false; reason: 'denied' | 'limited'; retryAfter?: number };

export async function checkAdmin(authorization: string | null, ip: string): Promise<AdminCheck> {
  const now = Date.now();
  if (failures.size + remembered.size > 1000) prune(now);

  const blocked = failures.get(ip);
  if (blocked && blocked.until > now && blocked.count >= MAX_FAILURES) {
    return { ok: false, reason: 'limited', retryAfter: Math.ceil((blocked.until - now) / 1000) };
  }

  const stored = currentHash();
  if (stored && authorization?.startsWith('Basic ')) {
    // Keyed on the hash too, so a new password ends every remembered sign-in.
    const cacheKey = sha256(`${authorization}\n${stored.raw}`).toString('base64');
    if ((remembered.get(cacheKey) ?? 0) > now) return { ok: true };

    const decoded = Buffer.from(authorization.slice(6), 'base64').toString('utf8');
    const colon = decoded.indexOf(':');
    if (colon > 0) {
      const { N, r, p, salt, key } = stored.parsed;
      const given = await derive(decoded.slice(colon + 1), salt, key.length, N, r, p);
      const userOk = sameText(decoded.slice(0, colon), adminUser);
      if (timingSafeEqual(given, key) && userOk) {
        failures.delete(ip);
        remembered.set(cacheKey, now + WINDOW_MS);
        return { ok: true };
      }
    }
  }

  // No credentials yet is the normal first request: only count wrong ones.
  if (authorization) {
    const entry = blocked && blocked.until > now ? blocked : { count: 0, until: now + WINDOW_MS };
    entry.count += 1;
    failures.set(ip, entry);
  }
  return { ok: false, reason: 'denied' };
}
