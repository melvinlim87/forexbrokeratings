/**
 * "Start here": the four jobs people come with, as plain task cards under the console.
 * Server component, no motion beyond a hover lift; the counts come from the data files.
 */

import Link from 'next/link';
import { ListChecks, ShieldCheck, Columns, BookOpen } from 'lucide-react';

type Card = { href: string; title: string; text: string; cta: string; Icon: typeof ListChecks };

export default function AtlasStartHere({ brokerCount, warnedDomains }: { brokerCount: number; warnedDomains: number }) {
  const cards: Card[] = [
    { href: '/finder/', title: 'Find a broker that fits you', text: 'Six quick questions, then a shortlist of operating brokers with licences we confirmed.', cta: 'Start the finder', Icon: ListChecks },
    { href: '/check/', title: 'Check a broker’s website', text: `Paste a link to compare it with official domains and ${warnedDomains.toLocaleString('en-US')} sites on regulators’ warning lists.`, cta: 'Check a website', Icon: ShieldCheck },
    { href: '/compare/', title: 'Compare side by side', text: `Put up to three brokers or prop firms next to each other, from ${brokerCount.toLocaleString('en-US')} brokers we list: licences, costs and cashback.`, cta: 'Compare brokers', Icon: Columns },
    { href: '/learn/', title: 'Learn before you deposit', text: 'How to check a licence on each regulator’s register, and what protection it gives you.', cta: 'Read the guides', Icon: BookOpen },
  ];
  return (
    <section aria-labelledby="start-title">
      <h2 id="start-title" className="font-display text-[30px] font-semibold leading-tight text-atl-ice">Start here</h2>
      <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ href, title, text, cta, Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="atl-panel group flex h-full flex-col p-5 transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-atl-strong motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-atl-line bg-atl-arc/[0.07] text-atl-arc">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="mt-4 text-[16px] font-semibold leading-snug text-atl-ice">{title}</span>
              <span className="mt-1.5 flex-1 text-[14px] leading-relaxed text-atl-steel">{text}</span>
              <span className="mt-4 text-[14px] text-atl-arc group-hover:underline">{cta}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
