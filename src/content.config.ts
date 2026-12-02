import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { founder } from './config/company';
import { blogPostTitle, caseStudyTitle, searchDescription, snippetProblems, SEARCH_TITLE_MAX, SEARCH_DESCRIPTION_MAX } from './lib/search-snippet';

/**
 * Optional shorter versions of the title and description for search results
 * (src/lib/search-snippet.ts). Required when the page's own would be cut off.
 */
const searchFields = {
  /** The whole <title>, used as written, e.g. "Client: the result | Case Study". */
  seoTitle: z.string().max(SEARCH_TITLE_MAX).optional(),
  seoDescription: z.string().max(SEARCH_DESCRIPTION_MAX).optional(),
};

/** Refuses an entry whose search title or description would be cut off or too thin. */
const checkSnippet =
  (pageTitle: (data: { title: string; description: string; seoTitle?: string }) => string) =>
  (data: { title: string; description: string; seoTitle?: string; seoDescription?: string }, ctx: z.RefinementCtx) => {
    for (const problem of snippetProblems(pageTitle(data), searchDescription(data))) {
      ctx.addIssue({ code: 'custom', path: [problem.field], message: problem.message });
    }
  };

/*
 * Blog posts and case studies, one Markdown file each, in src/content/blog and
 * src/content/case-studies. A file's name becomes its address: blog/my-post.md
 * is published at /blog/my-post. Templates and rules: docs/content-guide.md.
 *
 * Both folders start empty. Until the first entry is published, the index
 * pages show an empty state and ask search engines not to index them. Astro
 * logs "No files found matching" for an empty folder; that warning is expected.
 */

const blog = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    /** One or two sentences: shown in the list and used as the search description. */
    description: z.string().max(200),
    publishedAt: z.coerce.date(),
    updatedAt: z.coerce.date().optional(),
    author: z.string().default(founder.name),
    tags: z.array(z.string()).default([]),
    /** Drafts are visible with `astro dev` but never published. */
    draft: z.boolean().default(false),
    ...searchFields,
  }).superRefine(checkSnippet(blogPostTitle)),
});

const caseStudies = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/case-studies' }),
  schema: z.object({
    title: z.string(),
    description: z.string().max(200),
    /** The client's name, or an anonymous description such as "A US home-services company". */
    client: z.string(),
    /** client-approved: the client agreed in writing to be named. anonymized: nothing identifies the client. */
    permission: z.enum(['client-approved', 'anonymized']),
    industry: z.string(),
    location: z.string().optional(),
    /**
     * Who did and billed the work. company: Marketing Chains LLC. founder: the
     * client was Kastriot Tanaj's own client from before the company was
     * created, and Kastriot Tanaj did and billed the work personally, not the
     * company. Founder work is labelled on every page that shows it, is written
     * in the third person (never "we"), and is left out of the home page.
     */
    deliveredBy: z.enum(['company', 'founder']).default('company'),
    /** Only what Marketing Chains LLC sells (Terms & Conditions, sections 1 and 10). */
    services: z.array(z.enum(['SEO', 'Website design and development', 'Consulting', 'Visifluent'])).min(1),
    /** The period the results cover, e.g. "January to June 2026". */
    period: z.string(),
    /** Every number needs its source, e.g. "Google Search Console". */
    results: z
      .array(
        z.object({
          value: z.string(),
          label: z.string(),
          source: z.string(),
        }),
      )
      .min(1)
      .max(4),
    publishedAt: z.coerce.date(),
    draft: z.boolean().default(false),
    ...searchFields,
  }).superRefine(checkSnippet(caseStudyTitle)),
});

export const collections = { blog, caseStudies };
