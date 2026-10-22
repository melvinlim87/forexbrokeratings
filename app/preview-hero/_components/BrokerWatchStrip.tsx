'use client';

/**
 * Homepage "Broker Watch" strip — the latest closures, deals and regulator
 * warnings. Content comes from the small generated watch-feed.json so the
 * homepage never ships the full broker dataset.
 *
 * Motion: a slow marquee that pauses on hover/focus and is replaced by a
 * plain scrollable row when the user prefers reduced motion.
 */

import Link from 'next/link';
import { useReducedMotion } from 'framer-motion';
import { ArrowRight, Radio } from 'lucide-react';
import feed from '../_data/generated/watch-feed.json';
import { brokerPath } from '@/lib/routes';

const TONE: Record<string, { color: string; label: string }> = {
  flagged_scam: { color: '#F87171', label: 'Warning' },
  ceased: { color: '#F87171', label: 'Closed' },
  acquired: { color: '#FFB347', label: 'Deal' },
  rebranded: { color: '#FFB347', label: 'Rebrand' },
  'no-new-clients': { color: '#FFB347', label: 'Closed to new clients' },
  operating: { color: '#64C8FF', label: 'Licence change' },
};

type Item = { slug: string; name: string; when: string; status: string; headline: string };

function Card({ item }: { item: Item }) {
  const tone = TONE[item.status] ?? TONE.operating;
  return (
    <Link
      href={(brokerPath(item.slug) ?? '/brokers/')}
      className="ph-focus-ring group flex w-[300px] shrink-0 flex-col gap-2 rounded-2xl p-4 ph-glass transition-transform hover:-translate-y-0.5 md:w-[340px]"
      style={{ borderTop: `2px solid ${tone.color}` }}
    >
      <div className="flex items-center justify-between gap-2 text-[12px] font-semibold uppercase tracking-[0.12em]">
        <span style={{ color: tone.color }}>{tone.label}</span>
        <span style={{ color: 'var(--ph-text-3)' }}>{item.when}</span>
      </div>
      <div className="text-[15px] font-semibold" style={{ color: 'var(--ph-text-1)' }}>{item.name}</div>
      <p className="text-[13.5px] leading-snug" style={{ color: 'var(--ph-text-2)' }}>{item.headline}</p>
    </Link>
  );
}

export default function BrokerWatchStrip() {
  const reduce = useReducedMotion();
  const items = (feed as { items: Item[] }).items;
  if (!items.length) return null;

  return (
    <section className="relative z-10 mx-auto mt-20 w-full max-w-[1400px] px-6 lg:px-10" aria-labelledby="broker-watch-title">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] uppercase tracking-[0.14em] ph-glass" style={{ color: 'var(--ph-text-2)' }}>
            <Radio className="h-3.5 w-3.5" style={{ color: '#F87171' }} /> Broker Watch
          </div>
          <h2 id="broker-watch-title" className="text-3xl font-bold tracking-tight md:text-5xl">
            <span className="ph-gradient-text">What changed </span>
            <span className="ph-gradient-text-brand">this year.</span>
          </h2>
          <p className="mt-3 max-w-xl text-sm md:text-base" style={{ color: 'var(--ph-text-2)' }}>
            Closures, take-overs and regulator warnings we found while re-checking every licence. Firms that closed or were
            flagged are already out of our rankings.
          </p>
        </div>
        <Link href="/watch/" className="ph-focus-ring inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[14px] font-semibold ph-glass-strong" style={{ color: 'var(--ph-text-1)' }}>
          Full Broker Watch <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {reduce ? (
        <div className="-mx-6 flex gap-4 overflow-x-auto px-6 pb-4 scrollbar-hide lg:-mx-10 lg:px-10">
          {items.map((it) => <Card key={it.slug} item={it} />)}
        </div>
      ) : (
        <div className="ph-watch-marquee -mx-6 overflow-hidden pb-4 lg:-mx-10" style={{ maskImage: 'linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent)' }}>
          <div className="ph-watch-track flex w-max gap-4 px-6 lg:px-10">
            {[...items, ...items].map((it, i) => (
              <div key={`${it.slug}-${i}`} aria-hidden={i >= items.length || undefined}>
                <Card item={it} />
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`
        .ph-watch-track { animation: ph-watch-scroll 70s linear infinite; }
        .ph-watch-marquee:hover .ph-watch-track,
        .ph-watch-marquee:focus-within .ph-watch-track { animation-play-state: paused; }
        @keyframes ph-watch-scroll { from { transform: translateX(0); } to { transform: translateX(-50%); } }
      `}</style>
    </section>
  );
}
