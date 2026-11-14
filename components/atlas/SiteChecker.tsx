'use client';

/**
 * "Check a website" tool: paste a link or domain, see whether it is a firm's confirmed site,
 * a regulator-named clone, a domain from our safety evidence, a site on a regulator's own warning list,
 * a look-alike of a known firm, or unknown.
 * Logic is shared with Atlas AI (lib/site-check.mjs); data is public/domain-index.json.
 */

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { checkSite, shardOf, hostOf } from '@/lib/site-check.mjs';
import { brokerPath, firmPath } from '@/lib/routes';

type Firm = { slug: string; name: string; kind: string; status: string; safety: string | null; officialHosts: string[] };
type Warning = { regulator: string; country: string; date: string; url: string; kind: 'clone' | 'unauthorised'; name: string; target: string; list: string };
type Result =
  | { verdict: 'invalid'; input: string }
  | { verdict: 'unknown'; host: string }
  | { verdict: 'official'; host: string; firm: Firm; notices?: Warning[] }
  | { verdict: 'clone'; host: string; firm: Firm; issuer: string; date: string; source: string; basis: 'named' | 'brand'; listedAs: string }
  | { verdict: 'flagged'; host: string; firm: Firm; why: string; source: string }
  | { verdict: 'warning'; host: string; warnings: Warning[]; firm?: Firm; sameName?: boolean }
  | { verdict: 'lookalike'; host: string; firm: Firm; sameName: boolean };
type Index = { built?: string; nw?: number; warned?: Record<string, unknown>; regs?: Record<string, { n: string; c: string; l: string }> };

let indexPromise: Promise<Index> | null = null;
const getJson = <T,>(url: string): Promise<T> => fetch(url, { cache: 'force-cache' }).then((r) => { if (!r.ok) throw new Error(url); return r.json(); });
/** The core plus the one warned-sites shard (public/domain-index/w-XX.json) that can hold this host. */
const withShard = async (core: Index, value: string): Promise<Index> => {
  const host = hostOf(value);
  if (!host) return core;
  const n = shardOf(host);
  const warned = await (shardPromises[n] ||= getJson<Record<string, unknown>>(`/domain-index/w-${n}.json`).catch((e) => { delete shardPromises[n]; throw e; }));
  return { ...core, warned };
};
const shardPromises: Record<string, Promise<Record<string, unknown>>> = {};
const loadIndex = () => (indexPromise ||= getJson<Index>('/domain-index/core.json').catch((e) => { indexPromise = null; throw e; }));
const reviewHref = (f: Firm) => (f.kind === 'prop' ? (firmPath(f.slug) ?? '/prop-firms/') : (brokerPath(f.slug) ?? '/brokers/'));
const hostLink = (h: string) => <a href={`https://${h}`} target="_blank" rel="noopener noreferrer nofollow" className="atl-link">{h}</a>;
const extLink = (href: string, text: string) => <a href={href} target="_blank" rel="noopener noreferrer nofollow" className="atl-link">{text}</a>;
const EXAMPLES = ['pepperstone.com', 'admiralmarkets.cc', 'pepperstone-trade.com', 'swapeurobv.com', 'rs-fin.com'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "2026-10-15" -> "15 Oct 2026"; anything else (record dates like "2017-08 (updated 2024-12)") as written. */
const day = (d: string) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}` : d; };
/** What each regulator's list means, in its own terms. */
const ACTION: Record<string, string> = {
  FCA: 'warns that it is not authorised to offer financial services in the UK',
  ASIC: 'lists it as unlicensed on its investor alert list',
  CONSOB: 'ordered Italian internet providers to block it for offering investments without authorisation',
  CFTC: 'lists it as an unregistered foreign firm on its RED list',
  MAS: 'lists it on its Investor Alert List as a person that may be wrongly perceived as licensed or regulated by MAS',
  SFC: 'lists it on its alert list as suspicious or not licensed by the SFC',
  FSMA: 'lists it among the companies operating unlawfully in Belgium',
  AMF: 'lists it on its blacklist of unauthorised companies and websites',
  CNMV: 'warns that it is not authorised to provide investment services in Spain',
  BaFin: 'warns of its offers, suspecting it provides financial services without the required authorisation',
};
const said = (w: Warning) => (w.kind === 'clone' ? `warns that it is a clone of ${w.target || 'an authorised firm'}` : ACTION[w.regulator] || 'lists it in an investor alert');

function WarningLines({ list }: { list: Warning[] }) {
  return (
    <ul className="mt-3 space-y-2">
      {list.slice(0, 3).map((w) => (
        <li key={w.url + w.regulator} className="text-[14.5px] leading-relaxed text-[#B3C3D6]">
          <span className="font-semibold text-atl-ice">{w.regulator}</span>{w.country ? ` (${w.country})` : ''}{w.date ? `, ${day(w.date)}` : ''}: {said(w)}
          {w.name ? <>, listed as &ldquo;{w.name}&rdquo;</> : null}. {extLink(w.url, 'See the warning')}
        </li>
      ))}
    </ul>
  );
}

function Verdict({ r }: { r: Result }) {
  if (r.verdict === 'invalid') return <p className="text-[14.5px] text-atl-amber">That doesn&apos;t look like a web address. Paste a link such as https://www.example.com or just example.com.</p>;
  if (r.verdict === 'unknown') {
    return (
      <div>
        <p className="text-[13px] text-atl-steel">Not in our registry</p>
        <h3 className="mt-1 font-display text-[26px] font-semibold leading-tight text-atl-ice">{r.host} isn&apos;t a site we know</h3>
        <p className="mt-2 text-[14.5px] leading-relaxed text-[#B3C3D6]">That doesn&apos;t make it safe or unsafe. Before you deposit, find the firm on its regulator&apos;s own register and check the website listed there matches this one exactly.</p>
      </div>
    );
  }
  if (r.verdict === 'warning') {
    const f = r.firm;
    const one = new Set(r.warnings.map((w) => w.regulator)).size === 1 ? r.warnings[0] : null;
    return (
      <div>
        <p className="text-[13px] text-atl-red">Regulator warning</p>
        <h3 className="mt-1 font-display text-[26px] font-semibold leading-tight text-atl-ice">{r.host} is on {one ? `${one.regulator}’s` : 'regulators’'} warning list</h3>
        <WarningLines list={r.warnings} />
        <p className="mt-3 text-[14.5px] leading-relaxed text-[#B3C3D6]">
          {f ? <>It {r.sameName ? 'uses' : 'resembles'} the name of {f.name}, but it isn&apos;t one of {f.name}&apos;s confirmed sites{f.officialHosts.length ? <> ({f.name}&apos;s official site is {hostLink(f.officialHosts[0])})</> : null}. </> : null}
          Don&apos;t deposit through this site. If someone sent you here, stop contact and check any firm on its regulator&apos;s own register.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
          <a href={r.warnings[0].url} target="_blank" rel="noopener noreferrer nofollow" className="atl-btn">Read the warning</a>
          {f ? <Link href={reviewHref(f)} className="atl-link text-[14.5px]">About the real {f.name}</Link> : null}
        </div>
      </div>
    );
  }
  const f = r.firm;
  const notices = r.verdict === 'official' ? r.notices || [] : [];
  const risky = f.safety === 'avoid' || f.safety === 'high-risk' || f.status === 'warned' || f.status === 'closed' || notices.length > 0;
  if (r.verdict === 'official') {
    return (
      <div>
        <p className={`text-[13px] ${risky ? 'text-atl-amber' : 'text-atl-mint'}`}>{risky ? 'Real site, but read this first' : 'Confirmed official site'}</p>
        <h3 className="mt-1 font-display text-[26px] font-semibold leading-tight text-atl-ice">{r.host} belongs to {f.name}</h3>
        <p className="mt-2 text-[14.5px] leading-relaxed text-[#B3C3D6]">
          {f.status === 'closed' ? `${f.name} is no longer operating, so don't deposit through this site. ` : f.status === 'warned' ? `${f.name} is the subject of a regulator warning. ` : ''}
          {f.safety === 'avoid' ? 'Our safety check says to avoid this firm. ' : f.safety === 'high-risk' ? 'Our safety check rates this firm high-risk. ' : ''}
          {notices.length ? `A regulator has warned about this site in a country where ${f.name} isn't authorised:` : 'Make sure the address bar shows exactly this domain, not a variation of it.'}
        </p>
        {notices.length ? <WarningLines list={notices} /> : null}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Link href={reviewHref(f)} className="atl-btn">{f.name} review</Link>
          {!risky && (
            <Link
              href={`${reviewHref(f)}#cashback`}
              className="inline-flex min-h-[42px] items-center justify-center rounded-[10px] border border-[rgba(0,224,164,0.42)] bg-[rgba(0,224,164,0.12)] px-4 py-2 text-[14px] font-semibold text-atl-mint transition-colors hover:bg-[rgba(0,224,164,0.2)]"
            >
              Calculate {f.name} {f.kind === 'prop' ? 'Challenge' : 'IB'} Cashback →
            </Link>
          )}
        </div>
      </div>
    );
  }
  if (r.verdict === 'clone') {
    const who = r.issuer ? `${r.issuer}${r.date ? ` (${day(r.date)})` : ''}` : 'A regulator';
    return (
      <div>
        <p className="text-[13px] text-atl-red">{r.basis === 'brand' ? 'Regulator-warned clone' : 'Regulator-named clone'}</p>
        <h3 className="mt-1 font-display text-[26px] font-semibold leading-tight text-atl-ice">Don&apos;t use {r.host}</h3>
        <p className="mt-2 text-[14.5px] leading-relaxed text-[#B3C3D6]">
          {r.basis === 'brand'
            ? <>{who} put this site on its warning list{r.listedAs ? <> as &ldquo;{r.listedAs}&rdquo;</> : null}. It uses {f.name}&apos;s name, but it isn&apos;t one of {f.name}&apos;s confirmed sites.</>
            : <>{who} named this domain as impersonating {f.name}.</>}
          {f.officialHosts.length ? <> The real site is {hostLink(f.officialHosts[0])}.</> : null}
          {r.source && <> {extLink(r.source, 'See the warning')}.</>}
        </p>
        <Link href={reviewHref(f)} className="atl-btn mt-4">About the real {f.name}</Link>
      </div>
    );
  }
  if (r.verdict === 'flagged') {
    return (
      <div>
        <p className="text-[13px] text-atl-red">Named in a warning</p>
        <h3 className="mt-1 font-display text-[26px] font-semibold leading-tight text-atl-ice">{r.host} appears in our safety evidence</h3>
        <p className="mt-2 text-[14.5px] leading-relaxed text-[#B3C3D6]">
          It comes up in regulator warnings or our investigation into {f.name}: {r.why}
          {r.source && <> <a href={r.source} target="_blank" rel="noopener noreferrer nofollow" className="atl-link">Source</a>.</>}
        </p>
        <Link href={`/safety/#risk-${f.slug}`} className="atl-btn mt-4">See the evidence</Link>
      </div>
    );
  }
  return (
    <div>
      <p className="text-[13px] text-atl-amber">Look-alike domain</p>
      <h3 className="mt-1 font-display text-[26px] font-semibold leading-tight text-atl-ice">{r.host} isn&apos;t a confirmed {f.name} site</h3>
      <p className="mt-2 text-[14.5px] leading-relaxed text-[#B3C3D6]">
        {r.sameName ? `It uses ${f.name}'s name on a different domain.` : `It looks like ${f.name}'s name with a change or an extra word, a common trick in clone sites.`}
        {f.officialHosts.length ? <> {f.name}&apos;s official {f.officialHosts.length > 1 ? 'sites are' : 'site is'} {f.officialHosts.slice(0, 3).map((h, i) => <span key={h}>{i ? ', ' : ''}{hostLink(h)}</span>)}.</> : null}
        {' '}If you reached this site through an ad, a message or a &ldquo;manager&rdquo;, don&apos;t deposit.
      </p>
      <Link href={reviewHref(f)} className="atl-btn mt-4">About the real {f.name}</Link>
    </div>
  );
}

export default function SiteChecker({ compact = false }: { compact?: boolean }) {
  const [q, setQ] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [cover, setCover] = useState<{ n: number; regs: { n: string; l: string }[]; more: number; built: string } | null>(null);
  const out = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (compact) return;
    loadIndex()
      .then((ix) => setCover({ n: ix.nw || 0, regs: Object.entries(ix.regs || {}).filter(([k]) => !k.startsWith('iscan-')).map(([, v]) => v), more: Object.keys(ix.regs || {}).filter((k) => k.startsWith('iscan-')).length, built: ix.built || '' }))
      .catch(() => setError(true));
  }, [compact]);

  const run = async (value: string) => {
    if (!value.trim()) return;
    setBusy(true);
    try {
      const index = await withShard(await loadIndex(), value);
      setResult(checkSite(index, value) as Result);
      setError(false);
      setTimeout(() => out.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 30);
    } catch {
      setError(true);
    }
    setBusy(false);
  };

  return (
    <div>
      <form onSubmit={(e) => { e.preventDefault(); run(q); }} className="atl-command flex items-center gap-2 p-1.5">
        <label htmlFor="site-check" className="sr-only">Website to check</label>
        <input
          id="site-check" value={q} onChange={(e) => setQ(e.target.value)} inputMode="url" autoComplete="off" spellCheck={false}
          placeholder="Paste a broker's website, e.g. pepperstone.com"
          className="h-12 min-w-0 flex-1 bg-transparent px-3 text-[16px] text-atl-ice outline-none placeholder:text-atl-steel"
        />
        <button type="submit" disabled={!q.trim() || busy} className="h-11 shrink-0 rounded-lg bg-atl-arc px-5 text-[15px] font-semibold text-atl-void disabled:opacity-50">Check</button>
      </form>
      {!compact && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-[13px] text-atl-steel">Try</span>
          {EXAMPLES.map((x) => <button key={x} type="button" onClick={() => { setQ(x); run(x); }} className="atl-chip">{x}</button>)}
        </div>
      )}
      {!compact && cover && cover.n > 0 && (
        <p className="mt-3 text-[13px] leading-relaxed text-atl-steel">
          Includes {cover.n.toLocaleString('en-GB')} sites from the warning lists of {cover.regs.map((g, i) => <span key={g.n}>{i ? (i === cover.regs.length - 1 ? ' and ' : ', ') : ''}{extLink(g.l, g.n)}</span>)}{cover.more ? `, and ${cover.more} more regulators whose alerts are published on IOSCO I-SCAN` : ''}{cover.built ? `, updated ${day(cover.built)}` : ''}.
        </p>
      )}
      {error && <p className="mt-3 text-[14px] text-atl-amber">The checker couldn&apos;t load. Refresh to try again.</p>}
      <div ref={out} aria-live="polite">
        {result && <div className="atl-panel mt-4 p-5 md:p-6"><Verdict r={result} /></div>}
      </div>
    </div>
  );
}
