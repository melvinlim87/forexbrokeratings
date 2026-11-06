/**
 * Shared Atlas header and footer for the flagship's console-style pages.
 * Seven tabs, following the competitor teardown (research-v3): review sites keep
 * 5-7; cashback, prop firms and safety are first-class because nobody else
 * offers all three in one place.
 */

import Link from 'next/link';
import siteStats from '@/lib/site-stats.json';
import AtlasMobileMenu from './AtlasMobileMenu';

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
  ['/about/', 'About'],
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
          <Link key={href} href={href} aria-current={current === label ? 'page' : undefined} className={`relative py-2 transition-colors hover:text-atl-ice ${current === label ? 'text-atl-ice after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:rounded after:bg-atl-arc' : ''}`}>
            {label}
          </Link>
        ))}
      </nav>
      <div className="flex items-center gap-2">
        {/* Wrapped: .atl-btn sets its own display, which would override `hidden` on the link itself. */}
        <span className="hidden sm:inline-flex">
          <a href={home ? '#atlas-q' : '/#atlas-q'} className="atl-btn whitespace-nowrap">Ask Atlas</a>
        </span>
        <AtlasMobileMenu nav={NAV} more={MORE} current={current} />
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
          <nav aria-label="Footer" className="mt-4 grid grid-cols-2 gap-x-6">
            {[...NAV, ...MORE].map(([href, label]) => <Link key={href} href={href} className="flex min-h-[36px] items-center text-[14px] hover:text-atl-ice">{label}</Link>)}
          </nav>
        </div>
        <div className="space-y-3">
          <p><span className="text-atl-ice">Risk warning.</span> CFDs are complex instruments and come with a high risk of losing money rapidly due to leverage. Between 70% and 85% of retail investor accounts lose money when trading CFDs. Consider whether you understand how CFDs work and whether you can afford to take the high risk of losing your money.</p>
          <p><span className="text-atl-ice">How we make money.</span> We may earn a commission when you open an account through our links and share part of it back as cashback. That can never buy a place in our rankings, and brokers we flag are never linked. Cashback figures are indicative until confirmed in your account.</p>
          <p>Atlas answers only from our own dataset and is not financial advice. Always confirm a licence on the regulator&apos;s own register before depositing. Registry last checked {longDate(siteStats.checkedAt)}.</p>
        </div>
      </div>
    </footer>
  );
}
