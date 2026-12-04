'use client';

import { useEffect, useState } from 'react';

/** Fixed 3px gradient progress bar tracking article scroll depth. */
export default function ArticleReadingProgress() {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const total = doc.scrollHeight - window.innerHeight;
      if (total <= 0) {
        setPct(0);
        return;
      }
      setPct(Math.max(0, Math.min(100, (window.scrollY / total) * 100)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] bg-transparent"
    >
      <div
        className="h-full bg-gradient-to-r from-[#43D9A3] via-[#64C8FF] to-[#8EA4FF] transition-[width] duration-75"
        style={{ width: `${pct.toFixed(1)}%` }}
      />
    </div>
  );
}
