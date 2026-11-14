// "State of forex brokers 2026" (/report/). Owned by the features session.
// Every number comes from components/atlas/features/data/report.json (data-validation/scripts/features/build-features.js).

import { buildMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/seo/json-ld';
import { webPageLd, SITE_ID, ORG_ID } from '@/lib/seo';

import type { Metadata } from 'next';
import ReportBody, { type Report } from '@/components/atlas/features/ReportBody';
import raw from '@/components/atlas/features/data/report.json';
import { brokerPath, PATHS } from '@/lib/routes';

const r = raw as unknown as Report;
const longDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const pc = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);

export const metadata: Metadata = buildMetadata({
  path: '/report/',
  title: 'State of forex brokers 2026: licences, warnings and costs',
  description: `Data report on ${r.totals.brokers} forex brokers: ${pc(r.totals.confirmed, r.totals.licences)}% of ${r.totals.licences} licences confirmed on registers, ${r.warnings.domains.toLocaleString('en-US')} warned domains, Trustpilot scores, deposits and platforms.`,
  type: 'article',
  modified: r.builtAt,
});

export default function ReportPage() {
  return (
    <div className="atlas-root font-atlas">
      <div className="atl-backdrop" aria-hidden="true" />
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'Article', headline: 'State of forex brokers 2026: licences, warnings and costs', dateModified: r.builtAt, datePublished: r.builtAt, mainEntityOfPage: SITE_ID.replace('/#website', '/report/'), author: { '@id': ORG_ID }, publisher: { '@id': ORG_ID }, isPartOf: { '@id': SITE_ID } }} />
      <article className="relative z-10 mx-auto max-w-[1100px] px-4 pb-24 pt-8 md:px-8">
        <header>
          <p className="text-[14px] text-atl-steel">A data report from Forex Broker Ratings, updated {longDate(r.builtAt)}</p>
          <h1 className="mt-2 font-display text-[clamp(2.6rem,7vw,4.6rem)] font-semibold leading-[1] text-atl-ice">State of forex brokers 2026</h1>
          <p className="mt-4 max-w-3xl text-[18px] leading-relaxed text-[#B3C3D6]">
            What {r.totals.brokers.toLocaleString('en-US')} brokers look like when you check them against regulators&apos; registers and
            warning lists instead of taking their word for it: who holds a real licence, who is warned, what traders say, and what it costs to start.
          </p>
        </header>
        <div className="mt-10">
          <ReportBody r={r} links={{ finder: '/finder/', ib: '/ib-programmes/', changelog: '/changelog/', methodology: PATHS.methodology, safety: PATHS.safety, check: PATHS.check, broker: brokerPath }} />
        </div>
      </article>
    </div>
  );
}
