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
    terms: 'November 16, 2026',
    privacy: 'November 29, 2026',
    refund: 'November 16, 2026',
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
 * payment reviewers compare the two. Update all three fields if it changes.
 */
export const community = {
  name: 'AI SEO - Marketing Hub',
  url: 'https://www.skool.com/ai-seo-marketing-club-6607/about',
  label: 'skool.com/ai-seo-marketing-club-6607',
} as const;

/** "8 The Green STE R, Dover, DE 19901" */
export const registeredAddress = `${company.address.street}, ${company.address.city}, ${company.address.region} ${company.address.postalCode}`;
