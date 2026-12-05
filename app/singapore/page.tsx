'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ShieldCheck,
  Star,
  ExternalLink,
  Search,
  Sparkles,
  Globe2,
  CheckCircle2,
  ArrowRight,
  AlertTriangle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Coins,
} from 'lucide-react';
import { activeBrokers, type Broker } from '@/lib/brokers';
import {
  confirmedTopTier,
  hasSevereVerdict,
  eurUsdCost,
  describeCost,
  checkedDate,
} from '@/lib/eligible-brokers';
import { smallLogo } from '@/lib/logo-small';
import { logoTileOf, LOGO_TILE_BG } from '@/lib/logo-tile';
import { brokerPath } from '@/lib/routes';
import { absoluteUrl } from '@/lib/site.mjs';
import { hasRebateProgram } from '@/lib/eligible-brokers';

type SortKey = 'rating' | 'cost' | 'minDeposit' | 'mas';
type FilterKey = 'all' | 'mas' | 'international' | 'sgd';

interface SgBrokerEntry {
  broker: Broker;
  rank: number;
  masConfirmed: boolean;
  topRegs: string[];
  sgdSupported: boolean;
  allInUsd: number | null;
  costSummary: string;
}

const KNOWN_SGD_SLUGS = new Set([
  'ig',
  'interactive-brokers',
  'saxo-bank',
  'cmc-markets',
  'oanda',
  'city-index',
  'plus500',
  'pepperstone',
  'ic-markets',
  'fp-markets',
  'go-markets',
  'vantagemarkets',
  'vantage',
  'blackbull-markets',
  'moomoo',
  'webull',
  'swissquote',
]);

const SG_POOL: SgBrokerEntry[] = activeBrokers
  .filter((b) => !hasSevereVerdict(b) && confirmedTopTier(b).length > 0)
  .sort((a, b) => b.rating - a.rating || a.name.localeCompare(b.name))
  .slice(0, 50)
  .map((broker, idx) => {
    const topRegs = confirmedTopTier(broker);
    const masConfirmed =
      topRegs.includes('MAS') ||
      (broker.entityRegulations ?? []).some((e) => e.regulator === 'MAS' && e.status === 'regulated');
    const sgdSupported =
      KNOWN_SGD_SLUGS.has(broker.slug) ||
      (broker.companyProfileData?.baseCurrencies ?? []).some((c) => c.toUpperCase().includes('SGD'));
    const cost = eurUsdCost(broker);
    return {
      broker,
      rank: idx + 1,
      masConfirmed,
      topRegs,
      sgdSupported,
      allInUsd: cost.allIn,
      costSummary: describeCost(broker),
    };
  });

const SG_FAQS = [
  {
    question: 'Is retail forex and CFD trading legal in Singapore?',
    answer:
      'Yes. Retail forex and CFD trading is legal in Singapore. Brokerages operating onshore in Singapore must hold a Capital Markets Services (CMS) licence from the Monetary Authority of Singapore (MAS) under the Securities and Futures Act, capping retail FX leverage at 20:1 to 50:1 depending on instrument class (typically 20:1 for retail FX/Gold).',
  },
  {
    question: 'Do Singapore residents pay capital gains tax on forex trading profits?',
    answer:
      'Singapore does not levy a capital gains tax on individual retail investment or forex trading gains. However, if IRAS determines an individual is carrying on a full-time commercial trading business as their primary trade, profits may be assessed as income.',
  },
  {
    question: 'What is the difference between an MAS-licensed broker and a Tier-1 international broker?',
    answer:
      'An MAS CMS-licensed broker (such as IG Asia, Saxo Markets Singapore, Interactive Brokers Singapore, CMC Markets Singapore, OANDA Asia Pacific, or Plus500SG) segregates client funds under Singapore law, supports local FAST/PayNow SGD funding, and enforces MAS retail leverage caps. Tier-1 international brokers (licensed by ASIC, FCA, or CySEC) often offer raw 0.0-pip ECN accounts and per-lot FX cashback rebates, though client protections depend on the specific entity onboarding your account.',
  },
  {
    question: 'Can Singapore traders earn FX cashback rebates on every lot traded?',
    answer:
      'Yes. On eligible raw-spread and standard accounts linked through our FX Rebate Cashback Portal, a portion of the broker spread or round-turn commission is rebated back to you per standard lot via USDT (TRC-20/ERC-20), Wise, PayPal, or bank wire without widening your platform spread.',
  },
];

export default function SingaporePage() {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('rating');
  const [filter, setFilter] = useState<FilterKey>('all');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const masEntries = useMemo(() => SG_POOL.filter((e) => e.masConfirmed), []);
  const sgdCount = useMemo(() => SG_POOL.filter((e) => e.sgdSupported).length, []);

  const filtered = useMemo(() => {
    let list = [...SG_POOL];

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (e) =>
          e.broker.name.toLowerCase().includes(q) ||
          e.topRegs.some((r) => r.toLowerCase().includes(q)) ||
          (e.broker.bestFor ?? '').toLowerCase().includes(q) ||
          e.broker.platforms.some((p) => p.toLowerCase().includes(q)),
      );
    }

    if (filter === 'mas') list = list.filter((e) => e.masConfirmed);
    else if (filter === 'international') list = list.filter((e) => !e.masConfirmed);
    else if (filter === 'sgd') list = list.filter((e) => e.sgdSupported);

    if (sortBy === 'cost') {
      list.sort((a, b) => (a.allInUsd ?? 999) - (b.allInUsd ?? 999) || b.broker.rating - a.broker.rating);
    } else if (sortBy === 'minDeposit') {
      list.sort((a, b) => a.broker.minDeposit - b.broker.minDeposit || b.broker.rating - a.broker.rating);
    } else if (sortBy === 'mas') {
      list.sort((a, b) => Number(b.masConfirmed) - Number(a.masConfirmed) || b.broker.rating - a.broker.rating);
    } else {
      list.sort((a, b) => a.rank - b.rank);
    }

    return list;
  }, [search, sortBy, filter]);

  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Best Forex Brokers in Singapore (2026)',
    description: `Verified MAS-licensed and Tier-1 international forex brokers available to Singapore traders. Data checked ${checkedDate}.`,
    numberOfItems: Math.min(SG_POOL.length, 20),
    itemListElement: SG_POOL.slice(0, 20).map((entry, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      item: {
        '@type': 'FinancialService',
        name: entry.broker.name,
        url: absoluteUrl(brokerPath(entry.broker.slug) ?? '/brokers/'),
      },
    })),
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: SG_FAQS.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };

  return (
    <div className="atlas-root font-atlas min-h-screen">
      <div className="atl-backdrop" aria-hidden="true" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <div className="relative z-10 mx-auto max-w-[1160px] px-4 pb-24 pt-8 md:px-8">
        {/* Hero */}
        <header className="mb-8">
          <div className="mb-3 inline-flex flex-wrap items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-3.5 py-1 text-[13px] font-semibold text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            Singapore FX &amp; CFD Registry · Verified {checkedDate}
          </div>
          <h1 className="font-display text-[clamp(2.25rem,5vw,3.65rem)] font-semibold leading-[1.06] text-atl-ice">
            Best Forex Brokers in Singapore (2026)
          </h1>
          <p className="mt-4 max-w-3xl text-[16px] leading-relaxed text-[#B8C7DA]">
            Compare {SG_POOL.length} operating forex and CFD brokers holding confirmed Tier-1 licences — including{' '}
            <strong className="text-atl-ice">{masEntries.length} brokers with confirmed MAS (Monetary Authority of Singapore)</strong>{' '}
            authorisation — audited on real EUR/USD spreads, SGD funding rails, withdrawal reliability, and stackable per-lot FX cashback.
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="atl-panel p-4">
              <div className="text-[13px] font-medium text-[#9FB2C8]">Audited Tier-1 Pool</div>
              <div className="mt-1 font-display text-[26px] font-semibold text-atl-ice">{SG_POOL.length}</div>
              <div className="text-[13px] text-emerald-300">Zero flagged / scam firms</div>
            </div>
            <div className="atl-panel p-4">
              <div className="text-[13px] font-medium text-[#9FB2C8]">MAS CMS Confirmed</div>
              <div className="mt-1 font-display text-[26px] font-semibold text-emerald-300">{masEntries.length}</div>
              <div className="text-[13px] text-[#B8C7DA]">Onshore SG entities</div>
            </div>
            <div className="atl-panel p-4">
              <div className="text-[13px] font-medium text-[#9FB2C8]">SGD Base Accounts</div>
              <div className="mt-1 font-display text-[26px] font-semibold text-atl-arc">{sgdCount}</div>
              <div className="text-[13px] text-[#B8C7DA]">FAST / PayNow / SGD wire</div>
            </div>
            <div className="atl-panel p-4">
              <div className="text-[13px] font-medium text-[#9FB2C8]">SG Capital Gains Tax</div>
              <div className="mt-1 font-display text-[26px] font-semibold text-amber-300">0%</div>
              <div className="text-[13px] text-[#B8C7DA]">Retail personal trading</div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/rebates/"
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-2.5 text-[14px] font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25"
            >
              <Sparkles className="h-4 w-4 text-emerald-300" />
              Calculate Per-Lot FX Cashback
            </Link>
            <Link
              href="/blog/how-new-traders-verify-forex-broker-licences-fca-asic-mas-2026/"
              className="inline-flex items-center gap-2 rounded-xl border border-atl-line bg-white/[0.04] px-4 py-2.5 text-[14px] font-semibold text-atl-ice transition-colors hover:border-atl-arc/50"
            >
              60-Second MAS Licence Check Guide
              <ArrowRight className="h-4 w-4 text-atl-arc" />
            </Link>
          </div>
        </header>

        {/* Quick SG Regulatory Explainer */}
        <section className="atl-panel mb-8 grid gap-5 p-5 md:grid-cols-3 md:p-6">
          <div>
            <h2 className="text-[15px] font-semibold text-emerald-300">1. MAS CMS Protection</h2>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#B8C7DA]">
              Onshore MAS-licensed brokers segregate client monies in statutory Singapore trust accounts and support instant SGD PayNow/FAST deposits.
            </p>
          </div>
          <div>
            <h2 className="text-[15px] font-semibold text-atl-arc">2. Retail Leverage Rules</h2>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#B8C7DA]">
              MAS retail margin rules require 5% margin (20:1 leverage) on retail FX and Gold unless you qualify as an Accredited Investor (SGD 2M net assets or SGD 300k income).
            </p>
          </div>
          <div>
            <h2 className="text-[15px] font-semibold text-amber-300">3. Net Cost After Cashback</h2>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#B8C7DA]">
              Active scalpers trading XAU/USD or EUR/USD can cut round-turn ECN costs by 20%–40% by linking accounts to our{' '}
              <Link href="/rebates/" className="atl-link">
                FX Cashback Portal
              </Link>
              .
            </p>
          </div>
        </section>

        {/* Controls */}
        <section className="atl-panel mb-6 p-4 md:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8EA3BC]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search broker name, regulator (MAS, ASIC, FCA), platform (MT5, TradingView)..."
                aria-label="Search Singapore forex brokers"
                className="h-11 w-full rounded-xl border border-atl-line bg-[#0B1322] pl-10 pr-4 text-[14px] text-atl-ice placeholder:text-[#7E93AC] focus:border-atl-arc focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: `All Tier-1 (${SG_POOL.length})` },
                  { id: 'mas', label: `MAS Confirmed (${masEntries.length})` },
                  { id: 'sgd', label: `SGD Accounts (${sgdCount})` },
                  { id: 'international', label: 'International ECN' },
                ] as { id: FilterKey; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-xl px-3.5 py-2 text-[13px] font-semibold transition-colors ${
                    filter === tab.id
                      ? 'border border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                      : 'border border-atl-line bg-white/[0.03] text-[#B8C7DA] hover:border-atl-arc/40 hover:text-atl-ice'
                  }`}
                >
                  {tab.label}
                </button>
              ))}

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                aria-label="Sort brokers"
                className="h-10 rounded-xl border border-atl-line bg-[#0B1322] px-3 text-[13.5px] font-medium text-atl-ice focus:border-atl-arc focus:outline-none"
              >
                <option value="rating">Sort: Overall Rating</option>
                <option value="mas">Sort: MAS Licensed First</option>
                <option value="cost">Sort: Lowest EUR/USD Cost</option>
                <option value="minDeposit">Sort: Lowest Min Deposit</option>
              </select>
            </div>
          </div>
          <div className="mt-3 text-[13px] text-[#9FB2C8]">
            Showing <strong className="text-atl-ice">{filtered.length}</strong> of {SG_POOL.length} verified brokers · Ratings and licences synced with individual review dossiers ({checkedDate}).
          </div>
        </section>

        {/* Broker Cards */}
        <section className="space-y-4">
          {filtered.map(({ broker, rank, masConfirmed, topRegs, sgdSupported, allInUsd, costSummary }) => {
            const reviewHref = brokerPath(broker.slug) ?? '/brokers/';
            const tileBg = LOGO_TILE_BG[logoTileOf(broker.logo)];
            const logoSrc = smallLogo(broker.logo)?.webp ?? broker.logo;

            return (
              <article
                key={broker.slug}
                className="atl-panel p-5 transition-colors hover:border-atl-arc/45 md:p-6"
              >
                <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
                  {/* Rank + Crisp Logo */}
                  <div className="flex items-center gap-4 lg:w-[270px] lg:flex-shrink-0">
                    <div
                      className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl font-display text-[15px] font-bold ${
                        rank <= 3
                          ? 'border border-amber-400/50 bg-amber-500/20 text-amber-200'
                          : 'border border-atl-line bg-white/[0.04] text-[#B8C7DA]'
                      }`}
                    >
                      #{rank}
                    </div>

                    <Link
                      href={reviewHref}
                      className="relative flex h-14 w-28 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/15 p-2 shadow-sm"
                      style={{ background: tileBg }}
                    >
                      <Image
                        src={logoSrc}
                        alt={`${broker.name} logo`}
                        fill
                        sizes="112px"
                        className="object-contain p-1.5"
                        unoptimized
                      />
                    </Link>

                    <div className="min-w-0 lg:hidden">
                      <Link href={reviewHref} className="font-display text-[19px] font-semibold text-atl-ice hover:text-atl-arc">
                        {broker.name}
                      </Link>
                      <div className="mt-1 flex items-center gap-1.5 text-[13.5px] font-semibold text-amber-300">
                        <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                        {broker.rating.toFixed(1)} / 10
                      </div>
                    </div>
                  </div>

                  {/* Center Info */}
                  <div className="min-w-0 flex-1">
                    <div className="hidden items-center justify-between gap-3 lg:flex">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <Link href={reviewHref} className="font-display text-[20px] font-semibold text-atl-ice hover:text-atl-arc">
                          {broker.name}
                        </Link>
                        {masConfirmed ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-[13px] font-semibold text-emerald-200">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
                            MAS Licensed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/35 bg-sky-500/10 px-2.5 py-0.5 text-[13px] font-medium text-sky-200">
                            <Globe2 className="h-3.5 w-3.5 text-sky-300" />
                            Tier-1 International
                          </span>
                        )}
                        {sgdSupported && (
                          <span className="inline-flex items-center rounded-full border border-amber-400/35 bg-amber-500/10 px-2.5 py-0.5 text-[13px] font-medium text-amber-200">
                            SGD Base Option
                          </span>
                        )}
                      </div>

                      <div className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400/35 bg-amber-500/10 px-3 py-1 text-[14px] font-bold text-amber-200">
                        <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                        {broker.rating.toFixed(1)}
                        <span className="text-[13px] font-normal text-amber-200/80">/10</span>
                      </div>
                    </div>

                    {/* Mobile badges */}
                    <div className="mt-2 flex flex-wrap gap-2 lg:hidden">
                      {masConfirmed ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-[13px] font-semibold text-emerald-200">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          MAS Licensed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/35 bg-sky-500/10 px-2.5 py-0.5 text-[13px] font-medium text-sky-200">
                          Tier-1 International
                        </span>
                      )}
                      {sgdSupported && (
                        <span className="inline-flex items-center rounded-full border border-amber-400/35 bg-amber-500/10 px-2.5 py-0.5 text-[13px] font-medium text-amber-200">
                          SGD Base
                        </span>
                      )}
                    </div>

                    <p className="mt-2 line-clamp-2 text-[14px] leading-relaxed text-[#B8C7DA]">
                      {broker.bestFor || broker.description}
                    </p>

                    <div className="mt-3 grid grid-cols-2 gap-3 rounded-xl border border-white/[0.07] bg-[#09101D] p-3 sm:grid-cols-4">
                      <div>
                        <div className="text-[13px] text-[#8EA3BC]">EUR/USD Cost</div>
                        <div className="mt-0.5 text-[13.5px] font-semibold text-atl-ice">
                          {allInUsd !== null ? `$${allInUsd.toFixed(2)}/lot` : costSummary}
                        </div>
                      </div>
                      <div>
                        <div className="text-[13px] text-[#8EA3BC]">Min Deposit</div>
                        <div className="mt-0.5 text-[13.5px] font-semibold text-atl-ice">
                          {broker.minDeposit === 0 ? '$0 (No min)' : `$${broker.minDeposit.toLocaleString()}`}
                        </div>
                      </div>
                      <div>
                        <div className="text-[13px] text-[#8EA3BC]">Platforms</div>
                        <div className="mt-0.5 truncate text-[13.5px] font-medium text-[#D5E1EE]">
                          {broker.platforms.slice(0, 3).join(', ')}
                        </div>
                      </div>
                      <div>
                        <div className="text-[13px] text-[#8EA3BC]">Confirmed Tier-1</div>
                        <div className="mt-0.5 flex flex-wrap gap-1">
                          {topRegs.slice(0, 4).map((reg) => (
                            <span
                              key={reg}
                              className="rounded border border-emerald-400/25 bg-emerald-500/10 px-1.5 py-0.5 text-[13px] font-semibold text-emerald-200"
                            >
                              {reg}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div className="flex flex-col gap-2 sm:flex-row lg:w-[195px] lg:flex-shrink-0 lg:flex-col">
                    <Link
                      href={reviewHref}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-atl-arc/50 bg-atl-arc/15 px-3.5 py-2.5 text-[13.5px] font-semibold text-atl-ice transition-colors hover:bg-atl-arc/25"
                    >
                      Full Audit Review
                      <ArrowRight className="h-4 w-4 text-atl-arc" />
                    </Link>
                    {hasRebateProgram(broker.slug) && (
                      <Link
                        href={`/rebates/?broker=${encodeURIComponent(broker.slug)}`}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-2 text-[13px] font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25"
                      >
                        <Coins className="h-3.5 w-3.5 text-emerald-300" />
                        Claim FX Cashback
                      </Link>
                    )}
                    {broker.affiliateUrl && (
                      <a
                        href={broker.affiliateUrl}
                        target="_blank"
                        rel="noopener noreferrer sponsored"
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-[13px] font-medium text-[#C8D6E6] transition-colors hover:border-white/25 hover:text-white"
                      >
                        Official Site
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        {/* MAS Summary Matrix */}
        <section className="atl-panel mt-12 p-6 md:p-7">
          <h2 className="font-display text-[22px] font-semibold text-atl-ice">
            Confirmed MAS-Licensed Brokers in Our Registry ({masEntries.length})
          </h2>
          <p className="mt-2 text-[14px] text-[#B8C7DA]">
            Each firm below holds a confirmed Capital Markets Services (CMS) licence from the Monetary Authority of Singapore in our{' '}
            {checkedDate} register check. Always confirm your onboarding entity shows the Singapore corporate name before funding.
          </p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {masEntries.map(({ broker, rank }) => {
              const logoSrc = smallLogo(broker.logo)?.webp ?? broker.logo;
              return (
                <Link
                  key={broker.slug}
                  href={brokerPath(broker.slug) ?? '/brokers/'}
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0B1322] p-3.5 transition-colors hover:border-emerald-400/45"
                >
                  <div
                    className="relative h-10 w-20 flex-shrink-0 overflow-hidden rounded-lg border border-white/10 p-1"
                    style={{ background: LOGO_TILE_BG[logoTileOf(broker.logo)] }}
                  >
                    <Image src={logoSrc} alt={broker.name} fill sizes="80px" className="object-contain p-1" unoptimized />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[14.5px] font-semibold text-atl-ice">{broker.name}</div>
                    <div className="text-[13px] text-[#9FB2C8]">
                      SG Rank #{rank} · {broker.rating.toFixed(1)}/10
                    </div>
                  </div>
                  <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2 py-0.5 text-[13px] font-semibold text-emerald-200">
                    MAS
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* FAQ */}
        <section className="mt-12">
          <h2 className="mb-4 flex items-center gap-2 font-display text-[22px] font-semibold text-atl-ice">
            <HelpCircle className="h-5 w-5 text-atl-arc" />
            Singapore Forex Trading FAQ
          </h2>
          <div className="space-y-3">
            {SG_FAQS.map((faq, idx) => {
              const open = openFaq === idx;
              return (
                <div key={faq.question} className="atl-panel overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-semibold text-atl-ice hover:bg-white/[0.02]"
                  >
                    <span>{faq.question}</span>
                    {open ? (
                      <ChevronUp className="h-4 w-4 flex-shrink-0 text-atl-arc" />
                    ) : (
                      <ChevronDown className="h-4 w-4 flex-shrink-0 text-[#9FB2C8]" />
                    )}
                  </button>
                  {open && (
                    <div className="border-t border-white/10 px-5 py-4 text-[14px] leading-relaxed text-[#B8C7DA]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Risk Disclaimer */}
        <div className="mt-10 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-5 text-[13.5px] leading-relaxed text-amber-100">
          <div className="mb-1 flex items-center gap-2 font-semibold text-amber-200">
            <AlertTriangle className="h-4 w-4 text-amber-300" />
            Singapore Margin &amp; Leverage Risk Disclosure
          </div>
          Leveraged forex and CFD trading carries a high risk of rapid loss and is not suitable for every investor. Under Monetary Authority of Singapore (MAS) rules, retail leverage is restricted to protect retail investors. Always verify the exact legal entity, MAS CMS licence number, and dispute resolution scheme before depositing funds.
        </div>
      </div>
    </div>
  );
}
