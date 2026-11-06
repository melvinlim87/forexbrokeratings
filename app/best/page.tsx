import { fitMetadata } from '@/lib/seo';
import { Metadata } from 'next';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Zap, TrendingDown, GraduationCap, ArrowRight } from 'lucide-react';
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

// Everything below is computed at build time from lib/brokers-data.json, lib/risk-report.json and lib/site-stats.json.
const counts = exclusionCounts();

export const metadata: Metadata = fitMetadata({
  title: 'Best Forex Brokers 2026: Top 5 for ECN, Low Cost and Beginners',
  description: `Top 5 ECN, lowest cost and beginner brokers, picked from ${counts.eligible} with a confirmed top-tier licence and no safety flag. Checked ${checkedDate}.`,
  alternates: { canonical: '/best/' },
}, '/best/');

const colorMap: Record<string, { text: string; badge: string; iconBg: string }> = {
  blue: { text: 'text-blue-600 dark:text-blue-400', badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400', iconBg: 'bg-blue-100 dark:bg-blue-900/30' },
  green: { text: 'text-green-600 dark:text-green-400', badge: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400', iconBg: 'bg-green-100 dark:bg-green-900/30' },
  purple: { text: 'text-purple-600 dark:text-purple-400', badge: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400', iconBg: 'bg-purple-100 dark:bg-purple-900/30' },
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
    href: '/best/ecn-brokers',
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
    href: '/best/low-spread-brokers',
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
    href: '/best/beginner-brokers',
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
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="mb-8">
          <Badge variant="outline" className="mb-3">Data last verified {checkedDate}</Badge>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Best Forex Brokers 2026
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            We track {counts.operating} operating forex brokers. {counts.eligible} of them hold a licence we have confirmed at a
            top-tier regulator and carry no avoid or high-risk verdict, and only those can appear below. Each list shows the five
            highest-ranked brokers for its rule, with the licences we confirmed, the minimum deposit and the recorded EUR/USD cost.
          </p>
        </div>

        <div className="space-y-8">
          {categories.map((cat) => {
            const colors = colorMap[cat.color];
            const Icon = cat.icon;
            return (
              <section key={cat.href} aria-labelledby={`best-${cat.color}`}>
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4 mb-5">
                      <div className={`w-12 h-12 rounded-xl ${colors.iconBg} flex items-center justify-center flex-shrink-0`}>
                        <Icon className={`h-6 w-6 ${colors.text}`} />
                      </div>
                      <div className="min-w-0">
                        <h2 id={`best-${cat.color}`} className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                          {cat.title}
                        </h2>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{cat.description}</p>
                        <div className="flex flex-wrap gap-2">
                          {cat.highlights.filter(Boolean).map((h) => (
                            <span key={h} className={`text-xs px-2 py-1 rounded-full ${colors.badge}`}>
                              {h}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <RankedBrokerTable brokers={cat.rows} caption={cat.caption} />

                    <Link
                      href={cat.href}
                      className={`mt-4 inline-flex items-center gap-1 text-sm font-medium ${colors.text} hover:gap-2 transition-all`}
                    >
                      {cat.more} <ArrowRight className="h-4 w-4" />
                    </Link>
                  </CardContent>
                </Card>
              </section>
            );
          })}
        </div>

        <section className="mt-10" aria-labelledby="how-we-pick">
          <Card>
            <CardContent className="p-6">
              <h2 id="how-we-pick" className="text-xl font-bold text-gray-900 dark:text-white mb-3">How we pick</h2>
              <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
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
                  <Link href="/methodology/" className="text-blue-600 dark:text-blue-400 hover:underline">methodology page</Link>
                  , see why some brokers are left out in the{' '}
                  <Link href="/safety/" className="text-blue-600 dark:text-blue-400 hover:underline">safety report</Link>
                  , or follow the{' '}
                  <Link href="/guides/how-to-choose/" className="text-blue-600 dark:text-blue-400 hover:underline">step-by-step guide to choosing a broker</Link>
                  . Data was last checked on {checkedDate}.
                </p>
                <p>
                  Want a longer list? The <Link href="/rankings/" className="text-blue-600 dark:text-blue-400 hover:underline">top 20 rankings</Link> use
                  the same checks, and the <Link href="/compare/" className="text-blue-600 dark:text-blue-400 hover:underline">comparison tool</Link> puts
                  up to three brokers or prop firms side by side.
                </p>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
