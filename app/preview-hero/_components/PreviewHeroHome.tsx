'use client';

import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import { Shield } from 'lucide-react';
import { LIVE_STATS } from '../_data/entities';

// All interactive pieces load client-side (they use framer-motion and/or WebGL).
const CashbackCalculator = dynamic(() => import('./CashbackCalculator'), { ssr: false });
const GlobeStage = dynamic(() => import('./GlobeStage'), { ssr: false });
const InlineStats = dynamic(() => import('./InlineStats'), { ssr: false });
const TopRebateRates = dynamic(() => import('./TopRebateRates'), { ssr: false });
const TopPropFirms = dynamic(() => import('./TopPropFirms'), { ssr: false });
const HowCashbackWorks = dynamic(() => import('./HowCashbackWorks'), { ssr: false });
const DeepResearch = dynamic(() => import('./DeepResearch'), { ssr: false });
const BrokerWatchStrip = dynamic(() => import('./BrokerWatchStrip'), { ssr: false });

export default function PreviewHeroHome() {
  return (
    <div className="relative isolate overflow-hidden">
      {/* Layered backgrounds */}
      <div className="ph-mesh-bg" />

      {/* Hero — 2 column on desktop: left = text+calculator, right = globe+stats */}
      <section className="relative z-10 mx-auto grid w-full max-w-[1300px] grid-cols-1 items-start gap-8 px-4 pb-10 pt-1 md:px-6 md:gap-10 md:pt-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-10 lg:px-8 lg:pt-6">
        {/* LEFT — eyebrow, headline, tagline, calculator, regulators */}
        <div className="relative z-20 flex flex-col gap-5 md:gap-6 lg:order-1">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-[13px] uppercase tracking-[0.14em] ph-glass"
            style={{ color: 'var(--ph-text-2)' }}
          >
            <Shield className="h-3.5 w-3.5" style={{ color: 'var(--ph-emerald)' }} />
            <span>Licences checked across {LIVE_STATS.jurisdictionsCovered} regulators</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            className="text-[clamp(1.75rem,4.2vw,3.25rem)] font-bold leading-[1.08] tracking-[-0.025em]"
          >
            <span className="ph-gradient-text">Earn cashback on every</span>{' '}
            <span className="ph-gradient-text-brand">trade you already make.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-xl text-[15px] leading-[1.65] md:text-[17px] md:leading-[1.6]"
            style={{ color: 'var(--ph-text-2)' }}
          >
            Pick any broker or prop firm in our database and estimate what you&apos;d earn
            back — indicative rates, no signup needed. {LIVE_STATS.brokerCount} active brokers,{' '}
            {LIVE_STATS.propFirmCount} prop firms, closed and flagged firms filtered out.
          </motion.p>

          <motion.div
            id="calculator"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            <CashbackCalculator />
          </motion.div>

          {/* Regulator logos row */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-semibold uppercase tracking-[0.16em]"
            style={{ color: 'var(--ph-text-3)' }}
          >
            <span style={{ color: 'var(--ph-text-2)' }}>Licences we check include</span>
            <span>FCA</span>
            <span>ASIC</span>
            <span>CySEC</span>
            <span>NFA</span>
            <span>FINMA</span>
            <span>BaFin</span>
            <span>MAS</span>
            <span>SFC</span>
          </motion.div>
        </div>

        {/* RIGHT — globe on top, inline stats below. Mobile: appears before the calculator via order-first on container */}
        <div className="relative z-10 flex flex-col gap-4 lg:order-2 lg:sticky lg:top-6">
          {/* Globe container */}
          <div className="relative min-h-[320px] sm:min-h-[420px] lg:min-h-[520px]">
            <div className="absolute inset-0">
              <GlobeStage />
            </div>
          </div>
          {/* Inline stats card directly under the globe, same column */}
          <InlineStats />
        </div>
      </section>

      {/* Top rebate rates carousel */}
      <TopRebateRates />

      {/* Top prop firms carousel */}
      <TopPropFirms />

      {/* Broker Watch — closures, deals, regulator warnings */}
      <BrokerWatchStrip />

      {/* How cashback works — 4-step diagram */}
      <HowCashbackWorks />

      {/* Deep research — corpus moat section */}
      <DeepResearch />

      {/* Disclosures (the site footer carries the links) */}
      <footer
        className="relative z-10 mx-auto mt-24 w-full max-w-6xl border-t px-6 py-8 text-[13px] leading-relaxed"
        style={{ borderColor: 'var(--ph-border-subtle)', color: 'var(--ph-text-3)' }}
      >
        <p className="mb-3">
          <strong style={{ color: 'var(--ph-text-2)' }}>Risk warning:</strong> CFDs are complex instruments and come
          with a high risk of losing money rapidly due to leverage. Between 70% and 85% of retail investor accounts
          lose money when trading CFDs. Consider whether you understand how CFDs work and whether you can afford to
          take the high risk of losing your money.
        </p>
        <p className="mb-3">
          <strong style={{ color: 'var(--ph-text-2)' }}>Affiliate disclosure:</strong> we may earn a commission when you
          open an account through our links, and we share part of it back as cashback. Cashback and prop-firm discount
          figures are indicative until confirmed in your account. Rankings are editorial and are not paid placements.
        </p>
        <p>
          Nothing on this site is financial advice. Regulatory data is checked against public registers and firms&apos;
          own disclosures; last check {LIVE_STATS.latestCheck}. Always confirm a firm&apos;s licence on the
          regulator&apos;s own register before depositing.
        </p>
      </footer>
    </div>
  );
}
