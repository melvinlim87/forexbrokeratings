'use client';

/**
 * Two calculators, Atlas style:
 *  - Cashback: indicative rebate for a broker / account / monthly volume, with the
 *    share of the EUR/USD trading cost it returns.
 *  - Prop challenge: real list price, price with a live code, and the profit
 *    needed to earn the fee back at the firm's split.
 * Numbers come from the verified index; rebates stay labelled "indicative".
 */

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { askAtlas, useAtlasIndex } from './atlasIndex';
import type { IdxBroker, IdxProp } from './engine';
import { brokerPath, firmPath } from '@/lib/routes';

const sym = (c?: string) => (c === 'EUR' ? '€' : c === 'GBP' ? '£' : '$');
const money = (n: number, c?: string, dp = 0) => `${sym(c)}${n.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp })}`;
const LOT_STEPS = [5, 10, 20, 40, 60, 100, 150, 250, 400, 600];

/** Smoothly tweens a number toward its target (instant under reduced motion). */
function useTween(target: number, ms = 450) {
  const [v, setV] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setV(target); from.current = target; return; }
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / ms);
      const e = 1 - Math.pow(1 - k, 3);
      const n = a + (target - a) * e;
      setV(n);
      if (k < 1) raf = requestAnimationFrame(tick); else from.current = target;
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); from.current = target; };
  }, [target, ms]);
  return v;
}

function Picker<T extends { s: string; n: string }>({ label, items, value, onChange }: { label: string; items: T[]; value: string; onChange: (s: string) => void }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const current = items.find((i) => i.s === value);
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (t ? items.filter((i) => i.n.toLowerCase().includes(t)) : items).slice(0, 8);
  }, [items, q]);
  return (
    <div className="relative">
      <label className="mb-1 block text-[12px] text-atl-steel" htmlFor={`pick-${label}`}>{label}</label>
      <input
        id={`pick-${label}`}
        value={open ? q : current?.n ?? ''}
        onFocus={() => { setOpen(true); setQ(''); }}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search…"
        autoComplete="off"
        role="combobox"
        aria-expanded={open}
        aria-controls={`pick-${label}-list`}
        className="h-11 w-full rounded-lg border border-atl-line bg-black/30 px-3 text-[15px] text-atl-ice outline-none focus:border-atl-arc"
      />
      {open && (
        <ul id={`pick-${label}-list`} role="listbox" className="atl-panel absolute left-0 right-0 top-full z-30 mt-1 max-h-72 overflow-auto p-1">
          {list.map((i) => (
            <li key={i.s} role="option" aria-selected={i.s === value}>
              <button type="button" onMouseDown={(e) => { e.preventDefault(); onChange(i.s); setOpen(false); }} className="w-full rounded-md px-3 py-2 text-left text-[14px] text-atl-ice hover:bg-white/5">
                {i.n}
              </button>
            </li>
          ))}
          {!list.length && <li className="px-3 py-2 text-[13px] text-atl-steel">No match</li>}
        </ul>
      )}
    </div>
  );
}

function CashbackCalc({ brokers }: { brokers: IdxBroker[] }) {
  const [slug, setSlug] = useState(() => (brokers.find((b) => b.s === 'pepperstone') ?? brokers[0])?.s ?? '');
  const b = brokers.find((x) => x.s === slug) ?? brokers[0];
  const accounts = b?.rr?.length ? b.rr : b?.cb ? [['Standard', b.cb] as [string, number]] : [];
  const [acct, setAcct] = useState(0);
  const [stepIdx, setStepIdx] = useState(3);
  useEffect(() => { setAcct(accounts.length ? accounts.reduce((best, a, i, arr) => (a[1] > arr[best][1] ? i : best), 0) : 0); }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!b) return null;
  const rate = accounts[acct]?.[1] ?? 0;
  const lots = LOT_STEPS[stepIdx];
  const monthly = rate * lots;
  return <CashbackView b={b} brokers={brokers} setSlug={setSlug} accounts={accounts} acct={acct} setAcct={setAcct} stepIdx={stepIdx} setStepIdx={setStepIdx} rate={rate} lots={lots} monthly={monthly} />;
}

function CashbackView(p: {
  b: IdxBroker; brokers: IdxBroker[]; setSlug: (s: string) => void; accounts: [string, number][]; acct: number; setAcct: (i: number) => void;
  stepIdx: number; setStepIdx: (i: number) => void; rate: number; lots: number; monthly: number;
}) {
  const shown = useTween(p.monthly);
  const yearly = useTween(p.monthly * 12);
  const bars = [10, 20, 40, 100, 250, 600];
  const max = p.rate * bars[bars.length - 1] || 1;
  return (
    <article className="atl-panel flex flex-col p-5 md:p-6" aria-labelledby="cb-title">
      <h3 id="cb-title" className="font-display text-[24px] font-semibold text-atl-ice">Cashback calculator</h3>
      <p className="mt-1 text-[14px] text-atl-steel">What your broker&apos;s commission could pay back on the volume you already trade.</p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Picker label="Broker" items={p.brokers} value={p.b.s} onChange={p.setSlug} />
        <div>
          <span className="mb-1 block text-[12px] text-atl-steel">Account</span>
          <div className="flex flex-wrap gap-1.5">
            {p.accounts.map(([name], i) => (
              <button key={name} type="button" aria-pressed={p.acct === i} onClick={() => p.setAcct(i)} className={`atl-chip ${p.acct === i ? 'atl-chip-on' : ''}`}>{name}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5">
        <div className="mb-1 flex items-baseline justify-between text-[12px] text-atl-steel">
          <label htmlFor="cb-lots">Lots traded per month</label>
          <span className="tnum text-[15px] font-semibold text-atl-ice">{p.lots}</span>
        </div>
        <input
          id="cb-lots" type="range" min={0} max={LOT_STEPS.length - 1} step={1} value={p.stepIdx}
          onChange={(e) => p.setStepIdx(Number(e.target.value))}
          aria-valuetext={`${p.lots} lots a month`}
          style={{ ['--fill' as string]: `${(p.stepIdx / (LOT_STEPS.length - 1)) * 100}%` }}
          className="atl-range w-full"
        />
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <p className="text-[13px] text-atl-steel">Indicative cashback</p>
          <p className="tnum font-display text-[56px] font-semibold leading-none text-atl-ice">{money(Math.round(shown))}<span className="text-[18px] text-atl-steel"> a month</span></p>
          <p className="tnum mt-2 text-[14px] text-atl-steel">
            {money(Math.round(yearly))} a year at {money(p.rate, 'USD', 2)} per standard lot
          </p>
        </div>
        <svg viewBox="0 0 180 72" className="h-[72px] w-[180px]" role="img" aria-label="Monthly cashback at different volumes">
          {bars.map((v, i) => {
            const h = Math.max(3, ((p.rate * v) / max) * 60);
            const on = p.lots >= v;
            return (
              <g key={v}>
                <rect x={i * 30 + 4} y={64 - h} width="20" height={h} rx="2" fill={on ? '#64C8FF' : 'rgba(120,190,255,0.22)'} style={{ transition: 'all .4s cubic-bezier(.2,.8,.2,1)' }} />
                <text x={i * 30 + 14} y="71" textAnchor="middle" fontSize="7" fill="#8193A8">{v}</text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
        <Link href={(brokerPath(p.b.s) ?? '/brokers/')} className="atl-btn">{p.b.n} review</Link>
        <button type="button" onClick={() => askAtlas(`Is ${p.b.n} safe?`)} className="atl-chip">Ask Atlas if {p.b.n} is safe</button>
      </div>
      <p className="mt-3 text-[12px] text-atl-steel">Indicative until confirmed in your account. Cashback never makes a broker safer.</p>
    </article>
  );
}

function PropCalc({ props }: { props: IdxProp[] }) {
  const [slug, setSlug] = useState(() => (props.find((p) => p.s === 'ftmo') ?? props[0])?.s ?? '');
  const p = props.find((x) => x.s === slug) ?? props[0];
  const sizes = p?.px ? Object.keys(p.px).map(Number).sort((a, b) => a - b) : [];
  const [size, setSize] = useState<number>(0);
  useEffect(() => { setSize(sizes.includes(100000) ? 100000 : sizes[Math.floor(sizes.length / 2)] ?? 0); }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps
  const [list, withCode] = p?.px?.[String(size)] ?? [0, 0];
  const pay = useTween(withCode || list);
  if (!p) return null;
  // Starting split: the first figure written as "80%", "80/20" or "50-95%"; 80% when the firm doesn't say.
  const split = Math.min(100, Number(String(p.split || '').match(/(\d{2,3})(?=\s*(?:%|\/\d{2}|-\d{2,3}\s*%))/)?.[1] || 80)) / 100;
  const breakEven = (withCode || list) / split;
  const monthly = p.per === 'month';
  return (
    <article className="atl-panel flex flex-col p-5 md:p-6" aria-labelledby="pc-title">
      <h3 id="pc-title" className="font-display text-[24px] font-semibold text-atl-ice">Prop challenge cost</h3>
      <p className="mt-1 text-[14px] text-atl-steel">Real prices from each firm&apos;s own site, with a code only where it genuinely applies.</p>

      <div className="mt-5 grid gap-4">
        <Picker label="Prop firm" items={props} value={p.s} onChange={setSlug} />
        <div>
          <span className="mb-1 block text-[12px] text-atl-steel">Account size{p.prog ? `, ${p.prog}` : ''}</span>
          <div className="flex flex-wrap gap-1.5">
            {sizes.map((s) => (
              <button key={s} type="button" aria-pressed={size === s} onClick={() => setSize(s)} className={`atl-chip tnum ${size === s ? 'atl-chip-on' : ''}`}>
                {s >= 1_000_000 ? `${s / 1_000_000}M` : `${s / 1000}K`}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6">
        <p className="text-[13px] text-atl-steel">You pay</p>
        <p className="tnum font-display text-[56px] font-semibold leading-none text-atl-ice">
          {money(Math.round(pay), p.cur)}{monthly && <span className="text-[18px] text-atl-steel"> a month</span>}
        </p>
        <dl className="tnum mt-3 grid grid-cols-2 gap-3 text-[14px] sm:grid-cols-3">
          <div><dt className="text-[12px] text-atl-steel">List price</dt><dd className={withCode < list ? 'text-atl-steel line-through' : 'text-atl-ice'}>{money(list, p.cur)}</dd></div>
          <div><dt className="text-[12px] text-atl-steel">Code</dt><dd className="text-atl-arc">{withCode < list && p.code ? `${p.code[0]} saves ${money(list - withCode, p.cur)}` : 'None needed'}</dd></div>
          <div className="col-span-2 sm:col-span-1"><dt className="text-[12px] text-atl-steel">Profit to earn the fee back</dt><dd className="text-atl-ice">{money(Math.round(breakEven), p.cur)} <span className="text-atl-steel">({((breakEven / (size || 1)) * 100).toFixed(1)}% at {Math.round(split * 100)}% split)</span></dd></div>
        </dl>
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
        <Link href={(firmPath(p.s) ?? '/prop-firms/')} className="atl-btn">{p.n} review</Link>
        <button type="button" onClick={() => askAtlas(`Cheapest ${size >= 1000 ? `${size / 1000}K` : ''} prop challenge`)} className="atl-chip">Compare cheaper {size >= 1000 ? `${size / 1000}K` : ''} challenges</button>
      </div>
      <p className="mt-3 text-[12px] text-atl-steel">Fees, rules and codes change often. Confirm the price at checkout.</p>
    </article>
  );
}

export default function AtlasCalculators() {
  const { idx, error } = useAtlasIndex();
  const brokers = useMemo(
    () => (idx?.brokers ?? []).filter((b) => (b.st === 'ok' || b.st === 'changing') && (b.rr?.length || b.cb)).sort((a, b) => (b.cur ? 1 : 0) - (a.cur ? 1 : 0) || b.r - a.r),
    [idx],
  );
  const props = useMemo(() => (idx?.props ?? []).filter((p) => p.st === 'ok' && p.v && p.px).sort((a, b) => b.r - a.r), [idx]);
  return (
    <section id="calc" aria-labelledby="calc-title" className="scroll-mt-16">
      <div className="mb-5">
        <h2 id="calc-title" className="font-display text-[34px] font-semibold leading-tight text-atl-ice">Run the numbers</h2>
        <p className="mt-1 max-w-2xl text-[15px] text-atl-steel">Cashback on the lots you already trade, and what a prop challenge really costs after codes.</p>
      </div>
      {error && <p className="text-[14px] text-atl-amber">The registry didn&apos;t load. Refresh to try again.</p>}
      {!idx && !error && <div className="atl-panel h-[420px] animate-pulse" aria-label="Loading calculators" />}
      {idx && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <CashbackCalc brokers={brokers} />
          <PropCalc props={props} />
        </div>
      )}
    </section>
  );
}
