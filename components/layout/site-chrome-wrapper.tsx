'use client';

/**
 * One site chrome for every page: the Atlas header and footer.
 * Pages no longer render their own header/footer; the active tab follows the URL.
 * (The older trust bar, sticky bottom bar and exit-intent popup were retired with the
 * redesign: stale copy, and they collided with the Atlas AI launcher.)
 */

import React from 'react';
import { usePathname } from 'next/navigation';
import { AtlasFooter, AtlasHeader } from '@/components/atlas/AtlasChrome';

interface SiteChromeWrapperProps {
  children: React.ReactNode;
  // Kept for compatibility with app/layout.tsx; no longer rendered.
  stickyTrustBar?: React.ReactNode;
  stickyBottomCTA?: React.ReactNode;
  marketTicker?: React.ReactNode;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  exitIntent?: React.ReactNode;
}

const TABS: [RegExp, string][] = [
  [/^\/(brokers|best|rankings|top-10|category|country|singapore)/, 'Brokers'],
  [/^\/compare/, 'Compare'],
  [/^\/prop-firms/, 'Prop firms'],
  [/^\/promotions/, 'Promotions'],
  [/^\/(safety|check|watch)/, 'Safety'],
  [/^\/methodology/, 'Methodology'],
];

// The Atlas pages (app/(atlas)) use the dark shell.
const ATLAS = /^\/(brokers|prop-firms|compare|promotions|safety|check|watch|news|search|about)(\/|$)/;

export default function SiteChromeWrapper({ children }: SiteChromeWrapperProps) {
  const pathname = usePathname() || '/';
  const current = TABS.find(([re]) => re.test(pathname))?.[1];
  const dark = pathname === '/' || ATLAS.test(pathname);

  return (
    <div className={`flex min-h-screen flex-col ${dark ? 'preview-hero-shell bg-[#02050A] text-slate-100' : ''}`}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-sky-500 focus:px-4 focus:py-2 focus:text-black focus:outline-none"
      >
        Skip to main content
      </a>
      <div className="relative z-30 bg-[#02050A] font-atlas">
        <AtlasHeader current={current} home={pathname === '/'} />
      </div>
      <main id="main-content" className="flex-1">{children}</main>
      <div className="bg-[#02050A] font-atlas">
        <AtlasFooter />
      </div>
    </div>
  );
}
