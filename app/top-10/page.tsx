'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Star,
  ArrowRight,
  Award,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  ShieldCheck,
  Coins,
  ExternalLink,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import {
  eligibleBrokers,
  confirmedTopTier,
  eurUsdCost,
  describeCost,
  checkedDate,
  exclusionCounts,
} from '@/lib/eligible-brokers';
import { smallLogo } from '@/lib/logo-small';
import { logoTileOf, LOGO_TILE_BG } from '@/lib/logo-tile';
import { brokerPath } from '@/lib/routes';
import { absoluteUrl } from '@/lib/site.mjs';
import { hasRebateProgram } from '@/lib/eligible-brokers';

const MEDALS = ['🥇', '🥈', '🥉'];
const TOP_10 = eligibleBrokers.slice(0, 10);
const COUNTS = exclusionCounts();

const FAQS = [
  {
    question: 'How do you select the Top 10 forex brokers?',
    answer: `Every broker on this Top 10 list must be actively operating, hold at least one confirmed Tier-1 regulatory licence (such as FCA, ASIC, MAS, NFA/CFTC, FINMA, BaFin, JFSA, or CySEC), and carry zero avoid or high-risk warnings in our safety audit. Qualifying brokers are ordered by their overall score out of 10. Data last verified ${checkedDate}.`,
  },
  {
    question: 'What should a new trader check first before depositing?',
    answer:
      'Verify the exact legal entity opening your account first — multi-entity brokers may onboard non-UK/EU/AU residents offshore unless you check the footer registration number. Next, calculate your all-in round-turn trading cost (spread + commission minus FX cashback rebates) and test a small withdrawal via Wise, bank wire, or USDT before scaling size.',
  },
  {
    question: 'Are higher-ranked brokers always cheaper to trade?',
    answer:
      'Not necessarily. Multi-asset banks and listed brokers like IG, Interactive Brokers, and Saxo Bank score highest for Tier-1 balance-sheet safety and market breadth, whereas dedicated raw-spread ECN brokers like Pepperstone often deliver lower round-turn EUR/USD and XAU/USD scalping costs — especially after per-lot cashback.',
  },
  {
    question: 'Can I claim FX cashback rebates on these Top 10 brokers?',
    answer:
      'Yes. Click "Claim Rebate" next to any eligible broker or visit our FX Cashback Portal (/rebates/) to link a new or existing MT4, MT5, cTrader, or TradingView account and earn automatic per-lot rebates with zero spread markup.',
  },
  {
    question: 'Do affiliate links influence your Top 10 order?',
    answer:
      'No. Commercial partnerships never alter our ratings, regulator checks, or ranking order. Unlicensed or flagged firms are excluded automatically regardless of commercial terms.',
  },
];

export default function Top10Page() {
  const [expandedId, setExpandedId] = useState<number | null>(TOP_10[0]?.id ?? null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Top 10 Forex Brokers 2026',
    description: `The ten highest-rated Tier-1 regulated forex brokers in our ${checkedDate} audit, with verified licences, spreads, and FX cashback.`,
    numberOfItems: TOP_10.length,
    itemListElement: TOP_10.map((broker, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'FinancialService',
        name: broker.name,
        description: broker.description.slice(0, 200),
        url: absoluteUrl(brokerPath(broker.slug) ?? '/brokers/'),
      },
    })),
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  };

  return (
    <div className="atlas-root font-atlas min-h-screen">
      <div className="atl-backdrop" aria-hidden="true" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <div className="relative z-10 mx-auto max-w-[1120px] px-4 pb-24 pt-8 md:px-8">
        {/* Header */}
        <header className="mb-8 max-w-4xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-500/10 px-3.5 py-1 text-[13px] font-semibold text-amber-300">
            <Award className="h-4 w-4" />
            Tier-1 Verified Top 10 · Data Checked {checkedDate}
          </div>
          <h1 className="font-display text-[clamp(2.3rem,5.2vw,3.65rem)] font-semibold leading-[1.05] text-atl-ice">
            Top 10 Forex Brokers of 2026
          </h1>
          <p className="mt-4 text-[16px] leading-relaxed text-[#B8C7DA]">
            The ten highest-rated forex brokers out of <strong className="text-atl-ice">{COUNTS.eligible}</strong> operating firms that hold a confirmed Tier-1 regulator licence and zero severe safety warnings. Compare full top-20 scores on our{' '}
            <Link href="/rankings/" className="atl-link">
              Rankings Matrix
            </Link>{' '}
            or unlock per-lot rebates in the{' '}
            <Link href="/rebates/" className="atl-link">
              FX Cashback Portal
            </Link>
            .
          </p>
        </header>

        {/* Qualification Gate Callout */}
        <section className="atl-panel mb-8 flex flex-col justify-between gap-4 p-5 md:flex-row md:items-center md:p-6">
          <div className="flex items-start gap-3.5">
            <ShieldCheck className="mt-0.5 h-6 w-6 flex-shrink-0 text-emerald-400" />
            <div>
              <h2 className="text-[16px] font-semibold text-atl-ice">Strict New-Trader Trust Gate Applied</h2>
              <p className="mt-1 text-[14px] leading-relaxed text-[#B8C7DA]">
                From {COUNTS.operating} active brokers tracked, we excluded {COUNTS.flagged} flagged/high-risk firms and {COUNTS.noLicence} offshore-only brokers lacking a confirmed Tier-1 licence before ranking this Top 10.
              </p>
            </div>
          </div>
          <Link
            href="/methodology/"
            className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-xl border border-atl-line bg-white/[0.04] px-4 py-2.5 text-[13.5px] font-semibold text-atl-ice transition-colors hover:border-atl-arc/50"
          >
            Scoring Methodology
            <ArrowRight className="h-4 w-4 text-atl-arc" />
          </Link>
        </section>

        {/* Top 10 Cards */}
        <div className="space-y-4">
          {TOP_10.map((broker, index) => {
            const isMedal = index < 3;
            const isExpanded = expandedId === broker.id;
            const reviewHref = brokerPath(broker.slug) ?? '/brokers/';
            const topRegs = confirmedTopTier(broker);
            const cost = eurUsdCost(broker);
            const costText = cost.allIn !== null ? `$${cost.allIn.toFixed(2)} / lot` : describeCost(broker);
            const logoSrc = smallLogo(broker.logo)?.webp ?? broker.logo;

            return (
              <article
                key={broker.id}
                className={`atl-panel overflow-hidden transition-colors ${
                  isMedal ? 'border-amber-400/35' : 'hover:border-atl-arc/40'
                }`}
              >
                <div className="flex flex-col md:flex-row">
                  {/* Left Rank Ribbon */}
                  <div
                    className={`flex items-center justify-between px-5 py-3 md:w-20 md:flex-shrink-0 md:flex-col md:justify-center md:px-0 md:py-5 ${
                      isMedal ? 'bg-amber-500/10' : 'bg-white/[0.03]'
                    }`}
                  >
                    {isMedal ? (
                      <span className="text-3xl" aria-label={`Rank ${index + 1}`}>
                        {MEDALS[index]}
                      </span>
                    ) : (
                      <span className="font-display text-2xl font-bold text-[#9FB2C8]">#{index + 1}</span>
                    )}
                    <span className="text-[13px] font-semibold text-amber-300 md:mt-1">
                      {broker.rating.toFixed(1)}/10
                    </span>
                  </div>

                  {/* Main Body */}
                  <div className="flex-1 p-5 md:p-6">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      {/* Logo + Title */}
                      <div className="flex min-w-0 items-center gap-4">
                        <Link
                          href={reviewHref}
                          className="relative h-14 w-28 flex-shrink-0 overflow-hidden rounded-xl border border-white/15 p-2"
                          style={{ background: LOGO_TILE_BG[logoTileOf(broker.logo)] }}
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
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              href={reviewHref}
                              className="font-display text-[21px] font-semibold text-atl-ice hover:text-atl-arc"
                            >
                              {broker.name}
                            </Link>
                            <span className="inline-flex items-center gap-1 rounded-lg border border-amber-400/35 bg-amber-500/10 px-2.5 py-0.5 text-[13.5px] font-bold text-amber-200">
                              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                              {broker.rating.toFixed(1)}
                            </span>
                          </div>
                          <p className="mt-1 line-clamp-2 text-[14px] text-[#B8C7DA]">{broker.bestFor}</p>
                        </div>
                      </div>

                      {/* CTAs */}
                      <div className="flex flex-wrap items-center gap-2 lg:flex-shrink-0">
                        <Link
                          href={reviewHref}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-atl-arc/50 bg-atl-arc/15 px-3.5 py-2 text-[13.5px] font-semibold text-atl-ice transition-colors hover:bg-atl-arc/25"
                        >
                          Full Review
                          <ArrowRight className="h-3.5 w-3.5 text-atl-arc" />
                        </Link>
                        {hasRebateProgram(broker.slug) && (
                          <Link
                            href={`/rebates/?broker=${encodeURIComponent(broker.slug)}`}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-2 text-[13.5px] font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25"
                          >
                            <Coins className="h-3.5 w-3.5 text-emerald-300" />
                            Claim Rebate
                          </Link>
                        )}
                        {broker.affiliateUrl && (
                          <a
                            href={broker.affiliateUrl}
                            target="_blank"
                            rel="noopener noreferrer sponsored"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-[13px] font-medium text-[#C8D6E6] transition-colors hover:border-white/25 hover:text-white"
                          >
                            Visit
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </div>

                    {/* Key Metrics Grid */}
                    <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-white/[0.07] bg-[#09101D] p-3.5 sm:grid-cols-4">
                      <div>
                        <div className="text-[13px] text-[#8EA3BC]">EUR/USD All-In</div>
                        <div className="mt-0.5 text-[14px] font-semibold text-atl-ice">{costText}</div>
                      </div>
                      <div>
                        <div className="text-[13px] text-[#8EA3BC]">Min Deposit</div>
                        <div className="mt-0.5 text-[14px] font-semibold text-atl-ice">
                          {broker.minDeposit === 0 ? '$0 (None)' : `$${broker.minDeposit.toLocaleString()}`}
                        </div>
                      </div>
                      <div>
                        <div className="text-[13px] text-[#8EA3BC]">Instruments</div>
                        <div className="mt-0.5 text-[14px] font-semibold text-atl-ice">
                          {broker.tradingInstruments.toLocaleString()}+
                        </div>
                      </div>
                      <div>
                        <div className="text-[13px] text-[#8EA3BC]">Platforms</div>
                        <div className="mt-0.5 truncate text-[13.5px] font-medium text-[#D5E1EE]">
                          {broker.platforms.slice(0, 3).join(', ')}
                        </div>
                      </div>
                    </div>

                    {/* Confirmed Tier-1 Licences + Expand Toggle */}
                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[13px] font-medium text-[#8EA3BC]">Confirmed Tier-1:</span>
                        {topRegs.map((reg) => (
                          <span
                            key={reg}
                            className="rounded-md border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 text-[13px] font-semibold text-emerald-200"
                          >
                            {reg}
                          </span>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : broker.id)}
                        className="inline-flex items-center gap-1 text-[13.5px] font-semibold text-atl-arc hover:underline"
                      >
                        {isExpanded ? 'Hide pros & cons' : 'View pros & cons'}
                        {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="mt-4 grid gap-4 border-t border-white/10 pt-4 md:grid-cols-2">
                        <div>
                          <h3 className="mb-2 text-[14px] font-semibold text-emerald-300">Audited Strengths</h3>
                          <ul className="space-y-1.5">
                            {broker.pros.slice(0, 4).map((p) => (
                              <li key={p} className="flex items-start gap-2 text-[13.5px] text-[#C8D6E6]">
                                <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-400" />
                                <span>{p}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h3 className="mb-2 text-[14px] font-semibold text-rose-300">Trade-Offs to Watch</h3>
                          <ul className="space-y-1.5">
                            {broker.cons.slice(0, 4).map((c) => (
                              <li key={c} className="flex items-start gap-2 text-[13.5px] text-[#C8D6E6]">
                                <XCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-rose-400" />
                                <span>{c}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* FAQ */}
        <section className="mt-12">
          <div className="mb-4 flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-atl-arc" />
            <h2 className="font-display text-[22px] font-semibold text-atl-ice">Questions Traders Ask</h2>
          </div>
          <div className="space-y-3">
            {FAQS.map((faq, i) => (
              <div key={faq.question} className="atl-panel overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-semibold text-atl-ice hover:bg-white/[0.02]"
                >
                  <span>{faq.question}</span>
                  {openFaq === i ? (
                    <ChevronUp className="h-4 w-4 flex-shrink-0 text-atl-arc" />
                  ) : (
                    <ChevronDown className="h-4 w-4 flex-shrink-0 text-[#9FB2C8]" />
                  )}
                </button>
                {openFaq === i && (
                  <div className="border-t border-white/10 px-5 py-4 text-[14px] leading-relaxed text-[#B8C7DA]">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Bottom Conversion Banner */}
        <section className="atl-panel mt-12 flex flex-col items-center justify-between gap-5 p-6 text-center md:flex-row md:p-8 md:text-left">
          <div>
            <h3 className="font-display text-[22px] font-semibold text-atl-ice">
              Compare Net Spread Costs Side by Side
            </h3>
            <p className="mt-1.5 max-w-xl text-[14.5px] text-[#B8C7DA]">
              Benchmark up to 4 Tier-1 brokers on EUR/USD &amp; Gold XAU/USD spreads, regulator entities, and monthly FX cashback payouts.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/compare/"
              className="inline-flex items-center gap-2 rounded-xl border border-atl-arc/50 bg-atl-arc/20 px-5 py-3 text-[14px] font-semibold text-atl-ice transition-colors hover:bg-atl-arc/30"
            >
              <TrendingUp className="h-4 w-4 text-atl-arc" />
              Compare Brokers Now
            </Link>
            <Link
              href="/rebates/"
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-5 py-3 text-[14px] font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25"
            >
              <Coins className="h-4 w-4 text-emerald-300" />
              Open Cashback Portal
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
