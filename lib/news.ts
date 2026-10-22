// Market-news feed written by scripts/news/run.mjs (public/news-feed.json). Official sources only; every item links to
// the publisher. See scripts/news/README.md.

import feed from '@/public/news-feed.json';

export type NewsImpact = 'high' | 'medium' | 'low';
export type NewsItem = {
  id: string;
  source: string;
  sourceUrl: string;
  title: string;
  summary: string;
  publishedAt: string;
  publishedAtKind: 'official' | 'observed';
  region: string;
  currencies: string[];
  category: string;
  impact: NewsImpact;
};
type Feed = {
  generatedAt: string;
  count: number;
  sources: { id: string; name: string; status: 'ok' | 'off' | 'error'; items?: number; note?: string }[];
  items: NewsItem[];
};

const data = feed as unknown as Feed;

export const NEWS_ITEMS: NewsItem[] = data.items;
export const NEWS_SOURCES = data.sources;
export const NEWS_GENERATED_AT = data.generatedAt;

export const NEWS_CATEGORIES: Record<string, string> = {
  rates: 'Interest rates',
  inflation: 'Inflation',
  jobs: 'Jobs',
  growth: 'Growth',
  retail: 'Retail sales',
  speeches: 'Speeches',
  other: 'Other',
};

/** The newest high-impact items, for the home page strip. */
export function latestHighImpact(n: number): NewsItem[] {
  return NEWS_ITEMS.filter((i) => i.impact === 'high').slice(0, n);
}

// UTC, so a build in any timezone prints the same time.
export function newsTime(iso: string): string {
  const d = new Date(iso);
  const date = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC' });
  return `${date}, ${time} UTC`;
}

export function newsDay(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

export const publisherHost = (url: string) => {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return 'source'; }
};
