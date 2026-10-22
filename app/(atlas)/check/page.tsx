// Check a website: clone and look-alike detection for forex broker and prop-firm domains.

import type { Metadata } from 'next';
import Link from 'next/link';
import SiteChecker from '@/components/atlas/SiteChecker';
import ScamRadar from '@/components/atlas/ScamRadar';
import { getRadarSummary } from '@/lib/radar-feed';

export const metadata: Metadata = {
  title: 'Is This Forex Broker Website Real? Check for Clones and Fake Sites',
  description: 'Paste a broker or prop-firm website to see whether it is the firm’s confirmed domain, a clone named by a regulator, a site on the FCA, ASIC or CONSOB warning lists, or a look-alike. Free, instant, with sources.',
  alternates: { canonical: '/check/' },
  robots: { index: true, follow: true },
};

const TIPS: [string, string][] = [
  ['Type the address yourself', 'Clone sites spread through ads, social media and messages from "account managers". Go to the official domain directly or from the regulator’s register.'],
  ['Compare it with the register', 'Every licensed firm lists its websites with its regulator. If the domain you’re on isn’t there, treat it as unconfirmed.'],
  ['Watch for small changes', 'Extra words (-trade, -vip, -pro), swapped letters, a zero for an O, or a different ending such as .net or .cc are the classic clone tricks.'],
  ['Never pay a stranger to withdraw', 'Fees demanded before a withdrawal, or "recovery services" offering to get money back, are scams in themselves.'],
];

// Mirrors the verdicts in lib/site-check.mjs, most specific first. Colour = meaning.
const VERDICTS: [string, string, string][] = [
  ['Official', 'text-atl-mint', 'A domain we confirmed as the firm’s own site. The firm’s licence status and our safety verdict on it still apply, and any regulator notice about the site itself is shown.'],
  ['Clone', 'text-atl-red', 'A regulator named this domain as impersonating the firm, or put a domain spelling the firm’s brand on its warning list. The result links to the warning.'],
  ['Flagged', 'text-atl-red', 'The domain appears in a regulator warning or in the evidence behind our safety verdicts.'],
  ['Regulator warning', 'text-atl-red', 'The domain is on a regulator’s own warning list, such as the FCA’s or ASIC’s. We show the regulator, the date and a link.'],
  ['Look-alike', 'text-atl-amber', 'It spells or closely misspells a known firm’s name but isn’t one of that firm’s confirmed domains.'],
  ['Not in our registry', 'text-atl-ice', 'We have no record of the domain. That doesn’t make it safe: check the regulator’s register before you deposit.'],
];

export default function CheckPage() {
  const radar = getRadarSummary();
  return (
    <div className="atlas-root font-atlas">
      <div className="atl-backdrop" aria-hidden="true" />
      <div className="relative z-10 mx-auto max-w-[900px] px-4 pb-24 pt-8 md:px-8">
        <header>
          <p className="text-[14px] text-atl-steel">Safety tools</p>
          <h1 className="mt-2 font-display text-[clamp(2.3rem,6vw,3.8rem)] font-semibold leading-[1.03] text-atl-ice">Check a website before you deposit</h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-[#B3C3D6]">
            Paste a link. We compare it with the official domains of every firm in our registry, the clone sites regulators have named,
            the sites on regulators&apos; own warning lists, and the domains in our safety investigation.
          </p>
        </header>
        <section aria-label="Website checker" className="mt-8">
          <SiteChecker />
        </section>
        <section aria-labelledby="radar-title" className="mt-16 border-t border-atl-line pt-10">
          <h2 id="radar-title" className="font-display text-[28px] font-semibold text-atl-ice">What regulators flagged lately</h2>
          <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-atl-steel">
            The scam radar shows every warning from the last {radar.windowDays} days on the regulator lists we check, plus Broker Watch
            closures and takeovers. The newest sit nearest the centre; hover or tap a blip for the record and its source.
          </p>
          <div className="mt-6">
            <ScamRadar summary={radar} />
          </div>
        </section>
        <section aria-labelledby="verdicts-title" className="mt-16 border-t border-atl-line pt-10">
          <h2 id="verdicts-title" className="font-display text-[28px] font-semibold text-atl-ice">What the results mean</h2>
          <dl className="mt-5 grid gap-5 sm:grid-cols-2">
            {VERDICTS.map(([t, c, d]) => (
              <div key={t}>
                <dt className={`text-[16px] font-semibold ${c}`}>{t}</dt>
                <dd className="mt-1.5 text-[14px] leading-relaxed text-atl-steel">{d}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section aria-labelledby="tips-title" className="mt-16 border-t border-atl-line pt-10">
          <h2 id="tips-title" className="font-display text-[28px] font-semibold text-atl-ice">How clone sites catch people</h2>
          <ol className="mt-5 grid gap-6 sm:grid-cols-2">
            {TIPS.map(([t, d], i) => (
              <li key={t}>
                <span className="tnum text-[13px] text-atl-arc">{i + 1}</span>
                <h3 className="mt-1 text-[16px] font-semibold text-atl-ice">{t}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-atl-steel">{d}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-[14px] text-atl-steel">
            A site we don&apos;t recognise isn&apos;t automatically a scam, and a real site doesn&apos;t make a firm safe. See{' '}
            <Link href="/safety/" className="atl-link">why some brokers rate low</Link> for the evidence behind our verdicts.
          </p>
        </section>
      </div>
    </div>
  );
}
