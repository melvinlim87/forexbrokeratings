import type { Metadata } from 'next';
import { buildMetadata, webPageLd } from '@/lib/seo';
import siteStats from '@/lib/site-stats.json';
import ContactDeskClient from './ContactDeskClient';

export const metadata: Metadata = buildMetadata({
  path: '/contact/',
  title: 'Contact, Licence Corrections & Cashback Support',
  description: 'Submit a regulator licence correction, report a clone broker domain, or request FX cashback IB account tagging assistance.',
});

export default function ContactPage() {
  const ld = webPageLd(
    'WebPage',
    'Contact & Corrections — Forex Broker Ratings',
    '/contact/',
    'Submit primary-source licence corrections, clone domain warnings, or FX cashback support inquiries.',
    siteStats.checkedAt,
  );

  return (
    <div className="atlas-root font-atlas min-h-screen">
      <div className="atl-backdrop" aria-hidden="true" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />

      <div className="relative z-10 mx-auto max-w-[1100px] px-4 pb-24 pt-8 md:px-8 md:pt-12">
        <header className="max-w-3xl">
          <div className="text-[13px] font-semibold uppercase tracking-wider text-atl-arc">
            Verification &amp; Rebate Desk · Registry Checked {siteStats.checkedLabel}
          </div>
          <h1 className="mt-2 font-display text-[38px] font-semibold leading-[1.06] text-atl-ice md:text-[48px]">
            Contact &amp; Data Corrections
          </h1>
          <p className="mt-4 text-[16px] leading-relaxed text-[#B8C7DA]">
            Every licence status, warning banner, spread figure, and prop-firm price on Forex Broker Ratings is backed by a primary source. Use the verification desk below to submit a sourced correction, flag an impersonating clone domain, or get help with FX cashback tagging.
          </p>
        </header>

        <ContactDeskClient />
      </div>
    </div>
  );
}

