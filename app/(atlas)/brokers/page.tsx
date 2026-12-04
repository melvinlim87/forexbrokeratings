// /brokers/ — broker listing page
// Server component — reads the generated brokers.json at build time.

import { buildMetadata, itemListLd } from '@/lib/seo';
import { listedBrokerCount, roundedCount } from '@/lib/seo-index.mjs';
import { JsonLd } from '@/components/seo/json-ld';
import { topBrokers, landingData, comparePairs } from '@/lib/landing.mjs';
import RelatedLinks from '@/components/seo/RelatedLinks';
import type { Metadata } from 'next';
import BrokersListClient from './BrokersListClient';
import generatedBrokersJson from '@/app/preview-hero/_data/generated/brokers.json';
import brokersDataJson from '@/lib/brokers-data.json';
import atlasIndexJson from '@/public/atlas-index.json';
import { SITE_NAME } from '@/lib/site.mjs';
import { PATHS, brokerPath } from '@/lib/routes';
import { ratingOrNull } from '@/lib/rating';

const YEAR = new Date().getFullYear();

export function generateMetadata(): Metadata {
  const n = roundedCount(listedBrokerCount()); // from the data, not typed in
  return buildMetadata({
    path: '/brokers/',
    title: `Best Forex Brokers ${YEAR}: Compare ${n} with Cashback`,
    description: `Compare ${n} forex brokers by rating, confirmed regulators, minimum deposit, spreads and cashback rates. Updated ${YEAR}.`,
    keywords: `best forex brokers ${YEAR}, forex broker comparison, forex cashback, regulated forex brokers, lowest spread broker, ECN brokers`,
  });
}

type HeroBroker = {
  slug: string;
  name: string;
  logo: string | null;
  logoColor: string;
  rating: number | null;
  minDeposit: number | null;
  jurisdictions: string[];
  platforms: string[];
  accountTypes: string[];
  rebateRates: Array<{ accountType: string; instrumentClass: string; ratePerLot: number }>;
  lastVerified: string;
  popularityRank: number;
  headquarters: string | null;
  founded: string | null;
  newLicenceYear?: string | null;
  affiliateUrl: string | null;
  avgSpreadEurUsd?: number | null;
  executionType?: string | null;
};

// Regulators whose register we matched the licence on (curated entityRegulations + register-verified atlas-index lc).
const META_MAP = (() => {
  const conf = new Map<string, Set<string>>();
  const spreads = new Map<string, number>();
  const execs = new Map<string, string>();
  for (const b of brokersDataJson as unknown as {
    slug: string;
    entityRegulations?: { regulator: string; status: string }[];
    avgSpreadEurUsd?: number;
    executionType?: string;
  }[]) {
    const set = conf.get(b.slug) ?? new Set<string>();
    for (const e of b.entityRegulations ?? []) {
      if (e.status === 'regulated' && e.regulator) set.add(e.regulator);
    }
    conf.set(b.slug, set);
    if (typeof b.avgSpreadEurUsd === 'number') spreads.set(b.slug, b.avgSpreadEurUsd);
    if (typeof b.executionType === 'string' && b.executionType.trim()) execs.set(b.slug, b.executionType.trim());
  }
  for (const ab of (atlasIndexJson as unknown as { brokers?: { s: string; lc?: [string, string][]; sp?: number | null; ex?: string | null }[] }).brokers ?? []) {
    const set = conf.get(ab.s) ?? new Set<string>();
    for (const pair of ab.lc ?? []) {
      if (Array.isArray(pair) && pair[0]) set.add(pair[0]);
    }
    conf.set(ab.s, set);
    if (!spreads.has(ab.s) && typeof ab.sp === 'number') spreads.set(ab.s, ab.sp);
    if (!execs.has(ab.s) && typeof ab.ex === 'string' && ab.ex.trim()) execs.set(ab.s, ab.ex.trim());
  }
  return {
    confirmed: new Map(Array.from(conf.entries()).map(([k, v]) => [k, Array.from(v)])),
    spreads,
    execs,
  };
})();

// Closed, flagged, duplicate and unconfirmed brokers are not listed (their review pages remain). A duplicate whose
// review is another slug's (lib/review-pages.mjs) is left out too, so each firm appears once.
const HIDDEN = new Set(['defunct', 'flagged_scam', 'suspended', 'duplicate', 'unverified-status']);
const ALL_BROKERS = (generatedBrokersJson as unknown as { brokers: (HeroBroker & { operationalStatus?: string; notForex?: boolean })[] }).brokers
  .filter((b) => !HIDDEN.has(b.operationalStatus ?? '') && !b.notForex && brokerPath(b.slug) === `/brokers/${b.slug}/`)
  // No rating in the data (null, or the pipeline's 0): the list says "Not rated" and sorts the broker after the rated ones.
  .map((b) => ({
    ...b,
    rating: ratingOrNull(b.rating),
    confirmed: META_MAP.confirmed.get(b.slug) ?? [],
    avgSpreadEurUsd: b.avgSpreadEurUsd ?? META_MAP.spreads.get(b.slug) ?? null,
    executionType: b.executionType ?? META_MAP.execs.get(b.slug) ?? null,
  }));

export default function BrokersPage() {
  // The 20 highest-rated operating, licence-confirmed brokers, as an ItemList of review pages.
  const top = topBrokers(20).filter((b: { slug: string }) => brokerPath(b.slug)).map((b: { slug: string; name: string }) => ({ name: b.name, path: brokerPath(b.slug) as string }));
  return (
    <>
      <JsonLd data={itemListLd('Top-rated forex brokers', '/brokers/', top)} />
      <BrokersListClient brokers={ALL_BROKERS} />
      <RelatedLinks title="Browse brokers by" groups={[
        { heading: 'Regulator', links: (landingData() as unknown as { regulators: Array<{ slug: string; short: string }> }).regulators.map((r) => ({ name: r.short, href: `/brokers/regulator/${r.slug}/` })) },
        { heading: 'Platform', links: (landingData() as unknown as { platforms: Array<{ slug: string; name: string }> }).platforms.map((p) => ({ name: p.name, href: `/brokers/platform/${p.slug}/` })) },
        { heading: 'Country of licence', links: (landingData() as unknown as { countries: Array<{ slug: string; name: string }> }).countries.map((p) => ({ name: p.name, href: `/brokers/country/${p.slug}/` })) },
        { heading: 'Payment method', links: (landingData() as unknown as { payments: Array<{ slug: string; name: string }> }).payments.map((p) => ({ name: p.name, href: `/brokers/payment/${p.slug}/` })) },
        { heading: 'Feature', links: (landingData() as unknown as { features: Array<{ slug: string; name: string }> }).features.map((p) => ({ name: p.name, href: `/brokers/feature/${p.slug}/` })) },
        { heading: 'Popular comparisons', links: (comparePairs().pairs as Array<{ slug: string; thin: boolean; a: { name: string }; b: { name: string } }>).filter((p) => !p.thin).slice(0, 12).map((p) => ({ name: `${p.a.name} vs ${p.b.name}`, href: `/compare/${p.slug}/` })) },
        { heading: 'Guides', links: [{ name: 'Best forex brokers', href: '/best/' }, { name: 'Top 10 ranking', href: '/rankings/' }, { name: 'Compare brokers', href: '/compare/' }, { name: 'Brokers to avoid', href: '/safety/' }] },
      ]} />
    </>
  );
}
