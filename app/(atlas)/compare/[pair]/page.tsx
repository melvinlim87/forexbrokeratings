// /compare/{a}-vs-{b}/ — head-to-head pages for the most popular eligible brokers (lib/landing.mjs comparePairs).
// The table holds only stored, sourced fields; a field we do not hold reads "Not stated". Pages stay noindex until
// both brokers carry a rating. Plain markup, Atlas page shell classes only.
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/json-ld';
import { buildMetadata, breadcrumbLd, webPageLd } from '@/lib/seo';
import { brokerPath, comparePath } from '@/lib/routes';
import { comparePairs } from '@/lib/landing.mjs';
import siteStats from '@/lib/site-stats.json';

type B = {
  slug: string; name: string; rating: number | null; minDeposit: number | null; platforms: string[]; accountTypes: string[];
  founded: string | null; headquarters: string | null; licences: Array<{ regulator: string; entity: string | null; number: string | null; source: string }>;
};
type Pair = { slug: string; a: B; b: B; thin: boolean };

export const generateStaticParams = () => (comparePairs().pairs as Pair[]).map((p) => ({ pair: p.slug }));
const find = (slug: string) => (comparePairs().pairs as Pair[]).find((p) => p.slug === slug);
const NS = 'Not stated';
const regs = (b: B) => Array.from(new Set(b.licences.map((l) => l.regulator))).join(', ') || NS;

export function generateMetadata({ params }: { params: { pair: string } }): Metadata {
  const p = find(params.pair);
  if (!p) return { title: 'Comparison not found' };
  const r = (b: B) => (b.rating !== null ? ` (${b.rating.toFixed(1)})` : '');
  return buildMetadata({
    path: `/compare/${p.slug}/`,
    title: `${p.a.name} vs ${p.b.name}: Licences, Fees, Rating`,
    description: `${p.a.name}${r(p.a)} vs ${p.b.name}${r(p.b)}: confirmed regulators, minimum deposit, platforms and account types side by side, from checked data.`,
    modified: siteStats.checkedAt,
    noindex: p.thin,
  });
}

export default function PairPage({ params }: { params: { pair: string } }) {
  const p = find(params.pair);
  if (!p) notFound();
  const { a, b } = p;
  const path = `/compare/${p.slug}/`;
  const rows: Array<[string, string, string]> = [
    ['Our rating', a.rating !== null ? `${a.rating.toFixed(1)}/10` : 'Not rated', b.rating !== null ? `${b.rating.toFixed(1)}/10` : 'Not rated'],
    ['Regulators (register-confirmed)', regs(a), regs(b)],
    ['Licensed entities confirmed', String(a.licences.length), String(b.licences.length)],
    ['Minimum deposit', a.minDeposit !== null ? `$${a.minDeposit}` : NS, b.minDeposit !== null ? `$${b.minDeposit}` : NS],
    ['Platforms', a.platforms.join(', ') || NS, b.platforms.join(', ') || NS],
    ['Account types', a.accountTypes.join(', ') || NS, b.accountTypes.join(', ') || NS],
    ['Founded', a.founded ?? NS, b.founded ?? NS],
    ['Headquarters', a.headquarters ?? NS, b.headquarters ?? NS],
  ];
  const title = `${a.name} vs ${b.name}`;
  const others = (comparePairs().pairs as Pair[]).filter((x) => x.slug !== p.slug && (x.a.slug === a.slug || x.b.slug === a.slug || x.a.slug === b.slug || x.b.slug === b.slug)).slice(0, 12);
  const muted = { color: 'var(--ph-text-2)' } as const;
  return (
    <>
      <JsonLd data={[
        breadcrumbLd([{ name: 'Compare', path: '/compare/' }, { name: title, path }]),
        webPageLd('WebPage', title, path, `${title}: licences, minimum deposit, platforms and account types.`, siteStats.checkedAt),
      ]} />
      <div className="relative isolate min-h-screen overflow-hidden">
        <div className="ph-mesh-bg" />
        <div className="relative z-10 mx-auto max-w-[1000px] px-5 pb-24 pt-6 md:px-8">
          <nav aria-label="Breadcrumb" className="mb-8 text-[13px]" style={muted}>
            <ol className="flex flex-wrap items-center gap-1.5">
              <li><Link href="/" className="hover:underline">Home</Link></li>
              <li className="flex items-center gap-1.5"><span aria-hidden>/</span><Link href="/compare/" className="hover:underline">Compare</Link></li>
              <li className="flex items-center gap-1.5"><span aria-hidden>/</span><span aria-current="page">{title}</span></li>
            </ol>
          </nav>
          <h1 className="text-[clamp(1.9rem,4.5vw,3rem)] font-bold leading-[1.1] tracking-[-0.02em]">{title}</h1>
          <p className="mt-4 max-w-3xl text-[16px] leading-relaxed" style={muted}>
            A side-by-side of two operating brokers that each hold at least one licence we confirmed on a regulator&apos;s own register and carry no
            regulator warning. Every figure is stored, checked data; a field we do not hold reads &ldquo;{NS}&rdquo;. Data last checked {siteStats.checkedAt}.
          </p>
          <div className="mt-8 overflow-x-auto rounded-2xl ph-glass">
            <table className="w-full min-w-[560px] border-collapse text-left text-[14px]">
              <thead>
                <tr style={muted}>
                  <th scope="col" className="px-4 py-3 font-medium">&nbsp;</th>
                  <th scope="col" className="px-4 py-3 font-semibold">{brokerPath(a.slug) ? <Link href={brokerPath(a.slug) as string} className="underline">{a.name}</Link> : a.name}</th>
                  <th scope="col" className="px-4 py-3 font-semibold">{brokerPath(b.slug) ? <Link href={brokerPath(b.slug) as string} className="underline">{b.name}</Link> : b.name}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, x, y]) => (
                  <tr key={label} className="border-t border-white/10 align-top">
                    <th scope="row" className="px-4 py-3 font-medium" style={muted}>{label}</th>
                    <td className="px-4 py-3">{x}</td>
                    <td className="px-4 py-3">{y}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-[14px]" style={muted}>
            Read the full reviews: {brokerPath(a.slug) && <Link href={brokerPath(a.slug) as string} className="underline">{a.name} review</Link>}
            {' and '}{brokerPath(b.slug) && <Link href={brokerPath(b.slug) as string} className="underline">{b.name} review</Link>}.
            {' '}Add a third broker in the <Link href={comparePath(a.slug, b.slug)} className="underline">interactive compare tool</Link>.
            {' '}How we rate: <Link href="/methodology/" className="underline">methodology</Link>.
          </p>
          {others.length > 0 && (
            <nav aria-label="Other comparisons" className="mt-10">
              <h2 className="mb-3 text-[18px] font-semibold">Other comparisons</h2>
              <ul className="flex list-none flex-wrap gap-2 p-0 text-[14px]">
                {others.map((o) => (
                  <li key={o.slug}><Link href={`/compare/${o.slug}/`} className="inline-block rounded-full px-3 py-1.5 ph-glass hover:underline">{o.a.name} vs {o.b.name}</Link></li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </div>
    </>
  );
}
