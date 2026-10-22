import type { Metadata } from 'next';
import Link from 'next/link';
import { eligibleBrokers } from '@/lib/eligible-brokers';
import CompareToolClient from './CompareToolClient';

export const metadata: Metadata = {
  title: 'Broker Comparison Tool: Compare Up to 4 Forex Brokers',
  description:
    'Pick two to four forex brokers and compare rating, minimum deposit, spreads, platforms, licences and estimated EUR/USD trading cost in one table.',
  alternates: { canonical: '/compare-tool' },
};

// Example pairings are the top three eligible brokers by rating (lib/eligible-brokers.ts), so they never go stale.
const [first, second, third] = eligibleBrokers;
const pairs = [
  first && second ? { a: first, b: second } : null,
  first && third ? { a: first, b: third } : null,
  second && third ? { a: second, b: third } : null,
].filter((p): p is NonNullable<typeof p> => p !== null);

// The heading and intro are server-rendered so they are in the exported HTML. The tool itself reads
// ?brokers= with useSearchParams, so it is a client component (CompareToolClient.tsx) inside Suspense.
export default function CompareToolPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 pt-8">
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
            Broker Comparison Tool
          </h1>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Select 2–4 brokers to compare side by side. See ratings, spreads, platforms, regulations, and more at a glance.
            The table marks the leader for rating, minimum deposit, number of licences and estimated monthly cost on EUR/USD,
            which assumes 25 lots a month.
          </p>
          {pairs.length > 0 && (
            <p className="mt-3 text-sm text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Start from a pairing of our highest-rated brokers:{' '}
              {pairs.map((p, i) => (
                <span key={p.a.slug + p.b.slug}>
                  {i > 0 && ', '}
                  {/* A plain anchor: the tool only reads ?brokers= on first load, so the page must reload. */}
                  <a
                    href={`/compare-tool/?brokers=${p.a.slug},${p.b.slug}`}
                    className="text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    {p.a.name} vs {p.b.name}
                  </a>
                </span>
              ))}
              . Or see the <Link href="/rankings/" className="text-blue-600 dark:text-blue-400 hover:underline">top 20 rankings</Link> first.
            </p>
          )}
        </div>
      </div>
      <CompareToolClient />
    </div>
  );
}
