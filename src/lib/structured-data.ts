/**
 * Schema.org structured data (JSON-LD) for search engines and AI assistants.
 *
 * Base.astro puts one @graph in the <head> of every page: the company
 * (Organization, with its founder), the website (WebSite), the page itself
 * (WebPage or a subtype such as AboutPage), and its breadcrumb trail. A page
 * adds its own nodes (Article, Service, FAQ questions, ...) through Base's
 * `schema` and `pageSchema` props, and points at the shared ones with ref().
 *
 * Write addresses on this site as paths ("/services", "/#organization"):
 * Base turns them into absolute URLs with SITE_URL. Like the canonical link,
 * the graph is only written when SITE_URL is set at build time.
 *
 * Everything here restates facts the page itself shows (Google's rule for
 * structured data), built from src/config/*. Don't add facts the site doesn't
 * state, and avoid Google's rich-result types (Product, SoftwareApplication,
 * Course, Review) unless every field they require is true and shown on the page:
 * a half-filled one is reported as an error in Search Console.
 */
import { community, company, founder, product } from '../config/company';
import { seoPackages } from '../config/packages';

export type SchemaNode = { [key: string]: unknown };

/** The shared nodes every page's graph holds, by @id. */
export const IDS = {
  organization: '/#organization',
  website: '/#website',
  founder: '/#founder',
  logo: '/#logo',
} as const;

/** A reference to a node by its @id, e.g. ref(IDS.organization). */
export const ref = (id: string) => ({ '@id': id });

/** 512 x 512 PNG of the logomark, made by scripts/share-images.mjs. */
export const LOGO = { path: '/logo.png', width: 512, height: 512 } as const;

/** The company, as the site's footer, About page and legal pages state it. */
export function organizationNode(): SchemaNode {
  return {
    '@type': 'Organization',
    '@id': IDS.organization,
    name: company.legalName,
    legalName: company.legalName,
    url: '/',
    logo: { '@type': 'ImageObject', '@id': IDS.logo, url: LOGO.path, width: LOGO.width, height: LOGO.height, caption: company.legalName },
    image: ref(IDS.logo),
    address: {
      '@type': 'PostalAddress',
      streetAddress: company.address.street,
      addressLocality: company.address.city,
      addressRegion: company.address.region,
      postalCode: company.address.postalCode,
      addressCountry: company.address.country,
    },
    founder: {
      '@type': 'Person',
      '@id': IDS.founder,
      name: founder.name,
      url: founder.websiteUrl,
      sameAs: [founder.linkedinUrl],
      worksFor: ref(IDS.organization),
    },
    brand: { '@type': 'Brand', name: product.name, url: product.url },
    ...(company.contactEmail
      ? {
          email: company.contactEmail,
          contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: company.contactEmail, url: '/contact' },
        }
      : {}),
  };
}

export function websiteNode(): SchemaNode {
  return {
    '@type': 'WebSite',
    '@id': IDS.website,
    url: '/',
    name: company.legalName,
    publisher: ref(IDS.organization),
    inLanguage: 'en',
  };
}

/** One step of a breadcrumb trail. Home is added by Base. */
export type Crumb = { name: string; path: string };

export function breadcrumbNode(pagePath: string, trail: readonly Crumb[]): SchemaNode {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${pagePath}#breadcrumb`,
    itemListElement: [{ name: 'Home', path: '/' }, ...trail].map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: crumb.path,
    })),
  };
}

/** Questions and answers shown on the page (home, /pricing), for the WebPage's FAQPage type. */
export function faqEntities(faqs: readonly { q: string; a: string }[]): SchemaNode[] {
  return faqs.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: item.a },
  }));
}

/** A price per month or year. `taxExcluded` only where the site says prices exclude taxes (the SEO packages). */
const offer = (price: number, unitCode: 'MON' | 'ANN', name: string, url: string, taxExcluded = false): SchemaNode => ({
  '@type': 'Offer',
  name,
  url,
  price,
  priceCurrency: 'USD',
  priceSpecification: {
    '@type': 'UnitPriceSpecification',
    price,
    priceCurrency: 'USD',
    unitCode,
    referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitCode },
    ...(taxExcluded ? { valueAddedTaxIncluded: false } : {}),
  },
});

/**
 * The services sold by the company (Terms & Conditions, sections 1 and 10).
 * With `prices`, the SEO service lists the monthly packages and the training
 * lists the Skool tiers: pass it only on pages that show those prices.
 */
export function serviceNodes({ prices = false, descriptions = {} as Partial<Record<'seo' | 'websites' | 'consulting', string>> } = {}): SchemaNode[] {
  const service = (id: string, name: string, serviceType: string, description?: string) => ({
    '@type': 'Service',
    '@id': `/services#${id}`,
    name,
    serviceType,
    ...(description ? { description } : {}),
    provider: ref(IDS.organization),
    url: '/services',
  });
  return [
    {
      ...service('seo', 'SEO', 'Search engine optimization', descriptions.seo),
      ...(prices ? { offers: seoPackages.map((p) => offer(p.price, 'MON', `${p.name} SEO package`, '/pricing', true)) } : {}),
    },
    service('websites', 'Website design and development', 'Website design and development', descriptions.websites),
    service('consulting', 'Consulting', 'SEO and website consulting', descriptions.consulting),
  ];
}

/** Training and courses in the Skool community, with each tier's monthly and yearly price. */
export function trainingNode({ prices = false } = {}): SchemaNode {
  return {
    '@type': 'Service',
    '@id': '/training#training',
    name: `Training and courses: ${community.name}`,
    serviceType: 'Online training and courses',
    provider: ref(IDS.organization),
    url: '/training',
    ...(prices
      ? {
          offers: community.tiers.flatMap((tier) => [
            offer(tier.monthlyUsd, 'MON', `${tier.name} membership, monthly`, community.url),
            offer(tier.yearlyUsd, 'ANN', `${tier.name} membership, yearly`, community.url),
          ]),
        }
      : {}),
  };
}

/** Visifluent, the software service the company owns and operates. */
export function platformNode(description: string): SchemaNode {
  return {
    '@type': 'Service',
    '@id': '/platform#visifluent',
    name: product.name,
    serviceType: 'Software as a service for SEO and AI search visibility',
    description,
    url: product.url,
    provider: ref(IDS.organization),
    brand: { '@type': 'Brand', name: product.name },
  };
}

/** Keys whose values are addresses on this site, written as paths. */
const ADDRESS_KEYS = new Set(['@id', 'url', 'item', 'mainEntityOfPage']);

/** Turns "/path" values under address keys into absolute URLs on `site`. */
export function absolutize<T>(value: T, site: URL): T {
  if (Array.isArray(value)) return value.map((item) => absolutize(item, site)) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, inner]) => [
        key,
        ADDRESS_KEYS.has(key) && typeof inner === 'string' && inner.startsWith('/') && !inner.startsWith('//')
          ? new URL(inner, site).href
          : absolutize(inner, site),
      ]),
    ) as T;
  }
  return value;
}

/**
 * The JSON for a <script type="application/ld+json">. "<" is escaped, so no
 * text in it can close the script element early.
 */
export const jsonLdScript = (graph: SchemaNode[]) =>
  JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
