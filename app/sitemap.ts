import { MetadataRoute } from 'next';
import brokersJson from './preview-hero/_data/generated/brokers.json';
import propFirmsJson from './preview-hero/_data/generated/prop-firms.json';
import { getArticleSlugs } from '@/lib/articles';
import { articlesMeta } from '@/lib/articles-meta';
import { getAllCountrySlugs } from '@/lib/countries';
import { absoluteUrl } from '@/lib/site.mjs';
import { reviewPages } from '@/lib/review-pages.mjs';
import { isThinBroker } from '@/lib/seo-index.mjs';
import { landingData, comparePairs } from '@/lib/landing.mjs';
import siteStats from '@/lib/site-stats.json';
import { allGuides } from '@/content/learn';

// Every indexable canonical URL, absolute and with the trailing slash the site serves
// (data-validation/URL_STRUCTURE_2026-10-16.md §5), each with a lastmod. Left out:
//  - retired URLs (/broker/, /prop-firm/, /preview-hero/) and duplicate reviews: they 301;
//  - /search/ (noindex) and thin broker reviews (noindex, see lib/seo-index.mjs).
// lastmod is the record's own verification date; pages built from the whole registry carry the registry's check date
// (lib/site-stats.json). Pages with neither (static guides) carry no lastmod rather than an invented one.
// Google ignores priority and changefreq, so they are not set.

type Dated = { slug: string; lastVerified?: string };
const dateOf = (rows: Dated[]) => new Map(rows.filter((r) => r.lastVerified).map((r) => [r.slug, r.lastVerified as string]));
const BROKER_DATES = dateOf((brokersJson as unknown as { brokers: Dated[] }).brokers);
const FIRM_DATES = dateOf((propFirmsJson as unknown as { propFirms: Dated[] }).propFirms);
const ARTICLE_DATES = new Map(articlesMeta.map((a) => [a.slug, a.date]));
const REGISTRY_DATE = siteStats.checkedAt;

const entry = (path: string, date?: string): MetadataRoute.Sitemap[number] =>
  date ? { url: absoluteUrl(path), lastModified: date } : { url: absoluteUrl(path) };

// Pages built from the registry: dated with its check date.
const REGISTRY_PAGES = [
  '/', '/brokers/', '/prop-firms/', '/compare/', '/promotions/', '/rebates/', '/safety/', '/check/', '/watch/', '/news/',
  '/best/', '/best/beginner-brokers/', '/best/ecn-brokers/', '/best/low-spread-brokers/',
  '/rankings/', '/top-10/', '/top-10-forex-brokers-2026/', '/singapore/',
  '/finder/', '/ib-programmes/', '/report/', '/changelog/',
  '/brokers/regulator/', '/brokers/platform/', '/brokers/country/', '/brokers/payment/', '/brokers/feature/',
];
// Hand-written pages: no date we can stand behind.
const STATIC_PAGES = ['/guides/how-to-choose/', '/methodology/', '/blog/', '/about/', '/contact/', '/privacy/', '/terms/'];
const CATEGORY_SLUGS = ['ecn', 'mt4', 'low-spread', 'us-friendly', 'fca-regulated', 'copy-trading', 'zero-deposit', 'ctrader'];
const BLOG_CATEGORY_SLUGS = ['reviews', 'comparisons', 'guides', 'market-intelligence', 'trading-strategy', 'trader-safety', 'prop-trading'];

export default function sitemap(): MetadataRoute.Sitemap {
  const { brokerPages, firmPages } = reviewPages();
  const land = landingData() as Record<'regulators' | 'platforms' | 'countries' | 'payments' | 'features', Array<{ slug: string }>>;
  let articleSlugs: string[] = [];
  try { articleSlugs = getArticleSlugs(); } catch { /* no articles folder */ }

  return [
    ...REGISTRY_PAGES.map((p) => entry(p, REGISTRY_DATE)),
    ...STATIC_PAGES.map((p) => entry(p)),
    ...land.regulators.map((r) => entry(`/brokers/regulator/${r.slug}/`, REGISTRY_DATE)),
    ...land.platforms.map((p) => entry(`/brokers/platform/${p.slug}/`, REGISTRY_DATE)),
    ...land.countries.map((p) => entry(`/brokers/country/${p.slug}/`, REGISTRY_DATE)),
    ...land.payments.map((p) => entry(`/brokers/payment/${p.slug}/`, REGISTRY_DATE)),
    ...land.features.map((p) => entry(`/brokers/feature/${p.slug}/`, REGISTRY_DATE)),
    ...(comparePairs().pairs as Array<{ slug: string; thin: boolean }>).filter((p) => !p.thin).map((p) => entry(`/compare/${p.slug}/`, REGISTRY_DATE)),
    ...brokerPages.filter((s: string) => !isThinBroker(s)).map((s: string) => entry(`/brokers/${s}/`, BROKER_DATES.get(s) ?? REGISTRY_DATE)),
    ...firmPages.map((s: string) => entry(`/prop-firms/${s}/`, FIRM_DATES.get(s) ?? REGISTRY_DATE)),
    ...articleSlugs.map((s) => entry(`/blog/${s}/`, ARTICLE_DATES.get(s))),
    entry('/learn/'),
    ...allGuides().map((g) => entry(`/learn/${g.slug}/`, g.updated)),
    ...BLOG_CATEGORY_SLUGS.map((s) => entry(`/blog/category/${s}/`)),
    ...CATEGORY_SLUGS.map((s) => entry(`/category/${s}/`, REGISTRY_DATE)),
    ...getAllCountrySlugs().map((s) => entry(`/country/${s}/`, REGISTRY_DATE)),
  ];
}
