import { Metadata } from 'next';
import { buildMetadata } from '@/lib/seo';
import { notFound } from 'next/navigation';
import { activeBrokers, type Broker } from '@/lib/brokers';
import Link from 'next/link';
import Image from 'next/image';
import { Star, Shield, ArrowLeft } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import RankedBrokerTable from '@/components/ranked/ranked-broker-table';
import { checkedDate, confirmedTopTier, eligibleBrokers } from '@/lib/eligible-brokers';
import { brokerPath } from '@/lib/routes';

interface CategoryInfo {
  title: string;
  description: string;
  /** A short explanation of the category, shown above the ranked list. */
  intro: string;
  filter: (b: Broker) => boolean;
  /** How the ranked list is ordered. Defaults to overall rating, best first. */
  sort?: (a: Broker, b: Broker) => number;
  sortNote?: string;
  /** The matching /best page, when there is one, and its link text. */
  bestHref?: string;
  bestLabel?: string;
}

const CATEGORIES: Record<string, CategoryInfo> = {
  ecn: {
    title: 'ECN Forex Brokers',
    description: 'Brokers whose execution model is listed as ECN, STP or NDD, which pass orders to outside liquidity providers.',
    intro:
      'ECN and STP brokers route client orders to outside liquidity providers instead of taking the other side of each trade. Accounts of this type often show narrower spreads and add a commission per lot, so compare the all-in cost rather than the spread alone.',
    filter: (b) => !!(
      b.executionType?.toLowerCase().includes('ecn') ||
      b.executionType?.toLowerCase().includes('stp') ||
      b.executionType?.toLowerCase().includes('ndd')
    ),
    bestHref: '/best/ecn-brokers',
    bestLabel: 'Best ECN brokers',
  },
  mt4: {
    title: 'MT4 Forex Brokers',
    description: 'Brokers that list MetaTrader 4 among their platforms, with support for expert advisors and custom indicators.',
    intro:
      'MetaTrader 4 supports expert advisors, custom indicators and one-click trading. The brokers below list MT4 among their platforms. If you plan to run automated strategies, check that the account type you want allows them.',
    filter: (b) => b.platforms.some((p) => p.toLowerCase().includes('mt4')),
  },
  'low-spread': {
    title: 'Low Spread Forex Brokers',
    description: 'Brokers with an average EUR/USD spread of 0.5 pips or less on record.',
    intro:
      'These brokers have an average EUR/USD spread of 0.5 pips or less on record. The spread is only part of the cost: raw-spread accounts usually add a commission per lot, so read the EUR/USD cost column for both figures.',
    filter: (b) => b.avgSpreadEurUsd !== undefined && b.avgSpreadEurUsd <= 0.5,
    sort: (a, b) => (a.avgSpreadEurUsd ?? 99) - (b.avgSpreadEurUsd ?? 99),
    sortNote: 'The ranked list is ordered by recorded EUR/USD spread, lowest first. Brokers with the same spread are ordered by rating.',
    bestHref: '/best/low-spread-brokers',
    bestLabel: 'Lowest spread brokers',
  },
  'us-friendly': {
    title: 'US-Friendly Forex Brokers',
    description: 'Brokers where we have confirmed an NFA licence, the self-regulatory body for US futures and forex firms.',
    intro:
      'US residents can generally open forex accounts only with firms registered with the CFTC and a member of the NFA. This list shows brokers where we have confirmed an NFA licence. Check that the entity opening your account is the NFA-registered one and that your state is accepted.',
    filter: (b) => confirmedTopTier(b).includes('NFA'),
  },
  'fca-regulated': {
    title: 'FCA Regulated Forex Brokers',
    description: 'Brokers where we have confirmed an FCA licence. UK clients of an authorised firm may be covered by the FSCS.',
    intro:
      'FCA-authorised firms must keep retail client money in segregated accounts, and eligible clients of an authorised UK firm may be covered by the FSCS up to £85,000. Protection depends on the entity: a brand with an FCA licence may also run an offshore entity that is not covered, so check which company your account is with.',
    filter: (b) => confirmedTopTier(b).includes('FCA'),
  },
  'copy-trading': {
    title: 'Copy Trading Forex Brokers',
    description: 'Brokers that mention copy or social trading features in their review.',
    intro:
      'Copy trading mirrors the trades of other traders automatically. It does not remove risk: you lose money when the trader you copy does. Check the fees, the minimum amount you must allocate and how the broker shows each trader’s track record.',
    filter: (b) =>
      !!(
        b.description?.toLowerCase().includes('copy trad') ||
        b.description?.toLowerCase().includes('social trad') ||
        b.features?.some((f) => f.toLowerCase().includes('copy') || f.toLowerCase().includes('social'))
      ),
  },
  'zero-deposit': {
    title: 'No Minimum Deposit Brokers',
    description: 'Brokers with a recorded minimum deposit of $0.',
    intro:
      'These brokers list a minimum deposit of $0. That does not mean you can trade with nothing: some funding methods or account types still set a floor, so check the funding page for the account you want.',
    filter: (b) => b.minDeposit === 0,
    bestHref: '/best/beginner-brokers',
    bestLabel: 'Best brokers for beginners',
  },
  ctrader: {
    title: 'cTrader Forex Brokers',
    description: 'Brokers that list the cTrader platform, with advanced order types and depth of market.',
    intro:
      'cTrader offers advanced order types, depth-of-market pricing and a modern interface. The brokers below list cTrader among their platforms. Platform choice is often limited to certain account types, so confirm it is available on yours.',
    filter: (b) => b.platforms.some((p) => p.toLowerCase().includes('ctrader')),
  },
};

const categorySlugs = Object.keys(CATEGORIES);

const byRating = (a: Broker, b: Broker) => b.rating - a.rating || a.name.localeCompare(b.name);

/** Every active broker in the category, best rating first (the grid). */
function gridFor(type: string): Broker[] {
  return activeBrokers.filter(CATEGORIES[type].filter).sort(byRating);
}

/** Eligible brokers in the category, ordered by the category's rule (the ranked list). */
function rankedFor(type: string): Broker[] {
  const { filter, sort } = CATEGORIES[type];
  return eligibleBrokers.filter(filter).sort((a, b) => (sort ? sort(a, b) : 0) || byRating(a, b));
}

export function generateStaticParams() {
  return categorySlugs.map((type) => ({ type }));
}

export async function generateMetadata({
  params,
}: {
  params: { type: string };
}): Promise<Metadata> {
  const category = CATEGORIES[params.type];
  if (!category) return { title: 'Category Not Found' };

  const ranked = rankedFor(params.type).length;
  const total = gridFor(params.type).length;
  return buildMetadata({
    path: `/category/${params.type}/`,
    title: `${category.title} 2026: Ranked with Licences and Costs`,
    description: `${category.description} ${ranked} of ${total} matching brokers pass our licence and safety checks.`,
  });
}

export default function CategoryPage({ params }: { params: { type: string } }) {
  const category = CATEGORIES[params.type];
  if (!category) notFound();

  const filteredBrokers = gridFor(params.type);
  const ranked = rankedFor(params.type);
  const top = ranked.slice(0, 10);
  const reviews = ranked.slice(0, 5);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto px-4 py-12">
        {/* Back link */}
        <Link
          href="/brokers"
          className="inline-flex items-center text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          All Brokers
        </Link>

        {/* Header */}
        <header className="mb-10">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">{category.title}</h1>
          <p className="text-lg text-muted-foreground max-w-3xl">{category.description}</p>
          <p className="text-sm text-muted-foreground mt-2">
            {filteredBrokers.length} active broker{filteredBrokers.length !== 1 ? 's' : ''} match. {ranked.length} of them
            hold a licence we have confirmed at a top-tier regulator and have no avoid or high-risk verdict. Data last verified {checkedDate}.
          </p>
        </header>

        {/* Category nav */}
        <div className="flex flex-wrap gap-2 mb-8">
          {categorySlugs.map((slug) => (
            <Link
              key={slug}
              href={`/category/${slug}`}
              className={`text-sm px-3 py-1.5 rounded-full transition-colors ${
                slug === params.type
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {CATEGORIES[slug].title.replace(' Forex Brokers', '').replace(' Brokers', '')}
            </Link>
          ))}
        </div>

        {/* Intro + ranked list */}
        <section className="mb-12" aria-labelledby="category-ranked">
          <h2 id="category-ranked" className="text-2xl font-bold mb-3">
            {top.length > 0 ? `Top ${top.length} ` : ''}{category.title}, ranked
          </h2>
          <p className="text-muted-foreground max-w-3xl mb-2">{category.intro}</p>
          <p className="text-sm text-muted-foreground max-w-3xl mb-5">
            {category.sortNote ?? 'The ranked list is ordered by overall rating out of 10.'} It only includes brokers that are
            operating, hold a confirmed licence at the FCA, ASIC, CySEC, NFA, FINMA, MAS, BaFin, JFSA, CIRO, FMA, CBI or DFSA, and
            are not marked avoid or high risk in our{' '}
            <Link href="/safety/" className="text-primary hover:underline">safety report</Link>. See{' '}
            <Link href="/methodology/" className="text-primary hover:underline">how we rate brokers</Link>.
          </p>
          <Card>
            <CardContent className="p-4 md:p-6">
              <RankedBrokerTable brokers={top} caption={`${category.title}, ranked`} />
            </CardContent>
          </Card>
        </section>

        {/* Broker grid */}
        <section aria-labelledby="category-all">
          <h2 id="category-all" className="text-2xl font-bold mb-4">All {filteredBrokers.length} matching brokers</h2>
          {filteredBrokers.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No brokers found matching this category.</p>
              <Link href="/brokers" className="text-primary hover:underline mt-2 inline-block">
                Browse all brokers
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredBrokers.map((broker) => (
                <Link key={broker.slug} href={(brokerPath(broker.slug) ?? '/brokers/')}>
                  <Card className="h-full hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="h-10 w-20 relative bg-muted rounded flex-shrink-0 overflow-hidden">
                          {broker.logo ? (
                            <Image
                              src={broker.logo}
                              alt={broker.name}
                              fill
                              className="object-contain p-1"
                              unoptimized
                            />
                          ) : (
                            <span className="flex h-full w-full items-center justify-center text-xs font-bold">{broker.name.slice(0, 2).toUpperCase()}</span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <h3 className="text-sm font-semibold truncate">{broker.name}</h3>
                            <div className="flex items-center bg-amber-50 dark:bg-amber-900/20 rounded px-1.5 py-0.5">
                              <Star className="w-3 h-3 text-amber-500 fill-amber-500 mr-0.5" />
                              <span className="text-xs font-bold text-amber-700 dark:text-amber-400">
                                {broker.rating}
                              </span>
                            </div>
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                            {broker.bestFor}
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {broker.regulations.slice(0, 3).map((r) => (
                              <Badge key={r} variant="secondary" className="text-xs px-1.5 py-0">
                                <Shield className="h-2.5 w-2.5 mr-0.5 text-green-500" />
                                {r}
                              </Badge>
                            ))}
                          </div>
                          <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
                            <span>
                              Min: {broker.minDeposit === 0 ? '$0' : `$${broker.minDeposit}`}
                            </span>
                            <span>
                              {broker.avgSpreadEurUsd !== undefined
                                ? `${broker.avgSpreadEurUsd} pip EUR/USD`
                                : broker.spreads}
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Related reviews and lists */}
        <section className="mt-12" aria-labelledby="category-related">
          <h2 id="category-related" className="text-2xl font-bold mb-3">Reviews and related lists</h2>
          {reviews.length > 0 && (
            <p className="text-muted-foreground max-w-3xl mb-3">
              Start with the reviews of the highest-ranked brokers here:{' '}
              {reviews.map((b, i) => (
                <span key={b.slug}>
                  {i > 0 && (i === reviews.length - 1 ? ' and ' : ', ')}
                  <Link href={(brokerPath(b.slug) ?? '/brokers/')} className="text-primary hover:underline">{b.name}</Link>
                </span>
              ))}
              .
            </p>
          )}
          <ul className="space-y-1.5 text-sm text-muted-foreground">
            {category.bestHref && (
              <li>
                <Link href={category.bestHref} className="text-primary hover:underline">{category.bestLabel}</Link>: a related ranking with a longer write-up.
              </li>
            )}
            <li>
              <Link href="/best/" className="text-primary hover:underline">Best brokers by category</Link>: the top five for ECN
              execution, lowest cost and beginners.
            </li>
            <li>
              <Link href="/rankings/" className="text-primary hover:underline">Top 20 rankings</Link> and the{' '}
              <Link href="/guides/how-to-choose/" className="text-primary hover:underline">how-to-choose checklist</Link>.
            </li>
          </ul>
        </section>

        {/* Bottom CTA */}
        <div className="mt-16 p-8 bg-muted/50 rounded-xl text-center border border-border/50">
          <h3 className="text-xl font-bold mb-2">Looking for something specific?</h3>
          <p className="text-muted-foreground mb-4">
            Compare {activeBrokers.length} active brokers or use our comparison tool.
          </p>
          <div className="flex justify-center gap-4">
            <Link
              href="/brokers"
              className="inline-flex items-center justify-center rounded-lg bg-primary text-primary-foreground px-6 py-3 font-medium hover:opacity-90 transition-opacity"
            >
              Browse All Brokers
            </Link>
            <Link
              href="/compare"
              className="inline-flex items-center justify-center rounded-lg border border-border px-6 py-3 font-medium hover:bg-muted transition-colors"
            >
              Compare Brokers
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
