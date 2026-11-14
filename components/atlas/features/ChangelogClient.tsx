'use client';

// "What we checked": dated log of licence status changes, warnings, new brokers and data refreshes.
// Data: ./data/changelog.json (data-validation/scripts/features/build-features.js), built from the dataset's own
// dates plus a snapshot diff between pipeline runs.

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { SKIN as S } from './skin';

export type LogItem = { s?: string | null; t: string; u?: string };
export type LogEntry = { date: string; kind: string; title: string; note?: string; items?: LogItem[] };

export const KINDS: Record<string, { label: string; color: 'warn' | 'claimed' | 'confirmed' | 'accent' | 'muted' }> = {
  'licence-status': { label: 'Licence status', color: 'claimed' },
  warning: { label: 'Warnings about our brokers', color: 'warn' },
  'new-brokers': { label: 'New brokers', color: 'confirmed' },
  status: { label: 'Operating status', color: 'claimed' },
  news: { label: 'Company news', color: 'accent' },
  'licence-checks': { label: 'Register checks', color: 'confirmed' },
  'warning-list': { label: 'Warning lists', color: 'warn' },
  reviews: { label: 'Trustpilot', color: 'accent' },
  research: { label: 'Broker facts', color: 'accent' },
  refresh: { label: 'Data refresh', color: 'muted' },
};
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const day = (d: string) => `${Number(d.slice(8, 10))} ${MON[Number(d.slice(5, 7)) - 1].slice(0, 3)}`;
const month = (d: string) => `${MON[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}`;
const host = (u?: string) => { if (!u) return null; try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return null; } };

export default function ChangelogClient({ entries, hrefs }: { entries: LogEntry[]; hrefs: Record<string, string> }) {
  const [kind, setKind] = useState<string>('all');
  const [months, setMonths] = useState(3);
  const [q, setQ] = useState('');
  const counts = useMemo(() => { const c: Record<string, number> = {}; for (const e of entries) c[e.kind] = (c[e.kind] ?? 0) + 1; return c; }, [entries]);
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return entries.filter((e) => (kind === 'all' || e.kind === kind) &&
      (!needle || e.title.toLowerCase().includes(needle) || (e.items ?? []).some((it) => it.t.toLowerCase().includes(needle))));
  }, [entries, kind, q]);
  const groups = useMemo(() => {
    const g: [string, LogEntry[]][] = [];
    for (const e of list) { const m = e.date.slice(0, 7); const last = g[g.length - 1]; if (last && last[0] === m) last[1].push(e); else g.push([m, [e]]); }
    return g;
  }, [list]);
  const shown = q.trim() ? groups : groups.slice(0, months);

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by type">
        <button type="button" onClick={() => setKind('all')} aria-pressed={kind === 'all'} className={`${S.chip} ${kind === 'all' ? S.chipOn : ''}`}>
          Everything <span className={`ml-1.5 ${S.num} ${S.muted}`}>{entries.length}</span>
        </button>
        {Object.entries(KINDS).filter(([k]) => counts[k]).map(([k, v]) => (
          <button key={k} type="button" onClick={() => { setKind(k); setMonths(3); }} aria-pressed={kind === k} className={`${S.chip} ${kind === k ? S.chipOn : ''}`}>
            <span className="mr-2 h-2 w-2 rounded-full" style={{ background: S.color[v.color] }} aria-hidden="true" />
            {v.label} <span className={`ml-1.5 ${S.num} ${S.muted}`}>{counts[k]}</span>
          </button>
        ))}
      </div>

      <label className="mt-4 flex max-w-sm items-center gap-2">
        <span className="sr-only">Search the log for a broker</span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for a broker" className={`${S.input} w-full`} />
      </label>
      {q && <p className={`mt-3 text-[14px] ${S.muted}`} aria-live="polite">{list.length} {list.length === 1 ? 'entry mentions' : 'entries mention'} &ldquo;{q}&rdquo;.</p>}
      <div className="mt-8 space-y-10">
        {shown.map(([m, es]) => (
          <section key={m} aria-labelledby={`m-${m}`}>
            <h2 id={`m-${m}`} className={`${S.display} text-[24px] font-semibold ${S.ice}`}>{month(`${m}-01`)}</h2>
            <ol className={`mt-3 border-l ${S.line}`}>
              {es.map((e, i) => {
                const k = KINDS[e.kind] ?? { label: e.kind, color: 'muted' as const };
                return (
                  <li key={`${e.date}-${e.kind}-${i}`} className="relative grid grid-cols-1 gap-1 py-3 pl-5 sm:grid-cols-[84px_minmax(0,1fr)] sm:gap-4">
                    <span className="absolute -left-[5px] top-[19px] h-[9px] w-[9px] rounded-full" style={{ background: S.color[k.color] }} aria-hidden="true" />
                    <span className={`${S.num} text-[13.5px] ${S.muted}`}><time dateTime={e.date}>{day(e.date)}</time></span>
                    <div className="min-w-0">
                      <p className={`text-[13px] ${S.muted}`}>{k.label}</p>
                      <p className={`mt-0.5 text-[15.5px] leading-snug ${S.ice}`}>{e.title}</p>
                      {e.note && <p className={`mt-1 text-[14px] leading-relaxed ${S.soft}`}>{e.note}</p>}
                      {e.items && e.items.length > 0 && (e.items.length <= 3 ? (
                        <ItemList items={e.items} hrefs={hrefs} />
                      ) : (
                        <details className="atl-faq mt-1.5">
                          <summary className={`${S.link} inline-flex min-h-[36px] items-center text-[14px]`}>Show all {e.items.length}</summary>
                          <ItemList items={e.items} hrefs={hrefs} />
                        </details>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
      {!q.trim() && groups.length > months && (
        <div className="mt-8 text-center">
          <button type="button" className={S.btn} onClick={() => setMonths(months + 3)}>Show older entries</button>
        </div>
      )}
    </div>
  );
}

function ItemList({ items, hrefs }: { items: LogItem[]; hrefs: Record<string, string> }) {
  return (
    <ul className={`mt-1.5 space-y-1 text-[14px] ${S.body}`}>
      {items.map((it, i) => {
        const href = it.s ? hrefs[it.s] : undefined;
        const h = host(it.u);
        return (
          <li key={i}>
            {href ? <Link href={href} className={S.link}>{it.t}</Link> : it.t}
            {h && <> <a href={it.u} target="_blank" rel="noopener noreferrer nofollow" className={`${S.link} text-[13px] opacity-80`}>{h}</a></>}
          </li>
        );
      })}
    </ul>
  );
}
