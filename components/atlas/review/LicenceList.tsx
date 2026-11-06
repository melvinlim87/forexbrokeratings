// Licence table for the broker review page: a status bar (confirmed / claimed / lost) and one compact row per licence,
// confirmed first. Status colours only: mint = matched on the regulator's register, amber = claimed by the broker,
// red = revoked, lapsed, withdrawn, suspended or unregulated. Every row keeps its source link; the long "why this is
// only claimed" notes are folded away behind a disclosure so the table stays scannable.

export type LicenceRow = {
  name?: string;
  regulator?: string;
  licenseNumber?: string;
  country?: string;
  status?: string;
  licenseType?: string;
  depositProtection?: string;
  tier?: number | string;
  source?: string;
  checkedAt?: string;
  checkNote?: string;
  linkage?: { source?: string };
};

type Tone = 'ok' | 'warn' | 'bad';

export function licenceTone(status?: string): { tone: Tone; label: string } {
  const st = String(status || 'unverified').toLowerCase();
  if (st === 'regulated' || st === 'authorised') return { tone: 'ok', label: 'Confirmed' };
  if (st === 'unregulated') return { tone: 'bad', label: 'Unregulated' };
  if (['revoked', 'lapsed', 'suspended', 'withdrawn'].includes(st)) return { tone: 'bad', label: st.charAt(0).toUpperCase() + st.slice(1) };
  return { tone: 'warn', label: 'Claimed' };
}

const CHIP: Record<Tone, string> = {
  ok: 'border-atl-mint/40 bg-atl-mint/10 text-atl-mint',
  warn: 'border-atl-amber/40 bg-atl-amber/10 text-atl-amber',
  bad: 'border-atl-red/40 bg-atl-red/10 text-atl-red',
};
const BAR: Record<Tone, string> = { ok: 'bg-atl-mint', warn: 'bg-atl-amber', bad: 'bg-atl-red' };
const ORDER: Record<Tone, number> = { ok: 0, warn: 1, bad: 2 };

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmt = (iso?: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
  return m ? `${+m[3]} ${MONTHS[+m[2] - 1]} ${m[1]}` : '';
};
const tierLabel = (t?: number | string) => {
  const n = Number(t);
  return n === 1 ? 'Top tier' : n === 2 ? 'Established' : n >= 3 ? 'Offshore' : '';
};

export default function LicenceList({ rows, brokerName }: { rows: LicenceRow[]; brokerName: string }) {
  if (!rows.length) return null;
  const items = rows
    .map((r, i) => ({ r, i, s: licenceTone(r.status) }))
    .sort((a, b) => ORDER[a.s.tone] - ORDER[b.s.tone] || (Number(a.r.tier) || 9) - (Number(b.r.tier) || 9) || a.i - b.i);
  const count = (t: Tone) => items.filter((x) => x.s.tone === t).length;
  const parts = (['ok', 'warn', 'bad'] as Tone[]).map((t) => ({ t, n: count(t) })).filter((p) => p.n > 0);
  const LABEL: Record<Tone, string> = { ok: 'confirmed', warn: 'claimed only', bad: 'lost or unregulated' };

  return (
    <div>
      {/* Status bar: one segment per licence group, widths by count. */}
      <div className="flex h-2 overflow-hidden rounded-full bg-white/[0.06]" role="img" aria-label={parts.map((p) => `${p.n} ${LABEL[p.t]}`).join(', ')}>
        {parts.map((p) => <span key={p.t} className={BAR[p.t]} style={{ width: `${(p.n / items.length) * 100}%` }} />)}
      </div>
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13.5px] text-atl-steel">
        {parts.map((p) => (
          <span key={p.t} className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className={`h-2 w-2 rounded-full ${BAR[p.t]}`} />
            <span className="tnum text-atl-ice">{p.n}</span> {LABEL[p.t]}
          </span>
        ))}
      </p>

      <ul className="mt-4 divide-y divide-atl-line overflow-hidden rounded-xl border border-atl-line">
        {items.map(({ r, s }, k) => {
          const reg = r.regulator || r.name || 'Regulator not named';
          const tier = tierLabel(r.tier);
          return (
            <li key={k} className="grid grid-cols-1 gap-2 bg-white/[0.015] px-4 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_250px] sm:items-start sm:gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="text-[15px] font-semibold text-atl-ice">{reg}</span>
                  {r.country && <span className="text-[13px] text-atl-steel">{r.country}</span>}
                </div>
                {tier && <div className="text-[12.5px] text-atl-steel">{tier}</div>}
              </div>
              <div className="min-w-0 text-[13.5px] leading-snug">
                {r.name && r.name !== reg && <div className="break-words text-[#C3D0DE]">{r.name}</div>}
                {r.licenseNumber && <div className="tnum break-words text-atl-steel">{r.licenseNumber}</div>}
                {r.licenseType && <div className="break-words text-atl-steel">{r.licenseType.replace(/\s*·\s*/g, ', ')}</div>}
                {r.depositProtection && <div className="mt-0.5 break-words text-[#C3D0DE]">{r.depositProtection}</div>}
              </div>
              <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[12.5px] font-semibold ${CHIP[s.tone]}`}>{s.label}</span>
                {r.source && (
                  <a href={r.source} target="_blank" rel="noopener noreferrer nofollow" className="text-[13px] text-atl-arc underline-offset-2 hover:underline">
                    {s.tone === 'ok' ? 'Register entry' : 'Source'}<span className="sr-only"> for {reg} ({brokerName})</span>
                  </a>
                )}
                {r.checkedAt && <span className="tnum text-[12.5px] text-atl-steel">{fmt(r.checkedAt)}</span>}
              </div>
              {r.checkNote && (
                <details className="atl-faq sm:col-span-3">
                  <summary className="inline-flex min-h-[32px] cursor-pointer items-center text-[13px] text-atl-amber">
                    {s.tone === 'ok' ? 'Note from our check' : 'Why this shows as claimed'}
                  </summary>
                  <p className="mt-1 max-w-[80ch] text-[13.5px] leading-relaxed text-[#C3D0DE]">
                    {r.checkNote}
                    {r.linkage?.source && (
                      <> <a href={r.linkage.source} target="_blank" rel="noopener noreferrer nofollow" className="text-atl-arc underline underline-offset-2">Evidence</a></>
                    )}
                  </p>
                </details>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
