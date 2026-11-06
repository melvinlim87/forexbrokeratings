'use client';

/**
 * Brokers listing client: a searchable, sortable, filterable grid of every listed broker, in the Atlas style.
 * Licences are split by status: mint = confirmed on the regulator's own register, amber = only claimed.
 */

import { LogoMark } from '@/components/logo-mark';
import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search, ChevronRight } from 'lucide-react';

type HeroBroker = {
  slug: string;
  name: string;
  logo: string | null;
  logoColor: string;
  /** null = the data holds no rating: shown as "Not rated", sorted after every rated broker. */
  rating: number | null;
  /** null = no minimum deposit in the data: shown as "Not listed", left out of the deposit sort and filter. */
  minDeposit: number | null;
  jurisdictions: string[];
  /** Regulators whose register we matched a licence on. */
  confirmed?: string[];
  platforms: string[];
  accountTypes: string[];
  rebateRates: Array<{ accountType: string; instrumentClass: string; ratePerLot: number }>;
  lastVerified: string;
  popularityRank: number;
  headquarters: string | null;
  founded: string | null;
  affiliateUrl: string | null;
};

type SortKey = 'rating' | 'rebate' | 'deposit' | 'name';

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'rating', label: 'Top rated' },
  { value: 'rebate', label: 'Highest cashback' },
  { value: 'deposit', label: 'Lowest deposit' },
  { value: 'name', label: 'Name, A to Z' },
];

const FILTER_OPTIONS = [
  { value: 'all', label: 'All brokers' },
  { value: 'confirmed', label: 'Confirmed licence' },
  { value: 'top', label: 'Rated 8 or more' },
  { value: 'ecn', label: 'cTrader' },
  { value: 'beginner', label: 'Deposit $50 or less' },
  { value: 'regulated', label: 'FCA or ASIC confirmed' },
];

function getBestRebate(broker: HeroBroker): number {
  if (!broker.rebateRates?.length) return 0;
  return Math.max(...broker.rebateRates.map((r) => r.ratePerLot));
}

const PAGE_SIZE = 48;

export default function BrokersListClient({ brokers }: { brokers: HeroBroker[] }) {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortKey>('rating');
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);

  const confirmedCount = useMemo(() => brokers.filter((b) => (b.confirmed ?? []).length > 0).length, [brokers]);

  const filtered = useMemo(() => {
    let list = brokers;

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          (b.headquarters || '').toLowerCase().includes(q) ||
          b.platforms.some((p) => p.toLowerCase().includes(q)) ||
          b.jurisdictions.some((j) => j.toLowerCase().includes(q)),
      );
    }

    if (filter === 'confirmed') list = list.filter((b) => (b.confirmed ?? []).length > 0);
    if (filter === 'top') list = list.filter((b) => b.rating !== null && b.rating >= 8);
    if (filter === 'ecn') list = list.filter((b) => b.platforms.includes('cTrader'));
    if (filter === 'beginner') list = list.filter((b) => b.minDeposit !== null && b.minDeposit <= 50);
    if (filter === 'regulated') list = list.filter((b) => (b.confirmed ?? []).some((j) => /^(FCA|ASIC)$/i.test(j)));

    if (sort === 'rating') list = [...list].sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1));
    if (sort === 'rebate') list = [...list].sort((a, b) => getBestRebate(b) - getBestRebate(a));
    // Brokers with no listed deposit go last, never first as if they had none.
    if (sort === 'deposit') list = [...list].sort((a, b) => (a.minDeposit ?? Infinity) - (b.minDeposit ?? Infinity));
    if (sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name));

    return list;
  }, [brokers, search, sort, filter]);

  const pagedList = filtered.slice(0, page * PAGE_SIZE);
  const remaining = filtered.length - pagedList.length;

  return (
    <div className="atlas-root font-atlas">
      <div className="atl-backdrop" />

      <div className="relative z-10 mx-auto max-w-[1240px] px-4 pb-16 pt-8 md:px-8 md:pt-12">
        <header className="mb-8 [&>p]:max-w-3xl">
          <h1 className="font-display text-[40px] font-semibold leading-[1.05] text-atl-ice md:text-[52px]">Forex brokers</h1>
          <p className="mt-3 text-[16px] leading-relaxed text-[#B3C3D6]">
            Ratings, costs and licences for every broker we list. A licence shows as confirmed only when we matched it on
            the regulator&apos;s own register; otherwise it shows as claimed. Cashback rates are indicative.
          </p>
          <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-[14px]">
            <div>
              <dt className="text-atl-steel">Brokers listed</dt>
              <dd className="tnum font-display text-[28px] font-semibold text-atl-ice">{brokers.length}</dd>
            </div>
            <div>
              <dt className="text-atl-steel">With a register-confirmed licence</dt>
              <dd className="tnum font-display text-[28px] font-semibold text-atl-mint">{confirmedCount}</dd>
            </div>
          </dl>
        </header>

        {/* Search + sort */}
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="atl-command relative max-w-md flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-atl-steel" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search brokers"
              placeholder="Search by broker, platform, regulator or country"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="h-12 w-full rounded-xl bg-transparent pl-10 pr-4 text-[15px] text-atl-ice placeholder:text-atl-steel focus:outline-none"
            />
          </div>
          <label className="flex items-center gap-2 text-[14px] text-atl-steel">
            Sort by
            <select
              value={sort}
              onChange={(e) => { setSort(e.target.value as SortKey); setPage(1); }}
              className="h-11 rounded-lg border border-atl-line bg-[#060C16] px-3 text-[14px] text-atl-ice"
            >
              {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </label>
        </div>

        {/* Filters */}
        <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter brokers">
          {FILTER_OPTIONS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => { setFilter(value); setPage(1); }}
              className={`atl-chip ${filter === value ? 'atl-chip-on' : ''}`}
            >
              {label}
            </button>
          ))}
        </div>

        <p className="mb-4 text-[14px] text-atl-steel" aria-live="polite">
          Showing <span className="tnum text-atl-ice">{pagedList.length}</span> of <span className="tnum text-atl-ice">{filtered.length}</span> brokers
        </p>

        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {pagedList.map((broker) => (
            <li key={broker.slug} className="h-full">
              <BrokerCard broker={broker} />
            </li>
          ))}
        </ul>

        {remaining > 0 && (
          <div className="mt-10 flex justify-center">
            <button type="button" onClick={() => setPage((p) => p + 1)} className="atl-btn px-6">
              Show more <span className="ml-1.5 tnum font-normal text-atl-steel">({remaining} left)</span>
            </button>
          </div>
        )}

        {filtered.length === 0 && (
          <div className="py-20 text-center text-atl-steel">No brokers match. Try a shorter search or clear the filter.</div>
        )}
      </div>
    </div>
  );
}

function BrokerCard({ broker }: { broker: HeroBroker }) {
  const bestRebate = getBestRebate(broker);
  const rating = broker.rating;
  const confirmed = broker.confirmed ?? [];
  const claimed = broker.jurisdictions.filter((j) => !confirmed.includes(j));
  const country = broker.headquarters?.split(',').pop()?.trim();

  return (
    <Link
      href={`/brokers/${broker.slug}/`}
      className="atl-panel group flex h-full flex-col gap-3 p-4 transition-colors hover:border-atl-strong"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <LogoMark logo={broker.logo} name={broker.name} logoColor={broker.logoColor} size={40} radius={8} />
          <div className="min-w-0">
            <div className="truncate text-[15px] font-semibold text-atl-ice">{broker.name}</div>
            {country && <div className="truncate text-[13px] text-atl-steel">{country}</div>}
          </div>
        </div>
        <div className="shrink-0 text-right">
          {rating === null ? (
            <span className="text-[13px] text-atl-steel">Not rated</span>
          ) : (
            <span className="tnum font-display text-[22px] font-semibold leading-none text-atl-ice">
              {rating.toFixed(1)}<span className="text-[13px] font-normal text-atl-steel">/10</span>
            </span>
          )}
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-atl-line bg-[rgba(120,190,255,0.14)] text-[13px]">
        <div className="bg-[#060C16] px-3 py-2">
          <dt className="text-atl-steel">Min. deposit</dt>
          <dd className={`tnum mt-0.5 font-semibold ${broker.minDeposit === null ? 'text-atl-steel' : 'text-atl-ice'}`}>{broker.minDeposit === null ? 'Not listed' : broker.minDeposit === 0 ? 'None' : `$${broker.minDeposit.toLocaleString('en-US')}`}</dd>
        </div>
        <div className="bg-[#060C16] px-3 py-2">
          <dt className="text-atl-steel">Cashback</dt>
          <dd className="tnum mt-0.5 font-semibold text-atl-ice">{bestRebate > 0 ? `$${bestRebate.toFixed(2)} a lot` : 'None'}</dd>
        </div>
      </dl>

      {broker.platforms.length > 0 && (
        <p className="line-clamp-1 text-[13px] text-[#B3C3D6]">{broker.platforms.slice(0, 3).join(', ')}</p>
      )}

      <div className="mt-auto flex items-end justify-between gap-2 border-t border-atl-line pt-3">
        <div className="flex min-w-0 flex-wrap gap-1.5 text-[12.5px]">
          {confirmed.slice(0, 3).map((r) => (
            <span key={r} className="inline-flex items-center gap-1 rounded border border-[rgba(67,217,163,0.35)] px-1.5 py-0.5 text-atl-mint">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-atl-mint" />
              {r}
              <span className="sr-only"> licence confirmed</span>
            </span>
          ))}
          {confirmed.length === 0 && claimed.length > 0 && (
            <span className="inline-flex items-center gap-1 rounded border border-[rgba(255,179,71,0.35)] px-1.5 py-0.5 text-atl-amber">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-atl-amber" />
              Claimed: {claimed.slice(0, 2).join(', ')}
            </span>
          )}
          {confirmed.length === 0 && claimed.length === 0 && <span className="text-atl-steel">No licence on file</span>}
        </div>
        <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0 text-atl-steel transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
      </div>
    </Link>
  );
}
