'use client';

/**
 * Free-membership wall for a section ("registration wall", like a metered news site, but free).
 *
 * Guests see the opening of the content, faded, then a reveal card. The full content stays in the
 * HTML inside `.member-only` so search engines can index it; pages declare that with
 * `isAccessibleForFree: false` + `hasPart.cssSelector: '.member-only'` structured data (Google's
 * paywalled-content guidance, see lib/paywall.ts), so it is not treated as cloaking.
 *
 * Phase 2 (cloud data): sensitive sections load from the API only for signed-in members, which turns
 * this soft wall into a hard one without changing the UI.
 */

import type { ReactNode } from 'react';
import { useBrokerAuth } from '@/lib/auth-context';

export default function MemberGate({
  children,
  title = 'Read the rest, free',
  teaser,
  previewHeight = 240,
  className = '',
}: {
  children: ReactNode;
  title?: string;
  teaser?: ReactNode;
  previewHeight?: number;
  className?: string;
}) {
  const { isAuthenticated, openAuthModal } = useBrokerAuth();
  if (isAuthenticated) return <>{children}</>;
  return (
    <div className={`relative ${className}`}>
      <div ref={(el) => el?.setAttribute('inert', '')} className="member-only relative overflow-hidden" style={{ maxHeight: previewHeight }} aria-hidden="true">
        {children}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40" style={{ background: 'linear-gradient(180deg, rgba(2,5,10,0) 0%, rgba(2,5,10,0.92) 70%, #02050A 100%)' }} />
      </div>
      <div className="relative z-10 -mt-10 rounded-[12px] border border-[rgba(120,190,255,0.22)] bg-[#06101C]/95 p-5 font-atlas backdrop-blur sm:p-6">
        <h3 className="font-display text-[24px] font-semibold leading-tight text-[#EAF4FF]">{title}</h3>
        {teaser && <div className="mt-1.5 text-[14.5px] leading-relaxed text-[#B3C3D6]">{teaser}</div>}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => openAuthModal('reveal')} className="inline-flex h-11 items-center rounded-lg bg-[#64C8FF] px-5 text-[15px] font-semibold text-[#02050A]">
            Create free account
          </button>
          <button type="button" onClick={() => openAuthModal('reveal')} className="inline-flex h-11 items-center rounded-lg border border-[rgba(100,200,255,0.45)] px-4 text-[14.5px] font-semibold text-[#EAF4FF] hover:bg-[rgba(100,200,255,0.08)]">
            Sign in
          </button>
          <span className="text-[13px] text-[#8193A8]">Free for good. No card needed.</span>
        </div>
      </div>
    </div>
  );
}
