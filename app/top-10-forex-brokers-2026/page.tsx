import { fitMetadata } from '@/lib/seo';
import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import {
  Star,
  ShieldCheck,
  ArrowRight,
  Award,
  CheckCircle2,
  HelpCircle,
  ChevronDown,
  ExternalLink,
  Coins,
} from 'lucide-react';
import RankedBrokerTable from '@/components/ranked/ranked-broker-table';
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
import siteStats from '@/lib/site-stats.json';

const TOP_10 = eligibleBrokers.slice(0, 10);
const COUNTS = exclusionCounts();

const FAQS = [
  {
    question: 'How do you qualify and rank the Top 10 forex brokers?',
    answer: `Every broker in our Top 10 must be actively operating, hold at least one confirmed Tier-1 regulatory licence (FCA, ASIC, MAS, NFA/CFTC, FINMA, BaFin, JFSA, CySEC, CIRO, FMA, CBI, or DFSA), and carry zero avoid or high-risk verdicts in our safety report. Qualifying brokers are ordered by their overall score out of 10. Data last verified ${checkedDate}.`,
  },
  {
    question: 'What should a cautious new trader verify before opening an account?',
    answer:
      'First, confirm the exact legal entity onboarding your country of residence matches the Tier-1 regulated company in our licence table. Second, check the all-in EUR/USD or Gold XAU/USD round-turn cost (spread + commission minus FX cashback). Third, test withdrawal speed with a small initial deposit.',
  },
  {
    question: 'Can I earn per-lot FX cashback rebates on these Top 10 brokers?',
    answer:
      'Yes. Click "Claim Rebate" on any eligible broker below or open our FX Cashback Portal (/rebates/) to link an MT4, MT5, cTrader, or TradingView account and earn automatic rebates paid via USDT, Wise, PayPal, or bank wire.',
  },
  {
    question: 'Do affiliate partnerships affect rankings or ratings?',
    answer:
      'Never. Commercial relationships have zero effect on our regulator verification, safety caps, or ranking order. Unlicensed or regulator-warned brokers are excluded automatically.',
  },
];

export const metadata: Metadata = fitMetadata(
  {
    title: 'Top 10 Forex Brokers 2026: Verified Licences, Spreads & Cashback',
    description: `The 10 highest-rated Tier-1 regulated forex brokers in our ${siteStats.checkedLabel} audit. Compare confirmed licences, all-in EUR/USD costs, and FX cashback.`,
    alternates: { canonical: '/top-10-forex-brokers-2026/' },
    openGraph: {
      title: 'Top 10 Forex Brokers 2026 — Verified Licences & Spreads',
      description: `Compare the 10 highest-rated Tier-1 forex brokers verified ${siteStats.checkedLabel}, with spreads, commissions, and per-lot cashback.`,
      url: absoluteUrl('/top-10-forex-brokers-2026/'),
      type: 'article',
    },
  },
  '/top-10-forex-brokers-2026/',
);

export default function Top10ForexBrokers2026() {
  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Top 10 Forex Brokers 2026',
    description: `Top 10 Tier-1 regulated forex brokers ranked by overall rating out of 10. Data verified ${checkedDate}.`,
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
        {/* Hero */}
        <header className="mb-8 max-w-4xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-500/10 px-3.5 py-1 text-[13px] font-semibold text-amber-300">
            <Award className="h-4 w-4" />
            2026 Annual Audit Edition · Data Checked {checkedDate}
          </div>
          <h1 className="font-display text-[clamp(2.3rem,5.2vw,3.65rem)] font-semibold leading-[1.05] text-atl-ice">
            Top 10 Forex Brokers 2026
          </h1>
          <p className="mt-4 text-[16px] leading-relaxed text-[#B8C7DA]">
            From <strong className="text-atl-ice">{COUNTS.operating}</strong> active forex brokers tracked in our registry, only{' '}
            <strong className="text-emerald-300">{COUNTS.eligible}</strong> hold a confirmed Tier-1 regulator licence with zero severe safety flags. Below are the 10 highest-rated brokers in that verified pool, complete with all-in EUR/USD costs and stackable per-lot FX cashback.
          </p>
        </header>

        {/* Summary Comparison Table */}
        <section className="atl-panel mb-10 p-5 md:p-7">
          <h2 className="mb-4 font-display text-[22px] font-semibold text-atl-ice">
            Quick Comparison Matrix (Top 10 Verified)
          </h2>
          <RankedBrokerTable brokers={TOP_10} caption="Top 10 Tier-1 regulated forex brokers in 2026" />
          <p className="mt-4 text-[13.5px] text-[#9FB2C8]">
            See our full{' '}
            <Link href="/methodology/" className="atl-link">
              verification &amp; rating rules
            </Link>{' '}
            and{' '}
            <Link href="/rankings/" className="atl-link">
              Top 20 Rankings
            </Link>
            .
          </p>
        </section>

        {/* Detailed Broker Cards */}
        <section className="mb-14 space-y-5">
          <h2 className="font-display text-[26px] font-semibold text-atl-ice">In-Depth Top 10 Breakdown</h2>
          {TOP_10.map((broker, index) => {
            const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : null;
            const reviewHref = brokerPath(broker.slug) ?? '/brokers/';
            const logoSrc = smallLogo(broker.logo)?.webp ?? broker.logo;
            const topRegs = confirmedTopTier(broker);
            const cost = eurUsdCost(broker);

            return (
              <article
                key={broker.id}
                id={`rank-${index + 1}`}
                className="atl-panel overflow-hidden p-5 transition-colors hover:border-atl-arc/45 md:p-6"
              >
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
                  {/* Left Logo + Rank */}
                  <div className="flex items-center gap-4 lg:w-[250px] lg:flex-shrink-0 lg:flex-col lg:items-start">
                    <div className="flex items-center gap-3">
                      <span className="font-display text-2xl font-bold text-amber-300">
                        {medal ?? `#${index + 1}`}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg border border-amber-400/35 bg-amber-500/10 px-2.5 py-0.5 text-[14px] font-bold text-amber-200">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {broker.rating.toFixed(1)}/10
                      </span>
                    </div>
                    <Link
                      href={reviewHref}
                      className="relative h-14 w-32 overflow-hidden rounded-xl border border-white/15 p-2"
                      style={{ background: LOGO_TILE_BG[logoTileOf(broker.logo)] }}
                    >
                      <Image
                        src={logoSrc}
                        alt={`${broker.name} logo`}
                        fill
                        sizes="128px"
                        className="object-contain p-1.5"
                        unoptimized
                      />
                    </Link>
                  </div>

                  {/* Center Details */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <Link
                          href={reviewHref}
                          className="font-display text-[22px] font-semibold text-atl-ice hover:text-atl-arc"
                        >
                          {broker.name}
                        </Link>
                        <p className="mt-1 text-[14.5px] text-atl-arc">{broker.bestFor}</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Link
                          href={reviewHref}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-atl-arc/50 bg-atl-arc/15 px-3.5 py-2 text-[13.5px] font-semibold text-atl-ice hover:bg-atl-arc/25"
                        >
                          Full Audit Review
                          <ArrowRight className="h-4 w-4 text-atl-arc" />
                        </Link>
                        <Link
                          href={`/rebates/?broker=${encodeURIComponent(broker.slug)}`}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-2 text-[13.5px] font-semibold text-emerald-200 hover:bg-emerald-500/25"
                        >
                          <Coins className="h-4 w-4 text-emerald-300" />
                          Claim Rebate
                        </Link>
                        {broker.affiliateUrl && (
                          <a
                            href={broker.affiliateUrl}
                            target="_blank"
                            rel="noopener noreferrer sponsored"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-[13px] font-medium text-[#C8D6E6] hover:text-white"
                          >
                            Visit <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </div>

                    <p className="mt-3 text-[14px] leading-relaxed text-[#B8C7DA]">{broker.description}</p>

                    <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-white/[0.07] bg-[#09101D] p-3.5 sm:grid-cols-4">
                      <div>
                        <div className="text-[13px] text-[#8EA3BC]">EUR/USD All-In</div>
                        <div className="mt-0.5 text-[14px] font-semibold text-atl-ice">
                          {cost.allIn !== null ? `$${cost.allIn.toFixed(2)}/lot` : describeCost(broker)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[13px] text-[#8EA3BC]">Min Deposit</div>
                        <div className="mt-0.5 text-[14px] font-semibold text-atl-ice">
                          {broker.minDeposit === 0 ? '$0' : `$${broker.minDeposit.toLocaleString()}`}
                        </div>
                      </div>
                      <div>
                        <div className="text-[13px] text-[#8EA3BC]">Instruments</div>
                        <div className="mt-0.5 text-[14px] font-semibold text-atl-ice">
                          {broker.tradingInstruments.toLocaleString()}+
                        </div>
                      </div>
                      <div>
                        <div className="text-[13px] text-[#8EA3BC]">Confirmed Tier-1</div>
                        <div className="mt-0.5 flex flex-wrap gap-1">
                          {topRegs.slice(0, 4).map((r) => (
                            <span
                              key={r}
                              className="rounded border border-emerald-400/25 bg-emerald-500/10 px-1.5 py-0.5 text-[13px] font-semibold text-emerald-200"
                            >
                              {r}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {broker.features?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {broker.features.slice(0, 4).map((feat) => (
                          <span
                            key={feat}
                            className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 text-[13px] text-[#D5E1EE]"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                            {feat}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        {/* FAQ */}
        <section className="mb-12">
          <h2 className="mb-4 flex items-center gap-2 font-display text-[24px] font-semibold text-atl-ice">
            <HelpCircle className="h-5 w-5 text-atl-arc" />
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {FAQS.map((faq, idx) => (
              <details key={faq.question} className="group atl-panel overflow-hidden" open={idx === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[15px] font-semibold text-atl-ice hover:bg-white/[0.02]">
                  <span>{faq.question}</span>
                  <ChevronDown className="h-4 w-4 flex-shrink-0 text-atl-arc transition-transform group-open:rotate-180" />
                </summary>
                <div className="border-t border-white/10 px-5 py-4 text-[14px] leading-relaxed text-[#B8C7DA]">
                  {faq.answer}
                </div>
              </details>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="atl-panel p-7 text-center">
          <ShieldCheck className="mx-auto mb-3 h-7 w-7 text-emerald-400" />
          <h3 className="font-display text-[22px] font-semibold text-atl-ice">
            Verify Your Entity &amp; Cut Spread Costs
          </h3>
          <p className="mx-auto mt-2 max-w-xl text-[14.5px] text-[#B8C7DA]">
            Check any broker domain against regulator warning lists or link your live trading account to earn per-lot FX cashback.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link
              href="/check/"
              className="inline-flex items-center gap-2 rounded-xl border border-atl-arc/50 bg-atl-arc/20 px-5 py-2.5 text-[14px] font-semibold text-atl-ice hover:bg-atl-arc/30"
            >
              Scam &amp; Licence Checker
            </Link>
            <Link
              href="/rebates/"
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-5 py-2.5 text-[14px] font-semibold text-emerald-200 hover:bg-emerald-500/25"
            >
              <Coins className="h-4 w-4 text-emerald-300" />
              Open FX Cashback Portal
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
