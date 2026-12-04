'use client';

// IB and affiliate programme directory. Data: ./data/ib.json, from each broker's enrichment.ibProgramme facts
// (types, rates, conditions, official URL), each read on the broker's own partner page with a date.

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { LogoMark } from '@/components/logo-mark';
import { SKIN as S } from './skin';
import DownloadData from './DownloadData';

export type IbRow = {
  s: string; n: string; st: string; warned: boolean; page: boolean; p: number;
  types: string[]; typesRaw: string[]; rates: string | null; published: boolean | null;
  conditions: string | null; payout?: string | null; url: string | null; source: string | null; checkedAt: string | null;
};

const TYPES = ['IB', 'CPA', 'Revenue share', 'Multi-tier', 'Rebate', 'Hybrid', 'White label'];
const host = (u: string | null) => { if (!u) return null; try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return null; } };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const short = (d: string | null) => (d && /^\d{4}-\d{2}-\d{2}/.test(d) ? `${Number(d.slice(8, 10))} ${MON[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}` : '');
const STATUS: Record<string, string> = { operating: 'Operating', ceased: 'Closed', acquired: 'Acquired', rebranded: 'Rebranded', 'not-found': 'Site not found', unknown: 'Status unknown', suspended: 'Suspended', flagged_scam: 'Flagged' };

export default function IbDirectory({ rows, hrefs, logos = {} }: { rows: IbRow[]; hrefs: Record<string, string>; logos?: Record<string, string> }) {
  const [types, setTypes] = useState<string[]>([]);
  const [onlyPublished, setOnlyPublished] = useState(false);
  const [safeOnly, setSafeOnly] = useState(true);
  const [q, setQ] = useState('');

  const counts = useMemo(() => Object.fromEntries(TYPES.map((t) => [t, rows.filter((r) => r.types.includes(t)).length])), [rows]);
  const shown = useMemo(() => rows.filter((r) =>
    (!safeOnly || (r.st === 'operating' && !r.warned)) &&
    (!onlyPublished || r.published === true) &&
    types.every((t) => r.types.includes(t)) &&
    (!q || r.n.toLowerCase().includes(q.toLowerCase()))), [rows, types, onlyPublished, safeOnly, q]);

  const toggle = (t: string) => setTypes((x) => (x.includes(t) ? x.filter((y) => y !== t) : [...x, t]));

  return (
    <div>
      <div className={`${S.panel} p-4 md:p-5`}>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Programme type">
          <span className={`mr-1 text-[14px] ${S.muted}`}>Programme type</span>
          {TYPES.filter((t) => counts[t] > 0).map((t) => (
            <button key={t} type="button" onClick={() => toggle(t)} aria-pressed={types.includes(t)} className={`${S.chip} ${types.includes(t) ? S.chipOn : ''}`}>
              {t} <span className={`ml-1.5 ${S.num} ${S.muted}`}>{counts[t]}</span>
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
          <label className={`flex min-h-[44px] cursor-pointer items-center gap-2 text-[14.5px] ${S.soft}`}>
            <input type="checkbox" checked={onlyPublished} onChange={(e) => setOnlyPublished(e.target.checked)} className="h-4 w-4 accent-current" />
            Rates published only
          </label>
          <label className={`flex min-h-[44px] cursor-pointer items-center gap-2 text-[14.5px] ${S.soft}`}>
            <input type="checkbox" checked={safeOnly} onChange={(e) => setSafeOnly(e.target.checked)} className="h-4 w-4" />
            Operating brokers with no regulator warning
          </label>
          <label className="ml-auto flex items-center gap-2">
            <span className="sr-only">Search brokers</span>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a broker" className={`${S.input} w-[220px]`} />
          </label>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className={`text-[14px] ${S.muted}`} aria-live="polite">Showing {shown.length} of {rows.length} programmes.</p>
        <DownloadData data={shown.map(({ n, st, types, rates, conditions, payout, url, checkedAt }) => ({ broker: n, status: st, types, rates, conditions, payout: payout ?? null, url, checkedAt }))} name="forex-ib-programmes.json" label="Download this list (JSON)" />
      </div>

      <div className={`${S.panel} mt-3 hidden overflow-x-auto md:block`}>
        <table className="w-full border-collapse text-left text-[14px]">
          <caption className="sr-only">IB and affiliate programmes by broker</caption>
          <thead>
            <tr className={`border-b ${S.line} ${S.muted}`}>
              <th scope="col" className="px-4 py-3 font-semibold">Broker</th>
              <th scope="col" className="px-3 py-3 font-semibold">Types</th>
              <th scope="col" className="px-3 py-3 font-semibold">Published rates</th>
              <th scope="col" className="px-3 py-3 font-semibold">Conditions</th>
              <th scope="col" className="px-4 py-3 font-semibold">Official page</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.s} className={`border-b ${S.line} align-top last:border-0`}>
                <th scope="row" className="w-[210px] px-4 py-3 font-normal">
                  <Name r={r} href={hrefs[r.s]} logo={logos[r.s]} />
                </th>
                <td className="w-[170px] px-3 py-3"><Types r={r} /></td>
                <td className={`w-[220px] px-3 py-3 ${r.published ? S.ice : S.muted}`}>{r.rates ?? <span className="text-[13px]">Contact partner desk</span>}</td>
                <td className={`px-3 py-3 leading-relaxed ${S.body}`}>{r.conditions ?? <span className={`text-[13px] ${S.muted}`}>Customised per tier</span>}{r.payout && <span className={`mt-1 block ${S.soft}`}><span className={S.muted}>Payout: </span>{r.payout}</span>}</td>
                <td className="w-[170px] px-4 py-3"><Official r={r} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="mt-3 space-y-3 md:hidden">
        {shown.map((r) => (
          <li key={r.s} className={`${S.panel} p-4`}>
            <Name r={r} href={hrefs[r.s]} logo={logos[r.s]} />
            <div className="mt-2"><Types r={r} /></div>
            <dl className="mt-3 space-y-2 text-[14px]">
              <div><dt className={S.muted}>Published rates</dt><dd className={r.published ? S.ice : S.soft}>{r.rates ?? 'Contact partner desk'}</dd></div>
              <div><dt className={S.muted}>Conditions</dt><dd className={S.body}>{r.conditions ?? 'Customised per tier'}</dd></div>
              {r.payout && <div><dt className={S.muted}>Payout</dt><dd className={S.body}>{r.payout}</dd></div>}
            </dl>
            <div className="mt-3"><Official r={r} /></div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Name({ r, href, logo }: { r: IbRow; href?: string; logo?: string }) {
  return (
    <div className="flex items-start gap-2.5">
      <LogoMark logo={logo ?? `/logos/${r.s}.png`} name={r.n} size={36} radius={8} />
      <div className="min-w-0">
        {href ? <Link href={href} className={`text-[15px] font-semibold ${S.ice} hover:underline`}>{r.n}</Link> : <span className={`text-[15px] font-semibold ${S.ice}`}>{r.n}</span>}
        <div className="mt-1 flex flex-wrap gap-1.5 text-[13px]">
          {r.st === 'operating' && !r.warned && href && (
            <Link href={`${href}#cashback`} className="font-semibold text-atl-mint hover:underline">
              Trader Rebate Calc →
            </Link>
          )}
          {r.st !== 'operating' && <span style={{ color: S.color.claimed }}>{STATUS[r.st] ?? r.st}</span>}
          {r.warned && <span style={{ color: S.color.warn }}>Regulator warning, see review</span>}
        </div>
      </div>
    </div>
  );
}

function Types({ r }: { r: IbRow }) {
  if (!r.types.length) return <span className={`text-[13.5px] ${S.soft}`}>{r.typesRaw.join('; ') || 'Not stated'}</span>;
  return (
    <ul className="flex flex-wrap gap-1" aria-label="Programme types">
      {r.types.map((t) => <li key={t} className={`rounded-md border ${S.line} px-1.5 py-0.5 text-[13px] ${S.soft}`}>{t}</li>)}
    </ul>
  );
}

function Official({ r }: { r: IbRow }) {
  const h = host(r.url);
  return (
    <div className="text-[13px]">
      {r.url && h ? <a href={r.url} target="_blank" rel="noopener noreferrer nofollow" className={`${S.link} break-all`}>{h}</a> : <span className={S.muted}>No page found</span>}
      {r.checkedAt && <div className={S.muted}>Checked {short(r.checkedAt)}</div>}
    </div>
  );
}
