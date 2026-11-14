'use client';

/**
 * How cashback works: the introducing-broker loop as four steps beside an animated diagram.
 * Ported from FX Rebater's "Where the money actually goes" (components/rebater/HowItFlows.tsx there),
 * restyled for Atlas. All four steps sit on one screen (2 x 2 from 640px); as the reader scrolls, the
 * diagram draws each leg of the loop and the matching step lights up. Reduced motion shows it complete.
 */

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';

const STEPS = [
  {
    title: 'You trade',
    body: 'You open an account with a broker through a partner link and trade as normal. Every lot you trade earns that broker spread or commission.',
  },
  {
    title: 'The broker earns',
    body: 'On each round turn the broker keeps the spread and any commission. Part of that revenue is set aside to pay the partners who introduced the client.',
  },
  {
    title: 'The partner gets a fee',
    body: 'Brokers typically pay introducing partners a fee per lot their referred clients trade. That fee is how Forex Broker Ratings is funded, and it is what any cashback is paid out of.',
  },
  {
    title: 'A share comes back to you',
    body: 'A cashback programme returns part of that fee to you per lot. It is normally paid win or lose and lowers your trading cost, but it never guarantees a profit. Check the terms before you join.',
  },
];

type P = { x: number; y: number };
const NODES: { id: string; label: string; sub: string; c: P }[] = [
  { id: 'you', label: 'You', sub: 'place trades', c: { x: 110, y: 90 } },
  { id: 'broker', label: 'Broker', sub: 'earns spread + fee', c: { x: 490, y: 90 } },
  { id: 'partner', label: 'Partner (us)', sub: 'receives a partner fee', c: { x: 490, y: 370 } },
  { id: 'rebate', label: 'Your account', sub: 'gets the cashback', c: { x: 110, y: 370 } },
];

// Quadratic edges: [P0, control, P1].
const EDGES: { p0: P; c: P; p1: P; label: string; lp: P; rot?: number }[] = [
  { p0: { x: 194, y: 90 }, c: { x: 300, y: 28 }, p1: { x: 406, y: 90 }, label: 'trades', lp: { x: 300, y: 38 } },
  { p0: { x: 490, y: 127 }, c: { x: 566, y: 230 }, p1: { x: 490, y: 333 }, label: 'spread + commission', lp: { x: 538, y: 230 }, rot: 90 },
  { p0: { x: 406, y: 370 }, c: { x: 300, y: 432 }, p1: { x: 194, y: 370 }, label: 'partner fee', lp: { x: 300, y: 424 } },
  { p0: { x: 110, y: 333 }, c: { x: 34, y: 230 }, p1: { x: 110, y: 127 }, label: 'cashback', lp: { x: 62, y: 230 }, rot: -90 },
];

const edgePath = (e: (typeof EDGES)[number]) => `M ${e.p0.x} ${e.p0.y} Q ${e.c.x} ${e.c.y} ${e.p1.x} ${e.p1.y}`;
const quad = (e: (typeof EDGES)[number], t: number): P => {
  const u = 1 - t;
  return { x: u * u * e.p0.x + 2 * u * t * e.c.x + t * t * e.p1.x, y: u * u * e.p0.y + 2 * u * t * e.c.y + t * t * e.p1.y };
};

const START = 0.04;
const SPAN = 0.22;
const stepFor = (v: number) => Math.max(0, Math.min(4, Math.floor((v - START) / SPAN + 0.0001)));

function EdgeLayer({ i, progress, step }: { i: number; progress: MotionValue<number>; step: number }) {
  const e = EDGES[i];
  const local = useTransform(progress, [START + SPAN * i, START + SPAN * (i + 1)], [0, 1], { clamp: true });
  const x = useTransform(local, (t) => quad(e, t).x);
  const y = useTransform(local, (t) => quad(e, t).y);
  const headOpacity = useTransform(local, (t) => (t <= 0.001 || t >= 0.999 ? 0 : 1));
  const d = edgePath(e);
  const lit = step >= i;
  return (
    <g>
      <path d={d} fill="none" stroke="rgba(120,190,255,0.16)" strokeWidth={2} strokeDasharray="4 7" strokeLinecap="round" />
      <motion.path
        d={d}
        fill="none"
        stroke={i === 3 ? '#43D9A3' : '#64C8FF'}
        strokeWidth={4}
        strokeLinecap="round"
        style={{ pathLength: local, filter: `drop-shadow(0 0 7px ${i === 3 ? 'rgba(67,217,163,.7)' : 'rgba(100,200,255,.7)'})` }}
      />
      {/* The travelling head is positioned with a transform, so it works in every browser's SVG. */}
      <motion.g style={{ x, y, opacity: headOpacity }}>
        <circle r={7} fill="#64C8FF" style={{ filter: 'drop-shadow(0 0 8px #64C8FF)' }} />
      </motion.g>
      <text
        x={e.lp.x}
        y={e.lp.y}
        textAnchor="middle"
        dominantBaseline="middle"
        transform={e.rot ? `rotate(${e.rot} ${e.lp.x} ${e.lp.y})` : undefined}
        style={{ fill: lit ? '#EAF4FF' : '#5F7186', transition: 'fill .5s ease' }}
        className="font-display text-[13px] font-semibold"
      >
        {i + 1}. {e.label}
      </text>
    </g>
  );
}

function Diagram({ progress, topRate }: { progress: MotionValue<number>; topRate: number }) {
  const [step, setStep] = useState(() => stepFor(progress.get()));
  useMotionValueEvent(progress, 'change', (v) => setStep(stepFor(v)));
  const done = step >= 4;
  const centerGlow = useTransform(progress, [0.8, 0.96], [0.25, 1], { clamp: true });
  return (
    <svg
      viewBox="0 0 600 460"
      role="img"
      aria-label="Diagram: you trade, the broker earns, the partner receives a fee, and a share comes back to you as cashback"
      className="mx-auto block h-full max-h-full w-full"
    >
      <defs>
        <radialGradient id="atl-flow-core" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#64C8FF" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#64C8FF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <motion.circle cx={300} cy={230} r={150} fill="url(#atl-flow-core)" style={{ opacity: centerGlow }} />
      {EDGES.map((_, i) => <EdgeLayer key={i} i={i} progress={progress} step={step} />)}
      {NODES.map((n, i) => {
        const on = i === 0 || step >= i;
        return (
          <g key={n.id} opacity={on ? 1 : 0.55} style={{ transition: 'opacity .5s ease' }}>
            <rect
              x={n.c.x - 84}
              y={n.c.y - 37}
              width={168}
              height={74}
              rx={18}
              fill={on ? 'rgba(100,200,255,0.08)' : 'rgba(255,255,255,0.03)'}
              stroke={on ? '#64C8FF' : 'rgba(120,190,255,0.22)'}
              strokeWidth={on ? 1.8 : 1}
              style={{ transition: 'all .5s ease' }}
            />
            <text x={n.c.x} y={n.c.y - 6} textAnchor="middle" className="font-display text-[19px] font-bold" style={{ fill: '#EAF4FF' }}>
              {n.label}
            </text>
            <text x={n.c.x} y={n.c.y + 18} textAnchor="middle" className="text-[13.5px]" style={{ fill: '#9FB1C6' }}>
              {n.sub}
            </text>
          </g>
        );
      })}
      <g>
        <circle cx={300} cy={230} r={82} fill="#050B14" stroke={done ? '#43D9A3' : 'rgba(120,190,255,0.22)'} strokeWidth={done ? 2 : 1} style={{ transition: 'stroke .5s ease' }} />
        <text x={300} y={198} textAnchor="middle" className="text-[13.5px]" style={{ fill: '#9FB1C6' }}>every 1 lot, up to</text>
        <text x={300} y={236} textAnchor="middle" className="tnum font-display text-[36px] font-bold" style={{ fill: '#43D9A3' }}>${topRate.toFixed(2)}</text>
        <text x={300} y={261} textAnchor="middle" className="text-[13.5px]" style={{ fill: '#C8D6E6' }}>back to you*</text>
        <text x={300} y={283} textAnchor="middle" className="text-[13px]" style={{ fill: '#8193A8' }}>indicative</text>
      </g>
    </svg>
  );
}

export default function AtlasHowItWorks({ topRate }: { topRate: number }) {
  // The server can't know the reader's motion preference, so the first client render matches the
  // server (animated) and switches after mount; otherwise React reports a hydration mismatch.
  const prefersReduced = useReducedMotion();
  const [reduced, setReduced] = useState(false);
  useEffect(() => { setReduced(!!prefersReduced); }, [prefersReduced]);
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 62%', 'end 78%'] });
  const staticDone = useMotionValue(1);
  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (v) => setActive(Math.max(0, Math.min(3, stepFor(v)))));

  return (
    <section id="how" aria-labelledby="how-title" className="scroll-mt-24">
      <div className="max-w-2xl">
        <p className="text-[14px] text-atl-steel">How cashback works</p>
        <h2 id="how-title" className="mt-2 font-display text-[clamp(2rem,4.5vw,3.2rem)] font-semibold leading-[1.02] text-atl-ice">
          Where the money actually goes
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-atl-steel">
          Follow the four steps round the loop. This is the standard introducing-broker model behind most cashback programmes,
          shown as an illustration, not live data.
        </p>
      </div>

      <div ref={ref} className="relative mt-8 grid gap-6 lg:grid-cols-2 lg:gap-10">
        <div className="self-start lg:sticky lg:top-[88px] lg:order-2">
          <div className="atl-panel relative overflow-hidden p-3 sm:p-5 max-lg:h-[min(42vh,340px)] lg:aspect-[600/480] lg:max-h-[62vh]">
            <span className="absolute left-3 top-3 z-[2] rounded-full border border-atl-line px-2.5 py-0.5 text-[13px] text-atl-steel">Illustration</span>
            <Diagram key={reduced ? 'static' : 'live'} progress={reduced ? staticDone : scrollYProgress} topRate={topRate} />
          </div>
          <p className="mt-2 text-[13px] text-atl-steel">
            *The figure is the highest indicative rate in our data among brokers we don&apos;t flag as risky. It is not a promise or an average.
          </p>
          <div className="mt-4 flex flex-wrap gap-2.5">
            <Link
              href="/rebates/"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-sky-400 px-4 py-2.5 text-[14px] font-bold text-[#030A14]"
            >
              Open FX Cashback Portal →
            </Link>
            <Link href="/ib-programmes/" className="atl-btn">
              Compare IB Rates
            </Link>
          </div>
        </div>

        <ol className="grid content-start gap-4 sm:grid-cols-2 lg:order-1">
          {STEPS.map((s, i) => {
            const on = reduced || i <= active;
            return (
              <li key={s.title} className="flex" aria-current={!reduced && i === active ? 'step' : undefined}>
                <div className={`atl-panel w-full p-5 transition-all duration-500 sm:p-6 ${on ? 'border-atl-arc/40 opacity-100' : 'opacity-80'}`}>
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border font-display text-lg font-bold transition-colors duration-500 ${
                        on ? 'border-atl-arc bg-atl-arc text-[#02050A]' : 'border-atl-line text-atl-steel'
                      }`}
                    >
                      {i + 1}
                    </span>
                    <h3 className="font-display text-xl font-semibold leading-tight text-atl-ice sm:text-2xl">{s.title}</h3>
                  </div>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#B3C3D6]">{s.body}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
