// Curated broker reviews. Data lives in ./brokers-data.json so the verification
// pipeline (data-validation/scripts/apply-validation.js) can update it safely.
import brokersData from './brokers-data.json';

export interface Broker {  id: number;  name: string;  slug: string;  logo: string;  rating: number;  reviews: string;  minDeposit: number;  platforms: string[];  tradingInstruments: number;  regulations: string[];  bestFor: string;  description: string;  fullReview: string;  spreads: string;  leverage: string;  features: string[];  pros: string[];  cons: string[];  affiliateUrl: string;  riskLevel: string;  founded: string;  stateStatus?: string;  phone?: string;  avgSpreadEurUsd?: number;  commissionRt?: number;  licenseNumbers?: string[];  executionType?: string;  parentCompany?: string;  entityRegulations?: Array<{    name: string;    status: string;    licenseType: string;    licenseNumber: string;    regulator: string;    country: string;    flag: string;  }>;  companyProfileData?: {    founded: string;    headquarters: string;    parentCompany: string;    employees: string;    offices: string[];    website: string;    baseCurrencies: string[];    tradingInstrumentsList: string[];    supportedRegions: string[];    restrictedRegions: string[];    publiclyTraded: boolean;    brokerType: string;  };  riskAnalysisData?: {    tier: string;    score: number;    politicalRisk: string;    bankruptcyRisk: string;    fundSegregation: boolean;    segregatedDetails: string;    tierExplanation: string;    riskFactors: Array<{      name: string;      score: number;      maxScore: number;      detail: string;    }>;  };  userReviewsData?: {    trustpilot: { rating: number; reviews: number; url: string };    fpa: { rating: number; reviews: number };    reddit: string;    responseTime: string;    commonComplaints: string[];    redditSentiment: string;    redditMentions: string;    sources: Array<{ platform: string; score: number; maxScore: number; reviewCount: number; url: string }>;    quotes: Array<{ text: string; source: string; date: string; sentiment: string }>;  };  faqData?: Array<{ question: string; answer: string }>;  tradingConditionsDeep?: {    spreads: Array<{ pair: string; raw: number; standard: number }>;    commission: { raw: string; standard: string };    executionSpeed: string;    swapRates: Array<{ pair: string; long: number; short: number }>;    hiddenFees: Array<{ name: string; amount: string; charged: boolean }>;  };  scores?: {    overall: number;    tradingInstruments: number;    platforms: number;    fees: number;    security: number;    deposit: number;    customerService: number;  };  /** Fields added by the October 2026 verification pass. */
  operationalStatus?: string;
  statusNote?: string;
  promotions?: Array<{ title: string; details?: string; eligibility?: string; validUntil?: string; source?: string }>;
  regulatoryWarnings?: Array<{ date?: string; issuer?: string; summary?: string; source?: string }>;
  verification?: { checkedAt: string; confirmedLicences: number; unverifiedLicences: number; corrections: number; note?: string };
  duplicateOf?: string;
  notForex?: boolean;
  notOnboarding?: boolean;
}

const INACTIVE = new Set(['ceased', 'not-found', 'flagged_scam', 'duplicate', 'unknown']);

/** Every curated review, including firms that closed (their pages explain why). */
export const BROKERS: Broker[] = brokersData as unknown as Broker[];

/** Unique catalogue (kept for backwards compatibility with existing imports). */
export const brokers: Broker[] = BROKERS;

/** Brokers we are willing to recommend: operating and not closed. */
export const activeBrokers: Broker[] = BROKERS.filter((b) => !INACTIVE.has(b.operationalStatus ?? '') && !b.notForex && !b.notOnboarding);

export function getBrokerBySlug(slug: string): Broker | undefined {
  return brokers.find(b => b.slug === slug);
}

export function getTopBrokers(count: number = 10): Broker[] {
  return [...activeBrokers].sort((a, b) => b.rating - a.rating).slice(0, count);
}

/** True when we should not send traffic to this firm (closed, flagged, unconfirmed, not onboarding). */
export function isNotRecommended(broker: Broker): boolean {
  return INACTIVE.has(broker.operationalStatus ?? '') || !!broker.notOnboarding;
}

export function getAffiliateUrl(slug: string): string {
  const broker = getBrokerBySlug(slug);
  if (!broker) return '#';
  // Never send a reader to a closed or flagged firm: point at our review, which explains why.
  if (isNotRecommended(broker)) return `/broker/${broker.slug}/`;
  return broker.affiliateUrl ?? '#';
}

export const getAffiliateLink = getAffiliateUrl;

export function getRelatedBrokers(currentSlug: string, count: number = 4): Broker[] {
  return activeBrokers.filter(b => b.slug !== currentSlug).slice(0, count);
}
