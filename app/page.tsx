import type { Metadata } from 'next';
import AtlasHome from '@/components/atlas/AtlasHome';

export const metadata: Metadata = {
  title: 'Forex Broker Ratings — Ask Atlas before you deposit',
  description:
    'Check any forex broker or prop firm against licences, closures, regulator warnings and real prices we re-verified on 15 October 2026. 400+ brokers, 27 regulators, cashback included.',
  alternates: { canonical: '/' },
};

export default function Home() {
  return <AtlasHome />;
}
