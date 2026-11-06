import type { Metadata } from 'next';
import { listedBrokerCount, roundedCount } from '@/lib/seo-index.mjs';

// The Atlas pages: /brokers/, /prop-firms/, /compare/, /promotions/, /safety/, /check/, /watch/, /news/ and /search/.
// A route group, so it adds nothing to the URL. Their components and data stay in app/preview-hero/_components
// and _data (private folders: the data pipeline writes there).
export const metadata: Metadata = {
  title: 'Forex Broker Ratings — Cashback, Reviews & Regulation',
  description: `Compare ${roundedCount(listedBrokerCount())} licence-checked forex brokers. Find cashback rebates, check regulation, and read independent in-depth reviews.`,
  robots: { index: true, follow: true },
};

export default function AtlasLayout({ children }: { children: React.ReactNode }) {
  // The site header and footer come from the root layout (SiteChromeWrapper), so pages here
  // render content only.
  return (
    <div className="preview-hero-root relative min-h-screen">
      {children}
    </div>
  );
}
