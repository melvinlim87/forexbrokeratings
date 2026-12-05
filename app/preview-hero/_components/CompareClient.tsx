'use client';

/**
 * Compare up to three brokers or prop firms side by side, in the Atlas style.
 *
 * One table: the row labels stay pinned on the left while the columns scroll on narrow screens.
 * Licences are split by status (mint = confirmed on the regulator's register, amber = only claimed).
 * Best in row is marked in the Atlas accent with a text label, never in the status colours.
 */

import { LogoMark } from '@/components/logo-mark';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { BROKERS, PROP_FIRMS, type BrokerEntity, type PropFirmEntity } from '../_data/entities';
import { brokerPath, firmPath } from '@/lib/routes';

type Ent = BrokerEntity | PropFirmEntity;
type Slot = Ent | null;
type Group = 'trust' | 'terms' | 'cashback';

type BrokerCost = { spread: number | null; commission: number | null; execution: string | null };
type Cell = string | { confirmed: string[]; claimed: string[] };
type FieldRow = {
  label: string;
  group: Group;
  get: (e: Ent, confirmed: Record<string, string[]>, costs: Record<string, BrokerCost>) => Cell | null;
  /** Numeric value for best-in-row; higher wins unless lowerBetter is true. */
  score?: (e: Ent, costs: Record<string, BrokerCost>) => number | null;
  lowerBetter?: boolean;
};

const DASH = 'None listed';

function bestRate(b: BrokerEntity): number {
  return b.rebateRates.length ? Math.max(...b.rebateRates.map((r) => r.ratePerLot)) : 0;
}

function propFirmTopSaving(f: PropFirmEntity): number | null {
  const biggest = f.accountSizes[f.accountSizes.length - 1];
  const tier = f.pricing[biggest];
  return tier ? tier.standard - tier.discounted + tier.additionalRebate : null;
}

const FIELDS: FieldRow[] = [
  { label: 'Rating', group: 'trust', get: (e) => `${e.trustScore.toFixed(1)} out of 10`, score: (e) => e.trustScore },
  { label: 'Founded', group: 'trust', get: (e) => e.founded ?? null },
  { label: 'Headquarters', group: 'trust', get: (e) => e.headquarters ?? null },
  {
    label: 'Licences',
    group: 'trust',
    get: (e, confirmed) => {
      if (e.type !== 'broker') return null;
      const c = confirmed[e.slug] ?? [];
      return { confirmed: c, claimed: e.jurisdictions.filter((j) => !c.includes(j)) };
    },
  },
  { label: 'Execution model', group: 'terms', get: (e, _c, costs) => (e.type === 'broker' ? costs[e.slug]?.execution ?? null : null) },
  { label: 'EUR/USD spread', group: 'terms', get: (e, _c, costs) => {
    if (e.type !== 'broker') return null;
    const sp = costs[e.slug]?.spread;
    return typeof sp === 'number' ? `${sp} ${sp === 1 ? 'pip' : 'pips'}` : null;
  } },
  { label: 'Commission (round-turn)', group: 'terms', get: (e, _c, costs) => {
    if (e.type !== 'broker') return null;
    const cm = costs[e.slug]?.commission;
    return typeof cm === 'number' ? (cm === 0 ? '$0 (spread-only)' : `$${cm} / lot`) : null;
  } },
  {
    label: 'All-in EUR/USD cost',
    group: 'terms',
    get: (e, _c, costs) => {
      if (e.type !== 'broker') return null;
      const c = costs[e.slug];
      if (!c || typeof c.spread !== 'number' || typeof c.commission !== 'number') return null;
      const allIn = Math.round((c.spread * 10 + c.commission) * 100) / 100;
      return `$${allIn.toFixed(2)} / lot`;
    },
    score: (e, costs) => {
      if (e.type !== 'broker') return null;
      const c = costs[e.slug];
      if (!c || typeof c.spread !== 'number' || typeof c.commission !== 'number') return null;
      return Math.round((c.spread * 10 + c.commission) * 100) / 100;
    },
    lowerBetter: true,
  },
  { label: 'Min. deposit', group: 'terms', get: (e) => {
    if (e.type !== 'broker') return null;
    const d = e.minDeposit as number | null; // null: no deposit in the data, shown as "None listed"
    return d === null ? null : d === 0 ? 'No minimum' : `$${d.toLocaleString('en-US')}`;
  } },
  { label: 'Account types', group: 'terms', get: (e) => (e.type === 'broker' && e.accountTypes.length ? e.accountTypes.join(', ') : null) },
  { label: 'Platforms', group: 'terms', get: (e) => (e.type === 'broker' && e.platforms.length ? e.platforms.join(', ') : null) },
  { label: 'Evaluation', group: 'terms', get: (e) => (e.type === 'prop-firm' ? e.evaluationModel : null) },
  { label: 'Profit split', group: 'terms', get: (e) => (e.type === 'prop-firm' ? e.profitSplit : null) },
  { label: 'Account sizes', group: 'terms', get: (e) => (e.type === 'prop-firm' ? e.accountSizes.map((s) => `$${(s / 1000).toFixed(0)}K`).join(', ') : null) },
  {
    label: 'Cashback, indicative',
    group: 'cashback',
    get: (e) => {
      if (e.type === 'broker') { const r = bestRate(e); return r > 0 ? `$${r.toFixed(2)} a lot` : null; }
      const s = propFirmTopSaving(e);
      return s === null ? null : `$${s.toLocaleString('en-US')} saved on the largest account`;
    },
    score: (e) => (e.type === 'broker' ? bestRate(e) || null : null),
  },
];

const DEFAULT = ['pepperstone', 'ic-markets', 'ig'];

const GROUP_LABELS: Record<Group, string> = { trust: 'Trust and identity', terms: 'Terms and conditions', cashback: 'Cashback' };

export default function CompareClient({
  confirmed = {},
  costs = {},
}: {
  confirmed?: Record<string, string[]>;
  costs?: Record<string, BrokerCost>;
}) {
  // Server-render the default trio so the table doesn't jump when the client fills it in.
  const [slots, setSlots] = useState<Slot[]>(() => {
    const all: Ent[] = [...BROKERS, ...PROP_FIRMS];
    return DEFAULT.map((s) => all.find((e) => e.slug === s) ?? null);
  });
  const [pickerForSlot, setPickerForSlot] = useState<number | null>(null);
  const [query, setQuery] = useState('');
  const pickerRef = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  // Start with ?a=&b=&c= slugs from the link (or ?brokers=a,b from the retired /compare-tool/), else three popular brokers.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const listed = ['a', 'b', 'c'].map((k) => p.get(k)).filter(Boolean) as string[];
    const wanted = listed.length ? listed : (p.get('brokers') ?? '').split(',').filter(Boolean).slice(0, 3);
    const all: Ent[] = [...BROKERS, ...PROP_FIRMS];
    if (!wanted.length) return;
    const pick = wanted.map((s) => all.find((e) => e.slug === s) ?? null);
    if (pick.some(Boolean)) setSlots([pick[0] ?? null, pick[1] ?? null, pick[2] ?? null]);
  }, []);

  useEffect(() => {
    if (pickerForSlot === null) return;
    pickerRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closePicker(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [pickerForSlot]);

  function openPicker(i: number, el: HTMLElement) { opener.current = el; setPickerForSlot(i); }
  function closePicker() { setPickerForSlot(null); setQuery(''); opener.current?.focus(); }
  function setSlot(i: number, entity: Ent | null) {
    setSlots((prev) => { const next = [...prev]; next[i] = entity; return next; });
    setPickerForSlot(null);
    setQuery('');
  }

  const active = slots.filter((s): s is Ent => s !== null);

  const winners = useMemo(() => {
    const w: Record<string, number> = {};
    if (active.length < 2) return w;
      for (const f of FIELDS) {
        if (!f.score) continue;
        const vals = slots.map((s) => (s ? f.score!(s, costs) : null));
        const nums = vals.filter((v): v is number => v !== null);
        if (nums.length < 2) continue;
        const top = f.lowerBetter ? Math.min(...nums) : Math.max(...nums);
        // Only a clear winner: a tie marks nothing.
        if (nums.filter((v) => v === top).length === 1) w[f.label] = vals.indexOf(top);
      }
      return w;
    }, [slots, active.length, costs]);

  const pickerResults = useMemo(() => {
    const all: Ent[] = [...BROKERS, ...PROP_FIRMS];
    const q = query.trim().toLowerCase();
    return all
      .filter((e) => !q || e.name.toLowerCase().includes(q) || e.slug.includes(q))
      .sort((a, b) => b.trustScore - a.trustScore)
      .slice(0, 50);
  }, [query]);

  const rows = FIELDS.filter((f) => active.length === 0 || active.some((s) => f.get(s, confirmed, costs) !== null));

  return (
    <div className="atlas-root font-atlas" style={{ minHeight: 0 }}>
      <div className="atl-backdrop" />
      <div className="relative z-10 mx-auto max-w-[1100px] px-4 pb-14 pt-8 md:px-8 md:pt-12">
        <nav aria-label="Breadcrumb" className="mb-4 text-[14px] text-atl-steel">
          <Link href="/" className="hover:text-atl-ice">Home</Link>
          <span aria-hidden="true" className="mx-2">/</span>
          <span aria-current="page" className="text-atl-ice">Compare</span>
        </nav>

        <header className="mb-8 [&>p]:max-w-3xl">
          <h1 className="font-display text-[40px] font-semibold leading-[1.05] text-atl-ice md:text-[52px]">Compare brokers and prop firms</h1>
          <p className="mt-3 text-[16px] leading-relaxed text-[#B3C3D6]">
            Put up to three side by side, and mix brokers with prop firms if you like. Every value comes from the same record as
            the review. A licence is confirmed only when we matched it on the regulator&apos;s own register.
          </p>
        </header>

        <div className="atl-panel overflow-x-auto" data-overflow-ok>
          <table className="w-full min-w-[640px] border-collapse text-left text-[14px]">
            <caption className="sr-only">Side-by-side comparison</caption>
            <thead>
              <tr>
                <th scope="col" className="sticky left-0 z-10 w-[108px] bg-[#070D18] p-3 align-bottom text-[13px] font-normal text-atl-steel md:w-[190px] md:p-4">
                  <span className="sr-only">Field</span>
                </th>
                {slots.map((slot, i) => (
                  <th key={i} scope="col" className="border-l border-atl-line p-3 align-top font-normal md:p-4">
                    <SlotHeader slot={slot} onPick={(el) => openPicker(i, el)} onClear={() => setSlot(i, null)} />
                  </th>
                ))}
              </tr>
            </thead>
            {(['trust', 'terms', 'cashback'] as Group[]).map((g) => {
              const groupRows = rows.filter((r) => r.group === g);
              if (!groupRows.length) return null;
              return (
                <tbody key={g}>
                  <tr>
                    <th colSpan={4} scope="colgroup" className="border-t border-atl-line bg-[rgba(100,200,255,0.04)] px-3 py-2 text-[14px] font-semibold text-atl-ice md:px-4">
                      <span className="sticky left-3 md:left-4">{GROUP_LABELS[g]}</span>
                    </th>
                  </tr>
                  {groupRows.map((f) => (
                    <tr key={f.label} className="border-t border-atl-line">
                      <th scope="row" className="sticky left-0 z-10 bg-[#070D18] p-3 align-top text-[13.5px] font-normal text-atl-steel md:px-4">{f.label}</th>
                      {slots.map((slot, i) => {
                        const v = slot ? f.get(slot, confirmed, costs) : null;
                        const win = winners[f.label] === i;
                        // Scored rows get a thin bar, scaled to the best value in the row (rating to 10; hidden for lowerBetter).
                        const sc = slot && f.score && !f.lowerBetter ? f.score(slot, costs) : null;
                        const rowMax = f.label === 'Rating' ? 10 : Math.max(0, ...slots.map((x) => (x && f.score ? f.score(x, costs) ?? 0 : 0)));
                        return (
                          <td key={i} className={`border-l border-atl-line p-3 align-top md:px-4 ${win ? 'bg-[rgba(100,200,255,0.07)]' : ''}`}>
                            <CellView v={slot ? v : null} empty={!slot} />
                            {sc !== null && sc !== undefined && rowMax > 0 && (
                              <span aria-hidden="true" className="mt-2 block h-1.5 w-full max-w-[160px] overflow-hidden rounded-full bg-white/[0.06]">
                                <span className={`block h-full rounded-full ${win ? 'bg-atl-arc' : 'bg-atl-arc/45'}`} style={{ width: `${Math.max(4, (sc / rowMax) * 100)}%` }} />
                              </span>
                            )}
                            {win && <span className="mt-1 block text-[13px] text-atl-arc">Best in this row</span>}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              );
            })}
            {active.length > 0 && (
              <tfoot>
                <tr className="border-t border-atl-line">
                  <td className="sticky left-0 z-10 bg-[#070D18] p-3 md:px-4" />
                  {slots.map((slot, i) => (
                    <td key={i} className="border-l border-atl-line p-3 md:px-4">
                      {slot && (
                        <Link href={slot.type === 'broker' ? (brokerPath(slot.slug) ?? '/brokers/') : (firmPath(slot.slug) ?? '/prop-firms/')} className="atl-btn w-full">
                          Read the review<span className="sr-only">: {slot.name}</span>
                        </Link>
                      )}
                    </td>
                  ))}
                </tr>
              </tfoot>
            )}
          </table>
        </div>
        <p className="mt-3 text-[13px] text-atl-steel md:hidden">Swipe the table sideways to see every column.</p>
      </div>

      {pickerForSlot !== null && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-[rgba(2,5,10,0.78)] px-4 pt-16 backdrop-blur-sm" onClick={closePicker}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Choose a broker or prop firm"
            className="atl-panel w-full max-w-xl overflow-hidden bg-[#060C16]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-atl-line px-4 py-2">
              <Search className="h-4 w-4 shrink-0 text-atl-steel" aria-hidden="true" />
              <input
                ref={pickerRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search brokers and prop firms"
                placeholder="Search brokers and prop firms"
                className="h-11 flex-1 bg-transparent text-[15px] text-atl-ice outline-none placeholder:text-atl-steel"
              />
              <button type="button" onClick={closePicker} className="atl-icon-btn" aria-label="Close">
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <ul className="max-h-[60vh] overflow-y-auto p-1.5">
              {pickerResults.map((e) => (
                <li key={e.type + ':' + e.slug}>
                  <button
                    type="button"
                    onClick={() => setSlot(pickerForSlot, e)}
                    className="flex w-full items-center gap-3 rounded-md p-2 text-left hover:bg-white/5"
                  >
                    <LogoMark logo={e.logo} name={e.name} logoColor={e.logoColor} size={36} radius={8} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] text-atl-ice">{e.name}</span>
                      <span className="block text-[13px] text-atl-steel">{e.type === 'broker' ? 'Broker' : 'Prop firm'}, rated {e.trustScore.toFixed(1)}</span>
                    </span>
                  </button>
                </li>
              ))}
              {pickerResults.length === 0 && <li className="p-4 text-[14px] text-atl-steel">Nothing matches that name.</li>}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

function CellView({ v, empty }: { v: Cell | null; empty: boolean }) {
  if (empty) return <span className="text-atl-steel">Empty</span>;
  if (v === null) return <span className="text-atl-steel">{DASH}</span>;
  if (typeof v === 'string') return <span className="text-atl-ice">{v}</span>;
  if (!v.confirmed.length && !v.claimed.length) return <span className="text-atl-steel">{DASH}</span>;
  return (
    <div className="space-y-1.5 text-[13.5px]">
      {v.confirmed.length > 0 && (
        <p className="text-atl-mint">
          <span aria-hidden="true" className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-atl-mint align-middle" />
          Confirmed: {v.confirmed.join(', ')}
        </p>
      )}
      {v.claimed.length > 0 && (
        <p className="text-atl-amber">
          <span aria-hidden="true" className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-atl-amber align-middle" />
          Claimed: {v.claimed.join(', ')}
        </p>
      )}
    </div>
  );
}

function SlotHeader({ slot, onPick, onClear }: { slot: Slot; onPick: (el: HTMLElement) => void; onClear: () => void }) {
  if (!slot) {
    return (
      <button
        type="button"
        onClick={(e) => onPick(e.currentTarget)}
        className="flex min-h-[92px] w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-atl-strong text-[14px] text-atl-steel transition-colors hover:border-atl-arc hover:text-atl-ice"
      >
        <Plus className="h-5 w-5" aria-hidden="true" />
        Add a broker or firm
      </button>
    );
  }
  return (
    <div className="flex min-h-[92px] flex-col gap-2">
      <div className="flex items-start justify-between gap-2">
        <LogoMark logo={slot.logo} name={slot.name} logoColor={slot.logoColor} size={40} radius={8} />
        <button type="button" onClick={onClear} className="atl-icon-btn -mr-2 -mt-2 h-10 w-10" aria-label={`Remove ${slot.name}`}>
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <div>
        <div className="text-[15px] font-semibold leading-tight text-atl-ice">{slot.name}</div>
        <div className="text-[13px] text-atl-steel">{slot.type === 'broker' ? 'Broker' : 'Prop firm'}</div>
      </div>
      <button type="button" onClick={(e) => onPick(e.currentTarget)} className="-mb-2 -mt-1 inline-flex min-h-[40px] items-center self-start text-[13px] text-atl-arc hover:underline">
        Change
      </button>
    </div>
  );
}
