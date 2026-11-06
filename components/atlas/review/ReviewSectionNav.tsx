'use client';

/**
 * Sticky section navigation for the broker review page.
 * - Shows only the sections present on this page (checked after mount), in page order.
 * - Marks the section being read (aria-current) and keeps that link in view on the sideways-scrolling row.
 * - Plain anchor links, so it works without JavaScript; headings get scroll-margin so they land below the bar.
 */

import { useEffect, useRef, useState } from 'react';

export default function ReviewSectionNav({ sections }: { sections: { id: string; label: string }[] }) {
  const [present, setPresent] = useState<{ id: string; label: string }[] | null>(null);
  const [current, setCurrent] = useState<string | null>(null);
  const row = useRef<HTMLUListElement>(null);

  // Which sections exist (data-driven sections render nothing when empty).
  useEffect(() => {
    const check = () => setPresent(sections.filter((s) => document.getElementById(s.id)));
    check();
    // Sections that animate in or load later: check again once the page settles.
    const t = setTimeout(check, 1200);
    return () => clearTimeout(t);
  }, [sections]);

  // The current section: the last one whose top has passed 35% of the screen height.
  useEffect(() => {
    if (!present?.length) return;
    const els = present.map((s) => document.getElementById(s.id)).filter((e): e is HTMLElement => !!e);
    let raf = 0;
    const update = () => {
      raf = 0;
      let cur: string | null = null;
      for (const el of els) if (el.getBoundingClientRect().top < window.innerHeight * 0.35) cur = el.id;
      setCurrent(cur);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll); };
  }, [present]);

  useEffect(() => {
    if (!current || !row.current) return;
    const a = row.current.querySelector<HTMLElement>(`a[href="#${current}"]`);
    if (!a) return;
    row.current.scrollTo({ left: a.offsetLeft - row.current.clientWidth / 2 + a.clientWidth / 2, behavior: 'auto' });
  }, [current]);

  const items = present ?? sections.slice(0, 1);

  return (
    <nav
      aria-label="Sections of this review"
      className="sticky top-0 z-30 -mx-5 mb-7 border-b border-atl-line bg-[#02050A]/90 backdrop-blur md:-mx-8"
    >
      <style>{'.preview-hero-root section[id], .preview-hero-root header[id], .preview-hero-root [id].scroll-mt-24 { scroll-margin-top: 64px; }'}</style>
      <ul ref={row} className="no-scrollbar flex min-h-[48px] gap-1 overflow-x-auto px-3 md:px-6" data-overflow-ok>
        {items.map((s) => {
          const on = current === s.id;
          return (
            <li key={s.id} className="shrink-0">
              <a
                href={`#${s.id}`}
                aria-current={on ? 'location' : undefined}
                className={`relative flex min-h-[48px] items-center whitespace-nowrap px-2.5 text-[14px] transition-colors ${on ? 'text-atl-ice' : 'text-atl-steel hover:text-atl-ice'}`}
              >
                {s.label}
                {on && <span aria-hidden="true" className="absolute inset-x-2.5 bottom-0 h-0.5 rounded bg-atl-arc" />}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
