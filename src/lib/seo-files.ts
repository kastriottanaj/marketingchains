import { company } from '../config/company';
import pageDatesFile from '../config/page-dates.json';
import { isoDate, listCaseStudies, listPosts } from './content';

/**
 * robots.txt and the XML sitemap (src/pages/robots.txt.ts, src/pages/sitemap.xml.ts
 * and src/pages/sitemap-[section].xml.ts). The layout follows visifluent.com's.
 */

// ── robots.txt ─────────────────────────────────────────────────────────────

/** Kept out of every crawler's way. Nothing public lives there. */
export const BLOCKED_PATHS = ['/admin', '/api/'];

/**
 * What the site allows its public pages to be used for, under the Content
 * Signals Policy (https://contentsignals.org). Everything, on purpose: the
 * company sells search and AI visibility, so it wants assistants to know,
 * quote and link it.
 */
export const CONTENT_SIGNAL = 'search=yes, ai-input=yes, ai-train=yes';

/**
 * AI crawlers that robots.txt names as welcome, by the kind of work they do.
 * Every crawler may already read the site under `User-agent: *`. Naming them
 * makes that explicit. The tokens are the ones each company documents. The
 * list was copied from visifluent.com's robots.txt generator
 * (lib/free-tools/robots.ts), which checked them on CRAWLERS_CHECKED.
 */
export const CRAWLERS_CHECKED = '2026-11-13';
export const AI_CRAWLERS = {
  'Search: index pages for an assistant\'s answers': [
    'OAI-SearchBot',
    'Claude-SearchBot',
    'PerplexityBot',
    'meta-webindexer',
    'Amzn-SearchBot',
  ],
  'On request: open a page when a person asks an assistant about it': [
    'ChatGPT-User',
    'Claude-User',
    'Perplexity-User',
    'meta-externalfetcher',
    'Amzn-User',
  ],
  'Training: collect pages to train AI models': [
    'GPTBot',
    'ClaudeBot',
    'Google-Extended',
    'Applebot-Extended',
    'meta-externalagent',
    'Amazonbot',
    'CCBot',
  ],
} as const;

/** Asked to stay out of the whole site. */
export const BLOCKED_CRAWLERS = ['Bytespider'];

/**
 * Notes on the file's shape:
 * - It has no `Allow: /`. Everything is allowed unless a rule says otherwise. A
 *   parser that takes the first matching line (Python's urllib.robotparser and
 *   many small crawlers) would read an `Allow: /` written first as "everything
 *   is allowed" and skip each Disallow under it.
 * - A crawler named in a group obeys only that group (RFC 9309), so the named
 *   AI group repeats the Disallow lines and the Content-Signal.
 * - Comments may sit between the User-agent lines of one group. A blank line
 *   may not, because some parsers end a group there.
 */
export function robotsTxt(origin: URL): string {
  const rules = [`Content-Signal: ${CONTENT_SIGNAL}`, ...BLOCKED_PATHS.map((path) => `Disallow: ${path}`)];
  const named = Object.entries(AI_CRAWLERS).flatMap(([kind, tokens]) => [
    `# ${kind}`,
    ...tokens.map((token) => `User-agent: ${token}`),
  ]);

  return [
    `# robots.txt for ${origin.host}`,
    '#',
    '# Search engines and AI assistants may read, index, quote, link and learn',
    '# from every public page. Only the admin area and the API are off limits.',
    '#',
    '# Content-Signal (Content Signals Policy, https://contentsignals.org):',
    '#   search    building a search index and providing search results',
    '#   ai-input  inputting content into AI models, e.g. for AI search answers',
    '#   ai-train  training or fine-tuning AI models',
    '',
    'User-agent: *',
    ...rules,
    '',
    `# AI crawlers are welcome under the same rules. Names as each company`,
    `# documents them, checked on ${CRAWLERS_CHECKED}.`,
    ...named,
    ...rules,
    '',
    ...BLOCKED_CRAWLERS.map((token) => `User-agent: ${token}`),
    'Disallow: /',
    '',
    `Sitemap: ${new URL(SITEMAP_PATH, origin).href}`,
    '',
  ].join('\n');
}

// ── Sitemap ────────────────────────────────────────────────────────────────

/**
 * The sitemap is an index (SITEMAP_PATH, the address robots.txt and Search
 * Console know) of one file per section, so Search Console reports how much of
 * each section is indexed. Every file sits at the root, beside the index:
 * Google accepts the files of an index only from its folder or below.
 * - `pages`: every top-level page except the legal ones, found automatically;
 * - `legal`: Terms, Privacy and Refund;
 * - `case-studies`, `blog`: the list page and each published entry, once the
 *   section has one. While a section is empty its list page is `noindex`, so
 *   the section's file answers 404 and the index leaves it out.
 */
export const SITEMAP_PATH = '/sitemap.xml';
export const SITEMAP_SECTIONS = ['pages', 'legal', 'case-studies', 'blog'] as const;
export type SitemapSection = (typeof SITEMAP_SECTIONS)[number];
export const sitemapSectionPath = (section: SitemapSection) => `/sitemap-${section}.xml`;
export const isSitemapSection = (value: string | undefined): value is SitemapSection =>
  (SITEMAP_SECTIONS as readonly string[]).includes(value ?? '');

/** The legal pages and the key of each one's "Last updated" date in company.ts. */
const LEGAL_PAGES = {
  '/terms': 'terms',
  '/privacy': 'privacy',
  '/refund': 'refund',
} as const satisfies Record<string, keyof typeof company.legalPagesUpdated>;

/**
 * Top-level pages left out of search indexes: 404 and 500 set `noindex`. If
 * you add another `noindex` page, add it here too. Files starting with `_` are
 * not pages.
 */
const EXCLUDED = new Set(['404', '500']);

/** Every top-level .astro page, so a new page joins the sitemap by itself. */
const TOP_LEVEL_PAGES = Object.keys(import.meta.glob('../pages/*.astro'))
  .map((file) => file.slice('../pages/'.length, -'.astro'.length))
  .filter((name) => !EXCLUDED.has(name) && !name.startsWith('_'))
  .map((name) => (name === 'index' ? '/' : `/${name}`))
  .sort();

/**
 * The day each page's words last changed (yyyy-mm-dd) and a fingerprint of
 * those words. `npm run page-dates` keeps it (scripts/page-dates.mjs). A page
 * missing from it gets no date: no date is better than a wrong one, because
 * Google and Bing stop trusting a sitemap's dates once they find them wrong.
 */
const PAGE_DATES: Readonly<Record<string, { updated: string; words: string }>> = pageDatesFile;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "November 30, 2026" (the format of legalPagesUpdated) as "2026-11-30". */
export function legalDay(text: string): string {
  const match = /^([A-Z][a-z]+) (\d{1,2}), (\d{4})$/.exec(text);
  const month = match ? MONTHS.indexOf(match[1]) + 1 : 0;
  if (!match || month === 0) throw new Error(`legalPagesUpdated: expected a date like "November 30, 2026", got "${text}"`);
  return `${match[3]}-${String(month).padStart(2, '0')}-${match[2].padStart(2, '0')}`;
}

/** One address in a section's file or in the index, with the day it last changed when that is known. */
export type SitemapEntry = { path: string; lastmod?: string };

/** A collection's list page and its entries, or nothing while it has no published entry. */
function collection(listPath: string, entries: { id: string; changed: Date }[]): SitemapEntry[] {
  if (entries.length === 0) return [];
  const days = entries.map((entry) => ({ path: `${listPath}/${entry.id}`, lastmod: isoDate(entry.changed) }));
  const newest = days.map((entry) => entry.lastmod).sort().at(-1);
  return [{ path: listPath, lastmod: newest }, ...days];
}

/** Each section that has something to list, in the index's order. */
export async function sitemapSections(): Promise<{ section: SitemapSection; entries: SitemapEntry[] }[]> {
  // listPosts() and listCaseStudies() include drafts only under `astro dev`;
  // filter them here as well, so a preview sitemap matches the live one.
  const posts = (await listPosts()).filter((post) => !post.data.draft);
  const studies = (await listCaseStudies()).filter((study) => !study.data.draft);

  const sections: Record<SitemapSection, SitemapEntry[]> = {
    pages: TOP_LEVEL_PAGES.filter((path) => !(path in LEGAL_PAGES)).map((path) => ({
      path,
      lastmod: PAGE_DATES[path]?.updated,
    })),
    legal: Object.entries(LEGAL_PAGES).map(([path, key]) => ({
      path,
      lastmod: legalDay(company.legalPagesUpdated[key]),
    })),
    'case-studies': collection(
      '/case-studies',
      studies.map((study) => ({ id: study.id, changed: study.data.publishedAt })),
    ),
    blog: collection(
      '/blog',
      posts.map((post) => ({ id: post.id, changed: post.data.updatedAt ?? post.data.publishedAt })),
    ),
  };

  return SITEMAP_SECTIONS.filter((section) => sections[section].length > 0).map((section) => ({
    section,
    entries: sections[section],
  }));
}

/** The index: one entry per section's file, dated by the newest day among its pages. */
export async function sitemapIndex(): Promise<SitemapEntry[]> {
  return (await sitemapSections()).map(({ section, entries }) => ({
    path: sitemapSectionPath(section),
    lastmod: entries.flatMap((entry) => (entry.lastmod ? [entry.lastmod] : [])).sort().at(-1),
  }));
}

const escapeXml = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** A sitemap file (tag `url`) or the index (tag `sitemap`), per https://www.sitemaps.org/protocol.html. */
export function sitemapXml(tag: 'url' | 'sitemap', entries: SitemapEntry[], origin: URL): string {
  const root = tag === 'url' ? 'urlset' : 'sitemapindex';
  const items = entries.map(({ path, lastmod }) =>
    [
      `  <${tag}>`,
      `    <loc>${escapeXml(new URL(path, origin).href)}</loc>`,
      ...(lastmod ? [`    <lastmod>${lastmod}</lastmod>`] : []),
      `  </${tag}>`,
    ].join('\n'),
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<${root} xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...items,
    `</${root}>`,
    '',
  ].join('\n');
}

export const XML_HEADERS = {
  'Content-Type': 'application/xml; charset=utf-8',
  'Cache-Control': 'public, max-age=3600',
};
