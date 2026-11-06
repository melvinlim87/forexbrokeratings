'use client';

/**
 * Regulator explorer: the Atlas globe as a map of where brokers are licensed.
 * Pick a regulator and the globe turns to it; the panel lists the brokers whose
 * licence there we confirmed (with the licence number), and how many only claim one.
 * Until the reader picks, it tours the top-tier regulators while on screen.
 */

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { askAtlas, useAtlasIndex, useLite, useStill } from './atlasIndex';
import AtlasFlatMap from './AtlasFlatMap';
import type { IdxBroker } from './engine';
import { brokerPath } from '@/lib/routes';

const AtlasCore = dynamic(() => import('./AtlasCore'), { ssr: false, loading: () => null });

type Tier = 'top' | 'established' | 'offshore';
const TIER: Record<string, Tier> = {
  'gb-fca': 'top', 'au-asic': 'top', 'cy-cysec': 'top', 'us-nfa': 'top', 'ch-finma': 'top', 'de-bafin': 'top', 'sg-mas': 'top',
  'jp-fsa': 'top', 'ae-dfsa': 'top', 'ca-ciro': 'top', 'nz-fma': 'top', 'ie-cbi': 'top',
  'hk-sfc': 'established', 'za-fsca': 'established', 'mt-mfsa': 'established', 'lu-cssf': 'established', 'pl-knf': 'established',
  'ee-fi': 'established', 'id-bap': 'established', 'ke-cma': 'established',
};
const TIER_TEXT: Record<Tier, string> = {
  top: 'Strict capital rules, segregated client money, capped retail leverage and, in most countries, a compensation scheme.',
  established: 'A recognised national regulator. Protections and enforcement vary by country, so check what the licence covers.',
  offshore: 'Light-touch licensing with high leverage and usually no compensation scheme. Fine as a second entity, weak as the only one.',
};
const TIER_LABEL: Record<Tier, string> = { top: 'Top tier', established: 'Established', offshore: 'Offshore' };
const NOTE: Record<string, string> = {
  'vc-svg': 'The St Vincent FSA registers companies but has said it does not license or supervise forex brokers.',
};

/** Map a licence label in the data ("FSC Mauritius", "FCA", "Labuan FSA") to a regulator id on the map. */
const DIRECT: Record<string, string> = {
  fca: 'gb-fca', asic: 'au-asic', cysec: 'cy-cysec', nfa: 'us-nfa', finma: 'ch-finma', bafin: 'de-bafin', mas: 'sg-mas', jfsa: 'jp-fsa',
  sfc: 'hk-sfc', dfsa: 'ae-dfsa', fsca: 'za-fsca', ciro: 'ca-ciro', fma: 'nz-fma', mfsa: 'mt-mfsa', cbi: 'ie-cbi', cssf: 'lu-cssf',
  scb: 'bs-scb', knf: 'pl-knf', vfsc: 'vu-vfsc', cima: 'ky-cima', bappebti: 'id-bap', efsa: 'ee-fi',
};
function regIdFor(label: string): string | null {
  const l = label.toLowerCase();
  if (l.includes('mauritius')) return 'mu-fsc';
  if (l.includes('seychelles')) return 'sc-fsa';
  if (l.includes('bvi') || l.includes('virgin')) return 'vg-fsc';
  if (l.includes('belize')) return 'bz-fsc';
  if (l.includes('kenya')) return 'ke-cma';
  if (l.includes('labuan')) return 'my-lfsa';
  if (l.includes('vincent') || l.startsWith('svg')) return 'vc-svg';
  if (l.includes('ireland')) return 'ie-cbi';
  if (l.includes('cayman')) return 'ky-cima';
  return DIRECT[l.split(/[\s(]/)[0]] ?? null;
}

/** "an FCA", "an ASIC", "a CySEC", "a VFSC": spelled-out letters F/H/L/M/N/R/S/X take "an". */
const article = (reg: string) => (/^[AEIOU]/.test(reg) || (/^[FHLMNRSX][A-Z]/.test(reg) && reg !== 'FINMA') ? 'an' : 'a');
const live = (b: IdxBroker) => b.st === 'ok' || b.st === 'changing';
// Regulators the Atlas console understands by name (others get no "Ask Atlas" button).
const ASKABLE = new Set(['gb-fca', 'au-asic', 'cy-cysec', 'us-nfa', 'ch-finma', 'sg-mas', 'de-bafin', 'ae-dfsa', 'za-fsca', 'jp-fsa',
  'ca-ciro', 'nz-fma', 'hk-sfc', 'ie-cbi', 'sc-fsa', 'mu-fsc', 'vu-vfsc', 'bs-scb', 'ky-cima']);

export default function AtlasRegulators() {
  const { idx, error } = useAtlasIndex();
  const still = useStill();
  const lite = useLite();
  const [tier, setTier] = useState<Tier>('top');
  const [focus, setFocus] = useState<string>('gb-fca');
  const [touched, setTouched] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const [glOk, setGlOk] = useState(true);
  const section = useRef<HTMLElement>(null);

  const regs = useMemo(() => (idx?.regs ?? []).map((r) => ({ ...r, tier: TIER[r.id] ?? ('offshore' as Tier) })), [idx]);
  const stats = useMemo(() => {
    const m = new Map<string, { confirmed: { b: IdxBroker; no: string }[]; claimed: number }>();
    regs.forEach((r) => m.set(r.id, { confirmed: [], claimed: 0 }));
    for (const b of idx?.brokers ?? []) {
      if (!live(b) || b.st === 'stock') continue;
      const conf = new Set<string>();
      for (const [label, no] of b.lc ?? []) {
        const id = regIdFor(label);
        if (id && m.has(id) && !conf.has(id)) { conf.add(id); m.get(id)!.confirmed.push({ b, no }); }
      }
      for (const id of b.jid ?? []) if (!conf.has(id) && m.has(id)) m.get(id)!.claimed += 1;
    }
    m.forEach((v) => v.confirmed.sort((a, c) => c.b.r - a.b.r));
    return m;
  }, [idx, regs]);

  const list = useMemo(
    () => regs.filter((r) => r.tier === tier).sort((a, b) => (stats.get(b.id)?.confirmed.length ?? 0) - (stats.get(a.id)?.confirmed.length ?? 0)),
    [regs, tier, stats],
  );
  const max = Math.max(1, ...list.map((r) => stats.get(r.id)?.confirmed.length ?? 0));
  const cur = regs.find((r) => r.id === focus);
  const curStats = stats.get(focus);

  // Tour the current tier while visible, until the reader takes over.
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (touched || still || !onScreen || list.length < 2) return;
    const t = setInterval(() => {
      setFocus((f) => list[(list.findIndex((r) => r.id === f) + 1) % list.length].id);
    }, 4200);
    return () => clearInterval(t);
  }, [touched, still, onScreen, list]);

  const pick = (id: string) => { setTouched(true); setFocus(id); };
  const pickTier = (t: Tier) => {
    setTouched(true);
    setTier(t);
    const first = regs.filter((r) => r.tier === t).sort((a, b) => (stats.get(b.id)?.confirmed.length ?? 0) - (stats.get(a.id)?.confirmed.length ?? 0))[0];
    if (first) setFocus(first.id);
  };

  const highlight = useMemo(() => [focus], [focus]);
  const coreRegs = useMemo(() => regs.map(({ id, lat, lng }) => ({ id, lat, lng })), [regs]);
  const tone = cur?.tier === 'top' ? 'text-atl-mint' : cur?.tier === 'established' ? 'text-atl-arc' : 'text-atl-amber';

  return (
    <section ref={section} aria-labelledby="regs-title">
      <div className="mb-5">
        <h2 id="regs-title" className="font-display text-[34px] font-semibold leading-tight text-atl-ice">Where brokers are licensed</h2>
        <p className="mt-1 max-w-2xl text-[15px] text-atl-steel">
          {regs.length || 29} regulators on the map. Pick one to see which brokers hold a licence there that we confirmed on the register.
        </p>
      </div>
      {error && <p className="text-[14px] text-atl-amber">The registry didn&apos;t load. Refresh to try again.</p>}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.05fr_1fr]">
        <div className="atl-panel relative h-[270px] overflow-hidden sm:h-[420px] lg:h-auto lg:min-h-[520px]">
          {idx && (lite === true || !glOk) && <AtlasFlatMap regs={regs} focus={focus} onPick={pick} />}
          {idx && glOk && lite === false && (
            <AtlasCore variant="globe" state="idle" regs={coreRegs} highlight={highlight} focus={focus} still={still} onReady={(ok) => setGlOk(ok)} onInteract={() => setTouched(true)} />
          )}
          {cur && (
            <div className="pointer-events-none absolute bottom-4 left-4 right-4" aria-live="polite">
              <p className={`text-[13px] ${tone}`}>{TIER_LABEL[cur.tier]}</p>
              <p className="font-display text-[30px] font-semibold leading-none text-atl-ice">{cur.reg}</p>
              <p className="mt-1 text-[14px] text-atl-steel">{cur.c}</p>
            </div>
          )}
        </div>

        <div className="atl-panel flex min-w-0 flex-col p-4 md:p-5">
          <div role="tablist" aria-label="Regulator tier" className="flex gap-6 border-b border-atl-line">
            {(['top', 'established', 'offshore'] as Tier[]).map((t) => (
              <button key={t} role="tab" type="button" aria-selected={tier === t} onClick={() => pickTier(t)} className="atl-tab">
                {TIER_LABEL[t]}
              </button>
            ))}
          </div>
          <p className="mt-3 text-[13px] leading-relaxed text-atl-steel">{TIER_TEXT[tier]}</p>

          <ul className="mt-3 grid grid-cols-2 gap-1 sm:grid-cols-3" aria-label={`${TIER_LABEL[tier]} regulators`}>
            {list.map((r) => {
              const n = stats.get(r.id)?.confirmed.length ?? 0;
              const on = r.id === focus;
              return (
                <li key={r.id}>
                  <button
                    type="button"
                    onClick={() => pick(r.id)}
                    aria-pressed={on}
                    className={`w-full rounded-lg border px-3 py-2 text-left transition-colors ${on ? 'border-atl-arc bg-atl-arc/10' : 'border-transparent hover:border-atl-line hover:bg-white/[0.03]'}`}
                  >
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-[14px] font-semibold text-atl-ice">{r.reg}</span>
                      <span className="tnum text-[13px] text-atl-steel">{n}</span>
                    </span>
                    <span className="mt-1.5 block h-[3px] rounded bg-atl-line">
                      <span className="block h-full rounded bg-atl-arc transition-[width] duration-500" style={{ width: `${(n / max) * 100}%` }} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {cur && curStats && (
            <div className="mt-4 border-t border-atl-line pt-4">
              <p className="text-[14px] text-atl-ice">
                <span className="tnum font-semibold">{curStats.confirmed.length}</span> {curStats.confirmed.length === 1 ? 'broker' : 'brokers'} confirmed
                {curStats.claimed > 0 && <span className="text-atl-steel">, {curStats.claimed} more claim {article(cur.reg)} {cur.reg} licence we couldn&apos;t match</span>}
              </p>
              {NOTE[cur.id] && <p className="mt-2 text-[13px] text-atl-amber">{NOTE[cur.id]}</p>}
              {curStats.confirmed.length > 0 && (
                <ol className="mt-3 divide-y divide-atl-line">
                  {curStats.confirmed.slice(0, 5).map(({ b, no }) => (
                    <li key={b.s} className="grid grid-cols-[minmax(0,1fr)_auto_2.25rem] items-baseline gap-3 py-2 text-[14px]">
                      <Link href={(brokerPath(b.s) ?? '/brokers/')} className="truncate font-semibold text-atl-ice hover:underline">{b.n}</Link>
                      <span className="tnum text-right text-[12.5px] text-atl-steel">{no ? `Licence ${no.length > 22 ? `${no.slice(0, 21)}…` : no}` : ''}</span>
                      <span className="tnum text-right text-atl-ice">{b.r.toFixed(1)}</span>
                    </li>
                  ))}
                </ol>
              )}
              {curStats.confirmed.length > 0 && ASKABLE.has(cur.id) && (
                <button type="button" onClick={() => askAtlas(`Brokers regulated by ${cur.reg}`)} className="atl-chip mt-3">
                  Ask Atlas for every {cur.reg} broker
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
