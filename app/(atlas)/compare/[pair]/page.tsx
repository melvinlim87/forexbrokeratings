// /compare/{a}-vs-{b}/ — head-to-head pages for the most popular eligible brokers (lib/landing.mjs comparePairs).
// The table holds only stored, sourced fields; a field we do not hold reads "Not stated". Pages stay noindex until
// both brokers carry a rating. Dark Atlas layout with local high-contrast logos and FX Cashback conversion links.
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/json-ld';
import { buildMetadata, breadcrumbLd, webPageLd } from '@/lib/seo';
import { brokerPath, comparePath } from '@/lib/routes';
import { comparePairs } from '@/lib/landing.mjs';
import { smallLogo } from '@/lib/logo-small';
import { logoTileOf, LOGO_TILE_BG } from '@/lib/logo-tile';
import siteStats from '@/lib/site-stats.json';

type B = {
  slug: string;
  name: string;
  logo?: string | null;
  logoTile?: string | null;
  rating: number | null;
  minDeposit: number | null;
  platforms: string[];
  accountTypes: string[];
  founded: string | null;
  headquarters: string | null;
  avgSpreadEurUsd?: number | null;
  commissionRt?: number | null;
  executionType?: string | null;
  maxRebate?: number | null;
  licences: Array<{ regulator: string; entity: string | null; number: string | null; source: string }>;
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

function CompareBrokerCard({ broker }: { broker: B }) {
  const src = smallLogo(broker.logo)?.webp ?? broker.logo ?? null;
  const tileBg = LOGO_TILE_BG[logoTileOf(broker.logo, broker.logoTile)];
  const reviewHref = brokerPath(broker.slug);
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-white/10 p-5 ph-glass">
      <div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            {src ? (
              <span
                className="inline-flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/15 p-1.5 shadow-sm"
                style={{ backgroundColor: tileBg }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={`${broker.name} logo`}
                  width={56}
                  height={36}
                  className="max-h-full max-w-full object-contain"
                />
              </span>
            ) : (
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-slate-900 text-[14px] font-bold text-emerald-300">
                {broker.name.slice(0, 2).toUpperCase()}
              </span>
            )}
            <div>
              <h2 className="text-[19px] font-bold text-white">{broker.name}</h2>
              <p className="text-[13px] text-slate-300">
                {broker.licences.length} register-confirmed {broker.licences.length === 1 ? 'entity' : 'entities'}
              </p>
            </div>
          </div>
          <span className="inline-flex items-center rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3 py-1.5 text-[15px] font-bold text-emerald-300">
            {broker.rating !== null ? `${broker.rating.toFixed(1)}/10` : 'Unrated'}
          </span>
        </div>
        <p className="mt-4 text-[13.5px] leading-relaxed text-slate-300">
          <strong className="text-slate-100">Confirmed regulators:</strong> {regs(broker)}
        </p>
      </div>
      <div className="mt-5 flex flex-wrap gap-2.5">
        {reviewHref && (
          <Link
            href={reviewHref}
            className="inline-flex items-center rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-[13.5px] font-medium text-white transition hover:border-white/30 hover:bg-white/10"
          >
            Read {broker.name} review
          </Link>
        )}
        {typeof broker.maxRebate === 'number' && broker.maxRebate > 0 && (
          <Link
            href={`/rebates/?broker=${encodeURIComponent(broker.slug)}`}
            className="inline-flex items-center rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3.5 py-2 text-[13.5px] font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
          >
            + Activate FX Cashback
          </Link>
        )}
      </div>
    </div>
  );
}

export default function PairPage({ params }: { params: { pair: string } }) {
  const p = find(params.pair);
  if (!p) notFound();
  const { a, b } = p;
  const path = `/compare/${p.slug}/`;
  const fmtDep = (d: number | null) => (d === null ? NS : d === 0 ? '$0 (No minimum)' : `$${d.toLocaleString('en-US')}`);
  const fmtSpread = (s: number | null | undefined) => (typeof s === 'number' ? `${s.toFixed(2)} pips` : NS);
  const fmtComm = (c: number | null | undefined) => (typeof c === 'number' ? (c === 0 ? '$0 (Spread-only)' : `$${c.toFixed(2)}/lot RT`) : NS);
  const win = (va: number | null | undefined, vb: number | null | undefined, lowerBetter = false): 'a' | 'b' | null => {
    if (va == null || vb == null || va === vb) return null;
    return lowerBetter ? (va < vb ? 'a' : 'b') : (va > vb ? 'a' : 'b');
  };
  const rows: Array<[string, string, string, 'a' | 'b' | null]> = [
    ['Our rating', a.rating !== null ? `${a.rating.toFixed(1)}/10` : 'Not rated', b.rating !== null ? `${b.rating.toFixed(1)}/10` : 'Not rated', win(a.rating, b.rating)],
    ['Regulators (register-confirmed)', regs(a), regs(b), win(a.licences.length, b.licences.length)],
    ['Licensed entities confirmed', String(a.licences.length), String(b.licences.length), win(a.licences.length, b.licences.length)],
    ['Minimum deposit', fmtDep(a.minDeposit), fmtDep(b.minDeposit), win(a.minDeposit, b.minDeposit, true)],
    ['EUR/USD avg spread', fmtSpread(a.avgSpreadEurUsd), fmtSpread(b.avgSpreadEurUsd), win(a.avgSpreadEurUsd, b.avgSpreadEurUsd, true)],
    ['Round-turn commission', fmtComm(a.commissionRt), fmtComm(b.commissionRt), win(a.commissionRt, b.commissionRt, true)],
    ['Execution model', a.executionType || NS, b.executionType || NS, null],
    ['Max IB Cashback', a.maxRebate && a.maxRebate > 0 ? `Up to $${a.maxRebate.toFixed(2)}/lot` : 'None', b.maxRebate && b.maxRebate > 0 ? `Up to $${b.maxRebate.toFixed(2)}/lot` : 'None', win(a.maxRebate, b.maxRebate)],
    ['Platforms', a.platforms.join(', ') || NS, b.platforms.join(', ') || NS, win(a.platforms.length, b.platforms.length)],
    ['Account types', a.accountTypes.join(', ') || NS, b.accountTypes.join(', ') || NS, null],
    ['Founded', a.founded ?? NS, b.founded ?? NS, null],
    ['Headquarters', a.headquarters ?? NS, b.headquarters ?? NS, null],
  ];
  const title = `${a.name} vs ${b.name}`;
  const others = (comparePairs().pairs as Pair[])
    .filter((x) => x.slug !== p.slug && (x.a.slug === a.slug || x.b.slug === a.slug || x.a.slug === b.slug || x.b.slug === b.slug))
    .slice(0, 12);
  const muted = { color: 'var(--ph-text-2)' } as const;
  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd([
            { name: 'Compare', path: '/compare/' },
            { name: title, path },
          ]),
          webPageLd('WebPage', title, path, `${title}: licences, minimum deposit, platforms and account types.`, siteStats.checkedAt),
        ]}
      />
      <div className="relative isolate min-h-screen overflow-hidden">
        <div className="ph-mesh-bg" />
        <div className="relative z-10 mx-auto max-w-[1060px] px-5 pb-24 pt-6 md:px-8">
          <nav aria-label="Breadcrumb" className="mb-8 text-[13px]" style={muted}>
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                <Link href="/" className="hover:underline">
                  Home
                </Link>
              </li>
              <li className="flex items-center gap-1.5">
                <span aria-hidden>/</span>
                <Link href="/compare/" className="hover:underline">
                  Compare
                </Link>
              </li>
              <li className="flex items-center gap-1.5">
                <span aria-hidden>/</span>
                <span aria-current="page" className="text-slate-200">
                  {title}
                </span>
              </li>
            </ol>
          </nav>

          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-[13px] font-medium text-cyan-200">
            <span>Head-to-Head Verification · Checked {siteStats.checkedAt}</span>
          </div>
          <h1 className="text-[clamp(1.9rem,4.5vw,3rem)] font-bold leading-[1.1] tracking-[-0.02em] text-white">
            {title}
          </h1>
          <p className="mt-4 max-w-3xl text-[16px] leading-relaxed" style={muted}>
            A side-by-side comparison of two operating brokers that each hold at least one licence confirmed on a regulator&apos;s own register and carry no
            regulator warning. Every figure is stored, checked data; a field we do not hold reads &ldquo;{NS}&rdquo;.
          </p>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <CompareBrokerCard broker={a} />
            <CompareBrokerCard broker={b} />
          </div>

          <div className="mt-8 overflow-x-auto rounded-2xl border border-white/10 ph-glass">
            <table className="w-full min-w-[580px] border-collapse text-left text-[14px]">
              <thead>
                <tr className="border-b border-white/10 bg-slate-950/60" style={muted}>
                  <th scope="col" className="px-4 py-3.5 font-medium">
                    Metric
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-semibold text-white">
                    {brokerPath(a.slug) ? (
                      <Link href={brokerPath(a.slug) as string} className="hover:text-emerald-300 hover:underline">
                        {a.name}
                      </Link>
                    ) : (
                      a.name
                    )}
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-semibold text-white">
                    {brokerPath(b.slug) ? (
                      <Link href={brokerPath(b.slug) as string} className="hover:text-emerald-300 hover:underline">
                        {b.name}
                      </Link>
                    ) : (
                      b.name
                    )}
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, x, y, winner]) => (
                  <tr key={label} className="border-t border-white/10 align-top">
                    <th scope="row" className="px-4 py-3.5 font-medium" style={muted}>
                      {label}
                    </th>
                    <td className={`px-4 py-3.5 ${winner === 'a' ? 'font-semibold text-emerald-300' : 'text-slate-100'}`}>
                      {x}
                      {winner === 'a' && <span className="ml-2 inline-block rounded border border-emerald-500/40 bg-emerald-500/15 px-1.5 py-0.5 text-[13px] font-medium text-emerald-300">Edge</span>}
                    </td>
                    <td className={`px-4 py-3.5 ${winner === 'b' ? 'font-semibold text-emerald-300' : 'text-slate-100'}`}>
                      {y}
                      {winner === 'b' && <span className="ml-2 inline-block rounded border border-emerald-500/40 bg-emerald-500/15 px-1.5 py-0.5 text-[13px] font-medium text-emerald-300">Edge</span>}
                    </td>
                  </tr>
                ))}
                <tr className="border-t border-white/10 align-top bg-emerald-950/15">
                  <th scope="row" className="px-4 py-3.5 font-medium text-emerald-300">
                    Per-lot FX Cashback
                  </th>
                  <td className="px-4 py-3.5">
                    <Link
                      href={`/rebates/?broker=${encodeURIComponent(a.slug)}`}
                      className="text-emerald-300 underline hover:text-emerald-200"
                    >
                      Estimate {a.name} rebates →
                    </Link>
                  </td>
                  <td className="px-4 py-3.5">
                    <Link
                      href={`/rebates/?broker=${encodeURIComponent(b.slug)}`}
                      className="text-emerald-300 underline hover:text-emerald-200"
                    >
                      Estimate {b.name} rebates →
                    </Link>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-900/50 px-5 py-4 text-[14px]" style={muted}>
            <span>
              Want to add a third broker or customize account tiers? Open the{' '}
              <Link href={comparePath(a.slug, b.slug)} className="text-cyan-300 underline hover:text-cyan-200">
                interactive 3-way compare matrix
              </Link>
              .
            </span>
            <Link href="/methodology/" className="text-cyan-300 underline hover:text-cyan-200">
              How we test &amp; rate →
            </Link>
          </div>

          {others.length > 0 && (
            <nav aria-label="Other comparisons" className="mt-10">
              <h2 className="mb-3 text-[18px] font-semibold text-white">Other head-to-head comparisons</h2>
              <ul className="flex list-none flex-wrap gap-2 p-0 text-[14px]">
                {others.map((o) => (
                  <li key={o.slug}>
                    <Link
                      href={`/compare/${o.slug}/`}
                      className="inline-block rounded-full border border-white/10 px-3.5 py-1.5 text-slate-200 ph-glass transition hover:border-cyan-400/40 hover:text-white"
                    >
                      {o.a.name} vs {o.b.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </div>
    </>
  );
}
