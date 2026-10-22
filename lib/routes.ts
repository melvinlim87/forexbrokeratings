// Public URLs of the flagship (data-validation/URL_STRUCTURE_2026-10-16.md). Every internal link to a review or an
// Atlas section goes through here. Safe in client components: the page lists come from the small generated
// lib/review-routes.json (scripts/build-routes.mjs), not from the review data itself.

import routes from './review-routes.json';

const BROKERS = new Set<string>(routes.brokers);
const FIRMS = new Set<string>(routes.firms);
const BROKER_ALIAS = routes.brokerAlias as Record<string, string>;
const FIRM_ALIAS = routes.firmAlias as Record<string, string>;

export const PATHS = {
  brokers: '/brokers/',
  propFirms: '/prop-firms/',
  compare: '/compare/',
  promotions: '/promotions/',
  safety: '/safety/',
  check: '/check/',
  watch: '/watch/',
  search: '/search/',
  methodology: '/methodology/',
} as const;

/** The broker's review, following duplicates to the main review; null when we have no review page. */
export function brokerPath(slug: string): string | null {
  const s = BROKER_ALIAS[slug] ?? slug;
  return BROKERS.has(s) ? `/brokers/${s}/` : null;
}

/** The prop firm's review, following duplicates to the main review; null when we have no review page. */
export function firmPath(slug: string): string | null {
  const s = FIRM_ALIAS[slug] ?? slug;
  return FIRMS.has(s) ? `/prop-firms/${s}/` : null;
}

/** Compare page preloaded with up to three brokers or prop firms. */
export function comparePath(...slugs: string[]): string {
  const q = slugs.slice(0, 3).map((s, i) => `${'abc'[i]}=${encodeURIComponent(s)}`).join('&');
  return q ? `${PATHS.compare}?${q}` : PATHS.compare;
}
