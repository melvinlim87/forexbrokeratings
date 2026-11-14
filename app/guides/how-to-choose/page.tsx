import { fitMetadata } from '@/lib/seo';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ArrowRight, CheckCircle2, AlertTriangle, ShieldCheck, Sparkles } from 'lucide-react';
import riskReport from '@/lib/risk-report.json';
import {
  checkedDate,
  eligibleBrokers,
  eurUsdCost,
  exclusionCounts,
  formatMoney,
  rankings,
  riskCounts,
} from '@/lib/eligible-brokers';

const counts = exclusionCounts();
const reasonCount = (key: string) => (riskReport.reasons as { key: string; n: number }[]).find((r) => r.key === key)?.n ?? 0;
const withdrawalComplaints = reasonCount('withdrawal-complaints');
const bonusTraps = reasonCount('bonus-traps');
const cloneConfusion = reasonCount('clone-confusion');
const offshoreOnly = reasonCount('offshore-only');
const fakeLicence = reasonCount('fake-or-unverifiable-licence');

const costs = eligibleBrokers
  .filter(rankings.lowSpread.filter)
  .map((b) => ({ name: b.name, allIn: eurUsdCost(b).allIn as number }))
  .sort((a, b) => a.allIn - b.allIn);
const cheapest = costs[0];
const dearest = costs[costs.length - 1];

export const metadata: Metadata = fitMetadata({
  title: 'How to Choose a Forex Broker in 2026: A Practical Checklist',
  description:
    'Six checks before you deposit: licence and onboarding entity, all-in costs, a test withdrawal, bonuses, clone sites and safety verdicts.',
  alternates: { canonical: '/guides/how-to-choose/' },
}, '/guides/how-to-choose/');

const link = 'atl-link';

interface Step {
  id: string;
  title: string;
  intro: string;
  points: React.ReactNode[];
  walkAway: string;
}

const steps: Step[] = [
  {
    id: 'licence',
    title: 'Check the licence on the regulator’s register, and which entity onboards you',
    intro:
      'A broker brand is usually a group of companies. Each company holds its own licence, and the one that opens your account depends on where you live.',
    points: [
      <>
        Find the licence number in the broker’s website footer or legal page, then search for it on the regulator’s own register:
        the{' '}
        <a href="https://register.fca.org.uk/" target="_blank" rel="noopener noreferrer" className={link}>FCA register</a>,{' '}
        <a href="https://asic.gov.au/online-services/search-asics-registers/" target="_blank" rel="noopener noreferrer" className={link}>ASIC registers</a>,{' '}
        <a href="https://www.cysec.gov.cy/en-GB/entities/investment-firms/" target="_blank" rel="noopener noreferrer" className={link}>CySEC investment firms list</a>{' '}
        or the{' '}
        <a href="https://www.nfa.futures.org/basicnet/" target="_blank" rel="noopener noreferrer" className={link}>NFA BASIC search</a>.
      </>,
      'Match the company name on the register to the company named in the broker’s terms, not just the brand name. A group can hold a top-tier licence in one country and serve clients elsewhere from an offshore company with weaker rules.',
      'Confirm the register lists the website you are using. If the domain is missing, treat the firm as unconfirmed.',
      'Ask which entity your country is routed to, and what protection that entity gives: segregated client money, negative balance protection and any compensation scheme differ by entity.',
      <>
        On our broker reviews each entity is listed with the regulator and whether we confirmed the licence. {counts.eligible} of the{' '}
        {counts.operating} operating brokers we track hold at least one confirmed top-tier licence, and only those appear in our{' '}
        <Link href="/rankings/" className={link}>rankings</Link>. {offshoreOnly} brokers in our safety report hold an offshore licence only.
      </>,
    ],
    walkAway: 'The register does not show the company, the website, or a matching licence number.',
  },
  {
    id: 'costs',
    title: 'Compare all-in costs (and net cost after FX cashback)',
    intro:
      'The spread alone does not tell you what a trade costs. Add the commission, subtract any verified partner cashback rebate, and look at the fees that only show up later.',
    points: [
      'For a standard lot of EUR/USD, the cost is the spread in pips times $10, plus the round-turn commission. A raw account with a 0.1 pip spread and a $6 round-turn commission costs about $7 per lot gross — or as low as $4.50–$5.00 net after linking to an FX cashback rebate.',
      cheapest && dearest ? (
        <>
          On our records, the {costs.length} eligible brokers with both figures range from about {formatMoney(cheapest.allIn)} per lot
          ({cheapest.name}) to about {formatMoney(dearest.allIn)} per lot ({dearest.name}). See the{' '}
          <Link href="/best/low-spread-brokers/" className={link}>lowest spread ranking</Link>, the{' '}
          <Link href="/best/" className={link}>top five lowest cost brokers</Link> and the{' '}
          <Link href="/rebates/" className={link}>FX Rebate Cashback Portal</Link>.
        </>
      ) : (
        'Compare spread and commission for the same account type.'
      ),
      'Compare the same account type across brokers. Raw, standard and zero-fee accounts price the same trade differently.',
      'Read the fee schedule for swap rates if you hold positions overnight, inactivity fees, withdrawal fees and currency conversion charges on deposits and withdrawals.',
      <>
        Use the <Link href="/compare/" className={link}>comparison tool</Link> to put up to three brokers side by side.
      </>,
    ],
    walkAway: 'The broker will not publish its spreads, commissions and fees in one place, or quotes a spread without saying which account it applies to.',
  },
  {
    id: 'withdrawal',
    title: 'Test a small withdrawal',
    intro: 'Getting money in is easy. How a broker handles money going out tells you more about it than any rating.',
    points: [
      'Deposit a small amount, place a trade or two, then withdraw most of it before you fund the account properly. Note how long it took, what it cost and whether anyone asked for new documents.',
      'Complete identity verification early, so a request for documents does not hold up your first withdrawal.',
      'Withdraw by the same route you deposited where you can. Many brokers require it, and a method that works for deposits but not for withdrawals is a warning sign.',
      <>
        Withdrawal complaints are the most common problem in our{' '}
        <Link href="/safety/" className={link}>safety report</Link>, appearing for {withdrawalComplaints} of the{' '}
        {riskCounts.total} brokers listed there.
      </>,
    ],
    walkAway: 'The withdrawal is delayed without a reason, new fees appear, or you are asked to deposit more first.',
  },
  {
    id: 'bonuses',
    title: 'Be wary of bonuses',
    intro:
      'A deposit bonus is a marketing tool, and it often comes with terms that decide whether you can withdraw your own money.',
    points: [
      'Regulators in the EU, the UK and Australia generally do not allow brokers to offer retail clients deposit bonuses. If a brand that advertises an FCA, CySEC or ASIC licence offers you one, check which company is giving you the account. It may be an offshore entity with weaker protection.',
      'Read the bonus terms before you accept: trading volume requirements, caps on withdrawals, and clauses that void profits or remove the bonus when you withdraw.',
      <>
        Bonus terms that trap deposits are a recorded problem for {bonusTraps} brokers in our{' '}
        <Link href="/safety/" className={link}>safety report</Link>. Unlike credit bonuses, per-lot{' '}
        <Link href="/rebates/" className={link}>FX cashback rebates</Link> are real withdrawable cash paid from broker IB commissions with zero withdrawal lockups.
      </>,
      'You can decline a bonus. If the account type with the bonus is the only one you are offered, that is worth knowing before you deposit.',
    ],
    walkAway: 'The bonus cannot be switched off, or the terms let the broker remove profits at its discretion.',
  },
  {
    id: 'clones',
    title: 'Check for clone domains',
    intro:
      'Scammers copy the name, logo and licence details of real brokers and send people to a look-alike site.',
    points: [
      'Type the broker’s address yourself or follow it from the regulator’s register. Do not trust links from ads, social media or messages from an “account manager”.',
      'Look for small changes: extra words such as trade, vip or pro, swapped letters, or a different ending such as .net or .cc.',
      <>
        Paste any address into our{' '}
        <Link href="/check/" className={link}>website checker</Link>. It compares the site with the confirmed domains of
        the firms we track and with clone sites that regulators have named.
      </>,
      `Clone or look-alike sites are a recorded issue for ${cloneConfusion} brokers in our safety report.`,
    ],
    walkAway: 'The address is not the one on the regulator’s register, or someone you have never met is pushing you to deposit.',
  },
  {
    id: 'verdicts',
    title: 'Check the safety verdicts',
    intro: 'Before you shortlist a broker, see whether our research has flagged it.',
    points: [
      <>
        Our <Link href="/safety/" className={link}>safety report</Link> covers {riskCounts.total} brokers: {riskCounts.avoid} marked
        avoid, {riskCounts.highRisk} high risk, {riskCounts.caution} caution and {riskCounts.weak} fine but weak. Each verdict links to
        dated evidence and sources.
      </>,
      `The most common reasons are withdrawal complaints (${withdrawalComplaints} brokers), an offshore licence only (${offshoreOnly}) and a licence that is fake or cannot be verified (${fakeLicence}).`,
      <>
        Brokers with an avoid or high-risk verdict are removed from our <Link href="/best/" className={link}>best-of lists</Link> and{' '}
        <Link href="/rankings/" className={link}>rankings</Link>: {counts.flagged} operating brokers are excluded for that reason.
      </>,
      'A broker that is not in the report has not been cleared. It means our research found no verdict to record. Run steps 1 to 5 yourself.',
    ],
    walkAway: 'The broker has an avoid or high-risk verdict, or the report names a regulator warning you cannot explain.',
  },
];

const alsoCheck = [
  'Platforms: try the broker’s demo on the platform you will use (MT4, MT5, cTrader or TradingView) before depositing.',
  'Markets: confirm the instruments you trade, such as gold (XAU/USD), US100 indices or stock CFDs, are offered on the account you pick.',
  'Support: ask a technical question in live chat before you deposit and see how well it is answered.',
];

const howToJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'HowTo',
  name: 'How to choose a forex broker',
  description: 'A checklist for verifying a forex broker’s licence, comparing costs and testing withdrawals before you deposit.',
  step: steps.map((s, i) => ({
    '@type': 'HowToStep',
    position: i + 1,
    name: s.title,
    text: s.intro,
  })),
};

export default function HowToChooseGuidePage() {
  return (
    <div className="atlas-root font-atlas min-h-screen">
      <div className="atl-backdrop" aria-hidden="true" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }} />
      <article className="relative z-10 mx-auto max-w-[920px] px-4 pb-24 pt-10 md:px-8">
        <header className="mb-10">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-4 py-1.5 text-[13px] font-semibold text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            Practical checklist · Data checked {checkedDate}
          </div>
          <h1 className="font-display text-[clamp(2.25rem,5vw,3.5rem)] font-semibold leading-[1.06] text-atl-ice">
            How to choose a forex broker in 2026
          </h1>
          <p className="mt-4 text-[17px] leading-relaxed text-[#B3C3D6]">
            Work through six checks, in order, before you send a broker any money. Each step says what to look at, where to find
            it and what should make you walk away.
          </p>
          <p className="mt-3 text-[14.5px] text-atl-steel">
            The figures quoted here come from our own data: {counts.operating} operating brokers, of which {counts.eligible} hold a
            confirmed top-tier licence and have no avoid or high-risk verdict. Scoring is explained on the{' '}
            <Link href="/methodology/" className={link}>methodology page</Link>.
          </p>
        </header>

        <nav aria-label="Checklist" className="atl-panel mb-10 p-6">
          <h2 className="font-display text-[20px] font-semibold text-atl-ice">The checklist at a glance</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-[14.5px] text-[#C3D0DE]">
            {steps.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className={link}>{s.title}</a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="space-y-6">
          {steps.map((s, i) => (
            <section
              key={s.id}
              id={s.id}
              aria-labelledby={`${s.id}-title`}
              className="atl-panel scroll-mt-24 p-6 md:p-7"
            >
              <div className="mb-4 flex items-start gap-4">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-sky-400/40 bg-sky-500/15 font-display text-[17px] font-semibold text-sky-200">
                  {i + 1}
                </div>
                <div>
                  <h2 id={`${s.id}-title`} className="font-display text-[22px] font-semibold text-atl-ice">{s.title}</h2>
                  <p className="mt-1 text-[14.5px] text-atl-steel">{s.intro}</p>
                </div>
              </div>
              <ul className="mb-5 space-y-3">
                {s.points.map((p, j) => (
                  <li key={j} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-1 h-4 w-4 flex-shrink-0 text-emerald-400" />
                    <span className="text-[14.5px] leading-relaxed text-[#C3D0DE]">{p}</span>
                  </li>
                ))}
              </ul>
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-400/35 bg-amber-500/10 p-4">
                <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-300" />
                <p className="text-[14px] leading-relaxed text-amber-100">
                  <strong className="font-semibold text-amber-300">Walk away if:</strong> {s.walkAway}
                </p>
              </div>
            </section>
          ))}
        </div>

        <section className="atl-panel mt-6 p-6 md:p-7" aria-labelledby="also-check">
          <h2 id="also-check" className="font-display text-[22px] font-semibold text-atl-ice">Then check the fit</h2>
          <p className="mt-1 mb-4 text-[14.5px] text-atl-steel">
            Once a broker passes the six checks above, make sure it suits how you trade.
          </p>
          <ul className="space-y-3">
            {alsoCheck.map((t) => (
              <li key={t} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-1 h-4 w-4 flex-shrink-0 text-emerald-400" />
                <span className="text-[14.5px] leading-relaxed text-[#C3D0DE]">{t}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="atl-panel mt-8 p-7 text-center" aria-labelledby="next-steps">
          <h2 id="next-steps" className="font-display text-[24px] font-semibold text-atl-ice">Ready to build a shortlist?</h2>
          <p className="mt-1.5 mb-5 text-[15px] text-[#B3C3D6]">
            Start from brokers that already pass our licence and safety checks — and claim automatic per-lot cashback on every trade.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/finder/"
              className="atl-btn inline-flex items-center gap-2 px-5 py-2.5 text-[14px] font-semibold"
            >
              30-Second Broker Finder <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/rebates/"
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-5 py-2.5 text-[14px] font-semibold text-emerald-200 hover:bg-emerald-500/25"
            >
              <Sparkles className="h-4 w-4 text-emerald-300" />
              FX Cashback Portal
            </Link>
            <Link
              href="/rankings/"
              className="inline-flex items-center rounded-xl border border-atl-line bg-white/[0.04] px-5 py-2.5 text-[14px] font-semibold text-atl-ice hover:border-atl-arc/50"
            >
              Top 20 rankings
            </Link>
          </div>
        </section>
      </article>
    </div>
  );
}
