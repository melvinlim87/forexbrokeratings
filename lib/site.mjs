// One source for the site's host and name. Every canonical, OG URL, JSON-LD id, the sitemap, robots.txt and the
// netlify.app → custom-domain redirect read SITE_URL from here (pages, components and scripts/build-routes.mjs).
// The default is the host that serves the site today. When the real domain serves it, set
// NEXT_PUBLIC_SITE_URL=https://forexbrokeratings.com in netlify.toml and rebuild
// (data-validation/URL_STRUCTURE_2026-10-16.md §4).

export const NETLIFY_URL = 'https://forexbrokeratings.netlify.app';
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || NETLIFY_URL).replace(/\/+$/, '');
export const SITE_NAME = 'Forex Broker Ratings';

/**
 * A page path with the trailing slash the export serves (next.config trailingSlash: true).
 * File paths (sitemap.xml, og-image.png), query strings and hashes are kept as they are.
 * @param {string} [p]
 * @returns {string}
 */
export function pagePath(p = '/') {
  const m = /^([^?#]*)(.*)$/.exec(p.startsWith('/') ? p : `/${p}`);
  const base = m[1];
  const rest = m[2];
  if (base.endsWith('/') || /\.[a-z0-9]+$/i.test(base)) return base + rest;
  return `${base}/${rest}`;
}

/**
 * Absolute URL on the canonical host.
 * @param {string} [p]
 * @returns {string}
 */
export function absoluteUrl(p = '/') {
  return SITE_URL + pagePath(p);
}
