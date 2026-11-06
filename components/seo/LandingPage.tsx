// Plain-markup template for the SEO landing pages /brokers/regulator/{reg}/ and /brokers/platform/{platform}/.
// Server component, no client JS. Uses the Atlas page shell classes (ph-glass, ph-mesh-bg) and nothing else, so the
// design session can restyle it without touching the data.
import Link from 'next/link';
import { brokerPath, comparePath, PATHS } from '@/lib/routes';

export type LandingLicence = { entity: string | null; number: string | null; country: string | null; source: string; checkedAt: string | null; protection: string | null };
export type LandingBroker = {
  slug: string; name: string; rating: number | null; minDeposit: number | null; platforms: string[];
  licences: LandingLicence[]; lastVerified: string | null;
  /** detail mode: what the broker offers for this page's topic, with the source it came from. */
  detail?: string | null; detailSource?: string | null;
};
export type Crumb = { name: string; href: string };

const muted = { color: 'var(--ph-text-2)' } as const;

export default function LandingPage({
  crumbs, h1, intro, brokers, mode, licenceHeading, checkedAt, related, notes,
}: {
  crumbs: Crumb[];
  h1: string;
  intro: string[];
  brokers: LandingBroker[];
  /** regulator: show the licence rows for this regulator; platform: show platforms instead. */
  mode: 'regulator' | 'platform' | 'detail';
  licenceHeading?: string;
  checkedAt: string | null;
  related: Array<{ heading: string; links: Crumb[] }>;
  notes: string[];
}) {
  const topThree = brokers.filter((b) => brokerPath(b.slug)).slice(0, 3).map((b) => b.slug);
  return (
    <div className="relative isolate min-h-screen overflow-hidden">
      <div className="ph-mesh-bg" />
      <div className="relative z-10 mx-auto max-w-[1150px] px-5 pb-24 pt-6 md:px-8">
        <nav aria-label="Breadcrumb" className="mb-8 text-[13px]" style={muted}>
          <ol className="flex flex-wrap items-center gap-1.5">
            <li><Link href="/" className="hover:underline">Home</Link></li>
            {crumbs.map((c, i) => (
              <li key={c.href} className="flex items-center gap-1.5">
                <span aria-hidden>/</span>
                {i === crumbs.length - 1 ? <span aria-current="page">{c.name}</span> : <Link href={c.href} className="hover:underline">{c.name}</Link>}
              </li>
            ))}
          </ol>
        </nav>

        <header className="mb-10 max-w-3xl">
          <h1 className="text-[clamp(1.9rem,4.5vw,3rem)] font-bold leading-[1.1] tracking-[-0.02em]">{h1}</h1>
          {intro.map((p) => <p key={p} className="mt-4 text-[16px] leading-relaxed" style={muted}>{p}</p>)}
          {checkedAt && <p className="mt-3 text-[13px]" style={muted}>Licences last checked against the register: {checkedAt}.</p>}
        </header>

        <section aria-labelledby="list-h" className="mb-12">
          <h2 id="list-h" className="mb-4 text-[22px] font-semibold">{brokers.length} brokers listed</h2>
          <div className="overflow-x-auto rounded-2xl ph-glass">
            <table className="w-full min-w-[640px] border-collapse text-left text-[14px]">
              <thead>
                <tr style={muted}>
                  <th scope="col" className="px-4 py-3 font-medium">Broker</th>
                  <th scope="col" className="px-4 py-3 font-medium">Our rating</th>
                  <th scope="col" className="px-4 py-3 font-medium">Min. deposit</th>
                  <th scope="col" className="px-4 py-3 font-medium">{mode === 'regulator' ? (licenceHeading ?? 'Licensed entity') : mode === 'detail' ? (licenceHeading ?? 'Detail') : 'Platforms'}</th>
                  <th scope="col" className="px-4 py-3 font-medium">Review</th>
                </tr>
              </thead>
              <tbody>
                {brokers.map((b) => {
                  const href = brokerPath(b.slug);
                  return (
                    <tr key={b.slug} className="border-t border-white/10 align-top">
                      <th scope="row" className="px-4 py-3 font-semibold">{href ? <Link href={href} className="hover:underline">{b.name}</Link> : b.name}</th>
                      <td className="px-4 py-3">{b.rating !== null ? `${b.rating.toFixed(1)}/10` : 'Not rated'}</td>
                      <td className="px-4 py-3">{b.minDeposit !== null ? `$${b.minDeposit.toLocaleString('en-US')}` : 'Not stated'}</td>
                      <td className="px-4 py-3">
                        {mode === 'regulator' ? (
                          <ul className="m-0 list-none space-y-1 p-0">
                            {b.licences.map((l) => (
                              <li key={`${l.entity}-${l.number}`}>
                                {l.entity ?? 'Entity not named'}{l.number ? `, ${l.number}` : ''}{' '}
                                <a href={l.source} rel="nofollow noopener noreferrer" target="_blank" className="underline" style={muted}>register entry</a>
                              </li>
                            ))}
                          </ul>
                        ) : mode === 'detail' ? (
                          <>
                            {b.detail ?? ''}{' '}
                            {b.detailSource && <a href={b.detailSource} rel="nofollow noopener noreferrer" target="_blank" className="underline" style={muted}>source</a>}
                          </>
                        ) : b.platforms.join(', ')}
                      </td>
                      <td className="px-4 py-3">{href ? <Link href={href} className="underline">{b.name} review</Link> : null}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {topThree.length >= 2 && (
            <p className="mt-4 text-[14px]" style={muted}>
              Side by side: <Link href={comparePath(...topThree)} className="underline">compare the top {topThree.length} on this page</Link>.
            </p>
          )}
        </section>

        <section aria-labelledby="notes-h" className="mb-12 max-w-3xl">
          <h2 id="notes-h" className="mb-3 text-[22px] font-semibold">How this list is built</h2>
          <ul className="list-disc space-y-2 pl-5 text-[15px] leading-relaxed" style={muted}>
            {notes.map((n) => <li key={n}>{n}</li>)}
            <li>
              Ratings, licence checks and the rules behind them are explained on our <Link href={PATHS.methodology} className="underline">methodology page</Link>.
              Brokers with a regulator warning, a closure or no register-confirmed licence are not listed here; see <Link href={PATHS.watch} className="underline">Broker Watch</Link>.
            </li>
          </ul>
        </section>

        {related.map((r) => (
          <nav key={r.heading} aria-label={r.heading} className="mb-8">
            <h2 className="mb-3 text-[18px] font-semibold">{r.heading}</h2>
            <ul className="flex list-none flex-wrap gap-2 p-0 text-[14px]">
              {r.links.map((l) => (
                <li key={l.href}><Link href={l.href} className="inline-block rounded-full px-3 py-1.5 ph-glass hover:underline">{l.name}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
        <p className="text-[14px]" style={muted}>
          More ways to browse: <Link href="/brokers/country/" className="underline">by country</Link>, <Link href="/brokers/payment/" className="underline">by payment method</Link>, <Link href="/brokers/feature/" className="underline">by feature</Link>.
        </p>
      </div>
    </div>
  );
}
