import { propFirms } from './propfirms';
import heroJson from '@/app/preview-hero/_data/generated/prop-firms.json';
import siteStats from './site-stats.json';

/**
 * Headline figures for the prop-firms listing, computed at build time from the data files.
 * Import this from server components only: it pulls in the full hero dataset.
 *
 *  - listed: firms in lib/propfirms-data.json that the listing shows (operating, exists).
 *  - pricingChecked: of those, firms whose price list was checked on the firm's own site
 *    (`pricingVerified` in the hero dataset, joined by slug).
 *  - topSplit: the highest percentage found in any listed firm's recorded profit split.
 *  - checkedAt: lib/site-stats.json (written by data-validation/scripts/apply-validation.js).
 */

type HeroFirm = { slug: string; pricingVerified?: boolean };

const pricingCheckedSlugs = new Set(
  (heroJson.propFirms as HeroFirm[]).filter((f) => f.pricingVerified === true).map((f) => f.slug),
);

export function isPricingChecked(slug: string): boolean {
  return pricingCheckedSlugs.has(slug);
}

/** Highest percentage in a free-text split such as "80% scaling to 100%". Null if it has none. */
function maxPercent(text: string): number | null {
  const nums = (text.match(/\d+(?:\.\d+)?(?=\s*%)/g) || []).map(Number).filter((n) => n > 0 && n <= 100);
  return nums.length ? Math.max(...nums) : null;
}

export interface PropFirmHeroStats {
  listed: number;
  pricingChecked: number;
  topSplit: number | null;
  /** True when no listed firm records the top split as a plain unconditional "N%". */
  topSplitConditional: boolean;
  checkedAt: string;
  checkedDate: string;
}

export function getPropFirmHeroStats(): PropFirmHeroStats {
  let topSplit: number | null = null;
  for (const f of propFirms) {
    const pct = maxPercent(f.profitSplit);
    if (pct !== null && (topSplit === null || pct > topSplit)) topSplit = pct;
  }
  const plain = topSplit === null ? null : new RegExp(`^\\s*${topSplit}\\s*%\\s*$`);

  return {
    listed: propFirms.length,
    pricingChecked: propFirms.filter((f) => isPricingChecked(f.slug)).length,
    topSplit,
    topSplitConditional: plain === null ? false : !propFirms.some((f) => plain.test(f.profitSplit)),
    checkedAt: siteStats.checkedAt,
    // UTC so a build in any timezone prints the same day.
    checkedDate: new Date(`${siteStats.checkedAt}T00:00:00Z`).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }),
  };
}
