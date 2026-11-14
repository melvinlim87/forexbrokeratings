'use client';

/**
 * "Best by category" tabs. Rows are computed on the server (AtlasHome) from the
 * verified data; every list requires a top-tier licence we confirmed and excludes
 * brokers our forensic check flagged. Each tab states its own criteria.
 */

import Link from 'next/link';
import { useState } from 'react';
import { BrokerLogo } from '@/app/preview-hero/_components/BrokerLogo';
import { askAtlas } from './atlasIndex';
import { brokerPath } from '@/lib/routes';

export interface BestRow { slug: string; name: string; rating: number; lic: string[]; md: number | null; cost: number | null; sp: number | null }
export interface BestTab { id: string; label: string; note: string; key: 'rating' | 'cost' | 'md'; rows: BestRow[] }

const money = (n: number, dp = 0) => `$${n.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp })}`;
const H2H = ['Pepperstone vs IC Markets', 'IG vs Saxo Bank', 'XM vs Exness', 'eToro vs Plus500', 'FTMO vs FundedNext', 'FTMO vs The5ers vs FXIFY'];

export default function AtlasBest({ tabs }: { tabs: BestTab[] }) {
  const [id, setId] = useState(tabs[0]?.id);
  const tab = tabs.find((t) => t.id === id) ?? tabs[0];
  if (!tab) return null;
  const strong = (k: BestTab['key']) => (tab.key === k ? 'font-semibold text-atl-ice' : '');

  return (
    <section aria-labelledby="best-title">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="best-title" className="font-display text-[34px] font-semibold leading-tight text-atl-ice">Best brokers by what you need</h2>
          <p className="mt-1 max-w-2xl text-[15px] text-atl-steel">Every list needs a top-tier licence we confirmed on the register. Brokers our forensic check flagged are left out.</p>
        </div>
        <Link href="/brokers/" className="atl-link text-[14px]">All brokers</Link>
      </div>

      <div role="tablist" aria-label="Category" className="flex gap-6 overflow-x-auto border-b border-atl-line [scrollbar-width:none]">
        {tabs.map((t) => (
          <button key={t.id} id={`best-tab-${t.id}`} role="tab" type="button" aria-selected={t.id === tab.id} aria-controls="best-panel" onClick={() => setId(t.id)} className="atl-tab">
            {t.label}
          </button>
        ))}
      </div>

      <div id="best-panel" role="tabpanel" aria-labelledby={`best-tab-${tab.id}`} className="atl-panel mt-4 overflow-hidden">
        <p className="border-b border-atl-line px-4 py-3 text-[13.5px] text-atl-steel">{tab.note}</p>
        {/* Desktop table */}
        <table className="hidden w-full text-left text-[14px] md:table">
          <thead className="text-[13px] text-atl-steel">
            <tr className="border-b border-atl-line">
              <th className="w-10 px-4 py-3 font-medium">#</th>
              <th className="px-2 py-3 font-medium">Broker</th>
              <th className="px-2 py-3 font-medium">Rating</th>
              <th className="px-2 py-3 font-medium">Confirmed licences</th>
              <th className="px-2 py-3 font-medium">Min deposit</th>
              <th className="px-2 py-3 font-medium">EUR/USD cost per lot</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody key={tab.id} className="atl-rows">
            {tab.rows.map((b, i) => (
              <tr key={b.slug} className="border-b border-atl-line last:border-0" style={{ animationDelay: `${i * 35}ms` }}>
                <td className="tnum px-4 py-3 text-atl-steel">{i + 1}</td>
                <td className="px-2 py-3">
                  <Link href={(brokerPath(b.slug) ?? '/brokers/')} className="inline-flex items-center gap-2.5 font-semibold text-atl-ice hover:text-atl-arc">
                    <BrokerLogo logo={`/logos/${b.slug}.png`} name={b.name} logoColor="#38BDF8" size={34} lazy />
                    <span>{b.name}</span>
                  </Link>
                </td>
                <td className={`tnum px-2 py-3 text-atl-ice ${strong('rating')}`}>{b.rating.toFixed(1)}</td>
                <td className="px-2 py-3">
                  <div className="flex flex-wrap gap-1">
                    {b.lic.map((r) => <span key={r} className="rounded-md border border-atl-mint/45 bg-atl-mint/[0.07] px-2 py-0.5 text-[13px] font-semibold text-atl-mint">{r}</span>)}
                  </div>
                </td>
                <td className={`tnum px-2 py-3 ${strong('md')}`}>{b.md ? money(b.md) : 'None'}</td>
                <td className={`tnum px-2 py-3 ${strong('cost')}`}>
                  {b.cost !== null ? <>{money(b.cost, 2)} <span className="text-[13px] font-normal text-atl-steel">({b.sp} pips{b.cost > (b.sp ?? 0) * 10 + 0.001 ? ' + comm.' : ''})</span></> : 'Not listed'}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-3">
                    <Link href={`/rebates/?broker=${encodeURIComponent(b.slug)}`} className="text-[13px] font-semibold text-emerald-300 hover:underline">Cashback</Link>
                    <Link href={(brokerPath(b.slug) ?? '/brokers/')} className="atl-link">Review</Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {/* Mobile list */}
        <ol key={`m-${tab.id}`} className="atl-rows divide-y divide-atl-line md:hidden">
          {tab.rows.map((b, i) => (
            <li key={b.slug} style={{ animationDelay: `${i * 35}ms` }}>
              <Link href={(brokerPath(b.slug) ?? '/brokers/')} className="grid grid-cols-[1.5rem_auto_minmax(0,1fr)_auto] items-center gap-x-3 px-4 py-3">
                <span className="tnum text-[13px] text-atl-steel">{i + 1}</span>
                <BrokerLogo logo={`/logos/${b.slug}.png`} name={b.name} logoColor="#38BDF8" size={32} lazy />
                <span className="min-w-0">
                  <span className="block truncate text-[15px] font-semibold text-atl-ice">{b.name}</span>
                  <span className="mt-0.5 block truncate text-[13px] text-atl-mint">{b.lic.join(', ')}</span>
                </span>
                <span className="tnum text-right text-[14px] text-atl-ice">
                  {tab.key === 'cost' && b.cost !== null ? money(b.cost, 2) : tab.key === 'md' ? (b.md ? money(b.md) : 'No min') : b.rating.toFixed(1)}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-[13.5px] text-atl-steel">Head-to-head</span>
        {H2H.map((q) => <button key={q} type="button" onClick={() => askAtlas(q)} className="atl-chip">{q}</button>)}
      </div>
    </section>
  );
}
