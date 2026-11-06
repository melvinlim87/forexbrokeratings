import { fitMetadata } from '@/lib/seo';
import { Metadata } from 'next';
import siteStats from '@/lib/site-stats.json';

// /top-10 is a client page, so its metadata lives here.
export const metadata: Metadata = fitMetadata({
  title: 'Top 10 Forex Brokers: Highest-Rated Brokers with Licences and Spreads',
  description: `The ten highest-rated operating forex brokers in our data, with rating out of 10, regulators, minimum deposit and spreads. Data last verified ${siteStats.checkedLabel}.`,
  alternates: {
    canonical: '/top-10/',
  },
}, '/top-10/');

export default function Top10Layout({ children }: { children: React.ReactNode }) {
  return children;
}
