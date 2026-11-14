// Accessible, dependency-free charts for the report. Server components: plain HTML and CSS widths, so they
// render without JavaScript, scale to any width and read correctly with a screen reader (each chart carries a
// visually hidden data table, and the visible bars are aria-hidden).

import type { ReactNode } from 'react';
import { SKIN as S } from './skin';

const fmt = (n: number) => n.toLocaleString('en-US');

export function Figure({ id, title, caption, children, source }: { id?: string; title: string; caption?: ReactNode; children: ReactNode; source?: ReactNode }) {
  return (
    <figure id={id} className={`${S.panel} scroll-mt-24 p-5 md:p-6`}>
      <figcaption>
        <h3 className={`text-[17px] font-semibold leading-snug ${S.ice}`}>{title}</h3>
        {caption && <p className={`mt-1 text-[14px] leading-relaxed ${S.muted}`}>{caption}</p>}
      </figcaption>
      <div className="mt-5">{children}</div>
      {source && <p className={`mt-4 text-[13px] leading-relaxed ${S.muted}`}>{source}</p>}
    </figure>
  );
}

/** Horizontal bars. value is a count; pct (optional) is shown instead of the count when given. */
export function BarList({ rows, color = S.color.accent, unit = '', max, labelWidth = 150, caption }: {
  rows: { label: string; value: number; pct?: number; note?: string }[]; color?: string; unit?: string; max?: number; labelWidth?: number; caption: string;
}) {
  const top = max ?? Math.max(1, ...rows.map((r) => (r.pct ?? r.value)));
  return (
    <>
      <ul className="space-y-2.5" aria-hidden="true">
        {rows.map((r) => {
          const v = r.pct ?? r.value;
          return (
            <li key={r.label} className="grid items-center gap-x-3 gap-y-1" style={{ gridTemplateColumns: `minmax(0,${labelWidth}px) minmax(0,1fr) auto` }}>
              <span className={`truncate text-[13.5px] ${S.soft}`} title={r.label}>{r.label}</span>
              <span className="h-3 overflow-hidden rounded-sm" style={{ background: S.color.track }}>
                <span className="block h-full rounded-sm" style={{ width: `${Math.max(0.6, (v / top) * 100)}%`, background: color }} />
              </span>
              <span className={`${S.num} min-w-[3.5rem] text-right text-[13.5px] ${S.ice}`}>
                {r.pct !== undefined ? `${r.pct}%` : `${fmt(r.value)}${unit}`}
              </span>
            </li>
          );
        })}
      </ul>
      <table className="sr-only">
        <caption>{caption}</caption>
        <thead><tr><th scope="col">Item</th><th scope="col">Value</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r.label}><th scope="row">{r.label}</th><td>{r.pct !== undefined ? `${r.pct}% (${fmt(r.value)})` : `${fmt(r.value)}${unit}`}</td></tr>)}</tbody>
      </table>
    </>
  );
}

/** Stacked horizontal bars, e.g. confirmed / claimed / ended licences per regulator. */
export function StackedBars({ rows, series, caption, labelWidth = 130 }: {
  rows: { label: string; values: number[] }[]; series: { name: string; color: string }[]; caption: string; labelWidth?: number;
}) {
  const top = Math.max(1, ...rows.map((r) => r.values.reduce((a, b) => a + b, 0)));
  return (
    <>
      <Legend series={series} />
      <ul className="mt-4 space-y-2.5" aria-hidden="true">
        {rows.map((r) => {
          const total = r.values.reduce((a, b) => a + b, 0);
          return (
            <li key={r.label} className="grid items-center gap-x-3" style={{ gridTemplateColumns: `minmax(0,${labelWidth}px) minmax(0,1fr) auto` }}>
              <span className={`truncate text-[13.5px] ${S.soft}`} title={r.label}>{r.label}</span>
              <span className="flex h-3 overflow-hidden rounded-sm" style={{ background: S.color.track }}>
                <span className="flex h-full" style={{ width: `${(total / top) * 100}%` }}>
                  {r.values.map((v, i) => v > 0 && <span key={i} className="block h-full" style={{ width: `${(v / total) * 100}%`, background: series[i].color }} />)}
                </span>
              </span>
              <span className={`${S.num} min-w-[2.5rem] text-right text-[13.5px] ${S.ice}`}>{fmt(total)}</span>
            </li>
          );
        })}
      </ul>
      <table className="sr-only">
        <caption>{caption}</caption>
        <thead><tr><th scope="col">Item</th>{series.map((s) => <th key={s.name} scope="col">{s.name}</th>)}<th scope="col">Total</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r.label}><th scope="row">{r.label}</th>{r.values.map((v, i) => <td key={i}>{v}</td>)}<td>{r.values.reduce((a, b) => a + b, 0)}</td></tr>)}</tbody>
      </table>
    </>
  );
}

export function Legend({ series }: { series: { name: string; color: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1.5" aria-hidden="true">
      {series.map((s) => (
        <li key={s.name} className={`flex items-center gap-2 text-[13px] ${S.soft}`}>
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: s.color }} />{s.name}
        </li>
      ))}
    </ul>
  );
}

/** Vertical columns (a histogram). Labels sit under each column. */
export function Columns({ rows, caption, color = S.color.accent, highlight }: {
  rows: { label: string; value: number; color?: string }[]; caption: string; color?: string; highlight?: string;
}) {
  const top = Math.max(1, ...rows.map((r) => r.value));
  return (
    <>
      <div className="flex h-[200px] items-end gap-1.5 sm:gap-3" aria-hidden="true">
        {rows.map((r) => (
          <div key={r.label} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end">
            <span className={`${S.num} mb-1 text-[13px] ${S.ice}`}>{fmt(r.value)}</span>
            <span className="w-full rounded-t-sm" style={{ height: `${Math.max(1, (r.value / top) * 100)}%`, background: r.color ?? color, outline: highlight === r.label ? `2px solid ${S.color.text}` : undefined }} />
          </div>
        ))}
      </div>
      <div className={`mt-2 flex gap-1.5 border-t pt-2 sm:gap-3 ${S.line}`} aria-hidden="true">
        {rows.map((r) => <span key={r.label} className={`${S.num} min-w-0 flex-1 text-center text-[13px] leading-tight ${S.muted}`}>{r.label}</span>)}
      </div>
      <table className="sr-only">
        <caption>{caption}</caption>
        <thead><tr><th scope="col">Range</th><th scope="col">Count</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r.label}><th scope="row">{r.label}</th><td>{r.value}</td></tr>)}</tbody>
      </table>
    </>
  );
}

/** One proportion as a thin bar, used inline ("69% offer MT5"). */
export function Meter({ value, of, color = S.color.accent, label }: { value: number; of: number; color?: string; label: string }) {
  const p = of ? Math.round((value / of) * 100) : 0;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className={`text-[14px] ${S.soft}`}>{label}</span>
        <span className={`${S.num} text-[14px] ${S.ice}`}>{p}% <span className={S.muted}>({fmt(value)} of {fmt(of)})</span></span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-sm" style={{ background: S.color.track }} role="img" aria-label={`${label}: ${p}%, ${value} of ${of}`}>
        <span className="block h-full rounded-sm" style={{ width: `${p}%`, background: color }} />
      </div>
    </div>
  );
}

export function Stat({ value, label, note, color }: { value: ReactNode; label: string; note?: ReactNode; color?: string }) {
  return (
    <div className="p-4 md:p-5">
      <dt className={`text-[13.5px] ${S.soft}`}>{label}</dt>
      <dd className={`${S.num} ${S.display} mt-1 text-[clamp(2rem,4.4vw,2.9rem)] font-semibold leading-none`} style={{ color: color ?? S.color.text }}>{value}</dd>
      {note && <dd className={`mt-2 text-[13px] leading-snug ${S.muted}`}>{note}</dd>}
    </div>
  );
}
