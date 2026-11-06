'use client';

/**
 * Severity tabs and reason bars for the Safety page. Cards are server-rendered;
 * filtering is a generated stylesheet over their data attributes, so the page
 * never ships the evidence twice.
 */

import { useEffect, useMemo, useState } from 'react';

/** Cards shown before "Show all" when no filter is on. */
const FIRST = 12;

type Sev = 'avoid' | 'high-risk' | 'caution' | 'ok-but-weak';
const SEVS: [Sev | '', string][] = [['', 'All'], ['avoid', 'Avoid'], ['high-risk', 'High risk'], ['caution', 'Caution'], ['ok-but-weak', 'Fine, but weak']];

export default function SafetyFilters({ rows, reasons }: { rows: [Sev, string[]][]; reasons: { key: string; label: string }[] }) {
  const [sev, setSev] = useState<Sev | ''>('');
  const [why, setWhy] = useState('');
  const [all, setAll] = useState(false);
  useEffect(() => {
    const on = () => setAll(true);
    // A link straight to one broker's card (/safety/#risk-slug) must never land on a hidden card.
    const fromHash = () => {
      if (!window.location.hash.startsWith('#risk-')) return;
      setAll(true);
      requestAnimationFrame(() => document.getElementById(window.location.hash.slice(1))?.scrollIntoView());
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    window.addEventListener('safety:all', on);
    return () => { window.removeEventListener('safety:all', on); window.removeEventListener('hashchange', fromHash); };
  }, []);
  const short = !all && !sev && !why && rows.length > FIRST;

  const pool = useMemo(() => rows.filter(([s]) => !sev || s === sev), [rows, sev]);
  const counts = useMemo(() => {
    const m: Record<string, number> = {};
    pool.forEach(([, w]) => w.forEach((k) => (m[k] = (m[k] || 0) + 1)));
    return m;
  }, [pool]);
  const max = Math.max(1, ...reasons.map((r) => counts[r.key] || 0));
  const shown = pool.filter(([, w]) => !why || w.includes(why)).length;

  const css = [
    sev && `[data-risk-card]:not([data-sev="${sev}"]){display:none}`,
    why && `[data-risk-card]:not([data-why~="${why}"]){display:none}`,
    short ? `[data-risk-card]:nth-child(n+${FIRST + 1}){display:none}` : '[data-risk-more]{display:none}',
  ].filter(Boolean).join('');

  return (
    <div>
      {css && <style>{css}</style>}
      <div role="tablist" aria-label="Verdict" className="flex gap-6 overflow-x-auto border-b border-atl-line">
        {SEVS.map(([k, label]) => (
          <button key={label} role="tab" type="button" aria-selected={sev === k} onClick={() => setSev(k)} className="atl-tab">
            {label} <span className="tnum text-atl-steel">{k ? rows.filter(([s]) => s === k).length : rows.length}</span>
          </button>
        ))}
      </div>

      <div className="mt-6">
        <p className="mb-3 text-[13px] text-atl-steel">Why they rate low. Pick a reason to filter; a broker can have several.</p>
        <ul className="grid grid-cols-1 gap-x-8 gap-y-1 sm:grid-cols-2">
          {reasons.map((r) => {
            const n = counts[r.key] || 0;
            const on = why === r.key;
            return (
              <li key={r.key}>
                <button type="button" aria-pressed={on} onClick={() => setWhy(on ? '' : r.key)} disabled={!n && !on}
                  className={`grid min-h-[44px] w-full grid-cols-[minmax(0,1fr)_2rem] items-center gap-3 rounded-md px-2 py-1.5 text-left transition-colors disabled:opacity-40 ${on ? 'bg-atl-arc/10' : 'hover:bg-white/[0.03]'}`}>
                  <span className="min-w-0">
                    <span className={`block truncate text-[14px] ${on ? 'text-atl-ice' : 'text-[#B3C3D6]'}`}>{r.label}</span>
                    <span className="mt-1 block h-[3px] rounded bg-atl-line">
                      <span className={`block h-full rounded transition-[width] duration-500 ${on ? 'bg-atl-ice' : 'bg-atl-arc'}`} style={{ width: `${(n / max) * 100}%` }} />
                    </span>
                  </span>
                  <span className="tnum text-right text-[14px] text-atl-ice">{n}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <p className="mt-5 text-[14px] text-atl-steel" aria-live="polite">
        Showing <span className="tnum text-atl-ice">{short ? FIRST : shown}</span>{short && <> of <span className="tnum text-atl-ice">{shown}</span></>} {shown === 1 ? 'broker' : 'brokers'}
        {why && <> with &ldquo;{reasons.find((r) => r.key === why)?.label.toLowerCase()}&rdquo;</>}
        {(sev || why) && <button type="button" onClick={() => { setSev(''); setWhy(''); }} className="atl-link ml-3">Clear</button>}
      </p>
    </div>
  );
}
