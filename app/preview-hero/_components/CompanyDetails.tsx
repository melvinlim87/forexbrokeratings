import { ExternalLink } from 'lucide-react';

export type CompanyRecord = {
  role: 'licensed-entity' | 'parent-company';
  name: string;
  regulator?: string | null;
  country?: string | null;
  licenceNumber?: string | null;
  checkedAt?: string;
  status: 'found' | 'not-public' | 'not-found';
  registryName?: string | null;
  companyNumber?: string | null;
  registry?: string | null;
  jurisdiction?: string | null;
  incorporationDate?: string | null;
  abnActiveFrom?: string | null;
  registeredAddress?: string | null;
  entityStatus?: string | null;
  lei?: string | null;
  reason?: string;
  sources?: { name: string; url: string }[];
  flags?: { type: string; text: string }[];
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function fmt(iso?: string | null): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
  return m && +m[2] >= 1 && +m[2] <= 12 ? `${+m[3]} ${MONTHS[+m[2] - 1]} ${m[1]}` : null;
}

/** Company details block for the flagship review page (registry-checked, each record with source and date). */
export default function CompanyDetails({ records, brokerName }: { records: CompanyRecord[]; brokerName: string }) {
  if (!records?.length) return null;
  const found = records.filter((r) => r.status === 'found').length;
  return (
    <section id="company-details" className="mb-6 rounded-3xl ph-glass-strong p-5 md:p-6">
      <h2 className="text-lg font-bold md:text-xl" style={{ color: 'var(--ph-text-1)' }}>
        Company details
      </h2>
      <p className="mt-0.5 text-[13px]" style={{ color: 'var(--ph-text-3)' }}>
        {found} of {records.length} companies behind {brokerName} found in a company registry. Each record shows its source and check date. Where a registry is closed to the public we say so rather than guess.
      </p>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {records.map((r, i) => {
          const rows: [string, string | null | undefined][] =
            r.status === 'found'
              ? [
                  ['Registry name', r.registryName],
                  ['Company number', r.companyNumber],
                  ['Registry', r.registry],
                  ['Jurisdiction', r.jurisdiction],
                  ['Incorporated', fmt(r.incorporationDate)],
                  ['ABN active from', fmt(r.abnActiveFrom)],
                  ['Registered address', r.registeredAddress],
                  ['Registry status', r.entityStatus],
                  ['LEI', r.lei],
                ]
              : [];
          return (
            <article key={`${r.name}-${r.role}-${i}`} className="rounded-2xl p-4 ph-glass">
              <p className="text-[12px]" style={{ color: 'var(--ph-text-3)' }}>
                {r.role === 'parent-company' ? 'Parent company' : `Licensed entity${r.regulator ? `, ${r.regulator}` : ''}`}
              </p>
              <h3 className="mt-0.5 text-[15px] font-semibold" style={{ color: 'var(--ph-text-1)' }}>
                {r.name}
              </h3>
              {r.status === 'found' ? (
                <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[13px]">
                  {rows.filter(([, v]) => v).map(([k, v]) => (
                    <div key={k} className="contents">
                      <dt style={{ color: 'var(--ph-text-3)' }}>{k}</dt>
                      <dd style={{ color: 'var(--ph-text-1)' }}>{v}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="mt-3 text-[13px]" style={{ color: 'var(--ph-text-2)' }}>
                  {r.status === 'not-public' ? 'Registry not public. ' : 'Not found. '}
                  {(r.reason || '').replace(/^Registry not public\.\s*/, '')}
                </p>
              )}
              {r.flags?.map((f, k) => (
                <p key={k} className="mt-2 rounded-lg px-2.5 py-1.5 text-[13px]" style={{ background: 'rgba(245,158,11,0.12)', color: 'var(--ph-text-1)' }}>
                  Mismatch: {f.text}
                </p>
              ))}
              <p className="mt-3 text-[12px]" style={{ color: 'var(--ph-text-3)' }}>
                Checked {fmt(r.checkedAt) || r.checkedAt}
                {r.sources?.map((s) => (
                  <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer nofollow" className="ml-2 inline-flex items-center gap-1 underline underline-offset-2">
                    Source: {s.name} <ExternalLink className="h-3 w-3" aria-hidden />
                  </a>
                ))}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
