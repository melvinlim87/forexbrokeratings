'use client';

/**
 * Data panels Atlas answers with. Colour is meaning only:
 * mint = licence confirmed, amber = claimed / caution, red = closed or warned.
 */

import Link from 'next/link';
import { useState } from 'react';
import type { Block, IdxBroker, IdxProp, IdxWatch, Status } from './engine';
import { brokerPath, firmPath } from '@/lib/routes';

const cur = (c?: string) => (c === 'EUR' ? '€' : c === 'GBP' ? '£' : '$');
const fmt = (n: number, c?: string) => `${cur(c)}${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
const reviewHref = (s: string) => (brokerPath(s) ?? '/brokers/');
const firmHref = (s: string) => (firmPath(s) ?? '/prop-firms/');

const STATUS_LABEL: Record<Status, [string, string]> = {
  ok: ['Operating', 'text-atl-mint border-atl-mint/40'],
  warn: ['Regulator warning', 'text-atl-red border-atl-red/50'],
  closed: ['Closed', 'text-atl-red border-atl-red/50'],
  changing: ['Changing hands', 'text-atl-amber border-atl-amber/45'],
  unknown: ['Unconfirmed', 'text-atl-amber border-atl-amber/45'],
  dup: ['Group entity', 'text-atl-steel border-atl-strong'],
  stock: ['Stock broker', 'text-atl-steel border-atl-strong'],
};

const SUB_LABEL: Record<string, string> = { rebranded: 'Rebranded', acquired: 'Ownership change', 'no-new-clients': 'No new clients', suspended: 'No new clients' };
const pips = (n: number) => `${Number.isInteger(n) ? n.toFixed(1) : n} pips`;

export function StatusChip({ st, os }: { st: Status; os?: string }) {
  const [base, cls] = STATUS_LABEL[st] ?? STATUS_LABEL.ok;
  const label = st === 'changing' && os && SUB_LABEL[os] ? SUB_LABEL[os] : base;
  return <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[12px] font-semibold ${cls}`}>{label}</span>;
}

function Licences({ b, compact = false }: { b: IdxBroker; compact?: boolean }) {
  const lc = b.lc || [];
  const lu = b.lu || [];
  if (!b.cur) {
    return (
      <div className="flex flex-wrap gap-1">
        {b.rg.slice(0, compact ? 3 : 8).map((r) => (
          <span key={r} className="rounded-md border border-atl-amber/40 px-1.5 py-0.5 text-[12px] text-atl-amber" title="Listed, not yet individually confirmed">{r}</span>
        ))}
        {!b.rg.length && <span className="text-[12px] text-atl-steel">None on record</span>}
      </div>
    );
  }
  const seen = new Set<string>();
  const conf = lc.filter(([r]) => !seen.has(r) && seen.add(r));
  const claim = lu.filter(([r]) => !seen.has(r) && seen.add(r));
  return (
    <div className="flex flex-wrap gap-1">
      {conf.slice(0, compact ? 3 : 8).map(([r, n]) => (
        <span key={`c-${r}`} className="rounded-md border border-atl-mint/45 bg-atl-mint/[0.07] px-1.5 py-0.5 text-[12px] font-semibold text-atl-mint" title={`Confirmed: ${r} ${n}`}>{r}</span>
      ))}
      {claim.slice(0, compact ? 2 : 6).map(([r, n]) => (
        <span key={`u-${r}`} className="rounded-md border border-dashed border-atl-amber/45 px-1.5 py-0.5 text-[12px] text-atl-amber" title={`Claimed, not yet confirmed: ${r} ${n}`}>{r}</span>
      ))}
      {!conf.length && !claim.length && <span className="text-[12px] text-atl-steel">None confirmed</span>}
    </div>
  );
}

function Fact({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-[12px] text-atl-steel">{label}</dt>
      <dd className="tnum truncate text-[15px] text-atl-ice">{value ?? 'Not listed'}</dd>
    </div>
  );
}

function BrokerPanel({ b }: { b: IdxBroker }) {
  return (
    <article className="atl-panel p-4 md:p-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h3 className="font-display text-[22px] font-semibold text-atl-ice">{b.n}</h3>
          <StatusChip st={b.st} os={b.os} />
        </div>
        <div className="tnum font-display text-[28px] font-semibold text-atl-ice">
          {b.r.toFixed(1)}<span className="text-[15px] text-atl-steel">/10</span>
        </div>
      </header>

      <div className="mt-4 grid gap-4 md:grid-cols-[1.2fr_1fr]">
        <section aria-label="Licences">
          <h4 className="mb-2 text-[13px] font-semibold text-atl-ice">Licences</h4>
          <ul className="space-y-1.5 text-[13.5px]">
            {(b.lc || []).map(([r, n]) => (
              <li key={`lc-${r}-${n}`} className="flex gap-2"><span className="mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full bg-atl-mint" /><span className="text-atl-ice">{r} <span className="tnum text-atl-steel">{n}</span></span></li>
            ))}
            {(b.lu || []).map(([r, n]) => (
              <li key={`lu-${r}-${n}`} className="flex gap-2"><span className="mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full border border-atl-amber" /><span className="text-atl-steel">{r} {n} <span className="text-atl-amber">claimed</span></span></li>
            ))}
            {(b.lx || []).map(([r, n, s]) => (
              <li key={`lx-${r}-${n}`} className="flex gap-2"><span className="mt-[6px] h-1.5 w-1.5 shrink-0 rounded-full bg-atl-red" /><span className="text-atl-steel line-through decoration-atl-red/60">{r} {n}</span><span className="text-atl-red">{s}</span></li>
            ))}
            {b.cur && !(b.lc?.length || b.lu?.length || b.lx?.length) && <li className="text-atl-steel">No licence confirmed or claimed.</li>}
            {!b.cur && <li className="text-atl-steel">Listed: {b.rg.join(', ') || 'none'} (not yet individually confirmed)</li>}
          </ul>
          {b.w1 && <p className="mt-3 border-l-2 border-atl-red/60 pl-3 text-[13px] text-atl-steel">{b.w1}</p>}
        </section>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 self-start">
          <Fact label="Minimum deposit" value={b.md === null ? 'Not listed' : b.md === 0 ? 'None' : fmt(b.md)} />
          <Fact label="Max leverage" value={b.lev?.replace('Up to ', '')} />
          <Fact label="EUR/USD avg spread" value={typeof b.sp === 'number' ? pips(b.sp) : 'Not listed'} />
          <Fact label="Commission (round turn)" value={typeof b.cm === 'number' ? (b.cm ? fmt(b.cm) : 'None') : 'Not listed'} />
          <Fact label="Platforms" value={b.pf.slice(0, 4).join(', ')} />
          <Fact label="Trustpilot" value={b.tp ? (b.tp[0] === null ? 'Score withheld' : `${b.tp[0]}/5 (${b.tp[1].toLocaleString()})`) : 'Not listed'} />
          <Fact label="Founded" value={b.f} />
          <Fact label="Indicative cashback" value={b.cb && (b.st === 'ok' || b.st === 'changing') ? `${fmt(b.cb)}/lot` : 'Not offered'} />
        </dl>
      </div>
      <footer className="mt-4 flex flex-wrap gap-2">
        <Link href={reviewHref(b.s)} className="atl-btn">Full review</Link>
      </footer>
    </article>
  );
}

function BrokerTable({ items, sortedBy }: { items: IdxBroker[]; sortedBy: string }) {
  if (!items.length) return null;
  return (
    <div className="atl-panel overflow-hidden">
      <div className="hidden md:block">
        <table className="w-full text-left text-[14px]">
          <caption className="sr-only">Brokers ranked by {sortedBy}</caption>
          <thead className="text-[12px] text-atl-steel">
            <tr className="border-b border-atl-line">
              <th className="px-4 py-2.5 font-medium">Broker</th>
              <th className="px-2 py-2.5 font-medium">Rating</th>
              <th className="px-2 py-2.5 font-medium">Licences</th>
              <th className="px-2 py-2.5 font-medium">Min deposit</th>
              <th className="px-2 py-2.5 font-medium">EUR/USD</th>
              <th className="px-2 py-2.5 font-medium">Platforms</th>
              <th className="px-4 py-2.5" />
            </tr>
          </thead>
          <tbody>
            {items.map((b) => (
              <tr key={b.s} className="border-b border-atl-line last:border-0">
                <td className="px-4 py-2.5 font-semibold text-atl-ice">{b.n}{b.st !== 'ok' && <span className="ml-2"><StatusChip st={b.st} os={b.os} /></span>}</td>
                <td className="tnum px-2 py-2.5 text-atl-ice">{b.r.toFixed(1)}</td>
                <td className="px-2 py-2.5"><Licences b={b} compact /></td>
                <td className="tnum px-2 py-2.5">{b.md === null ? 'Not listed' : b.md === 0 ? 'None' : fmt(b.md)}</td>
                <td className="tnum px-2 py-2.5">{typeof b.sp === 'number' ? pips(b.sp) : 'Not listed'}</td>
                <td className="px-2 py-2.5 text-atl-steel">{b.pf.slice(0, 3).join(', ')}</td>
                <td className="px-4 py-2.5 text-right"><Link className="atl-link" href={reviewHref(b.s)}>Review</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="divide-y divide-atl-line md:hidden">
        {items.map((b) => (
          <li key={b.s} className="flex flex-col gap-1.5 p-3">
            <div className="flex items-center justify-between gap-2">
              <Link href={reviewHref(b.s)} className="font-semibold text-atl-ice">{b.n}</Link>
              <span className="tnum text-atl-ice">{b.r.toFixed(1)}</span>
            </div>
            <Licences b={b} compact />
            <div className="tnum text-[13px] text-atl-steel">
              {b.md === null ? '' : b.md === 0 ? 'No minimum' : `Min ${fmt(b.md)}`}{typeof b.sp === 'number' ? `, ${b.sp} pips` : ''}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function CompareTable({ items }: { items: IdxBroker[] }) {
  type Row = [string, (b: IdxBroker) => React.ReactNode, ((b: IdxBroker) => number | null)?, ('high' | 'low')?];
  const rows: Row[] = [
    ['Status', (b) => <StatusChip st={b.st} os={b.os} />],
    ['Rating', (b) => `${b.r.toFixed(1)}/10`, (b) => b.r, 'high'],
    ['Licences', (b) => <Licences b={b} />],
    ['Confirmed licences', (b) => (b.cur ? String(b.lc?.length ?? 0) : 'Not reviewed'), (b) => (b.cur ? b.lc?.length ?? 0 : null), 'high'],
    ['Minimum deposit', (b) => (b.md === null ? 'Not listed' : b.md === 0 ? 'None' : fmt(b.md)), (b) => b.md, 'low'],
    ['EUR/USD avg spread', (b) => (typeof b.sp === 'number' ? pips(b.sp) : 'Not listed'), (b) => (typeof b.sp === 'number' ? b.sp : null), 'low'],
    ['Commission (round turn)', (b) => (typeof b.cm === 'number' ? (b.cm ? fmt(b.cm) : 'None') : 'Not listed'), (b) => (typeof b.cm === 'number' ? b.cm : null), 'low'],
    ['Max leverage', (b) => b.lev?.replace('Up to ', '') ?? 'Not listed'],
    ['Platforms', (b) => b.pf.join(', ')],
    ['Trustpilot', (b) => (b.tp ? (b.tp[0] === null ? 'Withheld' : `${b.tp[0]}/5`) : 'Not listed'), (b) => (b.tp?.[0] ?? null), 'high'],
    ['Indicative cashback', (b) => (b.cb ? `${fmt(b.cb)}/lot` : 'Not listed'), (b) => b.cb ?? null, 'high'],
  ];
  return (
    <div className="atl-panel overflow-x-auto">
      <table className="w-full min-w-[560px] text-left text-[14px]">
        <thead>
          <tr className="border-b border-atl-line">
            <th className="w-44 px-4 py-3" />
            {items.map((b) => (
              <th key={b.s} className="px-3 py-3 font-display text-[18px] font-semibold text-atl-ice">
                <Link href={reviewHref(b.s)} className="hover:underline">{b.n}</Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, render, metric, better]) => {
            const vals = metric ? items.map(metric) : [];
            const valid = vals.filter((v): v is number => typeof v === 'number');
            const best = valid.length > 1 && new Set(valid).size > 1 ? (better === 'low' ? Math.min(...valid) : Math.max(...valid)) : null;
            return (
              <tr key={label} className="border-b border-atl-line last:border-0">
                <th scope="row" className="px-4 py-2.5 text-[13px] font-medium text-atl-steel">{label}</th>
                {items.map((b, i) => (
                  <td key={b.s} className={`tnum px-3 py-2.5 ${best !== null && vals[i] === best ? 'font-semibold text-atl-arc' : 'text-atl-ice'}`}>{render(b)}</td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="border-t border-atl-line px-4 py-2 text-[12px] text-atl-steel">Blue marks the better value in each row. Cashback is indicative.</p>
    </div>
  );
}

function PropPanel({ p }: { p: IdxProp }) {
  const sizes = p.px ? Object.keys(p.px).map(Number).sort((a, b) => a - b) : [];
  return (
    <article className="atl-panel p-4 md:p-5">
      <header className="flex flex-wrap items-center gap-3">
        <h3 className="font-display text-[22px] font-semibold text-atl-ice">{p.n}</h3>
        <StatusChip st={p.st} />
        {p.model && <span className="text-[13px] text-atl-steel">{p.model}</span>}
      </header>
      {p.prog && <p className="mt-1 text-[14px] text-atl-steel">{p.prog}{p.per === 'month' ? ', billed monthly' : ''}</p>}
      {sizes.length > 0 && p.st === 'ok' && (
        <table className="mt-3 w-full max-w-lg text-[14px]">
          <thead className="text-[12px] text-atl-steel"><tr><th className="py-1 text-left font-medium">Account</th><th className="py-1 text-right font-medium">List price</th><th className="py-1 text-right font-medium">With code</th></tr></thead>
          <tbody>
            {sizes.map((s) => {
              const [list, disc] = p.px![String(s)];
              return (
                <tr key={s} className="border-t border-atl-line">
                  <td className="tnum py-1.5 text-atl-ice">{s >= 1_000_000 ? `${s / 1_000_000}M` : `${s / 1000}K`}</td>
                  <td className="tnum py-1.5 text-right text-atl-steel">{fmt(list, p.cur)}</td>
                  <td className="tnum py-1.5 text-right text-atl-ice">{disc < list ? fmt(disc, p.cur) : 'No discount'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      <dl className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Fact label="Profit split" value={p.split} />
        <Fact label="Markets" value={p.asset} />
        <Fact label="Code" value={p.code ? p.code[0] : 'None live'} />
        <Fact label="Founded" value={p.f} />
      </dl>
      <footer className="mt-4"><Link href={firmHref(p.s)} className="atl-btn">Full review</Link></footer>
    </article>
  );
}

function PropTable({ items, size }: { items: IdxProp[]; size?: number }) {
  if (!items.length) return null;
  const priceOf = (p: IdxProp) => {
    if (!p.px) return null;
    const k = size ? String(size) : Object.keys(p.px).sort((a, b) => Number(a) - Number(b))[0];
    return p.px[k] ? { k: Number(k), v: p.px[k] } : null;
  };
  return (
    <div className="atl-panel overflow-x-auto">
      <table className="w-full min-w-[520px] text-left text-[14px]">
        <thead className="text-[12px] text-atl-steel">
          <tr className="border-b border-atl-line">
            <th className="px-4 py-2.5 font-medium">Firm</th>
            <th className="px-2 py-2.5 font-medium">Model</th>
            <th className="px-2 py-2.5 font-medium">{size ? `${size / 1000}K price` : 'From'}</th>
            <th className="px-2 py-2.5 font-medium">Code</th>
            <th className="px-4 py-2.5" />
          </tr>
        </thead>
        <tbody>
          {items.map((p) => {
            const pr = priceOf(p);
            return (
              <tr key={p.s} className="border-b border-atl-line last:border-0">
                <td className="px-4 py-2.5 font-semibold text-atl-ice">{p.n}{p.st !== 'ok' && <span className="ml-2"><StatusChip st={p.st} /></span>}</td>
                <td className="px-2 py-2.5 text-atl-steel">{p.model ?? 'Not listed'}</td>
                <td className="tnum px-2 py-2.5 text-atl-ice">
                  {pr && p.st === 'ok' ? `${fmt(pr.v[1], p.cur)}${p.per === 'month' ? '/mo' : ''}${!size ? ` (${pr.k / 1000}K)` : ''}` : 'Not listed'}
                </td>
                <td className="px-2 py-2.5 text-atl-arc">{p.code?.[0] ?? 'None'}</td>
                <td className="px-4 py-2.5 text-right"><Link className="atl-link" href={firmHref(p.s)}>Review</Link></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function WatchList({ items }: { items: IdxWatch[] }) {
  const tone = (s: string) => (s === 'flagged_scam' || s === 'ceased' ? 'var(--a-red)' : 'var(--a-amber)');
  return (
    <ol className="atl-panel divide-y divide-atl-line">
      {items.map((w) => (
        <li key={w.slug} className="grid grid-cols-[72px_1fr] gap-3 px-4 py-3 text-[14px]">
          <span className="tnum text-[13px] text-atl-steel">{w.when || 'Undated'}</span>
          <span>
            <Link href={reviewHref(w.slug)} className="font-semibold text-atl-ice hover:underline">{w.name}</Link>
            <span className="ml-2 inline-block h-1.5 w-1.5 rounded-full align-middle" style={{ background: tone(w.status) }} />
            <span className="block text-atl-steel">{w.headline}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

function Cashback({ b, lots: initial }: { b: IdxBroker; lots: number }) {
  const [lots, setLots] = useState(initial);
  const rate = b.cb ?? 0;
  return (
    <div className="atl-panel p-4 md:p-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[13px] text-atl-steel">{b.n}, indicative {fmt(rate)} per lot</p>
          <p className="tnum font-display text-[40px] font-semibold leading-none text-atl-ice">{fmt(Math.round(rate * lots))}<span className="text-[16px] text-atl-steel"> a month</span></p>
          <p className="tnum mt-1 text-[14px] text-atl-steel">{fmt(Math.round(rate * lots * 12))} a year</p>
        </div>
        <fieldset className="flex flex-wrap gap-1.5" aria-label="Lots per month">
          {[10, 20, 40, 80, 150].map((n) => (
            <button key={n} type="button" onClick={() => setLots(n)} aria-pressed={lots === n} className={`atl-chip ${lots === n ? 'atl-chip-on' : ''}`}>{n} lots</button>
          ))}
        </fieldset>
      </div>
      <p className="mt-3 text-[12px] text-atl-steel">Indicative until confirmed in your account. Cashback never makes a broker safer — check the licence panel first.</p>
    </div>
  );
}

export function AtlasBlock({ block, onAsk }: { block: Block; onAsk: (q: string) => void }) {
  switch (block.kind) {
    case 'broker': return <BrokerPanel b={block.b} />;
    case 'brokers': return <BrokerTable items={block.items} sortedBy={block.sortedBy} />;
    case 'compare': return <CompareTable items={block.items} />;
    case 'prop': return <PropPanel p={block.p} />;
    case 'props': return <PropTable items={block.items} size={block.size} />;
    case 'watch': return <WatchList items={block.items} />;
    case 'cashback': return <Cashback b={block.b} lots={block.lots} />;
    case 'help':
      return (
        <div className="atl-panel grid gap-2 p-4 text-[14px] text-atl-steel md:grid-cols-2">
          {[
            ['Check a firm', 'Is XM regulated?'],
            ['Filter the market', 'FCA brokers with MT5 under $200'],
            ['Compare', 'Pepperstone vs IC Markets'],
            ['Prop firm prices', 'Cheapest 100K prop challenge'],
            ['What changed', 'Which brokers closed this year?'],
            ['Cashback', 'Cashback on 40 lots with IC Markets'],
          ].map(([label, q]) => (
            <button key={q} type="button" onClick={() => onAsk(q)} className="flex items-baseline justify-between gap-3 rounded-lg border border-atl-line px-3 py-2.5 text-left transition-colors hover:border-atl-strong">
              <span className="text-atl-ice">{label}</span>
              <span className="text-[13px]">{q}</span>
            </button>
          ))}
        </div>
      );
  }
}
