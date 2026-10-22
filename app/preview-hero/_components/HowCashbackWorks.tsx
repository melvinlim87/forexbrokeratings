'use client';

/**
 * How a rebate works: 4-step interactive diagram.
 *
 * Scroll-linked reveal: as the user scrolls past this section, each step
 * lights up in sequence. Numbers animate in, connecting arrows draw
 * themselves, and the "You get" chip pulses at the end.
 *
 * Pure UI — no data dependencies. Section copy is static.
 */

import { useRef } from 'react';
import { motion, useInView, useScroll, useTransform } from 'framer-motion';
import { UserPlus, LineChart, Banknote, Wallet, ArrowRight, Sparkles } from 'lucide-react';

type Step = {
  icon: typeof UserPlus;
  kicker: string;
  title: string;
  body: string;
  accent: string;
  glow: string;
};

const STEPS: Step[] = [
  {
    icon: UserPlus,
    kicker: 'Step 1',
    title: 'Open an account through a partner link',
    body: 'Pick a broker from our list and open an account through our partner link, so the broker can attribute the signup to us. Not every broker has a link.',
    accent: '#7FA8FF',
    glow: 'rgba(74, 222, 128, 0.35)',
  },
  {
    icon: LineChart,
    kicker: 'Step 2',
    title: 'Trade as you normally would',
    body: "You trade on the broker's own platform. Check the broker's programme terms for any conditions that apply.",
    accent: '#64C8FF',
    glow: 'rgba(34, 211, 238, 0.35)',
  },
  {
    icon: Banknote,
    kicker: 'Step 3',
    title: 'The broker pays a partner commission',
    body: "The broker pays a commission on the volume you trade. How it is calculated and when it is paid depends on the broker's programme.",
    accent: '#8EA4FF',
    glow: 'rgba(142, 164, 255, 0.35)',
  },
  {
    icon: Wallet,
    kicker: 'Step 4',
    title: 'Part of it is returned to you',
    body: "A rebate programme returns part of the broker's partner commission to you. Terms, payment frequency and methods are set by the broker's programme and confirmed when you join.",
    accent: '#FBBF24',
    glow: 'rgba(251, 191, 36, 0.35)',
  },
];

/* ------------------------------------------------------------------
 * Individual step card with InView reveal
 * ------------------------------------------------------------------ */

function StepCard({ step, index }: { step: Step; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });
  const Icon = step.icon;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 28 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
      transition={{ duration: 0.6, delay: index * 0.15, ease: [0.16, 1, 0.3, 1] }}
      className="relative flex-1"
    >
      {/* Floating step number badge */}
      <motion.div
        initial={{ scale: 0, rotate: -12 }}
        animate={isInView ? { scale: 1, rotate: 0 } : { scale: 0, rotate: -12 }}
        transition={{ duration: 0.5, delay: index * 0.15 + 0.1, type: 'spring', stiffness: 220 }}
        className="absolute -left-3 -top-3 z-10 flex h-9 w-9 items-center justify-center rounded-xl font-bold"
        style={{
          background: `linear-gradient(135deg, ${step.accent} 0%, ${step.accent}99 100%)`,
          color: '#02050A',
          boxShadow: `0 0 24px ${step.glow}`,
        }}
      >
        {index + 1}
      </motion.div>

      <div
        className="relative h-full rounded-3xl ph-glass-strong p-6"
        style={{
          boxShadow: isInView ? `0 0 48px ${step.glow}` : 'none',
          transition: 'box-shadow 700ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Background gradient wash */}
        <div
          className="pointer-events-none absolute inset-0 rounded-3xl"
          style={{
            background: `radial-gradient(circle at 80% 0%, ${step.accent}18 0%, transparent 55%)`,
          }}
        />

        {/* Icon */}
        <div className="relative mb-5 flex h-14 w-14 items-center justify-center rounded-2xl" style={{
          background: `linear-gradient(135deg, ${step.accent}22 0%, ${step.accent}08 100%)`,
          border: `1px solid ${step.accent}44`,
        }}>
          <Icon className="h-6 w-6" style={{ color: step.accent }} />
        </div>

        {/* Content */}
        <div className="relative">
          <div className="mb-1 text-[13px] font-semibold" style={{ color: step.accent }}>
            {step.kicker}
          </div>
          <h3 className="mb-3 text-lg font-bold leading-snug" style={{ color: 'var(--ph-text-1)' }}>
            {step.title}
          </h3>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--ph-text-2)' }}>
            {step.body}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------
 * Connecting arrow between steps (desktop only)
 * ------------------------------------------------------------------ */

function ConnectingArrow({ index }: { index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scaleX: 0 }}
      animate={isInView ? { opacity: 1, scaleX: 1 } : { opacity: 0, scaleX: 0 }}
      transition={{ duration: 0.7, delay: index * 0.15 + 0.25, ease: [0.16, 1, 0.3, 1] }}
      style={{ transformOrigin: 'left center' }}
      className="relative hidden h-1 w-16 flex-shrink-0 self-center xl:block"
    >
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.15) 50%, transparent 100%)',
        }}
      />
      <motion.div
        className="absolute -right-1 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full"
        animate={isInView ? { opacity: [0, 1, 1, 0], x: [0, 0, 6, 6] } : {}}
        transition={{ duration: 1.8, delay: index * 0.15 + 0.5, repeat: Infinity, repeatDelay: 2 }}
        style={{ background: '#FFFFFF', boxShadow: '0 0 10px rgba(255,255,255,0.6)' }}
      />
    </motion.div>
  );
}

/* ------------------------------------------------------------------
 * Main section
 * ------------------------------------------------------------------ */

export default function HowCashbackWorks() {
  const containerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  // Progress line fills as the user scrolls through the section
  const progressWidth = useTransform(scrollYProgress, [0.15, 0.7], ['0%', '100%']);

  return (
    <section ref={containerRef} className="relative z-10 mx-auto mt-24 w-full max-w-[1400px] px-6 lg:px-10">
      {/* Section header */}
      <div className="mb-14 text-center">
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] ph-glass" style={{ color: 'var(--ph-text-2)' }}>
          <Sparkles className="h-3 w-3" style={{ color: 'var(--ph-cyan)' }} />
          How it works
        </div>
        <h2 className="mx-auto max-w-3xl text-3xl font-bold tracking-tight md:text-5xl">
          <span className="ph-gradient-text">How a rebate works, </span>
          <span className="ph-gradient-text-brand">step by step.</span>
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-sm md:text-base" style={{ color: 'var(--ph-text-2)' }}>
          A rebate returns part of the commission a broker pays its partners. The amount, the schedule
          and the payment methods differ by broker, so read the programme terms before you join.
        </p>
      </div>

      {/* Progress rail (animated as user scrolls the section) */}
      <div className="relative mx-auto mb-10 hidden h-px max-w-4xl xl:block">
        <div className="absolute inset-0 rounded-full" style={{ background: 'rgba(255,255,255,0.04)' }} />
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{
            width: progressWidth,
            background: 'linear-gradient(90deg, #7FA8FF 0%, #64C8FF 33%, #8EA4FF 66%, #FBBF24 100%)',
            boxShadow: '0 0 16px rgba(74, 222, 128, 0.4)',
          }}
        />
      </div>

      {/* Steps + connecting arrows */}
      <div className="flex flex-col gap-5 xl:flex-row xl:items-stretch xl:gap-0">
        {STEPS.map((step, i) => (
          <div key={step.kicker} className="flex flex-1 xl:flex-[1]">
            <StepCard step={step} index={i} />
            {i < STEPS.length - 1 && <ConnectingArrow index={i} />}
          </div>
        ))}
      </div>

      {/* Bottom summary chip */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.6, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto mt-12 flex w-fit items-center gap-3 rounded-full px-5 py-3 ph-glass-strong"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-full" style={{
          background: 'linear-gradient(135deg, #7FA8FF 0%, #64C8FF 100%)',
          boxShadow: '0 0 24px rgba(74, 222, 128, 0.4)',
        }}>
          <span className="text-[13px] font-bold" style={{ color: '#02050A' }}>✓</span>
        </div>
        <span className="text-sm font-medium" style={{ color: 'var(--ph-text-1)' }}>
          Rebate figures on this site are indicative estimates, not guarantees
        </span>
        <ArrowRight className="h-4 w-4" style={{ color: 'var(--ph-emerald)' }} />
      </motion.div>
    </section>
  );
}
