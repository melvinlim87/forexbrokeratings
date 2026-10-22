// /brokers/ — broker listing page
// Server component — reads the generated brokers.json at build time.

import type { Metadata } from 'next';
import BrokersListClient from './BrokersListClient';
import generatedBrokersJson from '@/app/preview-hero/_data/generated/brokers.json';
import { SITE_NAME } from '@/lib/site.mjs';
import { PATHS, brokerPath } from '@/lib/routes';
import { ratingOrNull } from '@/lib/rating';

const YEAR = new Date().getFullYear();

export const metadata: Metadata = {
  title: `Best Forex Brokers ${YEAR} — Compare 400+ Brokers with Cashback | Forex Broker Ratings`,
  description: `Compare 400+ forex brokers by rating, regulation, minimum deposit, spreads and cashback rebate rates. Find the best forex broker for your trading style in ${YEAR}.`,
  keywords: `best forex brokers ${YEAR}, forex broker comparison, forex cashback, regulated forex brokers, lowest spread broker, ECN brokers`,
  openGraph: {
    title: `Best Forex Brokers ${YEAR} — Compare with Cashback`,
    description: `Compare 400+ forex brokers by rating, regulation, cashback and more.`,
    url: PATHS.brokers,
    siteName: SITE_NAME,
    type: 'website',
  },
  alternates: { canonical: PATHS.brokers },
  robots: { index: true, follow: true },
};

type HeroBroker = {
  slug: string;
  name: string;
  logo: string | null;
  logoColor: string;
  rating: number | null;
  minDeposit: number;
  jurisdictions: string[];
  platforms: string[];
  accountTypes: string[];
  rebateRates: Array<{ accountType: string; instrumentClass: string; ratePerLot: number }>;
  lastVerified: string;
  popularityRank: number;
  headquarters: string | null;
  founded: string | null;
  affiliateUrl: string | null;
};

// Closed, flagged, duplicate and unconfirmed brokers are not listed (their review pages remain). A duplicate whose
// review is another slug's (lib/review-pages.mjs) is left out too, so each firm appears once.
const HIDDEN = new Set(['defunct', 'flagged_scam', 'suspended', 'duplicate', 'unverified-status']);
const ALL_BROKERS = (generatedBrokersJson as unknown as { brokers: (HeroBroker & { operationalStatus?: string; notForex?: boolean })[] }).brokers
  .filter((b) => !HIDDEN.has(b.operationalStatus ?? '') && !b.notForex && brokerPath(b.slug) === `/brokers/${b.slug}/`)
  // No rating in the data (null, or the pipeline's 0): the list says "Not rated" and sorts the broker after the rated ones.
  .map((b) => ({ ...b, rating: ratingOrNull(b.rating) }));

export default function BrokersPage() {
  return <BrokersListClient brokers={ALL_BROKERS} />;
}
