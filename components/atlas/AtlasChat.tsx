'use client';

/**
 * Atlas AI chat: a conversational layer over the verified registry, on every page.
 *
 * - Guests get a few AI answers a day (server-enforced); free members get more. The quota is shown
 *   up front and the sign-up modal opens at the limit.
 * - When the AI isn't connected (no API key) or is at capacity, answers fall back to the instant,
 *   deterministic registry engine, labelled as such.
 * - Other components can hand a question over: window.dispatchEvent(new CustomEvent('atlas:ai', { detail: q })).
 */

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUp, X } from 'lucide-react';
import { useBrokerAuth } from '@/lib/auth-context';
import { loadAtlasIndex } from './atlasIndex';
import { ask, buildAliases } from './engine';
import { brokerPath, firmPath } from '@/lib/routes';

const RAW_ATLAS_AI_URL = process.env.NEXT_PUBLIC_ATLAS_AI_URL || '';
const API = process.env.NODE_ENV === 'production' && /localhost|127\.0\.0\.1/.test(RAW_ATLAS_AI_URL)
  ? '/api/atlas-ai'
  : RAW_ATLAS_AI_URL || '/api/atlas-ai';
const MAX = 500;
const STORE = 'atlas-ai-thread';
const SUGGEST = [
  'Is RoboForex safe, and why is it rated low?',
  'Which FCA brokers have the lowest EUR/USD cost?',
  'What prop firm codes are live this week?',
  'How much cashback would 50 lots a month at IC Markets pay?',
];

type Msg = { role: 'user' | 'assistant'; content: string; sources?: { label: string; href: string }[]; note?: string; gate?: 'signup' | 'tomorrow' };
type Quota = { tier: 'guest' | 'member'; used: number; limit: number; resetsInSeconds?: number; aiOnline?: boolean };

/** Minimal, safe markdown: paragraphs, "- " bullets, **bold**, [links](relative or https). */
function Rich({ text }: { text: string }) {
  const inline = (s: string, k: string) => {
    const parts: React.ReactNode[] = [];
    const re = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;
    let last = 0;
    let m: RegExpExecArray | null;
    let i = 0;
    while ((m = re.exec(s))) {
      if (m.index > last) parts.push(s.slice(last, m.index));
      if (m[1]) {
        const href = m[2];
        if (href.startsWith('/')) parts.push(<Link key={`${k}-${i++}`} href={href} className="atl-link">{m[1]}</Link>);
        else if (/^https:\/\//.test(href)) parts.push(<a key={`${k}-${i++}`} href={href} target="_blank" rel="noopener noreferrer nofollow" className="atl-link">{m[1]}</a>);
        else parts.push(m[1]);
      } else parts.push(<strong key={`${k}-${i++}`} className="font-semibold text-atl-ice">{m[3]}</strong>);
      last = m.index + m[0].length;
    }
    if (last < s.length) parts.push(s.slice(last));
    return parts;
  };
  const blocks: React.ReactNode[] = [];
  let list: string[] = [];
  const flush = () => { if (list.length) { blocks.push(<ul key={`l${blocks.length}`} className="ml-4 list-disc space-y-1">{list.map((li, j) => <li key={j}>{inline(li, `li${blocks.length}-${j}`)}</li>)}</ul>); list = []; } };
  for (const line of text.split('\n')) {
    const t = line.trim();
    if (/^[-*•]\s+/.test(t)) { list.push(t.replace(/^[-*•]\s+/, '')); continue; }
    flush();
    if (t) blocks.push(<p key={`p${blocks.length}`}>{inline(t.replace(/^#+\s*/, ''), `p${blocks.length}`)}</p>);
  }
  flush();
  return <div className="space-y-2">{blocks}</div>;
}

function hours(s?: number) { if (!s) return ''; const h = Math.floor(s / 3600); const m = Math.round((s % 3600) / 60); return h ? `${h}h ${m}m` : `${m}m`; }

export default function AtlasChat() {
  const pathname = usePathname();
  const { isAuthenticated, openAuthModal, authHeaders, user } = useBrokerAuth();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [quota, setQuota] = useState<Quota | null>(null);
  const [heroClear, setHeroClear] = useState(true);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const engine = useRef<{ idx: Awaited<ReturnType<typeof loadAtlasIndex>>; aliases: ReturnType<typeof buildAliases> } | null>(null);

  // On mobile (<640px), defer the floating orb until scrolled past the top fold so it never overlaps hero controls or card scores.
  useEffect(() => {
    const sync = () => {
      if (window.innerWidth >= 640) {
        setHeroClear(true);
      } else {
        setHeroClear(window.scrollY > (pathname === '/' ? 320 : 220));
      }
    };
    sync();
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync, { passive: true });
    return () => {
      window.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
    };
  }, [pathname]);

  useEffect(() => { try { const s = sessionStorage.getItem(STORE); if (s) setMsgs(JSON.parse(s)); } catch { /* ignore */ } }, []);
  useEffect(() => { try { sessionStorage.setItem(STORE, JSON.stringify(msgs.slice(-20))); } catch { /* ignore */ } }, [msgs]);
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }); }, [msgs, busy]);

  const refreshQuota = useCallback(async () => {
    try {
      const r = await fetch(API, { headers: await authHeaders() });
      if (r.ok) setQuota(await r.json());
    } catch { setQuota(null); }
  }, [authHeaders]);
  useEffect(() => { if (open) { refreshQuota(); setTimeout(() => inputRef.current?.focus(), 50); } }, [open, isAuthenticated, refreshQuota]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const offline = async (question: string, note: string): Promise<Msg> => {
    if (!engine.current) { const idx = await loadAtlasIndex(); engine.current = { idx, aliases: buildAliases(idx) }; }
    const a = ask(engine.current.idx, engine.current.aliases, question);
    // Firms without a review page get no source chip.
    const broker = (s: string) => brokerPath(s);
    const firm = (s: string) => firmPath(s);
    const sources = a.blocks.flatMap((b) => {
      if (b.kind === 'broker' || b.kind === 'cashback') return [{ label: b.b.n, href: broker(b.b.s) }];
      if (b.kind === 'prop') return [{ label: b.p.n, href: firm(b.p.s) }];
      if (b.kind === 'brokers' || b.kind === 'compare') return b.items.slice(0, 4).map((x) => ({ label: x.n, href: broker(x.s) }));
      if (b.kind === 'props') return b.items.slice(0, 4).map((x) => ({ label: x.n, href: firm(x.s) }));
      if (b.kind === 'watch') return b.items.slice(0, 4).map((w) => ({ label: w.name, href: broker(w.slug) }));
      return [];
    });
    const linked = sources.filter((x): x is { label: string; href: string } => !!x.href);
    return { role: 'assistant', content: a.text.replace(/\s*[—-]\s*see the panel\.?/g, '.').replace(/\.\./g, '.'), sources: linked.slice(0, 5), note };
  };

  const send = useCallback(async (raw: string) => {
    const question = raw.trim().slice(0, MAX);
    if (!question || busy) return;
    setOpen(true);
    setQ('');
    const thread: Msg[] = [...msgs, { role: 'user', content: question }];
    setMsgs(thread);
    setBusy(true);
    let reply: Msg;
    if (quota && quota.aiOnline === false) {
      // The server says AI isn't connected: answer instantly from the registry, no round trip.
      const r = await offline(question, 'Atlas AI isn’t connected yet, so this answer comes from the instant registry lookup.');
      setMsgs((m) => [...m, r]);
      setBusy(false);
      return;
    }
    try {
      const r = await fetch(API, {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...(await authHeaders()) },
        body: JSON.stringify({ messages: thread.filter((m) => !m.gate).map(({ role, content }) => ({ role, content })) }),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok) {
        reply = { role: 'assistant', content: j.answer, sources: j.sources };
        setQuota((qq) => ({ ...(qq || { tier: j.tier }), tier: j.tier, used: j.used, limit: j.limit }));
      } else if (j.error === 'daily-limit') {
        reply = j.needs === 'signup'
          ? { role: 'assistant', content: `That's today's ${j.limit} free questions. Create a free account to keep going: members get 30 a day.`, gate: 'signup' }
          : { role: 'assistant', content: `You've used today's ${j.limit} questions. Your allowance resets in ${hours(j.resetsInSeconds)}.`, gate: 'tomorrow' };
        setQuota((qq) => (qq ? { ...qq, used: j.limit, limit: j.limit } : qq));
        if (j.needs === 'signup') openAuthModal('ai-limit');
      } else if (j.error === 'slow-down') {
        reply = { role: 'assistant', content: 'That was quick. Give it a minute and ask again.' };
      } else if (j.error === 'ai-offline' || j.error === 'busy' || r.status >= 500 || r.status === 404) {
        reply = await offline(question, j.error === 'ai-offline' ? 'Atlas AI isn’t connected yet, so this answer comes from the instant registry lookup.' : 'Atlas AI is busy, so this answer comes from the instant registry lookup.');
      } else {
        reply = { role: 'assistant', content: j.error === 'too-long' ? `Keep questions under ${MAX} characters.` : 'I couldn’t answer that. Try rephrasing.' };
      }
    } catch {
      reply = await offline(question, 'Atlas AI couldn’t be reached, so this answer comes from the instant registry lookup.');
    }
    setMsgs((m) => [...m, reply]);
    setBusy(false);
  }, [busy, msgs, quota, authHeaders, openAuthModal]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onAsk = (e: Event) => { const d = (e as CustomEvent<string>).detail; if (d) send(d); else setOpen(true); };
    window.addEventListener('atlas:ai', onAsk);
    return () => window.removeEventListener('atlas:ai', onAsk);
  }, [send]);

  const left = quota ? Math.max(0, quota.limit - quota.used) : null;

  return (
    <>
      {!open && heroClear && (
        <button type="button" onClick={() => setOpen(true)} className="fixed bottom-4 right-4 z-[150] flex h-12 items-center justify-center gap-2 rounded-full border border-atl-arc/50 bg-[#050B14]/95 w-12 sm:w-auto sm:justify-start sm:pl-2 sm:pr-4 font-atlas text-[14.5px] font-semibold text-atl-ice shadow-[0_18px_50px_-20px_rgba(100,200,255,0.6)] backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:border-atl-arc md:bottom-6 md:right-6" aria-label="Open Atlas AI">
          <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="none" stroke="#64C8FF" strokeOpacity=".45" /><circle cx="16" cy="16" r="8.5" fill="none" stroke="#64C8FF" strokeDasharray="3 2.4" /><circle cx="16" cy="16" r="3.2" fill="#EAF4FF" /></svg>
          <span className="hidden sm:inline">Ask Atlas AI</span>
        </button>
      )}

      {open && (
        <section role="dialog" aria-modal="false" aria-labelledby="atlas-ai-title" className="fixed inset-x-0 bottom-0 z-[160] flex h-[min(88vh,720px)] flex-col border-t border-atl-line bg-[#040910]/[0.98] font-atlas text-[#C3D0DE] shadow-2xl backdrop-blur md:inset-x-auto md:bottom-6 md:right-6 md:h-[min(80vh,680px)] md:w-[420px] md:rounded-[12px] md:border">
          <header className="flex items-center justify-between gap-3 border-b border-atl-line px-4 py-3">
            <div>
              <h2 id="atlas-ai-title" className="text-[16px] font-semibold text-atl-ice">Atlas AI</h2>
              <p className="text-[13px] text-atl-steel">
                {quota
                  ? `${quota.tier === 'member' ? (user?.name ? `${user.name}, ` : 'Member, ') : 'Guest, '}${left} of ${quota.limit} questions left today`
                  : 'Answers from our verified registry'}
              </p>
            </div>
            <div className="flex items-center gap-1">
              {!isAuthenticated && <button type="button" onClick={() => openAuthModal('ai')} className="atl-link px-2 text-[13.5px] font-semibold">Sign in</button>}
              <button type="button" onClick={() => setOpen(false)} className="atl-icon-btn" aria-label="Close Atlas AI"><X className="h-5 w-5" /></button>
            </div>
          </header>

          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 text-[14.5px] leading-relaxed" aria-live="polite">
            {!msgs.length && (
              <div>
                <p className="text-atl-ice">Ask anything about a broker or prop firm: licences, warnings, why it rates low, live promotions, costs or cashback.</p>
                <div className="mt-4 flex flex-col gap-2">
                  {SUGGEST.map((s) => <button key={s} type="button" onClick={() => send(s)} className="atl-chip justify-start text-left">{s}</button>)}
                </div>
                {!isAuthenticated && (
                  <p className="mt-4 text-[13px] text-atl-steel">
                    Guests get a few questions a day. <button type="button" onClick={() => openAuthModal('ai')} className="atl-link">Create a free account</button> for 30.
                  </p>
                )}
              </div>
            )}
            {msgs.map((m, i) => (
              m.role === 'user'
                ? <div key={i} className="ml-8 rounded-[10px] border border-atl-line bg-white/[0.04] px-3 py-2 text-atl-ice">{m.content}</div>
                : (
                  <div key={i}>
                    {m.note && <p className="mb-1.5 text-[13px] text-atl-amber">{m.note}</p>}
                    <Rich text={m.content} />
                    {m.gate === 'signup' && (
                      <button type="button" onClick={() => openAuthModal('ai-limit')} className="mt-3 flex h-10 w-full items-center justify-center rounded-lg bg-atl-arc text-[14.5px] font-semibold text-atl-void">Create free account</button>
                    )}
                    {!!m.sources?.length && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {m.sources.map((s) => <Link key={s.href} href={s.href} className="rounded-md border border-atl-line px-2 py-0.5 text-[13px] text-[#B3C3D6] hover:border-atl-arc hover:text-atl-ice">{s.label}</Link>)}
                      </div>
                    )}
                  </div>
                )
            ))}
            {busy && <p className="text-[13px] text-atl-steel">Checking the registry<span className="atl-caret" /></p>}
            <div ref={endRef} />
          </div>

          <form onSubmit={(e) => { e.preventDefault(); send(q); }} className="border-t border-atl-line p-3">
            <div className="flex items-end gap-2 rounded-[10px] border border-atl-line bg-black/30 p-1.5 focus-within:border-atl-arc">
              <label htmlFor="atlas-ai-input" className="sr-only">Ask Atlas AI</label>
              <textarea
                id="atlas-ai-input" ref={inputRef} rows={1} value={q} maxLength={MAX}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(q); } }}
                placeholder="Is XM regulated? Best FCA broker for MT5?"
                className="max-h-32 min-h-[40px] flex-1 resize-none bg-transparent px-2 py-2 text-[15px] text-atl-ice outline-none placeholder:text-atl-steel"
              />
              <button type="submit" disabled={!q.trim() || busy} className="atl-send h-10 w-10" aria-label="Send"><ArrowUp className="h-5 w-5" /></button>
            </div>
            <p className="mt-2 text-[13px] leading-snug text-atl-steel">Answers come from our verified registry. AI can still make mistakes: check the review and the regulator&apos;s register before you deposit. Not financial advice.</p>
          </form>
        </section>
      )}
    </>
  );
}
