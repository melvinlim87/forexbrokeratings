// /brokers/platform/ — hub linking to every platform landing page.
import LandingHub from '@/components/seo/LandingHub';
import { buildMetadata } from '@/lib/seo';
import { landingData } from '@/lib/landing.mjs';

export const metadata = buildMetadata({
  path: '/brokers/platform/',
  title: 'Forex Brokers by Platform: MT4, MT5, cTrader and More',
  description: 'Find licence-checked forex brokers by trading platform: MetaTrader 4, MetaTrader 5, cTrader and TradingView, with ratings and minimum deposits.',
});

export default function PlatformHub() {
  const d = landingData();
  return (
    <LandingHub
      path="/brokers/platform/"
      crumbName="By platform"
      h1="Forex brokers by trading platform"
      intro="Pick a platform to see the operating brokers that offer it and hold a licence we confirmed on a regulator's own register."
      items={(d.platforms as Array<{ slug: string; name: string; brokers: unknown[] }>).map((p) => ({
        href: `/brokers/platform/${p.slug}/`, name: p.name, detail: 'Platform as listed on each broker profile', count: p.brokers.length,
      }))}
      other={{ heading: 'Browse by regulator', href: '/brokers/regulator/', label: 'Brokers by regulator' }}
    />
  );
}
