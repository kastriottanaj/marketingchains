import type { APIRoute } from 'astro';
import { isSitemapSection, sitemapSections, sitemapXml, XML_HEADERS } from '../lib/seo-files';

/**
 * One section of the sitemap: /sitemap-pages.xml, /sitemap-legal.xml,
 * /sitemap-case-studies.xml or /sitemap-blog.xml. A section with nothing to
 * list (no published entry yet) answers 404, and the index leaves it out.
 * The URLs match each page's canonical link (Base.astro builds both from SITE_URL).
 */
export const GET: APIRoute = async ({ params, site, url }) => {
  const origin = site ?? new URL(url.origin);
  const found = isSitemapSection(params.section)
    ? (await sitemapSections()).find(({ section }) => section === params.section)
    : undefined;

  if (!found) {
    return new Response('Not found\n', {
      status: 404,
      headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
    });
  }
  return new Response(sitemapXml('url', found.entries, origin), { headers: XML_HEADERS });
};
