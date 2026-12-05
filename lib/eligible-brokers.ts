// Brokers we are willing to rank: computed at build time from the verified data files.
// Server-side use only (it pulls in brokers-data.json and risk-report.json).
//
// A broker is eligible when it
//  - is operating (operationalStatus "operating") and is not flagged notForex or notOnboarding,
//  - holds at least one confirmed top-tier licence (entityRegulations status "regulated"
//    at one of the regulators in TOP_TIER_REGULATORS), and
//  - does not carry an "avoid" or "high-risk" verdict in lib/risk-report.json.
import { BROKERS, type Broker } from './brokers';
import riskReport from './risk-report.json';
import siteStats from './site-stats.json';
import generatedBrokersJson from '@/app/preview-hero/_data/generated/brokers.json';

export const TOP_TIER_REGULATORS = ['FCA', 'ASIC', 'CySEC', 'NFA', 'FINMA', 'MAS', 'BaFin', 'JFSA', 'CIRO', 'FMA', 'CBI', 'DFSA'] as const;
const TOP_TIER = new Set<string>(TOP_TIER_REGULATORS);

type RiskRow = { slug: string; severity: string };
const SEVERE = new Set(
  (riskReport.brokers as unknown as RiskRow[]).filter((r) => r.severity === 'avoid' || r.severity === 'high-risk').map((r) => r.slug),
);

/** Distinct top-tier regulators whose licence we have confirmed for this broker, in data order. */
export function confirmedTopTier(b: Broker): string[] {
  const seen: string[] = [];
  for (const e of b.entityRegulations ?? []) {
    if (e.status === 'regulated' && TOP_TIER.has(e.regulator) && !seen.includes(e.regulator)) seen.push(e.regulator);
  }
  return seen;
}

export function isOperating(b: Broker): boolean {
  return b.operationalStatus === 'operating' && !b.notForex && !b.notOnboarding;
}

export function hasSevereVerdict(b: Broker): boolean {
  return SEVERE.has(b.slug);
}

export function isEligible(b: Broker): boolean {
  return isOperating(b) && !hasSevereVerdict(b) && confirmedTopTier(b).length > 0;
}

const byRating = (a: Broker, b: Broker) => b.rating - a.rating || a.name.localeCompare(b.name);

/** Every eligible broker, best rating first. */
export const eligibleBrokers: Broker[] = BROKERS.filter(isEligible).sort(byRating);

/** Operating brokers that did not make the eligible list, split by the reason they were left out. */
export function exclusionCounts() {
  const operating = BROKERS.filter(isOperating);
  const flagged = operating.filter(hasSevereVerdict).length;
  const noLicence = operating.filter((b) => !hasSevereVerdict(b) && confirmedTopTier(b).length === 0).length;
  return { operating: operating.length, eligible: eligibleBrokers.length, flagged, noLicence };
}

export interface EurUsdCost {
  spread: number | null;
  commission: number | null;
  /** USD per standard lot, round trip: spread (pips) x $10 plus round-turn commission. Null unless both are recorded. */
  allIn: number | null;
}

export function eurUsdCost(b: Broker): EurUsdCost {
  const spread = typeof b.avgSpreadEurUsd === 'number' ? b.avgSpreadEurUsd : null;
  const commission = typeof b.commissionRt === 'number' ? b.commissionRt : null;
  return { spread, commission, allIn: spread !== null && commission !== null ? Math.round((spread * 10 + commission) * 100) / 100 : null };
}

/** One-line description of the EUR/USD cost, e.g. "0.19 pips + $7 commission". */
export function describeCost(b: Broker): string {
  const { spread, commission } = eurUsdCost(b);
  if (spread === null) return 'Not recorded';
  const unit = spread === 1 ? 'pip' : 'pips';
  if (commission === null) return `${spread} ${unit}, commission not recorded`;
  return commission === 0 ? `${spread} ${unit}, no commission` : `${spread} ${unit} + $${commission} commission`;
}

const REBATE_SLUGS = new Set(
  ((generatedBrokersJson as { brokers?: Array<{ slug: string; rebateRates?: unknown[]; operationalStatus?: string }> }).brokers ?? [])
    .filter((b) => Array.isArray(b.rebateRates) && b.rebateRates.length > 0 && b.operationalStatus === 'operating' && !SEVERE.has(b.slug))
    .map((b) => b.slug),
);

/** True only when the broker offers verified per-lot cashback rebates (false for CPA-only brokers like IG / IBKR). */
export function hasRebateProgram(slug: string): boolean {
  return REBATE_SLUGS.has(slug);
}

export function formatMoney(n: number): string {
  return `$${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
}

export const isEcn = (b: Broker) => /ecn/i.test(b.executionType ?? '');

/** Top n eligible brokers for a ranking rule, tie-broken by rating then name. */
export function rank(filter: (b: Broker) => boolean, sort: (a: Broker, b: Broker) => number, n: number): Broker[] {
  return eligibleBrokers.filter(filter).sort((a, b) => sort(a, b) || byRating(a, b)).slice(0, n);
}

/** The three rankings used by /best. */
export const rankings = {
  ecn: { filter: isEcn, sort: byRating },
  lowSpread: {
    // Cost needs both spread and commission, so brokers missing either are not ranked here.
    filter: (b: Broker) => eurUsdCost(b).allIn !== null,
    sort: (a: Broker, b: Broker) => (eurUsdCost(a).allIn as number) - (eurUsdCost(b).allIn as number),
  },
  beginners: { filter: (b: Broker) => b.minDeposit < 100 && b.rating > 7, sort: byRating },
} as const;

export const checkedAt: string = siteStats.checkedAt;

/** "15 Oct 2026". UTC so a build in any timezone prints the same day. */
export const checkedDate: string = new Date(`${siteStats.checkedAt}T00:00:00Z`).toLocaleDateString('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export const checkedLabel: string = siteStats.checkedLabel;

export const riskCounts = riskReport.counts as { total: number; avoid: number; highRisk: number; caution: number; weak: number };
