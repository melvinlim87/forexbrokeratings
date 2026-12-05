// Compare page: 3-way side-by-side for brokers and/or prop firms, with popular head-to-heads
// (pre-built pairs, as ForexBrokers.com and FXEmpire offer) and a plain explanation of each row group.

import { buildMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
import Link from 'next/link';
import CompareClient from '@/app/preview-hero/_components/CompareClient';
import { comparePath } from '@/lib/routes';
import brokersData from '@/lib/brokers-data.json';

export const metadata: Metadata = buildMetadata({
  path: '/compare/',
  title: 'Compare Forex Brokers and Prop Firms Side by Side',
  description: 'Put up to three brokers or prop firms side by side: confirmed licences, costs, platforms, cashback and prop-firm prices.',
});

const PAIRS: [string, string, string, string][] = [
  ['pepperstone', 'Pepperstone', 'ic-markets', 'IC Markets'],
  ['ig', 'IG', 'saxo-bank', 'Saxo Bank'],
  ['xm', 'XM', 'exness', 'Exness'],
  ['etoro', 'eToro', 'plus500', 'Plus500'],
  ['cmc-markets', 'CMC Markets', 'ig', 'IG'],
  ['fp-markets', 'FP Markets', 'pepperstone', 'Pepperstone'],
  ['ftmo', 'FTMO', 'fundednext', 'FundedNext'],
  ['the5ers', 'The5ers', 'fxify', 'FXIFY'],
];

const GROUPS: [string, string][] = [
  ['Trust and identity', 'Our rating, when the firm was founded, where it is based, and its licences: confirmed on the regulator’s register, or only claimed by the firm.'],
  ['Terms and conditions', 'Minimum deposit, account types and platforms for brokers; the evaluation model, profit split and account sizes for prop firms.'],
  ['Cashback', 'For brokers, the best indicative rebate per standard lot. For prop firms, the saving on the largest account from the discount plus our rebate.'],
  ['Best in row', 'Where a row has one clear winner, such as the highest rating or rebate, the cell is marked. A tie marks nothing.'],
];

// Regulators whose register we matched each broker's licence on; everything else it lists is only claimed.
const CONFIRMED: Record<string, string[]> = Object.fromEntries(
  (brokersData as unknown as { slug: string; entityRegulations?: { regulator: string; status: string }[] }[])
    .map((b) => [b.slug, Array.from(new Set((b.entityRegulations ?? []).filter((e) => e.status === 'regulated').map((e) => e.regulator)))])
    .filter(([, r]) => (r as string[]).length > 0),
);

const COSTS: Record<string, { spread: number | null; commission: number | null; execution: string | null }> = Object.fromEntries(
  (brokersData as unknown as { slug: string; avgSpreadEurUsd?: number | null; commissionRt?: number | null; executionType?: string | null }[])
    .filter((b) => typeof b.avgSpreadEurUsd === 'number' || typeof b.commissionRt === 'number' || Boolean(b.executionType))
    .map((b) => [
      b.slug,
      {
        spread: typeof b.avgSpreadEurUsd === 'number' ? b.avgSpreadEurUsd : null,
        commission: typeof b.commissionRt === 'number' ? b.commissionRt : null,
        execution: b.executionType ?? null,
      },
    ]),
);

export default function ComparePage() {
  return (
    <>
      <CompareClient confirmed={CONFIRMED} costs={COSTS} />
      <div className="atlas-root font-atlas" style={{ minHeight: 0 }}>
        <div className="relative z-10 mx-auto max-w-[1100px] space-y-14 px-4 pb-24 md:px-8">
          <section aria-labelledby="pairs-title">
            <h2 id="pairs-title" className="font-display text-[30px] font-semibold leading-tight text-atl-ice">Popular head-to-heads</h2>
            <p className="mt-1 text-[15px] text-atl-steel">Open a ready-made interactive comparison, or jump straight to a register-checked 1-on-1 dossier.</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {PAIRS.map(([a, an, b, bn]) => (
                <li key={`${a}-${b}`}>
                  <Link href={comparePath(a, b)} className="atl-chip">{an} vs {bn}</Link>
                </li>
              ))}
            </ul>
            <div className="mt-6">
              <p className="text-[13.5px] font-semibold uppercase tracking-wide text-atl-steel">Verified 1-on-1 Licence &amp; Fee Dossiers</p>
              <ul className="mt-2.5 flex flex-wrap gap-2">
                {[
                  ['ig-vs-pepperstone', 'IG vs Pepperstone'],
                  ['exness-vs-pepperstone', 'Exness vs Pepperstone'],
                  ['fp-markets-vs-pepperstone', 'FP Markets vs Pepperstone'],
                  ['ig-vs-interactive-brokers', 'IG vs Interactive Brokers'],
                  ['etoro-vs-pepperstone', 'eToro vs Pepperstone'],
                  ['etoro-vs-ig', 'eToro vs IG'],
                  ['exness-vs-fp-markets', 'Exness vs FP Markets'],
                  ['pepperstone-vs-tickmill', 'Pepperstone vs Tickmill'],
                ].map(([slug, label]) => (
                  <li key={slug}>
                    <Link href={`/compare/${slug}/`} className="atl-chip">{label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
          <section aria-labelledby="rows-title" className="grid grid-cols-1 gap-8 border-t border-atl-line pt-10 md:grid-cols-[1fr_2fr]">
            <div>
              <h2 id="rows-title" className="font-display text-[28px] font-semibold leading-tight text-atl-ice">What we compare</h2>
              <p className="mt-2 text-[14px] text-atl-steel">
                Every value comes from the same record used on the reviews, so a comparison never disagrees with a review.{' '}
                <Link href="/methodology/" className="atl-link">How we test</Link>
              </p>
            </div>
            <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {GROUPS.map(([t, d]) => (
                <div key={t}>
                  <dt className="text-[16px] font-semibold text-atl-ice">{t}</dt>
                  <dd className="mt-1.5 text-[14px] leading-relaxed text-atl-steel">{d}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>
    </>
  );
}
