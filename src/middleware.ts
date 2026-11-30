import { defineMiddleware } from 'astro:middleware';
import { analyticsId, analyticsOrigins } from './lib/analytics';
import { checkAdmin, isAdminConfigured, isAdminPath } from './lib/admin-auth';

/**
 * Security headers for every response served by the Node backend.
 *
 * The site ships no inline JavaScript or CSS (see `build.inlineStylesheets` in
 * astro.config.mjs), so the policy can be strict: only same-origin styles and
 * fonts, same-origin or data: images. The contact form posts back to this
 * site, hence `form-action 'self'`.
 *
 * Without analytics (GA_MEASUREMENT_ID unset) the site runs no JavaScript at
 * all, and `default-src 'none'` blocks every script. With analytics, each page
 * gets a fresh random nonce: only the cookie-consent script carries it, and
 * `'strict-dynamic'` lets that script, and nothing else, add Google's script
 * after the visitor accepts. Google's measurement endpoints are allowed for
 * images and connections. See src/lib/analytics.ts.
 */
const contentSecurityPolicy = (nonce: string | undefined) =>
  [
    "default-src 'none'",
    nonce && `script-src 'nonce-${nonce}' 'strict-dynamic'`,
    "style-src 'self'",
    "font-src 'self'",
    ["img-src 'self' data:", ...(nonce ? analyticsOrigins.img : [])].join(' '),
    nonce && ['connect-src', ...analyticsOrigins.connect].join(' '),
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ]
    .filter(Boolean)
    .join('; ');

const securityHeaders: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy':
    'accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  // Ignored by browsers over plain HTTP, so it is harmless for local runs.
  'Strict-Transport-Security': 'max-age=31536000',
};

/** 128 random bits, base64-encoded, new for every response. */
const createNonce = () => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));

/**
 * The admin area (/admin) needs the admin password (src/lib/admin-auth.ts).
 * Until one is set, it only says so. /admin/setup is the exception: it checks
 * its own one-time code (src/lib/admin-setup.ts) so a password can be chosen.
 */
const ADMIN_SETUP_PATH = '/admin/setup';

async function guardAdmin(request: Request, clientAddress: () => string): Promise<Response | undefined> {
  if (!isAdminConfigured()) {
    return new Response(
      'The admin area has no password yet. Open the one-time setup link (made with deploy/admin-setup-link.sh on the server) to choose one.',
      { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
    );
  }
  let ip = 'unknown';
  try {
    ip = clientAddress();
  } catch {
    // Not every host exposes the visitor's address.
  }
  const result = await checkAdmin(request.headers.get('authorization'), ip);
  if (result.ok) return undefined;
  if (result.reason === 'limited') {
    return new Response('Too many attempts. Try again later.', {
      status: 429,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Retry-After': String(result.retryAfter ?? 900) },
    });
  }
  return new Response('Sign in to see the admin area.', {
    status: 401,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'WWW-Authenticate': 'Basic realm="Marketing Chains admin", charset="UTF-8"' },
  });
}

export const onRequest = defineMiddleware(async (context, next) => {
  // Set before rendering, so CookieConsent.astro can put it on its <script>.
  const nonce = analyticsId ? createNonce() : undefined;
  context.locals.cspNonce = nonce;

  // Decided by the page Astro matched (routePattern, e.g. /admin/leads/[id]),
  // not only by how the URL is spelled, so no variant of the address skips
  // the password. Only the setup page itself is exempt.
  const admin = isAdminPath(context.routePattern) || isAdminPath(context.url.pathname.toLowerCase());
  const guarded = admin && context.routePattern !== ADMIN_SETUP_PATH;
  const response = (guarded && (await guardAdmin(context.request, () => context.clientAddress))) || (await next());

  // Admin pages hold personal data: never cache them, never index them.
  if (admin) {
    response.headers.set('Cache-Control', 'no-store');
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }

  for (const [name, value] of Object.entries(securityHeaders)) {
    response.headers.set(name, value);
  }

  // Declare the charset in the header too, not just in the <meta> tag.
  if (response.headers.get('Content-Type') === 'text/html') {
    response.headers.set('Content-Type', 'text/html; charset=utf-8');
  }

  // The dev server injects inline scripts for hot reload, which a strict CSP
  // would block, so the policy is only applied to production builds.
  if (import.meta.env.PROD) {
    response.headers.set('Content-Security-Policy', contentSecurityPolicy(nonce));
  }

  return response;
});
