// Live promotions: broker offers and prop-firm codes that were live on the firm's
// own site on the check date, with who can claim them and when they end.
// Data: lib/live-offers.json (data-validation/research-v3/build-v3.js + Dec 2026 verification).

import { buildMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
import offers from '@/lib/live-offers.json';
import PromotionsCatalogClient, { type PromoBrokerGroup, type PromoPropGroup } from './PromotionsCatalogClient';

const raw = offers as unknown as { checkedAt: string; brokers: PromoBrokerGroup[]; props: PromoPropGroup[] };

const CHECKED = raw.checkedAt;
const NOW = new Date().toISOString().slice(0, 10);
const TODAY = NOW > CHECKED ? NOW : CHECKED;
const live = (until: string | null) => !until || until >= TODAY;

const filteredBrokers = raw.brokers
  .map((b) => ({ ...b, promos: b.promos.filter((p) => live(p.until)) }))
  .filter((b) => b.promos.length);

const filteredProps = raw.props
  .map((f) => ({
    ...f,
    codes: f.codes.filter((c) => live(c.until)),
    sales: f.sales.filter((x) => live(x.until)),
  }))
  .filter((f) => f.codes.length || f.sales.length);

const longDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

const brokerCount = filteredBrokers.reduce((n, b) => n + b.promos.length, 0);
const codeCount = filteredProps.reduce((n, f) => n + f.codes.length, 0);

export const metadata: Metadata = buildMetadata({
  path: '/promotions/',
  title: 'Forex Broker Bonuses and Prop Firm Discount Codes',
  description: `${codeCount} live prop-firm codes and ${brokerCount} broker offers, each seen on the firm's own site. Expired and unconfirmed offers removed.`,
});

export default function PromotionsPage() {
  return (
    <div className="atlas-root font-atlas">
      <div className="atl-backdrop" aria-hidden="true" />
      <div className="relative z-10 mx-auto max-w-[1100px] px-4 pb-24 pt-8 md:px-8">
        <header className="min-h-[120px] [&>p]:max-w-3xl">
          <p className="text-[14px] text-atl-steel">Promotions, checked {longDate(CHECKED)}</p>
          <h1 className="mt-2 font-display text-[clamp(2.4rem,6vw,4rem)] font-semibold leading-[1.02] text-atl-ice">Live offers, small print first</h1>
          <p className="mt-4 text-[17px] leading-relaxed text-[#B3C3D6]">
            {codeCount} prop-firm codes and {brokerCount} broker offers verified live on each firm&apos;s own site. Every listing shows who can claim it,
            when it ends and &ldquo;the catch&rdquo; — with zero expired offers left behind.
          </p>
        </header>

        <PromotionsCatalogClient
          checkedAt={longDate(CHECKED)}
          initialToday={TODAY}
          brokers={filteredBrokers}
          props={filteredProps}
        />
      </div>
    </div>
  );
}
