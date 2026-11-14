import type { Metadata } from 'next';
import Link from 'next/link';
import { buildMetadata, webPageLd } from '@/lib/seo';
import siteStats from '@/lib/site-stats.json';

export const metadata: Metadata = buildMetadata({
  path: '/terms/',
  title: 'Terms of Use, Risk Disclosure & Cashback Rules',
  description: 'Terms of use for Forex Broker Ratings: informational scope, CFD and forex leverage risk warnings, editorial independence, and FX cashback rebate terms.',
});

export default function TermsPage() {
  const ld = webPageLd(
    'WebPage',
    'Terms of Use & Risk Disclosure — Forex Broker Ratings',
    '/terms/',
    'Terms governing use of Forex Broker Ratings, CFD risk warnings, and indicative FX cashback rebate estimates.',
    siteStats.checkedAt,
  );

  return (
    <div className="atlas-root font-atlas min-h-screen">
      <div className="atl-backdrop" aria-hidden="true" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />

      <div className="relative z-10 mx-auto max-w-[920px] px-4 pb-24 pt-8 md:px-8 md:pt-12">
        <header>
          <div className="text-[13px] font-semibold uppercase tracking-wider text-amber-300">
            Legal &amp; Risk Disclosure · Checked {siteStats.checkedLabel}
          </div>
          <h1 className="mt-2 font-display text-[38px] font-semibold leading-[1.06] text-atl-ice md:text-[48px]">
            Terms of Use &amp; Risk Disclosure
          </h1>
          <p className="mt-4 text-[16px] leading-relaxed text-[#B8C7DA]">
            By using Forex Broker Ratings, you agree to the informational terms and risk disclosures set out below.
          </p>
        </header>

        <div className="mt-8 space-y-5">
          <section className="atl-panel p-6">
            <h2 className="font-display text-[21px] font-semibold text-amber-300">
              1. Not Financial, Investment, or Legal Advice
            </h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-[#B8C7DA]">
              Forex Broker Ratings publishes factual broker research, regulator register checks, fee comparisons, and market commentary for informational purposes only. Nothing on this site — including ratings, rankings, blog articles, or responses from Ask Atlas — is a personal recommendation or solicitation to buy, sell, or open a leveraged trading account.
            </p>
          </section>

          <section className="atl-panel p-6">
            <h2 className="font-display text-[21px] font-semibold text-atl-ice">
              2. High-Risk Warning (Forex, CFDs &amp; Prop Evaluations)
            </h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-[#B8C7DA]">
              Foreign exchange and Contracts for Difference (CFDs) are leveraged products carrying a high risk of losing money rapidly. Between 70% and 85% of retail investor accounts lose money when trading CFDs. Proprietary trading firm evaluations charge non-refundable assessment fees and use simulated accounts with strict daily and maximum drawdown rules. Never trade or purchase evaluations with money you cannot afford to lose.
            </p>
          </section>

          <section className="atl-panel p-6">
            <h2 className="font-display text-[21px] font-semibold text-atl-ice">
              3. Verify Licences on the Official Regulator Register
            </h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-[#B8C7DA]">
              Broker corporate structures, domain names, spreads, promotions, and licences can change at any time after our last verification date ({siteStats.checkedAt}). Multi-entity brokers frequently onboard clients under different legal companies depending on residency. Always confirm the exact entity name and licence number directly on the official regulator register (such as FCA, ASIC, MAS, NFA, FINMA, BaFin, or CySEC) before depositing.
            </p>
          </section>

          <section className="atl-panel p-6">
            <h2 className="font-display text-[21px] font-semibold text-atl-ice">
              4. FX Cashback Rebates &amp; Affiliate Disclosure
            </h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-[#B8C7DA]">
              We may earn an affiliate or Introducing Broker (IB) commission when you open or tag an account with an operating partner, and share part of that commission back with you through our{' '}
              <Link href="/rebates/" className="atl-link">
                FX Cashback Portal
              </Link>
              . Displayed per-lot rebate rates and monthly projections are indicative estimates until IB linkage and settled lot volume are confirmed by the partner broker; regional regulations (including certain retail inducement rules) may restrict cash rebates in specific jurisdictions. Commercial relationships never buy a higher score or override our{' '}
              <Link href="/methodology/" className="atl-link">
                rating rules
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

