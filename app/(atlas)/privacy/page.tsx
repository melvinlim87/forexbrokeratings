import type { Metadata } from 'next';
import Link from 'next/link';
import { buildMetadata, webPageLd } from '@/lib/seo';
import siteStats from '@/lib/site-stats.json';

export const metadata: Metadata = buildMetadata({
  path: '/privacy/',
  title: 'Privacy Policy — How We Handle Data & Cashback Accounts',
  description: 'How Forex Broker Ratings handles member sign-in, local FX cashback wallet storage, partner attribution links, and your privacy controls.',
});

export default function PrivacyPage() {
  const ld = webPageLd(
    'WebPage',
    'Privacy Policy — Forex Broker Ratings',
    '/privacy/',
    'How Forex Broker Ratings handles browser storage, member accounts, and FX cashback partner attribution.',
    siteStats.checkedAt,
  );

  return (
    <div className="atlas-root font-atlas min-h-screen">
      <div className="atl-backdrop" aria-hidden="true" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />

      <div className="relative z-10 mx-auto max-w-[920px] px-4 pb-24 pt-8 md:px-8 md:pt-12">
        <header>
          <div className="text-[13px] font-semibold uppercase tracking-wider text-atl-arc">
            Privacy &amp; Data Handling · Checked {siteStats.checkedLabel}
          </div>
          <h1 className="mt-2 font-display text-[38px] font-semibold leading-[1.06] text-atl-ice md:text-[48px]">
            Privacy Policy
          </h1>
          <p className="mt-4 text-[16px] leading-relaxed text-[#B8C7DA]">
            Forex Broker Ratings is built so you can research broker licences, regulator warnings, spreads, and prop-firm rules without creating an account. This page explains what data is stored when you use the site, sign in, or link a trading account in the{' '}
            <Link href="/rebates/" className="atl-link">
              FX Cashback Portal
            </Link>
            .
          </p>
        </header>

        <div className="mt-8 space-y-5">
          <section className="atl-panel p-6">
            <h2 className="font-display text-[21px] font-semibold text-atl-ice">1. Browsing Without an Account</h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-[#B8C7DA]">
              All broker reviews, prop-firm pricing tables, regulator checks, comparison tools, and market intelligence articles are readable without registration. Search queries typed into the site search or Ask Atlas run against our published registry dataset.
            </p>
          </section>

          <section className="atl-panel p-6">
            <h2 className="font-display text-[21px] font-semibold text-atl-ice">
              2. Member Sign-In, Watchlists &amp; FX Cashback Wallet
            </h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-[#B8C7DA]">
              When you sign in or configure cashback preferences on{' '}
              <Link href="/rebates/" className="atl-link">
                /rebates/
              </Link>
              , your email identifier, linked trading account numbers (for example MT4, MT5, cTrader, or TradingView account IDs — never your trading password), payout rail destination (such as USDT wallet address or Wise email), and broker watchlist alerts are stored in your browser&apos;s local storage (and, where cloud authentication is enabled, your authenticated account profile) so you can track rebate estimates and payout requests across visits.
            </p>
            <p className="mt-2 text-[14.5px] leading-relaxed text-emerald-200">
              Never enter a trading password or investor password on this site. IB rebate tagging requires only your broker name, account type, and read-only trading account number.
            </p>
          </section>

          <section className="atl-panel p-6">
            <h2 className="font-display text-[21px] font-semibold text-atl-ice">3. Outbound Broker &amp; Prop-Firm Links</h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-[#B8C7DA]">
              Some outbound links to operating, non-flagged brokers and prop firms include affiliate or Introducing Broker (IB) referral parameters so the partner can attribute eligible accounts for commission sharing and per-lot cashback rebates. Once you leave our domain, the destination broker&apos;s own privacy policy and regulatory terms govern any KYC or funding data you submit to them.
            </p>
          </section>

          <section className="atl-panel p-6">
            <h2 className="font-display text-[21px] font-semibold text-atl-ice">4. Clearing Your Data</h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-[#B8C7DA]">
              You can sign out at any time from the header account menu, remove individual linked accounts or watchlist alerts inside the{' '}
              <Link href="/rebates/" className="atl-link">
                FX Cashback Portal
              </Link>
              , or clear site data in your browser settings to erase locally stored preferences immediately. For data correction requests, visit our{' '}
              <Link href="/contact/" className="atl-link">
                Contact &amp; Corrections page
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

