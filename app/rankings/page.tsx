import Link from 'next/link';
import { Award, ShieldCheck, Sparkles, ArrowRight } from 'lucide-react';
import RankedBrokerTable from '@/components/ranked/ranked-broker-table';
import { checkedDate, eligibleBrokers, exclusionCounts, TOP_TIER_REGULATORS } from '@/lib/eligible-brokers';

const counts = exclusionCounts();
const top20 = eligibleBrokers.slice(0, 20);

export default function RankingsPage() {
  const lowestShown = top20[top20.length - 1];
  return (
    <div className="atlas-root font-atlas min-h-screen">
      <div className="atl-backdrop" aria-hidden="true" />
      <div className="relative z-10 mx-auto max-w-[1140px] px-4 pb-24 pt-8 md:px-8">
        <header className="mb-8 max-w-4xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-500/10 px-3.5 py-1 text-[13px] font-semibold text-amber-300">
            <Award className="h-4 w-4" />
            Top 20 Verified Registry · Checked {checkedDate}
          </div>
          <h1 className="font-display text-[clamp(2.35rem,5.5vw,3.75rem)] font-semibold leading-[1.04] text-atl-ice">
            Forex broker rankings 2026
          </h1>
          <p className="mt-4 text-[16.5px] leading-relaxed text-[#B3C3D6]">
            The {top20.length} highest-rated forex brokers out of {counts.eligible} that pass our checks. Every broker below is
            operating, holds a licence we have confirmed at a top-tier regulator, and has no avoid or high-risk verdict. Data last
            verified {checkedDate}.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/rebates/"
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-2.5 text-[14px] font-semibold text-emerald-200 transition-colors hover:bg-emerald-500/25"
            >
              <Sparkles className="h-4 w-4 text-emerald-300" />
              Earn Per-Lot FX Cashback
            </Link>
            <Link
              href="/compare/"
              className="inline-flex items-center gap-2 rounded-xl border border-atl-line bg-white/[0.04] px-4 py-2.5 text-[14px] font-semibold text-atl-ice transition-colors hover:border-atl-arc/50"
            >
              Compare Side by Side
              <ArrowRight className="h-4 w-4 text-atl-arc" />
            </Link>
          </div>
        </header>

        <section className="atl-panel mb-8 p-5 md:p-7">
          <RankedBrokerTable brokers={top20} caption={`Top ${top20.length} forex brokers by rating`} />
          {lowestShown && (
            <p className="mt-4 text-[13.5px] text-atl-steel">
              Ranked by overall rating out of 10. Brokers with the same rating are listed alphabetically. The {top20.length}th
              broker on this list is rated {lowestShown.rating}.
            </p>
          )}
        </section>

        <div className="grid gap-6 md:grid-cols-2">
          <section className="atl-panel p-6">
            <h2 className="flex items-center gap-2 font-display text-[22px] font-semibold text-atl-ice">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              How this ranking works
            </h2>
            <div className="mt-3 space-y-3 text-[14.5px] leading-relaxed text-[#B3C3D6]">
              <p>
                We start from the {counts.operating} brokers we track that are operating, offer forex and are onboarding clients. A broker
                stays in the pool only if it holds a confirmed licence at one of these regulators: {TOP_TIER_REGULATORS.join(', ')}.
                A licence counts as confirmed when our verification pass marked that entity as regulated, and the table lists
                exactly those licences.
              </p>
              <p>
                We then remove any broker with an avoid or high-risk verdict in our{' '}
                <Link href="/safety/" className="atl-link">safety report</Link>.
                That took out {counts.flagged} operating brokers, and a further {counts.noLicence} were left out because we could
                not confirm a top-tier licence. The remaining {counts.eligible} are sorted by rating, and the table shows the first
                {' '}{top20.length}.
              </p>
              <p>
                Ratings are our overall scores out of 10. The full scoring method is on the{' '}
                <Link href="/methodology/" className="atl-link">methodology page</Link>.
              </p>
            </div>
          </section>

          <section className="atl-panel p-6">
            <h2 className="font-display text-[22px] font-semibold text-atl-ice">Reading the table</h2>
            <dl className="mt-3 space-y-3 text-[14.5px] leading-relaxed text-[#B3C3D6]">
              <div>
                <dt className="font-semibold text-atl-ice">Confirmed licences</dt>
                <dd>
                  Top-tier regulators where we have confirmed a licence for at least one of the broker’s entities. Which entity
                  opens your account depends on where you live, so check that entity before you deposit.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-atl-ice">Min. deposit</dt>
                <dd>The smallest first deposit we have on record. Some account types ask for more.</dd>
              </div>
              <div>
                <dt className="font-semibold text-atl-ice">EUR/USD cost &amp; FX Cashback</dt>
                <dd>
                  The spread and commission we have on record. Where both are known, the all-in figure is the spread in pips times
                  $10 plus the round-turn commission, per standard lot — before deducting any per-lot partner rebate on the{' '}
                  <Link href="/rebates/" className="atl-link">FX Cashback Portal</Link>.
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <section className="atl-panel mt-6 p-6">
          <h2 className="font-display text-[22px] font-semibold text-atl-ice">Where to go next</h2>
          <ul className="mt-3 space-y-2.5 text-[14.5px] text-[#B3C3D6]">
            <li>
              <Link href="/best/" className="atl-link font-semibold">Best brokers by category</Link>:
              {' '}the top five for ECN execution, lowest cost and beginners, on the same checks.
            </li>
            <li>
              <Link href="/guides/how-to-choose/" className="atl-link font-semibold">How to choose a forex broker</Link>:
              {' '}a checklist for verifying a licence, comparing costs and testing a withdrawal.
            </li>
            <li>
              <Link href="/rebates/" className="atl-link font-semibold">FX Rebate Cashback Portal</Link>:
              {' '}link your MT4, MT5 or cTrader account and earn automatic per-lot cashback with zero spread markup.
            </li>
            <li>
              <Link href="/brokers/" className="atl-link font-semibold">All forex brokers</Link>:
              {' '}search and filter the full list of reviewed brokers.
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
