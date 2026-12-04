'use client';

// Broker finder: six short questions, then a ranked shortlist of operating brokers with no warnings.
// Data: ./data/finder.json (data-validation/scripts/features/build-features.js). Only sourced facts are used;
// a missing fact shows "not checked yet" and never counts for or against a broker except as "unknown".
// Answers live in the URL (?c=gb&x=new&p=mt5&d=250&a=ecn&m=card) so a shortlist can be shared.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { LogoMark } from '@/components/logo-mark';
import { SKIN as S } from './skin';

type Lic = [string, 'confirmed' | 'claimed'];
export type FinderBroker = {
  s: string; n: string; r: number | null; p: number; lic: Lic[];
  pl: string[] | null; pls: string | null; py: string[] | null; pys: string | null;
  d: number | null; dc: string | null; ds: string | null;
  ecn: boolean | null; std: boolean | null; isl: boolean | null; as: string | null;
  rc: string[] | null; tp: number | null; al?: number; ca?: boolean;
};
type Country = { id: string; name: string; regs: string[]; aliases: string[]; eu: boolean };
export type FinderData = { builtAt: string; countries: Country[]; euRegs: string[]; brokers: FinderBroker[] };

type Answers = { c: string; x: string; p: string; d: string; a: string; m: string };
const EMPTY: Answers = { c: '', x: '', p: '', d: '', a: '', m: '' };
const KEYS = ['c', 'x', 'p', 'd', 'a', 'm'] as const;

const EXPERIENCE = [
  ['new', 'New to trading', 'We favour low deposits and confirmed licences.'],
  ['some', 'Some experience', 'A balance of cost, platforms and protection.'],
  ['pro', 'Experienced', 'We favour raw or ECN-style pricing.'],
] as const;
const PLATFORMS = [['any', 'No preference'], ['MT4', 'MetaTrader 4'], ['MT5', 'MetaTrader 5'], ['cTrader', 'cTrader'], ['TradingView', 'TradingView'], ['Other platforms', 'The broker’s own app']] as const;
const DEPOSITS = [['any', 'Any amount'], ['0', 'No minimum'], ['100', 'Up to $100'], ['250', 'Up to $250'], ['500', 'Up to $500'], ['1000', 'Up to $1,000']] as const;
const ACCOUNTS = [['any', 'No preference'], ['ecn', 'ECN or raw spread'], ['standard', 'Standard'], ['islamic', 'Islamic (swap-free)']] as const;
const PAYMENTS = [['any', 'No preference'], ['Card', 'Card'], ['Bank transfer', 'Bank transfer'], ['PayPal', 'PayPal'], ['Skrill', 'Skrill'], ['Neteller', 'Neteller'], ['Crypto', 'Crypto']] as const;

const STEPS = [
  { key: 'c', q: 'Where do you live?', hint: 'Your country decides which regulator protects you, and some brokers turn residents away.' },
  { key: 'x', q: 'How much trading experience do you have?', hint: 'This only changes the order of the shortlist.' },
  { key: 'p', q: 'Which platform do you want to use?', hint: 'We match the platforms listed on each broker’s own site.' },
  { key: 'd', q: 'How much do you want to deposit to start?', hint: 'Compared with the lowest minimum deposit the broker publishes.' },
  { key: 'a', q: 'Which account style do you want?', hint: 'ECN or raw accounts charge a commission with tighter spreads. Islamic accounts have no overnight swaps.' },
  { key: 'm', q: 'How do you want to pay in?', hint: 'Matched against the deposit methods the broker lists.' },
] as const;

const host = (u: string | null) => { if (!u) return null; try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return null; } };
const money = (n: number, c: string | null) => {
  const sym = c === 'EUR' ? '€' : c === 'GBP' ? '£' : c === 'AUD' ? 'A$' : '$';
  return n === 0 ? 'No minimum' : `${sym}${n.toLocaleString('en-US')}`;
};
const list = (a: string[]) => (a.length <= 2 ? a.join(' and ') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);

type Result = { b: FinderBroker; score: number; why: string[]; unknown: string[]; caveats: string[] };

function matchesCountry(rc: string[], c: Country) {
  const l = rc.map((x) => x.toLowerCase().trim());
  if (c.aliases.some((a) => l.some((x) => x === a || x.startsWith(`${a} `) || x.includes(a) && a.length > 3))) return true;
  if (c.eu && l.some((x) => /european union|\beu\b|\beea\b|european economic area/.test(x))) return true;
  return false;
}

function rank(data: FinderData, ans: Answers): { results: Result[]; excluded: number } {
  const country = data.countries.find((c) => c.id === ans.c) ?? null;
  const eu = new Set(data.euRegs);
  const out: Result[] = [];
  let excluded = 0;
  for (const b of data.brokers) {
    const why: string[] = []; const unknown: string[] = []; const caveats: string[] = [];
    let score = (b.r ?? 5) * 3;
    const conf = b.lic.filter(([, s]) => s === 'confirmed').map(([g]) => g);
    const claimed = b.lic.filter(([, s]) => s === 'claimed').map(([g]) => g);

    // Country
    if (country) {
      if (b.rc && matchesCountry(b.rc, country)) { excluded++; continue; }
      if (country.id === 'us' && !conf.includes('NFA')) { excluded++; continue; }
      const local = conf.filter((g) => country.regs.includes(g));
      const euConf = country.eu ? conf.filter((g) => eu.has(g)) : [];
      if (local.length) { score += 40; why.push(`Licence confirmed with ${list(local)}, ${country.regs.length === 1 ? 'the' : 'a'} regulator in ${/^(United|Netherlands)/.test(country.name) ? 'the ' : ''}${country.name}`); }
      else if (euConf.length) { score += 30; why.push(`Licence confirmed with ${list(euConf.slice(0, 2))}, an EU regulator; EU licences are valid across the EU and EEA`); }
      else if (country.regs.some((g) => claimed.includes(g))) { score += 5; caveats.push(`Says it holds a ${country.regs.filter((g) => claimed.includes(g)).join(' or ')} licence that we could not confirm on the register`); }
      else if (conf.length) { score += 10 + Math.min(conf.length, 5) * 2; why.push(`Licences confirmed with ${list(conf.slice(0, 3))}${conf.length > 3 ? ` and ${conf.length - 3} more` : ''}`); }
      else caveats.push('No licence confirmed on a regulator’s register yet');
      if (country.regs.length && !country.regs.some((g) => conf.includes(g)) && !(country.eu && conf.some((g) => eu.has(g)))) {
        caveats.push(`You would likely be served by an entity outside ${/^(United|Netherlands)/.test(country.name) ? 'the ' : ''}${country.name}, so check which company holds your money`);
      }
      if (!b.rc) unknown.push('country restrictions');
    } else if (conf.length) {
      score += Math.min(conf.length, 5) * 2;
      why.push(`Licences confirmed with ${list(conf.slice(0, 3))}${conf.length > 3 ? ` and ${conf.length - 3} more` : ''}`);
    }

    // Platform
    if (ans.p && ans.p !== 'any') {
      if (!b.pl) { unknown.push('platforms'); score -= 3; }
      else if (b.pl.includes(ans.p)) { score += 15; why.push(ans.p === 'Other platforms' ? 'Has its own trading app' : `Offers ${ans.p}`); }
      else { excluded++; continue; }
    }

    // Deposit
    if (ans.d && ans.d !== 'any') {
      const lim = Number(ans.d);
      if (b.d === null) { unknown.push('minimum deposit'); score -= 3; }
      else if (b.d <= lim) { score += 10; why.push(b.d === 0 ? 'No minimum deposit' : `Minimum deposit ${money(b.d, b.dc)}`); }
      else { excluded++; continue; }
    }

    // Account style
    if (ans.a === 'ecn') {
      if (b.ecn === null) { unknown.push('account types'); score -= 3; }
      else if (b.ecn) { score += 12; why.push('Has a raw or ECN-style account'); }
      else { score -= 10; caveats.push('No raw or ECN account on the pages we checked'); }
    } else if (ans.a === 'standard') {
      if (b.std === null) { unknown.push('account types'); score -= 3; }
      else if (b.std) { score += 6; why.push('Has a standard account'); }
      else score -= 6;
    } else if (ans.a === 'islamic') {
      if (b.isl === null) { unknown.push('Islamic account'); score -= 3; }
      else if (b.isl) { score += 12; why.push('Offers an Islamic (swap-free) account'); }
      else { excluded++; continue; }
    }

    // Payment
    if (ans.m && ans.m !== 'any') {
      if (!b.py) { unknown.push('payment methods'); score -= 3; }
      else if (b.py.includes(ans.m)) { score += 10; why.push(`Accepts ${ans.m === 'Card' ? 'card' : ans.m === 'Bank transfer' ? 'bank transfer' : ans.m} deposits`); }
      else { score -= 8; caveats.push(`${ans.m} is not among the deposit methods we found`); }
    }

    // Experience only reorders
    if (ans.x === 'new') {
      if (b.d !== null && b.d <= 250) score += 6;
      if (conf.length >= 2) score += 4;
    } else if (ans.x === 'pro') {
      if (b.ecn) score += 6;
    }

    if (b.ca) caveats.push('Trustpilot shows a consumer alert on this broker’s page');
    if (b.al) caveats.push(`Our review notes ${b.al === 1 ? 'an alert' : `${b.al} alerts`} that ${b.al === 1 ? 'is' : 'are'} not a regulator warning, such as a Trustpilot notice; read ${b.al === 1 ? 'it' : 'them'} first`);
    out.push({ b, score, why, unknown, caveats });
  }
  out.sort((a, b) => b.score - a.score || (b.b.r ?? 0) - (a.b.r ?? 0) || a.b.p - b.b.p);
  return { results: out, excluded };
}

function readUrl(): Answers {
  if (typeof window === 'undefined') return EMPTY;
  const q = new URLSearchParams(window.location.search);
  const a = { ...EMPTY };
  for (const k of KEYS) a[k] = q.get(k) ?? '';
  return a;
}

export default function FinderClient({ data, hrefs, logos = {}, reviewLabel = 'Read the review', compareBase }: { data: FinderData; hrefs: Record<string, string>; logos?: Record<string, string>; reviewLabel?: string; compareBase?: string }) {
  const [ans, setAns] = useState<Answers>(EMPTY);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [shown, setShown] = useState(10);
  const [copied, setCopied] = useState<'idle' | 'copied' | 'manual'>('idle');
  const linkRef = useRef<HTMLInputElement>(null);
  const headRef = useRef<HTMLHeadingElement>(null);
  const resRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const a = readUrl();
    if (a.c) { setAns(a); setDone(true); }
  }, []);

  const writeUrl = useCallback((a: Answers, finished: boolean) => {
    const q = new URLSearchParams();
    if (finished) for (const k of KEYS) if (a[k]) q.set(k, a[k]);
    const qs = q.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`);
  }, []);

  const choose = (key: (typeof KEYS)[number], v: string) => {
    const a = { ...ans, [key]: v };
    setAns(a);
    if (step < STEPS.length - 1) { setStep(step + 1); requestAnimationFrame(() => headRef.current?.focus()); }
    else finish(a);
  };
  const finish = (a: Answers) => {
    const filled = { ...a };
    for (const k of KEYS) if (!filled[k]) filled[k] = k === 'c' ? 'other' : k === 'x' ? 'some' : 'any';
    setAns(filled); setDone(true); setShown(10); writeUrl(filled, true);
    requestAnimationFrame(() => resRef.current?.focus());
  };
  const edit = (i: number) => { setDone(false); setStep(i); writeUrl(ans, false); requestAnimationFrame(() => headRef.current?.focus()); };

  const { results, excluded } = useMemo(() => (done ? rank(data, ans) : { results: [], excluded: 0 }), [data, ans, done]);
  const country = data.countries.find((c) => c.id === ans.c);

  const label = (k: string, v: string) => {
    const pools: Record<string, readonly (readonly string[])[]> = { x: EXPERIENCE, p: PLATFORMS, d: DEPOSITS, a: ACCOUNTS, m: PAYMENTS };
    if (k === 'c') return data.countries.find((c) => c.id === v)?.name ?? 'Anywhere';
    return pools[k]?.find((o) => o[0] === v)?.[1] ?? 'No preference';
  };

  // Clipboard API, then the execCommand fallback; if both are blocked, show the link selected so Ctrl+C copies it.
  const share = async () => {
    const url = window.location.href;
    let ok = false;
    try { await navigator.clipboard.writeText(url); ok = true; } catch {
      try {
        const ta = document.createElement('textarea');
        ta.value = url; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select(); ok = document.execCommand('copy'); document.body.removeChild(ta);
      } catch { ok = false; }
    }
    setCopied(ok ? 'copied' : 'manual');
    if (ok) setTimeout(() => setCopied('idle'), 2400);
    else requestAnimationFrame(() => { linkRef.current?.focus(); linkRef.current?.select(); });
  };

  if (!done) {
    const st = STEPS[step];
    const options: readonly (readonly string[])[] =
      st.key === 'x' ? EXPERIENCE : st.key === 'p' ? PLATFORMS : st.key === 'd' ? DEPOSITS : st.key === 'a' ? ACCOUNTS : st.key === 'm' ? PAYMENTS : [];
    return (
      <section aria-labelledby="finder-q" className={`${S.panel} p-5 md:p-8`}>
        <div className="flex items-center justify-between gap-4">
          <p className={`text-[14px] ${S.muted}`}>Question {step + 1} of {STEPS.length}</p>
          <div className="flex gap-1.5" aria-hidden="true">
            {STEPS.map((_, i) => (
              <span key={i} className="h-1.5 w-7 rounded-full" style={{ background: i <= step ? S.color.accent : S.color.track }} />
            ))}
          </div>
        </div>
        <h2 id="finder-q" ref={headRef} tabIndex={-1} className={`mt-4 ${S.display} text-[clamp(1.6rem,3.6vw,2.3rem)] font-semibold leading-tight ${S.ice} outline-none`}>{st.q}</h2>
        <p className={`mt-2 max-w-2xl text-[15px] leading-relaxed ${S.muted}`}>{st.hint}</p>

        {st.key === 'c' ? (
          <div className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3" role="group" aria-label="Country of residence">
            {data.countries.map((c) => (
              <button key={c.id} type="button" onClick={() => choose('c', c.id)}
                className={`${S.chip} ${ans.c === c.id ? S.chipOn : ''} min-h-[44px] justify-start text-left text-[15px]`} aria-pressed={ans.c === c.id}>
                {c.name}
              </button>
            ))}
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2" role="group" aria-label={st.q}>
            {options.map((o) => (
              <button key={o[0]} type="button" onClick={() => choose(st.key, o[0])}
                className={`${S.chip} ${ans[st.key] === o[0] ? S.chipOn : ''} min-h-[52px] flex-col items-start justify-center text-left`} aria-pressed={ans[st.key] === o[0]}>
                <span className={`text-[15.5px] ${S.ice}`}>{o[1]}</span>
                {o[2] && <span className={`mt-0.5 text-[13px] ${S.muted}`}>{o[2]}</span>}
              </button>
            ))}
          </div>
        )}

        <div className="mt-7 flex flex-wrap items-center gap-3">
          {step > 0 && <button type="button" className={S.btn} onClick={() => setStep(step - 1)}>Back</button>}
          {step > 0 && <button type="button" className={`${S.link} min-h-[44px] px-2 text-[14.5px]`} onClick={() => finish(ans)}>Skip the rest and show my shortlist</button>}
        </div>
      </section>
    );
  }

  const top = results.slice(0, shown);
  return (
    <section aria-labelledby="finder-results">
      <div className={`${S.panel} p-5 md:p-6`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 id="finder-results" ref={resRef} tabIndex={-1} className={`${S.display} text-[clamp(1.6rem,3.4vw,2.2rem)] font-semibold leading-tight ${S.ice} outline-none`}>
              {results.length ? `Your shortlist: ${results.length} ${results.length === 1 ? 'broker' : 'brokers'}` : 'No broker matches every answer'}
            </h2>
            <p className={`mt-1.5 text-[14.5px] ${S.muted}`}>
              From {data.brokers.length} operating brokers with no regulator warning. {excluded > 0 && `${excluded} ruled out by your answers.`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {compareBase && results.length >= 2 && (
              <Link href={`${compareBase}?${results.slice(0, 3).map((x, i) => `${'abc'[i]}=${encodeURIComponent(x.b.s)}`).join('&')}`} className={S.btnPrimary}>
                Compare the top {Math.min(3, results.length)}
              </Link>
            )}
            <button type="button" className={S.btn} onClick={share} aria-live="polite">{copied === 'copied' ? 'Link copied' : copied === 'manual' ? 'Selected: press Ctrl+C' : 'Copy link to this shortlist'}</button>
            <button type="button" className={S.btn} onClick={() => { setAns(EMPTY); setStep(0); setDone(false); writeUrl(EMPTY, false); }}>Start again</button>
          </div>
        </div>
        {copied === 'manual' && (
          <label className="mt-4 block">
            <span className={`text-[13.5px] ${S.muted}`}>Your browser blocked copying. The link is selected: press Ctrl+C (or Cmd+C) to copy it.</span>
            <input ref={linkRef} readOnly value={typeof window !== 'undefined' ? window.location.href : ''} onFocus={(e) => e.currentTarget.select()} className={`${S.input} mt-1.5 w-full`} />
          </label>
        )}
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Your answers">
          {STEPS.map((st, i) => (
            <li key={st.key}>
              <button type="button" onClick={() => edit(i)} className={`${S.chip} text-[13.5px]`} aria-label={`Change answer: ${st.q} Currently ${label(st.key, ans[st.key])}`}>
                {label(st.key, ans[st.key])}<span className={`ml-1.5 ${S.muted}`} aria-hidden="true">edit</span>
              </button>
            </li>
          ))}
        </ul>
        {country?.id === 'us' && (
          <p className={`mt-4 text-[14px] leading-relaxed ${S.soft}`}>US residents can only trade retail forex with a firm registered with the CFTC and a member of the NFA, so we only show brokers whose NFA membership we confirmed.</p>
        )}
      </div>

      {results.length === 0 ? (
        <p className={`mt-6 text-[15px] ${S.soft}`}>Try a higher deposit, a different platform or “No preference” on one question.</p>
      ) : (
        <ol className="mt-5 space-y-3">
          {top.map((r, i) => {
            const b = r.b;
            const conf = b.lic.filter(([, s]) => s === 'confirmed').map(([g]) => g);
            const claimed = b.lic.filter(([, s]) => s === 'claimed').map(([g]) => g);
            const href = hrefs[b.s];
            return (
              <li key={b.s} className={`${S.panel} grid grid-cols-1 gap-4 p-5 md:grid-cols-[minmax(0,1fr)_260px] md:p-6`}>
                <div className="min-w-0">
                  <div className="flex items-center gap-3">
                    <span className={`${S.num} text-[14px] ${S.muted}`}>{i + 1}</span>
                    <LogoMark logo={logos[b.s] ?? `/logos/${b.s}.png`} name={b.n} size={40} radius={9} />
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <h3 className={`text-[19px] font-semibold leading-tight ${S.ice}`}>
                        {href ? <Link href={href} className="hover:underline">{b.n}</Link> : b.n}
                      </h3>
                      {b.r !== null && <span className={`${S.num} text-[14px] ${S.soft}`}>{b.r.toFixed(1)}/10</span>}
                    </div>
                  </div>
                  <p className={`mt-2 text-[15px] leading-relaxed ${S.body}`}>
                    <span className={S.ice}>Why it matches: </span>
                    {r.why.length ? `${r.why.slice(0, 3).join('. ')}.` : 'It meets your answers, though we have few verified details on it yet.'}
                  </p>
                  {r.caveats.length > 0 && (
                    <p className="mt-1.5 text-[14px] leading-relaxed" style={{ color: S.color.claimed }}>{r.caveats.join('. ')}.</p>
                  )}
                  {r.unknown.filter((u) => u !== 'country restrictions').length > 0 && (
                    <p className={`mt-1.5 text-[13.5px] ${S.muted}`}>Pending check: {list(r.unknown.filter((u) => u !== 'country restrictions'))}.</p>
                  )}
                  <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Licences">
                    {conf.slice(0, 5).map((g) => (
                      <li key={g} className="rounded-md border px-2 py-0.5 text-[13px]" style={{ borderColor: `${S.color.confirmed}66`, color: S.color.confirmed }}>{g} confirmed</li>
                    ))}
                    {conf.length > 5 && <li className={`px-1 text-[13px] ${S.muted}`}>+{conf.length - 5} confirmed</li>}
                    {claimed.length > 0 && (
                      <li className="rounded-md border px-2 py-0.5 text-[13px]" style={{ borderColor: `${S.color.claimed}55`, color: S.color.claimed }}>
                        {claimed.length} claimed, not confirmed
                      </li>
                    )}
                  </ul>
                </div>
                <dl className={`grid grid-cols-1 gap-2 text-[13.5px] md:border-l md:pl-5 ${S.line}`}>
                  <Fact label="Platforms" value={b.pl ? b.pl.join(', ') : null} src={b.pls} />
                  <Fact label="Minimum deposit" value={b.d !== null ? money(b.d, b.dc) : null} src={b.ds} />
                  <Fact label="Deposit methods" value={b.py ? b.py.join(', ') : null} src={b.pys} />
                  {href && (
                    <div className="mt-1 flex flex-col gap-2">
                      <Link href={href} className={S.btn}>{reviewLabel}</Link>
                      <Link
                        href={`${href}#cashback`}
                        className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-2 text-[13.5px] font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
                      >
                        Calculate IB Cashback →
                      </Link>
                    </div>
                  )}
                </dl>
              </li>
            );
          })}
        </ol>
      )}
      {results.length > shown && (
        <div className="mt-5 text-center">
          <button type="button" className={S.btn} onClick={() => setShown(shown + 15)}>Show more ({results.length - shown} left)</button>
        </div>
      )}
    </section>
  );
}

function Fact({ label, value, src }: { label: string; value: string | null; src: string | null }) {
  const h = host(src);
  return (
    <div>
      <dt className={S.muted}>{label}</dt>
      <dd className={value ? S.ice : `${S.muted} italic`}>
        {value ?? 'Not listed'}
        {value && h && (
          <a
            href={src!}
            target="_blank"
            rel="noopener noreferrer nofollow"
            title={h}
            className={`${S.link} ml-1.5 inline-block text-[13px] font-normal opacity-80 hover:opacity-100`}
          >
            [source]
          </a>
        )}
      </dd>
    </div>
  );
}
