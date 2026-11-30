/**
 * Single source of truth for the legal facts that appear across the site
 * (footer, Terms, Privacy, structured data). Edit them here, not in templates.
 */

export const company = {
  legalName: 'Marketing Chains LLC',
  jurisdiction: 'Delaware, USA',
  address: {
    street: '8 The Green STE R',
    city: 'Dover',
    region: 'DE',
    postalCode: '19901',
    country: 'US',
  },
  copyrightYear: 2026,
  /**
   * Shown in the footer, the contact section, and the legal pages, and the
   * default recipient of contact-form notifications (override with CONTACT_TO).
   * Set it to undefined to hide it.
   */
  contactEmail: 'kastriot@marketingchains.com' as string | undefined,
  /**
   * The "Last updated" date shown on each legal page. Change a page's date
   * whenever its text changes, including through the values in this file
   * (the contact email and the community name appear on all three pages).
   */
  legalPagesUpdated: {
    terms: 'November 30, 2026',
    privacy: 'November 30, 2026',
    refund: 'November 30, 2026',
  },
} as const;

export const product = {
  name: 'Visifluent',
  domain: 'visifluent.com',
  url: 'https://visifluent.com',
  /** The service's own legal and pricing pages, referenced from /terms and /privacy. */
  termsUrl: 'https://visifluent.com/terms',
  privacyUrl: 'https://visifluent.com/privacy',
  pricingUrl: 'https://visifluent.com/pricing',
  crawlerUrl: 'https://visifluent.com/bot',
} as const;

/** The person who runs the company, and the profiles linked from the Leadership section. */
export const founder = {
  name: 'Kastriot Tanaj',
  websiteUrl: 'https://kastriottanaj.com',
  websiteLabel: 'kastriottanaj.com',
  linkedinUrl: 'https://www.linkedin.com/in/seo-kastriot-tanaj/',
  linkedinLabel: 'linkedin.com/in/seo-kastriot-tanaj',
} as const;

/**
 * The training community on Skool, sold and billed by Marketing Chains LLC.
 * The name must match the community's name on Skool exactly, because banks and
 * payment reviewers compare the two. Update these fields if it changes.
 *
 * Membership is paid since November 2026: three tiers (Standard, Premium, VIP).
 * `monthlyFromUsd` is the lowest monthly price Skool shows on the join button
 * ("JOIN $19/month", checked 30 November 2026). The site says "from" this
 * price; the price of each tier is shown on Skool before joining.
 */
export const community = {
  name: 'AI SEO - Marketing Hub',
  url: 'https://www.skool.com/ai-seo-marketing-club-6607/about',
  label: 'skool.com/ai-seo-marketing-club-6607',
  monthlyFromUsd: 19,
  tiers: ['Standard', 'Premium', 'VIP'],
} as const;

/** "8 The Green STE R, Dover, DE 19901" */
export const registeredAddress = `${company.address.street}, ${company.address.city}, ${company.address.region} ${company.address.postalCode}`;
