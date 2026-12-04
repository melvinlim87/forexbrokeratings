'use client';

/**
 * Sticky section navigation for the broker review page.
 * - Shows only the sections present on this page (checked after mount), in page order.
 * - Marks the section being read (aria-current) and keeps that link in view on the sideways-scrolling row.
 * - Includes soft edge fades and left/right chevron buttons so overflowing tabs are never awkwardly clipped.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function ReviewSectionNav({ sections }: { sections: { id: string; label: string }[] }) {
  const [present, setPresent] = useState<{ id: string; label: string }[] | null>(null);
  const [current, setCurrent] = useState<string | null>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);
  const row = useRef<HTMLUListElement>(null);

  const syncScrollEdges = useCallback(() => {
    const el = row.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 8);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  // Which sections exist (data-driven sections render nothing when empty).
  useEffect(() => {
    const check = () => setPresent(sections.filter((s) => document.getElementById(s.id)));
    check();
    const t = setTimeout(check, 1200);
    return () => clearTimeout(t);
  }, [sections]);

  useEffect(() => {
    syncScrollEdges();
    const el = row.current;
    if (!el) return;
    el.addEventListener('scroll', syncScrollEdges, { passive: true });
    window.addEventListener('resize', syncScrollEdges, { passive: true });
    return () => {
      el.removeEventListener('scroll', syncScrollEdges);
      window.removeEventListener('resize', syncScrollEdges);
    };
  }, [present, syncScrollEdges]);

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

  const scrollBy = (dx: number) => {
    row.current?.scrollBy({ left: dx, behavior: 'smooth' });
  };

  const items = present ?? sections.slice(0, 1);

  return (
    <nav
      aria-label="Sections of this review"
      className="sticky top-0 z-30 -mx-5 mb-7 border-b border-atl-line bg-[#02050A]/92 backdrop-blur-md md:-mx-8"
    >
      <style>{'.preview-hero-root section[id], .preview-hero-root header[id], .preview-hero-root [id].scroll-mt-24 { scroll-margin-top: 64px; }'}</style>
      <div className="relative flex items-center">
        {canLeft && (
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 flex items-center bg-gradient-to-r from-[#02050A] via-[#02050A]/90 to-transparent pl-1.5 pr-4">
            <button
              type="button"
              onClick={() => scrollBy(-220)}
              aria-label="Scroll sections left"
              className="pointer-events-auto inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#0A1324] text-atl-ice shadow hover:border-atl-arc/60"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
        )}

        <ul ref={row} className="no-scrollbar flex min-h-[48px] flex-1 gap-1 overflow-x-auto px-4 md:px-7" data-overflow-ok>
          {items.map((s) => {
            const on = current === s.id;
            return (
              <li key={s.id} className="shrink-0">
                <a
                  href={`#${s.id}`}
                  aria-current={on ? 'location' : undefined}
                  className={`relative flex min-h-[48px] items-center whitespace-nowrap px-3 text-[14px] transition-colors ${on ? 'font-semibold text-atl-ice' : 'text-atl-steel hover:text-atl-ice'}`}
                >
                  {s.label}
                  {on && <span aria-hidden="true" className="absolute inset-x-2.5 bottom-0 h-0.5 rounded bg-atl-arc" />}
                </a>
              </li>
            );
          })}
        </ul>

        {canRight && (
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 flex items-center bg-gradient-to-l from-[#02050A] via-[#02050A]/90 to-transparent pl-4 pr-1.5">
            <button
              type="button"
              onClick={() => scrollBy(220)}
              aria-label="Scroll sections right"
              className="pointer-events-auto inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#0A1324] text-atl-ice shadow hover:border-atl-arc/60"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
