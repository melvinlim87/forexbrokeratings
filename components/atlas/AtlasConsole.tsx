'use client';

/**
 * Atlas console — the hero of the flagship homepage.
 *
 * Talk or type; Atlas answers from the verified registry (public/atlas-index.json),
 * lights the regulators involved on the core, and resolves into data panels.
 * Voice input uses the browser's speech recognition where available; spoken
 * replies are opt-in. The registry index loads lazily on first interaction.
 */

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { brokerPath, firmPath } from '@/lib/routes';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, Mic, MicOff, Volume2, VolumeX, X } from 'lucide-react';
import { AtlasBlock } from './AtlasBlocks';
import { ask, buildAliases, EXAMPLES, type Answer, type AtlasIndex } from './engine';
import { loadAtlasIndex, useLite, useStill } from './atlasIndex';
import type { CoreReg, CoreState } from './AtlasCore';

const AtlasCore = dynamic(() => import('./AtlasCore'), { ssr: false, loading: () => null });

export interface ConsoleProps {
  checkedAt: string;
  checkedLabel: string;
  counts: { brokers: number; curated: number; props: number; regulators: number; warnings: number };
  regs: CoreReg[];
  alerts: { slug: string; name: string; when: string; status: string; headline: string }[];
}

type Turn = { q: string; a: Answer };

/* Browser speech recognition, typed loosely (not in lib.dom for all targets). */
type Recognition = { lang: string; interimResults: boolean; continuous: boolean; start(): void; stop(): void; abort(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null; onerror: (() => void) | null };

const ALERT_TONE: Record<string, string> = { flagged_scam: 'bg-atl-red', ceased: 'bg-atl-red', acquired: 'bg-atl-amber', rebranded: 'bg-atl-amber', 'no-new-clients': 'bg-atl-amber', operating: 'bg-atl-arc' };

export default function AtlasConsole({ checkedAt, checkedLabel, counts, regs, alerts }: ConsoleProps) {
  const still = useStill();
  const lite = useLite();
  const [idx, setIdx] = useState<AtlasIndex | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [q, setQ] = useState('');
  const [core, setCore] = useState<CoreState>('boot');
  const [coreOk, setCoreOk] = useState<boolean | null>(null);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [shown, setShown] = useState(0); // characters of the latest answer revealed
  const [highlight, setHighlight] = useState<string[]>([]);
  const [listening, setListening] = useState(false);
  const [voiceOut, setVoiceOut] = useState(false);
  const [canListen, setCanListen] = useState(false);
  const [placeholder, setPlaceholder] = useState(0);
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const recRef = useRef<Recognition | null>(null);
  /* ---- registry index (lazy, shared with the other sections) ----- */
  const loadIndex = useCallback(
    () => loadAtlasIndex()
      .then((j: AtlasIndex) => { setIdx(j); return j; })
      .catch((e) => { setLoadError(true); throw e; }),
    [],
  );
  const aliases = useMemo(() => (idx ? buildAliases(idx) : []), [idx]);

  /* ---- boot: the one orchestrated moment ------------------------ */
  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem('atlas-booted') === '1'; sessionStorage.setItem('atlas-booted', '1'); } catch { /* storage blocked */ }
    const t = setTimeout(() => setCore('idle'), still || seen ? 0 : 1500);
    const idle = setTimeout(() => { loadIndex().catch(() => undefined); }, 1200); // warm the index after first paint
    return () => { clearTimeout(t); clearTimeout(idle); };
  }, [still, loadIndex]);

  /* ---- voice in / out availability; preferences ----------------- */
  useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
    setCanListen(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
    try { setVoiceOut(localStorage.getItem('atlas-voice') === '1'); } catch { /* storage blocked */ }
  }, []);

  /* ---- rotating placeholder (paused while typing / reduced motion) */
  useEffect(() => {
    if (still || focused || q) return;
    const id = setInterval(() => setPlaceholder((p) => (p + 1) % EXAMPLES.length), 3600);
    return () => clearInterval(id);
  }, [still, focused, q]);

  /* ---- keyboard: "/" or Ctrl/⌘+K focuses the command line --------- */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest('input, textarea, [contenteditable="true"]');
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  /* ---- answer reveal -------------------------------------------- */
  const latest = turns[turns.length - 1];
  useEffect(() => {
    if (!latest) return;
    const full = latest.a.text.length;
    if (still) { setShown(full); return; }
    setShown(0);
    let raf = 0;
    let start = 0;
    const tick = (t: number) => {
      if (!start) start = t;
      const n = Math.min(full, Math.round(((t - start) / 900) * full) + 1);
      setShown(n);
      if (n < full) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [latest, still]);

  const speak = useCallback((text: string) => {
    if (!voiceOut || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.split(/(?<=[.!?])\s+/).slice(0, 2).join(' '));
    const voices = window.speechSynthesis.getVoices();
    u.voice = voices.find((v) => /en-GB/i.test(v.lang) && /male|daniel|george|arthur/i.test(v.name)) || voices.find((v) => /en-GB/i.test(v.lang)) || null;
    u.rate = 1.02;
    u.pitch = 0.95;
    window.speechSynthesis.speak(u);
  }, [voiceOut]);

  /* ---- ask ------------------------------------------------------ */
  const submit = useCallback(async (raw: string) => {
    const text = raw.trim();
    if (!text) return;
    setCore('thinking');
    let index = idx;
    try { index = index ?? (await loadIndex()); } catch { setCore('idle'); return; }
    const al = aliases.length ? aliases : buildAliases(index!);
    const a = ask(index!, al, text);
    // A short, honest "scan" beat so the core reacts before the panels land.
    setTimeout(() => {
      setTurns((t) => [...t.slice(-4), { q: text, a }]);
      setHighlight(a.highlight);
      setCore('answer');
      setQ('');
      speak(a.text);
      requestAnimationFrame(() => deckRef.current?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'nearest' }));
      setTimeout(() => setCore('idle'), 2400);
    }, still ? 0 : 420);
  }, [idx, aliases, loadIndex, speak, still]);

  /* ---- questions handed over by other sections ("Ask Atlas") ---- */
  useEffect(() => {
    const onAsk = (e: Event) => { const q = (e as CustomEvent<string>).detail; if (q) submit(q); };
    window.addEventListener('atlas:ask', onAsk);
    return () => window.removeEventListener('atlas:ask', onAsk);
  }, [submit]);

  /* ---- voice input ---------------------------------------------- */
  const toggleListen = () => {
    if (listening) { recRef.current?.stop(); return; }
    const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = 'en-US';
    rec.interimResults = true;
    rec.continuous = false;
    let finalText = '';
    rec.onresult = (e) => {
      let interim = '';
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText += r[0].transcript; else interim += r[0].transcript;
      }
      setQ((finalText + interim).trim());
    };
    rec.onend = () => { setListening(false); setCore('idle'); if (finalText.trim()) submit(finalText); };
    rec.onerror = () => { setListening(false); setCore('idle'); };
    recRef.current = rec;
    setListening(true);
    setCore('listening');
    loadIndex().catch(() => undefined);
    rec.start();
  };

  const toggleVoiceOut = () => {
    const next = !voiceOut;
    setVoiceOut(next);
    if (!next && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    try { localStorage.setItem('atlas-voice', next ? '1' : '0'); } catch { /* storage blocked */ }
  };

  const statusLine =
    core === 'listening' ? 'Listening…' : core === 'thinking' ? 'Checking the registry…' : loadError ? 'Registry unavailable — try again shortly.' : `Registry checked ${checkedLabel}`;

  return (
    <section aria-labelledby="atlas-title" className="relative">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-6 px-4 pb-10 pt-4 md:px-8 lg:grid-cols-[250px_minmax(0,1fr)_250px] lg:gap-8">
        {/* Left rail: live alerts */}
        <aside aria-label="Live alerts" className="order-3 lg:order-1 lg:pt-16">
          <h2 className="mb-3 flex items-center justify-between text-[13px] font-semibold text-atl-ice">
            Live alerts
            <Link href="/watch/" className="atl-link text-[13px] font-normal">All</Link>
          </h2>
          <ol className="space-y-3">
            {alerts.slice(0, 6).map((a) => (
              <li key={a.slug}>
                {/* An alert opens the firm's review when we have one; otherwise Broker Watch, which lists the event with its
                    source. (Asking Atlas dead-ended for firms outside its index, such as news-only names.) */}
                <Link href={brokerPath(a.slug) ?? firmPath(a.slug) ?? '/watch/'} className="group block w-full rounded-md text-left">
                  <span className="flex items-center gap-2 text-[14px] font-semibold text-atl-ice group-hover:text-atl-arc">
                    <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${ALERT_TONE[a.status] ?? 'bg-atl-arc'}`} aria-hidden />
                    {a.name}
                    <span className="tnum ml-auto text-[13px] font-normal text-atl-steel">{a.when}</span>
                  </span>
                  <span className="mt-0.5 block pl-3.5 text-[13px] leading-snug text-atl-steel">{a.headline}</span>
                </Link>
              </li>
            ))}
          </ol>
        </aside>

        {/* Centre: the core and the command line */}
        <div className="order-1 flex flex-col items-center lg:order-2">
          <div className="relative aspect-square w-full max-w-[280px] sm:max-w-[390px] lg:max-w-[440px]">
            {/* Static instrument drawing: shows before WebGL and is the fallback without it. */}
            {(coreOk !== true || lite !== false) && (
              <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full" aria-hidden="true">
                <defs><radialGradient id="atl-halo"><stop offset="0" stopColor="#64C8FF" stopOpacity=".22" /><stop offset="1" stopColor="#64C8FF" stopOpacity="0" /></radialGradient></defs>
                <circle cx="200" cy="200" r="190" fill="url(#atl-halo)" />
                <g fill="none" stroke="#64C8FF">
                  <circle cx="200" cy="200" r="64" strokeOpacity=".5" />
                  {[-36, -18, 18, 36].map((d) => <ellipse key={d} cx="200" cy={200 + d} rx={Math.sqrt(64 * 64 - d * d)} ry="10" strokeOpacity=".15" />)}
                  <ellipse cx="200" cy="200" rx="96" ry="30" strokeOpacity=".45" strokeDasharray="2 3" />
                  <ellipse cx="200" cy="200" rx="112" ry="38" strokeOpacity=".25" />
                  <ellipse cx="200" cy="200" rx="128" ry="44" strokeOpacity=".6" strokeDasharray="40 80" />
                </g>
              </svg>
            )}
            {coreOk !== false && lite === false && (
              <AtlasCore state={core} regs={regs} highlight={highlight} still={still} onReady={setCoreOk} />
            )}
            <p className="pointer-events-none absolute inset-x-0 bottom-[6%] text-center text-[13px] text-atl-steel" aria-live="polite">
              {statusLine}
            </p>
          </div>

          <div className="relative z-10 -mt-6 w-full max-w-[720px] text-center">
            <h1 id="atlas-title" className="font-display text-[clamp(2.2rem,5.4vw,4rem)] font-semibold leading-[1.02] tracking-[-0.01em] text-atl-ice">
              Ask before you deposit.
            </h1>
            <p className="mx-auto mt-3 max-w-[560px] text-[16px] leading-relaxed text-atl-steel">
              Atlas checks any broker or prop firm against the licences, closures, regulator warnings and prices we re-verified on {checkedAt}.
            </p>

            <form
              onSubmit={(e) => { e.preventDefault(); submit(q); }}
              className={`atl-command mt-6 flex items-center gap-2 p-1.5 ${core === 'listening' ? 'atl-command-live' : ''}`}
              role="search"
            >
              {canListen && (
                <button type="button" onClick={toggleListen} aria-pressed={listening} aria-label={listening ? 'Stop listening' : 'Ask by voice'} className="atl-icon-btn">
                  {listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                </button>
              )}
              <label htmlFor="atlas-q" className="sr-only">Ask Atlas</label>
              <input
                id="atlas-q"
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onFocus={() => { setFocused(true); loadIndex().catch(() => undefined); }}
                onBlur={() => setFocused(false)}
                placeholder={EXAMPLES[placeholder]}
                autoComplete="off"
                spellCheck={false}
                className="min-w-0 flex-1 bg-transparent px-2 text-[17px] text-atl-ice placeholder:text-atl-steel/70 focus:outline-none"
              />
              {q && (
                <button type="button" onClick={() => setQ('')} aria-label="Clear" className="atl-icon-btn"><X className="h-4 w-4" /></button>
              )}
              <kbd className="hidden rounded border border-atl-line px-1.5 py-0.5 text-[13px] text-atl-steel md:inline">Ctrl K</kbd>
              <button type="submit" aria-label="Ask" className="atl-send" disabled={!q.trim()}>
                <ArrowUp className="h-5 w-5" />
              </button>
            </form>

            <div className="mt-3 flex flex-wrap justify-center gap-1.5">
              {EXAMPLES.slice(0, 5).map((ex, i) => (
                <button key={ex} type="button" onClick={() => submit(ex)} className={`atl-chip ${i > 2 ? 'hidden sm:inline-flex' : ''}`}>{ex}</button>
              ))}
            </div>
          </div>
        </div>

        {/* Right rail: registry status */}
        <aside aria-label="Registry status" className="order-2 lg:order-3 lg:pt-16">
          <h2 className="mb-3 flex items-center justify-between text-[13px] font-semibold text-atl-ice">
            Registry
            <button type="button" onClick={toggleVoiceOut} aria-pressed={voiceOut} className="atl-link inline-flex items-center gap-1 text-[13px] font-normal">
              {voiceOut ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              {voiceOut ? 'Voice replies on' : 'Voice replies off'}
            </button>
          </h2>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-4 lg:grid-cols-1">
            {[
              ['Operating brokers listed', counts.brokers.toLocaleString()],
              ['Total profiles audited', counts.curated.toLocaleString()],
              ['Regulators confirmed', counts.regulators.toLocaleString()],
              ['Prop firms priced', counts.props.toLocaleString()],
              ['Flagged & warned firms', counts.warnings.toLocaleString()],
            ].map(([label, value]) => (
              <div key={label} className="border-l border-atl-line pl-3">
                <dt className="text-[13px] text-atl-steel">{label}</dt>
                <dd className="tnum font-display text-[26px] font-semibold leading-tight text-atl-ice">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-[13px] leading-relaxed text-atl-steel">
            Atlas only answers from this registry. It doesn&apos;t browse the web or give financial advice.
          </p>
        </aside>
      </div>

      {/* Answer deck */}
      <div ref={deckRef} className="mx-auto max-w-[1100px] px-4 md:px-8" role="region" aria-label="Atlas answers" aria-live="polite">
        {turns.length > 0 && (
          <div className="space-y-8 pb-16">
            {turns.map((t, i) => {
              const isLatest = i === turns.length - 1;
              const text = isLatest ? t.a.text.slice(0, shown) : t.a.text;
              return (
                <div key={`${i}-${t.q}`} className={isLatest ? '' : 'opacity-60'}>
                  <p className="mb-2 text-[14px] text-atl-steel">
                    <span className="text-atl-ice">You asked:</span> {t.q}
                  </p>
                  <p className="mb-4 max-w-3xl text-[17px] leading-relaxed text-atl-ice">
                    {text}
                    {isLatest && shown < t.a.text.length && <span className="atl-caret" aria-hidden />}
                  </p>
                  {(!isLatest || shown >= t.a.text.length) && (
                    <div className="space-y-3">
                      {t.a.blocks.map((b, k) => <AtlasBlock key={k} block={b} onAsk={submit} />)}
                      {isLatest && t.a.followUps.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {t.a.followUps.map((f) => <button key={f} type="button" onClick={() => submit(f)} className="atl-chip">{f}</button>)}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
