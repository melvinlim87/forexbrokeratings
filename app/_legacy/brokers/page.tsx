import Link from 'next/link';
import siteStats from '@/lib/site-stats.json';
import BrokersClient from './BrokersClient';
import { BROKER_LIST_SIZE } from './list-size';

// Metadata lives in layout.tsx. This server page renders the heading and intro so they are in the exported HTML;
// the interactive list (it reads ?q= with useSearchParams) is a client component in BrokersClient.tsx.
export default function BrokersPage() {
  return (
    <div className="bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 pt-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">All Forex Brokers</h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 max-w-3xl">
          Browse the {BROKER_LIST_SIZE} highest-rated of the {siteStats.activeBrokerCount} active forex brokers we track. Search by name,
          filter by category, or switch on Compare to put up to four brokers side by side. For lists limited to brokers with a
          confirmed top-tier licence, see the{' '}
          <Link href="/rankings/" className="text-blue-600 dark:text-blue-400 hover:underline">top 20 rankings</Link> and the{' '}
          <Link href="/best/" className="text-blue-600 dark:text-blue-400 hover:underline">best brokers by category</Link>.
        </p>
      </div>
      <BrokersClient />
    </div>
  );
}
