import { fitMetadata } from '@/lib/seo';
import { Metadata } from 'next';
import Link from 'next/link';
import { Zap, TrendingDown, GraduationCap, ArrowRight, Sparkles, ShieldCheck } from 'lucide-react';
import RankedBrokerTable from '@/components/ranked/ranked-broker-table';
import {
  checkedDate,
  eligibleBrokers,
  eurUsdCost,
  exclusionCounts,
  formatMoney,
  rank,
  rankings,
} from '@/lib/eligible-brokers';

const counts = exclusionCounts();

export const metadata: Metadata = fitMetadata({
  title: 'Best Forex Brokers 2026: Top 5 for ECN, Low Cost and Beginners',
  description: `Top 5 ECN, lowest cost and beginner brokers, picked from ${counts.eligible} with a confirmed top-tier licence and no safety flag. Checked ${checkedDate}.`,
  alternates: { canonical: '/best/' },
}, '/best/');

const colorMap: Record<string, { text: string; badge: string; iconBg: string }> = {
  blue: {
    text: 'text-sky-300',
    badge: 'border border-sky-400/35 bg-sky-500/12 text-sky-200',
    iconBg: 'border border-sky-400/30 bg-sky-500/15',
  },
  green: {
    text: 'text-emerald-300',
    badge: 'border border-emerald-400/35 bg-emerald-500/12 text-emerald-200',
    iconBg: 'border border-emerald-400/30 bg-emerald-500/15',
  },
  purple: {
    text: 'text-violet-300',
    badge: 'border border-violet-400/35 bg-violet-500/12 text-violet-200',
    iconBg: 'border border-violet-400/30 bg-violet-500/15',
  },
};

const ecnPool = eligibleBrokers.filter(rankings.ecn.filter);
const costPool = eligibleBrokers.filter(rankings.lowSpread.filter);
const beginnerPool = eligibleBrokers.filter(rankings.beginners.filter);

const ecnTop = rank(rankings.ecn.filter, rankings.ecn.sort, 5);
const costTop = rank(rankings.lowSpread.filter, rankings.lowSpread.sort, 5);
const beginnerTop = rank(rankings.beginners.filter, rankings.beginners.sort, 5);

const cheapest = costTop[0];
const cheapestAllIn = cheapest ? eurUsdCost(cheapest).allIn : null;
const zeroDeposit = beginnerPool.filter((b) => b.minDeposit === 0).length;

const categories = [
  {
    title: 'Best ECN brokers',
    href: '/best/ecn-brokers/',
    icon: Zap,
    color: 'blue',
    description:
      'ECN and STP accounts pass orders to outside liquidity providers instead of the broker’s own book. They usually quote narrower spreads and charge a commission per lot. We include brokers whose execution type lists ECN and rank them by overall rating.',
    highlights: [
      `${ecnPool.length} ECN brokers pass our checks`,
      ecnTop[0] ? `Top rated: ${ecnTop[0].name}, ${ecnTop[0].rating}/10` : '',
    ],
    rows: ecnTop,
    caption: 'Top 5 ECN brokers',
    more: 'See the full ECN ranking',
  },
  {
    title: 'Lowest cost brokers',
    href: '/best/low-spread-brokers/',
    icon: TrendingDown,
    color: 'green',
    description:
      'Cost per lot is the spread plus the commission, so a zero-commission account with a wider spread can cost more than a raw account. We rank by the all-in EUR/USD figure: spread in pips times $10, plus the round-turn commission. Brokers with either number missing are left out of this list.',
    highlights: [
      `${costPool.length} brokers have both numbers recorded`,
      cheapest && cheapestAllIn !== null ? `Lowest all-in: ${cheapest.name}, about ${formatMoney(cheapestAllIn)} per lot` : '',
    ],
    rows: costTop,
    caption: 'Top 5 lowest cost brokers',
    more: 'See the lowest spread ranking',
  },
  {
    title: 'Best brokers for beginners',
    href: '/best/beginner-brokers/',
    icon: GraduationCap,
    color: 'purple',
    description:
      'A small first deposit limits what a mistake can cost. These are brokers with a minimum deposit under $100 and an overall rating above 7, ranked by rating.',
    highlights: [
      `${beginnerPool.length} brokers with a deposit under $100`,
      `${zeroDeposit} list a $0 minimum deposit`,
    ],
    rows: beginnerTop,
    caption: 'Top 5 brokers for beginners',
    more: 'See the full beginner ranking',
  },
];

export default function BestBrokersPage() {
  return (
    <div className="atlas-root font-atlas min-h-screen">
      <div className="atl-backdrop" aria-hidden="true" />
      <div className="relative z-10 mx-auto max-w-[1140px] px-4 pb-24 pt-8 md:px-8">
        <header className="mb-10 max-w-4xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-3.5 py-1 text-[13px] font-semibold text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            Data last verified {checkedDate}
          </div>
          <h1 className="font-display text-[clamp(2.35rem,5.5vw,3.75rem)] font-semibold leading-[1.04] text-atl-ice">
            Best forex brokers 2026
          </h1>
          <p className="mt-4 text-[16.5px] leading-relaxed text-[#B3C3D6]">
            We track {counts.operating} operating forex brokers. {counts.eligible} of them hold a licence we have confirmed at a
            top-tier regulator and carry no avoid or high-risk verdict, and only those can appear below. Each list shows the five
            highest-ranked brokers for its rule, with the licences we confirmed, minimum deposit, recorded EUR/USD cost and
            per-lot FX cashback eligibility.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/rebates/"
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-2.5 text-[14px] font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25"
            >
              <Sparkles className="h-4 w-4 text-emerald-300" />
              Activate FX Cashback Wallet
            </Link>
            <Link
              href="/finder/"
              className="inline-flex items-center gap-2 rounded-xl border border-atl-line bg-white/[0.04] px-4 py-2.5 text-[14px] font-semibold text-atl-ice transition-colors hover:border-atl-arc/50"
            >
              30-Second Broker Finder
              <ArrowRight className="h-4 w-4 text-atl-arc" />
            </Link>
          </div>
        </header>

        <div className="space-y-8">
          {categories.map((cat) => {
            const colors = colorMap[cat.color];
            const Icon = cat.icon;
            return (
              <section key={cat.href} aria-labelledby={`best-${cat.color}`} className="atl-panel p-6 md:p-7">
                <div className="mb-5 flex items-start gap-4">
                  <div className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl ${colors.iconBg}`}>
                    <Icon className={`h-6 w-6 ${colors.text}`} />
                  </div>
                  <div className="min-w-0">
                    <h2 id={`best-${cat.color}`} className="font-display text-[24px] font-semibold text-atl-ice">
                      {cat.title}
                    </h2>
                    <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#B3C3D6]">{cat.description}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {cat.highlights.filter(Boolean).map((h) => (
                        <span key={h} className={`rounded-full px-3 py-1 text-[13px] font-medium ${colors.badge}`}>
                          {h}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <RankedBrokerTable brokers={cat.rows} caption={cat.caption} />

                <Link
                  href={cat.href}
                  className={`mt-5 inline-flex items-center gap-1.5 text-[14px] font-semibold ${colors.text} transition-all hover:gap-2.5`}
                >
                  {cat.more} <ArrowRight className="h-4 w-4" />
                </Link>
              </section>
            );
          })}
        </div>

        <section className="atl-panel mt-10 p-6 md:p-7" aria-labelledby="how-we-pick">
          <h2 id="how-we-pick" className="font-display text-[24px] font-semibold text-atl-ice">How we pick</h2>
          <div className="mt-3 space-y-3 text-[14.5px] leading-relaxed text-[#B3C3D6]">
            <p>
              Every list starts from the same pool. A broker must be operating, must not be marked as not offering forex or not
              taking new clients, and must hold at least one licence we have confirmed at the FCA, ASIC, CySEC, NFA, FINMA, MAS,
              BaFin, JFSA, CIRO, FMA, Central Bank of Ireland or DFSA. It must also have no avoid or high-risk verdict in our
              safety report. {counts.flagged} operating brokers were removed for a safety verdict and {counts.noLicence} for
              having no confirmed top-tier licence.
            </p>
            <p>
              After that, each list applies its own rule, shown above its table. Ratings are our overall scores out of 10, and
              cost figures are the EUR/USD spread and commission we have on record for each broker. Not recorded means we have
              no figure for it, not that it is free. Read the scoring method on the{' '}
              <Link href="/methodology/" className="atl-link">methodology page</Link>
              , see why some brokers are left out in the{' '}
              <Link href="/safety/" className="atl-link">safety report</Link>
              , or follow the{' '}
              <Link href="/guides/how-to-choose/" className="atl-link">step-by-step guide to choosing a broker</Link>
              . Data was last checked on {checkedDate}.
            </p>
            <p>
              Want a longer list? The <Link href="/rankings/" className="atl-link">top 20 rankings</Link> use
              the same checks, and the <Link href="/compare/" className="atl-link">comparison tool</Link> puts
              up to three brokers or prop firms side by side.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
