import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Forex Broker Ratings — Cashback, Reviews & Regulation',
  description: 'Compare 400+ licence-checked forex brokers. Find cashback rebates, check regulation, and read independent in-depth reviews.',
  robots: { index: true, follow: true },
};

export default function PreviewHeroLayout({ children }: { children: React.ReactNode }) {
  // The site header and footer come from the root layout (SiteChromeWrapper), so pages here
  // render content only.
  return (
    <div className="preview-hero-root relative min-h-screen">
      {children}
    </div>
  );
}
