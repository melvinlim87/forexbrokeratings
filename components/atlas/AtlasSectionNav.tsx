'use client';

/**
 * Sticky in-page navigation for the long homepage: one row of section links under the console that stays
 * at the top while you read, with the current section marked. It scrolls sideways on phones.
 * Plain anchor links, so it works without JavaScript; a throttled scroll check only adds the "current" mark.
 */

import { useEffect, useRef, useState } from 'react';

export default function AtlasSectionNav({ items }: { items: [string, string][] }) {
  const [current, setCurrent] = useState<string | null>(null);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const els = items.map(([id]) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    if (!els.length) return;
    let raf = 0;
    // The current section is the last heading that has scrolled above 45% of the screen height.
    const update = () => {
      raf = 0;
      let cur: string | null = null;
      for (const el of els) if (el.getBoundingClientRect().top < window.innerHeight * 0.45) cur = el.id;
      setCurrent(cur);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', onScroll); };
  }, [items]);

  // Keep the current link in view inside the sideways-scrolling row (phones).
  useEffect(() => {
    if (!current || !list.current) return;
    const a = list.current.querySelector<HTMLElement>(`a[href="#${current}"]`);
    if (!a) return;
    const box = list.current;
    const left = a.offsetLeft - box.clientWidth / 2 + a.clientWidth / 2;
    box.scrollTo({ left, behavior: 'auto' });
  }, [current]);

  return (
    <nav aria-label="On this page" className="sticky top-0 z-30 border-y border-atl-line bg-[#02050A]/90 backdrop-blur">
      <ul ref={list} className="mx-auto flex max-w-[1100px] gap-1 overflow-x-auto px-2 [scrollbar-width:none] md:px-6" data-overflow-ok>
        {items.map(([id, label]) => {
          const on = current === id;
          return (
            <li key={id} className="shrink-0">
              <a
                href={`#${id}`}
                aria-current={on ? 'location' : undefined}
                className={`relative flex min-h-[44px] items-center whitespace-nowrap px-2.5 text-[14px] transition-colors ${on ? 'text-atl-ice' : 'text-atl-steel hover:text-atl-ice'}`}
              >
                {label}
                {on && <span aria-hidden="true" className="absolute inset-x-2.5 bottom-0 h-0.5 rounded bg-atl-arc" />}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
