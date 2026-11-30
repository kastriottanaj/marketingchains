import type { APIRoute } from 'astro';
import { sitemapIndex, sitemapXml, XML_HEADERS } from '../lib/seo-files';

/**
 * The sitemap index, the address submitted in Google Search Console and listed
 * in /robots.txt. It lists one file per section (src/pages/sitemap-[section].xml.ts),
 * each with the day its newest page changed. Which pages go where, and where
 * the days come from: src/lib/seo-files.ts.
 */
export const GET: APIRoute = async ({ site, url }) => {
  // SITE_URL is set for production builds; locally, fall back to the request's origin.
  const origin = site ?? new URL(url.origin);
  return new Response(sitemapXml('sitemap', await sitemapIndex(), origin), { headers: XML_HEADERS });
};
