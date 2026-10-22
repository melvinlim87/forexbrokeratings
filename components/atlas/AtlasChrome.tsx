/**
 * Shared Atlas header and footer for the flagship's console-style pages.
 * Seven tabs, following the competitor teardown (research-v3): review sites keep
 * 5-7; cashback, prop firms and safety are first-class because nobody else
 * offers all three in one place.
 */

import Link from 'next/link';
import siteStats from '@/lib/site-stats.json';

export const NAV: [string, string][] = [
  ['/brokers/', 'Brokers'],
  ['/#calc', 'Cashback'],
  ['/compare/', 'Compare'],
  ['/prop-firms/', 'Prop firms'],
  ['/promotions/', 'Promotions'],
  ['/safety/', 'Safety'],
  ['/methodology/', 'Methodology'],
];

/** Secondary destinations: in the footer and the mobile menu, not the top bar. */
export const MORE: [string, string][] = [
  ['/best/', 'Best brokers'],
  ['/rankings/', 'Rankings'],
  ['/check/', 'Check a website'],
  ['/news/', 'Market news'],
  ['/watch/', 'Broker Watch'],
  ['/guides/how-to-choose/', 'How to choose a broker'],
  ['/blog/', 'Blog'],
];

const longDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export function Mark() {
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
      <circle cx="16" cy="16" r="13" fill="none" stroke="#64C8FF" strokeOpacity=".45" />
      <circle cx="16" cy="16" r="8.5" fill="none" stroke="#64C8FF" strokeDasharray="3 2.4" />
      <circle cx="16" cy="16" r="3.2" fill="#EAF4FF" />
    </svg>
  );
}

export function AtlasHeader({ current, home = false }: { current?: string; home?: boolean }) {
  return (
    <header className="relative z-20 mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-4 md:gap-4 md:px-8">
      <Link href="/" className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-[16px] font-semibold text-atl-ice sm:text-[17px]">
        <Mark />
        Forex Broker Ratings
      </Link>
      <nav aria-label="Main" className="hidden items-center gap-6 text-[15px] text-atl-steel xl:flex">
        {NAV.map(([href, label]) => (
          <Link key={href} href={href} aria-current={current === label ? 'page' : undefined} className={`transition-colors hover:text-atl-ice ${current === label ? 'text-atl-ice' : ''}`}>
            {label}
          </Link>
        ))}
      </nav>
      <div className="flex items-center gap-2">
        {/* Wrapped: .atl-btn sets its own display, which would override `hidden` on the link itself. */}
        <span className="hidden sm:inline-flex">
          <a href={home ? '#atlas-q' : '/#atlas-q'} className="atl-btn whitespace-nowrap">Ask Atlas</a>
        </span>
        <details className="relative xl:hidden">
          <summary className="atl-icon-btn list-none" aria-label="Menu">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </summary>
          <nav aria-label="Mobile" className="atl-panel absolute right-0 top-12 z-30 flex w-56 flex-col p-1.5">
            {[...NAV, ...MORE].map(([href, label]) => <Link key={href} href={href} className="rounded-md px-3 py-2.5 text-[15px] text-atl-ice hover:bg-white/5">{label}</Link>)}
          </nav>
        </details>
      </div>
    </header>
  );
}

export function AtlasFooter() {
  return (
    <footer className="relative z-10 border-t border-atl-line">
      <div className="mx-auto grid max-w-[1100px] gap-6 px-4 py-10 text-[13px] leading-relaxed text-atl-steel md:grid-cols-[1fr_2fr] md:px-8">
        <div>
          <div className="flex items-center gap-2 text-[15px] font-semibold text-atl-ice"><Mark />Forex Broker Ratings</div>
          <nav aria-label="Footer" className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1.5">
            {[...NAV, ...MORE].map(([href, label]) => <Link key={href} href={href} className="hover:text-atl-ice">{label}</Link>)}
          </nav>
        </div>
        <div className="space-y-3">
          <p><span className="text-atl-ice">Risk warning.</span> CFDs are complex instruments and come with a high risk of losing money rapidly due to leverage. Between 70% and 85% of retail investor accounts lose money when trading CFDs. Consider whether you understand how CFDs work and whether you can afford to take the high risk of losing your money.</p>
          <p><span className="text-atl-ice">How we make money.</span> We may earn a commission when you open an account through our links and share part of it back as cashback. That can never buy a place in our rankings, and brokers we flag are never linked. Cashback figures are indicative until confirmed in your account.</p>
          <p>Atlas answers from our verified registry only and is not financial advice. Always confirm a licence on the regulator&apos;s own register before depositing. Registry last checked {longDate(siteStats.checkedAt)}.</p>
        </div>
      </div>
    </footer>
  );
}
