import { MetadataRoute } from 'next';
import brokersJson from './preview-hero/_data/generated/brokers.json';
import propFirmsJson from './preview-hero/_data/generated/prop-firms.json';
import { getArticleSlugs } from '@/lib/articles';
import { articlesMeta } from '@/lib/articles-meta';
import { getAllCountrySlugs } from '@/lib/countries';
import { absoluteUrl } from '@/lib/site.mjs';
import { reviewPages } from '@/lib/review-pages.mjs';

// Only live, indexable canonical URLs, absolute and with the trailing slash the site serves
// (data-validation/URL_STRUCTURE_2026-10-16.md §5). Retired URLs (/broker/, /prop-firm/, /preview-hero/), duplicate
// reviews (they 301) and /search/ (noindex) are left out. lastModified is the record's own date and is omitted where
// we have none; Google ignores priority and changefreq, so they are not set.

type Dated = { slug: string; lastVerified?: string };
const dateOf = (rows: Dated[]) => new Map(rows.filter((r) => r.lastVerified).map((r) => [r.slug, r.lastVerified as string]));
const BROKER_DATES = dateOf((brokersJson as unknown as { brokers: Dated[] }).brokers);
const FIRM_DATES = dateOf((propFirmsJson as unknown as { propFirms: Dated[] }).propFirms);
const ARTICLE_DATES = new Map(articlesMeta.map((a) => [a.slug, a.date]));

const entry = (path: string, date?: string): MetadataRoute.Sitemap[number] =>
  date ? { url: absoluteUrl(path), lastModified: date } : { url: absoluteUrl(path) };

const STATIC_PAGES = [
  '/', '/brokers/', '/prop-firms/', '/compare/', '/promotions/', '/safety/', '/check/', '/watch/',
  '/news/', '/best/', '/best/beginner-brokers/', '/best/ecn-brokers/', '/best/low-spread-brokers/',
  '/rankings/', '/top-10/', '/top-10-forex-brokers-2026/', '/singapore/',
  '/guides/how-to-choose/', '/methodology/', '/blog/',
];
const CATEGORY_SLUGS = ['ecn', 'mt4', 'low-spread', 'us-friendly', 'fca-regulated', 'copy-trading', 'zero-deposit', 'ctrader'];
const BLOG_CATEGORY_SLUGS = ['reviews', 'comparisons', 'guides'];

export default function sitemap(): MetadataRoute.Sitemap {
  const { brokerPages, firmPages } = reviewPages();
  let articleSlugs: string[] = [];
  try { articleSlugs = getArticleSlugs(); } catch { /* no articles folder */ }

  return [
    ...STATIC_PAGES.map((p) => entry(p)),
    ...brokerPages.map((s) => entry(`/brokers/${s}/`, BROKER_DATES.get(s))),
    ...firmPages.map((s) => entry(`/prop-firms/${s}/`, FIRM_DATES.get(s))),
    ...articleSlugs.map((s) => entry(`/blog/${s}/`, ARTICLE_DATES.get(s))),
    ...BLOG_CATEGORY_SLUGS.map((s) => entry(`/blog/category/${s}/`)),
    ...CATEGORY_SLUGS.map((s) => entry(`/category/${s}/`)),
    ...getAllCountrySlugs().map((s) => entry(`/country/${s}/`)),
  ];
}
