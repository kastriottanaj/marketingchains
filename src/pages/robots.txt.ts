import type { APIRoute } from 'astro';
import { robotsTxt } from '../lib/seo-files';

/**
 * robots.txt. Served from here rather than public/ so the Sitemap line uses the
 * site's own origin (SITE_URL), the same one as the canonical links. What it
 * says, and why, is in src/lib/seo-files.ts.
 */
export const GET: APIRoute = ({ site, url }) => {
  const origin = site ?? new URL(url.origin);

  return new Response(robotsTxt(origin), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
