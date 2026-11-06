// /brokers/platform/{platform}/ — operating brokers that list this platform and hold a register-confirmed licence.
// Platform lists are as stated on each broker's profile; the licence check is ours (lib/landing.mjs).
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import LandingPage from '@/components/seo/LandingPage';
import { JsonLd } from '@/components/seo/json-ld';
import { buildMetadata, breadcrumbLd, itemListLd, webPageLd } from '@/lib/seo';
import { brokerPath } from '@/lib/routes';
import { landingData } from '@/lib/landing.mjs';
import { summarize } from '@/lib/landing-summary.mjs';
import siteStats from '@/lib/site-stats.json';

type Plat = { slug: string; name: string; brokers: Array<{ slug: string; name: string }> };

export function generateStaticParams() {
  return (landingData().platforms as Plat[]).map((p) => ({ platform: p.slug }));
}

const find = (slug: string) => (landingData().platforms as Plat[]).find((p) => p.slug === slug);

export function generateMetadata({ params }: { params: { platform: string } }): Metadata {
  const p = find(params.platform);
  if (!p) return { title: 'Platform not found' };
  return buildMetadata({
    path: `/brokers/platform/${p.slug}/`,
    title: `${p.name} Brokers: ${p.brokers.length} Licence-Checked Options`,
    description: `${p.brokers.length} operating forex brokers offering ${p.name}, each with a licence confirmed on a regulator's register: ratings and minimum deposits.`,
    modified: siteStats.checkedAt,
  });
}

export default function PlatformPage({ params }: { params: { platform: string } }) {
  const p = find(params.platform);
  if (!p) notFound();
  const d = landingData();
  const path = `/brokers/platform/${p.slug}/`;
  const title = `${p.name} forex brokers`;
  const others = (d.platforms as Plat[]).filter((x) => x.slug !== p.slug);
  return (
    <>
      <JsonLd data={[
        breadcrumbLd([{ name: 'Brokers', path: '/brokers/' }, { name: 'By platform', path: '/brokers/platform/' }, { name: p.name, path }]),
        webPageLd('CollectionPage', title, path, `Forex brokers that offer ${p.name} and hold a register-confirmed licence.`, siteStats.checkedAt),
        itemListLd(title, path, p.brokers.filter((b) => brokerPath(b.slug)).slice(0, 50).map((b) => ({ name: b.name, path: brokerPath(b.slug) as string }))),
      ]} />
      <LandingPage
        crumbs={[{ name: 'Brokers', href: '/brokers/' }, { name: 'By platform', href: '/brokers/platform/' }, { name: p.name, href: path }]}
        h1={`${p.name} forex brokers`}
        intro={[
          `${p.brokers.length} of the ${d.eligibleBrokers} operating brokers in our registry list ${p.name} on their profile and hold at least one licence we confirmed on a regulator's own register.`,
          `${(summarize(p.brokers, { skip: ['platforms'] }) as string[]).join(' ')} The platform list comes from each broker's own profile and can differ by entity or account type.`,
        ]}
        brokers={p.brokers as never}
        mode="platform"
        checkedAt={null}
        notes={[
          'Sorted by our rating, highest first. Unrated brokers follow, in order of popularity.',
          'Brokers with a regulator warning, a closure or no register-confirmed licence are excluded, even if they offer the platform.',
        ]}
        related={[
          { heading: 'Other platforms', links: others.map((x) => ({ name: `${x.name} (${x.brokers.length})`, href: `/brokers/platform/${x.slug}/` })) },
          { heading: 'Browse by regulator', links: (d.regulators as Array<{ slug: string; short: string }>).slice(0, 12).map((r) => ({ name: r.short, href: `/brokers/regulator/${r.slug}/` })) },
        ]}
      />
    </>
  );
}
