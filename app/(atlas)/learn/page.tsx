// Learn hub: plain-English guides on checking a licence, how brokers work and staying safe. Every guide
// lists the official pages its facts came from, with the date they were checked.

import type { Metadata } from 'next';
import Link from 'next/link';
import { buildMetadata, itemListLd, webPageLd } from '@/lib/seo';
import { JsonLd } from '@/components/seo/json-ld';
import { allGuides } from '@/content/learn';
import type { LearnGuide } from '@/content/learn/types';

export const metadata: Metadata = buildMetadata({
  path: '/learn/',
  title: 'Learn forex trading: licence checks, basics and safety',
  description: 'Plain-English guides on checking a broker’s licence, how brokers work, leverage, and what to do if you are scammed. Each fact links to an official source.',
});

const TOPICS: { topic: LearnGuide['topic']; blurb: string }[] = [
  { topic: 'Licences', blurb: 'Where each regulator’s public register is, what it shows, and what protection the regime gives you.' },
  { topic: 'Basics', blurb: 'Accounts, costs, execution, leverage, deposits and how cashback works.' },
  { topic: 'Safety', blurb: 'Spot a clone or scam broker, and use the official complaint routes if something goes wrong.' },
  { topic: 'Reference', blurb: 'Short definitions of the terms brokers use.' },
];

export default function LearnHubPage() {
  const guides = allGuides();
  return (
    <div className="atlas-root font-atlas">
      <div className="atl-backdrop" aria-hidden="true" />
      <JsonLd data={[webPageLd('CollectionPage', 'Learn forex trading', '/learn/', 'Plain-English guides on checking a broker licence, how brokers work, leverage and staying safe.'), itemListLd('Learn guides', '/learn/', guides.map((x) => ({ name: x.title, path: `/learn/${x.slug}/` })))]} />
      <div className="relative z-10 mx-auto max-w-[1100px] px-4 pb-24 pt-8 md:px-8 md:pt-12">
        <header className="max-w-3xl">
          <h1 className="font-display text-[40px] font-semibold leading-[1.05] text-atl-ice md:text-[52px]">Learn</h1>
          <p className="mt-4 text-[17px] leading-relaxed text-[#B3C3D6]">
            Guides written for people about to open a forex or CFD account. Regulator facts come from the regulator’s own site,
            and each section shows its sources and the date we checked them. If we could not confirm something, we say so.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/check/" className="atl-btn">Check a broker’s website</Link>
            <Link href="/safety/" className="atl-btn">Safety verdicts</Link>
            <Link
              href="/rebates/"
              className="inline-flex min-h-[42px] items-center justify-center rounded-[10px] border border-[rgba(0,224,164,0.42)] bg-[rgba(0,224,164,0.12)] px-4 py-2 text-[14px] font-semibold text-atl-mint transition-colors hover:bg-[rgba(0,224,164,0.2)]"
            >
              FX Rebate Cashback Portal →
            </Link>
          </div>
        </header>

        {TOPICS.map(({ topic, blurb }) => {
          const list = guides.filter((g) => g.topic === topic);
          if (!list.length) return null;
          return (
            <section key={topic} aria-labelledby={`t-${topic}`} className="mt-14">
              <h2 id={`t-${topic}`} className="font-display text-[28px] font-semibold text-atl-ice">{topic}</h2>
              <p className="mt-1 max-w-2xl text-[14.5px] text-atl-steel">{blurb}</p>
              <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((g) => (
                  <li key={g.slug} className="atl-panel flex flex-col p-5">
                    <h3 className="text-[17px] font-semibold text-atl-ice">{g.title}</h3>
                    <p className="mt-1.5 flex-1 text-[14.5px] leading-relaxed text-atl-steel">{g.summary}</p>
                    <Link href={`/learn/${g.slug}/`} className="atl-link mt-3 inline-flex min-h-[40px] items-center text-[14px]">Read the guide</Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
