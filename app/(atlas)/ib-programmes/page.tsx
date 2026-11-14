// IB programmes directory (/ib-programmes/). Owned by the features session.
// Data: components/atlas/features/data/ib.json (data-validation/scripts/features/build-features.js).

import { buildMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/seo/json-ld';
import { webPageLd, SITE_ID, ORG_ID } from '@/lib/seo';

import type { Metadata } from 'next';
import Link from 'next/link';
import IbDirectory, { type IbRow } from '@/components/atlas/features/IbDirectory';
import IbExplainer from '@/components/atlas/features/IbExplainer';
import raw from '@/components/atlas/features/data/ib.json';
import generatedBrokersJson from '@/app/preview-hero/_data/generated/brokers.json';
import { brokerPath } from '@/lib/routes';

const data = raw as unknown as { builtAt: string; brokers: IbRow[] };
const longDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const published = data.brokers.filter((b) => b.published === true).length;

export const metadata: Metadata = buildMetadata({
  path: '/ib-programmes/',
  title: `Forex IB and affiliate programmes: ${data.brokers.length} brokers compared`,
  description: `IB, CPA and revenue-share programmes of ${data.brokers.length} forex brokers, with the rates ${published} of them publish, their conditions and official partner pages, each checked and dated.`,
});

export default function IbProgrammesPage() {
  const hrefs: Record<string, string> = {};
  const logos: Record<string, string> = {};
  const brokerLogoMap = new Map(
    ((generatedBrokersJson as unknown as { brokers: Array<{ slug: string; logo: string | null }> }).brokers ?? [])
      .filter((b) => b.logo)
      .map((b) => [b.slug, b.logo as string]),
  );
  for (const b of data.brokers) {
    const h = brokerPath(b.s);
    if (h) hrefs[b.s] = h;
    const lg = brokerLogoMap.get(b.s);
    if (lg) logos[b.s] = lg;
  }
  return (
    <div className="atlas-root font-atlas">
      <div className="atl-backdrop" aria-hidden="true" />
      <JsonLd data={webPageLd('CollectionPage', 'Forex IB and affiliate programmes compared', '/ib-programmes/', 'IB, CPA and revenue-share programmes of forex brokers, with the published rates, conditions and official partner pages.')} />
      <div className="relative z-10 mx-auto max-w-[1180px] px-4 pb-24 pt-8 md:px-8">
        <header>
          <p className="text-[14px] text-atl-steel">IB programmes, checked up to {longDate(data.builtAt)}</p>
          <h1 className="mt-2 font-display text-[clamp(2.4rem,6vw,4rem)] font-semibold leading-[1.02] text-atl-ice">Broker IB and affiliate programmes</h1>
          <p className="mt-4 max-w-3xl text-[17px] leading-relaxed text-[#B3C3D6]">
            What {data.brokers.length} brokers offer partners, read on each broker&apos;s own partner page: the programme types,
            the rates where they are published ({published} brokers publish some), the conditions and the official link.
            We do not show rates a broker has not published.
          </p>
        </header>
        <div className="mt-8">
          <IbDirectory rows={data.brokers} hrefs={hrefs} logos={logos} />
        </div>
        <div className="mt-16 border-t border-atl-line pt-10">
          <IbExplainer />
        </div>
        <p className="mt-10 text-[14px] text-atl-steel">
          Looking for cashback as a trader instead? Activate per-lot rebates in the <Link href="/rebates/" className="atl-link">FX Cashback Portal</Link> or browse <Link href="/promotions/" className="atl-link">live promotions and codes</Link>. How common each
          model is across the market is in the <Link href="/report/#ib" className="atl-link">State of forex brokers 2026</Link> report.
        </p>
      </div>
    </div>
  );
}
