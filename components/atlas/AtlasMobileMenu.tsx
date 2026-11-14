'use client';

/**
 * Mobile and tablet menu for the Atlas header: a full-width sheet under the bar.
 * Closes on navigation, Escape and outside clicks, and returns focus to the button.
 */

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { HeaderAuthPill } from '@/components/auth/HeaderAuthPill';

export default function AtlasMobileMenu({ nav, more, current }: { nav: [string, string][]; more: [string, string][]; current?: string }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => { setOpen(false); }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); } };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panel.current?.contains(t) && !btn.current?.contains(t)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    panel.current?.querySelector<HTMLElement>('a')?.focus();
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onDown); };
  }, [open]);

  return (
    <div className="xl:hidden">
      <button
        ref={btn}
        type="button"
        className="atl-icon-btn"
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        aria-controls="atlas-mobile-menu"
        onClick={() => setOpen((o) => !o)}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open && (
        <div
          ref={panel}
          id="atlas-mobile-menu"
          className="absolute inset-x-0 top-full z-40 border-y border-atl-line bg-[#040A14]/[0.97] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)] backdrop-blur"
        >
          <div className="mx-auto max-w-[1440px] px-4 pt-4 md:hidden">
            <HeaderAuthPill mobile />
          </div>
          <div className="mx-auto grid max-w-[1440px] gap-6 px-4 py-5 sm:grid-cols-2 md:px-8">
            <nav aria-label="Mobile main">
              <ul className="grid">
                {nav.map(([href, label]) => (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={current === label ? 'page' : undefined}
                      className={`flex min-h-[46px] items-center rounded-md px-3 text-[17px] ${current === label ? 'bg-[rgba(100,200,255,0.08)] text-atl-ice' : 'text-[#C3D0DE] hover:bg-white/5 hover:text-atl-ice'}`}
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-label="Mobile more" className="border-t border-atl-line pt-4 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
              <p className="px-3 pb-1 text-[13px] text-atl-steel">More</p>
              <ul className="grid">
                {more.map(([href, label]) => (
                  <li key={href}>
                    <Link href={href} className="flex min-h-[44px] items-center rounded-md px-3 text-[15px] text-[#C3D0DE] hover:bg-white/5 hover:text-atl-ice">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
              <a href="/#atlas-q" className="atl-btn mx-3 mt-3 w-[calc(100%-1.5rem)] sm:hidden">Ask Atlas</a>
            </nav>
          </div>
        </div>
      )}
    </div>
  );
}
