// /prop-firms/ — prop firm listing page

import { buildMetadata, itemListLd } from '@/lib/seo';
import { JsonLd } from '@/components/seo/json-ld';
import { firmPath } from '@/lib/routes';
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
  pricingVerified?: boolean;
  pricingCurrency?: string;
  pricingPeriod?: string;
};

// Only firms verified to exist and still operating are listed (closed firms keep their own page).
const HIDDEN = new Set(['defunct', 'suspended', 'not-found', 'duplicate', 'not-a-prop-firm', 'unverified-listing']);
const ALL_FIRMS = (generatedPropFirmsJson as unknown as { propFirms: (HeroFirm & { operationalStatus?: string })[] }).propFirms
  .filter((f) => !HIDDEN.has(f.operationalStatus ?? ''));

export const metadata: Metadata = buildMetadata({
  path: '/prop-firms/',
  title: `Best Prop Trading Firms ${YEAR}: Compare Funded Programs`,
  description: `Compare the best prop trading firms in ${YEAR} by evaluation model, profit split, account size and payout speed.`,
  keywords: `best prop trading firms ${YEAR}, funded trader programs, prop firm comparison, FTMO alternative, 2-step challenge, instant funding prop firm`,
});

export default function FirmsPage() {
  const top = [...ALL_FIRMS]
    .filter((f) => typeof f.rating === 'number' && f.rating > 0 && firmPath(f.slug))
    .sort((a, b) => (b.rating as number) - (a.rating as number) || a.name.localeCompare(b.name))
    .slice(0, 20)
    .map((f) => ({ name: f.name, path: firmPath(f.slug) as string }));
  return (
    <>
      <JsonLd data={itemListLd('Top-rated prop trading firms', '/prop-firms/', top)} />
      <FirmsListClient firms={ALL_FIRMS} />
    </>
  );
}
