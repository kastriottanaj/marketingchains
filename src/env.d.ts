declare namespace App {
  interface Locals {
    /**
     * Per-request nonce that lets the cookie-consent script run under the
     * Content Security Policy. Set in src/middleware.ts, only when analytics
     * is configured (see src/lib/analytics.ts).
     */
    cspNonce?: string;
  }
}
