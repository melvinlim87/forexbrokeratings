import { fitMetadata } from '@/lib/seo';
import { Metadata } from 'next';
import { checkedDate, exclusionCounts } from '@/lib/eligible-brokers';

const counts = exclusionCounts();

export const metadata: Metadata = fitMetadata({
  title: 'Forex Broker Rankings 2026: Top 20 Brokers by Rating',
  description: `The 20 highest-rated forex brokers of ${counts.eligible} with a confirmed top-tier licence and no avoid or high-risk verdict. Checked ${checkedDate}.`,
  alternates: {
    canonical: '/rankings/',
  },
}, '/rankings/');

export default function RankingsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
