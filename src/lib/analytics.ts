/**
 * Google Analytics 4, loaded only after a visitor clicks Accept in the cookie
 * banner (src/components/CookieConsent.astro and public/consent.js). Before
 * that, nothing is requested from Google and no cookies are set. The Privacy
 * Policy (sections 2, 5, 7, 8, and 9) and /about describe exactly this, so
 * change them together.
 *
 * Switched on by the GA_MEASUREMENT_ID environment variable (the data stream's
 * "G-…" ID), read when the server starts. Without it the site has no banner, no
 * script, and the stricter Content Security Policy in src/middleware.ts.
 */
const pattern = /^G-[A-Z0-9]{4,16}$/;

const configured = process.env.GA_MEASUREMENT_ID?.trim().toUpperCase();

if (configured && !pattern.test(configured)) {
  console.warn('GA_MEASUREMENT_ID does not look like a GA4 measurement ID (G-XXXXXXXXXX), so analytics stays off.');
}

/** The measurement ID, or undefined when analytics is off. */
export const analyticsId: string | undefined = configured && pattern.test(configured) ? configured : undefined;

/**
 * Where Google Analytics loads its script from and sends measurements to.
 * From Google's CSP guidance for GA4 without Google signals (which stays off).
 * Google's script may also try to send a copy of each hit to
 * www.google.com/g/collect, a host the guide lists only for Google signals.
 * It is left out on purpose: the browser blocks that copy (and logs a CSP
 * error), which keeps signals off even if the tag's settings change, while the
 * measurement itself still reaches google-analytics.com.
 */
export const analyticsOrigins = {
  img: ['https://*.google-analytics.com', 'https://*.googletagmanager.com'],
  connect: ['https://*.google-analytics.com', 'https://*.analytics.google.com', 'https://*.googletagmanager.com'],
} as const;
