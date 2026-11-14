import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import {
  Award,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Zap,
  ArrowLeft,
  ArrowUpRight,
  Building2,
  DollarSign,
  TrendingUp,
  Scale,
  HelpCircle,
  Clock,
  Sparkles,
  Layers
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { propFirms, allPropFirms, getPropFirmBySlug, isClosedPropFirm } from '@/lib/propfirms';
import { isPricingChecked, getPropFirmHeroStats } from '@/lib/propfirm-stats';
import heroJson from '@/app/preview-hero/_data/generated/prop-firms.json';

// NOTE: this file is copied to the other sites by scripts/sync_all_sites.js. Keep its imports to
// @/lib/propfirms, @/lib/propfirm-stats and the generated prop-firms.json above (plus UI libraries).

type HeroPrice = { standard: number; discounted: number; additionalRebate: number };
type HeroFirm = {
  slug: string;
  pricing?: Record<string, HeroPrice>;
  pricingVerified?: boolean;
  pricingCurrency?: string;
  pricingProgram?: string;
  pricingPeriod?: string;
  platforms?: string[];
  lastVerified?: string;
};

const HERO_FIRMS = (heroJson as unknown as { propFirms: HeroFirm[] }).propFirms;
const heroBySlug = new Map(HERO_FIRMS.map((f) => [f.slug, f]));

const CURRENCY_SYMBOL: Record<string, string> = { USD: '$', EUR: '€', GBP: '£' };

/** UTC so a build in any timezone prints the same day. */
function formatDate(iso: string | undefined): string {
  if (!iso) return '';
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

/** Price rows from the generated dataset, only when the price list was checked on the firm's own site. */
function getPriceRows(slug: string) {
  const hero = heroBySlug.get(slug);
  if (!hero || hero.pricingVerified !== true || !hero.pricing) return null;
  const rows = Object.entries(hero.pricing)
    .map(([size, p]) => ({ size: Number(size), standard: p.standard, discounted: p.discounted }))
    .filter((r) => Number.isFinite(r.size) && Number.isFinite(r.standard))
    .sort((a, b) => a.size - b.size);
  if (rows.length === 0) return null;
  const standards = rows.map((r) => r.standard);
  return {
    rows,
    lowest: Math.min(...standards),
    highest: Math.max(...standards),
    symbol: CURRENCY_SYMBOL[hero.pricingCurrency ?? 'USD'] ?? '$',
    currency: hero.pricingCurrency ?? 'USD',
    program: hero.pricingProgram,
    period: hero.pricingPeriod,
    hasDiscount: rows.some((r) => Number.isFinite(r.discounted) && r.discounted < r.standard),
  };
}

const money = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });

/** ", from $89" for a firm with a checked price list, otherwise ", price not checked yet". */
function similarPrice(slug: string): string {
  const p = getPriceRows(slug);
  return p ? `, from ${p.symbol}${money(p.lowest)}` : ', price not checked yet';
}

// Seed profit split / max funding are only shown for firms whose prices were checked on
// their own site (and closed firms, as history). Others read "Not checked yet".
function termsKnown(f: { slug: string }): boolean {
  const firm = getPropFirmBySlug(f.slug);
  return (firm ? isClosedPropFirm(firm) : false) || isPricingChecked(f.slug);
}
function splitText(f: { slug: string; profitSplit: string }): string {
  return termsKnown(f) ? f.profitSplit : 'Not checked yet';
}
function fundingText(f: { slug: string; maxFunding: string }): string {
  return termsKnown(f) ? f.maxFunding : 'Not checked yet';
}

export async function generateStaticParams() {
  return allPropFirms.map((f) => ({
    slug: f.slug,
  }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const firm = getPropFirmBySlug(params.slug);
  if (!firm) {
    return { title: 'Prop firm not found' };
  }
  const checked = formatDate(firm.lastVerified) || getPropFirmHeroStats().checkedDate;
  if (isClosedPropFirm(firm)) {
    return {
      title: `${firm.name} Prop Firm: No Longer Operating`,
      description: `${firm.name} is no longer operating. This page keeps its recorded rules, profit split and platforms for reference. Status last checked ${checked}.`,
    };
  }
  const prices = getPriceRows(firm.slug);
  const priceText = prices
    ? `Challenge prices from ${prices.symbol}${money(prices.lowest)}.`
    : 'Challenge price not checked yet.';
  return {
    title: `${firm.name} Review 2026: Challenge Pricing, Rules & Profit Split`,
    description: `${firm.name} review: ${firm.evaluationModel} evaluation. ${termsKnown(firm) ? `Profit split ${firm.profitSplit}. ` : ''}${priceText} Rules, payouts and platforms, last checked ${checked}.`,
  };
}

export default function PropFirmReviewPage({ params }: { params: { slug: string } }) {
  const firm = getPropFirmBySlug(params.slug);

  if (!firm) {
    notFound();
  }

  const otherFirms = propFirms.filter((f) => f.slug !== firm.slug).slice(0, 3);
  const closed = isClosedPropFirm(firm);
  const hero = heroBySlug.get(firm.slug);
  const prices = closed ? null : getPriceRows(firm.slug);
  const lastChecked = formatDate(firm.lastVerified) || formatDate(hero?.lastVerified) || getPropFirmHeroStats().checkedDate;
  const platforms = firm.platforms.length ? firm.platforms : hero?.platforms ?? [];
  const perPeriod = prices?.period ? ` per ${prices.period}` : '';

  const rules: [string, string][] = [
    ['Evaluation model', firm.evaluationModel],
    ['Profit target', firm.profitTarget],
    ['Drawdown rules', firm.drawdownRule],
    ['Profit split', splitText(firm)],
    ['Payout frequency', firm.payoutSpeed],
    ['Trading leverage', firm.leverage],
    ['Maximum funding', fundingText(firm)],
  ];

  const quickAnswers: [string, string][] = [
    [
      `How much does the ${firm.name} challenge cost?`,
      closed
        ? `${firm.name} is no longer operating, so there is no current price.`
        : prices
          ? `List prices range from ${prices.symbol}${money(prices.lowest)}${perPeriod} to ${prices.symbol}${money(prices.highest)}${perPeriod} across account sizes from ${money(prices.rows[0].size)} to ${money(prices.rows[prices.rows.length - 1].size)}${prices.program ? `, for the ${prices.program} program` : ''}. We checked the list on the firm's own site; it was last checked ${lastChecked}. Prices change, so confirm on the firm's site before you buy.`
          : `Price not checked yet. We have not confirmed ${firm.name}'s current prices on its own site, so check there before you buy.`,
    ],
    [
      `What is the ${firm.name} profit split?`,
      termsKnown(firm)
        ? `The recorded profit split is ${firm.profitSplit}. Payouts: ${firm.payoutSpeed}.`
        : `Profit split not checked yet. We have not confirmed ${firm.name}'s split on its own site, so check there before you buy. Payouts: ${firm.payoutSpeed}.`,
    ],
    [
      `Which platforms does ${firm.name} support?`,
      platforms.length ? `${firm.name} lists ${platforms.join(', ')}.` : `We have no platform list on record for ${firm.name}.`,
    ],
    [
      `Is ${firm.name} still operating?`,
      closed
        ? `No. Our status check on ${lastChecked} recorded ${firm.name} as ${firm.operationalStatus}. Do not buy a challenge from any site using this name.`
        : `We have no closure or suspension recorded for ${firm.name}. This was last checked on ${lastChecked}.`,
    ],
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-20">
      {/* Top Breadcrumb Header */}
      <div className="bg-slate-900 border-b border-slate-800 py-8 px-4">
        <div className="container mx-auto max-w-5xl">
          <Link
            href="/prop-firms"
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-amber-400 transition mb-6 font-medium"
          >
            <ArrowLeft className="h-4 w-4" /> Back to All Prop Firms ({propFirms.length})
          </Link>

          {closed && (
            <div role="status" className="mb-6 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              <strong className="block text-red-300">{firm.name} is no longer operating.</strong>
              This page is kept for reference only. Do not buy a challenge from any site using this name.
              {firm.lastVerified && <> Status checked {firm.lastVerified}.</>}
            </div>
          )}

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-600/20 border border-amber-500/30 flex items-center justify-center text-3xl font-black text-amber-400 shadow-xl">
                {firm.name.charAt(0)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl md:text-3xl font-black text-white">{firm.name} Review</h1>
                  <span className="text-[13px] font-bold px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400">
                    Prop Firm
                  </span>
                </div>
                <p className="text-sm text-slate-400 mt-1">
                  Founded {firm.founded}.{firm.headquarters ? ` Based in ${firm.headquarters}.` : ''}{' '}
                  {!closed &&
                    (isPricingChecked(firm.slug)
                      ? "Prices checked on the firm's own site."
                      : "Prices not yet checked on the firm's own site.")}{' '}
                  Last checked {lastChecked}.
                </p>
              </div>
            </div>

            {/* Score & CTA */}
            <div className="flex items-center gap-4 bg-slate-950/80 p-4 rounded-2xl border border-slate-800">
              <div className="text-right">
                <div className="text-[13px] text-slate-400">Our rating</div>
                <div className="text-2xl font-black text-amber-400">★ {firm.rating} / 10</div>
                <div className="text-[13px] text-slate-500">{firm.reviews} reviews</div>
              </div>
              <a
                href={`https://www.google.com/search?q=${encodeURIComponent(firm.name + ' prop firm sign up official')}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold text-sm px-6 py-5 rounded-xl shadow-lg shadow-amber-500/25">
                  Get Funded <ArrowUpRight className="h-4 w-4 ml-1.5" />
                </Button>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main Review Body */}
      <div className="container mx-auto max-w-5xl px-4 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left 2 Cols: Detailed Breakdown */}
          <div className="lg:col-span-2 space-y-8">
            {/* Overview Card */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-amber-400" /> Program Overview
              </h2>
              <p className="text-slate-300 leading-relaxed text-sm md:text-base">
                {firm.description}
              </p>

              <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                  <div className="text-slate-400 text-[13px]">Profit Split</div>
                  <div className="text-lg font-bold text-emerald-400 mt-1">{splitText(firm)}</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                  <div className="text-slate-400 text-[13px]">Challenge Fee from</div>
                  <div className="text-lg font-bold text-white mt-1">
                    {prices ? `${prices.symbol}${money(prices.lowest)}` : closed ? 'Closed' : 'Not checked yet'}
                  </div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                  <div className="text-slate-400 text-[13px]">Model</div>
                  <div className="text-sm font-semibold text-slate-200 mt-1 truncate">{firm.evaluationModel}</div>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                  <div className="text-slate-400 text-[13px]">Max Funding</div>
                  <div className="text-lg font-bold text-cyan-400 mt-1">{fundingText(firm)}</div>
                </div>
              </div>
            </div>

            {/* Pricing by account size */}
            {!closed && (
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
                <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-amber-400" /> Challenge pricing by account size
                </h2>
                {prices ? (
                  <>
                    <p className="text-sm text-slate-400 mb-4">
                      List prices in {prices.currency}{prices.period ? `, charged per ${prices.period}` : ''}
                      {prices.program ? `, for the ${prices.program} program` : ''}. We checked this price list on the firm&apos;s own site.
                      Last checked {lastChecked}.
                    </p>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[420px] text-sm">
                        <caption className="sr-only">{firm.name} challenge prices by account size</caption>
                        <thead>
                          <tr className="border-b border-slate-800 text-left text-[13px] text-slate-400">
                            <th scope="col" className="py-2 pr-3 font-medium">Account size</th>
                            <th scope="col" className="py-2 pr-3 font-medium">Price{perPeriod}</th>
                            {prices.hasDiscount && <th scope="col" className="py-2 pr-3 font-medium">With listed discount</th>}
                            <th scope="col" className="py-2 font-medium">Price per 1,000 of funding</th>
                          </tr>
                        </thead>
                        <tbody>
                          {prices.rows.map((r) => (
                            <tr key={r.size} className="border-b border-slate-800/70 last:border-0">
                              <td className="py-2.5 pr-3 font-semibold text-white">{money(r.size)}</td>
                              <td className="py-2.5 pr-3 text-slate-200">{prices.symbol}{money(r.standard)}</td>
                              {prices.hasDiscount && (
                                <td className="py-2.5 pr-3 text-emerald-400">
                                  {Number.isFinite(r.discounted) && r.discounted < r.standard ? `${prices.symbol}${money(r.discounted)}` : 'No discount listed'}
                                </td>
                              )}
                              <td className="py-2.5 text-slate-400">{prices.symbol}{money(Math.round((r.standard / r.size) * 1000 * 100) / 100)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <p className="text-[13px] text-slate-500 mt-3">
                      Prices and discounts change. Confirm the current price on the firm&apos;s own site before you buy.
                    </p>
                  </>
                ) : (
                  <p className="text-sm text-slate-300 leading-relaxed">
                    <strong className="text-white">Price not checked yet.</strong> We have not confirmed {firm.name}&apos;s price list on
                    its own site, so we do not show one here. Check the firm&apos;s site for current account sizes and fees.
                  </p>
                )}
              </div>
            )}

            {/* Rules and payouts */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Scale className="h-5 w-5 text-amber-400" /> Rules, drawdown limits &amp; payouts
              </h2>
              <dl className="divide-y divide-slate-800 text-sm">
                {rules
                  .filter(([, value]) => value && String(value).trim() !== '')
                  .map(([label, value]) => (
                    <div key={label} className="py-3 flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1 sm:gap-6">
                      <dt className="text-slate-400 flex-shrink-0">{label}</dt>
                      <dd className={`font-semibold sm:text-right ${label === 'Profit target' || label === 'Profit split' ? 'text-emerald-400' : 'text-slate-200'}`}>{value}</dd>
                    </div>
                  ))}
              </dl>
            </div>

            {/* Platforms */}
            {platforms.length > 0 && (
              <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
                <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
                  <Layers className="h-5 w-5 text-amber-400" /> Trading platforms
                </h2>
                <p className="text-sm text-slate-400 mb-3">
                  {firm.name} lists {platforms.length} platform{platforms.length === 1 ? '' : 's'}. Platform availability can depend on the
                  account type and the market you trade.
                </p>
                <ul className="flex flex-wrap gap-2">
                  {platforms.map((p) => (
                    <li key={p} className="text-[13px] font-semibold px-3 py-1.5 rounded-full bg-slate-950 border border-slate-700 text-slate-200">
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Pros & Cons */}
            {(firm.pros.length > 0 || firm.cons.length > 0) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {firm.pros.length > 0 && (
                  <div className="bg-emerald-950/20 border border-emerald-500/30 rounded-2xl p-5">
                    <h2 className="font-bold text-emerald-400 text-base mb-3 flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5" /> Key Strengths
                    </h2>
                    <ul className="space-y-2 text-[13px] md:text-sm text-slate-300">
                      {firm.pros.map((p, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-emerald-400 mt-0.5">•</span>
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {firm.cons.length > 0 && (
                  <div className="bg-rose-950/20 border border-rose-500/30 rounded-2xl p-5">
                    <h2 className="font-bold text-rose-400 text-base mb-3 flex items-center gap-2">
                      <XCircle className="h-5 w-5" /> Things to Consider
                    </h2>
                    <ul className="space-y-2 text-[13px] md:text-sm text-slate-300">
                      {firm.cons.map((c, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-rose-400 mt-0.5">•</span>
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Quick answers, built from the fields above */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <HelpCircle className="h-5 w-5 text-amber-400" /> Quick answers about {firm.name}
              </h2>
              <dl className="space-y-4 text-sm">
                {quickAnswers.map(([q, a]) => (
                  <div key={q}>
                    <dt className="font-semibold text-white">{q}</dt>
                    <dd className="mt-1 text-slate-300 leading-relaxed">{a}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Last checked + full review */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
                <Clock className="h-5 w-5 text-amber-400" /> Last checked {lastChecked}
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed mb-4">
                The figures on this page come from our prop-firm dataset, last checked on {lastChecked}.
                {closed
                  ? ' This firm is recorded as no longer operating.'
                  : prices
                    ? " The price list was checked on the firm's own site."
                    : " The price list has not been checked on the firm's own site yet, so no price is shown."}{' '}
                Rules, splits and payout terms change, so confirm them with the firm before you pay for a challenge.
              </p>
              <Link
                href={`/preview-hero/firms/${firm.slug}/`}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-400 hover:text-amber-300 transition"
              >
                Read the fuller {firm.name} review <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Right Column: Quick Decision Box & Similar Firms */}
          <div className="space-y-6">
            <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-amber-500/40 rounded-2xl p-6 shadow-2xl sticky top-24">
              <h3 className="font-bold text-lg text-white mb-2">Ready to Trade with {firm.name}?</h3>
              <p className="text-[13px] text-slate-400 mb-5">
                Challenge prices and rules change. Check the firm&apos;s own site for current sizes and fees before you buy.
              </p>

              <div className="space-y-3 mb-6 text-[13px] text-slate-300">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-amber-400" />
                  <span>Profit split: {splitText(firm)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-amber-400" />
                  <span>Max funding: {fundingText(firm)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-amber-400" />
                  <span>Payouts: {firm.payoutSpeed}</span>
                </div>
              </div>

              <a
                href={`https://www.google.com/search?q=${encodeURIComponent(firm.name + ' prop firm sign up official')}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold py-6 text-base rounded-xl shadow-lg shadow-amber-500/25">
                  Start Evaluation Challenge
                </Button>
              </a>
            </div>

            {/* Alternative Prop Firms */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5">
              <h2 className="font-bold text-sm text-white mb-3">Compare Similar Prop Firms</h2>
              <div className="space-y-3">
                {otherFirms.map((of) => (
                  <Link
                    key={of.id}
                    href={`/prop-firm/${of.slug}`}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-800 transition border border-transparent hover:border-slate-700"
                  >
                    <div>
                      <div className="font-semibold text-sm text-white">{of.name}</div>
                      <div className="text-[13px] text-slate-400">
                        {termsKnown(of) ? `${of.profitSplit} split` : 'Split not checked yet'}{similarPrice(of.slug)}
                      </div>
                    </div>
                    <div className="text-[13px] font-bold text-amber-400 bg-amber-500/10 px-2 py-1 rounded-md">
                      ★ {of.rating}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
