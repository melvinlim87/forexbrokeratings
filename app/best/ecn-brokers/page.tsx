import { fitMetadata, itemListLd } from '@/lib/seo';
import { JsonLd } from '@/components/seo/json-ld';
import { Metadata } from 'next';
import Link from 'next/link';
import { Zap, ShieldCheck, Sparkles, TrendingDown, GraduationCap, ArrowRight } from 'lucide-react';
import RankedBrokerTable from '@/components/ranked/ranked-broker-table';
import { checkedDate, eligibleBrokers, exclusionCounts, rank, rankings } from '@/lib/eligible-brokers';
import { brokerPath } from '@/lib/routes';

export const metadata: Metadata = fitMetadata({
  alternates: { canonical: '/best/ecn-brokers/' },
  title: 'Best ECN Brokers 2026: Top 10 Regulated Raw-Spread Brokers',
  description: 'Compare the 10 best Tier-1 regulated ECN forex brokers in 2026. Raw EUR/USD spreads, round-turn commissions, and per-lot FX cashback rebates.',
}, '/best/ecn-brokers/');

const counts = exclusionCounts();
const pool = eligibleBrokers.filter(rankings.ecn.filter);
const brokers = rank(rankings.ecn.filter, rankings.ecn.sort, 10);

export default function EcnBrokersPage() {
  const ldItems = brokers.map((b) => ({ name: b.name, path: brokerPath(b.slug) ?? '/brokers/' }));

  return (
    <div className="atlas-root font-atlas min-h-screen">
      <div className="atl-backdrop" aria-hidden="true" />
      <JsonLd data={itemListLd('Best ECN Forex Brokers 2026', '/best/ecn-brokers/', ldItems)} />
      <div className="relative z-10 mx-auto max-w-[1140px] px-4 pb-24 pt-8 md:px-8">
        <header className="mb-8 max-w-4xl">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-500/12 px-3.5 py-1 text-[13px] font-semibold text-sky-200">
              <Zap className="h-3.5 w-3.5" /> ECN &amp; STP Execution
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-3.5 py-1 text-[13px] font-semibold text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" /> Checked {checkedDate}
            </span>
          </div>
          <h1 className="font-display text-[clamp(2.25rem,5.2vw,3.6rem)] font-semibold leading-[1.05] text-atl-ice">
            Best ECN forex brokers 2026
          </h1>
          <p className="mt-4 text-[16.5px] leading-relaxed text-[#B3C3D6]">
            ECN and STP accounts route orders to external liquidity providers instead of an internal dealing book, quoting raw
            interbank spreads plus a transparent per-lot commission. Out of {counts.eligible} operating brokers with a register-confirmed
            top-tier licence and no safety flag, {pool.length} offer ECN execution — below are the 10 highest-rated, complete with
            per-lot FX cashback eligibility.
          </p>
        </header>

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="atl-panel p-5">
            <div className="text-[13px] text-atl-steel">Eligible ECN Brokers</div>
            <div className="mt-1 tnum font-display text-[30px] font-semibold text-sky-300">{pool.length}</div>
            <div className="text-[13px] text-atl-steel">Top-tier licence confirmed</div>
          </div>
          <div className="atl-panel p-5">
            <div className="text-[13px] text-atl-steel">Highest ECN Rating</div>
            <div className="mt-1 tnum font-display text-[30px] font-semibold text-emerald-300">{brokers[0]?.rating ?? '—'}/10</div>
            <div className="text-[13px] text-atl-steel">{brokers[0]?.name ?? 'Verified leader'}</div>
          </div>
          <div className="atl-panel p-5">
            <div className="text-[13px] text-atl-steel">Net Cost Reduction</div>
            <div className="mt-1 font-display text-[24px] font-semibold text-atl-ice">Zero Spread Markup</div>
            <Link href="/rebates/" className="atl-link text-[13px]">Stack per-lot FX cashback →</Link>
          </div>
        </div>

        <section className="atl-panel mb-8 p-5 md:p-7">
          <RankedBrokerTable brokers={brokers} caption="Top 10 regulated ECN forex brokers (2026)" />
        </section>

        <section className="atl-panel mb-8 p-6 md:p-7">
          <h2 className="font-display text-[24px] font-semibold text-atl-ice">What makes a true ECN broker worth choosing?</h2>
          <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-[#B3C3D6]">
            <p>
              An Electronic Communication Network (ECN) aggregates live bid and ask quotes from Tier-1 banks, non-bank market makers
              and institutional liquidity pools. Because the broker earns a fixed round-turn commission per lot rather than profiting
              from client losses, scalpers, EA/algorithmic traders and high-impact news traders face fewer conflict-of-interest hurdles.
            </p>
            <ul className="list-disc space-y-2 pl-5 text-[14.5px] text-[#C3D0DE]">
              <li><strong className="text-atl-ice">All-in cost transparency:</strong> Always add <code>spread × $10 + round-turn commission</code> before comparing raw accounts.</li>
              <li><strong className="text-atl-ice">Per-lot FX cashback synergy:</strong> Linking an ECN account through our <Link href="/rebates/" className="atl-link">FX Cashback Portal</Link> rebates $1.50–$7.20 per lot directly from the broker&apos;s IB fee share without widening raw spreads by 0.1 pip.</li>
              <li><strong className="text-atl-ice">Entity protection check:</strong> Confirm whether your country onboards under FCA, ASIC, MAS or CySEC oversight before funding.</li>
            </ul>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Link href="/best/low-spread-brokers/" className="atl-panel group p-5 transition-colors hover:border-atl-arc/50">
            <div className="flex items-center gap-2 font-display text-[19px] font-semibold text-atl-ice">
              <TrendingDown className="h-5 w-5 text-emerald-400" /> Lowest Cost Brokers
            </div>
            <p className="mt-1.5 text-[14px] text-atl-steel">Ranked strictly by recorded all-in EUR/USD cost per standard lot.</p>
            <span className="mt-3 inline-flex items-center gap-1 text-[13.5px] font-semibold text-sky-300 group-hover:gap-2 transition-all">
              View ranking <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
          <Link href="/best/beginner-brokers/" className="atl-panel group p-5 transition-colors hover:border-atl-arc/50">
            <div className="flex items-center gap-2 font-display text-[19px] font-semibold text-atl-ice">
              <GraduationCap className="h-5 w-5 text-violet-400" /> Beginner Brokers
            </div>
            <p className="mt-1.5 text-[14px] text-atl-steel">Top-tier licensed brokers with minimum deposits under $100.</p>
            <span className="mt-3 inline-flex items-center gap-1 text-[13.5px] font-semibold text-sky-300 group-hover:gap-2 transition-all">
              View ranking <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
          <Link href="/rebates/" className="atl-panel group p-5 transition-colors hover:border-emerald-400/50">
            <div className="flex items-center gap-2 font-display text-[19px] font-semibold text-emerald-300">
              <Sparkles className="h-5 w-5 text-emerald-400" /> FX Cashback Portal
            </div>
            <p className="mt-1.5 text-[14px] text-atl-steel">Link MT4, MT5 or cTrader and cut ECN commission drag automatically.</p>
            <span className="mt-3 inline-flex items-center gap-1 text-[13.5px] font-semibold text-emerald-300 group-hover:gap-2 transition-all">
              Open wallet <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
