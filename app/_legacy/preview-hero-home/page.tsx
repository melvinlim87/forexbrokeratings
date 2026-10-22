// The original cashback prototype home. The Atlas home at / replaced it, so this copy stays
// reachable but points search engines at / and doesn't compete with it.

import type { Metadata } from 'next';
import PreviewHeroHome from '@/app/preview-hero/_components/PreviewHeroHome';

export const metadata: Metadata = {
  title: 'Forex Broker Cashback Calculator and Rebates | Forex Broker Ratings',
  description: 'Estimate the cashback you would earn on the brokers and prop firms in our verified registry. Indicative rates; closed and flagged firms are filtered out.',
  alternates: { canonical: '/' },
  robots: { index: false, follow: true },
};

export default function PreviewHeroPage() {
  return <PreviewHeroHome />;
}
