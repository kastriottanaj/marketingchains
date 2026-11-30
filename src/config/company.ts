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
  /**
   * How a customer can pay for a paid plan: the methods Stripe's checkout offers
   * on Visifluent's account, as visifluent.com/terms names them (updated
   * 22 November 2026). Used by /terms, /refund, /privacy, and /pricing.
   */
  paymentMethods: 'card, Apple Pay, Google Pay, Link (which can also pay from a US bank account), Cash App Pay, or Amazon Pay',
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
 * Membership is paid since November 2026, in three tiers. The tiers, prices
 * (US dollars), and benefits below are copied from the community's Skool
 * settings as of 30 November 2026; keep them identical to Skool. They are shown
 * on /pricing and /training, and the lowest monthly price is the "from" price
 * on /pricing, /services, and /about.
 */
export interface CommunityTier {
  name: string;
  monthlyUsd: number;
  yearlyUsd: number;
  benefits: readonly string[];
}

const communityTiers: readonly CommunityTier[] = [
  {
    name: 'Standard',
    monthlyUsd: 19,
    yearlyUsd: 190,
    benefits: ['SEO Basics course', 'WordPress Basics course', 'Visifluent website audit training', 'Essential SEO templates and checklists', 'Monthly live group Q&A'],
  },
  {
    name: 'Premium',
    monthlyUsd: 39,
    yearlyUsd: 390,
    benefits: ['Everything in Standard', 'Advanced SEO course', 'Advanced WordPress course', 'Full templates and resource library', 'Additional monthly practical workshop', 'Group website reviews during workshops'],
  },
  {
    name: 'VIP',
    monthlyUsd: 79,
    yearlyUsd: 790,
    benefits: ['Everything in Premium', 'Monthly private 30-minute coaching call', 'Personal SEO action plan', 'Priority support within 2 business days'],
  },
];

export const community = {
  name: 'AI SEO - Marketing Hub',
  url: 'https://www.skool.com/ai-seo-marketing-club-6607/about',
  label: 'skool.com/ai-seo-marketing-club-6607',
  tiers: communityTiers,
} as const;

/** The lowest monthly membership price (19), for "from $19 a month". */
export const communityMonthlyFrom = Math.min(...communityTiers.map((tier) => tier.monthlyUsd));

/** "Standard, Premium, and VIP" */
export const communityTierNames = `${communityTiers.slice(0, -1).map((tier) => tier.name).join(', ')}, and ${communityTiers.at(-1)?.name}`;

/** "8 The Green STE R, Dover, DE 19901" */
export const registeredAddress = `${company.address.street}, ${company.address.city}, ${company.address.region} ${company.address.postalCode}`;
