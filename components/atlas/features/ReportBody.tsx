// "State of forex brokers 2026": the report body, shared by both sites. Every number is read from
// ./data/report.json, which data-validation/scripts/features/build-features.js computes from the verified dataset.
// Sentences that compare numbers are computed here too; nothing is typed in by hand.

import Link from 'next/link';
import { SKIN as S } from './skin';
import { BarList, Columns, Figure, Meter, Stat, StackedBars } from './charts';
import DownloadData from './DownloadData';

type Range = { from: string; to: string } | null;
export type Report = {
  builtAt: string;
  totals: { brokers: number; operating: number; status: Record<string, number>; licences: number; confirmed: number; claimed: number; ended: number; brokersWithConfirmed: number; brokersOnlyClaimed: number; regulators: number; finderEligible: number };
  licences: { rows: { regulator: string; confirmed: number; claimed: number; ended: number; blocked?: number; total: number; brokers: number }[]; dates: Range };
  warnings: { rows: { code: string; regulator: string; country: string; domains: number; last12: number; list: string | null }[]; domains: number; built: string | null; dates: Range; ourWarned: number; ourNotices: number; regulators: number };
  trustpilot: { n: number; reviews: number; median: number | null; bins: { from: number; to: number; n: number }[]; dates: Range; medianOperating: number | null; nOperating: number; medianOther: number | null; nOther: number; under2: number; over4: number };
  deposits: { checked: number; of: number; median: number | null; rows: { label: string; n: number }[] };
  platforms: { checked: number; of: number; rows: { label: string; n: number; pct: number }[] };
  payments: { checked: number; of: number; rows: { label: string; n: number; pct: number }[] };
  accounts: { islamicChecked: number; islamicYes: number; ecnChecked: number; ecnYes: number; of: number };
  ib: { n: number; operating: number; checked: number; published: number; notPublished: number; types: { label: string; n: number; pct: number }[] };
  newBrokers: { total: number; rows: { date: string; n: number }[]; confirmed: number; regulators: { regulator: string; confirmed: number; claimed: number }[]; sample: { s: string; n: string }[] };
  dates: { facts: Range; licences: Range; trustpilot: Range; warnings: string | null; factCount: number };
};
export type ReportLinks = { finder: string; ib: string; changelog: string; methodology: string; safety?: string; check?: string; broker: (slug: string) => string | null };

const fmt = (n: number) => n.toLocaleString('en-US');
const pc = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 0);
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const day = (d: string | null | undefined) => (d && /^\d{4}-\d{2}-\d{2}/.test(d) ? `${Number(d.slice(8, 10))} ${MON[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}` : 'not dated');
const span = (r: Range) => (!r ? 'not dated' : r.from === r.to ? day(r.from) : `${day(r.from)} to ${day(r.to)}`);
const STATUS: Record<string, string> = {
  operating: 'Operating',
  ceased: 'Closed',
  defunct: 'Defunct / closed',
  'not-found': 'Site not found',
  'no-new-clients': 'Not onboarding',
  unknown: 'Not yet determined',
  'unverified-status': 'Status unverified',
  unregulated: 'Unregulated',
  rebranded: 'Rebranded',
  acquired: 'Acquired',
  flagged_scam: 'Flagged by a regulator or court',
  duplicate: 'Duplicate listing',
  suspended: 'Suspended',
  stock: 'Non-FX / stock broker',
  'active-with-jurisdiction-note': 'Operating (regional note)',
  'entity-mismatch-caution': 'Entity mismatch caution',
  'offshore-caution': 'Offshore caution',
};
const money = (n: number | null) => (n === null ? 'not known' : n === 0 ? '$0' : `$${fmt(n)}`);

function Section({ id, n, title, lede, children }: { id: string; n: number; title: string; lede: React.ReactNode; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-t`} className={`scroll-mt-24 border-t ${S.line} pt-10`}>
      <p className={`${S.num} text-[13px]`} style={{ color: S.color.accent }}>{String(n).padStart(2, '0')}</p>
      <h2 id={`${id}-t`} className={`mt-1 ${S.display} text-[clamp(1.8rem,3.6vw,2.6rem)] font-semibold leading-tight ${S.ice}`}>{title}</h2>
      <div className={`mt-3 max-w-3xl space-y-3 text-[16px] leading-relaxed ${S.soft}`}>{lede}</div>
      <div className="mt-7 grid grid-cols-1 gap-4">{children}</div>
    </section>
  );
}

export default function ReportBody({ r, links }: { r: Report; links: ReportLinks }) {
  const t = r.totals;
  const lic = r.licences.rows;
  // Registers we could not read (most checks failed) are named separately, so their 0% is not read as a verdict.
  const big = lic.filter((x) => x.total >= 10);
  const blocked = big.filter((x) => (x.blocked ?? 0) / Math.max(1, x.claimed) >= 0.8 && x.confirmed / x.total < 0.2);
  const readable = big.filter((x) => !blocked.includes(x));
  const rate = (x: { confirmed: number; total: number }) => x.confirmed / x.total;
  const best = [...readable].sort((a, b) => rate(b) - rate(a) || b.total - a.total)[0];
  const worst = [...readable].sort((a, b) => rate(a) - rate(b) || b.total - a.total)[0];
  const names = (a: { regulator: string }[]) => (a.length <= 2 ? a.map((x) => x.regulator).join(' and ') : `${a.slice(0, -1).map((x) => x.regulator).join(', ')} and ${a[a.length - 1].regulator}`);
  const topReg = lic[0];
  const statusRows = Object.entries(t.status).sort((a, b) => b[1] - a[1]).map(([k, v]) => ({ label: STATUS[k] ?? k, value: v }));
  const gone = (t.status.ceased ?? 0) + (t.status.defunct ?? 0) + (t.status['not-found'] ?? 0) + (t.status['no-new-clients'] ?? 0) + (t.status.acquired ?? 0) + (t.status.rebranded ?? 0) + (t.status.suspended ?? 0);
  const w = r.warnings;
  const wTop = w.rows[0];
  const last12 = w.rows.reduce((a, x) => a + x.last12, 0);
  const tp = r.trustpilot;
  const tpPeak = tp.bins.reduce((a, b) => (b.n > a.n ? b : a), tp.bins[0]);
  const dep = r.deposits;
  const depUnder100 = dep.rows.slice(0, 3).reduce((a, x) => a + x.n, 0);
  const pl = r.platforms; const py = r.payments;
  const mt5 = pl.rows.find((x) => x.label === 'MT5'); const mt4 = pl.rows.find((x) => x.label === 'MT4');
  const ib = r.ib;
  const nb = r.newBrokers;
  const sections = [
    ['status', 'Who is still trading'], ['licences', 'Licences'], ['warnings', 'Warnings'], ['reviews', 'Trader reviews'],
    ['money', 'Deposits and payments'], ['platforms', 'Platforms and accounts'], ['ib', 'IB programmes'], ['new', 'New brokers'], ['method', 'Methodology'],
  ];

  return (
    <div>
      <dl className={`grid grid-cols-2 gap-px overflow-hidden rounded-[10px] border ${S.line} md:grid-cols-3 lg:grid-cols-6`} style={{ background: S.color.track }}>
        {[
          [fmt(t.brokers), 'Brokers tracked', `${fmt(t.operating)} operating`],
          [fmt(t.licences), 'Licence records', `${t.regulators} regulators`],
          [`${pc(t.confirmed, t.licences)}%`, 'Confirmed on a register', `${fmt(t.confirmed)} licences`, S.color.confirmed],
          [`${pc(t.claimed, t.licences)}%`, 'Claimed, not confirmed', `${fmt(t.claimed)} licences`, S.color.claimed],
          [fmt(w.domains), 'Domains on warning lists', `${w.regulators} regulators`, S.color.warn],
          [tp.median !== null ? tp.median.toFixed(1) : 'n/a', 'Median Trustpilot score', `${fmt(tp.n)} brokers`],
        ].map(([v, l, n, c]) => (
          <div key={l} style={{ background: S.color.cell }}><Stat value={v} label={l} note={n} color={c} /></div>
        ))}
      </dl>

      <nav aria-label="Report sections" className="mt-8">
        <ol className="flex flex-wrap gap-2">
          {sections.map(([id, l], i) => (
            <li key={id}><a href={`#${id}`} className={`${S.chip} text-[13.5px]`}><span className={`${S.num} mr-1.5 ${S.muted}`}>{i + 1}</span>{l}</a></li>
          ))}
        </ol>
      </nav>

      <div className="mt-12 space-y-16">
        <Section id="status" n={1} title="Who is still trading" lede={<>
          <p>Of the {fmt(t.brokers)} brokers in our directory, {fmt(t.operating)} ({pc(t.operating, t.brokers)}%) were operating when we last checked. {fmt(gone)} have closed, been taken over, renamed themselves or no longer have a working website.</p>
          <p>We keep closed and renamed brokers listed, because people still search for them and some still owe clients money.</p>
        </>}>
          <Figure title="Operating status of every broker we track" caption={`${fmt(t.brokers)} brokers.`} source="Source: our register, website and news checks, recorded on each broker's review page.">
            <BarList rows={statusRows} caption="Brokers by operating status" labelWidth={190} />
          </Figure>
        </Section>

        <Section id="licences" n={2} title="Licences: confirmed or only claimed" lede={<>
          <p>We hold {fmt(t.licences)} licence records across {t.regulators} regulators. {fmt(t.confirmed)} ({pc(t.confirmed, t.licences)}%) are confirmed on the regulator&apos;s own register. {fmt(t.claimed)} ({pc(t.claimed, t.licences)}%) are claimed: the broker says it holds them, but we could not confirm them, usually because the register blocks automated checks or does not list the firm. {fmt(t.ended)} have lapsed or been revoked.</p>
          <p>{fmt(t.brokersWithConfirmed)} brokers have at least one confirmed licence. {fmt(t.brokersOnlyClaimed)} list licences and have none we could confirm.
            {topReg && ` ${topReg.regulator} appears most often, on ${fmt(topReg.total)} records.`}
            {best && worst && best !== worst && ` Among regulators with ten or more records whose registers we could read, ${best.regulator} has the highest confirmed share (${pc(best.confirmed, best.total)}%) and ${worst.regulator} the lowest (${pc(worst.confirmed, worst.total)}%).`}</p>
          {blocked.length > 0 && <p>For {names(blocked)}, almost every check failed because the register blocked our checker or could not be reached, so nearly all of their {fmt(blocked.reduce((a, x) => a + x.total, 0))} records show as claimed. That says nothing either way about the firms.</p>}
        </>}>
          <Figure title="Licence records by regulator" caption={`The ${Math.min(18, lic.length)} regulators with the most records. Checked ${span(r.licences.dates)}.`}
            source={<>Confirmed means we found the firm on the regulator&apos;s register. Claimed means we did not, which is not proof of wrongdoing. <Link href={links.methodology} className={S.link}>How we check licences</Link></>}>
            <StackedBars caption="Licence records by regulator: confirmed, claimed, lapsed or revoked"
              series={[{ name: 'Confirmed', color: S.color.confirmed }, { name: 'Claimed', color: S.color.claimed }, { name: 'Lapsed or revoked', color: S.color.warn }]}
              rows={lic.slice(0, 18).map((x) => ({ label: x.regulator, values: [x.confirmed, x.claimed, x.ended] }))} />
          </Figure>
          <details className={`${S.panel} group p-5 md:p-6`}>
            <summary className={`${S.link} cursor-pointer list-none text-[15px] font-semibold`}>All {lic.length} regulators in the data</summary>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse text-left text-[14px]">
                <caption className="sr-only">Licence records for every regulator: confirmed, claimed, lapsed or revoked, and brokers</caption>
                <thead><tr className={`border-b ${S.line} ${S.muted}`}>
                  <th scope="col" className="py-2 pr-3 font-semibold">Regulator</th>
                  <th scope="col" className="px-3 py-2 text-right font-semibold">Confirmed</th>
                  <th scope="col" className="px-3 py-2 text-right font-semibold">Claimed</th>
                  <th scope="col" className="px-3 py-2 text-right font-semibold">Lapsed or revoked</th>
                  <th scope="col" className="py-2 pl-3 text-right font-semibold">Brokers</th>
                </tr></thead>
                <tbody>
                  {lic.map((x) => (
                    <tr key={x.regulator} className={`border-b ${S.line} last:border-0`}>
                      <th scope="row" className={`py-2 pr-3 font-normal ${S.ice}`}>{x.regulator}</th>
                      <td className={`${S.num} px-3 py-2 text-right`} style={{ color: x.confirmed ? S.color.confirmed : S.color.muted }}>{x.confirmed}</td>
                      <td className={`${S.num} px-3 py-2 text-right`} style={{ color: x.claimed ? S.color.claimed : S.color.muted }}>{x.claimed}</td>
                      <td className={`${S.num} px-3 py-2 text-right`} style={{ color: x.ended ? S.color.warn : S.color.muted }}>{x.ended}</td>
                      <td className={`${S.num} py-2 pl-3 text-right ${S.soft}`}>{x.brokers}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </Section>

        <Section id="warnings" n={3} title="Regulator warnings" lede={<>
          <p>Regulators publish lists of firms and websites that offer investments without permission. Our site checker holds {fmt(w.domains)} website domains from {w.regulators} regulators&apos; lists, last refreshed {day(w.built)}. {fmt(last12)} of those listings are dated in the last twelve months.</p>
          <p>{wTop && `${wTop.regulator} (${wTop.country}) lists the most, ${fmt(wTop.domains)} domains. `}{fmt(w.ourWarned)} brokers in our directory have their own website on a warning list, and {fmt(w.ourNotices)} licensed brokers have an older or country-specific listing that we show as a notice.</p>
        </>}>
          <Figure title="Website domains on each regulator's warning list" caption="The 12 lists with the most domains, with the share dated in the last twelve months."
            source={<>Source: each regulator&apos;s own warning list, and IOSCO&apos;s I-SCAN for regulators that publish through it. {links.check && <Link href={links.check} className={S.link}>Check a website</Link>}</>}>
            <StackedBars caption="Warned domains by regulator: listed in the last twelve months and earlier"
              series={[{ name: 'Listed in the last 12 months', color: S.color.warn }, { name: 'Listed earlier', color: `${S.color.warn}55` }]}
              rows={w.rows.slice(0, 12).map((x) => ({ label: `${x.regulator}${x.country ? `, ${x.country}` : ''}`, values: [x.last12, Math.max(0, x.domains - x.last12)] }))} labelWidth={180} />
          </Figure>
        </Section>

        <Section id="reviews" n={4} title="What traders say on Trustpilot" lede={<>
          <p>{fmt(tp.n)} brokers have a Trustpilot score, from {fmt(tp.reviews)} reviews in total. The median score is {tp.median?.toFixed(1)} out of 5, and the most common range is {tpPeak.from.toFixed(1)} to {tpPeak.to.toFixed(1)}. {fmt(tp.over4)} brokers score 4.0 or more; {fmt(tp.under2)} score under 2.0.</p>
          <p>Operating brokers with no warning have a median of {tp.medianOperating?.toFixed(1)} ({fmt(tp.nOperating)} brokers), against {tp.medianOther?.toFixed(1)} for the rest ({fmt(tp.nOther)}). A high score is not proof of safety: Trustpilot hides the score of some brokers for breaching its guidelines, and we flag those on their reviews.</p>
        </>}>
          <Figure title="Distribution of Trustpilot scores" caption={`${fmt(tp.n)} brokers, read ${span(tp.dates)}.`} source="Source: each broker's public Trustpilot page. Score ranges include the lower bound.">
            <Columns caption="Number of brokers by Trustpilot score range" highlight={`${tpPeak.from.toFixed(1)}`}
              rows={tp.bins.map((b) => ({ label: `${b.from.toFixed(1)}`, value: b.n, color: S.color.accent }))} />
            <p className={`mt-3 text-[13px] ${S.muted}`}>Each column covers half a point, from the number shown.</p>
          </Figure>
        </Section>

        <Section id="money" n={5} title="Minimum deposits and payment methods" lede={<>
          <p>We found a published minimum deposit for {fmt(dep.checked)} of the {fmt(dep.of)} operating brokers. The median is {money(dep.median)}, and {fmt(depUnder100)} of them ({pc(depUnder100, dep.checked)}%) ask for $100 or less. The rest do not state one on the pages we read, so we leave them out rather than guess.</p>
          <p>Of the {fmt(py.checked)} operating brokers whose deposit methods we checked, {py.rows[0] && `${py.rows[0].pct}% take ${py.rows[0].label.toLowerCase()}`}{py.rows[1] && ` and ${py.rows[1].pct}% take ${py.rows[1].label.toLowerCase()}`}.{py.rows.find((x) => x.label === 'Crypto') && ` ${py.rows.find((x) => x.label === 'Crypto')!.pct}% accept crypto.`}</p>
        </>}>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Figure title="Lowest published minimum deposit" caption={`${fmt(dep.checked)} operating brokers with a published minimum.`} source="Source: account and funding pages on each broker's own site. Amounts in the currency the broker states.">
              <BarList rows={dep.rows.map((x) => ({ label: x.label, value: x.n }))} caption="Brokers by lowest minimum deposit" labelWidth={120} />
            </Figure>
            <Figure title="Deposit methods offered" caption={`Share of ${fmt(py.checked)} operating brokers whose methods we checked.`} source="Source: funding pages on each broker's own site.">
              <BarList rows={py.rows.map((x) => ({ label: x.label, value: x.n, pct: x.pct }))} max={100} caption="Share of brokers offering each deposit method" labelWidth={130} />
            </Figure>
          </div>
        </Section>

        <Section id="platforms" n={6} title="Platforms and account types" lede={<>
          <p>MetaTrader is the most common named platform. Of {fmt(pl.checked)} operating brokers whose platforms we checked, {mt5 ? `${mt5.pct}%` : 'n/a'} offer MT5 and {mt4 ? `${mt4.pct}%` : 'n/a'} still offer MT4.{pl.rows.find((x) => x.label === 'TradingView') && ` ${pl.rows.find((x) => x.label === 'TradingView')!.pct}% connect to TradingView`}{pl.rows.find((x) => x.label === 'cTrader') && ` and ${pl.rows.find((x) => x.label === 'cTrader')!.pct}% offer cTrader`}.</p>
          <p>Where we could read the account types, {pc(r.accounts.ecnYes, r.accounts.ecnChecked)}% of brokers have a raw-spread or ECN-style account. {fmt(r.accounts.islamicYes)} operating brokers say on their own pages that they offer an Islamic (swap-free) account; for the rest we have not found it stated either way.</p>
        </>}>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Figure title="Trading platforms offered" caption={`Share of ${fmt(pl.checked)} operating brokers whose platforms we checked.`} source="Source: platform pages on each broker's own site. Other platforms include brokers' own apps and web platforms.">
              <BarList rows={pl.rows.map((x) => ({ label: x.label, value: x.n, pct: x.pct }))} max={100} caption="Share of brokers offering each platform" labelWidth={120} />
            </Figure>
            <Figure title="Account types" caption="Among operating brokers whose account pages we read.">
              <div className="space-y-5">
                <Meter label="Raw-spread or ECN-style account" value={r.accounts.ecnYes} of={r.accounts.ecnChecked} />
                <Meter label="Islamic (swap-free) account stated" value={r.accounts.islamicYes} of={r.accounts.of} />
                <Meter label="Platforms checked so far" value={pl.checked} of={pl.of} color={S.color.muted} />
                <Meter label="Minimum deposit checked so far" value={dep.checked} of={dep.of} color={S.color.muted} />
              </div>
            </Figure>
          </div>
        </Section>

        <Section id="ib" n={7} title="How common IB programmes are" lede={<>
          <p>We have read the partner pages of {fmt(ib.n)} brokers so far. {fmt(ib.published)} publish at least some rates; {fmt(ib.notPublished)} say rates are agreed privately or do not publish them. {ib.types[0] && `The most common model is ${ib.types[0].label === 'IB' ? 'the introducing broker (IB) programme' : ib.types[0].label}, offered by ${ib.types[0].pct}% of them.`}</p>
          <p>Partner payments come out of clients&apos; trading costs, which is why every broker review on this site discloses that we may earn a commission. <Link href={links.ib} className={S.link}>Compare the programmes</Link></p>
        </>}>
          <Figure title="Partner models offered" caption={`Share of the ${fmt(ib.n)} brokers whose partner pages we read. A broker can offer several.`} source="Source: partner and affiliate pages on each broker's own site.">
            <BarList rows={ib.types.map((x) => ({ label: x.label, value: x.n, pct: x.pct }))} max={100} caption="Share of brokers offering each partner model" />
          </Figure>
        </Section>

        <Section id="new" n={8} title="New brokers found" lede={<>
          <p>We added {fmt(nb.total)} brokers to the directory {nb.rows.length === 1 ? `on ${day(nb.rows[0].date)}` : `between ${day(nb.rows[nb.rows.length - 1]?.date)} and ${day(nb.rows[0]?.date)}`}, found mainly through regulators&apos; registers. {fmt(nb.confirmed)} of them have a licence we confirmed on a register; the others are listed with their licences marked claimed until we can check them.</p>
          {nb.sample.length > 0 && <p>Among them: {nb.sample.map((x, i) => { const h = links.broker(x.s); return <span key={x.s}>{i ? ', ' : ''}{h ? <Link href={h} className={S.link}>{x.n}</Link> : x.n}</span>; })}. Every change is dated in <Link href={links.changelog} className={S.link}>what we checked</Link>.</p>}
        </>}>
          <Figure title="Licences held by new brokers, by regulator" caption={`${fmt(nb.total)} brokers added. The ten most common regulators.`}>
            <StackedBars caption="New brokers' licences by regulator: confirmed and claimed"
              series={[{ name: 'Confirmed', color: S.color.confirmed }, { name: 'Claimed', color: S.color.claimed }]}
              rows={nb.regulators.map((x) => ({ label: x.regulator, values: [x.confirmed, x.claimed] }))} />
          </Figure>
        </Section>

        <section id="method" aria-labelledby="method-t" className={`scroll-mt-24 border-t ${S.line} pt-10`}>
          <p className={`${S.num} text-[13px]`} style={{ color: S.color.accent }}>09</p>
          <h2 id="method-t" className={`mt-1 ${S.display} text-[clamp(1.8rem,3.6vw,2.6rem)] font-semibold leading-tight ${S.ice}`}>Methodology and dates</h2>
          <div className="mt-5 grid grid-cols-1 gap-8 md:grid-cols-[3fr_2fr]">
            <div className={`space-y-3 text-[15px] leading-relaxed ${S.soft}`}>
              <p>Every figure in this report is computed from our dataset by a script each time the data is refreshed. Nothing is typed in by hand, and when we have not checked a fact for a broker, that broker is left out of the figure rather than estimated. Each chart says how many brokers it covers.</p>
              <p><span className={S.ice}>Licences</span> are confirmed only on the regulator&apos;s own register. A licence the broker states but we could not find, or could not check because the register blocks automated access, counts as claimed.</p>
              <p><span className={S.ice}>Warnings</span> come from regulators&apos; own warning lists and IOSCO&apos;s I-SCAN. A domain match means the regulator named that website; it does not mean every company with a similar name is involved.</p>
              <p><span className={S.ice}>Account, payment, platform and IB facts</span> are read on each broker&apos;s own website, and each one keeps the page and date we read it on. Deposit amounts are compared in the currency the broker states, without conversion.</p>
              <p><span className={S.ice}>Trustpilot</span> figures are the public score and review count on each broker&apos;s Trustpilot page. The &ldquo;no warning&rdquo; group excludes brokers on a warning list or rated high-risk in our safety research.</p>
              <p>Read the full <Link href={links.methodology} className={S.link}>methodology</Link>, or see the dated log of <Link href={links.changelog} className={S.link}>what we checked</Link>.</p>
            </div>
            <div>
              <dl className={`divide-y ${S.divide} text-[14px]`}>
                {[
                  ['Report built', day(r.builtAt)],
                  ['Licences checked', span(r.dates.licences)],
                  ['Broker facts read', span(r.dates.facts)],
                  ['Sourced facts used', fmt(r.dates.factCount)],
                  ['Trustpilot read', span(r.dates.trustpilot)],
                  ['Warning lists refreshed', day(r.dates.warnings)],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 py-2.5"><dt className={S.muted}>{k}</dt><dd className={`${S.num} text-right ${S.ice}`}>{v}</dd></div>
                ))}
              </dl>
              <div className="mt-5"><DownloadData data={r} /></div>
              <p className={`mt-4 text-[13px] leading-relaxed ${S.muted}`}>You may quote and chart these figures with a link to this page. This is not financial advice.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
