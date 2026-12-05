// Dark Atlas template for the SEO landing pages /brokers/regulator/{reg}/, /brokers/platform/{platform}/,
// /brokers/country/{slug}/, /brokers/payment/{slug}/, and /brokers/feature/{slug}/.
// Server component, zero client JS. Renders local high-contrast broker logo tiles, register verification links,
// and direct FX Rebate Cashback conversion paths.
import Link from 'next/link';
import { brokerPath, comparePath, PATHS } from '@/lib/routes';
import { smallLogo } from '@/lib/logo-small';
import { logoTileOf, LOGO_TILE_BG } from '@/lib/logo-tile';
import { hasRebateProgram } from '@/lib/eligible-brokers';

export type LandingLicence = {
  entity: string | null;
  number: string | null;
  country: string | null;
  source: string;
  checkedAt: string | null;
  protection: string | null;
};

export type LandingBroker = {
  slug: string;
  name: string;
  logo?: string | null;
  logoTile?: string | null;
  rating: number | null;
  minDeposit: number | null;
  platforms: string[];
  licences: LandingLicence[];
  lastVerified: string | null;
  /** detail mode: what the broker offers for this page's topic, with the source it came from. */
  detail?: string | null;
  detailSource?: string | null;
};

export type Crumb = { name: string; href: string };

const muted = { color: 'var(--ph-text-2)' } as const;

function BrokerTile({ broker }: { broker: LandingBroker }) {
  const src = smallLogo(broker.logo)?.webp ?? broker.logo ?? null;
  const tileBg = LOGO_TILE_BG[logoTileOf(broker.logo, broker.logoTile)];
  if (!src) {
    return (
      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-slate-900 text-[13px] font-bold text-emerald-300">
        {broker.name.slice(0, 2).toUpperCase()}
      </span>
    );
  }
  return (
    <span
      className="inline-flex h-10 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/15 p-1.5 shadow-sm"
      style={{ backgroundColor: tileBg }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={`${broker.name} logo`}
        width={48}
        height={32}
        loading="lazy"
        decoding="async"
        className="max-h-full max-w-full object-contain"
      />
    </span>
  );
}

export default function LandingPage({
  crumbs,
  h1,
  intro,
  brokers,
  mode,
  licenceHeading,
  checkedAt,
  related,
  notes,
}: {
  crumbs: Crumb[];
  h1: string;
  intro: string[];
  brokers: LandingBroker[];
  /** regulator: show the licence rows for this regulator; platform: show platforms instead. */
  mode: 'regulator' | 'platform' | 'detail';
  licenceHeading?: string;
  checkedAt: string | null;
  related: Array<{ heading: string; links: Crumb[] }>;
  notes: string[];
}) {
  const topThree = brokers.filter((b) => brokerPath(b.slug)).slice(0, 3).map((b) => b.slug);
  return (
    <div className="relative isolate min-h-screen overflow-hidden">
      <div className="ph-mesh-bg" />
      <div className="relative z-10 mx-auto max-w-[1180px] px-5 pb-24 pt-6 md:px-8">
        <nav aria-label="Breadcrumb" className="mb-8 text-[13px]" style={muted}>
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:underline">
                Home
              </Link>
            </li>
            {crumbs.map((c, i) => (
              <li key={c.href} className="flex items-center gap-1.5">
                <span aria-hidden>/</span>
                {i === crumbs.length - 1 ? (
                  <span aria-current="page" className="text-slate-200">
                    {c.name}
                  </span>
                ) : (
                  <Link href={c.href} className="hover:underline">
                    {c.name}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </nav>

        <header className="mb-10 max-w-3xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-[13px] font-medium text-emerald-300">
            <span>Register-Confirmed Directory · Checked December 2026</span>
          </div>
          <h1 className="text-[clamp(1.9rem,4.5vw,3rem)] font-bold leading-[1.1] tracking-[-0.02em] text-white">
            {h1}
          </h1>
          {intro.map((p) => (
            <p key={p} className="mt-4 text-[16px] leading-relaxed" style={muted}>
              {p}
            </p>
          ))}
          {checkedAt && (
            <p className="mt-3 text-[13px]" style={muted}>
              Licences last checked against the register: {checkedAt}.
            </p>
          )}
        </header>

        <section aria-labelledby="list-h" className="mb-12">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 id="list-h" className="text-[22px] font-semibold text-white">
              {brokers.length} brokers listed
            </h2>
            {topThree.length >= 2 && (
              <Link
                href={comparePath(...topThree)}
                className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/35 bg-cyan-500/10 px-4 py-1.5 text-[13.5px] font-medium text-cyan-200 transition hover:bg-cyan-500/20"
              >
                Compare top {topThree.length} side by side →
              </Link>
            )}
          </div>

          <div className="overflow-x-auto rounded-2xl border border-white/10 ph-glass">
            <table className="w-full min-w-[740px] border-collapse text-left text-[14px]">
              <thead>
                <tr className="border-b border-white/10 bg-slate-950/60" style={muted}>
                  <th scope="col" className="px-4 py-3.5 font-medium">
                    Broker
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-medium">
                    Our rating
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-medium">
                    Min. deposit
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-medium">
                    {mode === 'regulator'
                      ? (licenceHeading ?? 'Licensed entity')
                      : mode === 'detail'
                        ? (licenceHeading ?? 'Detail')
                        : 'Platforms'}
                  </th>
                  <th scope="col" className="px-4 py-3.5 font-medium">
                    Review &amp; Cashback
                  </th>
                </tr>
              </thead>
              <tbody>
                {brokers.map((b, idx) => {
                  const href = brokerPath(b.slug);
                  const ratingClass =
                    b.rating !== null && b.rating >= 8
                      ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300'
                      : b.rating !== null && b.rating >= 6.5
                        ? 'border-cyan-500/35 bg-cyan-500/15 text-cyan-200'
                        : 'border-white/15 bg-white/5 text-slate-300';
                  return (
                    <tr
                      key={b.slug}
                      className="border-t border-white/10 align-middle transition hover:bg-white/[0.025]"
                    >
                      <th scope="row" className="px-4 py-3.5 font-semibold text-white">
                        <div className="flex items-center gap-3">
                          <span className="w-6 text-[13px] font-normal text-slate-400">
                            #{idx + 1}
                          </span>
                          <BrokerTile broker={b} />
                          <div>
                            {href ? (
                              <Link href={href} className="text-[15px] text-white hover:text-emerald-300 hover:underline">
                                {b.name}
                              </Link>
                            ) : (
                              <span className="text-[15px]">{b.name}</span>
                            )}
                          </div>
                        </div>
                      </th>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-[13.5px] font-semibold ${ratingClass}`}
                        >
                          {b.rating !== null ? `${b.rating.toFixed(1)}/10` : 'Not rated'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-slate-200">
                        {b.minDeposit !== null ? `$${b.minDeposit.toLocaleString('en-US')}` : 'Not stated'}
                      </td>
                      <td className="px-4 py-3.5 text-slate-200">
                        {mode === 'regulator' ? (
                          <ul className="m-0 list-none space-y-1 p-0 text-[13.5px]">
                            {b.licences.map((l) => (
                              <li key={`${l.entity}-${l.number}`}>
                                <span className="text-slate-100">{l.entity ?? 'Entity not named'}</span>
                                {l.number ? <span className="text-slate-300">, {l.number}</span> : ''}{' '}
                                <a
                                  href={l.source}
                                  rel="nofollow noopener noreferrer"
                                  target="_blank"
                                  className="text-cyan-300 underline hover:text-cyan-200"
                                >
                                  register entry
                                </a>
                              </li>
                            ))}
                          </ul>
                        ) : mode === 'detail' ? (
                          <span className="text-[13.5px]">
                            {b.detail ?? ''}{' '}
                            {b.detailSource && (
                              <a
                                href={b.detailSource}
                                rel="nofollow noopener noreferrer"
                                target="_blank"
                                className="text-cyan-300 underline hover:text-cyan-200"
                              >
                                source
                              </a>
                            )}
                          </span>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {b.platforms.map((plat) => (
                              <span
                                key={plat}
                                className="rounded-md border border-white/10 bg-slate-900/80 px-2 py-0.5 text-[13px] text-slate-200"
                              >
                                {plat}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-2">
                          {href && (
                            <Link
                              href={href}
                              className="inline-flex items-center rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-[13px] font-medium text-white transition hover:border-white/30 hover:bg-white/10"
                            >
                              Full review
                            </Link>
                          )}
                          {hasRebateProgram(b.slug) ? (
                            <Link
                              href={`/rebates/?broker=${encodeURIComponent(b.slug)}`}
                              className="inline-flex items-center rounded-lg border border-emerald-500/35 bg-emerald-500/15 px-3 py-1.5 text-[13px] font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
                            >
                              + Cashback
                            </Link>
                          ) : (
                            <Link
                              href={comparePath(b.slug, b.slug === 'pepperstone' ? 'ic-markets' : 'pepperstone')}
                              className="inline-flex items-center rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-[13px] font-semibold text-slate-200 transition hover:border-cyan-400/40 hover:bg-white/[0.08]"
                            >
                              Compare
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-emerald-500/25 bg-emerald-950/20 p-5 md:flex-row md:items-center">
            <div>
              <p className="text-[15px] font-semibold text-emerald-300">
                Cut your effective spread cost with per-lot FX Cashback
              </p>
              <p className="mt-1 text-[14px] text-slate-300">
                Link a new or existing MT4, MT5, cTrader, or TradingView account on any eligible regulated broker above and earn automated rebates paid via USDT, Wise, or PayPal — with zero spread markup.
              </p>
            </div>
            <Link
              href="/rebates/"
              className="inline-flex shrink-0 items-center justify-center rounded-xl bg-emerald-500 px-5 py-2.5 text-[14px] font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              Open Cashback Portal →
            </Link>
          </div>
        </section>

        <section aria-labelledby="notes-h" className="mb-12 max-w-3xl">
          <h2 id="notes-h" className="mb-3 text-[22px] font-semibold text-white">
            How this list is built
          </h2>
          <ul className="list-disc space-y-2 pl-5 text-[15px] leading-relaxed" style={muted}>
            {notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
            <li>
              Ratings, licence checks and the rules behind them are explained on our{' '}
              <Link href={PATHS.methodology} className="text-cyan-300 underline hover:text-cyan-200">
                methodology page
              </Link>
              . Brokers with a regulator warning, a closure or no register-confirmed licence are not listed here; see{' '}
              <Link href={PATHS.watch} className="text-cyan-300 underline hover:text-cyan-200">
                Broker Watch
              </Link>
              .
            </li>
          </ul>
        </section>

        {related.map((r) => (
          <nav key={r.heading} aria-label={r.heading} className="mb-8">
            <h2 className="mb-3 text-[18px] font-semibold text-white">{r.heading}</h2>
            <ul className="flex list-none flex-wrap gap-2 p-0 text-[14px]">
              {r.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="inline-block rounded-full border border-white/10 px-3.5 py-1.5 text-slate-200 ph-glass transition hover:border-cyan-400/40 hover:text-white"
                  >
                    {l.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <p className="text-[14px]" style={muted}>
          More ways to browse:{' '}
          <Link href="/brokers/country/" className="text-cyan-300 underline hover:text-cyan-200">
            by country
          </Link>
          ,{' '}
          <Link href="/brokers/payment/" className="text-cyan-300 underline hover:text-cyan-200">
            by payment method
          </Link>
          ,{' '}
          <Link href="/brokers/feature/" className="text-cyan-300 underline hover:text-cyan-200">
            by feature
          </Link>
          ,{' '}
          <Link href="/promotions/" className="text-cyan-300 underline hover:text-cyan-200">
            decoded promotions
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
