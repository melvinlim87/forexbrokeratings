'use client';

/**
 * One shared, lazily fetched copy of the Atlas registry index for every
 * client component on the page (console, calculators, regulator explorer).
 */

import { useEffect, useState } from 'react';
import type { AtlasIndex } from './engine';

let pending: Promise<AtlasIndex> | null = null;

export function loadAtlasIndex(): Promise<AtlasIndex> {
  if (!pending) {
    pending = fetch('/atlas-index.json', { cache: 'force-cache' })
      .then((r) => {
        if (!r.ok) throw new Error(`atlas-index ${r.status}`);
        return r.json() as Promise<AtlasIndex>;
      })
      .catch((e) => {
        pending = null; // allow a retry on the next request
        throw e;
      });
  }
  return pending;
}

/** Loads the index when the component mounts (or immediately if `eager`). */
export function useAtlasIndex(eager = true) {
  const [idx, setIdx] = useState<AtlasIndex | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (!eager) return;
    let live = true;
    loadAtlasIndex().then((j) => live && setIdx(j)).catch(() => live && setError(true));
    return () => { live = false; };
  }, [eager]);
  return { idx, error };
}

/** True when motion should stay still: reduced-motion, `?reduced=1`, or a low-memory device. */
export function useStill() {
  const [still, setStill] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const params = new URLSearchParams(window.location.search);
    const mem = (navigator as { deviceMemory?: number }).deviceMemory;
    const update = () => setStill(mq.matches || params.get('reduced') === '1' || (typeof mem === 'number' && mem < 4));
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return still;
}

/** Lets any section ask the console a question ("Ask Atlas about this broker"). */
export function askAtlas(question: string) {
  window.dispatchEvent(new CustomEvent('atlas:ask', { detail: question }));
  document.getElementById('atlas-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
