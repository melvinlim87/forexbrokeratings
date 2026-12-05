import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import {
  ShieldCheck,
  Award,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  Star,
  Coins,
  HelpCircle,
} from 'lucide-react';
import { buildMetadata } from '@/lib/seo';
import { activeBrokers } from '@/lib/brokers';
import {
  confirmedTopTier,
  hasSevereVerdict,
  eurUsdCost,
  describeCost,
  checkedDate,
} from '@/lib/eligible-brokers';
import { countries, getCountryBySlug, getAllCountrySlugs } from '@/lib/countries';
import { smallLogo } from '@/lib/logo-small';
import { logoTileOf, LOGO_TILE_BG } from '@/lib/logo-tile';
import { absoluteUrl } from '@/lib/site.mjs';
import { brokerPath } from '@/lib/routes';
import { hasRebateProgram } from '@/lib/eligible-brokers';

interface PageProps {
  params: { slug: string };
}

export function generateStaticParams() {
  return getAllCountrySlugs().map((slug) => ({ slug }));
}

export function generateMetadata({ params }: PageProps): Metadata {
  const country = getCountryBySlug(params.slug);
  if (!country) return {};

  return buildMetadata({
    path: `/country/${country.slug}/`,
    title: country.metaTitle,
    description: country.metaDescription,
    keywords: `best forex brokers ${country.name}, ${country.regulator} regulated brokers, forex trading ${country.name} 2026`,
  });
}

export default function CountryPage({ params }: PageProps) {
  const country = getCountryBySlug(params.slug);
  if (!country) notFound();

  const countryBrokers = activeBrokers
    .filter((b) => !hasSevereVerdict(b) && country.brokerFilter(b))
    .sort((a, b) => {
      const aTier = confirmedTopTier(a).length > 0 ? 1 : 0;
      const bTier = confirmedTopTier(b).length > 0 ? 1 : 0;
      return bTier - aTier || b.rating - a.rating || a.name.localeCompare(b.name);
    });

  const topBrokers = countryBrokers.slice(0, 10);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `Best Forex Brokers in ${country.name}`,
    description: country.metaDescription,
    url: absoluteUrl(`/country/${country.slug}/`),
    dateModified: '2026-12-04',
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: topBrokers.map((b, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': 'FinancialService',
          name: b.name,
          url: absoluteUrl(brokerPath(b.slug) ?? '/brokers/'),
        },
      })),
    },
  };

  const faqs = [
    {
      q: `What is the highest-rated forex broker in ${country.name}?`,
      a:
        topBrokers.length > 0
          ? `In our ${checkedDate} audit, ${topBrokers[0].name} ranks #1 among active brokers serving ${country.name} with a ${topBrokers[0].rating.toFixed(1)}/10 score (${topBrokers[0].bestFor}).`
          : `Compare active Tier-1 regulated brokers in our main directory and verify local entity eligibility before depositing.`,
    },
    {
      q: `Is retail forex trading legal in ${country.name}?`,
      a: `Yes. Retail forex and CFD trading in ${country.name} is overseen by the ${country.regulatorFull} (${country.regulator}). Always verify the broker's licence number directly on the official ${country.regulator} register before funding an account.`,
    },
    {
      q: `How do I verify a broker's ${country.regulator} licence and claim FX cashback?`,
      a: `Match the legal company name in the broker's client agreement against our confirmed licence table on each review page, then link your trading account in our FX Cashback Portal (/rebates/) to earn automatic per-lot rebates.`,
    },
  ];

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  return (
    <div className="atlas-root font-atlas min-h-screen">
      <div className="atl-backdrop" aria-hidden="true" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <div className="relative z-10 mx-auto max-w-[1140px] px-4 pb-24 pt-8 md:px-8">
        {/* Hero */}
        <header className="mb-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-3.5 py-1 text-[13px] font-semibold text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            {country.regulator} Jurisdiction Guide · Verified {checkedDate}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <span className="text-5xl" aria-hidden="true">
              {country.flag}
            </span>
            <div>
              <h1 className="font-display text-[clamp(2.2rem,5vw,3.5rem)] font-semibold leading-[1.06] text-atl-ice">
                Best Forex Brokers in {country.name} (2026)
              </h1>
              <p className="mt-2 text-[16px] text-[#B8C7DA]">
                {topBrokers.length} active {country.regulator}-aligned brokers audited on confirmed licences, spreads &amp; FX cashback
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            <div className="atl-panel p-4">
              <div className="text-[13px] text-[#9FB2C8]">Primary Regulator</div>
              <div className="mt-1 font-display text-[22px] font-semibold text-emerald-300">{country.regulator}</div>
              <div className="truncate text-[13px] text-[#B8C7DA]">{country.regulatorFull}</div>
            </div>
            <div className="atl-panel p-4">
              <div className="text-[13px] text-[#9FB2C8]">Qualified Brokers</div>
              <div className="mt-1 font-display text-[22px] font-semibold text-atl-ice">{countryBrokers.length}</div>
              <div className="text-[13px] text-[#B8C7DA]">Zero flagged / scam firms</div>
            </div>
            <div className="atl-panel p-4">
              <div className="text-[13px] text-[#9FB2C8]">FX Cashback Ready</div>
              <div className="mt-1 font-display text-[22px] font-semibold text-atl-arc">Yes</div>
              <div className="text-[13px] text-[#B8C7DA]">Per-lot rebates via /rebates/</div>
            </div>
            <div className="atl-panel p-4">
              <div className="text-[13px] text-[#9FB2C8]">Registry Checked</div>
              <div className="mt-1 font-display text-[22px] font-semibold text-amber-300">{checkedDate}</div>
              <div className="text-[13px] text-[#B8C7DA]">Register &amp; warning audit</div>
            </div>
          </div>
        </header>

        {/* Intro + Key Facts */}
        <section className="atl-panel mb-10 grid gap-6 p-6 md:grid-cols-12 md:p-7">
          <div className="md:col-span-5">
            <h2 className="font-display text-[21px] font-semibold text-atl-ice">
              {country.name} Market &amp; Regulatory Overview
            </h2>
            <p className="mt-3 text-[14.5px] leading-relaxed text-[#B8C7DA]">{country.description}</p>
            <div className="mt-4">
              <Link
                href="/rebates/"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-2.5 text-[13.5px] font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25"
              >
                <Coins className="h-4 w-4 text-emerald-300" />
                Calculate {country.name} FX Cashback
              </Link>
            </div>
          </div>
          <div className="md:col-span-7">
            <h3 className="flex items-center gap-2 text-[15px] font-semibold text-emerald-300">
              <Award className="h-4 w-4" />
              Key Rules for Traders in {country.name}
            </h3>
            <ul className="mt-3 space-y-2.5">
              {country.keyPoints.map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-[14px] text-[#D5E1EE]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-400" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Top Ranked Brokers */}
        <section className="mb-12">
          <h2 className="font-display text-[26px] font-semibold text-atl-ice">
            Top {country.regulator}-Regulated &amp; Tier-1 Brokers for {country.name}
          </h2>
          <p className="mt-1.5 mb-6 text-[14px] text-[#9FB2C8]">
            Ordered by confirmed Tier-1 regulatory standing and overall rating out of 10 ({checkedDate}).
          </p>

          {topBrokers.length > 0 ? (
            <div className="space-y-4">
              {topBrokers.map((broker, index) => {
                const reviewHref = brokerPath(broker.slug) ?? '/brokers/';
                const logoSrc = smallLogo(broker.logo)?.webp ?? broker.logo;
                const topRegs = confirmedTopTier(broker);
                const regs = topRegs.length > 0 ? topRegs : broker.regulations.slice(0, 4);
                const cost = eurUsdCost(broker);

                return (
                  <article
                    key={broker.id}
                    className="atl-panel p-5 transition-colors hover:border-atl-arc/45 md:p-6"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-atl-line bg-white/[0.04] font-display text-[15px] font-bold text-atl-ice">
                          #{index + 1}
                        </div>
                        <Link
                          href={reviewHref}
                          className="relative flex h-14 w-28 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/15 p-2"
                          style={{ background: logoSrc ? LOGO_TILE_BG[logoTileOf(broker.logo)] : '#0F172A' }}
                        >
                          {logoSrc ? (
                            <Image
                              src={logoSrc}
                              alt={`${broker.name} logo`}
                              fill
                              sizes="112px"
                              className="object-contain p-1.5"
                              unoptimized
                            />
                          ) : (
                            <span className="font-display text-[14px] font-bold text-atl-ice">
                              {broker.name.slice(0, 3).toUpperCase()}
                            </span>
                          )}
                        </Link>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              href={reviewHref}
                              className="font-display text-[20px] font-semibold text-atl-ice hover:text-atl-arc"
                            >
                              {broker.name}
                            </Link>
                            <span className="inline-flex items-center gap-1 rounded-lg border border-amber-400/35 bg-amber-500/10 px-2.5 py-0.5 text-[13.5px] font-bold text-amber-200">
                              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                              {broker.rating.toFixed(1)}/10
                            </span>
                          </div>
                          <p className="mt-1 text-[14px] text-[#B8C7DA]">{broker.bestFor}</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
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
                            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-[13px] font-medium text-[#C8D6E6] hover:text-white"
                          >
                            Visit <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl border border-white/[0.07] bg-[#09101D] p-3.5 sm:grid-cols-4">
                      <div>
                        <div className="text-[13px] text-[#8EA3BC]">EUR/USD Cost</div>
                        <div className="mt-0.5 text-[13.5px] font-semibold text-atl-ice">
                          {cost.allIn !== null ? `$${cost.allIn.toFixed(2)}/lot` : describeCost(broker)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[13px] text-[#8EA3BC]">Min Deposit</div>
                        <div className="mt-0.5 text-[13.5px] font-semibold text-atl-ice">
                          {broker.minDeposit === 0 ? '$0 (None)' : `$${broker.minDeposit.toLocaleString()}`}
                        </div>
                      </div>
                      <div>
                        <div className="text-[13px] text-[#8EA3BC]">Platforms</div>
                        <div className="mt-0.5 truncate text-[13.5px] font-medium text-[#D5E1EE]">
                          {broker.platforms.slice(0, 3).join(', ')}
                        </div>
                      </div>
                      <div>
                        <div className="text-[13px] text-[#8EA3BC]">Confirmed Licences</div>
                        <div className="mt-0.5 flex flex-wrap gap-1">
                          {regs.slice(0, 4).map((r) => (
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
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="atl-panel p-8 text-center text-[15px] text-[#B8C7DA]">
              No active brokers currently match this jurisdiction filter. Browse our{' '}
              <Link href="/rankings/" className="atl-link">
                Tier-1 global rankings
              </Link>
              .
            </div>
          )}
        </section>

        {/* Regulatory Notice */}
        <div className="mb-12 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-5 text-[14px] leading-relaxed text-amber-100">
          <div className="mb-1 flex items-center gap-2 font-semibold text-amber-200">
            <AlertTriangle className="h-4 w-4 text-amber-300" />
            Regulatory Verification Note for {country.name}
          </div>
          {country.legalNote}
        </div>

        {/* FAQ */}
        <section className="mb-12">
          <h2 className="mb-4 flex items-center gap-2 font-display text-[22px] font-semibold text-atl-ice">
            <HelpCircle className="h-5 w-5 text-atl-arc" />
            {country.name} Forex Broker FAQ
          </h2>
          <div className="space-y-3">
            {faqs.map((f) => (
              <div key={f.q} className="atl-panel p-5">
                <h3 className="text-[15.5px] font-semibold text-atl-ice">{f.q}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#B8C7DA]">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Browse Other Countries */}
        <section>
          <h2 className="mb-4 font-display text-[20px] font-semibold text-atl-ice">Browse Brokers by Jurisdiction</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
            {countries.map((c) => {
              const active = c.slug === country.slug;
              return (
                <Link
                  key={c.slug}
                  href={c.slug === 'singapore' ? '/singapore/' : `/country/${c.slug}/`}
                  className={`flex items-center gap-2.5 rounded-xl border p-3.5 transition-colors ${
                    active
                      ? 'border-atl-arc/60 bg-atl-arc/15 text-atl-ice'
                      : 'border-atl-line bg-white/[0.03] text-[#C8D6E6] hover:border-atl-arc/40 hover:text-atl-ice'
                  }`}
                >
                  <span className="text-2xl">{c.flag}</span>
                  <div className="min-w-0">
                    <div className="truncate text-[14px] font-semibold">{c.name}</div>
                    <div className="text-[13px] text-[#8EA3BC]">{c.regulator}</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
