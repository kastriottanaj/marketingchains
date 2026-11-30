import { defineMiddleware } from 'astro:middleware';
import { analyticsId, analyticsOrigins } from './lib/analytics';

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

export const onRequest = defineMiddleware(async (context, next) => {
  // Set before rendering, so CookieConsent.astro can put it on its <script>.
  const nonce = analyticsId ? createNonce() : undefined;
  context.locals.cspNonce = nonce;

  const response = await next();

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
