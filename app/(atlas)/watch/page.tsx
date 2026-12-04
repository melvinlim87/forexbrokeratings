// Broker Watch — closures, rebrands, revoked licences and regulator warnings.
//
// Built entirely from the verified data (lib/brokers-data.json + generated
// prop-firms.json), so it updates whenever the verification pipeline re-runs.

import { buildMetadata } from '@/lib/seo';
import Link from 'next/link';
import type { Metadata } from 'next';
import { AlertTriangle, ArrowUpRight, Ban, Building2, HelpCircle, FileWarning, ShieldAlert, Sparkles } from 'lucide-react';
import brokersData from '@/lib/brokers-data.json';
import riskReport from '@/lib/risk-report.json';
import siteStats from '@/lib/site-stats.json';
import propFirmsJson from '@/app/preview-hero/_data/generated/prop-firms.json';
import { brokerPath, firmPath } from '@/lib/routes';
import { BrokerLogo } from '@/app/preview-hero/_components/BrokerLogo';

export const metadata: Metadata = buildMetadata({
  path: '/watch/',
  title: 'Broker Watch: Closed Brokers and Regulator Warnings',
  description: 'Which forex brokers and prop firms have closed, been sold, lost a licence or drawn a regulator warning, from public registers.',
});

type Warning = { date?: string; issuer?: string; summary?: string; source?: string };
type Entity = { name?: string; regulator?: string; licenseNumber?: string; status?: string; source?: string };
type B = {
  name: string; slug: string; operationalStatus?: string; statusNote?: string; notOnboarding?: boolean;
  regulatoryWarnings?: Warning[]; entityRegulations?: Entity[];
};
type P = { name: string; slug: string; operationalStatus?: string; lastVerified?: string; warnings?: Warning[] };

const brokers = brokersData as unknown as B[];
const props = (Object.values(propFirmsJson as Record<string, unknown>)[0] as P[]) ?? [];
const riskBrokers = ((riskReport as unknown as { brokers: Array<{ slug: string; name: string; severity: string; one: string }> }).brokers ?? []);
const highRiskRiskMap = new Map(
  riskBrokers.filter((r) => r.severity === 'avoid' || r.severity === 'high-risk').map((r) => [r.slug, r]),
);

const closed = brokers.filter((b) => b.operationalStatus === 'ceased' || b.operationalStatus === 'not-found');
const flaggedMap = new Map<string, { slug: string; name: string; statusNote?: string; label: string }>();
for (const b of brokers.filter((x) => x.operationalStatus === 'flagged_scam')) {
  flaggedMap.set(b.slug, { slug: b.slug, name: b.name, statusNote: b.statusNote, label: 'Regulator warning' });
}
for (const [slug, r] of Array.from(highRiskRiskMap.entries())) {
  if (!flaggedMap.has(slug)) {
    flaggedMap.set(slug, { slug, name: r.name, statusNote: r.one, label: r.severity === 'avoid' ? 'Avoid' : 'High risk' });
  }
}
const flagged = Array.from(flaggedMap.values());
const changing = brokers.filter((b) => b.operationalStatus === 'acquired' || b.operationalStatus === 'rebranded' || b.notOnboarding);
const unconfirmed = brokers.filter((b) => b.operationalStatus === 'unknown');
const closedProps = props.filter((p) => p.operationalStatus === 'defunct' || p.operationalStatus === 'suspended');
const lostLicences = brokers.flatMap((b) =>
  (b.entityRegulations ?? [])
    .filter((e) => ['revoked', 'lapsed', 'suspended'].includes(String(e.status)))
    .map((e) => ({ broker: b, entity: e })),
);
const regulatorWarnings = brokers
  .flatMap((b) => (b.regulatoryWarnings ?? []).map((w) => ({ broker: b, w })))
  .filter(({ w }) => w.issuer && !/trustpilot|reddit|wikifx|own disclosure|review/i.test(w.issuer) && /\d{4}/.test(w.date ?? ''))
  .sort((a, b) => String(b.w.date).localeCompare(String(a.w.date)))
  .slice(0, 40);

function Section({ id, icon: Icon, tone, title, blurb, count, children }: {
  id: string; icon: typeof Ban; tone: string; title: string; blurb: string; count: number; children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: `${tone}1a`, border: `1px solid ${tone}55`, color: tone }}>
            <Icon className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-xl font-bold md:text-2xl" style={{ color: 'var(--ph-text-1)' }}>{title}</h2>
            <p className="text-[14px]" style={{ color: 'var(--ph-text-3)' }}>{blurb}</p>
          </div>
        </div>
        <span className="rounded-full px-3 py-1 text-[13px] font-semibold ph-glass" style={{ color: tone }}>{count}</span>
      </div>
      {children}
    </section>
  );
}

/** The firm's name, linked to its review when it has one. */
function NameLink({ slug, name }: { slug: string; name: string }) {
  const href = brokerPath(slug);
  if (!href) return <span className="font-semibold" style={{ color: 'var(--ph-text-1)' }}>{name}</span>;
  return <Link href={href} className="font-semibold hover:underline" style={{ color: 'var(--ph-text-1)' }}>{name}</Link>;
}

function FirmCard({ slug, name, href, tone, label, note }: { slug?: string; name: string; href?: string; tone: string; label: string; note?: string }) {
  const body = (
    <div className="group h-full rounded-2xl p-4 ph-glass transition-all hover:border-white/25 hover:-translate-y-0.5" style={{ borderLeft: `3px solid ${tone}` }}>
      <div className="mb-2 flex items-center justify-between gap-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          {slug && <BrokerLogo logo={`/logos/${slug}.png`} name={name} logoColor={tone} size={32} lazy />}
          <span className="truncate font-semibold" style={{ color: 'var(--ph-text-1)' }}>{name}</span>
        </div>
        <span className="shrink-0 rounded-full px-2.5 py-0.5 text-[13px] font-semibold uppercase tracking-wider" style={{ background: `${tone}1f`, color: tone }}>{label}</span>
      </div>
      {note && <p className="text-[13.5px] leading-relaxed" style={{ color: 'var(--ph-text-2)' }}>{note.length > 240 ? `${note.slice(0, 237)}…` : note}</p>}
      {href && (
        <span className="mt-2 inline-flex items-center gap-1 text-[13px] font-medium transition-transform group-hover:translate-x-0.5" style={{ color: 'var(--ph-cyan)' }}>
          Read review &amp; evidence <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      )}
    </div>
  );
  return href ? <Link href={href} className="block h-full">{body}</Link> : body;
}

export default function BrokerWatchPage() {
  const RED = '#F87171', AMBER = '#FFB347', VIOLET = '#8EA4FF', CYAN = '#64C8FF';
  return (
    <div className="relative isolate min-h-screen overflow-hidden">
      <div className="ph-mesh-bg" />
      <div className="relative z-10 mx-auto max-w-[1150px] px-5 pb-24 pt-8 md:px-8">

        <header className="mb-12 max-w-3xl">
          <p className="mb-2 text-[14px]" style={{ color: 'var(--ph-text-2)' }}>
            Broker Watch, checked {new Date(`${siteStats.checkedAt}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}
          </p>
          <h1 className="text-[clamp(2rem,5vw,3.4rem)] font-bold leading-[1.05] tracking-[-0.025em]">
            <span className="ph-gradient-text">Who closed, who changed hands,</span>{' '}
            <span className="ph-gradient-text-brand">and who regulators are warning about.</span>
          </h1>
          <p className="mt-4 text-[16px] leading-relaxed" style={{ color: 'var(--ph-text-2)' }}>
            Every firm on this page was re-checked against regulator registers and the firm&apos;s own legal disclosures.
            Closed and flagged firms are removed from our rankings and cashback tools. Their review pages stay up so you can
            see exactly what happened.
          </p>
          <nav className="mt-6 flex flex-wrap gap-2 text-[13px]" aria-label="Jump to section">
            {[
              ['#warnings', `Regulator warnings (${flagged.length})`],
              ['#closed', `Closed (${closed.length + closedProps.length})`],
              ['#changing', `Sold or rebranded (${changing.length})`],
              ['#licences', `Lost licences (${lostLicences.length})`],
              ['#log', 'Warning log'],
            ].map(([href, label]) => (
              <a key={href} href={href} className="ph-focus-ring rounded-full px-3 py-1.5 ph-glass hover:text-white" style={{ color: 'var(--ph-text-2)' }}>{label}</a>
            ))}
          </nav>
        </header>

        <div className="flex flex-col gap-14">
          <Section id="warnings" icon={ShieldAlert} tone={RED} title="Regulator warnings & high-risk alerts" blurb="Firms flagged on a regulator warning list, unlicensed offshore warnings, or high-risk audit verdicts. Do not deposit." count={flagged.length}>
            <div className="grid gap-3 md:grid-cols-2">
              {flagged.map((b) => <FirmCard key={b.slug} slug={b.slug} name={b.name} href={brokerPath(b.slug) ?? `/safety/#risk-${b.slug}`} tone={RED} label={b.label} note={b.statusNote} />)}
            </div>
          </Section>

          <Section id="closed" icon={Ban} tone={RED} title="Closed or wound down" blurb="No longer accepting or serving clients. Beware of sites still using these names." count={closed.length + closedProps.length}>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {closed.map((b) => <FirmCard key={b.slug} slug={b.slug} name={b.name} href={brokerPath(b.slug) ?? undefined} tone={RED} label="Closed" note={b.statusNote} />)}
              {closedProps.map((p) => (
                <FirmCard key={p.slug} slug={p.slug} name={`${p.name} (prop firm)`} href={firmPath(p.slug) ?? undefined} tone={RED} label={p.operationalStatus === 'suspended' ? 'Offline' : 'Closed'}
                  note={p.operationalStatus === 'suspended' ? 'Website offline and payouts unconfirmed: treat as closed until proven otherwise.' : 'This prop firm has stopped selling challenges.'} />
              ))}
            </div>
          </Section>

          <Section id="changing" icon={Building2} tone={AMBER} title="Sold, merging, rebranded or closed to new clients" blurb="Still operating, but the company you would contract with is changing." count={changing.length}>
            <div className="grid gap-3 md:grid-cols-2">
              {changing.map((b) => (
                <FirmCard key={b.slug} slug={b.slug} name={b.name} href={brokerPath(b.slug) ?? undefined} tone={AMBER}
                  label={b.notOnboarding ? 'No new clients' : b.operationalStatus === 'acquired' ? 'Acquired' : 'Rebranded'} note={b.statusNote} />
              ))}
            </div>
          </Section>

          {unconfirmed.length > 0 && (
            <Section id="unconfirmed" icon={HelpCircle} tone={VIOLET} title="Status could not be confirmed" blurb="Website down or redirecting elsewhere and no recent official activity. Excluded from rankings." count={unconfirmed.length}>
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {unconfirmed.map((b) => <FirmCard key={b.slug} name={b.name} href={brokerPath(b.slug) ?? undefined} tone={VIOLET} label="Unconfirmed" note={b.statusNote} />)}
              </div>
            </Section>
          )}

          <Section id="licences" icon={FileWarning} tone={AMBER} title="Licences revoked, withdrawn or lapsed" blurb="The firm may still operate through other entities, so check which one you would sign up with." count={lostLicences.length}>
            <div className="overflow-x-auto rounded-2xl ph-glass">
              <table className="w-full min-w-[560px] text-left text-[14px]">
                <thead>
                  <tr style={{ color: 'var(--ph-text-3)' }} className="text-[13px] uppercase tracking-wider">
                    <th className="px-4 py-3">Firm</th><th className="px-4 py-3">Licence</th><th className="px-4 py-3">Entity</th><th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {lostLicences.map(({ broker, entity }, i) => (
                    <tr key={i} className="border-t" style={{ borderColor: 'var(--ph-border-subtle)', color: 'var(--ph-text-2)' }}>
                      <td className="px-4 py-3"><NameLink slug={broker.slug} name={broker.name} /></td>
                      <td className="px-4 py-3 ph-money">{entity.licenseNumber}</td>
                      <td className="px-4 py-3">{entity.name}</td>
                      <td className="px-4 py-3">
                        <span className="rounded-full px-2 py-0.5 text-[13px] font-semibold capitalize" style={{ background: 'rgba(248,113,113,0.12)', color: RED }}>{entity.status}</span>
                        {entity.source && <a href={entity.source} target="_blank" rel="noopener noreferrer nofollow" className="ml-2 text-[13px] underline" style={{ color: 'var(--ph-text-3)' }}>source</a>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section id="log" icon={AlertTriangle} tone={CYAN} title="Regulator warning log" blurb="Most recent dated warnings we recorded, including clone-firm alerts that impersonate genuine brokers." count={regulatorWarnings.length}>
            <ol className="flex flex-col gap-2">
              {regulatorWarnings.map(({ broker, w }, i) => (
                <li key={i} className="flex flex-col gap-1 rounded-xl px-4 py-3 ph-glass md:flex-row md:items-baseline md:gap-4">
                  <span className="ph-money shrink-0 text-[13px]" style={{ color: 'var(--ph-text-3)' }}>{w.date}</span>
                  <span className="shrink-0 text-[13px] font-semibold" style={{ color: CYAN }}>{w.issuer}</span>
                  <span className="text-[14px]" style={{ color: 'var(--ph-text-2)' }}>
                    <NameLink slug={broker.slug} name={broker.name} />
                    {': '}{w.summary}
                    {w.source && <> <a href={w.source} target="_blank" rel="noopener noreferrer nofollow" className="text-[13px] underline" style={{ color: 'var(--ph-text-3)' }}>source</a></>}
                  </span>
                </li>
              ))}
            </ol>
          </Section>
        </div>

        <footer className="mt-20 border-t pt-6 text-[13px] leading-relaxed" style={{ borderColor: 'var(--ph-border-subtle)', color: 'var(--ph-text-3)' }}>
          <div className="mb-2 flex items-center gap-2 font-semibold" style={{ color: 'var(--ph-text-2)' }}>
            <Sparkles className="h-4 w-4" style={{ color: 'var(--ph-violet)' }} /> How we compile Broker Watch
          </div>
          Statuses come from regulator registers and warning lists, the firm&apos;s own legal pages, and corroborated industry news.
          Where a register blocked automated access we say so on the firm&apos;s review page. Spotted something out of date?
          Tell us and we&apos;ll re-check it. Nothing here is financial advice.
        </footer>
      </div>
    </div>
  );
}
