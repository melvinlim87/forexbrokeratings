/**
 * Server-rendered homepage sections fed by research-v3:
 *  - LiveOffers: prop codes and broker offers live on the check date
 *  - AvoidShelf: the clearest "avoid" verdicts, each with its strongest evidence
 *  - AtlasFaq: plain answers, with FAQPage structured data
 */

import Link from 'next/link';
import offers from '@/lib/live-offers.json';
import risk from '@/lib/risk-report.json';
import CopyCode from '@/app/(atlas)/promotions/CopyCode';
import { brokerPath, firmPath } from '@/lib/routes';

type PC = { code: string; discount: string; appliesTo: string; until: string | null };
type PO = { slug: string; name: string; rating: number | null; codes: PC[] };
type BP = { title: string; type: string; until: string | null; eligibility: string };
type BO = { slug: string; name: string; rating: number | null; page: boolean; promos: BP[] };
type RB = { slug: string; name: string; severity: string; why: string[]; one: string; page: boolean; confidence: string; evidence: { type: string; date: string }[] };

const rawOffers = offers as unknown as { checkedAt: string; brokers: BO[]; props: PO[] };
// Drop anything whose stated end date is before today (the build or request date, never before the check).
const NOW = new Date().toISOString().slice(0, 10);
const TODAY = NOW > rawOffers.checkedAt ? NOW : rawOffers.checkedAt;
const notEnded = (until: string | null) => !until || until >= TODAY;
const live = {
  checkedAt: rawOffers.checkedAt,
  props: rawOffers.props.map((f) => ({ ...f, codes: f.codes.filter((c) => notEnded(c.until)) })),
  brokers: rawOffers.brokers.map((b) => ({ ...b, promos: b.promos.filter((p) => notEnded(p.until)) })),
};
const rep = risk as unknown as { counts: { total: number; avoid: number; highRisk: number }; brokers: RB[] };

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const short = (iso: string) => `${Number(iso.slice(8, 10))} ${MON[Number(iso.slice(5, 7)) - 1]}`;
const TYPE: Record<string, string> = { 'deposit-bonus': 'Deposit bonus', cashback: 'Cashback', contest: 'Contest', 'no-deposit': 'No-deposit bonus', rebate: 'Rebate', loyalty: 'Loyalty', refer: 'Refer a friend', other: 'Offer' };

export function LiveOffers() {
  const codes = live.props
    .filter((f) => f.codes.length)
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
    .slice(0, 6)
    .map((f) => ({ f, c: f.codes[0] }));
  // Broker side: dated offers first (they're the ones that run out), then the best-rated brokers' standing offers.
  const brokerOffers = live.brokers
    .filter((b) => (b.rating ?? 0) >= 7)
    .flatMap((b) => b.promos.filter((p) => p.type !== 'refer').map((p) => ({ b, p })))
    .sort((x, y) => (x.p.until ? 0 : 1) - (y.p.until ? 0 : 1) || (x.p.until ?? '').localeCompare(y.p.until ?? '') || (y.b.rating ?? 0) - (x.b.rating ?? 0))
    .filter((x, i, arr) => arr.findIndex((y) => y.b.slug === x.b.slug) === i)
    .slice(0, 6);
  const total = live.props.reduce((n, f) => n + f.codes.length, 0) + live.brokers.reduce((n, b) => n + b.promos.length, 0);

  return (
    <section aria-labelledby="offers-title">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="offers-title" className="font-display text-[34px] font-semibold leading-tight text-atl-ice">Live offers</h2>
          <p className="mt-1 max-w-2xl text-[15px] text-atl-steel">Seen on each firm&apos;s own site on {Number(live.checkedAt.slice(8, 10))} {MON[Number(live.checkedAt.slice(5, 7)) - 1]}, with who can claim them. Expired codes are removed.</p>
        </div>
        <Link href="/promotions/" className="atl-link text-[14px]">All {total} offers</Link>
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="atl-panel min-w-0 p-4 md:p-5">
          <h3 className="text-[15px] font-semibold text-atl-ice">Prop-firm codes</h3>
          <ul className="mt-2 divide-y divide-atl-line">
            {codes.map(({ f, c }) => (
              <li key={f.slug} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
                <div className="min-w-0">
                  <Link href={(firmPath(f.slug) ?? '/prop-firms/')} className="text-[15px] font-semibold text-atl-ice hover:underline">{f.name}</Link>
                  <p className="truncate text-[13px] text-atl-steel">{c.discount}{c.until ? `, ends ${short(c.until)}` : ''}</p>
                </div>
                <CopyCode code={c.code} />
              </li>
            ))}
          </ul>
        </div>
        <div className="atl-panel min-w-0 p-4 md:p-5">
          <h3 className="text-[15px] font-semibold text-atl-ice">Broker offers</h3>
          <ul className="mt-2 divide-y divide-atl-line">
            {brokerOffers.map(({ b, p }) => (
              <li key={b.slug} className="py-3">
                <div className="flex items-baseline justify-between gap-3">
                  {b.page ? <Link href={(brokerPath(b.slug) ?? '/brokers/')} className="text-[15px] font-semibold text-atl-ice hover:underline">{b.name}</Link> : <span className="text-[15px] font-semibold text-atl-ice">{b.name}</span>}
                  <span className={`shrink-0 text-[12.5px] ${p.type === 'deposit-bonus' || p.type === 'no-deposit' ? 'text-atl-amber' : 'text-atl-steel'}`}>{TYPE[p.type] ?? 'Offer'}{p.until ? `, ends ${short(p.until)}` : ''}</span>
                </div>
                <p className="mt-0.5 truncate text-[13.5px] text-[#C3D0DE]">{p.title}</p>
                <p className="truncate text-[12.5px] text-atl-steel">{p.eligibility}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

const EV: Record<string, string> = { 'regulator-action': 'Regulator action', 'regulator-warning': 'Regulator warning', closure: 'Closure', 'licence-check': 'Licence check', 'site-check': 'Website check', 'criminal-case': 'Court case', 'client-money': 'Client money', 'clone-confusion': 'Clone alert' };

export function AvoidShelf() {
  const picks = rep.brokers
    .filter((b) => b.severity === 'avoid' && b.confidence !== 'low')
    // Still-trading dangers first; closed firms matter less to someone choosing a broker today.
    .sort((a, b) => Number(a.why.includes('closed-or-winding-down')) - Number(b.why.includes('closed-or-winding-down')) || (a.confidence === 'high' ? 0 : 1) - (b.confidence === 'high' ? 0 : 1))
    .slice(0, 6);
  return (
    <section aria-labelledby="avoid-title">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="avoid-title" className="font-display text-[34px] font-semibold leading-tight text-atl-ice">Brokers we&apos;d avoid, and why</h2>
          <p className="mt-1 max-w-2xl text-[15px] text-atl-steel">
            We investigated {rep.counts.total} brokers with weak ratings or weak reviews: {rep.counts.avoid} to avoid, {rep.counts.highRisk} high-risk. Every verdict links to its evidence.
          </p>
        </div>
        <Link href="/safety/" className="atl-link text-[14px]">See all {rep.counts.total}</Link>
      </div>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {picks.map((b) => {
          const e = b.evidence[0];
          return (
            <li key={b.slug} className="atl-panel flex flex-col p-4">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[16px] font-semibold text-atl-ice">{b.name}</span>
                <span className="rounded-md border border-atl-red/50 bg-atl-red/[0.08] px-2 py-0.5 text-[12px] font-semibold text-atl-red">Avoid</span>
              </div>
              <p className="mt-2 line-clamp-4 text-[14px] leading-relaxed text-[#C3D0DE]">{b.one}</p>
              {e && <p className="mt-auto pt-3 text-[12.5px] text-atl-steel">{EV[e.type] ?? 'Evidence'}{/^\d{4}/.test(e.date) ? `, ${e.date.slice(0, 4)}` : ''}</p>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const FAQ: [string, string][] = [
  ['How do you check a broker’s licence?', 'We look the licence number up on the regulator’s own register and match the firm name and website to the broker’s legal pages. If it matches, the licence shows as confirmed. If the broker claims it but we can’t match it, it shows as claimed. Withdrawn, lapsed or suspended licences are shown as closed.'],
  ['What is forex cashback?', 'Brokers pay us a commission when you trade through our link, and we pass part of it back to you per lot traded, on winning and losing trades alike. The rates shown are indicative until they’re confirmed in your account, and we never offer cashback on brokers we’ve flagged.'],
  ['Are deposit bonuses worth it?', 'Usually not. Only offshore entities can offer them, since regulators in the EU, UK and Australia ban them for retail clients. The bonus normally can’t be withdrawn until you trade a set volume, and some terms let the broker cancel profits. Read the catch on our Promotions page first.'],
  ['Why is a broker I use rated low?', 'Low ratings come from evidence: regulator warnings, licences we can’t verify, withdrawal complaints, closures or clone sites. The Safety page lists every reason for each broker, with dated sources you can check yourself.'],
  ['How do you price prop-firm challenges?', 'We take the price from each firm’s own pricing page, in its own currency, and apply a discount code only when it’s live and valid for that program. The calculator also shows how much profit you need to earn the fee back at the firm’s starting profit split.'],
  ['How current is the data?', 'Licences, statuses and prices were last re-verified on 15 October 2026, and promotions and the safety investigation on 16 October 2026. Closures, take-overs and regulator actions are logged on Broker Watch as we find them.'],
  ['Is Atlas giving me financial advice?', 'No. Atlas only answers from our verified registry and doesn’t browse the web or know your circumstances. Use it to check facts quickly, then confirm the licence on the regulator’s register before you deposit.'],
];

export function AtlasFaq() {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  };
  return (
    <section aria-labelledby="faq-title" className="grid grid-cols-1 gap-8 md:grid-cols-[1fr_2fr]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <div>
        <h2 id="faq-title" className="font-display text-[30px] font-semibold leading-tight text-atl-ice">Questions traders ask</h2>
        <p className="mt-2 text-[14px] text-atl-steel">Or ask Atlas about a specific broker or prop firm.</p>
        <a href="#atlas-q" className="atl-btn mt-4">Ask Atlas</a>
      </div>
      <div className="divide-y divide-atl-line border-y border-atl-line">
        {FAQ.map(([q, a]) => (
          <details key={q} className="atl-faq group">
            <summary className="flex items-center justify-between gap-4 py-4 text-[16px] font-semibold text-atl-ice">
              {q}
              <svg viewBox="0 0 16 16" className="atl-faq-icon h-4 w-4 shrink-0 text-atl-arc" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M8 3v10M3 8h10" /></svg>
            </summary>
            <p className="pb-4 pr-8 text-[14.5px] leading-relaxed text-[#B3C3D6]">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
