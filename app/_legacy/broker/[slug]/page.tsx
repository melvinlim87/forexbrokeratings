import { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { BrokerProfile } from '@/components/broker/broker-profile';
import { RegulationDeep } from '@/components/broker/regulation-deep';
import { CompanyProfile } from '@/components/broker/company-profile';
import { UserReviews } from '@/components/broker/user-reviews';
import { CompetitorComparison } from '@/components/broker/competitor-comparison';
import ComparisonTable from '@/components/broker/comparison-table';
import { RiskAnalysis } from '@/components/broker/risk-analysis';
import { FAQSection } from '@/components/broker/faq-section';
import { StateBadge } from '@/components/broker/state-badge';
import BrokerToc from '@/components/broker/broker-toc';
import ReviewTrustBar from '@/components/broker/review-trust-bar';
import Breadcrumbs from '@/components/breadcrumbs';
import SidebarTopBrokers from '@/components/widgets/sidebar-top-brokers';
import BrokerSchema from '@/components/seo/broker-schema';
import BrokerMobileCTA from '@/components/broker/mobile-sticky-cta';
import QuickVerdict from '@/components/broker/quick-verdict';
import { brokers, getBrokerBySlug, getRelatedBrokers, isNotRecommended } from '@/lib/brokers';
import { articlesMeta, getRelatedArticles } from '@/lib/articles-meta';

const SITE_URL = 'https://forexbrokeratings.netlify.app';

interface Props {
  params: { slug: string };
}

// Sidebar jump links matching the section sequence
const JUMP_LINKS = [
  { id: 'overview', label: 'Overview' },
  { id: 'pros-cons', label: 'Pros & Cons' },
  { id: 'regulation', label: 'Regulation & Safety' },
  { id: 'trading-conditions', label: 'Fees & Conditions' },
  { id: 'platforms', label: 'Trading Platforms' },
  { id: 'deposit-withdrawal', label: 'Deposit & Withdrawal' },
  { id: 'customer-support', label: 'Customer Support' },
  { id: 'ratings-breakdown', label: 'Ratings Breakdown' },
  { id: 'user-reviews', label: 'User Reviews' },
  { id: 'risk-analysis', label: 'Risk Analysis' },
  { id: 'company-profile', label: 'Company Profile' },
  { id: 'faq', label: 'FAQ' },
  { id: 'compare', label: 'Compare Brokers' },
];

// The six editorial area scores stored in lib/brokers-data.json `scores` (see /methodology/#scores).
// Shown only as stored; never derived from the overall rating.
const AREA_SCORES = [
  { key: 'tradingInstruments', label: 'Trading Instruments' },
  { key: 'platforms', label: 'Platforms & Tools' },
  { key: 'fees', label: 'Fees & Spreads' },
  { key: 'security', label: 'Security & Regulation' },
  { key: 'deposit', label: 'Deposit & Withdrawal' },
  { key: 'customerService', label: 'Customer Service' },
];

const NOT_RECORDED = 'Not recorded';

// Cost comparison needs both figures on file; a missing one is never filled with a default.
const hasRecordedCosts = (b: any) => typeof b.avgSpreadEurUsd === 'number' && typeof b.commissionRt === 'number';

export async function generateStaticParams() {
  return brokers.map((broker) => ({
    slug: broker.slug,
  }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const broker = getBrokerBySlug(params.slug);
  if (!broker) return { title: 'Broker Not Found' };
  
  const title = `${broker.name} Review 2026 — Rating ${broker.rating}/10 | Forex Broker Ratings`;
  const description = broker.description.slice(0, 160);
  const url = `${SITE_URL}/broker/${broker.slug}`;

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: 'article',
      url,
      title,
      description,
      siteName: 'Forex Broker Ratings',
      images: [
        {
          url: broker.logo.startsWith('/') ? broker.logo : `/logos/${broker.slug}.png`,
          width: 400,
          height: 200,
          alt: `${broker.name} logo`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

export default function BrokerPage({ params }: { params: { slug: string } }) {
  const broker = getBrokerBySlug(params.slug);
  
  if (!broker) {
    return <div className="container mx-auto px-3 py-10 text-center"><h1 className="text-2xl font-bold">Broker Not Found</h1></div>;
  }

  // Safe optional property accessors
  const scores = (broker as any).scores;
  const tradingConditionsDeep = (broker as any).tradingConditionsDeep;
  const entityRegulations = (broker as any).entityRegulations as any[] | undefined;
  const companyProfileData = (broker as any).companyProfileData;
  const riskAnalysisData = (broker as any).riskAnalysisData;
  const userReviewsData = (broker as any).userReviewsData;
  const faqData = (broker as any).faqData as { question: string; answer: string }[] | undefined;
  const stateStatus = (broker as any).stateStatus;
  const notRecommended = isNotRecommended(broker);
  const ctaUrl = notRecommended ? '#regulation' : broker.affiliateUrl;
  const parentCompany = (broker as any).parentCompany as string | undefined;
  const phone = (broker as any).phone as string | undefined;
  const executionType = (broker as any).executionType as string | undefined;
  const avgSpreadEurUsd = (broker as any).avgSpreadEurUsd as number | undefined;
  const commissionRt = (broker as any).commissionRt as number | undefined;
  const licenseNumbers = (broker as any).licenseNumbers as string[] | undefined;
  const hiddenFees = (tradingConditionsDeep?.hiddenFees || []) as { name: string; amount: string }[];
  const feeAmount = (pattern: RegExp) => hiddenFees.find((f) => pattern.test(f.name))?.amount;

  // Every value below is a stored field or "Not recorded" — no placeholder figures.
  const fundSafety = riskAnalysisData?.fundSegregation === true
    ? (riskAnalysisData.segregatedDetails || 'Client funds are held in segregated accounts.')
    : riskAnalysisData?.fundSegregation === false
      ? 'Fund segregation is not confirmed.'
      : `Fund segregation: ${NOT_RECORDED.toLowerCase()}.`;

  const brokerData = {
    name: broker.name,
    logo: broker.logo,
    rating: broker.rating,
    minDeposit: broker.minDeposit,
    summary: broker.description,
    affiliateUrl: ctaUrl,
    tradingInfo: {
      spreads: broker.spreads,
      leverage: broker.leverage,
      platforms: broker.platforms,
    },
    tradingFeatures: {
      executionSpeed: tradingConditionsDeep?.executionSpeed || NOT_RECORDED,
    },
    scores: (scores || {}) as Record<string, number>,
    fees: {
      trading: {
        spread: broker.spreads,
        commission: tradingConditionsDeep?.commission?.raw || NOT_RECORDED,
      },
      nonTrading: {
        deposit: feeAmount(/deposit/i) || NOT_RECORDED,
        withdrawal: feeAmount(/withdraw/i) || NOT_RECORDED,
        inactivity: feeAmount(/inactivity/i) || NOT_RECORDED,
      }
    },
    depositWithdrawal: {
      methods: [] as string[],
      depositTime: NOT_RECORDED,
      withdrawalTime: NOT_RECORDED,
      baseCurrencies: (companyProfileData?.baseCurrencies || []) as string[],
    },
    regulation: {
      primary: broker.regulations[0] || 'N/A',
      additional: broker.regulations.slice(1),
      allRegulations: broker.regulations,
      licenseNumbers: licenseNumbers || [],
      clientFunds: fundSafety,
      investorCompensation: NOT_RECORDED,
    },
    customerSupport: {
      channels: [] as string[],
      hours: NOT_RECORDED,
      languages: [] as string[],
      responseTime: userReviewsData?.responseTime || NOT_RECORDED,
    },
    pros: broker.pros,
    cons: broker.cons
  };

  // Related brokers
  const relatedBrokers = getRelatedBrokers(broker.slug, 4);

  // Related articles
  const relatedArticles = getRelatedArticles(broker.slug, 'Broker Reviews').slice(0, 3);
  const youMightLike = relatedArticles.length >= 3
    ? relatedArticles
    : articlesMeta.filter(a => a.slug !== broker.slug).slice(0, 3);

  // Competitor comparison data: only brokers whose EUR/USD spread and commission are on file
  const brokersWithData = brokers.filter(b => b.slug !== broker.slug && hasRecordedCosts(b));
  const competitorBrokers = brokersWithData.slice(0, 3);
  const costComparable = hasRecordedCosts(broker) && competitorBrokers.length > 0;

  const comparisonBrokers = competitorBrokers.map(b => ({
    name: b.name,
    slug: b.slug,
    logo: b.logo,
    rating: b.rating,
    minDeposit: b.minDeposit,
    avgSpreadEurUsd: (b as any).avgSpreadEurUsd as number,
    commissionRt: (b as any).commissionRt as number,
    leverage: b.leverage,
    platforms: b.platforms,
    regulations: b.regulations,
    founded: b.founded,
    affiliateUrl: b.affiliateUrl,
    bestFor: b.bestFor,
  }));

  const currentForComparison = {
    name: broker.name,
    slug: broker.slug,
    logo: broker.logo,
    rating: broker.rating,
    minDeposit: broker.minDeposit,
    avgSpreadEurUsd: avgSpreadEurUsd as number,
    commissionRt: commissionRt as number,
    leverage: broker.leverage,
    platforms: broker.platforms,
    regulations: broker.regulations,
    founded: broker.founded,
    affiliateUrl: broker.affiliateUrl,
    bestFor: broker.bestFor,
  };

  // Company profile data
  const companyData = {
    name: broker.name,
    founded: broker.founded,
    headquarters: (broker as any).headquarters || broker.companyProfileData?.headquarters || 'N/A',
    parentCompany: parentCompany || companyProfileData?.parentCompany,
    phone: phone,
    website: broker.affiliateUrl,
    employees: companyProfileData?.employees,
    businessType: companyProfileData?.brokerType || executionType || 'Broker',
    publiclyTraded: companyProfileData?.publiclyTraded,
    businessCategories: companyProfileData?.businessCategory ? [companyProfileData.businessCategory] : [],
    tradingInstruments: companyProfileData?.tradingInstrumentsList || [],
    baseCurrencies: companyProfileData?.baseCurrencies || [],
    supportedRegions: companyProfileData?.supportedRegions || [],
    restrictedRegions: companyProfileData?.restrictedRegions || [],
  };

  // Risk analysis data: stored score and factors only (no rating-based stand-ins)
  const riskFactors = riskAnalysisData?.riskFactors || [];
  const riskOverallScore = riskAnalysisData?.score as number | undefined;

  // User review quotes: stored quotes only
  const reviewQuotes = userReviewsData?.quotes || [];

  // Broker schema data for reusable component
  const brokerSchemaData = {
    name: broker.name,
    slug: broker.slug,
    rating: broker.rating,
    description: broker.description,
    reviews: broker.reviews,
    founded: broker.founded,
    logo: broker.logo,
    regulations: broker.regulations,
    spreads: broker.spreads,
    minDeposit: broker.minDeposit,
    affiliateUrl: ctaUrl,
    platforms: broker.platforms,
    leverage: broker.leverage,
    tradingInstruments: broker.tradingInstruments,
    pros: broker.pros,
    cons: broker.cons,
    faqData: faqData,
  };

  // Quick overview metrics
  const quickMetrics = [
    { label: 'Avg Spread (EUR/USD)', value: typeof avgSpreadEurUsd === 'number' ? `${avgSpreadEurUsd} pips` : NOT_RECORDED, icon: '📊' },
    { label: 'Min Deposit', value: broker.minDeposit === 0 ? '$0' : `$${broker.minDeposit}`, icon: '💰' },
    { label: 'Max Leverage', value: broker.leverage, icon: '⚡' },
    { label: 'Platforms', value: broker.platforms.slice(0, 3).join(', '), icon: '💻' },
    { label: 'Regulation', value: broker.regulations.slice(0, 2).join(', '), icon: '🛡️' },
    { label: 'Founded', value: broker.founded, icon: '📅' },
  ];

  // Rating breakdown: the stored area scores, or none
  const ratingCategories = AREA_SCORES
    .filter(({ key }) => typeof scores?.[key] === 'number')
    .map(({ key, label }) => ({ key, label, score: scores[key] as number }));

  // Fees & conditions: stored spreads per pair (standard and raw accounts) and swaps
  const spreadRows = ((tradingConditionsDeep?.spreads || []) as { pair: string; standard?: number; raw?: number }[]).map((s) => {
    const swap = tradingConditionsDeep?.swapRates?.find((r: any) => r.pair === s.pair);
    const show = (v: unknown, unit = '') => (typeof v === 'number' ? `${v}${unit}` : '—');
    return {
      pair: s.pair,
      standard: show(s.standard, ' pips'),
      raw: show(s.raw, ' pips'),
      swapLong: show(swap?.long),
      swapShort: show(swap?.short),
    };
  });

  const costFacts = [
    { label: 'Average EUR/USD spread', value: typeof avgSpreadEurUsd === 'number' ? `${avgSpreadEurUsd} pips` : NOT_RECORDED },
    { label: 'Commission (round turn)', value: typeof commissionRt === 'number' ? (commissionRt > 0 ? `$${commissionRt} per lot` : 'None') : NOT_RECORDED },
    { label: 'Spreads', value: broker.spreads || NOT_RECORDED },
    { label: 'Commission terms', value: tradingConditionsDeep?.commission?.raw || NOT_RECORDED },
    { label: 'Execution speed', value: tradingConditionsDeep?.executionSpeed || NOT_RECORDED },
    { label: 'Execution model', value: executionType || NOT_RECORDED },
  ];

  return (
    <div className="min-h-screen bg-gray-950">
      {/* JSON-LD Structured Data — Review, BreadcrumbList, FinancialProduct, FAQPage */}
      <BrokerSchema broker={brokerSchemaData} />

      <div className="w-full px-4 sm:px-6 lg:px-8 py-4">
        {/* Breadcrumbs */}
        <Breadcrumbs items={[
          { label: 'Brokers', href: '/brokers' },
          { label: `${broker.name} Review` },
        ]} />

        {notRecommended && (
          <div role="status" className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-base text-red-100">
            <strong className="block text-red-300">
              {broker.operationalStatus === 'flagged_scam' ? 'Regulator warning — we do not recommend this firm'
                : broker.operationalStatus === 'ceased' || broker.operationalStatus === 'not-found' ? `${broker.name} has ceased operations`
                : broker.notOnboarding ? `${broker.name} is not accepting new clients`
                : broker.operationalStatus === 'duplicate' ? 'This page is part of a group review'
                : 'Operating status could not be confirmed'}
            </strong>
            {broker.statusNote}
            {broker.duplicateOf && <> See the <Link className="underline" href={`/broker/${broker.duplicateOf}/`}>main review</Link>.</>}
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* HERO SECTION — Broker name, logo, overall rating, badges */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <div id="overview" className="mb-3">
          <BrokerProfile brokerData={brokerData} relatedBrokers={[]} />
        </div>

        {/* Trust Credibility Bar — data points, verification date */}
        <ReviewTrustBar brokerName={broker.name} verification={broker.verification} />

        {/* Quick Verdict — conversion-focused recommendation */}
        <QuickVerdict
          brokerName={broker.name}
          rating={broker.rating}
          bestFor={broker.bestFor}
          pros={broker.pros}
          cons={broker.cons}
          affiliateUrl={ctaUrl}
        />

        {/* E-E-A-T Expert Reviewer Card — signals expertise & trustworthiness to Google */}
        <div className="bg-gray-900/60 border border-gray-800 rounded-xl p-4 mb-1 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-500 to-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-lg">
              FB
            </div>
            <div>
              <div className="text-base font-semibold text-white">Forex Broker Ratings Research Team</div>
            </div>
          </div>
          {/* Mirrors app/methodology/page.tsx (LIMITS and "How ratings and area scores work"). */}
          <div className="flex-1 text-base text-gray-400 leading-relaxed">
            <span className="text-emerald-400 font-medium">Methodology:</span> The rating and area scores are editorial. Our checks cover licences, regulator warnings and whether the broker is still operating. They don’t involve opening an account, placing trades or contacting support, and costs are the figures we hold, not re-measured.
          </div>
          <a href="/methodology/" className="flex-shrink-0 text-base text-emerald-400 hover:text-emerald-300 font-medium whitespace-nowrap underline underline-offset-2">
            How we review →
          </a>
        </div>

        {/* Mobile Jump Links */}
        <div className="lg:hidden mb-4 overflow-x-auto">
          <div className="flex gap-2 text-base pb-2">
            {JUMP_LINKS.map(({ id, label }) => (
              <a
                key={id}
                href={`#${id}`}
                className="px-3 py-1.5 bg-gray-800/60 text-gray-300 rounded-full whitespace-nowrap hover:bg-emerald-500/20 hover:text-emerald-400 transition-colors"
              >
                {label}
              </a>
            ))}
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════ */}
        {/* THREE-COLUMN LAYOUT: LEFT TOC + MAIN + RIGHT WIDGETS */}
        {/* ═══════════════════════════════════════════════════════════ */}
        <div className="flex flex-col lg:flex-row lg:items-start gap-4 mt-3">

          {/* ───────────────────────────────────────────────────────── */}
          {/* LEFT: Interactive "On This Page" TOC (sticky, scroll-tracking) */}
          {/* ───────────────────────────────────────────────────────── */}
          <nav className="hidden lg:block w-48 flex-shrink-0">
            <BrokerToc items={JUMP_LINKS} />
          </nav>

          {/* ───────────────────────────────────────────────────────── */}
          {/* MAIN CONTENT — All sections in sequence */}
          {/* ───────────────────────────────────────────────────────── */}
          <div className="flex-1 min-w-0 space-y-2">

            {/* ── OVERVIEW + PROS/CONS side by side ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Quick Overview */}
              <section className="rounded-xl border border-gray-800 bg-gray-900/80 p-4">
                <h2 className="text-xl font-bold text-white mb-3">Quick Overview</h2>
                <div className="grid grid-cols-2 gap-2">
                  {quickMetrics.map((m) => (
                    <div key={m.label} className="rounded-lg border border-gray-700/50 bg-gray-800/40 p-3 text-center">
                      <div className="text-2xl mb-1">{m.icon}</div>
                      <div className="text-base font-semibold text-white">{m.value}</div>
                      <div className="text-base text-gray-400 mt-0.5">{m.label}</div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Pros & Cons */}
              <section id="pros-cons" className="rounded-xl border border-gray-800 bg-gray-900/80 p-4">
                <h2 className="text-xl font-bold text-white mb-3">Pros & Cons</h2>
                <div className="space-y-2">
                  <div className="rounded-lg border border-emerald-800/40 bg-emerald-950/20 p-3">
                    <h3 className="text-base font-semibold text-emerald-400 mb-2 flex items-center gap-2">
                      <span>✅</span> Pros
                    </h3>
                    <ul className="space-y-1.5">
                      {broker.pros.slice(0, 4).map((pro, i) => (
                        <li key={i} className="text-base text-gray-300 flex items-start gap-2">
                          <span className="text-emerald-500 mt-0.5 flex-shrink-0">+</span>
                          {pro}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-lg border border-red-800/40 bg-red-950/20 p-3">
                    <h3 className="text-base font-semibold text-red-400 mb-2 flex items-center gap-2">
                      <span>⚠️</span> Cons
                    </h3>
                    <ul className="space-y-1.5">
                      {broker.cons.slice(0, 3).map((con, i) => (
                        <li key={i} className="text-base text-gray-300 flex items-start gap-2">
                          <span className="text-red-400 mt-0.5 flex-shrink-0">−</span>
                          {con}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>
            </div>

            {/* ── SECTION 4: REGULATION & SAFETY ── */}
            <section id="regulation" className="rounded-xl border border-gray-800 bg-gray-900/80 p-4">
              <h2 className="text-xl font-bold text-white mb-3">Regulation & Safety</h2>
              {stateStatus && (
                <div className="mb-3">
                  <StateBadge status={stateStatus} since={broker.founded} />
                </div>
              )}
              {entityRegulations && entityRegulations.length > 0 && (
                <RegulationDeep entities={entityRegulations} brokerName={broker.name} />
              )}
              {/* Fund safety info */}
              <div className="mt-3 rounded-lg border border-gray-700/50 bg-gray-800/40 p-3">
                <h3 className="text-base font-semibold text-gray-300 mb-1">Fund Safety</h3>
                <p className="text-base text-gray-400">{brokerData.regulation.clientFunds}</p>
              </div>
            </section>

            {/* ── SECTION 5: FEES & TRADING CONDITIONS ── */}
            <section id="trading-conditions" className="rounded-xl border border-gray-800 bg-gray-900/80 p-4">
              <h2 className="text-xl font-bold text-white mb-3">Fees & Trading Conditions</h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-base">
                {costFacts.map((f) => (
                  <div key={f.label} className="rounded-lg border border-gray-700/50 bg-gray-800/40 p-3">
                    <dt className="text-gray-400">{f.label}</dt>
                    <dd className={`mt-0.5 font-medium ${f.value === NOT_RECORDED ? 'text-gray-500' : 'text-white'}`}>{f.value}</dd>
                  </div>
                ))}
              </dl>
              {spreadRows.length > 0 && (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-base">
                    <thead>
                      <tr className="border-b border-gray-700/50 text-gray-400">
                        <th className="text-left py-2 px-3 font-medium">Pair</th>
                        <th className="text-right py-2 px-3 font-medium">Standard account</th>
                        <th className="text-right py-2 px-3 font-medium">Raw account</th>
                        <th className="text-right py-2 px-3 font-medium">Swap long</th>
                        <th className="text-right py-2 px-3 font-medium">Swap short</th>
                      </tr>
                    </thead>
                    <tbody>
                      {spreadRows.map((row) => (
                        <tr key={row.pair} className="border-b border-gray-800/40">
                          <td className="py-2 px-3 text-white font-medium">{row.pair}</td>
                          <td className="py-2 px-3 text-right text-gray-300">{row.standard}</td>
                          <td className="py-2 px-3 text-right text-gray-300">{row.raw}</td>
                          <td className="py-2 px-3 text-right text-gray-400">{row.swapLong}</td>
                          <td className="py-2 px-3 text-right text-gray-400">{row.swapShort}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="text-base text-gray-500 mt-1">A dash means no figure is recorded.</p>
                </div>
              )}
              {hiddenFees.length > 0 && (
                <div className="mt-3 rounded-lg border border-gray-700/50 bg-gray-800/40 p-3">
                  <h3 className="text-base font-semibold text-gray-300 mb-1">Non-trading fees</h3>
                  <ul className="space-y-1 text-base">
                    {hiddenFees.map((fee) => (
                      <li key={fee.name}><span className="text-gray-400">{fee.name}: </span><span className="text-white">{fee.amount}</span></li>
                    ))}
                  </ul>
                </div>
              )}
              <p className="text-base text-gray-500 mt-3">These are the figures we hold. We haven’t re-measured them.</p>
            </section>

            {/* ── PLATFORMS + DEPOSITS side by side ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Trading Platforms */}
              <section id="platforms" className="rounded-xl border border-gray-800 bg-gray-900/80 p-4">
                <h2 className="text-xl font-bold text-white mb-3">Trading Platforms</h2>
                <div className="grid grid-cols-2 gap-3">
                  {broker.platforms.map((platform) => (
                    <div key={platform} className="rounded-lg border border-gray-700/50 bg-gray-800/40 p-3 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 font-bold text-base flex-shrink-0">
                        {platform.slice(0, 2)}
                      </div>
                      <div>
                        <div className="text-base font-medium text-white">{platform}</div>
                        <div className="text-base text-gray-300">
                          {platform.includes('MT4') || platform.includes('MT5') ? 'MetaTrader' :
                           platform.includes('cTrader') ? 'cTrader' :
                           platform.includes('TradingView') ? 'Charting' : 'Platform'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Deposit & Withdrawal */}
              <section id="deposit-withdrawal" className="rounded-xl border border-gray-800 bg-gray-900/80 p-4">
                <h2 className="text-xl font-bold text-white mb-3">Deposit & Withdrawal</h2>
                <div className="rounded-lg border border-gray-700/50 bg-gray-800/40 p-3">
                  <div className="space-y-1.5 text-base">
                    <div className="flex justify-between gap-3"><span className="text-gray-400">Minimum deposit</span><span className="text-white text-right">{broker.minDeposit === 0 ? '$0' : `$${broker.minDeposit}`}</span></div>
                    <div className="flex justify-between gap-3"><span className="text-gray-400">Deposit fee</span><span className="text-white text-right">{brokerData.fees.nonTrading.deposit}</span></div>
                    <div className="flex justify-between gap-3"><span className="text-gray-400">Withdrawal fee</span><span className="text-white text-right">{brokerData.fees.nonTrading.withdrawal}</span></div>
                    <div className="flex justify-between gap-3"><span className="text-gray-400">Base currencies</span><span className="text-white text-right">{brokerData.depositWithdrawal.baseCurrencies.length > 0 ? brokerData.depositWithdrawal.baseCurrencies.join(', ') : NOT_RECORDED}</span></div>
                  </div>
                </div>
                <p className="text-base text-gray-500 mt-2">Payment methods and processing times are not recorded for {broker.name}.</p>
              </section>
            </div>

            {/* ── SUPPORT + RATINGS side by side ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Customer Support */}
              <section id="customer-support" className="rounded-xl border border-gray-800 bg-gray-900/80 p-4">
                <h2 className="text-xl font-bold text-white mb-3">Customer Support</h2>
                <div className="space-y-1.5 text-base">
                  <div><span className="text-gray-400">Response: </span><span className="text-white">{brokerData.customerSupport.responseTime}</span></div>
                </div>
                <p className="text-base text-gray-500 mt-2">Support channels, hours and languages are not recorded. We don’t contact support as part of our checks.</p>
              </section>

              {/* Ratings Breakdown */}
              <section id="ratings-breakdown" className="rounded-xl border border-gray-800 bg-gray-900/80 p-4">
                <h2 className="text-xl font-bold text-white mb-3">Ratings Breakdown</h2>
              <div className="flex items-center gap-4 mb-5">
                <div className={`text-5xl font-bold ${
                  broker.rating >= 9 ? 'text-emerald-400' :
                  broker.rating >= 8 ? 'text-blue-400' :
                  broker.rating >= 7 ? 'text-yellow-400' :
                  'text-orange-400'
                }`}>{broker.rating.toFixed(1)}</div>
                <div>
                  <div className={`text-base font-medium px-2 py-0.5 rounded-full inline-block mb-1 ${
                    broker.rating >= 9 ? 'bg-emerald-900/40 text-emerald-400' :
                    broker.rating >= 8 ? 'bg-blue-900/40 text-blue-400' :
                    broker.rating >= 7 ? 'bg-yellow-900/40 text-yellow-400' :
                    'bg-orange-900/40 text-orange-400'
                  }`}>
                    {broker.rating >= 9 ? 'Excellent' : broker.rating >= 8 ? 'Very Good' : broker.rating >= 7 ? 'Good' : 'Average'}
                  </div>
                  <div className="text-base text-gray-400">Overall rating out of 10</div>
                </div>
              </div>
              {ratingCategories.length === 0 && (
                <p className="text-base text-gray-400">No area scores are recorded for {broker.name}.</p>
              )}
              {ratingCategories.length > 0 && (<>
              <div className="space-y-2">
                {ratingCategories.map((cat) => {
                  const barColor = cat.score >= 9 ? 'from-emerald-500 to-emerald-400' :
                                   cat.score >= 8 ? 'from-blue-500 to-blue-400' :
                                   cat.score >= 7 ? 'from-yellow-500 to-yellow-400' :
                                   'from-orange-500 to-orange-400';
                  return (
                    <div key={cat.label} data-area={cat.key} data-score={cat.score}>
                      <div className="flex justify-between text-base mb-1.5">
                        <span className="text-gray-300">{cat.label}</span>
                        <span className="text-white font-medium">{cat.score}</span>
                      </div>
                      <div className="h-3 bg-gray-800 rounded-full overflow-hidden relative">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r ${barColor} transition-all duration-700`}
                          style={{ width: `${Math.max(0, Math.min(10, cat.score)) * 10}%` }}
                        />
                        {/* Score markers at 5 and 8 */}
                        <div className="absolute top-0 bottom-0 left-1/2 w-px bg-gray-700/50" />
                        <div className="absolute top-0 bottom-0 left-[80%] w-px bg-gray-700/30" />
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center gap-4 mt-4 pt-3 border-t border-gray-800 text-[13px] text-gray-500">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> 9+ Excellent</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500" /> 8+ Very Good</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-500" /> 7+ Good</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-500" /> &lt;7 Average</span>
              </div>
              <p className="text-base text-gray-500 mt-3">
                Area scores are editorial, not the output of a formula.{' '}
                <a href="/methodology/#scores" className="text-emerald-400 hover:text-emerald-300 underline underline-offset-2">How ratings and area scores work</a>
              </p>
              </>)}
            </section>
            </div> {/* End Support + Ratings grid */}

            {/* ── SECTION 10: USER REVIEWS ── */}
            <section id="user-reviews" className="rounded-xl border border-gray-800 bg-gray-900/80 p-4">
              <h2 className="text-xl font-bold text-white mb-3">User Reviews</h2>
              {userReviewsData && (
                <UserReviews
                  brokerName={broker.name}
                  sources={userReviewsData.sources.map((s: any) => ({
                    platform: s.platform,
                    score: s.score,
                    maxScore: s.maxScore,
                    reviewCount: String(s.reviewCount),
                    url: s.url,
                  }))}
                  quotes={reviewQuotes}
                  overallSentiment={`${broker.name} has a ${userReviewsData.redditSentiment || 'mixed'} reputation across review platforms with ${userReviewsData.redditMentions || 'various'} mentions on Reddit.`}
                  prosCons={{
                    pros: broker.pros.slice(0, 4),
                    cons: broker.cons.slice(0, 4),
                  }}
                />
              )}
              {!userReviewsData && (
                <p className="text-base text-gray-400">User reviews are being compiled. Check back soon.</p>
              )}
            </section>

            {/* ── SECTION 11: RISK ANALYSIS ── */}
            <section id="risk-analysis" className="rounded-xl border border-gray-800 bg-gray-900/80 p-4">
              <h2 className="text-xl font-bold text-white mb-3">Risk Analysis</h2>
              {riskAnalysisData && typeof riskOverallScore === 'number' && (
                <RiskAnalysis
                  tier={riskAnalysisData.tier}
                  overallScore={riskOverallScore}
                  factors={riskFactors}
                  summary={riskAnalysisData.tierExplanation || ''}
                />
              )}
              {!(riskAnalysisData && typeof riskOverallScore === 'number') && (
                <p className="text-base text-gray-400">No risk analysis is recorded for {broker.name}.</p>
              )}
            </section>

            {/* ── SECTION 12: COMPANY PROFILE ── */}
            <section id="company-profile" className="rounded-xl border border-gray-800 bg-gray-900/80 p-4">
              <h2 className="text-xl font-bold text-white mb-3">Company Profile</h2>
              {companyProfileData && (
                <CompanyProfile data={companyData} />
              )}
              {!companyProfileData && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-base">
                  <div><span className="text-gray-400">Founded: </span><span className="text-white">{broker.founded}</span></div>
                  <div><span className="text-gray-400">Headquarters: </span><span className="text-white">{(broker as any).headquarters || 'N/A'}</span></div>
                  <div><span className="text-gray-400">Type: </span><span className="text-white">{executionType || 'Broker'}</span></div>
                </div>
              )}
            </section>

            {/* ── SECTION 13: FAQ ── */}
            <section id="faq" className="rounded-xl border border-gray-800 bg-gray-900/80 p-4">
              <h2 className="text-xl font-bold text-white mb-3">Frequently Asked Questions</h2>
              {faqData && faqData.length > 0 && (
                <FAQSection brokerName={broker.name} faqs={faqData} />
              )}
              {(!faqData || faqData.length === 0) && (
                <p className="text-base text-gray-400">FAQ section coming soon.</p>
              )}
            </section>

            {/* ── SECTION 14: COMPARE BROKERS ── */}
            <section id="compare" className="rounded-xl border border-gray-800 bg-gray-900/80 p-4">
              <h2 className="text-xl font-bold text-white mb-3">Compare {broker.name} with Competitors</h2>
              {costComparable && (
                <>
                  <CompetitorComparison
                    mainBroker={currentForComparison}
                    competitors={comparisonBrokers}
                  />
                  <p className="text-base text-gray-500 mt-2">
                    Cost per lot, the highlighted best values and the win counts are our calculation from the EUR/USD spread and commission we hold for each broker.
                  </p>
                </>
              )}
              {!costComparable && (
                <p className="text-base text-gray-400">
                  The EUR/USD spread or commission is not recorded for {broker.name}, so we don’t compare its costs here. The table below compares the figures we hold.
                </p>
              )}
            </section>

            {/* ── RELATED BROKERS ── */}
            {relatedBrokers.length > 0 && (
              <section id="related-brokers" className="rounded-xl border border-gray-800 bg-gray-900/80 p-4">
                <h2 className="text-xl font-bold text-white mb-3">Related Brokers</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {relatedBrokers.map((rb) => (
                    <Link
                      key={rb.id}
                      href={`/broker/${rb.slug}`}
                      className="group rounded-xl border border-gray-700/50 bg-gray-800/40 p-3 hover:shadow-md hover:border-blue-500/30 transition-all"
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <div className="h-10 w-20 relative flex-shrink-0">
                          <Image src={rb.logo} alt={rb.name} fill className="object-contain" sizes="80px" />
                        </div>
                        <div>
                          <h3 className="text-base font-semibold text-white group-hover:text-blue-400 transition-colors">{rb.name}</h3>
                          <div className="flex items-center gap-1 text-base text-gray-300">
                            <span className="text-yellow-500">★</span> {rb.rating.toFixed(1)}/10
                          </div>
                        </div>
                      </div>
                      <div className="space-y-1 text-base text-gray-300">
                        <div className="flex justify-between"><span>Min Deposit</span><span className="font-medium text-white">{rb.minDeposit === 0 ? '$0' : `$${rb.minDeposit}`}</span></div>
                        <div className="flex justify-between"><span>EUR/USD spread</span><span className="font-medium text-white">{typeof (rb as any).avgSpreadEurUsd === 'number' ? `${(rb as any).avgSpreadEurUsd} pips` : NOT_RECORDED}</span></div>
                        <div className="flex justify-between"><span>Regulation</span><span className="font-medium text-white">{rb.regulations.slice(0, 2).join(', ')}</span></div>
                      </div>
                      <div className="mt-2 text-base font-medium text-blue-400 group-hover:underline">Read Review →</div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* ── YOU MIGHT ALSO LIKE ── */}
            {youMightLike.length > 0 && (
              <section className="rounded-xl border border-gray-800 bg-gray-900/80 p-4">
                <h2 className="text-xl font-bold text-white mb-3">You Might Also Like</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {youMightLike.map((article) => (
                    <Link
                      key={article.slug}
                      href={`/blog/${article.slug}`}
                      className="group rounded-xl border border-gray-700/50 bg-gray-800/40 p-3 hover:shadow-md hover:border-blue-500/30 transition-all"
                    >
                      <span className="inline-block px-2 py-0.5 bg-blue-500/10 text-blue-400 rounded text-base font-medium mb-2">{article.category}</span>
                      <h3 className="text-base font-semibold text-white group-hover:text-blue-400 transition-colors line-clamp-2 mb-1">{article.title}</h3>
                      <p className="text-base text-gray-300 line-clamp-2 mb-2">{article.excerpt}</p>
                      <div className="flex items-center gap-2 text-base text-gray-300">
                        <span>{article.date}</span><span>·</span><span>{article.readTime}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

          </div>

          {/* ───────────────────────────────────────────────────────── */}
          {/* RIGHT SIDEBAR — CTA + Widgets */}
          {/* ───────────────────────────────────────────────────────── */}
          <aside className="hidden xl:block w-64 flex-shrink-0">
            <div className="sticky top-16 space-y-3">
              {/* CTA Card */}
              <div className="rounded-xl border border-emerald-800/40 bg-emerald-950/20 p-4 text-center">
                <div className="text-base font-semibold text-white mb-1">Ready to trade with {broker.name}?</div>
                <div className="text-base text-gray-300 mb-3">Overall Rating: {broker.rating}/10</div>
                <a
                  href={ctaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block w-full rounded-lg bg-emerald-500 hover:bg-emerald-400 text-gray-900 font-semibold text-base py-2.5 transition-colors"
                >
                  Visit {broker.name} →
                </a>
              </div>

              {/* Top Brokers Widget */}
              <SidebarTopBrokers />
            </div>
          </aside>

        </div>

        {/* ── COMPARISON TABLE ── Below main content */}
        <ComparisonTable currentBroker={broker} competitors={competitorBrokers} />

        {/* Mobile Sticky CTA */}
        <BrokerMobileCTA
          brokerName={broker.name}
          rating={broker.rating}
          affiliateUrl={ctaUrl}
        />

      </div>
    </div>
  );
}
