import propFirmsData from './propfirms-data.json';

export interface PropFirm {
  id: number;
  name: string;
  slug: string;
  type: string;
  category: string;
  rating: number;
  reviews: string;
  challengeFeeFrom: number;
  maxFunding: string;
  profitSplit: string;
  evaluationModel: string;
  drawdownRule: string;
  profitTarget: string;
  payoutSpeed: string;
  leverage: string;
  tradingInstruments: number;
  bestFor: string;
  features: string[];
  founded: string;
  headquarters: string;
  platforms: string[];
  regulations: string[];
  pros: string[];
  cons: string[];
  description: string;
  /** Set by the verification pass (data-validation/scripts/apply-validation.js). */
  operationalStatus?: string;
  lastVerified?: string;
}

// Report artefacts, duplicates and untriaged names never get a page.
const NO_PAGE_STATUSES = ['duplicate', 'not-a-prop-firm', 'unverified-listing', 'not-found'];
const NO_PAGE = new Set(NO_PAGE_STATUSES);
// Closed firms keep a page (people search "is X legit?") but never appear in listings.
const NOT_LISTED = new Set(NO_PAGE_STATUSES.concat(['defunct', 'suspended', 'ceased']));

/** Every firm that should have a review page, including closed ones. */
export const allPropFirms: PropFirm[] = (propFirmsData as PropFirm[]).filter((f) => !NO_PAGE.has(f.operationalStatus ?? ''));

/** Firms we list and rank: operating and verified to exist. */
export const propFirms: PropFirm[] = allPropFirms.filter((f) => !NOT_LISTED.has(f.operationalStatus ?? ''));

export function isClosedPropFirm(firm: PropFirm): boolean {
  return NOT_LISTED.has(firm.operationalStatus ?? '');
}

export function getPropFirmBySlug(slug: string): PropFirm | undefined {
  return allPropFirms.find((f) => f.slug === slug);
}

export function getTopPropFirms(count: number = 10): PropFirm[] {
  return [...propFirms].sort((a, b) => b.rating - a.rating).slice(0, count);
}

export function getFeaturedPropFirms(): PropFirm[] {
  return propFirms.slice(0, 8);
}
