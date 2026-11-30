import type { APIRoute } from 'astro';

/**
 * robots.txt. Served from here rather than public/ so the Sitemap line uses the
 * site's own origin (SITE_URL), the same one as the canonical links.
 */
export const GET: APIRoute = ({ site, url }) => {
  const origin = site ?? new URL(url.origin);

  const body = `User-agent: *
Allow: /
Disallow: /api/
Disallow: /admin

Sitemap: ${new URL('/sitemap.xml', origin).href}
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
