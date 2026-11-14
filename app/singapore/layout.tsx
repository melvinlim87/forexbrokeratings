import { fitMetadata } from '@/lib/seo';
import { Metadata } from 'next';
import siteStats from '@/lib/site-stats.json';

export const metadata: Metadata = fitMetadata({
  title: 'Best Forex Brokers in Singapore (2026): MAS Licensed & Tier-1 Spreads',
  description: `Compare verified MAS-regulated and Tier-1 international forex brokers for Singapore traders, with SGD accounts, EUR/USD costs, and FX cashback. Verified ${siteStats.checkedLabel}.`,
  alternates: {
    canonical: '/singapore/',
  },
}, '/singapore/');

export default function SingaporeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
