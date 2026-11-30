import type { APIRoute } from 'astro';

/**
 * XML sitemap for search engines (submitted in Google Search Console and
 * listed in /robots.txt).
 *
 * Every top-level .astro page is included automatically, so a new page appears
 * here without editing this file. Pages kept out of search indexes (the 404
 * page, which sets `noindex`) are skipped; if you add another `noindex` page,
 * add it to `excluded` too. The URLs match each page's canonical link, which
 * Base.astro builds from the same origin (SITE_URL).
 */
const excluded = new Set(['404', '500']);

const paths = Object.keys(import.meta.glob('./*.astro'))
  .map((file) => file.slice(2, -'.astro'.length))
  .filter((name) => !excluded.has(name) && !name.startsWith('_'))
  .map((name) => (name === 'index' ? '/' : `/${name}`))
  .sort();

const escapeXml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const GET: APIRoute = ({ site, url }) => {
  // SITE_URL is set for production builds; locally, fall back to the request's origin.
  const origin = site ?? new URL(url.origin);

  const entries = paths
    .map((path) => `  <url><loc>${escapeXml(new URL(path, origin).href)}</loc></url>`)
    .join('\n');

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
