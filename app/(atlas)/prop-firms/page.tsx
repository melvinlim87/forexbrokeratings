// /prop-firms/ — prop firm listing page

import type { Metadata } from 'next';
import FirmsListClient from './FirmsListClient';
import generatedPropFirmsJson from '@/app/preview-hero/_data/generated/prop-firms.json';
import { SITE_NAME } from '@/lib/site.mjs';
import { PATHS } from '@/lib/routes';

const YEAR = new Date().getFullYear();



type HeroFirm = {
  slug: string;
  name: string;
  logo: string | null;
  logoColor: string;
  rating: number;
  evaluationModel: string;
  accountSizes: number[];
  pricing: Record<string, { standard: number; discounted: number; additionalRebate: number }>;
  profitSplit: string;
  lastVerified: string;
  popularityRank: number;
  headquarters: string | null;
  founded: string | null;
  affiliateUrl: string | null;
};

// Only firms verified to exist and still operating are listed (closed firms keep their own page).
const HIDDEN = new Set(['defunct', 'suspended', 'not-found', 'duplicate', 'not-a-prop-firm', 'unverified-listing']);
const ALL_FIRMS = (generatedPropFirmsJson as unknown as { propFirms: (HeroFirm & { operationalStatus?: string })[] }).propFirms
  .filter((f) => !HIDDEN.has(f.operationalStatus ?? ''));

export const metadata: Metadata = {
  title: `Best Prop Trading Firms ${YEAR} — Compare Funded Trader Programs | Forex Broker Ratings`,
  description: `Compare the best prop trading firms in ${YEAR}. Find the top funded trader programs by evaluation model, profit split, account size and payout speed.`,
  keywords: `best prop trading firms ${YEAR}, funded trader programs, prop firm comparison, FTMO alternative, 2-step challenge, instant funding prop firm`,
  openGraph: {
    title: `Best Prop Trading Firms ${YEAR} — Compare Funded Trader Programs`,
    description: `Compare ${ALL_FIRMS.length} operating prop trading firms by profit split, account size and payout speed.`,
    url: PATHS.propFirms,
    siteName: SITE_NAME,
    type: 'website',
  },
  alternates: { canonical: PATHS.propFirms },
  robots: { index: true, follow: true },
};

export default function FirmsPage() {
  return <FirmsListClient firms={ALL_FIRMS} />;
}
