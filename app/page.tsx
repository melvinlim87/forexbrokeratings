import { fitMetadata } from '@/lib/seo';
import { listedBrokerCount, roundedCount } from '@/lib/seo-index.mjs';
import siteStats from '@/lib/site-stats.json';
import type { Metadata } from 'next';
import AtlasHome from '@/components/atlas/AtlasHome';

export const metadata: Metadata = fitMetadata({
  title: 'Forex Broker Ratings — Ask Atlas before you deposit',
  description:
    'Check any forex broker or prop firm against licences, closures and regulator warnings. ' + `${roundedCount(listedBrokerCount())} brokers and ${siteStats.regulatorCount} regulators checked, cashback included.`,
  alternates: { canonical: '/' },
}, '/');

export default function Home() {
  return <AtlasHome />;
}
