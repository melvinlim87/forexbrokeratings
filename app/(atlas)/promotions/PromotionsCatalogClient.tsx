'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import CopyCode from './CopyCode';
import { BrokerLogo } from '@/app/preview-hero/_components/BrokerLogo';
import { brokerPath, firmPath } from '@/lib/routes';

export type PromoBrokerItem = {
  title: string;
  type: string;
  details: string;
  eligibility: string;
  minDeposit: string | null;
  until: string | null;
  terms: string;
  source: string | null;
  partial: boolean;
};

export type PromoBrokerGroup = {
  slug: string;
  name: string;
  rating: number | null;
  page: boolean;
  promos: PromoBrokerItem[];
};

export type PromoPropCode = {
  code: string;
  discount: string;
  appliesTo: string;
  until: string | null;
  source: string | null;
};

export type PromoPropGroup = {
  slug: string;
  name: string;
  rating: number | null;
  codes: PromoPropCode[];
  sales: { title: string; details: string; until: string | null; source: string | null }[];
};

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const TYPE: Record<string, string> = {
  'deposit-bonus': 'Deposit bonus',
  cashback: 'Cashback',
  contest: 'Contest',
  'no-deposit': 'No-deposit bonus',
  rebate: 'Rebate',
  loyalty: 'Loyalty',
  refer: 'Refer a friend',
  other: 'Offer',
};
const BONUS = new Set(['deposit-bonus', 'no-deposit']);
const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return 'source'; } };

export default function PromotionsCatalogClient({
  checkedAt,
  initialToday,
  brokers,
  props,
}: {
  checkedAt: string;
  initialToday: string;
  brokers: PromoBrokerGroup[];
  props: PromoPropGroup[];
}) {
  const [tab, setTab] = useState<'all' | 'props' | 'brokers' | 'cashback'>('all');
  const [query, setQuery] = useState('');

  // Evaluate against client's current day as well so static HTML never serves stale expired countdowns.
  const clientToday = typeof window !== 'undefined' ? new Date().toISOString().slice(0, 10) : initialToday;
  const today = clientToday > initialToday ? clientToday : initialToday;

  const isLive = (until: string | null) => !until || until >= today;
  const daysLeft = (iso: string) => Math.round((Date.parse(`${iso}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86400000);
  const short = (iso: string) => `${Number(iso.slice(8, 10))} ${MON[Number(iso.slice(5, 7)) - 1]}${iso.slice(0, 4) !== today.slice(0, 4) ? ` ${iso.slice(0, 4)}` : ''}`;

  const q = query.trim().toLowerCase();

  const liveProps = useMemo(
    () =>
      props
        .map((f) => ({
          ...f,
          codes: f.codes.filter((c) => isLive(c.until)),
          sales: f.sales.filter((s) => isLive(s.until)),
        }))
        .filter((f) => (f.codes.length || f.sales.length) && (!q || f.name.toLowerCase().includes(q) || f.codes.some((c) => c.code.toLowerCase().includes(q) || c.discount.toLowerCase().includes(q)))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [props, q, today],
  );

  const liveBrokers = useMemo(
    () =>
      brokers
        .map((b) => ({
          ...b,
          promos: b.promos.filter((p) => {
            if (!isLive(p.until)) return false;
            if (tab === 'cashback') return p.type === 'cashback' || p.type === 'rebate' || p.type === 'loyalty' || /cashback|rebate/i.test(p.title);
            return true;
          }),
        }))
        .filter((b) => b.promos.length && (!q || b.name.toLowerCase().includes(q) || b.promos.some((p) => p.title.toLowerCase().includes(q) || p.details.toLowerCase().includes(q)))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [brokers, q, tab, today],
  );

  const endingSoon = useMemo(() => {
    const items = [
      ...liveProps.flatMap((f) => f.codes.filter((c) => c.until).map((c) => ({ until: c.until!, label: `${f.name} ${c.code}`, sub: c.discount, href: '#props' }))),
      ...liveBrokers.flatMap((b) => b.promos.filter((p) => p.until).map((p) => ({ until: p.until!, label: b.name, sub: p.title, href: `#b-${b.slug}` }))),
    ];
    return items.filter((x) => daysLeft(x.until) >= 0 && daysLeft(x.until) <= 28).sort((a, b) => a.until.localeCompare(b.until)).slice(0, 8);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveProps, liveBrokers, today]);

  const showProps = tab === 'all' || tab === 'props';
  const showBrokers = tab === 'all' || tab === 'brokers' || tab === 'cashback';

  return (
    <div className="mt-8 space-y-10">
      {/* Interactive filter + search bar */}
      <div className="atl-panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter promotion categories">
          {[
            ['all', 'All live offers'],
            ['props', 'Prop-firm codes'],
            ['brokers', 'Forex broker promos'],
            ['cashback', 'Rebates & loyalty'],
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={tab === k}
              onClick={() => setTab(k as typeof tab)}
              className={`atl-chip ${tab === k ? 'atl-chip-on' : ''}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="relative min-w-[240px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-atl-steel" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter broker, prop firm or code..."
            aria-label="Filter offers"
            className="h-10 w-full rounded-xl border border-atl-line bg-[#060C16] pl-9 pr-3 text-[14px] text-atl-ice placeholder:text-atl-steel focus:border-atl-arc focus:outline-none"
          />
        </div>
      </div>

      {endingSoon.length > 0 && tab === 'all' && !q && (
        <section aria-labelledby="ending-title">
          <h2 id="ending-title" className="text-[15px] font-semibold text-atl-ice">Ending this month</h2>
          <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {endingSoon.map((x) => {
              const d = daysLeft(x.until);
              return (
                <li key={`${x.label}-${x.sub}`}>
                  <a href={x.href} className="atl-panel block h-full p-3 transition-all hover:-translate-y-0.5 hover:border-atl-arc/50">
                    <span className={`tnum text-[13px] ${d <= 3 ? 'text-atl-amber' : 'text-atl-arc'}`}>
                      {d <= 0 ? 'Ends today' : d === 1 ? 'Ends tomorrow' : `Ends ${short(x.until)}, ${d} days`}
                    </span>
                    <span className="mt-1 block truncate text-[14.5px] font-semibold text-atl-ice">{x.label}</span>
                    <span className="block truncate text-[13px] text-atl-steel">{x.sub}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {showProps && liveProps.length > 0 && (
        <section id="props" aria-labelledby="props-title" className="scroll-mt-6">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="props-title" className="font-display text-[34px] font-semibold leading-tight text-atl-ice">Prop-firm codes</h2>
              <p className="mt-1 max-w-2xl text-[15px] text-atl-steel">Codes apply at checkout on the firm&apos;s own site. Confirm the final price before you pay.</p>
            </div>
            <Link href="/#calc" className="atl-link text-[14px]">Price a challenge with a code</Link>
          </div>
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {liveProps.filter((f) => f.codes.length).map((f) => (
              <li key={f.slug} className="atl-panel p-5 transition-colors hover:border-atl-strong">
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
                          {c.until ? <span className={daysLeft(c.until) <= 3 ? 'text-atl-amber' : ''}>Ends {short(c.until)}</span> : <span>Ongoing · verified {checkedAt}</span>}
                          {c.source && <a href={c.source} target="_blank" rel="noopener noreferrer nofollow" className="atl-link">{host(c.source)}</a>}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      )}

      {showBrokers && (
        <section aria-labelledby="brokers-title">
          <h2 id="brokers-title" className="font-display text-[34px] font-semibold leading-tight text-atl-ice">Broker offers</h2>
          <p className="mt-1 max-w-3xl text-[15px] text-atl-steel">
            Deposit bonuses only come from offshore entities: brokers regulated in the EU, UK and Australia aren&apos;t allowed to offer them, and bonus
            money usually can&apos;t be withdrawn until you trade a set volume. Check which entity you&apos;d sign up with before you count on one.
          </p>
          {liveBrokers.length === 0 ? (
            <p className="mt-6 text-[15px] text-atl-steel">No broker offers match that filter.</p>
          ) : (
            <ul className="mt-6 space-y-3">
              {liveBrokers.map((b) => (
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
                          <div><dt className="text-atl-steel">Who can claim</dt><dd className="text-[#C3D0DE]">{p.eligibility || 'Check entity terms'}</dd></div>
                          {p.terms && <div><dt className="text-atl-steel">The catch</dt><dd className="text-[#C3D0DE]">{p.terms}</dd></div>}
                          <div className="tnum flex flex-wrap gap-x-3 text-atl-steel">
                            {p.until ? <span className={daysLeft(p.until) <= 7 ? 'text-atl-amber' : ''}>Ends {short(p.until)}</span> : <span>Ongoing · verified {checkedAt}</span>}
                            {p.minDeposit && <span>From {p.minDeposit}</span>}
                            {p.partial && <span>Check full T&amp;Cs</span>}
                            {p.source && <a href={p.source} target="_blank" rel="noopener noreferrer nofollow" className="atl-link">{host(p.source)}</a>}
                          </div>
                        </dl>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
