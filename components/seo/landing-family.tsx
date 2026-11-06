// One definition for the detail-style landing families: /brokers/country/, /brokers/payment/, /brokers/feature/.
// Each page lists brokers from lib/landing.mjs (operating, no regulator warning, register-confirmed licence, and the
// stated feature with its source). A page exists only with at least MIN_BROKERS brokers.
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import LandingPage from '@/components/seo/LandingPage';
import LandingHub from '@/components/seo/LandingHub';
import { JsonLd } from '@/components/seo/json-ld';
import { buildMetadata, breadcrumbLd, itemListLd, webPageLd } from '@/lib/seo';
import { brokerPath } from '@/lib/routes';
import { landingData } from '@/lib/landing.mjs';
import { summarize } from '@/lib/landing-summary.mjs';
import siteStats from '@/lib/site-stats.json';

type Item = { slug: string; name: string; brokers: Array<{ slug: string; name: string }> };
type Family = {
  key: 'countries' | 'payments' | 'features';
  base: string; crumb: string; detailHeading: string;
  title: (i: Item) => string; h1: (i: Item) => string; desc: (i: Item) => string;
  intro: (i: Item, eligible: number) => string[]; notes: string[];
  hubTitle: string; hubDesc: string; hubH1: string; hubIntro: string; hubDetail: string;
  other: { heading: string; href: string; label: string };
};

export const FAMILIES: Record<'country' | 'payment' | 'feature', Family> = {
  country: {
    key: 'countries', base: '/brokers/country/', crumb: 'By country of licence', detailHeading: 'Licensed entity',
    title: (i) => `Forex Brokers Licensed in ${i.name}: ${i.brokers.length} Checked`,
    h1: (i) => `Forex brokers licensed in ${i.name}`,
    desc: (i) => `${i.brokers.length} operating forex brokers with a licence issued in ${i.name} that we confirmed on the regulator's register: entities, ratings, minimum deposits.`,
    intro: (i, n) => [`${i.brokers.length} of the ${n} operating brokers in our registry hold a licence issued in ${i.name} that we confirmed on the regulator's own register. This is the country where the licensing regulator sits, not where you live: whether a broker accepts clients from your country is shown on its review.`],
    notes: ['The entity column names the licensed company and its regulator, and links the register entry. One broker group can be licensed in several countries and appears on each page.'],
    hubTitle: 'Forex Brokers by Country of Licence', hubDesc: "Find forex brokers by the country that licenses them. Every licence is confirmed on the regulator's own register.",
    hubH1: 'Forex brokers by country of licence', hubIntro: 'Pick the country whose regulator issued the licence.', hubDetail: 'Country of licence',
    other: { heading: 'Browse by regulator', href: '/brokers/regulator/', label: 'Brokers by regulator' },
  },
  payment: {
    key: 'payments', base: '/brokers/payment/', crumb: 'By payment method', detailHeading: 'Evidence',
    title: (i) => `Forex Brokers That Accept ${i.name}: ${i.brokers.length} Checked`,
    h1: (i) => `Forex brokers that accept ${i.name}`,
    desc: (i) => `${i.brokers.length} operating, licence-checked forex brokers that list ${i.name} as a deposit method, with ratings, minimum deposits and the source for each.`,
    intro: (i, n) => [`${i.brokers.length} of the ${n} operating brokers in our registry hold a register-confirmed licence and list ${i.name} among their deposit methods on a page we saved. Methods differ by country, entity and account, so confirm availability for your region before you deposit.`],
    notes: ['A method is listed only when the broker\'s own payments or funding page names it; the source link is that page. A missing broker may accept it without us having read that page yet.'],
    hubTitle: 'Forex Brokers by Payment Method', hubDesc: 'Find licence-checked forex brokers by deposit method: Skrill, Neteller, PayPal, crypto and bank wire, each sourced.',
    hubH1: 'Forex brokers by payment method', hubIntro: 'Pick a deposit method to see licence-checked brokers that list it.', hubDetail: 'Deposit method as listed by the broker',
    other: { heading: 'Browse by feature', href: '/brokers/feature/', label: 'Brokers by feature' },
  },
  feature: {
    key: 'features', base: '/brokers/feature/', crumb: 'By feature', detailHeading: 'What we recorded',
    title: (i) => `${i.name}: ${i.brokers.length} Licence-Checked Brokers`,
    h1: (i) => `Forex brokers with ${i.name.charAt(0).toLowerCase()}${i.name.slice(1)}`,
    desc: (i) => `${i.brokers.length} operating forex brokers with a register-confirmed licence and ${i.name.toLowerCase()}, with ratings, minimum deposits and sources.`,
    intro: (i, n) => [`${i.brokers.length} of the ${n} operating brokers in our registry hold a register-confirmed licence and have ${i.name.toLowerCase()} on a page we saved or in the account data we recorded. Terms vary by entity and country.`],
    notes: ['Each row shows what we recorded and links the page it came from. A broker we have not read yet may offer the feature without appearing here.'],
    hubTitle: 'Forex Brokers by Feature', hubDesc: 'Islamic accounts, copy trading, ECN and raw-spread accounts and low minimum deposits: licence-checked brokers, each sourced.',
    hubH1: 'Forex brokers by feature', hubIntro: 'Pick a feature to see licence-checked brokers that offer it.', hubDetail: 'Feature as recorded on the broker profile',
    other: { heading: 'Browse by payment method', href: '/brokers/payment/', label: 'Brokers by payment method' },
  },
};

const items = (f: Family) => landingData()[f.key] as Item[];

export const paramsFor = (kind: keyof typeof FAMILIES) => items(FAMILIES[kind]).map((i) => ({ slug: i.slug }));

export function metaFor(kind: keyof typeof FAMILIES, slug: string): Metadata {
  const f = FAMILIES[kind];
  const i = items(f).find((x) => x.slug === slug);
  if (!i) return { title: 'Page not found' };
  return buildMetadata({ path: `${f.base}${i.slug}/`, title: f.title(i), description: f.desc(i), modified: siteStats.checkedAt });
}

export function FamilyPage({ kind, slug }: { kind: keyof typeof FAMILIES; slug: string }) {
  const f = FAMILIES[kind];
  const i = items(f).find((x) => x.slug === slug);
  if (!i) notFound();
  const d = landingData();
  const path = `${f.base}${i.slug}/`;
  const others = items(f).filter((x) => x.slug !== i.slug);
  return (
    <>
      <JsonLd data={[
        breadcrumbLd([{ name: 'Brokers', path: '/brokers/' }, { name: f.crumb, path: f.base }, { name: i.name, path }]),
        webPageLd('CollectionPage', f.h1(i), path, f.desc(i), siteStats.checkedAt),
        itemListLd(f.h1(i), path, i.brokers.filter((b) => brokerPath(b.slug)).slice(0, 50).map((b) => ({ name: b.name, path: brokerPath(b.slug) as string }))),
      ]} />
      <LandingPage
        crumbs={[{ name: 'Brokers', href: '/brokers/' }, { name: f.crumb, href: f.base }, { name: i.name, href: path }]}
        h1={f.h1(i)}
        intro={[...f.intro(i, d.eligibleBrokers), (summarize(i.brokers as never[]) as string[]).join(' ')]}
        brokers={i.brokers as never}
        mode="detail"
        licenceHeading={f.detailHeading}
        checkedAt={null}
        notes={[...f.notes, 'Sorted by our rating, highest first. Unrated brokers follow, in order of popularity.']}
        related={[
          { heading: `More ${f.crumb.toLowerCase()}`, links: others.map((x) => ({ name: `${x.name} (${x.brokers.length})`, href: `${f.base}${x.slug}/` })) },
          { heading: 'Other ways to browse', links: [
            { name: 'By regulator', href: '/brokers/regulator/' }, { name: 'By platform', href: '/brokers/platform/' },
            { name: 'By country', href: '/brokers/country/' }, { name: 'By payment method', href: '/brokers/payment/' }, { name: 'By feature', href: '/brokers/feature/' },
          ] },
        ]}
      />
    </>
  );
}

export function hubMeta(kind: keyof typeof FAMILIES): Metadata {
  const f = FAMILIES[kind];
  return buildMetadata({ path: f.base, title: f.hubTitle, description: f.hubDesc });
}

export function FamilyHub({ kind }: { kind: keyof typeof FAMILIES }) {
  const f = FAMILIES[kind];
  return (
    <LandingHub
      path={f.base}
      crumbName={f.crumb}
      h1={f.hubH1}
      intro={f.hubIntro}
      items={items(f).map((i) => ({ href: `${f.base}${i.slug}/`, name: i.name, detail: f.hubDetail, count: i.brokers.length }))}
      other={f.other}
    />
  );
}
