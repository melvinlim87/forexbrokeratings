'use client';
// BreadcrumbList JSON-LD for the section pages that have no breadcrumb markup of their own. Read from the URL,
// so it needs no change to those pages. Review pages, posts, categories and countries declare their own.
import { usePathname } from 'next/navigation';
import { JsonLd } from '@/components/seo/json-ld';
import { breadcrumbLd, type Crumb } from '@/lib/seo';

const T: Record<string, Crumb[]> = {
  '/brokers/': [{ name: 'Brokers', path: '/brokers/' }],
  '/prop-firms/': [{ name: 'Prop firms', path: '/prop-firms/' }],
  '/compare/': [{ name: 'Compare', path: '/compare/' }],
  '/promotions/': [{ name: 'Promotions', path: '/promotions/' }],
  '/rebates/': [{ name: 'FX Cashback Portal', path: '/rebates/' }],
  '/safety/': [{ name: 'Brokers to avoid', path: '/safety/' }],
  '/check/': [{ name: 'Check a website', path: '/check/' }],
  '/watch/': [{ name: 'Broker Watch', path: '/watch/' }],
  '/news/': [{ name: 'News', path: '/news/' }],
  '/blog/': [{ name: 'Blog', path: '/blog/' }],
  '/best/': [{ name: 'Best brokers', path: '/best/' }],
  '/best/beginner-brokers/': [{ name: 'Best brokers', path: '/best/' }, { name: 'Beginners', path: '/best/beginner-brokers/' }],
  '/best/ecn-brokers/': [{ name: 'Best brokers', path: '/best/' }, { name: 'ECN', path: '/best/ecn-brokers/' }],
  '/best/low-spread-brokers/': [{ name: 'Best brokers', path: '/best/' }, { name: 'Low spread', path: '/best/low-spread-brokers/' }],
  '/rankings/': [{ name: 'Rankings', path: '/rankings/' }],
  '/top-10/': [{ name: 'Top 10 brokers', path: '/top-10/' }],
  '/singapore/': [{ name: 'Singapore', path: '/singapore/' }],
  '/finder/': [{ name: 'Broker finder', path: '/finder/' }],
  '/ib-programmes/': [{ name: 'IB programmes', path: '/ib-programmes/' }],
  '/report/': [{ name: 'Data report', path: '/report/' }],
  '/changelog/': [{ name: 'What we checked', path: '/changelog/' }],
  '/learn/': [{ name: 'Learn', path: '/learn/' }],
  '/guides/how-to-choose/': [{ name: 'How to choose a broker', path: '/guides/how-to-choose/' }],
};

/** `extra` maps more paths to crumbs (the layout passes the Learn guides, whose titles live in content files). */
export default function AutoBreadcrumbs({ extra = {} }: { extra?: Record<string, Crumb[]> }) {
  const raw = usePathname() || '/';
  const key = raw.endsWith('/') ? raw : `${raw}/`;
  const crumbs = extra[key] ?? T[key];
  return crumbs ? <JsonLd data={breadcrumbLd(crumbs)} /> : null;
}
