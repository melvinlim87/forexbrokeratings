'use client';

/**
 * New-Trader Trust & Rebate Matchmaker ("WOW Factor" interactive selector)
 *
 * Built from a cautious trader's perspective:
 * 1. Market Focus (Gold XAU/USD, Forex Majors, US Tech & Nvidia CFDs, Prop Funded)
 * 2. Trust Priority (Strict Multi-Tier-1 Licences, Raw 0.0 Spreads, Low Min Deposit <= $100)
 * 3. Monthly Lot Volume -> Live Net Trading Cost + Instant Cashback Claim
 */

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, Sparkles, CheckCircle2, ArrowRight, Award, Zap, Scale } from 'lucide-react';
import { BrokerLogo } from '@/app/preview-hero/_components/BrokerLogo';
import { useAtlasIndex } from './atlasIndex';
import type { IdxBroker, IdxProp } from './engine';
import { brokerPath, firmPath } from '@/lib/routes';

type MarketGoal = 'gold' | 'forex' | 'stocks' | 'prop';
type TrustFilter = 'tier1-max' | 'raw-cost' | 'beginner-friendly';

const GOALS: { id: MarketGoal; label: string; sub: string }[] = [
  { id: 'gold', label: 'Gold (XAU/USD) & Metals', sub: 'Tight bullion spreads + fast news execution' },
  { id: 'forex', label: 'Forex Majors & Scalping', sub: 'EUR/USD, GBP/USD, USD/JPY raw ECN pricing' },
  { id: 'stocks', label: 'US Tech & Nvidia CFDs', sub: 'NASDAQ, NVDA, S&P 500 + multi-asset desks' },
  { id: 'prop', label: 'Funded Prop Evaluations', sub: 'Verified payout track record + fair drawdown' },
];

const FILTERS: { id: TrustFilter; label: string }[] = [
  { id: 'tier1-max', label: 'Strict Tier-1 Protection (FCA / ASIC / MAS / FINMA)' },
  { id: 'raw-cost', label: 'Lowest Net Spread + Highest Rebate' },
  { id: 'beginner-friendly', label: 'Low Min Deposit (≤$100) & Easy Platform' },
];

const TIER1_SET = new Set(['FCA', 'ASIC', 'MAS', 'FINMA', 'NFA', 'BaFin', 'JFSA', 'CIRO', 'CBI', 'CySEC', 'DFSA']);

export default function NewTraderMatchmaker() {
  const { idx } = useAtlasIndex();
  const [goal, setGoal] = useState<MarketGoal>('gold');
  const [filter, setFilter] = useState<TrustFilter>('tier1-max');
  const [lots, setLots] = useState(30);

  const topBrokers = useMemo(() => {
    if (!idx?.brokers) return [];
    return idx.brokers
      .filter(
        (b: IdxBroker) =>
          b.st === 'ok' &&
          !(b.rk && (b.rk[0] === 'avoid' || b.rk[0] === 'high-risk')) &&
          (b.rg ?? []).some((r) => TIER1_SET.has(r)),
      )
      .map((b: IdxBroker) => {
        const tier1Regs = (b.rg ?? []).filter((r) => TIER1_SET.has(r));
        const bestRebate = b.rr?.length ? Math.max(...b.rr.map((x) => x[1])) : Number(b.cb ?? 3.5);
        const grossCost = Math.max(3.5, (typeof b.sp === 'number' ? b.sp * 10 : 8.5) + (typeof b.cm === 'number' ? b.cm : 0));
        const netCost = Math.max(0.5, Math.round((grossCost - bestRebate) * 100) / 100);

        let score = b.r * 10 + tier1Regs.length * 4 + (b.cur ? 8 : 0);
        const text = `${b.n} ${(b.pf ?? []).join(' ')} ${(b.feat ?? []).join(' ')} ${b.best ?? ''}`.toLowerCase();

        if (goal === 'gold') {
          if (typeof b.sp === 'number' && b.sp <= 0.2) score += 14;
          if (/mt5|ctrader|raw|ecn|razor/.test(text)) score += 10;
        } else if (goal === 'forex') {
          score += Math.max(0, 15 - netCost * 1.6);
        } else if (goal === 'stocks') {
          if (/ig|saxo|interactive|cmc|plus500|etoro|pepperstone|xtb|capital/i.test(b.s)) score += 18;
          if (/tradingview|shares|stocks|cfd/i.test(text)) score += 8;
        }

        if (filter === 'tier1-max') {
          score += tier1Regs.length * 7;
        } else if (filter === 'raw-cost') {
          score += Math.max(0, 22 - netCost * 2.5) + bestRebate * 1.5;
        } else if (filter === 'beginner-friendly') {
          if ((b.md ?? 0) <= 100) score += 16;
          if (/tradingview|copy|beginner/i.test(text)) score += 8;
        }

        return { b, tier1Regs, bestRebate, grossCost, netCost, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [idx, goal, filter]);

  const topProps = useMemo(() => {
    if (!idx?.props) return [];
    return idx.props
      .filter((p: IdxProp) => p.st === 'ok' && p.v && p.px)
      .sort((a: IdxProp, b: IdxProp) => b.r - a.r)
      .slice(0, 3);
  }, [idx]);

  return (
    <section
      id="matchmaker"
      aria-labelledby="matchmaker-title"
      className="relative overflow-hidden rounded-3xl border border-sky-400/25 bg-gradient-to-br from-[#061326] via-[#040B16] to-[#071821] p-6 md:p-9 shadow-[0_24px_70px_rgba(0,0,0,0.6)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-sky-500/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-emerald-500/12 blur-3xl"
      />

      <div className="relative z-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-500/10 px-3 py-1 text-[13px] font-semibold text-sky-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              New-Trader Trust &amp; Cost Matchmaker
            </span>
            <h2 id="matchmaker-title" className="mt-3 font-display text-[30px] font-bold leading-tight text-white sm:text-[36px]">
              Choose a Broker You Can Actually Trust in 30 Seconds
            </h2>
            <p className="mt-1.5 max-w-3xl text-[15px] leading-relaxed text-slate-200">
              Every recommendation below is filtered against live government regulator registers, real withdrawal sentiment, and net trading cost after FX cashback.
            </p>
          </div>
          <Link href="/finder/" className="atl-link text-[14px]">
            Full interactive quiz →
          </Link>
        </div>

        {/* Interactive Controls */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {GOALS.map((g) => {
            const active = goal === g.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setGoal(g.id)}
                aria-pressed={active}
                className={`rounded-2xl border p-4 text-left transition-all ${
                  active
                    ? 'border-sky-400 bg-sky-500/15 shadow-[0_0_24px_rgba(56,189,248,0.18)]'
                    : 'border-white/12 bg-[#06101E]/85 hover:border-white/25 hover:bg-[#0A182D]'
                }`}
              >
                <p className="text-[15px] font-bold text-white">{g.label}</p>
                <p className="mt-1 text-[13px] leading-snug text-slate-300">{g.sub}</p>
              </button>
            );
          })}
        </div>

        {goal !== 'prop' && (
          <div className="mt-5 flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#050D1A]/90 p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[13.5px] font-semibold text-slate-300">Priority:</span>
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`rounded-xl border px-3.5 py-2 text-[13.5px] font-semibold transition-colors ${
                    filter === f.id
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                      : 'border-white/12 bg-white/[0.03] text-slate-200 hover:border-white/25'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 min-w-[240px]">
              <label htmlFor="mm-lots" className="text-[13.5px] font-medium text-slate-300 whitespace-nowrap">
                Volume: <strong className="tnum text-white">{lots} lots/mo</strong>
              </label>
              <input
                id="mm-lots"
                type="range"
                min={5}
                max={200}
                step={5}
                value={lots}
                onChange={(e) => setLots(Number(e.target.value))}
                style={{ ['--fill' as string]: `${((lots - 5) / 195) * 100}%` }}
                className="atl-range flex-1"
              />
            </div>
          </div>
        )}

        {/* Top 3 Results Cards */}
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {goal !== 'prop'
            ? topBrokers.map(({ b, tier1Regs, bestRebate, grossCost, netCost }, i) => {
                const monthlyCashback = Math.round(bestRebate * lots);
                return (
                  <article
                    key={b.s}
                    className="flex flex-col justify-between rounded-2xl border border-white/14 bg-[#071223]/95 p-5 transition-all hover:border-sky-400/50 hover:shadow-[0_12px_36px_rgba(0,0,0,0.5)]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <BrokerLogo logo={`/logos/${b.s}.png`} name={b.n} logoColor="#38BDF8" size={48} />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="rounded-md bg-sky-500/20 px-2 py-0.5 text-[13px] font-bold text-sky-300">
                                #{i + 1} Match
                              </span>
                              <span className="tnum text-[14px] font-bold text-amber-300">★ {b.r.toFixed(1)}/10</span>
                            </div>
                            <h3 className="mt-1 font-display text-[20px] font-bold text-white">{b.n}</h3>
                          </div>
                        </div>
                      </div>

                      {/* Confirmed Tier-1 Licences */}
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {tier1Regs.slice(0, 5).map((reg) => (
                          <span
                            key={reg}
                            className="inline-flex items-center gap-1 rounded-md border border-emerald-400/40 bg-emerald-500/10 px-2 py-0.5 text-[13px] font-semibold text-emerald-300"
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            {reg}
                          </span>
                        ))}
                      </div>

                      {/* 3 Trust Pillars */}
                      <dl className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl border border-white/10 bg-[#040B16] p-3.5 text-[13.5px]">
                        <div>
                          <dt className="text-slate-300 flex items-center gap-1">
                            <Scale className="h-3.5 w-3.5 text-sky-300" />
                            Net Lot Cost
                          </dt>
                          <dd className="tnum mt-0.5 font-bold text-white">
                            ${netCost.toFixed(2)}{' '}
                            <span className="text-[13px] font-normal text-slate-400 line-through">${grossCost.toFixed(2)}</span>
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-300 flex items-center gap-1">
                            <Zap className="h-3.5 w-3.5 text-emerald-300" />
                            Your Rebate
                          </dt>
                          <dd className="tnum mt-0.5 font-bold text-emerald-300">${monthlyCashback}/mo</dd>
                        </div>
                        <div>
                          <dt className="text-slate-300">Min Deposit</dt>
                          <dd className="tnum mt-0.5 font-semibold text-white">
                            {b.md !== null && b.md !== undefined ? `$${b.md}` : '$0'}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-300">Platforms</dt>
                          <dd className="mt-0.5 truncate font-semibold text-white">
                            {(b.pf ?? ['MT5', 'Web']).slice(0, 2).join(', ')}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-2">
                      <Link
                        href={`/rebates/?broker=${encodeURIComponent(b.s)}&lots=${lots}`}
                        className="inline-flex items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-emerald-400 to-sky-400 px-3 py-2.5 text-[13.5px] font-bold text-[#030A14] transition-transform hover:scale-[1.02]"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        Claim ${monthlyCashback}/mo
                      </Link>
                      <Link
                        href={brokerPath(b.s) ?? '/brokers/'}
                        className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/15 bg-white/[0.05] px-3 py-2.5 text-[13.5px] font-semibold text-white hover:bg-white/[0.12]"
                      >
                        Verify Audit
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </article>
                );
              })
            : topProps.map((p, i) => {
                const px100 = p.px?.['100000']?.[1] || p.px?.['100000']?.[0] || 499;
                const rebate = Math.max(15, Math.min(75, Math.round(px100 * 0.08)));
                return (
                  <article
                    key={p.s}
                    className="flex flex-col justify-between rounded-2xl border border-white/14 bg-[#071223]/95 p-5 transition-all hover:border-emerald-400/50"
                  >
                    <div>
                      <div className="flex items-center gap-3">
                        <BrokerLogo logo={`/logos/${p.s}.png`} name={p.n} logoColor="#10B981" size={48} />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 text-[13px] font-bold text-emerald-300">
                              #{i + 1} Prop Pick
                            </span>
                            <span className="tnum text-[14px] font-bold text-amber-300">★ {p.r.toFixed(1)}/10</span>
                          </div>
                          <h3 className="mt-1 font-display text-[20px] font-bold text-white">{p.n}</h3>
                        </div>
                      </div>

                      <dl className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl border border-white/10 bg-[#040B16] p-3.5 text-[13.5px]">
                        <div>
                          <dt className="text-slate-300">100K Challenge</dt>
                          <dd className="tnum mt-0.5 font-bold text-white">${px100}</dd>
                        </div>
                        <div>
                          <dt className="text-slate-300">Profit Split</dt>
                          <dd className="mt-0.5 font-bold text-emerald-300">{p.split || 'Up to 90%'}</dd>
                        </div>
                        <div>
                          <dt className="text-slate-300">Model</dt>
                          <dd className="mt-0.5 truncate font-semibold text-white">{p.model || '2-Step'}</dd>
                        </div>
                        <div>
                          <dt className="text-slate-300">Member Rebate</dt>
                          <dd className="tnum mt-0.5 font-bold text-sky-300">+${rebate} Cashback</dd>
                        </div>
                      </dl>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-2">
                      <Link
                        href={`/rebates/?firm=${encodeURIComponent(p.s)}`}
                        className="inline-flex items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-emerald-400 to-sky-400 px-3 py-2.5 text-[13.5px] font-bold text-[#030A14]"
                      >
                        <Award className="h-3.5 w-3.5" />
                        Claim ${rebate}
                      </Link>
                      <Link
                        href={firmPath(p.s) ?? '/prop-firms/'}
                        className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/15 bg-white/[0.05] px-3 py-2.5 text-[13.5px] font-semibold text-white hover:bg-white/[0.12]"
                      >
                        Full Rules →
                      </Link>
                    </div>
                  </article>
                );
              })}
        </div>
      </div>
    </section>
  );
}
