// Search page — Cmd+K style instant filter across all 536 brokers + 139 prop firms.
// /search/ — uses the same consolidated data
// everything else consumes.

import type { Metadata } from 'next';
import SearchClient from '@/app/preview-hero/_components/SearchClient';

export const metadata: Metadata = {
  title: 'Search Forex Brokers and Prop Firms | Forex Broker Ratings',
  description: 'Instant search across every broker and prop firm in our verified registry: licences, status, ratings and cashback.',
  // Search result pages shouldn't be indexed; the links on them should be followed.
  robots: { index: false, follow: true },
};

export default function SearchPage() {
  return <SearchClient />;
}
