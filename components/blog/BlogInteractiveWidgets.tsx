'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, Sparkles, ArrowRight, Scale, CheckCircle2 } from 'lucide-react';
import { BrokerLogo } from '@/app/preview-hero/_components/BrokerLogo';
import { brokerPath, firmPath } from '@/lib/routes';

export type BlogTopicFocus = 'gold' | 'stocks' | 'prop' | 'forex';

interface BrokerPick {
  slug: string;
  name: string;
  licences: string[];
  highlightMetric: string;
  ratePerLot: number;
  kind: 'broker' | 'prop';
}

const PICKS_BY_TOPIC: Record<BlogTopicFocus, { badge: string; heading: string; sub: string; picks: BrokerPick[] }> = {
  gold: {
    badge: 'XAU/USD Execution & Rebate Desk',
    heading: 'Trade Gold (XAU/USD) on Raw Tier-1 Feeds + Earn Per-Lot Cashback',
    sub: 'Volatile bullion liquidations punish wide dealing-desk spreads. Compare verified ECN brokers with negative balance protection and automatic rebates.',
    picks: [
      { slug: 'pepperstone', name: 'Pepperstone', licences: ['FCA', 'ASIC', 'BaFin', 'CySEC'], highlightMetric: 'Raw Razor XAU/USD + cTrader/MT5', ratePerLot: 4.2, kind: 'broker' },
      { slug: 'ic-markets', name: 'IC Markets', licences: ['ASIC', 'CySEC'], highlightMetric: 'Deep NY4 Gold Liquidity · 0.0 Raw', ratePerLot: 3.8, kind: 'broker' },
      { slug: 'ig', name: 'IG', licences: ['FCA', 'ASIC', 'MAS', 'FINMA', 'NFA'], highlightMetric: 'FTSE-250 Listed · Gold Options & Spot', ratePerLot: 3.5, kind: 'broker' },
    ],
  },
  stocks: {
    badge: 'US Equity & Index CFD Desk',
    heading: 'Trade Nvidia, NASDAQ 100 & Global Equities With Tier-1 Protection',
    sub: 'Earnings gaps and governance headlines create sharp overnight moves. Choose multi-regulated brokers with deep equity CFD books and transparent margin rules.',
    picks: [
      { slug: 'ig', name: 'IG', licences: ['FCA', 'ASIC', 'MAS', 'FINMA'], highlightMetric: '17,000+ Markets · Extended US Hours', ratePerLot: 3.5, kind: 'broker' },
      { slug: 'pepperstone', name: 'Pepperstone', licences: ['FCA', 'ASIC', 'DFSA'], highlightMetric: '24-Hour US Tech Share CFDs + NAS100', ratePerLot: 4.2, kind: 'broker' },
      { slug: 'saxo-bank', name: 'Saxo Bank', licences: ['FCA', 'MAS', 'FINMA', 'ASIC'], highlightMetric: 'Institutional Multi-Asset Banking Grade', ratePerLot: 3.0, kind: 'broker' },
    ],
  },
  prop: {
    badge: 'Verified Prop Evaluation Audit',
    heading: 'Compare Transparent Funded Evaluations & Stack Challenge Cashback',
    sub: 'Avoid hidden trailing-drawdown traps. Stick to audited prop firms with verified payout histories and claim an instant fee rebate.',
    picks: [
      { slug: 'ftmo', name: 'FTMO', licences: ['Static 10% Max Loss', 'Up to 90% Split'], highlightMetric: 'Industry Benchmark Since 2015', ratePerLot: 45, kind: 'prop' },
      { slug: 'the5ers', name: 'The5ers', licences: ['Hyper-Growth', 'Up to 100% Split'], highlightMetric: 'Real-Market Execution & Scaling', ratePerLot: 35, kind: 'prop' },
      { slug: 'fundednext', name: 'FundedNext', licences: ['15% Challenge Share', '24h Payout Guarantee'], highlightMetric: 'MT4, MT5 & cTrader Supported', ratePerLot: 40, kind: 'prop' },
    ],
  },
  forex: {
    badge: 'Verified Licence & Cashback Comparison',
    heading: 'Cut Your Trading Costs Automatically Without Changing Spreads',
    sub: 'Link a new or existing MT4, MT5, or cTrader account at these register-checked Tier-1 brokers to earn cash back on every lot traded.',
    picks: [
      { slug: 'pepperstone', name: 'Pepperstone', licences: ['FCA', 'ASIC', 'CySEC', 'BaFin'], highlightMetric: '0.0 Pip Razor · Fast Withdrawals', ratePerLot: 4.2, kind: 'broker' },
      { slug: 'ic-markets', name: 'IC Markets', licences: ['ASIC', 'CySEC'], highlightMetric: 'High-Volume Raw Spread ECN', ratePerLot: 3.8, kind: 'broker' },
      { slug: 'xm', name: 'XM', licences: ['ASIC', 'CySEC', 'DFSA'], highlightMetric: '$5 Min Deposit · Low-Barrier Micro/Ultra', ratePerLot: 5.5, kind: 'broker' },
    ],
  },
};

export function detectArticleTopic(slug: string, title: string, category: string): BlogTopicFocus {
  const text = `${slug} ${title} ${category}`.toLowerCase();
  if (/gold|xau|bullion|silver|metal/.test(text)) return 'gold';
  if (/nvidia|nvda|ceo|stock|nasdaq|equit|s&p|tech/.test(text)) return 'stocks';
  if (/prop|ftmo|funded|drawdown|challenge|the5ers/.test(text)) return 'prop';
  return 'forex';
}

export default function BlogInteractiveWidgets({ topic }: { topic: BlogTopicFocus }) {
  const [lots, setLots] = useState(35);
  const cfg = PICKS_BY_TOPIC[topic];

  const estTopMonthly = useMemo(() => {
    if (topic === 'prop') return cfg.picks[0].ratePerLot;
    return Math.round(cfg.picks[0].ratePerLot * lots);
  }, [cfg.picks, lots, topic]);

  return (
    <aside
      aria-label="Verified Broker & Cashback Comparison"
      className="my-10 overflow-hidden rounded-3xl border border-emerald-400/30 bg-gradient-to-br from-[#061527] via-[#040C18] to-[#071A1F] p-6 md:p-8 shadow-[0_20px_60px_rgba(0,0,0,0.55)]"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-3 py-1 text-[13px] font-semibold text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            {cfg.badge}
          </span>
          <h3 className="mt-2.5 font-display text-[24px] font-bold leading-snug text-white sm:text-[27px]">
            {cfg.heading}
          </h3>
          <p className="mt-1.5 text-[14.5px] leading-relaxed text-slate-200">{cfg.sub}</p>
        </div>

        {topic !== 'prop' && (
          <div className="min-w-[230px] rounded-2xl border border-white/12 bg-[#050C18] p-3.5">
            <div className="flex items-center justify-between text-[13.5px]">
              <label htmlFor="blog-widget-lots" className="text-slate-300 font-medium">
                Monthly Volume
              </label>
              <span className="tnum font-bold text-emerald-300">{lots} lots/mo</span>
            </div>
            <input
              id="blog-widget-lots"
              type="range"
              min={5}
              max={200}
              step={5}
              value={lots}
              onChange={(e) => setLots(Number(e.target.value))}
              style={{ ['--fill' as string]: `${((lots - 5) / 195) * 100}%` }}
              className="atl-range mt-2 w-full"
            />
            <p className="mt-1.5 text-[13px] text-slate-300">
              Est. Rebate: <strong className="tnum text-white">${estTopMonthly}/mo (${estTopMonthly * 12}/yr)</strong>
            </p>
          </div>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3.5 md:grid-cols-3">
        {cfg.picks.map((p) => {
          const rebateAmt = p.kind === 'broker' ? Math.round(p.ratePerLot * lots) : p.ratePerLot;
          const reviewHref = (p.kind === 'prop' ? firmPath(p.slug) : brokerPath(p.slug)) || '/brokers/';
          const claimHref =
            p.kind === 'prop'
              ? `/rebates/?firm=${encodeURIComponent(p.slug)}`
              : `/rebates/?broker=${encodeURIComponent(p.slug)}&lots=${lots}`;

          return (
            <div
              key={p.slug}
              className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#071121]/95 p-4 transition-colors hover:border-sky-400/45"
            >
              <div>
                <div className="flex items-center gap-3">
                  <BrokerLogo
                    logo={`/logos/${p.slug}.png`}
                    name={p.name}
                    logoColor="#38BDF8"
                    size={42}
                  />
                  <div>
                    <h4 className="font-display text-[18px] font-bold text-white">{p.name}</h4>
                    <p className="text-[13px] text-emerald-300 font-semibold">
                      {p.kind === 'broker' ? `$${rebateAmt}/mo cashback` : `+$${rebateAmt} challenge rebate`}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-1">
                  {p.licences.map((lic) => (
                    <span
                      key={lic}
                      className="inline-flex items-center gap-1 rounded-md border border-emerald-400/35 bg-emerald-500/10 px-2 py-0.5 text-[13px] font-semibold text-emerald-300"
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      {lic}
                    </span>
                  ))}
                </div>

                <p className="mt-2.5 text-[13.5px] leading-snug text-slate-200">{p.highlightMetric}</p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 pt-3 border-t border-white/10">
                <Link
                  href={claimHref}
                  className="inline-flex items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-emerald-400 to-sky-400 px-2.5 py-2 text-[13px] font-bold text-[#030A14]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Claim Rebate
                </Link>
                <Link
                  href={reviewHref}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/15 bg-white/[0.04] px-2.5 py-2 text-[13px] font-semibold text-white hover:bg-white/[0.1]"
                >
                  Audit
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-[13px] text-slate-300">
        <span className="flex items-center gap-1.5">
          <Scale className="h-4 w-4 text-sky-300" />
          Not sure if a website contacting you is genuine? Run an instant domain clone check on <Link href="/check/" className="font-semibold text-sky-300 underline">Check a Website</Link>.
        </span>
        <Link href="/rebates/" className="font-semibold text-emerald-300 hover:underline">
          Open Full FX Cashback Portal →
        </Link>
      </div>
    </aside>
  );
}
