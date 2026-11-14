// Internal-link groups that tie the Learn guides, the landing pages, the tools and the review pages together.
// One place, so a new guide or landing page is linked from everywhere with no edits to the pages that show the links.
import { getGuide } from '@/content/learn';
import type { RelatedGroup } from '@/components/seo/RelatedLinks';

type Land = { regulators: Array<{ slug: string; short: string }>; platforms: Array<{ slug: string; name: string }> };

/** The Learn guide that explains how to check this regulator's licence, when one exists. */
export function licenceGuideFor(regSlug: string): { name: string; href: string } | null {
  const g = getGuide(`check-licence-${regSlug}`);
  return g ? { name: g.title, href: `/learn/${g.slug}/` } : null;
}

/** Links under a Learn guide: the matching regulator page, then the lists and tools the topic leads to. */
export function guideLinks(slug: string, topic: string, land: unknown): RelatedGroup[] {
  const l = land as Land;
  const regSlug = slug.startsWith('check-licence-') ? slug.slice('check-licence-'.length) : '';
  const reg = l.regulators.find((r) => r.slug === regSlug);
  const groups: RelatedGroup[] = [];
  if (reg) groups.push({ heading: 'Brokers with this licence', links: [{ name: `Brokers regulated by ${reg.short}`, href: `/brokers/regulator/${reg.slug}/` }] });
  if (topic === 'Licences') {
    groups.push({ heading: 'Browse', links: [{ name: 'All regulators', href: '/brokers/regulator/' }, { name: 'Brokers by country of licence', href: '/brokers/country/' }, { name: 'Check a broker website', href: '/check/' }, { name: 'Broker Watch', href: '/watch/' }] });
  } else if (topic === 'Safety') {
    groups.push({ heading: 'Tools', links: [{ name: 'Check a broker website', href: '/check/' }, { name: 'Brokers to avoid', href: '/safety/' }, { name: 'Broker Watch', href: '/watch/' }, { name: 'What we checked', href: '/changelog/' }] });
  } else {
    groups.push({ heading: 'Browse brokers', links: [
      ...l.platforms.map((p) => ({ name: `${p.name} brokers`, href: `/brokers/platform/${p.slug}/` })),
      { name: 'By payment method', href: '/brokers/payment/' }, { name: 'By feature', href: '/brokers/feature/' },
    ] });
  }
  groups.push({ heading: 'Next', links: [{ name: 'Find a broker', href: '/finder/' }, { name: 'Compare brokers', href: '/compare/' }, { name: 'All guides', href: '/learn/' }, { name: 'Data report', href: '/report/' }] });
  return groups;
}
