import { ExternalLink } from 'lucide-react';

type Fact = { value: unknown; source: string; checkedAt: string; quote?: string; document?: string };
export type Enrichment = {
  group?: { entity: string; lei: string; direct?: { lei?: string; name?: string; country?: string; source?: string; exception?: string }; ultimate?: { lei?: string; name?: string; country?: string; source?: string; exception?: string }; checkedAt: string; source: string }[];
  clientProtection?: { entity: string; regulator?: string | null; scheme?: { name: string; limit: string; source: string; checkedAt: string }; negativeBalanceProtection?: Fact; segregation?: Fact }[];
  regulatoryHistory?: { date: string; regulator: string; type: string; summary: string; amount?: string; source: string; checkedAt: string }[];
  costs?: Record<string, Fact>;
  account?: Record<string, Fact>;
  apps?: Record<string, { url: string; rating: number; ratingCount: number | null; checkedAt: string }>;
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function fmt(iso?: string | null): string {
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(iso || '');
  if (!m || +m[2] < 1 || +m[2] > 12) return iso || '';
  return `${m[3] ? `${+m[3]} ` : ''}${MONTHS[+m[2] - 1]} ${m[1]}`;
}
const COST_LABELS: Record<string, string> = { eurusdCfd: 'EUR/USD CFD cost', inactivityFee: 'Inactivity fee', depositFee: 'Deposit fee', withdrawalFee: 'Withdrawal fee', currencyConversionFee: 'Currency conversion fee' };
const ACCOUNT_LABELS: Record<string, string> = { accountTypes: 'Account types', instrumentCounts: 'Instruments', platforms: 'Platforms', baseCurrencies: 'Base currencies', depositMethods: 'Deposit methods', withdrawalMethods: 'Withdrawal methods', support: 'Support', restrictedCountries: 'Restricted countries' };

function show(v: unknown): string {
  if (v == null) return '';
  if (typeof v === 'string' || typeof v === 'number') return String(v);
  if (typeof v === 'boolean') return v ? 'Yes' : 'No';
  if (Array.isArray(v)) return v.map((x) => (x && typeof x === 'object' ? Object.values(x as object).filter(Boolean).join(', ') : String(x))).join('; ');
  return Object.entries(v as Record<string, unknown>).map(([k, x]) => `${k}: ${show(x)}`).join('; ');
}
const Src = ({ url, at }: { url: string; at: string }) => (
  <span className="ml-2 whitespace-nowrap text-[12px]" style={{ color: 'var(--ph-text-3)' }}>
    {fmt(at)}
    <a href={url} target="_blank" rel="noopener noreferrer nofollow" className="ml-1.5 inline-flex items-center gap-0.5 underline underline-offset-2">
      Source <ExternalLink className="h-3 w-3" aria-hidden />
    </a>
  </span>
);
const Card = ({ id, title, intro, children }: { id: string; title: string; intro: string; children: React.ReactNode }) => (
  <section id={id} className="mb-6 rounded-3xl ph-glass-strong p-5 md:p-6">
    <h2 className="text-lg font-bold md:text-xl" style={{ color: 'var(--ph-text-1)' }}>{title}</h2>
    <p className="mt-0.5 text-[13px]" style={{ color: 'var(--ph-text-3)' }}>{intro}</p>
    <div className="mt-4">{children}</div>
  </section>
);
const Row = ({ k, children }: { k: string; children: React.ReactNode }) => (
  <div className="contents">
    <dt style={{ color: 'var(--ph-text-3)' }}>{k}</dt>
    <dd style={{ color: 'var(--ph-text-1)' }}>{children}</dd>
  </div>
);
const GOOD = 'rgba(16,185,129,0.14)', WARN = 'rgba(245,158,11,0.14)', BAD = 'rgba(239,68,68,0.14)';

/** Verified extra facts for the flagship review page. Only fields that have a source and a check date are shown. */
export default function EnrichmentSections({ data, brokerName }: { data?: Enrichment; brokerName: string }) {
  if (!data) return null;
  const costs = Object.entries(data.costs || {});
  // Instruments, platforms and payment methods are shown in the research sections (components/atlas/review/ResearchSections.tsx);
  // account types too when the detailed table exists.
  const shownElsewhere = new Set<string>(['instrumentCounts', 'instrumentClasses', 'platforms', 'depositMethods', 'withdrawalMethods', ...((data as { accountTypesDetail?: unknown }).accountTypesDetail ? ['accountTypes'] : [])]);
  const account = Object.entries(data.account || {}).filter(([k]) => !shownElsewhere.has(k));
  const apps = Object.entries(data.apps || {});
  const prot = (data.clientProtection || []).filter((p) => p.scheme || p.negativeBalanceProtection || p.segregation);
  const group = (data.group || []).filter((g) => g.direct?.lei || g.ultimate?.lei);
  return (
    <>
      {prot.length > 0 && (
        <Card id="client-protection" title="Client protection" intro={`What protects ${brokerName} clients, per licensed entity. Schemes come from the scheme's own site; the other rows from the entity's legal documents.`}>
          <div className="grid gap-3 md:grid-cols-2">
            {prot.map((p, i) => (
              <article key={i} className="rounded-2xl p-4 ph-glass">
                <p className="text-[12px]" style={{ color: 'var(--ph-text-3)' }}>{p.regulator || 'Licensed entity'}</p>
                <h3 className="mt-0.5 text-[15px] font-semibold" style={{ color: 'var(--ph-text-1)' }}>{p.entity}</h3>
                <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-[13px]">
                  {p.scheme && <Row k="Compensation"><span className="rounded px-1.5 py-0.5" style={{ background: GOOD }}>{p.scheme.limit}</span> {p.scheme.name}<Src url={p.scheme.source} at={p.scheme.checkedAt} /></Row>}
                  {p.negativeBalanceProtection && <Row k="Negative balance"><span className="rounded px-1.5 py-0.5" style={{ background: p.negativeBalanceProtection.value === true ? GOOD : WARN }}>{show(p.negativeBalanceProtection.value)}</span>{p.negativeBalanceProtection.quote ? ` “${p.negativeBalanceProtection.quote}”` : ''}<Src url={p.negativeBalanceProtection.source} at={p.negativeBalanceProtection.checkedAt} /></Row>}
                  {p.segregation && <Row k="Client money segregated"><span className="rounded px-1.5 py-0.5" style={{ background: p.segregation.value === true ? GOOD : WARN }}>{show(p.segregation.value)}</span>{p.segregation.quote ? ` “${p.segregation.quote}”` : ''}<Src url={p.segregation.source} at={p.segregation.checkedAt} /></Row>}
                </dl>
              </article>
            ))}
          </div>
        </Card>
      )}

      {(data.regulatoryHistory || []).length > 0 && (
        <Card id="regulatory-history" title="Regulatory history" intro="Fines, sanctions and public notices published by regulators. Each item links to the regulator's own page.">
          <ul className="space-y-2">
            {data.regulatoryHistory!.map((h, i) => (
              <li key={i} className="rounded-xl px-3 py-2 text-[13px]" style={{ background: BAD, color: 'var(--ph-text-1)' }}>
                <strong>{fmt(h.date)}</strong>, {h.regulator}, {h.type.replace(/-/g, ' ')}{h.amount ? `, ${h.amount}` : ''}. {h.summary}
                <Src url={h.source} at={h.checkedAt} />
              </li>
            ))}
          </ul>
        </Card>
      )}

      {costs.length > 0 && (
        <Card id="official-costs" title="Costs from official disclosures" intro="Taken from the broker's own fee pages and regulatory documents, not from third-party samples.">
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[13px]">
            {costs.map(([k, f]) => <Row key={k} k={COST_LABELS[k] || k}>{show(f.value)}{f.document ? ` (${f.document})` : ''}<Src url={f.source} at={f.checkedAt} /></Row>)}
          </dl>
        </Card>
      )}

      {account.length > 0 && (
        <Card id="account-facts" title="Account facts" intro={`Read from ${brokerName}'s own site and legal pages.`}>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[13px]">
            {account.map(([k, f]) => <Row key={k} k={ACCOUNT_LABELS[k] || k}>{show(f.value)}<Src url={f.source} at={f.checkedAt} /></Row>)}
          </dl>
        </Card>
      )}

      {group.length > 0 && (
        <Card id="group-structure" title="Group structure" intro="Parent companies reported to GLEIF (Level 2 data). Only relationships GLEIF holds are shown.">
          <ul className="space-y-2 text-[13px]" style={{ color: 'var(--ph-text-1)' }}>
            {group.map((g, i) => (
              <li key={i}>
                <strong>{g.entity}</strong>
                {g.direct?.lei && <> is owned by {g.direct.name}{g.direct.country ? ` (${g.direct.country})` : ''}</>}
                {g.ultimate?.lei && g.ultimate.lei !== g.direct?.lei && <>; ultimate parent {g.ultimate.name}{g.ultimate.country ? ` (${g.ultimate.country})` : ''}</>}
                .<Src url={g.direct?.source || g.source} at={g.checkedAt} />
              </li>
            ))}
          </ul>
        </Card>
      )}

      {apps.length > 0 && (
        <Card id="app-ratings" title="App ratings" intro="Ratings as shown on the official app store pages on the date given.">
          <ul className="flex flex-wrap gap-3 text-[13px]" style={{ color: 'var(--ph-text-1)' }}>
            {apps.map(([k, a]) => (
              <li key={k} className="rounded-xl px-3 py-2 ph-glass">
                {k === 'googlePlay' ? 'Google Play' : 'App Store'}: <strong>{a.rating.toFixed(1)}</strong> / 5{a.ratingCount ? ` from ${a.ratingCount.toLocaleString('en-GB')} ratings` : ''}
                <Src url={a.url} at={a.checkedAt} />
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}
