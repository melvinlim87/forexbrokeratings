/**
 * Flagship homepage (v3): the Atlas console above the fold, a calm reading
 * layout below it. Server component — every number is computed from the
 * verified data at build time; only the console hydrates on the client.
 */

import Link from 'next/link';
import brokersData from '@/lib/brokers-data.json';
import siteStats from '@/lib/site-stats.json';
import watchFeed from '@/app/preview-hero/_data/generated/watch-feed.json';
import propFirmsJson from '@/app/preview-hero/_data/generated/prop-firms.json';
import jurisdictionsJson from '@/app/preview-hero/_data/generated/jurisdictions.json';
import AtlasConsole from './AtlasConsole';
import AtlasCalculators from './AtlasCalculators';
import AtlasRegulators from './AtlasRegulators';
import AtlasBest, { type BestRow, type BestTab } from './AtlasBest';
import { AtlasFaq, AvoidShelf, LiveOffers } from './AtlasSections';
import riskReport from '@/lib/risk-report.json';
import { brokerPath, firmPath } from '@/lib/routes';
import atlasIndex from '@/public/atlas-index.json';
import AtlasHowItWorks from './AtlasHowItWorks';
import ScamRadar from './ScamRadar';
import LatestNewsStrip from './LatestNewsStrip';
import AtlasSectionNav from './AtlasSectionNav';
import AtlasStartHere from './AtlasStartHere';
import NewTraderMatchmaker from './NewTraderMatchmaker';
import { BrokerLogo } from '@/app/preview-hero/_components/BrokerLogo';
import { articlesMeta } from '@/lib/articles-meta';
import { getRadarSummary } from '@/lib/radar-feed';


type Ent = { regulator: string; licenseNumber: string; status: string };
type Broker = {
  slug: string; name: string; rating: number; operationalStatus?: string; notForex?: boolean; notOnboarding?: boolean;
  entityRegulations?: Ent[]; minDeposit?: number; avgSpreadEurUsd?: number; commissionRt?: number; platforms?: string[]; regulatoryWarnings?: unknown[];
  features?: string[]; bestFor?: string;
};
type Prop = {
  slug: string; name: string; rating: number; operationalStatus?: string; pricingVerified?: boolean; pricingCurrency?: string;
  pricingPeriod?: string; pricingProgram?: string; evaluationModel?: string; pricing: Record<string, { standard: number; discounted: number }>;
  promoCode?: { code: string };
};

const TIER1 = new Set(['FCA', 'ASIC', 'CySEC', 'NFA', 'FINMA', 'MAS', 'BaFin', 'JFSA', 'CIRO', 'FMA', 'CBI', 'DFSA']);
const INACTIVE = new Set(['ceased', 'not-found', 'flagged_scam', 'duplicate', 'unknown']);
const money = (n: number, c = 'USD') => `${c === 'EUR' ? '€' : c === 'GBP' ? '£' : '$'}${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
const longDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

const brokers = brokersData as unknown as Broker[];
const props = (Object.values(propFirmsJson as Record<string, unknown>)[0] as Prop[]) ?? [];
const jurisdictions = (Array.isArray(jurisdictionsJson) ? jurisdictionsJson : Object.values(jurisdictionsJson as Record<string, unknown>)[0]) as { id: string; lat: number; lng: number }[];

// Best-by-category: confirmed top-tier licence, operating, not flagged by the forensic check.
const flagged = new Set((riskReport as unknown as { brokers: { slug: string; severity: string }[] }).brokers.filter((r) => r.severity === 'avoid' || r.severity === 'high-risk').map((r) => r.slug));
const eligible = brokers
  .filter((b) => !INACTIVE.has(b.operationalStatus ?? '') && !b.notForex && !b.notOnboarding && !flagged.has(b.slug))
  .map((b) => {
    const confirmed = Array.from(new Set((b.entityRegulations ?? []).filter((e) => e.status === 'regulated').map((e) => e.regulator)));
    const tier1 = confirmed.filter((r) => TIER1.has(r));
    const sp = typeof b.avgSpreadEurUsd === 'number' ? b.avgSpreadEurUsd : null;
    const row: BestRow = {
      slug: b.slug, name: b.name, rating: b.rating, lic: [...tier1, ...confirmed.filter((r) => !TIER1.has(r))].slice(0, 4), md: b.minDeposit ?? null,
      sp, cost: sp !== null ? Math.round((sp * 10 + (b.commissionRt ?? 0)) * 100) / 100 : null,
    };
    return { b, row, tier1: tier1.length > 0, text: [...(b.platforms ?? []), ...(b.features ?? []), b.bestFor ?? ''].join(' ') };
  })
  .filter((x) => x.tier1);
const byRating = (a: { row: BestRow }, b: { row: BestRow }) => b.row.rating - a.row.rating;
const pick = (pred: (x: (typeof eligible)[number]) => boolean, sort = byRating) => eligible.filter(pred).sort(sort).slice(0, 8).map((x) => x.row);
const bestTabs: BestTab[] = ([
  { id: 'overall', label: 'Overall', key: 'rating', note: 'Highest rated brokers with at least one top-tier licence we confirmed.', rows: pick(() => true) },
  { id: 'cost', label: 'Lowest cost', key: 'cost', note: 'All-in EUR/USD cost of one standard lot round turn: average spread plus commission, from our cost checks.', rows: pick((x) => x.row.cost !== null, (a, b) => a.row.cost! - b.row.cost! || b.row.rating - a.row.rating) },
  { id: 'beginners', label: 'Beginners', key: 'md', note: 'A top-tier licence, a minimum deposit of $100 or less, and a rating of 7.5 or more.', rows: pick((x) => (x.row.md ?? 0) <= 100 && x.row.rating >= 7.5) },
  { id: 'mt5', label: 'MetaTrader 5', key: 'rating', note: 'Brokers offering MetaTrader 5, highest rated first.', rows: pick((x) => /mt5|metatrader 5/i.test(x.text)) },
  { id: 'ctrader', label: 'cTrader', key: 'rating', note: 'Brokers offering cTrader, highest rated first.', rows: pick((x) => /ctrader/i.test(x.text)) },
  { id: 'tradingview', label: 'TradingView', key: 'rating', note: 'Brokers you can trade with directly from TradingView charts.', rows: pick((x) => /tradingview/i.test(x.text)) },
  { id: 'copy', label: 'Copy trading', key: 'rating', note: 'Copy or social trading built in, or through a supported platform.', rows: pick((x) => /copy|social trad|zulu|duplitrade|mirror/i.test(x.text)) },
] as BestTab[]).filter((t) => t.rows.length >= 3);

const pricedProps = props
  .filter((p) => p.pricingVerified && !p.operationalStatus)
  .sort((a, b) => b.rating - a.rating)
  .slice(0, 8)
  .map((p) => {
    const sizes = Object.keys(p.pricing).map(Number).sort((a, b) => a - b);
    const size = sizes.includes(100000) ? 100000 : sizes[sizes.length - 1];
    return { ...p, size, price: p.pricing[String(size)] };
  });

const warnings = new Set([
  ...brokers.filter((b) => b.operationalStatus === 'flagged_scam').map((b) => b.slug),
  ...Array.from(flagged),
]).size;
const pricedCount = props.filter((p) => p.pricingVerified && !p.operationalStatus).length;
// "Up to" figure in How cashback works: the best indicative rebate per lot among operating brokers we
// don't rate avoid or high-risk (the same pool the cashback calculator offers).
const topRate = Math.max(
  0,
  ...(atlasIndex.brokers as { os?: string; cb?: number; rk?: [string, string] }[])
    .filter((b) => b.os === 'operating' && typeof b.cb === 'number' && !(b.rk && (b.rk[0] === 'avoid' || b.rk[0] === 'high-risk')))
    .map((b) => b.cb as number),
);


// The sticky "On this page" row: heading id and label, in page order.
const SECTIONS: [string, string][] = [
  ['start-title', 'Start here'],
  ['matchmaker-title', 'Matchmaker'],
  ['calc-title', 'Calculators'],
  ['how-title', 'How cashback works'],
  ['best-title', 'Best brokers'],
  ['regs-title', 'Licences'],
  ['offers-title', 'Offers'],
  ['insights-title', 'Market insights'],
  ['avoid-title', 'Brokers to avoid'],
  ['radar-title', 'Scam radar'],
  ['watch-title', 'Broker Watch'],
  ['faq-title', 'Questions'],
];

const FEATURED_SLUGS = [
  'nvidia-governance-shockwaves-ai-stocks-nasdaq-cfd-traders-2026',
  'why-gold-crashes-xauusd-dxy-real-yields-correlations-2026',
  'ib-commission-share-vs-spread-rebate-ecn-standard-forex-brokers-2026',
  'boj-yen-intervention-usdjpy-gbpjpy-carry-trade-unwind-2026',
  'forex-deposit-bonus-credit-vs-per-lot-cashback-rebates-2026',
  'negative-balance-protection-stop-out-levels-weekend-gaps-2026',
];
const featuredArticles = FEATURED_SLUGS
  .map((s) => articlesMeta.find((a) => a.slug === s))
  .filter((a): a is (typeof articlesMeta)[number] => Boolean(a));

export default function AtlasHome() {
  return (
    <div className="atlas-root font-atlas">
      <div className="atl-backdrop" aria-hidden="true" />

      <div className="relative z-10">
        <AtlasConsole
          checkedAt={longDate(siteStats.checkedAt)}
          checkedLabel={longDate(siteStats.checkedAt)}
          counts={{ brokers: siteStats.directoryBrokerCount, curated: siteStats.activeBrokerCount, props: pricedCount, regulators: siteStats.regulatorCount, warnings }}
          regs={jurisdictions.map((j) => ({ id: j.id, lat: j.lat, lng: j.lng }))}
          alerts={(watchFeed as { items: { slug: string; name: string; when: string; status: string; headline: string }[] }).items}
        />

        <AtlasSectionNav items={SECTIONS} />

        {/* ---- Below the fold: quiet, exact, readable ---- */}
        <div className="mx-auto max-w-[1100px] space-y-20 px-4 pb-24 pt-8 md:px-8">
          <AtlasStartHere brokerCount={siteStats.directoryBrokerCount} warnedDomains={getRadarSummary().warnedDomains} />

          <NewTraderMatchmaker />

          <AtlasCalculators />

          <AtlasHowItWorks topRate={topRate} />

          <AtlasBest tabs={bestTabs} />

          <AtlasRegulators />

          <LiveOffers />

          {featuredArticles.length > 0 && (
            <section aria-labelledby="insights-title">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 id="insights-title" className="font-display text-[30px] font-semibold leading-tight text-atl-ice">
                    Market intelligence &amp; trader research
                  </h2>
                  <p className="mt-1 max-w-2xl text-[15px] text-atl-steel">
                    Macro correlation deep dives, equity shockwaves, gold crash mechanics, and step-by-step broker verification guides.
                  </p>
                </div>
                <Link href="/blog/" className="atl-link text-[14px]">All insights &amp; research →</Link>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {featuredArticles.map((art) => (
                  <article key={art.slug} className="atl-panel flex flex-col justify-between p-5 transition-colors hover:border-sky-400/45">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[13px]">
                        <span className="rounded-md border border-sky-400/35 bg-sky-500/10 px-2.5 py-0.5 font-semibold text-sky-300">
                          {art.category}
                        </span>
                        <span className="tnum text-atl-steel">{art.readTime}</span>
                      </div>
                      <h3 className="mt-3 font-display text-[19px] font-bold leading-snug text-atl-ice">
                        <Link href={`/blog/${art.slug}/`} className="hover:text-sky-300 hover:underline">
                          {art.title}
                        </Link>
                      </h3>
                      <p className="mt-2 line-clamp-3 text-[14px] leading-relaxed text-atl-steel">
                        {art.excerpt}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-atl-line pt-3 text-[13px]">
                      <time dateTime={art.date} className="tnum text-atl-steel">{art.date}</time>
                      <Link href={`/blog/${art.slug}/`} className="font-semibold text-emerald-300 hover:underline">
                        Read analysis →
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          <AvoidShelf />

          <LatestNewsStrip />

          <section aria-labelledby="radar-title">
            <div className="mb-2 flex flex-wrap items-end justify-between gap-3">
              <h2 id="radar-title" className="font-display text-[30px] font-semibold leading-tight text-atl-ice">Scam radar</h2>
              <Link href="/check/" className="atl-link text-[14px]">Check a website</Link>
            </div>
            <p className="max-w-3xl text-[15px] leading-relaxed text-atl-steel">
              Every blip is a real record from the last 90 days: a warning on a regulator&apos;s own list, or a Broker Watch closure or
              takeover. The newest sit nearest the centre; hover or tap one for the record and its source.
            </p>
            <div className="mt-6">
              <ScamRadar summary={getRadarSummary()} />
            </div>
          </section>

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
            <section aria-labelledby="watch-title">
              <div className="mb-5 flex items-end justify-between gap-3">
                <h2 id="watch-title" className="font-display text-[30px] font-semibold leading-tight text-atl-ice">What changed this year</h2>
                <Link href="/watch/" className="atl-link text-[14px]">Broker Watch</Link>
              </div>
              <ol className="atl-panel divide-y divide-atl-line">
                {(watchFeed as { items: { slug: string; name: string; when: string; status: string; headline: string }[] }).items.slice(0, 7).map((w) => (
                  <li key={w.slug} className="grid grid-cols-[76px_1fr] gap-3 px-4 py-3 text-[14px]">
                    <span className="tnum text-[13px] text-atl-steel">{w.when || 'Alert'}</span>
                    <span>
                      <Link href={(brokerPath(w.slug) ?? '/brokers/')} className="font-semibold text-atl-ice hover:underline">{w.name}</Link>
                      <span className="block text-atl-steel">{w.headline}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </section>

            <section aria-labelledby="props-title">
              <div className="mb-5 flex items-end justify-between gap-3">
                <h2 id="props-title" className="font-display text-[30px] font-semibold leading-tight text-atl-ice">Prop firms at real prices</h2>
                <Link href="/prop-firms/" className="atl-link text-[14px]">All prop firms</Link>
              </div>
              <div className="atl-panel overflow-x-auto">
                <table className="w-full min-w-[440px] text-left text-[14px]">
                  <thead className="text-[13px] text-atl-steel">
                    <tr className="border-b border-atl-line">
                      <th className="px-4 py-3 font-medium">Firm</th>
                      <th className="px-2 py-3 font-medium">Account</th>
                      <th className="px-2 py-3 font-medium">Price</th>
                      <th className="px-4 py-3 font-medium">Code</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pricedProps.map((p) => (
                      <tr key={p.slug} className="border-b border-atl-line last:border-0">
                        <td className="px-4 py-3">
                          <Link href={(firmPath(p.slug) ?? '/prop-firms/')} className="inline-flex items-center gap-2.5 font-semibold text-atl-ice hover:underline">
                            <BrokerLogo logo={`/logos/${p.slug}.png`} name={p.name} logoColor="#10B981" size={32} lazy />
                            <span>
                              {p.name}
                              <span className="block text-[13px] font-normal text-atl-steel">{p.evaluationModel}</span>
                            </span>
                          </Link>
                        </td>
                        <td className="tnum px-2 py-3">{p.size / 1000}K</td>
                        <td className="tnum px-2 py-3 text-atl-ice">
                          {money(p.price.discounted, p.pricingCurrency)}{p.pricingPeriod === 'month' ? '/mo' : ''}
                          {p.price.discounted < p.price.standard && <span className="ml-1.5 text-[13px] text-atl-steel line-through">{money(p.price.standard, p.pricingCurrency)}</span>}
                        </td>
                        <td className="px-4 py-3 text-atl-arc">{p.promoCode?.code ?? <span className="text-atl-steel">None</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="border-t border-atl-line px-4 py-2 text-[13px] text-atl-steel">Prices from each firm&apos;s own site on {longDate(siteStats.checkedAt)}; codes applied only where valid for that program.</p>
              </div>
            </section>
          </div>

          <section aria-labelledby="method-title" className="grid gap-8 border-t border-atl-line pt-12 md:grid-cols-[1fr_2fr]">
            <h2 id="method-title" className="font-display text-[30px] font-semibold leading-tight text-atl-ice">How the registry is built</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              {[
                ['Registers first', 'Licence numbers are matched to regulator registers and each firm’s own legal disclosures. Anything we can’t match is labelled as claimed.'],
                ['Status, not just scores', 'Closures, take-overs and regulator warnings remove a firm from rankings and tools. Its review stays up and explains why.'],
                ['Prices you can check', 'Prop-firm prices come from the firm’s own pricing page, in its own currency, with codes applied only where they genuinely apply.'],
              ].map(([t, d]) => (
                <div key={t}>
                  <h3 className="text-[16px] font-semibold text-atl-ice">{t}</h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-atl-steel">{d}</p>
                </div>
              ))}
            </div>
          </section>

          <AtlasFaq />
        </div>
      </div>
    </div>
  );
}
