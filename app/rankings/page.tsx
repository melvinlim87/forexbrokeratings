import Link from 'next/link';
import { Award } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import RankedBrokerTable from '@/components/ranked/ranked-broker-table';
import { checkedDate, eligibleBrokers, exclusionCounts, TOP_TIER_REGULATORS } from '@/lib/eligible-brokers';

// Server component: the top 20 is computed at build time from lib/brokers-data.json,
// lib/risk-report.json and lib/site-stats.json (see lib/eligible-brokers.ts).
const counts = exclusionCounts();
const top20 = eligibleBrokers.slice(0, 20);

export default function RankingsPage() {
  const lowestShown = top20[top20.length - 1];
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-6 max-w-5xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            <Award className="inline-block h-6 w-6 text-amber-500 mr-2" />
            Forex Broker Rankings 2026
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            The {top20.length} highest-rated forex brokers out of {counts.eligible} that pass our checks. Every broker below is
            operating, holds a licence we have confirmed at a top-tier regulator, and has no avoid or high-risk verdict. Data last
            verified {checkedDate}.
          </p>
        </div>

        <Card className="mb-6">
          <CardContent className="p-4 md:p-6">
            <RankedBrokerTable brokers={top20} caption={`Top ${top20.length} forex brokers by rating`} />
            {lowestShown && (
              <p className="mt-4 text-xs text-gray-500 dark:text-gray-400">
                Ranked by overall rating out of 10. Brokers with the same rating are listed alphabetically. The {top20.length}th
                broker on this list is rated {lowestShown.rating}.
              </p>
            )}
          </CardContent>
        </Card>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardContent className="p-4 md:p-6">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2">How this ranking works</h2>
              <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                <p>
                  We start from the {counts.operating} brokers we track that are operating, offer forex and are onboarding clients. A broker
                  stays in the pool only if it holds a confirmed licence at one of these regulators: {TOP_TIER_REGULATORS.join(', ')}.
                  A licence counts as confirmed when our verification pass marked that entity as regulated, and the table lists
                  exactly those licences.
                </p>
                <p>
                  We then remove any broker with an avoid or high-risk verdict in our{' '}
                  <Link href="/safety/" className="text-blue-600 dark:text-blue-400 hover:underline">safety report</Link>.
                  That took out {counts.flagged} operating brokers, and a further {counts.noLicence} were left out because we could
                  not confirm a top-tier licence. The remaining {counts.eligible} are sorted by rating, and the table shows the first
                  {' '}{top20.length}.
                </p>
                <p>
                  Ratings are our overall scores out of 10. The full scoring method is on the{' '}
                  <Link href="/methodology/" className="text-blue-600 dark:text-blue-400 hover:underline">methodology page</Link>.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4 md:p-6">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Reading the table</h2>
              <dl className="space-y-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                <div>
                  <dt className="font-semibold text-gray-900 dark:text-white">Confirmed licences</dt>
                  <dd>
                    Top-tier regulators where we have confirmed a licence for at least one of the broker’s entities. Which entity
                    opens your account depends on where you live, so check that entity before you deposit.
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-gray-900 dark:text-white">Min. deposit</dt>
                  <dd>The smallest first deposit we have on record. Some account types ask for more.</dd>
                </div>
                <div>
                  <dt className="font-semibold text-gray-900 dark:text-white">EUR/USD cost</dt>
                  <dd>
                    The spread and commission we have on record. Where both are known, the all-in figure is the spread in pips times
                    $10 plus the round-turn commission, per standard lot. Not recorded means we have no figure for it.
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </div>

        <Card className="mt-6">
          <CardContent className="p-4 md:p-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Where to go next</h2>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <li>
                <Link href="/best/" className="text-blue-600 dark:text-blue-400 hover:underline">Best brokers by category</Link>:
                the top five for ECN execution, lowest cost and beginners, on the same checks.
              </li>
              <li>
                <Link href="/guides/how-to-choose/" className="text-blue-600 dark:text-blue-400 hover:underline">How to choose a forex broker</Link>:
                a checklist for verifying a licence, comparing costs and testing a withdrawal.
              </li>
              <li>
                <Link href="/compare/" className="text-blue-600 dark:text-blue-400 hover:underline">Broker comparison tool</Link>:
                put up to three brokers side by side.
              </li>
              <li>
                <Link href="/brokers/" className="text-blue-600 dark:text-blue-400 hover:underline">All forex brokers</Link>:
                search and filter the full list of reviewed brokers.
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
