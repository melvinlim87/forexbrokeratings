// /brokers/regulator/ — hub linking to every regulator landing page.
import LandingHub from '@/components/seo/LandingHub';
import { buildMetadata } from '@/lib/seo';
import { landingData } from '@/lib/landing.mjs';

export const metadata = buildMetadata({
  path: '/brokers/regulator/',
  title: 'Forex Brokers by Regulator: FCA, ASIC, CySEC and More',
  description: "Find forex brokers by regulator. Every licence listed is confirmed on the regulator's own register, with the licensed entity and a link to the entry.",
});

export default function RegulatorHub() {
  const d = landingData();
  return (
    <LandingHub
      path="/brokers/regulator/"
      crumbName="By regulator"
      h1="Forex brokers by regulator"
      intro={`Pick a regulator to see the operating brokers in our registry that hold a licence from it, confirmed on its own register. ${d.eligibleBrokers} brokers qualify.`}
      items={(d.regulators as Array<{ slug: string; short: string; full: string; country: string | null; brokers: unknown[] }>).map((r) => ({
        href: `/brokers/regulator/${r.slug}/`, name: r.short, detail: `${r.full}${r.country ? `, ${r.country}` : ''}`, count: r.brokers.length,
      }))}
      other={{ heading: 'Browse by platform', href: '/brokers/platform/', label: 'Brokers by platform' }}
    />
  );
}
