import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Star, ShieldCheck, ArrowLeft, ArrowRight, Coins } from 'lucide-react';
import { buildMetadata, webPageLd, itemListLd } from '@/lib/seo';
import { activeBrokers, type Broker } from '@/lib/brokers';
import RankedBrokerTable from '@/components/ranked/ranked-broker-table';
import { checkedDate, confirmedTopTier, eligibleBrokers, hasSevereVerdict } from '@/lib/eligible-brokers';
import { smallLogo } from '@/lib/logo-small';
import { logoTileOf, LOGO_TILE_BG } from '@/lib/logo-tile';
import { brokerPath } from '@/lib/routes';

interface CategoryInfo {
  title: string;
  description: string;
  intro: string;
  filter: (b: Broker) => boolean;
  sort?: (a: Broker, b: Broker) => number;
  sortNote?: string;
  bestHref?: string;
  bestLabel?: string;
}

const CATEGORIES: Record<string, CategoryInfo> = {
  ecn: {
    title: 'ECN Forex Brokers',
    description: 'Brokers whose execution model is listed as ECN, STP or NDD, routing orders to external liquidity providers.',
    intro:
      'ECN and STP brokers route client orders to outside liquidity providers instead of taking the other side of each trade. Accounts of this type typically pair raw spreads from 0.0 pips with a fixed round-turn commission per lot — compare the all-in EUR/USD cost and stack per-lot FX cashback rather than looking at spread alone.',
    filter: (b) =>
      !!(
        b.executionType?.toLowerCase().includes('ecn') ||
        b.executionType?.toLowerCase().includes('stp') ||
        b.executionType?.toLowerCase().includes('ndd')
      ),
    bestHref: '/best/ecn-brokers/',
    bestLabel: 'Best ECN brokers',
  },
  mt4: {
    title: 'MT4 Forex Brokers',
    description: 'Brokers offering MetaTrader 4 with support for MQL4 expert advisors, custom indicators, and VPS algo execution.',
    intro:
      'MetaTrader 4 remains the industry workhorse for MQL4 expert advisors, custom indicators, and one-click FX/Gold execution. Every broker below supports MT4; check the account type rules if you run high-frequency EAs.',
    filter: (b) => b.platforms.some((p) => p.toLowerCase().includes('mt4')),
  },
  'low-spread': {
    title: 'Low Spread Forex Brokers',
    description: 'Brokers with a recorded average EUR/USD spread of 0.5 pips or less.',
    intro:
      'These brokers have a recorded average EUR/USD spread of 0.5 pips or less. Because raw-spread accounts add a per-lot commission, read the all-in EUR/USD cost column for both figures and factor in FX cashback rebates.',
    filter: (b) => b.avgSpreadEurUsd !== undefined && b.avgSpreadEurUsd <= 0.5,
    sort: (a, b) => (a.avgSpreadEurUsd ?? 99) - (b.avgSpreadEurUsd ?? 99),
    sortNote:
      'The ranked table is ordered by recorded EUR/USD spread, lowest first. Brokers with identical spreads are ordered by overall rating.',
    bestHref: '/best/low-spread-brokers/',
    bestLabel: 'Lowest spread brokers',
  },
  'us-friendly': {
    title: 'US-Friendly Forex Brokers',
    description: 'Brokers where we have confirmed CFTC/NFA registration for US retail forex clients.',
    intro:
      'US residents can open retail leveraged forex accounts only with firms registered as Retail Foreign Exchange Dealers (RFEDs) or FCMs with the CFTC and NFA. Always confirm your onboarding entity is the NFA-registered US subsidiary.',
    filter: (b) => confirmedTopTier(b).includes('NFA'),
  },
  'fca-regulated': {
    title: 'FCA Regulated Forex Brokers',
    description: 'Brokers where we have confirmed UK Financial Conduct Authority (FCA) authorisation.',
    intro:
      'FCA-authorised UK firms must segregate retail client money under CASS rules, and eligible UK clients are covered by the FSCS up to £85,000. Multi-entity brands may onboard non-UK residents offshore, so always check which corporate entity holds your account.',
    filter: (b) => confirmedTopTier(b).includes('FCA'),
  },
  'copy-trading': {
    title: 'Copy Trading Forex Brokers',
    description: 'Brokers offering integrated social or automated copy-trading platforms.',
    intro:
      'Copy trading mirrors strategy providers automatically in proportion to your allocated equity. Check performance fees, drawdown hard-stops, and verified live track records before allocating capital.',
    filter: (b) =>
      !!(
        b.description?.toLowerCase().includes('copy trad') ||
        b.description?.toLowerCase().includes('social trad') ||
        b.features?.some((f) => f.toLowerCase().includes('copy') || f.toLowerCase().includes('social'))
      ),
  },
  'zero-deposit': {
    title: 'No Minimum Deposit Brokers',
    description: 'Tier-1 and active forex brokers with a $0 minimum account deposit requirement.',
    intro:
      'These brokers enforce no minimum initial deposit ($0) on their standard entry accounts, letting new traders test live order execution and withdrawal speed with micro-lots before committing larger capital.',
    filter: (b) => b.minDeposit === 0,
    bestHref: '/best/beginner-brokers/',
    bestLabel: 'Best brokers for beginners',
  },
  ctrader: {
    title: 'cTrader Forex Brokers',
    description: 'Brokers supporting Spotware cTrader with Level II depth-of-market pricing and cBots.',
    intro:
      'cTrader delivers Level II depth-of-market liquidity, detachable TradingView-style charting, server-side trailing stops, and C# cBots. Confirm cTrader availability on your chosen raw or standard account tier.',
    filter: (b) => b.platforms.some((p) => p.toLowerCase().includes('ctrader')),
  },
};

const categorySlugs = Object.keys(CATEGORIES);
const byRating = (a: Broker, b: Broker) => b.rating - a.rating || a.name.localeCompare(b.name);

function gridFor(type: string): Broker[] {
  return activeBrokers
    .filter((b) => !hasSevereVerdict(b) && CATEGORIES[type].filter(b))
    .sort(byRating);
}

function rankedFor(type: string): Broker[] {
  const { filter, sort } = CATEGORIES[type];
  return eligibleBrokers.filter(filter).sort((a, b) => (sort ? sort(a, b) : 0) || byRating(a, b));
}

export function generateStaticParams() {
  return categorySlugs.map((type) => ({ type }));
}

export async function generateMetadata({ params }: { params: { type: string } }): Promise<Metadata> {
  const category = CATEGORIES[params.type];
  if (!category) return { title: 'Category Not Found' };

  const ranked = rankedFor(params.type).length;
  const total = gridFor(params.type).length;
  return buildMetadata({
    path: `/category/${params.type}/`,
    title: `${category.title} 2026: Ranked with Licences & Costs`,
    description: `${category.description} ${ranked} of ${total} active brokers pass our Tier-1 licence and safety checks.`,
  });
}

export default function CategoryPage({ params }: { params: { type: string } }) {
  const category = CATEGORIES[params.type];
  if (!category) notFound();

  const filteredBrokers = gridFor(params.type);
  const ranked = rankedFor(params.type);
  const top = ranked.slice(0, 10);
  const reviews = ranked.slice(0, 5);
  const pagePath = `/category/${params.type}/`;

  const pageJsonLd = webPageLd(
    'CollectionPage',
    `${category.title} (2026)`,
    pagePath,
    category.description,
    '2026-11-14',
  );
  const listJsonLd = itemListLd(
    `Top ${category.title}`,
    pagePath,
    top.map((b) => ({ name: b.name, path: brokerPath(b.slug) ?? '/brokers/' })),
  );

  return (
    <div className="atlas-root font-atlas min-h-screen">
      <div className="atl-backdrop" aria-hidden="true" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageJsonLd) }} />
      {top.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listJsonLd) }} />
      )}

      <div className="relative z-10 mx-auto max-w-[1140px] px-4 pb-24 pt-8 md:px-8">
        <Link
          href="/brokers/"
          className="mb-6 inline-flex items-center gap-2 text-[13.5px] font-medium text-[#9FB2C8] transition-colors hover:text-atl-ice"
        >
          <ArrowLeft className="h-4 w-4" />
          All Audited Brokers
        </Link>

        {/* Header */}
        <header className="mb-8 max-w-4xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-3.5 py-1 text-[13px] font-semibold text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            Verified Category Filter · Data Checked {checkedDate}
          </div>
          <h1 className="font-display text-[clamp(2.25rem,5vw,3.5rem)] font-semibold leading-[1.06] text-atl-ice">
            {category.title}
          </h1>
          <p className="mt-3 text-[16px] leading-relaxed text-[#B8C7DA]">{category.description}</p>
          <p className="mt-2 text-[14px] text-[#9FB2C8]">
            <strong className="text-atl-ice">{filteredBrokers.length}</strong> active non-flagged broker
            {filteredBrokers.length !== 1 ? 's' : ''} match this filter, and{' '}
            <strong className="text-emerald-300">{ranked.length}</strong> hold a confirmed Tier-1 regulator licence.
          </p>
        </header>

        {/* Category Pills */}
        <nav aria-label="Broker categories" className="mb-9 flex flex-wrap gap-2">
          {categorySlugs.map((slug) => {
            const active = slug === params.type;
            return (
              <Link
                key={slug}
                href={`/category/${slug}/`}
                className={`rounded-xl px-3.5 py-2 text-[13px] font-semibold transition-colors ${
                  active
                    ? 'border border-atl-arc/60 bg-atl-arc/20 text-atl-ice'
                    : 'border border-atl-line bg-white/[0.03] text-[#B8C7DA] hover:border-atl-arc/40 hover:text-atl-ice'
                }`}
              >
                {CATEGORIES[slug].title.replace(' Forex Brokers', '').replace(' Brokers', '')}
              </Link>
            );
          })}
        </nav>

        {/* Ranked Tier-1 Table */}
        <section className="mb-12" aria-labelledby="category-ranked">
          <div className="mb-4 max-w-3xl">
            <h2 id="category-ranked" className="font-display text-[24px] font-semibold text-atl-ice">
              {top.length > 0 ? `Top ${top.length} ` : ''}
              {category.title}, Ranked
            </h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-[#B8C7DA]">{category.intro}</p>
            <p className="mt-2 text-[13.5px] text-[#9FB2C8]">
              {category.sortNote ?? 'Ordered by overall rating out of 10.'} Limited strictly to operating brokers with a confirmed FCA, ASIC, CySEC, NFA, FINMA, MAS, BaFin, JFSA, CIRO, FMA, CBI, or DFSA licence and zero severe verdicts in our{' '}
              <Link href="/safety/" className="atl-link">
                safety report
              </Link>
              .
            </p>
          </div>

          <div className="atl-panel p-5 md:p-6">
            <RankedBrokerTable brokers={top} caption={`${category.title}, ranked`} />
          </div>
        </section>

        {/* Matching Active Brokers Grid */}
        <section aria-labelledby="category-all">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 id="category-all" className="font-display text-[22px] font-semibold text-atl-ice">
              All {filteredBrokers.length} Matching Active Brokers
            </h2>
            <Link
              href="/rebates/"
              className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-emerald-300 hover:underline"
            >
              <Coins className="h-4 w-4" />
              Activate Per-Lot FX Cashback
            </Link>
          </div>

          {filteredBrokers.length === 0 ? (
            <div className="atl-panel p-10 text-center">
              <p className="text-[15px] text-[#B8C7DA]">No active brokers matched this filter.</p>
              <Link href="/brokers/" className="atl-link mt-2 inline-block text-[14px]">
                Browse all audited brokers
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredBrokers.map((broker) => {
                const href = brokerPath(broker.slug) ?? '/brokers/';
                const logoSrc = smallLogo(broker.logo)?.webp ?? broker.logo;
                const topRegs = confirmedTopTier(broker);
                const regsShown = topRegs.length > 0 ? topRegs.slice(0, 3) : broker.regulations.slice(0, 3);

                return (
                  <article
                    key={broker.slug}
                    className="atl-panel flex flex-col justify-between p-4 transition-colors hover:border-atl-arc/45"
                  >
                    <div>
                      <div className="flex items-start gap-3.5">
                        <Link
                          href={href}
                          className="relative flex h-12 w-24 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/15 p-1.5"
                          style={{ background: logoSrc ? LOGO_TILE_BG[logoTileOf(broker.logo)] : '#0F172A' }}
                        >
                          {logoSrc ? (
                            <Image
                              src={logoSrc}
                              alt={`${broker.name} logo`}
                              fill
                              sizes="96px"
                              className="object-contain p-1"
                              unoptimized
                            />
                          ) : (
                            <span className="font-display text-[14px] font-bold text-atl-ice">
                              {broker.name.slice(0, 3).toUpperCase()}
                            </span>
                          )}
                        </Link>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <Link
                              href={href}
                              className="truncate font-display text-[17px] font-semibold text-atl-ice hover:text-atl-arc"
                            >
                              {broker.name}
                            </Link>
                            <span className="inline-flex flex-shrink-0 items-center gap-1 rounded-lg border border-amber-400/35 bg-amber-500/10 px-2 py-0.5 text-[13px] font-bold text-amber-200">
                              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                              {broker.rating.toFixed(1)}
                            </span>
                          </div>
                          <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-[#B8C7DA]">
                            {broker.bestFor}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {regsShown.map((r) => (
                          <span
                            key={r}
                            className="rounded border border-emerald-400/25 bg-emerald-500/10 px-2 py-0.5 text-[13px] font-medium text-emerald-200"
                          >
                            {r}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[13px] text-[#9FB2C8]">
                      <span>
                        Min: <strong className="text-atl-ice">{broker.minDeposit === 0 ? '$0' : `$${broker.minDeposit}`}</strong>
                      </span>
                      <div className="flex items-center gap-3">
                        <Link
                          href={`/rebates/?broker=${encodeURIComponent(broker.slug)}`}
                          className="font-semibold text-emerald-300 hover:underline"
                        >
                          +Cashback
                        </Link>
                        <Link href={href} className="inline-flex items-center gap-1 font-semibold text-atl-arc hover:underline">
                          Review <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Related Silo Links */}
        <section className="atl-panel mt-12 p-6" aria-labelledby="category-related">
          <h2 id="category-related" className="font-display text-[20px] font-semibold text-atl-ice">
            Related Rankings &amp; Verification Guides
          </h2>
          {reviews.length > 0 && (
            <p className="mt-2 text-[14px] text-[#B8C7DA]">
              Highest-rated audited dossiers in this category:{' '}
              {reviews.map((b, i) => (
                <span key={b.slug}>
                  {i > 0 && (i === reviews.length - 1 ? ' and ' : ', ')}
                  <Link href={brokerPath(b.slug) ?? '/brokers/'} className="atl-link">
                    {b.name}
                  </Link>
                </span>
              ))}
              .
            </p>
          )}
          <ul className="mt-3 space-y-1.5 text-[14px] text-[#B8C7DA]">
            {category.bestHref && (
              <li>
                <Link href={category.bestHref} className="atl-link">
                  {category.bestLabel}
                </Link>{' '}
                — in-depth cost and execution comparison.
              </li>
            )}
            <li>
              <Link href="/best/" className="atl-link">
                Best Brokers Hub
              </Link>{' '}
              ·{' '}
              <Link href="/rankings/" className="atl-link">
                Top 20 Tier-1 Rankings
              </Link>{' '}
              ·{' '}
              <Link href="/guides/how-to-choose/" className="atl-link">
                How New Traders Verify a Broker
              </Link>
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
