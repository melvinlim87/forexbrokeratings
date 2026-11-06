// Shared SEO helpers: metadata that always fits search-result limits, and JSON-LD builders.
// Titles are at most 60 characters and descriptions at most 155 (scripts/seo-check.mjs enforces both).
// Every canonical is an absolute URL with the trailing slash the export serves (lib/site.mjs).

import type { Metadata } from 'next';
import { SITE_NAME, SITE_URL, absoluteUrl, pagePath } from './site.mjs';

export const TITLE_MAX = 60;
export const DESC_MAX = 155;

const SUFFIX = new RegExp(`\\s*[|\\u2013\\u2014-]\\s*${SITE_NAME}\\s*$`, 'i');

/** Cut at the last word boundary that fits `max`, without a dangling joiner. */
function cut(text: string, max: number): string {
  if (text.length <= max) return text;
  const slice = text.slice(0, max + 1);
  const at = slice.lastIndexOf(' ');
  return slice.slice(0, at > max * 0.5 ? at : max).replace(/[\s,;:|&–—-]+$/, '');
}

/**
 * A title of at most 60 characters. A trailing "| Forex Broker Ratings" goes first, then the text after the last
 * separator (": ", " | ", " - "), then words from the end.
 */
export function fitTitle(title: string, max = TITLE_MAX): string {
  let t = title.replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  t = t.replace(SUFFIX, '').trim();
  if (t.length <= max) return t;
  for (const sep of [' | ', ' — ', ' – ', ': ', ', ']) {
    const i = t.lastIndexOf(sep);
    if (i > 12) {
      const head = t.slice(0, i).trim();
      // A short head ("ATFX Review 2026") says too little; prefer the longer cut below.
      if (head.length <= max && head.length >= 40) return head;
    }
  }
  return `${cut(t, max - 1)}…`;
}

/** A description of at most 155 characters, cut at a sentence end where one fits, else at a word with "…". */
export function fitDescription(desc: string, max = DESC_MAX): string {
  const d = desc.replace(/\s+/g, ' ').trim();
  if (d.length <= max) return d;
  const window = d.slice(0, max);
  const sentence = Math.max(window.lastIndexOf('. '), window.lastIndexOf('! '), window.lastIndexOf('? '));
  if (sentence > max * 0.6) return window.slice(0, sentence + 1);
  return `${cut(d, max - 1)}…`;
}

export interface PageMeta {
  /** Path on this site, for example "/brokers/pepperstone/". */
  path: string;
  title: string;
  description: string;
  /** "website" for lists and hubs, "article" for reviews and posts. */
  type?: 'website' | 'article';
  /** ISO date of the last verified change. */
  modified?: string;
  published?: string;
  /** Keep the page out of the index (still followed). */
  noindex?: boolean;
  keywords?: string;
  /** Image path, default /og-image.png. */
  image?: string;
}

/** Complete, consistent metadata: title, description, canonical, Open Graph and Twitter. */
export function buildMetadata(m: PageMeta): Metadata {
  const title = fitTitle(m.title);
  const description = fitDescription(m.description);
  const url = pagePath(m.path);
  const image = m.image ?? '/og-image.png';
  return {
    title,
    description,
    ...(m.keywords ? { keywords: m.keywords } : {}),
    alternates: { canonical: url },
    robots: m.noindex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      locale: 'en_US',
      type: m.type ?? 'website',
      ...(m.type === 'article' && m.published ? { publishedTime: m.published } : {}),
      ...(m.type === 'article' && m.modified ? { modifiedTime: m.modified } : {}),
      images: [{ url: image, width: 1200, height: 630, alt: SITE_NAME }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

/* ---------------------------- JSON-LD builders ---------------------------- */

export const ORG_ID = `${SITE_URL}/#organization`;
export const SITE_ID = `${SITE_URL}/#website`;

/** Organization + WebSite with a SearchAction to /search/?q=. Rendered once, by the root layout. */
export function siteGraph(): object {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': ORG_ID,
        name: SITE_NAME,
        url: absoluteUrl('/'),
        logo: absoluteUrl('/logo.png'),
      },
      {
        '@type': 'WebSite',
        '@id': SITE_ID,
        name: SITE_NAME,
        url: absoluteUrl('/'),
        publisher: { '@id': ORG_ID },
        inLanguage: 'en',
        potentialAction: {
          '@type': 'SearchAction',
          target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/search/?q={search_term_string}` },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };
}

export interface Crumb { name: string; path: string }

/** BreadcrumbList. The first crumb is always Home; the last is the current page. */
export function breadcrumbLd(crumbs: Crumb[]): object {
  const all: Crumb[] = [{ name: 'Home', path: '/' }, ...crumbs];
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: all.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: absoluteUrl(c.path) })),
  };
}

/** ItemList of links to pages that exist on this site. */
export function itemListLd(name: string, path: string, items: Array<{ name: string; path: string }>): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    url: absoluteUrl(path),
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, url: absoluteUrl(it.path) })),
  };
}

/** WebPage-level graph (CollectionPage / AboutPage / WebPage) tied to the site. */
export function webPageLd(type: 'WebPage' | 'CollectionPage' | 'AboutPage', name: string, path: string, description: string, modified?: string): object {
  return {
    '@context': 'https://schema.org',
    '@type': type,
    '@id': `${absoluteUrl(path)}#webpage`,
    name,
    description,
    url: absoluteUrl(path),
    isPartOf: { '@id': SITE_ID },
    ...(modified ? { dateModified: modified } : {}),
  };
}

/**
 * Takes metadata a page wrote itself and makes it complete and within limits: title <= 60, description <= 155,
 * an absolute-slash canonical, and Open Graph and Twitter tags that match. Anything the page set is kept.
 */
export function fitMetadata(meta: Metadata, path: string, opts: { type?: 'website' | 'article'; image?: string } = {}): Metadata {
  const title = fitTitle(typeof meta.title === 'string' ? meta.title : SITE_NAME);
  const description = fitDescription(typeof meta.description === 'string' ? meta.description : '');
  const url = pagePath(path);
  const og = (meta.openGraph ?? {}) as Record<string, unknown>;
  const tw = (meta.twitter ?? {}) as Record<string, unknown>;
  const image = opts.image ?? '/og-image.png';
  const ogType = (og.type as string | undefined) ?? opts.type ?? 'website';
  return {
    ...meta,
    title,
    description,
    alternates: { ...(meta.alternates ?? {}), canonical: url },
    openGraph: {
      siteName: SITE_NAME,
      locale: 'en_US',
      images: [{ url: image, width: 1200, height: 630, alt: SITE_NAME }],
      ...og,
      type: ogType,
      title,
      description,
      url,
    } as Metadata['openGraph'],
    twitter: { card: 'summary_large_image', images: [image], ...tw, title, description } as Metadata['twitter'],
  };
}

export interface NewsLdItem { headline: string; date: string; url: string; publisher: string; description?: string }

/** ItemList of NewsArticle nodes. Only items with a headline, a date and a link are declared; `about` ties them to a page node. */
export function newsListLd(name: string, path: string, items: NewsLdItem[], about?: string): object | null {
  const ok = items.filter((n) => n.headline && n.date && /^https?:/.test(n.url)).slice(0, 50);
  if (ok.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    url: absoluteUrl(path),
    numberOfItems: ok.length,
    itemListElement: ok.map((n, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'NewsArticle',
        headline: n.headline.slice(0, 110),
        datePublished: n.date,
        url: n.url,
        mainEntityOfPage: n.url,
        ...(n.description ? { description: n.description } : {}),
        publisher: { '@type': 'Organization', name: n.publisher || 'Publisher not named' },
        author: { '@type': 'Organization', name: n.publisher || 'Publisher not named' },
        ...(about ? { about: { '@id': about } } : {}),
      },
    })),
  };
}
