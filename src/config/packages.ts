/**
 * Monthly SEO packages, shown on the home page.
 *
 * Prices are in US dollars per month and exclude taxes. The owner set them on
 * 30 November 2026 as the US-dollar equivalent of an existing price list
 * (CHF 1,250 / 1,750 / 2,750 at about 1 CHF = 1.22 USD, rounded to $25).
 *
 * Each engagement is still confirmed in a written proposal (Terms &
 * Conditions, section 10), so the home page says so next to the prices. If
 * these change, also update the FAQ answer on the home page that names them,
 * and /pricing once it lists them.
 */
export interface SeoPackage {
  name: string;
  /** US dollars per month, excluding taxes. */
  price: number;
  /** One line on who the package suits. */
  summary: string;
  recommended?: boolean;
}

export const seoPackages: readonly SeoPackage[] = [
  { name: 'Starter', price: 1525, summary: 'For one website building a steady base in search.' },
  { name: 'Growth', price: 2125, summary: 'For businesses ready to grow in Google and in AI answers.', recommended: true },
  { name: 'Scale', price: 3350, summary: 'For larger sites and competitive markets.' },
];

/** "$1,525" */
export const formatUsd = (amount: number) => `$${amount.toLocaleString('en-US')}`;
