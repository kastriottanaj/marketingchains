import { createHash, scrypt, timingSafeEqual } from 'node:crypto';

/**
 * Password protection for /admin (checked in src/middleware.ts).
 *
 * The browser asks for a user name and password (HTTP Basic authentication,
 * sent over HTTPS). No login page, no session, no cookie.
 *
 *   ADMIN_USER           user name, "admin" if unset
 *   ADMIN_PASSWORD_HASH  output of deploy/hash-password.mjs; without it the
 *                        admin area answers 404, as if it did not exist
 *
 * After 10 wrong attempts from one IP address within 15 minutes, that address
 * gets 429 until the window ends. A correct password is remembered for
 * 15 minutes, so every click does not re-run the (deliberately slow) hash.
 */

const user = process.env.ADMIN_USER?.trim() || 'admin';
const stored = parseHash(process.env.ADMIN_PASSWORD_HASH?.trim());

if (process.env.ADMIN_PASSWORD_HASH && !stored) {
  console.warn('ADMIN_PASSWORD_HASH is not in the format made by deploy/hash-password.mjs, so /admin stays off.');
}

export const adminConfigured = stored !== undefined;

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

const sha256 = (value: string) => createHash('sha256').update(value).digest();
const sameText = (a: string, b: string) => timingSafeEqual(sha256(a), sha256(b));

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES = 10;
const failures = new Map<string, { count: number; until: number }>();
const remembered = new Map<string, number>(); // sha256(Authorization header) -> expiry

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

  if (stored && authorization?.startsWith('Basic ')) {
    const cacheKey = sha256(authorization).toString('base64');
    if ((remembered.get(cacheKey) ?? 0) > now) return { ok: true };

    const decoded = Buffer.from(authorization.slice(6), 'base64').toString('utf8');
    const colon = decoded.indexOf(':');
    if (colon > 0) {
      const givenUser = decoded.slice(0, colon);
      const givenPassword = decoded.slice(colon + 1);
      const key = await new Promise<Buffer>((resolve, reject) =>
        scrypt(givenPassword, stored.salt, stored.key.length, { N: stored.N, r: stored.r, p: stored.p, maxmem: 64 * 1024 * 1024 }, (error, derived) =>
          error ? reject(error) : resolve(derived),
        ),
      );
      const userOk = sameText(givenUser, user);
      if (timingSafeEqual(key, stored.key) && userOk) {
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
