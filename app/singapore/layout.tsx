import { fitMetadata } from '@/lib/seo';
import { Metadata } from 'next';

export const metadata: Metadata = fitMetadata({
  title: 'Best Forex Brokers in Singapore 2026 | MAS Regulated | Forex Broker Ratings',
  description: 'Find the best forex brokers for Singapore traders. MAS-regulated options, low spreads, and Singapore-specific trading guides.',
  alternates: {
    canonical: '/singapore/',
  },
}, '/singapore/');

export default function SingaporeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
