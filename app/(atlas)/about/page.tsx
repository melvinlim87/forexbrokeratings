// About: what the site does and how its data is checked. Facts only, condensed from /methodology/ and the October 2026
// validation report (data-validation/CEO_REPORT.md). Every count is read from the data files; no team, address or
// contact details are stated because none have been supplied.

import type { Metadata } from 'next';
import Link from 'next/link';
import { buildMetadata } from '@/lib/seo';
import siteStats from '@/lib/site-stats.json';
import risk from '@/lib/risk-report.json';

export const metadata: Metadata = buildMetadata({
  path: '/about/',
  title: 'About Forex Broker Ratings',
  description: 'What Forex Broker Ratings does, how broker licences, warnings and prices are checked, and how the site is funded.',
});

const longDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const riskCounts = (risk as unknown as { counts: { total: number } }).counts;

const DOES: [string, string, string, string][] = [
  ['Broker reviews', 'Ratings, costs, platforms and the licence table for each broker, with every licence marked confirmed or claimed.', '/brokers/', 'Browse brokers'],
  ['Safety checks', 'Closures, take-overs, regulator warnings and safety verdicts, each with dated evidence and a source link.', '/safety/', 'Why some brokers rate low'],
  ['Cashback & IB calculators', 'Account-specific IB commission-share and spread-rebate calculators on every operating broker review, plus automated USDT, Wise and wire payouts.', '/rebates/', 'Open FX Cashback Portal'],
  ['Prop firms', 'Challenge prices taken from each firm’s own pricing page, in its own currency, with codes applied only where they genuinely apply.', '/prop-firms/', 'Prop firms'],
  ['Tools', 'Side-by-side comparison, a website checker for clone and warned domains, and Atlas, which answers only from this dataset.', '/compare/', 'Compare brokers'],
];

const CHECKS: [string, string][] = [
  ['Licences on the register', 'Each licence a firm claims is looked up on the regulator’s own register, or on the firm’s legal page when the register blocks automated access. A match is shown as confirmed with its source. Everything else stays claimed, and revoked or lapsed licences are labelled.'],
  ['Status and websites', 'Websites are probed and closures, sales and rebrands are recorded with a source. Closed firms keep a page that explains what happened, and are listed on Broker Watch.'],
  ['Regulator warnings', 'Warnings come from regulators’ own notices and published warning lists. A warning can cap a rating and remove a firm’s sign-up buttons.'],
  ['Trader reviews', 'Trustpilot scores and counts are read from each firm’s own profile. Where Trustpilot flags fabricated reviews, the score is withheld.'],
  ['Consistency', 'Each review’s summary, pros and cons are checked against its key facts on every data run, and contradictions are corrected.'],
  ['Rating rules', 'The same rules apply to every firm. They can lower a rating, never raise it, and payment can never buy a place in the rankings.'],
];

export default function AboutPage() {
  return (
    <div className="atlas-root font-atlas">
      <div className="atl-backdrop" aria-hidden="true" />
      <div className="relative z-10 mx-auto max-w-[1100px] px-4 pb-24 pt-8 md:px-8 md:pt-12">
        <header className="[&>p]:max-w-3xl">
          <h1 className="font-display text-[40px] font-semibold leading-[1.05] text-atl-ice md:text-[52px]">About Forex Broker Ratings</h1>
          <p className="mt-4 text-[17px] leading-relaxed text-[#B3C3D6]">
            Forex Broker Ratings helps you answer two questions before you deposit: is this broker or prop firm safe, and what does
            it really cost? Every answer comes from data we checked, and says where it came from.
          </p>
        </header>

        <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-[10px] border border-atl-line bg-[rgba(120,190,255,0.14)] md:grid-cols-4">
          {([
            [siteStats.directoryBrokerCount, 'Brokers listed'],
            [siteStats.activeBrokerCount, 'Full broker reviews'],
            [siteStats.activePropFirmCount, 'Prop firms covered'],
            [riskCounts.total, 'Safety verdicts with evidence'],
          ] as [number, string][]).map(([n, label]) => (
            <div key={label} className="bg-[#050B14] p-4 md:p-5">
              <dt className="text-[14px] text-atl-steel">{label}</dt>
              <dd className="tnum mt-1 font-display text-[36px] font-semibold leading-none text-atl-ice">{n}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-[13px] text-atl-steel">Counts come from the current data files. Registry last checked {longDate(siteStats.checkedAt)}.</p>

        <section aria-labelledby="does-title" className="mt-16">
          <h2 id="does-title" className="font-display text-[30px] font-semibold leading-tight text-atl-ice">What the site does</h2>
          <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {DOES.map(([t, d, href, cta]) => (
              <li key={t} className="atl-panel flex flex-col p-5">
                <h3 className="text-[17px] font-semibold text-atl-ice">{t}</h3>
                <p className="mt-1.5 flex-1 text-[14.5px] leading-relaxed text-atl-steel">{d}</p>
                <Link href={href} className="atl-link mt-3 inline-flex min-h-[40px] items-center text-[14px]">{cta}</Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="checks-title" className="mt-16 grid grid-cols-1 gap-8 border-t border-atl-line pt-12 md:grid-cols-[1fr_2fr]">
          <div>
            <h2 id="checks-title" className="font-display text-[30px] font-semibold leading-tight text-atl-ice">How the data is checked</h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-atl-steel">
              The full process, with the rules that cap a rating and what these checks can’t tell you, is on the methodology page.
            </p>
            <Link href="/methodology/" className="atl-btn mt-5">Read the methodology</Link>
          </div>
          <ol className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {CHECKS.map(([t, d], i) => (
              <li key={t}>
                <span className="tnum text-[13px] text-atl-arc">{i + 1}</span>
                <h3 className="mt-1 text-[16px] font-semibold text-atl-ice">{t}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-atl-steel">{d}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="money-title" className="mt-16 grid grid-cols-1 gap-8 border-t border-atl-line pt-12 md:grid-cols-[1fr_2fr]">
          <h2 id="money-title" className="font-display text-[30px] font-semibold leading-tight text-atl-ice">How the site is funded</h2>
          <div className="space-y-3 text-[15px] leading-relaxed text-[#B3C3D6]">
            <p>
              We may earn a commission when you open an account through our links, and we share part of it back as cashback. That
              commission never buys a place in the rankings, and brokers we flag are never linked.
            </p>
            <p>
              Nothing on this site is financial advice. CFDs are complex instruments and come with a high risk of losing money
              rapidly due to leverage. Always confirm a licence on the regulator’s own register before you deposit.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
