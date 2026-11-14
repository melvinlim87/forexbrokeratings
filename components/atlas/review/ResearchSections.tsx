// Broker review page: sections from the 4 Nov 2026 research pass (data-validation/scripts/enrich-merge.js and
// news-merge.js). Every value carries its source link and check date; a section with no data is not rendered.
// Sections: account types, payments, trading environment, IB programme, promotions, company background,
// latest news and reviews by source.

import type { ReactNode } from 'react';
import { ExternalLink } from 'lucide-react';

export type Fact<T = unknown> = { value: T; source: string; checkedAt: string; quote?: string; document?: string };
export type AccountTypeRow = { name: string; minDeposit?: string; spreadFrom?: string; commission?: string; maxLeverage?: string; platforms?: string[]; baseCurrencies?: string[]; notes?: string };
export type ResearchEnrichment = {
  account?: Record<string, Fact>;
  accountTypesDetail?: Fact<AccountTypeRow[]>;
  payments?: { psps?: Fact<string[]>; minWithdrawal?: Fact; minDeposit?: Fact; processingTimes?: Fact; fees?: Fact; currencies?: Fact };
  tradingEnvironment?: Record<string, Fact> & { maxLeverage?: Fact<{ entity?: string; retail?: string; professional?: string }[]> };
  ibProgramme?: { types?: Fact<string[]>; rates?: Fact; conditions?: Fact; payout?: Fact; url?: string };
  promotions?: { title: string; type: string; terms?: string; eligible?: string; excluded?: string; validUntil?: string; source: string; checkedAt: string }[];
  background?: { founded?: Fact; headquarters?: Fact; parentCompany?: Fact; history?: { date: string; event: string; source: string; checkedAt: string }[] };
};
export type NewsItem = { date: string; type: string; headline: string; summary?: string; publisher: string; url: string; checkedAt: string };
type Quote = { source?: string; platform?: string; isoDate?: string; date?: string; url?: string };
export type ReviewData = {
  trustpilot?: { rating?: number | null; reviews?: number; url?: string; checkedAt?: string; ratingHidden?: boolean };
  fpa?: { rating?: number; reviews?: number; url?: string; checkedAt?: string };
  quotes?: Quote[];
};

/** Account keys this component shows, so the older "Account facts" card can leave them out. */
export const RESEARCH_ACCOUNT_KEYS = ['instrumentCounts', 'platforms', 'depositMethods', 'withdrawalMethods'] as const;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function fmt(iso?: string | null): string {
  const m = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/.exec(iso || '');
  if (!m) return iso || '';
  if (!m[2]) return m[1];
  if (+m[2] < 1 || +m[2] > 12) return iso || '';
  return `${m[3] ? `${+m[3]} ` : ''}${MONTHS[+m[2] - 1]} ${m[1]}`;
}
function show(v: unknown): string {
  if (v == null) return '';
  if (typeof v === 'string' || typeof v === 'number') return String(v);
  if (typeof v === 'boolean') return v ? 'Yes' : 'No';
  if (Array.isArray(v)) return v.map((x) => (x && typeof x === 'object' ? Object.values(x as object).filter(Boolean).join(', ') : String(x))).join(', ');
  return Object.entries(v as Record<string, unknown>).map(([k, x]) => `${k}: ${show(x)}`).join(', ');
}
const INSTRUMENT_LABEL: Record<string, string> = { forex: 'Forex', indices: 'Indices', commodities: 'Commodities', shares: 'Shares', crypto: 'Crypto', etfs: 'ETFs', bonds: 'Bonds', futures: 'Futures', options: 'Options' };

function Src({ url, at, label = 'Source' }: { url: string; at?: string; label?: string }) {
  return (
    <span className="ml-2 inline-flex items-center gap-1.5 whitespace-nowrap text-[13px] text-atl-steel">
      {at && <span className="tnum">{fmt(at)}</span>}
      <a href={url} target="_blank" rel="noopener noreferrer nofollow" className="ph-focus-ring inline-flex items-center gap-0.5 text-atl-arc underline-offset-2 hover:underline">
        {label} <ExternalLink className="h-3 w-3" aria-hidden />
      </a>
    </span>
  );
}
function Card({ id, title, intro, children }: { id: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section id={id} className="mb-6 scroll-mt-24 overflow-hidden rounded-3xl ph-glass-strong p-5 md:p-6">
      <h2 className="text-lg font-bold text-atl-ice md:text-xl">{title}</h2>
      {intro && <p className="mt-0.5 text-[13px] leading-relaxed text-atl-steel">{intro}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}
function Rows({ children }: { children: ReactNode }) {
  return <dl className="grid grid-cols-1 gap-x-4 gap-y-2 text-[14px] sm:grid-cols-[minmax(150px,auto)_1fr]">{children}</dl>;
}
function Row({ k, f, children }: { k: string; f?: Fact; children?: ReactNode }) {
  if (!f && !children) return null;
  return (
    <>
      <dt className="text-[13px] text-atl-steel">{k}</dt>
      <dd className="text-atl-ice">
        {children ?? show(f!.value)}
        {f?.quote && <span className="text-atl-steel"> “{f.quote}”</span>}
        {f && <Src url={f.source} at={f.checkedAt} />}
      </dd>
    </>
  );
}
function Chips({ items }: { items: string[] }) {
  return (
    <span className="inline-flex flex-wrap gap-1.5 align-middle">
      {items.map((x) => <span key={x} className="rounded-full border border-atl-line bg-white/[0.03] px-2.5 py-0.5 text-[13px] text-atl-ice">{x}</span>)}
    </span>
  );
}
const yesNo = (v: unknown) => (
  <span className={`rounded px-1.5 py-0.5 text-[13px] ${v === true ? 'bg-atl-mint/10 text-atl-mint' : 'bg-atl-amber/10 text-atl-amber'}`}>{v === true ? 'Allowed' : 'Not allowed'}</span>
);

/* ---------------------------------------------------------------- sections */

function AccountTypes({ e, name }: { e: ResearchEnrichment; name: string }) {
  const at = e.accountTypesDetail;
  const rows = at?.value ?? [];
  const inst = e.account?.instrumentCounts;
  const plat = e.account?.platforms;
  // Some batches give only the asset classes (account.instrumentClasses), no counts: shown when there are no counts.
  const classes = !inst && Array.isArray(e.account?.instrumentClasses?.value) ? e.account!.instrumentClasses : undefined;
  if (!rows.length && !inst && !classes && !plat) return null;
  const cols: { k: keyof AccountTypeRow; label: string }[] = (
    [
      { k: 'minDeposit', label: 'Min deposit' }, { k: 'spreadFrom', label: 'Spread from' }, { k: 'commission', label: 'Commission' },
      { k: 'maxLeverage', label: 'Max leverage' }, { k: 'platforms', label: 'Platforms' }, { k: 'baseCurrencies', label: 'Base currencies' }, { k: 'notes', label: 'Notes' },
    ] as { k: keyof AccountTypeRow; label: string }[]
  ).filter((c) => rows.some((r) => r[c.k] && (!Array.isArray(r[c.k]) || (r[c.k] as string[]).length)));
  const counts = inst && inst.value && typeof inst.value === 'object' && !Array.isArray(inst.value) ? Object.entries(inst.value as Record<string, unknown>).filter(([, n]) => n != null && n !== '') : [];
  return (
    <Card id="account-types" title="Account types, instruments and platforms" intro={`As ${name} publishes them on its own site and legal documents.`}>
      {rows.length > 0 && (
        <>
          <div className="-mx-1 overflow-x-auto px-1">
            <table className="w-full min-w-[560px] text-left text-[14px]">
              <thead>
                <tr className="border-b border-atl-line text-[13px] text-atl-steel">
                  <th className="py-2 pr-3 font-medium">Account</th>
                  {cols.map((c) => <th key={c.k} className="py-2 pr-3 font-medium">{c.label}</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.name} className="border-b border-atl-line align-top last:border-0">
                    <td className="py-2.5 pr-3 font-semibold text-atl-ice">{r.name}</td>
                    {cols.map((c) => <td key={c.k} className="tnum py-2.5 pr-3 text-atl-ice">{show(r[c.k]) || <span className="text-atl-steel">Not stated</span>}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-[13px] text-atl-steel">Account table<Src url={at!.source} at={at!.checkedAt} /></p>
        </>
      )}
      {(counts.length > 0 || classes || plat) && (
        <div className={rows.length ? 'mt-5' : ''}>
          <Rows>
            {counts.length > 0 && <Row k="Instruments" f={inst}><Chips items={counts.map(([k, n]) => (k === 'note' ? String(n) : `${INSTRUMENT_LABEL[k] || k} ${typeof n === 'number' ? n.toLocaleString('en-GB') : n}`))} /></Row>}
            {classes && <Row k="Instruments" f={classes}><Chips items={(classes.value as unknown[]).map(String)} /></Row>}
            {plat && <Row k="Platforms" f={plat}>{Array.isArray(plat.value) ? <Chips items={(plat.value as unknown[]).map(String)} /> : show(plat.value)}</Row>}
          </Rows>
        </div>
      )}
    </Card>
  );
}

function Payments({ e, name }: { e: ResearchEnrichment; name: string }) {
  const p = e.payments ?? {};
  const dep = e.account?.depositMethods, wd = e.account?.withdrawalMethods;
  const list = (f?: Fact) => (f && Array.isArray(f.value) ? <Chips items={(f.value as unknown[]).map((x) => (x && typeof x === 'object' ? show(x) : String(x)))} /> : undefined);
  if (!p.psps && !p.minWithdrawal && !p.minDeposit && !p.processingTimes && !p.fees && !p.currencies && !dep && !wd) return null;
  return (
    <Card id="payments" title="Payments and payment processors" intro={`How money goes in and out of a ${name} account: the methods and processors named, fees and processing times.`}>
      <Rows>
        {p.psps && <Row k="Methods and processors" f={p.psps}>{list(p.psps)}</Row>}
        {dep && <Row k="Deposit methods" f={dep}>{list(dep)}</Row>}
        {wd && <Row k="Withdrawal methods" f={wd}>{list(wd)}</Row>}
        <Row k="Minimum deposit" f={p.minDeposit} />
        <Row k="Minimum withdrawal" f={p.minWithdrawal} />
        <Row k="Processing times" f={p.processingTimes} />
        <Row k="Fees" f={p.fees} />
        <Row k="Account currencies" f={p.currencies} />
      </Rows>
    </Card>
  );
}

const TE_LABEL: Record<string, string> = {
  executionModel: 'Execution model', liquidityProviders: 'Liquidity providers', serverLocations: 'Server locations', minLot: 'Minimum trade size',
  marginCallStopOut: 'Margin call and stop-out', copyTrading: 'Copy trading', vps: 'VPS',
};
const TE_BOOL: Record<string, string> = { hedging: 'Hedging', scalping: 'Scalping', expertAdvisors: 'Expert advisors (EAs)', islamicAccount: 'Islamic (swap-free) account' };
function TradingEnvironment({ e }: { e: ResearchEnrichment }) {
  const t = e.tradingEnvironment;
  if (!t) return null;
  const ml = t.maxLeverage;
  const facts = Object.keys(TE_LABEL).filter((k) => t[k]);
  const bools = Object.keys(TE_BOOL).filter((k) => t[k]);
  if (!ml && !facts.length && !bools.length) return null;
  return (
    <Card id="trading-environment" title="Trading environment" intro="Execution, leverage and what the trading rules allow, from the broker's own documents.">
      <Rows>
        {facts.map((k) => <Row key={k} k={TE_LABEL[k]} f={t[k]} />)}
        {bools.map((k) => <Row key={k} k={TE_BOOL[k]} f={t[k]}>{k === 'islamicAccount' ? <span className={`rounded px-1.5 py-0.5 text-[13px] ${t[k].value === true ? 'bg-atl-mint/10 text-atl-mint' : 'bg-white/[0.04] text-atl-steel'}`}>{t[k].value === true ? 'Offered' : 'Not offered'}</span> : yesNo(t[k].value)}</Row>)}
      </Rows>
      {ml && ml.value.length > 0 && (
        <div className="mt-5">
          <h3 className="text-[15px] font-semibold text-atl-ice">Maximum leverage by entity</h3>
          <div className="-mx-1 mt-2 overflow-x-auto px-1">
            <table className="w-full min-w-[420px] text-left text-[14px]">
              <thead><tr className="border-b border-atl-line text-[13px] text-atl-steel"><th className="py-2 pr-3 font-medium">Entity</th><th className="py-2 pr-3 font-medium">Retail</th><th className="py-2 font-medium">Professional</th></tr></thead>
              <tbody>
                {ml.value.map((r, i) => (
                  <tr key={i} className="border-b border-atl-line last:border-0">
                    <td className="py-2 pr-3 text-atl-ice">{r.entity || 'All clients'}</td>
                    <td className="tnum py-2 pr-3 text-atl-ice">{r.retail || <span className="text-atl-steel">Not stated</span>}</td>
                    <td className="tnum py-2 text-atl-ice">{r.professional || <span className="text-atl-steel">Not stated</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-[13px] text-atl-steel">Leverage table<Src url={ml.source} at={ml.checkedAt} /></p>
        </div>
      )}
    </Card>
  );
}

function IbProgramme({ e, name }: { e: ResearchEnrichment; name: string }) {
  const ib = e.ibProgramme;
  if (!ib || (!ib.types && !ib.rates && !ib.conditions && !ib.payout)) return null;
  return (
    <Card id="ib-programme" title="IB and affiliate programme" intro={`What ${name} offers introducing brokers and affiliates, as stated on its partner pages.`}>
      <Rows>
        {ib.types && <Row k="Programme types" f={ib.types}><Chips items={ib.types.value} /></Row>}
        <Row k="Rates" f={ib.rates} />
        <Row k="Conditions" f={ib.conditions} />
        <Row k="Payout" f={ib.payout} />
      </Rows>
      {ib.url && <p className="mt-4 text-[13px]"><a href={ib.url} target="_blank" rel="noopener noreferrer nofollow" className="ph-focus-ring inline-flex items-center gap-1 text-atl-arc underline-offset-2 hover:underline">Programme page <ExternalLink className="h-3 w-3" aria-hidden /></a></p>}
    </Card>
  );
}

const PROMO_LABEL: Record<string, string> = { bonus: 'Bonus', cashback: 'Cashback', rebate: 'Rebate', contest: 'Contest', referral: 'Referral', other: 'Offer' };
function Promotions({ e, name }: { e: ResearchEnrichment; name: string }) {
  const list = e.promotions ?? [];
  if (!list.length) return null;
  return (
    <Card id="broker-promotions" title={`${name} promotions`} intro="Offers the broker publishes, with the terms in our words. Bonuses are often not available to clients of EU, UK or Australian entities; check the terms before you rely on one.">
      <ul className="grid gap-3 md:grid-cols-2">
        {list.map((p, i) => (
          <li key={i} className="rounded-2xl border border-atl-line bg-white/[0.02] p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-atl-arc/10 px-2 py-0.5 text-[13px] font-semibold text-atl-arc">{PROMO_LABEL[p.type] || 'Offer'}</span>
              {p.validUntil && <span className="text-[13px] text-atl-steel">{/^\d{4}-\d{2}/.test(p.validUntil) ? `Until ${fmt(p.validUntil)}` : p.validUntil}</span>}
            </div>
            <h3 className="mt-2 text-[15.5px] font-semibold leading-snug text-atl-ice ![font-family:var(--font-atlas)]">{p.title}</h3>
            {p.terms && <p className="mt-1.5 text-[14px] leading-relaxed text-atl-ice/90">{p.terms}</p>}
            <dl className="mt-2 space-y-1 text-[13px]">
              {p.eligible && <div><dt className="inline text-atl-steel">Who can join: </dt><dd className="inline text-atl-ice">{p.eligible}</dd></div>}
              {p.excluded && <div><dt className="inline text-atl-steel">Not for: </dt><dd className="inline text-atl-amber">{p.excluded}</dd></div>}
            </dl>
            <p className="mt-2 text-[13px] text-atl-steel">Checked<Src url={p.source} at={p.checkedAt} label="Terms" /></p>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function Background({ e, name }: { e: ResearchEnrichment; name: string }) {
  const b = e.background;
  const hist = b?.history ?? [];
  if (!b || (!b.founded && !b.headquarters && !b.parentCompany && !hist.length)) return null;
  return (
    <Card id="company-background" title="Company background" intro={`Where ${name} comes from, from company filings, regulators and the firm's own pages.`}>
      {(b.founded || b.headquarters || b.parentCompany) && (
        <Rows>
          <Row k="Founded" f={b.founded} />
          <Row k="Headquarters" f={b.headquarters} />
          <Row k="Parent company" f={b.parentCompany} />
        </Rows>
      )}
      {hist.length > 0 && (
        <ol className={`relative space-y-4 border-l border-atl-line pl-5 ${b.founded || b.headquarters || b.parentCompany ? 'mt-5' : ''}`}>
          {hist.map((h, i) => (
            <li key={i} className="relative">
              <span className="absolute -left-[25px] top-1.5 h-2.5 w-2.5 rounded-full border border-atl-arc bg-atl-void" aria-hidden />
              <p className="tnum text-[13px] font-semibold text-atl-arc">{fmt(h.date)}</p>
              <p className="text-[14px] leading-relaxed text-atl-ice">{h.event}<Src url={h.source} at={h.checkedAt} /></p>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}

const NEWS_LABEL: Record<string, { label: string; tone: 'red' | 'amber' | 'plain' }> = {
  'regulatory-action': { label: 'Regulatory action', tone: 'red' }, warning: { label: 'Warning', tone: 'red' }, closure: { label: 'Closure', tone: 'red' },
  insolvency: { label: 'Insolvency', tone: 'red' }, legal: { label: 'Legal', tone: 'amber' }, 'security-incident': { label: 'Security incident', tone: 'amber' },
  complaints: { label: 'Complaints', tone: 'amber' }, acquisition: { label: 'Acquisition', tone: 'plain' }, rebrand: { label: 'Rebrand', tone: 'plain' }, product: { label: 'Product', tone: 'plain' },
};
const TONE = { red: 'bg-atl-red/10 text-atl-red', amber: 'bg-atl-amber/10 text-atl-amber', plain: 'bg-white/[0.05] text-atl-steel' };
function News({ items, name }: { items: NewsItem[]; name: string }) {
  if (!items.length) return null;
  return (
    <Card id="latest-news" title={`Latest ${name} news`} intro="Headlines and summaries are ours; each links to the regulator or publisher that reported it.">
      <ul className="divide-y divide-atl-line/60">
        {items.map((n, i) => {
          const t = NEWS_LABEL[n.type] ?? { label: 'News', tone: 'plain' as const };
          return (
            <li key={i} className="py-3 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-center gap-2 text-[13px]">
                <span className="tnum text-atl-steel">{fmt(n.date)}</span>
                <span className={`rounded px-1.5 py-0.5 font-semibold ${TONE[t.tone]}`}>{t.label}</span>
              </div>
              <h3 className="mt-1 text-[15.5px] font-semibold leading-snug text-atl-ice ![font-family:var(--font-atlas)]">
                <a href={n.url} target="_blank" rel="noopener noreferrer nofollow" className="ph-focus-ring hover:underline">{n.headline}</a>
              </h3>
              {n.summary && <p className="mt-0.5 text-[14px] leading-relaxed text-atl-ice/85">{n.summary}</p>}
              <p className="mt-1 text-[13px] text-atl-steel">{n.publisher}<Src url={n.url} at={n.checkedAt} label="Read" /></p>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/** '16 Oct 2026' to '2026-10-16' (quotes saved before isoDate was recorded). */
function isoOf(d?: string): string {
  const m = /^(\d{1,2}) ([A-Z][a-z]{2}) (\d{4})$/.exec(d || '');
  const i = m ? MONTHS.indexOf(m[2]) : -1;
  return m && i >= 0 ? `${m[3]}-${String(i + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}` : '';
}
function ReviewSources({ r, name }: { r?: ReviewData | null; name: string }) {
  if (!r) return null;
  const latest = (re: RegExp) => (r.quotes ?? []).filter((q) => re.test(`${q.source ?? q.platform ?? ''}`)).map((q) => q.isoDate ?? isoOf(q.date)).filter(Boolean).sort().pop();
  const rows: { source: string; score: string; count?: number; latest?: string; checkedAt?: string; url?: string }[] = [];
  const tp = r.trustpilot;
  if (tp && tp.url) rows.push({ source: 'Trustpilot', score: tp.ratingHidden || tp.rating == null ? 'Score withheld by Trustpilot' : `${tp.rating.toFixed(1)} / 5`, count: tp.reviews, latest: latest(/trustpilot/i), checkedAt: tp.checkedAt, url: tp.url });
  const fpa = r.fpa;
  if (fpa && fpa.url && fpa.checkedAt) rows.push({ source: 'Forex Peace Army', score: fpa.rating != null ? `${fpa.rating} / 5` : 'No score', count: fpa.reviews, latest: latest(/peace|fpa/i), checkedAt: fpa.checkedAt, url: fpa.url });
  // With a single source, the trader-reviews panel below already shows the same score and count.
  if (rows.length < 2) return null;
  return (
    <Card id="review-sources" title="Reviews by source" intro={`Trader scores for ${name} as each site showed them on the date checked. Forex Peace Army blocks automated reading, so it is shown only where it was read.`}>
      <div className="-mx-1 overflow-x-auto px-1">
        <table className="w-full min-w-[520px] text-left text-[14px]">
          <thead><tr className="border-b border-atl-line text-[13px] text-atl-steel"><th className="py-2 pr-3 font-medium">Source</th><th className="py-2 pr-3 font-medium">Score</th><th className="py-2 pr-3 font-medium">Reviews</th><th className="py-2 pr-3 font-medium">Newest quoted review</th><th className="py-2 font-medium">Checked</th></tr></thead>
          <tbody>
            {rows.map((x) => (
              <tr key={x.source} className="border-b border-atl-line last:border-0">
                <td className="py-2.5 pr-3 font-semibold text-atl-ice">{x.source}</td>
                <td className="tnum py-2.5 pr-3 text-atl-ice">{x.score}</td>
                <td className="tnum py-2.5 pr-3 text-atl-ice">{x.count != null ? x.count.toLocaleString('en-GB') : <span className="text-atl-steel">Not shown</span>}</td>
                <td className="tnum py-2.5 pr-3 text-atl-ice">{x.latest ? fmt(x.latest) : <span className="text-atl-steel">None quoted</span>}</td>
                <td className="py-2.5 text-atl-ice">{x.url && <Src url={x.url} at={x.checkedAt} label="Profile" />}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export type WarningItem = { date?: string; issuer?: string; summary?: string; source?: string; kind?: string; domain?: string; fromWarningList?: boolean };
export type Caution = { text: string; source: string; checkedAt: string };
/** Regulator warnings that name the firm's own website (warning lists), cautions from our research, and notices that are routine
 * for a firm with a register-confirmed top-tier licence (shown as information). Each item links to its source. */
function Warnings({ warnings, notices, cautions, name }: { warnings?: WarningItem[] | null; notices?: WarningItem[] | null; cautions?: Caution[] | null; name: string }) {
  const w = (warnings ?? []).filter((x) => x.fromWarningList && x.source && x.summary);
  const n = (notices ?? []).filter((x) => x.source && x.summary);
  const c = (cautions ?? []).filter((x) => x.source && x.text);
  if (!w.length && !n.length && !c.length) return null;
  return (
    <Card id="regulator-warnings" title={w.length ? `Regulator warnings about ${name}` : n.length ? `Cautions and regulator notices for ${name}` : `Cautions about ${name}`} intro="Each item links to the regulator's list or the page we read. We report what the source says; we do not judge the firm in our own words.">
      {w.length > 0 && (
        <ul className="space-y-2">
          {w.map((x, i) => (
            <li key={i} className="rounded-xl border border-atl-red/40 bg-atl-red/10 px-3 py-2 text-[14px] text-atl-ice">
              {x.date && <span className="tnum mr-2 font-semibold text-atl-red">{fmt(x.date)}</span>}
              {x.summary}
              <Src url={x.source!} label="Warning" />
            </li>
          ))}
        </ul>
      )}
      {c.length > 0 && (
        <ul className={`space-y-2 ${w.length ? 'mt-4' : ''}`}>
          {c.map((x, i) => (
            <li key={i} className="rounded-xl border border-atl-amber/40 bg-atl-amber/10 px-3 py-2 text-[14px] text-atl-ice">
              {x.text}
              <Src url={x.source} at={x.checkedAt} />
            </li>
          ))}
        </ul>
      )}
      {n.length > 0 && (
        <div className={w.length || c.length ? 'mt-5' : ''}>
          <h3 className="text-[15px] font-semibold text-atl-ice">Notices from other regulators</h3>
          <p className="mt-0.5 text-[13px] text-atl-steel">{name} holds a top-tier licence confirmed on the regulator&apos;s register. These regulators list its website as not authorised in their own country, which is common for brokers that serve clients worldwide.</p>
          <ul className="mt-2 space-y-1.5 text-[14px] text-atl-ice">
            {n.map((x, i) => (
              <li key={i}>{x.date && <span className="tnum mr-2 text-atl-steel">{fmt(x.date)}</span>}{x.summary}<Src url={x.source!} label="Notice" /></li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}

/** The research sections in page order. Renders nothing when the broker has none of this data. */
export default function ResearchSections({ enrichment, news, reviews, brokerName, part, warnings, notices, cautions }: {
  enrichment?: ResearchEnrichment | null; news?: NewsItem[] | null; reviews?: ReviewData | null; brokerName: string;
  warnings?: WarningItem[] | null; notices?: WarningItem[] | null; cautions?: Caution[] | null;
  /** "profile": account to background; "news": latest news and reviews by source. */
  part: 'profile' | 'news' | 'warnings';
}) {
  const e = enrichment ?? {};
  if (part === 'warnings') return <Warnings warnings={warnings} notices={notices} cautions={cautions} name={brokerName} />;
  if (part === 'news') {
    return (
      <>
        <News items={news ?? []} name={brokerName} />
        <ReviewSources r={reviews} name={brokerName} />
      </>
    );
  }
  return (
    <>
      <AccountTypes e={e} name={brokerName} />
      <Payments e={e} name={brokerName} />
      <TradingEnvironment e={e} />
      <IbProgramme e={e} name={brokerName} />
      <Promotions e={e} name={brokerName} />
      <Background e={e} name={brokerName} />
    </>
  );
}
