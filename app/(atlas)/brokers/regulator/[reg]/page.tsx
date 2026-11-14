// /brokers/regulator/{reg}/ — brokers holding a licence from this regulator, confirmed on the regulator's own register.
// Built from lib/landing.mjs (stored, sourced data only). A page exists only for regulators with enough brokers.
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import LandingPage from '@/components/seo/LandingPage';
import { JsonLd } from '@/components/seo/json-ld';
import { buildMetadata, breadcrumbLd, itemListLd, webPageLd } from '@/lib/seo';
import { brokerPath } from '@/lib/routes';
import { landingData } from '@/lib/landing.mjs';
import { summarize } from '@/lib/landing-summary.mjs';
import { licenceGuideFor } from '@/lib/seo-links';
import siteStats from '@/lib/site-stats.json';

type Reg = { slug: string; short: string; full: string; country: string | null; brokers: Array<{ slug: string; name: string; rating: number | null; licences: Array<{ checkedAt: string | null }> }> };

export function generateStaticParams() {
  return (landingData().regulators as Reg[]).map((r) => ({ reg: r.slug }));
}

const find = (slug: string) => (landingData().regulators as Reg[]).find((r) => r.slug === slug);
const newest = (r: Reg): string =>
  r.brokers.flatMap((b) => b.licences.map((l) => l.checkedAt)).filter((x): x is string => !!x).sort().pop() ?? siteStats.checkedAt;

export function generateMetadata({ params }: { params: { reg: string } }): Metadata {
  const r = find(params.reg);
  if (!r) return { title: 'Regulator not found' };
  return buildMetadata({
    path: `/brokers/regulator/${r.slug}/`,
    title: `Brokers Regulated by ${r.short}: ${r.brokers.length} Register-Checked`,
    description: `${r.brokers.length} forex brokers with an ${r.short} licence confirmed on the regulator's own register: our ratings, licensed entities and minimum deposits.`,
    modified: newest(r),
  });
}

export default function RegulatorPage({ params }: { params: { reg: string } }) {
  const r = find(params.reg);
  if (!r) notFound();
  const d = landingData();
  const path = `/brokers/regulator/${r.slug}/`;
  const rated = r.brokers.filter((b) => b.rating !== null).length;
  const others = (d.regulators as Reg[]).filter((x) => x.slug !== r.slug);
  const title = `Brokers regulated by ${r.short}`;
  const checked = newest(r);
  return (
    <>
      <JsonLd data={[
        breadcrumbLd([{ name: 'Brokers', path: '/brokers/' }, { name: 'By regulator', path: '/brokers/regulator/' }, { name: r.short, path }]),
        webPageLd('CollectionPage', title, path, `Forex brokers with an ${r.short} licence confirmed on the regulator's register.`, checked),
        itemListLd(title, path, r.brokers.filter((b) => brokerPath(b.slug)).slice(0, 50).map((b) => ({ name: b.name, path: brokerPath(b.slug) as string }))),
      ]} />
      <LandingPage
        crumbs={[{ name: 'Brokers', href: '/brokers/' }, { name: 'By regulator', href: '/brokers/regulator/' }, { name: r.short, href: path }]}
        h1={`${title}${r.full !== r.short ? ` (${r.full})` : ''}`}
        intro={[
          `${r.brokers.length} of the ${d.eligibleBrokers} operating brokers in our registry hold a licence from ${r.full}${r.country ? ` (${r.country})` : ''} that we confirmed on the regulator's own register.`,
          `${(summarize(r.brokers, { skip: ['licences'] }) as string[]).join(' ')} A licence is listed only when the register entry itself shows it; a licence a broker only claims on its own site is left off.`,
        ]}
        brokers={r.brokers as never}
        mode="regulator"
        licenceHeading={`${r.short} licensed entity`}
        checkedAt={checked}
        notes={[
          `Each row links to the ${r.short} register entry we checked. One broker group can hold several entities; only the ${r.short} ones are shown here.`,
          'Sorted by our rating, highest first. Unrated brokers follow, in order of popularity.',
        ]}
        related={[
          { heading: 'Other regulators', links: others.map((x) => ({ name: `${x.short} (${x.brokers.length})`, href: `/brokers/regulator/${x.slug}/` })) },
          { heading: 'Learn', links: [...(licenceGuideFor(r.slug) ? [licenceGuideFor(r.slug) as { name: string; href: string }] : []), { name: 'All guides', href: '/learn/' }, { name: 'Find a broker', href: '/finder/' }, { name: 'IB programmes', href: '/ib-programmes/' }] },
          { heading: 'Browse by platform', links: (d.platforms as Array<{ slug: string; name: string }>).map((p) => ({ name: p.name, href: `/brokers/platform/${p.slug}/` })) },
        ]}
      />
    </>
  );
}
