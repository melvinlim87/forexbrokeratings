// "What we checked" (/changelog/). Owned by the features session.
// Data: components/atlas/features/data/changelog.json (data-validation/scripts/features/build-features.js).

import { buildMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/seo/json-ld';
import { webPageLd, SITE_ID, ORG_ID } from '@/lib/seo';

import type { Metadata } from 'next';
import Link from 'next/link';
import ChangelogClient, { type LogEntry } from '@/components/atlas/features/ChangelogClient';
import raw from '@/components/atlas/features/data/changelog.json';
import { brokerPath } from '@/lib/routes';

const data = raw as unknown as { builtAt: string; entries: LogEntry[] };
const longDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export const metadata: Metadata = buildMetadata({
  path: '/changelog/',
  title: 'What we checked: dated log of licence and warning changes',
  description: `A dated log of what we checked on forex brokers: licence status changes, regulator warnings, new brokers and data refreshes. ${data.entries.length} entries, latest ${longDate(data.builtAt)}.`,
});

export default function ChangelogPage() {
  const hrefs: Record<string, string> = {};
  for (const e of data.entries) for (const it of e.items ?? []) if (it.s && !hrefs[it.s]) { const h = brokerPath(it.s); if (h) hrefs[it.s] = h; }
  return (
    <div className="atlas-root font-atlas">
      <div className="atl-backdrop" aria-hidden="true" />
      <JsonLd data={webPageLd('CollectionPage', 'What we checked: dated log of licence and warning changes', '/changelog/', 'A dated log of what we checked on forex brokers: licence status changes, regulator warnings, new brokers and data refreshes.', data.builtAt)} />
      <div className="relative z-10 mx-auto max-w-[960px] px-4 pb-24 pt-8 md:px-8">
        <header>
          <p className="text-[14px] text-atl-steel">Updated {longDate(data.builtAt)}</p>
          <h1 className="mt-2 font-display text-[clamp(2.4rem,6vw,4rem)] font-semibold leading-[1.02] text-atl-ice">What we checked</h1>
          <p className="mt-4 max-w-3xl text-[17px] leading-relaxed text-[#B3C3D6]">
            Every licence check, warning, new broker and data refresh, by date. Licence and warning dates are the day we read the
            register or the day the regulator published; company news is dated by the report we link to.
          </p>
        </header>
        <div className="mt-8">
          <ChangelogClient entries={data.entries} hrefs={hrefs} />
        </div>
        <p className="mt-14 border-t border-atl-line pt-6 text-[14px] text-atl-steel">
          The figures behind these checks are in the <Link href="/report/" className="atl-link">State of forex brokers 2026</Link> report.
          Follow new entries with the <a href="/changelog/feed.xml" className="atl-link">RSS feed</a>. Spotted something out of date? Tell us through the <Link href="/about/" className="atl-link">about page</Link>.
        </p>
      </div>
    </div>
  );
}
