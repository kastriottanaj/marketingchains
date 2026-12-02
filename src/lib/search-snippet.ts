/**
 * The title and description search engines show for a blog post or case study.
 *
 * Google cuts titles after about 60 characters and descriptions after about
 * 160, so a long headline or summary needs a shorter version for search:
 * `seoTitle` (the whole <title>, used as written) and `seoDescription` in the
 * entry's frontmatter. The headline and summary on the page stay as they are.
 * src/content.config.ts refuses an entry whose search title or description
 * is out of range, so `npm run build` names the file to fix.
 */
import { company } from '../config/company';

export const SEARCH_TITLE_MAX = 60;
export const SEARCH_DESCRIPTION_MIN = 70;
export const SEARCH_DESCRIPTION_MAX = 160;

type Snippet = { title: string; description: string; seoTitle?: string; seoDescription?: string };

/** The <title> of a case study. */
export const caseStudyTitle = (entry: Snippet) => entry.seoTitle ?? `${entry.title} | Case Study | ${company.legalName}`;

/** The <title> of a blog post. */
export const blogPostTitle = (entry: Snippet) => entry.seoTitle ?? `${entry.title} | ${company.legalName}`;

/** The meta description of either. */
export const searchDescription = (entry: Snippet) => entry.seoDescription ?? entry.description;

/** Why a search title or description is out of range, with the field to add or fix. */
export function snippetProblems(title: string, description: string): { field: 'seoTitle' | 'seoDescription'; message: string }[] {
  const problems: { field: 'seoTitle' | 'seoDescription'; message: string }[] = [];
  if (title.length > SEARCH_TITLE_MAX) {
    problems.push({
      field: 'seoTitle',
      message: `The page title "${title}" has ${title.length} characters, and search results cut titles after about ${SEARCH_TITLE_MAX}. Add a seoTitle of ${SEARCH_TITLE_MAX} characters at most.`,
    });
  }
  if (description.length > SEARCH_DESCRIPTION_MAX || description.length < SEARCH_DESCRIPTION_MIN) {
    problems.push({
      field: 'seoDescription',
      message: `The search description has ${description.length} characters. Add a seoDescription of ${SEARCH_DESCRIPTION_MIN} to ${SEARCH_DESCRIPTION_MAX} characters.`,
    });
  }
  return problems;
}
