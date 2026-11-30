import type { APIRoute } from 'astro';
import { isoDate, listCaseStudies, listPosts } from '../lib/content';

/**
 * XML sitemap for search engines (submitted in Google Search Console and
 * listed in /robots.txt).
 *
 * Every top-level .astro page is included automatically, so a new page appears
 * here without editing this file. Pages kept out of search indexes (the 404
 * page, which sets `noindex`) are skipped; if you add another `noindex` page,
 * add it to `excluded` too. The URLs match each page's canonical link, which
 * Base.astro builds from the same origin (SITE_URL).
 *
 * The blog and case studies come from their content collections: once a
 * section has a published entry, its list page and every published entry are
 * listed, with the date each last changed. While a section is empty, its list
 * page is `noindex` (see src/pages/blog/index.astro), so it stays out of the
 * sitemap too; drafts are never listed.
 */
const excluded = new Set(['404', '500']);

const paths = Object.keys(import.meta.glob('./*.astro'))
  .map((file) => file.slice(2, -'.astro'.length))
  .filter((name) => !excluded.has(name) && !name.startsWith('_'))
  .map((name) => (name === 'index' ? '/' : `/${name}`))
  .sort();

const escapeXml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

type Url = { path: string; lastmod?: Date };

/** A section's list page and its entries, or nothing while it has no published entry. */
function section(listPath: string, entries: { id: string; lastmod: Date }[]): Url[] {
  if (entries.length === 0) return [];
  const newest = new Date(Math.max(...entries.map((entry) => entry.lastmod.valueOf())));
  return [{ path: listPath, lastmod: newest }, ...entries.map((entry) => ({ path: `${listPath}/${entry.id}`, lastmod: entry.lastmod }))];
}

export const GET: APIRoute = async ({ site, url }) => {
  // SITE_URL is set for production builds; locally, fall back to the request's origin.
  const origin = site ?? new URL(url.origin);

  // listPosts() and listCaseStudies() include drafts only under `astro dev`;
  // filter them here as well, so a preview sitemap matches the live one.
  const posts = (await listPosts()).filter((post) => !post.data.draft);
  const studies = (await listCaseStudies()).filter((study) => !study.data.draft);

  const urls: Url[] = [
    ...paths.map((path) => ({ path })),
    ...section(
      '/case-studies',
      studies.map((study) => ({ id: study.id, lastmod: study.data.publishedAt })),
    ),
    ...section(
      '/blog',
      posts.map((post) => ({ id: post.id, lastmod: post.data.updatedAt ?? post.data.publishedAt })),
    ),
  ];

  const entries = urls
    .map(({ path, lastmod }) => {
      const loc = `<loc>${escapeXml(new URL(path, origin).href)}</loc>`;
      return `  <url>${loc}${lastmod ? `<lastmod>${isoDate(lastmod)}</lastmod>` : ''}</url>`;
    })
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
