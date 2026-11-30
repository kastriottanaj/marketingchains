import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

/** Drafts show up while previewing with `astro dev`, never on the live site. */
const isVisible = (entry: { data: { draft: boolean } }) => import.meta.env.DEV || !entry.data.draft;

const newestFirst = (a: { data: { publishedAt: Date } }, b: { data: { publishedAt: Date } }) =>
  b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf();

export async function listPosts(): Promise<CollectionEntry<'blog'>[]> {
  return (await getCollection('blog', isVisible)).sort(newestFirst);
}

export async function listCaseStudies(): Promise<CollectionEntry<'caseStudies'>[]> {
  return (await getCollection('caseStudies', isVisible)).sort(newestFirst);
}

/** One published entry by its address, or undefined (the page then answers 404). */
export async function findPost(slug: string | undefined) {
  const entry = slug ? await getEntry('blog', slug) : undefined;
  return entry && isVisible(entry) ? entry : undefined;
}

export async function findCaseStudy(slug: string | undefined) {
  const entry = slug ? await getEntry('caseStudies', slug) : undefined;
  return entry && isVisible(entry) ? entry : undefined;
}

/** "November 29, 2026". Dates in frontmatter have no time zone, so format them in UTC. */
export const formatDate = (date: Date) =>
  date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

/** "2026-11-29", for the datetime attribute of <time>. */
export const isoDate = (date: Date) => date.toISOString().slice(0, 10);
