// Broker finder (/finder/). Owned by the features session. Data: components/atlas/features/data/finder.json,
// built by data-validation/scripts/features/build-features.js from the verified dataset.

import { buildMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/seo/json-ld';
import { webPageLd, SITE_ID, ORG_ID } from '@/lib/seo';

import type { Metadata } from 'next';
import Link from 'next/link';
import FinderClient, { type FinderData } from '@/components/atlas/features/FinderClient';
import raw from '@/components/atlas/features/data/finder.json';
import generatedBrokersJson from '@/app/preview-hero/_data/generated/brokers.json';
import { brokerPath } from '@/lib/routes';

const data = raw as unknown as FinderData;
const longDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export const metadata: Metadata = buildMetadata({
  path: '/finder/',
  title: 'Forex broker finder: a shortlist in six questions',
  description: `Answer six questions and get a ranked shortlist from ${data.brokers.length} operating forex brokers with no regulator warning, matched on licences, platforms, deposits and payments we checked.`,
});

export default function FinderPage() {
  const hrefs: Record<string, string> = {};
  const logos: Record<string, string> = {};
  const logoMap = new Map(
    ((generatedBrokersJson as unknown as { brokers: Array<{ slug: string; logo: string | null }> }).brokers ?? [])
      .filter((b) => b.logo)
      .map((b) => [b.slug, b.logo as string]),
  );
  for (const b of data.brokers) {
    const h = brokerPath(b.s);
    if (h) hrefs[b.s] = h;
    const lg = logoMap.get(b.s);
    if (lg) logos[b.s] = lg;
  }
  return (
    <div className="atlas-root font-atlas">
      <div className="atl-backdrop" aria-hidden="true" />
      <JsonLd data={webPageLd('WebPage', 'Forex broker finder', '/finder/', 'Answer six questions and get a ranked shortlist of operating forex brokers with no regulator warning.')} />
      <div className="relative z-10 mx-auto max-w-[1100px] px-4 pb-24 pt-8 md:px-8">
        <header>
          <p className="text-[14px] text-atl-steel">Broker finder, data checked up to {longDate(data.builtAt)}</p>
          <h1 className="mt-2 font-display text-[clamp(2.4rem,6vw,4rem)] font-semibold leading-[1.02] text-atl-ice">Find a broker that fits you</h1>
          <p className="mt-4 max-w-3xl text-[17px] leading-relaxed text-[#B3C3D6]">
            Six quick questions. We rank only operating brokers with no regulator warning, using licences we confirmed on
            regulators&apos; registers and facts read on each broker&apos;s own site. Where we have not checked something yet, we say so.
          </p>
        </header>
        <div className="mt-8">
          <FinderClient data={data} hrefs={hrefs} logos={logos} compareBase="/compare/" />
        </div>
        <section aria-labelledby="how-title" className="mt-14 grid grid-cols-1 gap-8 border-t border-atl-line pt-10 md:grid-cols-[1fr_2fr]">
          <h2 id="how-title" className="font-display text-[28px] font-semibold leading-tight text-atl-ice">How the shortlist is ranked</h2>
          <ul className="space-y-3 text-[15px] leading-relaxed text-[#B3C3D6]">
            <li><span className="text-atl-ice">Licence where you live first.</span> A licence we confirmed on your own regulator&apos;s register counts most; for EU and EEA residents, any EU licence counts. A licence the broker only claims counts for little.</li>
            <li><span className="text-atl-ice">Your answers next.</span> A broker whose checked facts rule it out (a deposit above your budget, a platform it does not offer, a country it refuses) is left out. If we have not checked a fact yet, the broker stays in but ranks lower and is marked &ldquo;not checked yet&rdquo;.</li>
            <li><span className="text-atl-ice">Then our rating.</span> Ties go to the higher-rated broker. Experience only changes the order. Nothing here is paid placement, and this is not financial advice.</li>
            <li>Want the full picture first? See <Link href="/safety/" className="atl-link">brokers to avoid</Link>, the <Link href="/report/" className="atl-link">State of forex brokers 2026</Link> report or <Link href="/methodology/" className="atl-link">how we verify</Link>.</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
