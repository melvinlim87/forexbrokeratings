import { fitMetadata, itemListLd } from '@/lib/seo';
import { JsonLd } from '@/components/seo/json-ld';
import { Metadata } from 'next';
import Link from 'next/link';
import { TrendingDown, ShieldCheck, Sparkles, Zap, GraduationCap, ArrowRight } from 'lucide-react';
import RankedBrokerTable from '@/components/ranked/ranked-broker-table';
import { checkedDate, eligibleBrokers, eurUsdCost, formatMoney, rank, rankings } from '@/lib/eligible-brokers';
import { brokerPath } from '@/lib/routes';

export const metadata: Metadata = fitMetadata({
  alternates: { canonical: '/best/low-spread-brokers/' },
  title: 'Lowest Spread Forex Brokers 2026: Top 10 All-In Cost Ranked',
  description: 'Compare the 10 lowest-cost regulated forex brokers in 2026 ranked by verified all-in EUR/USD spread + commission per lot, plus FX cashback.',
}, '/best/low-spread-brokers/');

const pool = eligibleBrokers.filter(rankings.lowSpread.filter);
const brokers = rank(rankings.lowSpread.filter, rankings.lowSpread.sort, 10);
const lowestAllIn = brokers[0] ? eurUsdCost(brokers[0]).allIn : null;

export default function LowSpreadBrokersPage() {
  const ldItems = brokers.map((b) => ({ name: b.name, path: brokerPath(b.slug) ?? '/brokers/' }));

  return (
    <div className="atlas-root font-atlas min-h-screen">
      <div className="atl-backdrop" aria-hidden="true" />
      <JsonLd data={itemListLd('Lowest Spread Forex Brokers 2026', '/best/low-spread-brokers/', ldItems)} />
      <div className="relative z-10 mx-auto max-w-[1140px] px-4 pb-24 pt-8 md:px-8">
        <header className="mb-8 max-w-4xl">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/12 px-3.5 py-1 text-[13px] font-semibold text-emerald-200">
              <TrendingDown className="h-3.5 w-3.5" /> All-In Cost Verified
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-500/10 px-3.5 py-1 text-[13px] font-semibold text-sky-200">
              <ShieldCheck className="h-3.5 w-3.5" /> Checked {checkedDate}
            </span>
          </div>
          <h1 className="font-display text-[clamp(2.25rem,5.2vw,3.6rem)] font-semibold leading-[1.05] text-atl-ice">
            Lowest spread &amp; cost forex brokers 2026
          </h1>
          <p className="mt-4 text-[16.5px] leading-relaxed text-[#B3C3D6]">
            Advertised &ldquo;0.0 pip&rdquo; banners hide half the bill if round-turn commission is high. Here we rank {pool.length}
            {' '}top-tier licensed, unflagged brokers strictly by recorded all-in EUR/USD cost per standard lot
            (<code>spread × $10 + commission</code>) — and show how per-lot FX cashback lowers your net execution cost even further.
          </p>
        </header>

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="atl-panel p-5">
            <div className="text-[13px] text-atl-steel">Brokers With Full Cost Data</div>
            <div className="mt-1 tnum font-display text-[30px] font-semibold text-emerald-300">{pool.length}</div>
            <div className="text-[13px] text-atl-steel">Both spread &amp; commission recorded</div>
          </div>
          <div className="atl-panel p-5">
            <div className="text-[13px] text-atl-steel">Lowest Recorded All-In Cost</div>
            <div className="mt-1 tnum font-display text-[30px] font-semibold text-sky-300">
              {lowestAllIn !== null ? formatMoney(lowestAllIn) : '—'}
            </div>
            <div className="text-[13px] text-atl-steel">Per standard lot ({brokers[0]?.name ?? 'Leader'})</div>
          </div>
          <div className="atl-panel p-5">
            <div className="text-[13px] text-atl-steel">Cashback Rebate Offset</div>
            <div className="mt-1 font-display text-[24px] font-semibold text-atl-ice">Up to $8/lot Back</div>
            <Link href="/rebates/" className="atl-link text-[13px]">Calculate your net spread →</Link>
          </div>
        </div>

        <section className="atl-panel mb-8 p-5 md:p-7">
          <RankedBrokerTable brokers={brokers} caption="Top 10 lowest all-in cost forex brokers (2026)" />
        </section>

        <section className="atl-panel mb-8 p-6 md:p-7">
          <h2 className="font-display text-[24px] font-semibold text-atl-ice">How to compare true trading cost per lot</h2>
          <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-[#B3C3D6]">
            <p>
              On a standard 100,000-unit EUR/USD lot, each 0.1 pip equals $1.00. A raw account quoting 0.15 pips with a $7.00
              round-turn commission costs $8.50 per lot gross, whereas a commission-free account quoting 1.2 pips costs $12.00 per lot.
            </p>
            <p>
              Read our deep-dive breakdown on{' '}
              <Link href="/blog/fx-cashback-rebates-math-how-traders-cut-spread-costs-2026/" className="atl-link">
                the hidden math of FX cashback rebates
              </Link>{' '}
              or check{' '}
              <Link href="/blog/why-gold-crashes-xauusd-dxy-real-yields-correlations-2026/" className="atl-link">
                Gold (XAU/USD) raw spread execution during volatility spikes
              </Link>.
            </p>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Link href="/best/ecn-brokers/" className="atl-panel group p-5 transition-colors hover:border-atl-arc/50">
            <div className="flex items-center gap-2 font-display text-[19px] font-semibold text-atl-ice">
              <Zap className="h-5 w-5 text-sky-400" /> Best ECN Brokers
            </div>
            <p className="mt-1.5 text-[14px] text-atl-steel">Direct liquidity routing for scalpers &amp; algorithmic strategies.</p>
            <span className="mt-3 inline-flex items-center gap-1 text-[13.5px] font-semibold text-sky-300 group-hover:gap-2 transition-all">
              View ranking <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
          <Link href="/best/beginner-brokers/" className="atl-panel group p-5 transition-colors hover:border-atl-arc/50">
            <div className="flex items-center gap-2 font-display text-[19px] font-semibold text-atl-ice">
              <GraduationCap className="h-5 w-5 text-violet-400" /> Beginner Brokers
            </div>
            <p className="mt-1.5 text-[14px] text-atl-steel">Top-tier regulated accounts starting under $100 minimum deposit.</p>
            <span className="mt-3 inline-flex items-center gap-1 text-[13.5px] font-semibold text-sky-300 group-hover:gap-2 transition-all">
              View ranking <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
          <Link href="/rebates/" className="atl-panel group p-5 transition-colors hover:border-emerald-400/50">
            <div className="flex items-center gap-2 font-display text-[19px] font-semibold text-emerald-300">
              <Sparkles className="h-5 w-5 text-emerald-400" /> FX Cashback Portal
            </div>
            <p className="mt-1.5 text-[14px] text-atl-steel">Turn raw spread commissions into automatic USDT, Wise or PayPal payouts.</p>
            <span className="mt-3 inline-flex items-center gap-1 text-[13.5px] font-semibold text-emerald-300 group-hover:gap-2 transition-all">
              Open wallet <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
