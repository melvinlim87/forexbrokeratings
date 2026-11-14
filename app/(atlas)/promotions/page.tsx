// Live promotions: broker offers and prop-firm codes that were live on the firm's
// own site on the check date, with who can claim them and when they end.
// Data: lib/live-offers.json (data-validation/research-v3/build-v3.js).

import { buildMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
import Link from 'next/link';
import offers from '@/lib/live-offers.json';
import CopyCode from './CopyCode';
import { BrokerLogo } from '@/app/preview-hero/_components/BrokerLogo';
import { brokerPath, firmPath } from '@/lib/routes';

type BP = { title: string; type: string; details: string; eligibility: string; minDeposit: string | null; until: string | null; terms: string; source: string | null; partial: boolean };
type BO = { slug: string; name: string; rating: number | null; page: boolean; promos: BP[] };
type PC = { code: string; discount: string; appliesTo: string; until: string | null; source: string | null };
type PO = { slug: string; name: string; rating: number | null; codes: PC[]; sales: { title: string; details: string; until: string | null; source: string | null }[] };
const raw = offers as unknown as { checkedAt: string; brokers: BO[]; props: PO[] };

// The check date, and "today": the day the page was built or served, never earlier than the check.
const CHECKED = raw.checkedAt;
const NOW = new Date().toISOString().slice(0, 10);
const TODAY = NOW > CHECKED ? NOW : CHECKED;
// An offer whose stated end date has passed is no longer live: leave it out everywhere on the page.
const live = (until: string | null) => !until || until >= TODAY;
const data = {
  checkedAt: CHECKED,
  brokers: raw.brokers.map((b) => ({ ...b, promos: b.promos.filter((p) => live(p.until)) })).filter((b) => b.promos.length),
  props: raw.props.map((f) => ({ ...f, codes: f.codes.filter((c) => live(c.until)), sales: f.sales.filter((x) => live(x.until)) })),
};
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const short = (iso: string) => `${Number(iso.slice(8, 10))} ${MON[Number(iso.slice(5, 7)) - 1]}${iso.slice(0, 4) !== TODAY.slice(0, 4) ? ` ${iso.slice(0, 4)}` : ''}`;
const longDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const daysLeft = (iso: string) => Math.round((Date.parse(`${iso}T00:00:00Z`) - Date.parse(`${TODAY}T00:00:00Z`)) / 86400000);
const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return 'source'; } };
const TYPE: Record<string, string> = {
  'deposit-bonus': 'Deposit bonus', cashback: 'Cashback', contest: 'Contest', 'no-deposit': 'No-deposit bonus', rebate: 'Rebate',
  loyalty: 'Loyalty', refer: 'Refer a friend', other: 'Offer',
};
const BONUS = new Set(['deposit-bonus', 'no-deposit']);

const brokerCount = data.brokers.reduce((n, b) => n + b.promos.length, 0);
const codeCount = data.props.reduce((n, f) => n + f.codes.length, 0);

const ending = [
  ...data.props.flatMap((f) => f.codes.filter((c) => c.until).map((c) => ({ until: c.until!, label: `${f.name} ${c.code}`, sub: c.discount, href: '#props' }))),
  ...data.brokers.flatMap((b) => b.promos.filter((p) => p.until).map((p) => ({ until: p.until!, label: b.name, sub: p.title, href: `#b-${b.slug}` }))),
].filter((x) => daysLeft(x.until) <= 21).sort((a, b) => a.until.localeCompare(b.until)).slice(0, 8);

export const metadata: Metadata = buildMetadata({
  path: '/promotions/',
  title: 'Forex Broker Bonuses and Prop Firm Discount Codes',
  description: `${codeCount} live prop-firm codes and ${brokerCount} broker offers, each seen on the firm's own site. Expired and unconfirmed offers removed.`,
});

export default function PromotionsPage() {
  return (
    <div className="atlas-root font-atlas">
      <div className="atl-backdrop" aria-hidden="true" />
      <div className="relative z-10 mx-auto max-w-[1100px] px-4 pb-24 pt-8 md:px-8">
        <header className="[&>p]:max-w-3xl">
          <p className="text-[14px] text-atl-steel">Promotions, checked {longDate(CHECKED)}</p>
          <h1 className="mt-2 font-display text-[clamp(2.4rem,6vw,4rem)] font-semibold leading-[1.02] text-atl-ice">Live offers, small print first</h1>
          <p className="mt-4 text-[17px] leading-relaxed text-[#B3C3D6]">
            {codeCount} prop-firm codes and {brokerCount} broker offers we saw live on the firm&apos;s own site. Each one says who can claim it,
            when it ends and the catch. Offers we couldn&apos;t confirm, or whose end date has passed, are left out. Offers
            change often, so confirm the terms on the firm&apos;s site before you rely on one.
          </p>
        </header>

        {ending.length > 0 && (
          <section aria-labelledby="ending-title" className="mt-10">
            <h2 id="ending-title" className="text-[15px] font-semibold text-atl-ice">Ending in the next three weeks</h2>
            <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {ending.map((x) => {
                const d = daysLeft(x.until);
                return (
                  <li key={`${x.label}-${x.sub}`}>
                    <a href={x.href} className="atl-panel block h-full p-3 transition-colors hover:border-atl-arc/50">
                      <span className={`tnum text-[13px] ${d <= 3 ? 'text-atl-amber' : 'text-atl-arc'}`}>{d <= 0 ? 'Ends today' : d === 1 ? 'Ends tomorrow' : `Ends ${short(x.until)}, ${d} days`}</span>
                      <span className="mt-1 block truncate text-[14.5px] font-semibold text-atl-ice">{x.label}</span>
                      <span className="block truncate text-[13px] text-atl-steel">{x.sub}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section id="props" aria-labelledby="props-title" className="mt-16 scroll-mt-6">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="props-title" className="font-display text-[34px] font-semibold leading-tight text-atl-ice">Prop-firm codes</h2>
              <p className="mt-1 max-w-2xl text-[15px] text-atl-steel">Codes apply at checkout on the firm&apos;s own site. Confirm the final price before you pay.</p>
            </div>
            <Link href="/#calc" className="atl-link text-[14px]">Price a challenge with a code</Link>
          </div>
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {data.props.filter((f) => f.codes.length).map((f) => (
              <li key={f.slug} className="atl-panel p-5">
                <div className="flex items-center justify-between gap-3">
                  <Link href={(firmPath(f.slug) ?? '/prop-firms/')} className="inline-flex items-center gap-2.5 text-[17px] font-semibold text-atl-ice hover:underline">
                    <BrokerLogo logo={`/logos/${f.slug}.png`} name={f.name} logoColor="#10B981" size={36} lazy />
                    <span>{f.name}</span>
                  </Link>
                  <div className="flex items-center gap-2.5">
                    {f.rating !== null && <span className="tnum text-[13px] text-atl-steel">Rated {f.rating.toFixed(1)}</span>}
                    <Link href={`/rebates/?firm=${encodeURIComponent(f.slug)}`} className="rounded-lg border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-1 text-[13px] font-semibold text-emerald-300 hover:bg-emerald-500/20">
                      +Rebate
                    </Link>
                  </div>
                </div>
                <ul className="mt-3 space-y-3">
                  {f.codes.map((c) => (
                    <li key={c.code} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3">
                      <CopyCode code={c.code} />
                      <div className="min-w-0 text-[14px]">
                        <p className="font-semibold text-atl-ice">{c.discount}</p>
                        <p className="text-atl-steel">{c.appliesTo}</p>
                        <p className="mt-1 flex flex-wrap gap-x-3 text-[13px] text-atl-steel">
                          {c.until ? <span className={daysLeft(c.until) <= 3 ? 'text-atl-amber' : ''}>Ends {short(c.until)}</span> : <span>No end date stated</span>}
                          {c.source && <a href={c.source} target="_blank" rel="noopener noreferrer nofollow" className="atl-link">{host(c.source)}</a>}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          {data.props.some((f) => !f.codes.length && f.sales.length) && (
            <div className="mt-6">
              <h3 className="text-[15px] font-semibold text-atl-ice">Sales without a code</h3>
              <ul className="mt-2 divide-y divide-atl-line border-y border-atl-line">
                {data.props.filter((f) => !f.codes.length && f.sales.length).map((f) => (
                  <li key={f.slug} className="grid gap-1 py-3 text-[14px] sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-4">
                    <Link href={(firmPath(f.slug) ?? '/prop-firms/')} className="font-semibold text-atl-ice hover:underline">{f.name}</Link>
                    <span className="text-atl-steel">
                      <span className="text-[#C3D0DE]">{f.sales[0].title}.</span> {f.sales[0].details}
                      {f.sales[0].source && <> <a href={f.sales[0].source} target="_blank" rel="noopener noreferrer nofollow" className="atl-link whitespace-nowrap">{host(f.sales[0].source)}</a></>}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section aria-labelledby="brokers-title" className="mt-20">
          <h2 id="brokers-title" className="font-display text-[34px] font-semibold leading-tight text-atl-ice">Broker offers</h2>
          <p className="mt-1 max-w-3xl text-[15px] text-atl-steel">
            Deposit bonuses only come from offshore entities: brokers regulated in the EU, UK and Australia aren&apos;t allowed to offer them, and bonus
            money usually can&apos;t be withdrawn until you trade a set volume. Check which entity you&apos;d sign up with before you count on one.
          </p>
          <ul className="mt-6 space-y-3">
            {data.brokers.map((b) => (
              <li key={b.slug} id={`b-${b.slug}`} className="atl-panel scroll-mt-6 p-5 md:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="inline-flex items-center gap-3 text-[18px] font-semibold text-atl-ice">
                    <BrokerLogo logo={`/logos/${b.slug}.png`} name={b.name} logoColor="#38BDF8" size={38} lazy />
                    {b.page ? <Link href={(brokerPath(b.slug) ?? '/brokers/')} className="hover:underline">{b.name}</Link> : b.name}
                  </h3>
                  <div className="flex items-center gap-3">
                    {b.rating !== null && <span className="tnum text-[13px] text-atl-steel">Rated {b.rating.toFixed(1)}</span>}
                    <Link href={`/rebates/?broker=${encodeURIComponent(b.slug)}`} className="rounded-lg border border-emerald-400/35 bg-emerald-500/10 px-3 py-1 text-[13px] font-semibold text-emerald-300 hover:bg-emerald-500/20">
                      Stack Per-Lot Cashback →
                    </Link>
                  </div>
                </div>
                <ul className="mt-3 divide-y divide-atl-line border-t border-atl-line">
                  {b.promos.map((p) => (
                    <li key={p.title} className="grid gap-2 py-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:gap-6">
                      <div className="min-w-0">
                        <span className={`inline-flex rounded-md border px-2 py-0.5 text-[13px] ${BONUS.has(p.type) ? 'border-atl-amber/50 text-atl-amber' : 'border-atl-line text-[#B3C3D6]'}`}>{TYPE[p.type] ?? 'Offer'}</span>
                        <p className="mt-2 text-[15.5px] font-semibold text-atl-ice">{p.title}</p>
                        <p className="mt-1 text-[14px] leading-relaxed text-[#C3D0DE]">{p.details}</p>
                      </div>
                      <dl className="space-y-2 text-[13.5px] leading-relaxed">
                        <div><dt className="text-atl-steel">Who can claim</dt><dd className="text-[#C3D0DE]">{p.eligibility || 'Not stated'}</dd></div>
                        {p.terms && <div><dt className="text-atl-steel">The catch</dt><dd className="text-[#C3D0DE]">{p.terms}</dd></div>}
                        <div className="tnum flex flex-wrap gap-x-3 text-atl-steel">
                          {p.until ? <span className={daysLeft(p.until) <= 7 ? 'text-atl-amber' : ''}>Ends {short(p.until)}</span> : <span>No end date stated</span>}
                          {p.minDeposit && <span>From {p.minDeposit}</span>}
                          {p.partial && <span>Some terms not published</span>}
                          {p.source && <a href={p.source} target="_blank" rel="noopener noreferrer nofollow" className="atl-link">{host(p.source)}</a>}
                        </div>
                      </dl>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
