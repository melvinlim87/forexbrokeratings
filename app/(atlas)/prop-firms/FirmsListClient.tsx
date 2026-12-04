'use client';

/**
 * Prop firms listing client: a searchable, sortable grid of every listed firm, in the Atlas style.
 * Prices and profit splits show only when they were checked on the firm's own pricing page, in the firm's own
 * currency (and per month for subscriptions); everything else says plainly that it has not been checked yet.
 */

import { LogoMark } from '@/components/logo-mark';
import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search, ChevronRight } from 'lucide-react';
import { firmPath } from '@/lib/routes';

type HeroFirm = {
  slug: string;
  name: string;
  logo: string | null;
  logoColor: string;
  rating: number;
  evaluationModel: string;
  accountSizes: number[];
  pricing: Record<string, { standard: number; discounted: number; additionalRebate: number }>;
  profitSplit: string;
  lastVerified: string;
  popularityRank: number;
  headquarters: string | null;
  founded: string | null;
  affiliateUrl: string | null;
  /** True when the price list was checked on the firm's own site. */
  pricingVerified?: boolean;
  pricingCurrency?: string;
  pricingPeriod?: string;
};

type SortKey = 'rating' | 'split' | 'price' | 'name';

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'rating', label: 'Top rated' },
  { value: 'split', label: 'Highest profit split' },
  { value: 'price', label: 'Lowest entry price' },
  { value: 'name', label: 'Name, A to Z' },
];

const FILTER_OPTIONS = [
  { value: 'all', label: 'All firms' },
  { value: 'checked', label: 'Prices checked' },
  { value: 'top', label: 'Rated 8 or more' },
  { value: '1step', label: '1-step' },
  { value: '2step', label: '2-step' },
  { value: 'instant', label: 'Instant funding' },
];

const SYMBOL: Record<string, string> = { USD: '$', EUR: '€', GBP: '£' };
const money = (n: number, cur = 'USD') => `${SYMBOL[cur] ?? `${cur} `}${n.toLocaleString('en-US')}`;

function getLowestPrice(firm: HeroFirm): number | null {
  const prices = Object.values(firm.pricing || {}).map((p) => p.discounted || p.standard).filter(Boolean);
  return prices.length ? Math.min(...prices) : null;
}

function parseSplit(split?: string): number {
  if (!split || typeof split !== 'string') return 0;
  const nums = Array.from(split.matchAll(/(\d{2,3})\s*%/g)).map((m) => parseInt(m[1], 10));
  return nums.length ? Math.max(...nums) : 0;
}

function formatProfitSplit(split?: string): string {
  if (!split || typeof split !== 'string') return 'Not listed';
  const cleaned = split
    .replace(/\(product page\)[^a-zA-Z0-9]*/gi, '')
    .replace(/\s*;+\s*$/g, '')
    .trim();
  const arrow = cleaned.match(/(\d{2,3}%)\s*(?:→|->|to|scaling to)\s*(\d{2,3}%)/i);
  if (arrow) {
    return arrow[1] === arrow[2] ? arrow[1] : `${arrow[1]} → ${arrow[2]}`;
  }
  const pcts = Array.from(cleaned.matchAll(/(\d{2,3}%)/g)).map((m) => m[1]);
  if (pcts.length >= 2) {
    const first = pcts[0];
    const last = pcts[pcts.length - 1];
    return first === last ? first : `${first} → ${last}`;
  }
  if (pcts.length === 1) {
    return /up to/i.test(cleaned) ? `Up to ${pcts[0]}` : pcts[0];
  }
  return cleaned.length > 36 ? `${cleaned.slice(0, 34).trim()}…` : cleaned;
}

function fmtAccountSize(sizes: number[]): string | null {
  if (!sizes?.length) return null;
  const k = (n: number) => (n >= 1000000 ? `${n / 1000000}M` : `${Math.round(n / 1000)}K`);
  const min = Math.min(...sizes);
  const max = Math.max(...sizes);
  return min === max ? k(min) : `${k(min)} to ${k(max)}`;
}

const PAGE_SIZE = 48;

export default function FirmsListClient({ firms }: { firms: HeroFirm[] }) {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortKey>('rating');
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);

  const checkedCount = useMemo(() => firms.filter((f) => f.pricingVerified).length, [firms]);

  const filtered = useMemo(() => {
    let list = firms;

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((f) =>
        f.name.toLowerCase().includes(q) ||
        (f.headquarters || '').toLowerCase().includes(q) ||
        f.evaluationModel.toLowerCase().includes(q),
      );
    }

    if (filter === 'checked') list = list.filter((f) => f.pricingVerified);
    if (filter === 'top') list = list.filter((f) => f.rating >= 8);
    if (filter === '1step') list = list.filter((f) => /1.?step|one.?step/i.test(f.evaluationModel));
    if (filter === '2step') list = list.filter((f) => /2.?step|two.?step/i.test(f.evaluationModel));
    if (filter === 'instant') list = list.filter((f) => /instant|direct/i.test(f.evaluationModel));

    if (sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
    // Unchecked firms show no split or price, so they sort last on those two orders. Prices in other currencies
    // or per month are not converted, so the price order is a rough guide and the card states each currency.
    const checkedSplit = (f: HeroFirm) => (f.pricingVerified ? parseSplit(f.profitSplit) : -1);
    const checkedPrice = (f: HeroFirm) => (f.pricingVerified ? getLowestPrice(f) ?? Infinity : Infinity);
    if (sort === 'split') list = [...list].sort((a, b) => checkedSplit(b) - checkedSplit(a));
    if (sort === 'price') list = [...list].sort((a, b) => checkedPrice(a) - checkedPrice(b));
    if (sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name));

    return list;
  }, [firms, search, sort, filter]);

  const pagedList = filtered.slice(0, page * PAGE_SIZE);
  const remaining = filtered.length - pagedList.length;

  return (
    <div className="atlas-root font-atlas">
      <div className="atl-backdrop" />
      <div className="relative z-10 mx-auto max-w-[1240px] px-4 pb-16 pt-8 md:px-8 md:pt-12">
        <header className="mb-8 [&>p]:max-w-3xl">
          <h1 className="font-display text-[40px] font-semibold leading-[1.05] text-atl-ice md:text-[52px]">Prop firms</h1>
          <p className="mt-3 text-[16px] leading-relaxed text-[#B3C3D6]">
            Challenge models, profit splits and prices for every prop firm we list. A price shows only when we read it on the
            firm&apos;s own pricing page, in the firm&apos;s own currency. Confirm the final price at checkout.
          </p>
          <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-[14px]">
            <div>
              <dt className="text-atl-steel">Firms listed</dt>
              <dd className="tnum font-display text-[28px] font-semibold text-atl-ice">{firms.length}</dd>
            </div>
            <div>
              <dt className="text-atl-steel">With prices checked on their own site</dt>
              <dd className="tnum font-display text-[28px] font-semibold text-atl-ice">{checkedCount}</dd>
            </div>
          </dl>
        </header>

        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="atl-command relative max-w-md flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-atl-steel" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search prop firms"
              placeholder="Search by firm, model or country"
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

        <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter prop firms">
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
          Showing <span className="tnum text-atl-ice">{pagedList.length}</span> of <span className="tnum text-atl-ice">{filtered.length}</span> prop firms
        </p>

        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {pagedList.map((firm) => (
            <li key={firm.slug} className="h-full">
              <FirmCard firm={firm} />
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
          <div className="py-20 text-center text-atl-steel">
            <p>No prop firms match.</p>
            <button type="button" onClick={() => { setSearch(''); setFilter('all'); setPage(1); }} className="atl-btn mt-4">Clear search and filter</button>
          </div>
        )}
      </div>
    </div>
  );
}

function FirmCard({ firm }: { firm: HeroFirm }) {
  const lowest = getLowestPrice(firm);
  const cur = firm.pricingCurrency ?? 'USD';
  const sizes = fmtAccountSize(firm.accountSizes);
  const checked = !!firm.pricingVerified;

  return (
    <Link
      href={(firmPath(firm.slug) ?? '/prop-firms/')}
      className="atl-panel group flex h-full flex-col gap-3 p-4 transition-colors hover:border-atl-strong"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <LogoMark logo={firm.logo} name={firm.name} logoColor={firm.logoColor} size={40} radius={8} />
          <div className="min-w-0">
            <div className="truncate text-[15px] font-semibold text-atl-ice">{firm.name}</div>
            {firm.evaluationModel && <div className="truncate text-[13px] text-atl-steel">{firm.evaluationModel}</div>}
          </div>
        </div>
        {firm.rating > 0 ? (
          <span className="tnum shrink-0 font-display text-[22px] font-semibold leading-none text-atl-ice">
            {firm.rating.toFixed(1)}<span className="text-[13px] font-normal text-atl-steel">/10</span>
          </span>
        ) : (
          <span className="shrink-0 text-[13px] text-atl-steel">Not rated</span>
        )}
      </div>

      {checked ? (
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-atl-line bg-[rgba(120,190,255,0.14)] text-[13px]">
          <div className="bg-[#060C16] px-3 py-2">
            <dt className="text-atl-steel">Profit split</dt>
            <dd className="mt-0.5 font-semibold text-atl-ice">{formatProfitSplit(firm.profitSplit)}</dd>
          </div>
          <div className="bg-[#060C16] px-3 py-2">
            <dt className="text-atl-steel">From</dt>
            <dd className="tnum mt-0.5 font-semibold text-atl-ice">
              {lowest !== null ? <>{money(lowest, cur)}{firm.pricingPeriod === 'month' ? <span className="font-normal text-atl-steel"> a month</span> : null}</> : 'Not listed'}
            </dd>
          </div>
        </dl>
      ) : (
        <p className="rounded-lg border border-[rgba(255,179,71,0.3)] px-3 py-2 text-[13px] text-atl-amber">
          Prices and split not checked yet
        </p>
      )}

      <div className="mt-auto flex items-center justify-between gap-2 border-t border-atl-line pt-3 text-[13px]">
        <span className="text-atl-steel">{checked && sizes ? `Accounts ${sizes}` : firm.headquarters?.split(',').pop()?.trim() ?? ''}</span>
        <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0 text-atl-steel transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
      </div>
    </Link>
  );
}
