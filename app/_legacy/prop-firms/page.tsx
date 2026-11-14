import React from 'react';
import { Filter } from 'lucide-react';
import { getPropFirmHeroStats, isPricingChecked } from '@/lib/propfirm-stats';
import { propFirms } from '@/lib/propfirms';
import PropFirmsExplorer from './PropFirmsExplorer';
import type { Metadata } from 'next';

// Every figure below is computed from lib/propfirms-data.json, the hero dataset's
// pricingVerified flags and lib/site-stats.json. See lib/propfirm-stats.ts.
const stats = getPropFirmHeroStats();

export const metadata: Metadata = {
  title: 'Best Prop Trading Firms 2026: Compare Fees, Splits and Rules',
  description: `Compare ${stats.listed} operating prop firms by evaluation fee, profit split, drawdown and payouts. Unchecked prices are marked. Data checked ${stats.checkedDate}.`,
  alternates: { canonical: '/prop-firms' },
};

export default function PropFirmsPage() {

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-24">
      {/* Hero Header */}
      <div className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-b border-slate-800 py-16 px-4">
        <div className="absolute inset-0 pointer-events-none opacity-30">
          <div className="absolute -top-24 left-1/4 w-96 h-96 bg-amber-500/20 rounded-full blur-3xl" />
          <div className="absolute top-1/2 right-1/4 w-80 h-80 bg-orange-600/15 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto max-w-6xl relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-sm font-semibold mb-4">
            <Filter className="h-4 w-4" />
            <span>Operating firms only. Closed and unconfirmed names are left out.</span>
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white tracking-tight mb-4">
            Best <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 bg-clip-text text-transparent">Prop Trading Firms</span> of 2026
          </h1>

          <p className="text-lg md:text-xl text-slate-300 max-w-3xl mx-auto mb-8 font-light">
            Compare evaluation fees, profit splits, drawdown rules and payout terms. Figures for firms whose prices we have not checked on their own site are unconfirmed.
          </p>

          {/* Quick Stat Highlights */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-3xl mx-auto">
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 backdrop-blur-sm">
              <div className="text-2xl font-black text-amber-400">{stats.listed}</div>
              <div className="text-[13px] text-slate-400 font-medium">Operating prop firms listed</div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 backdrop-blur-sm">
              <div className="text-2xl font-black text-emerald-400">{stats.pricingChecked} of {stats.listed}</div>
              <div className="text-[13px] text-slate-400 font-medium">Prices checked on the firm&apos;s own site</div>
            </div>
            {stats.topSplit !== null && (
              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 backdrop-blur-sm">
                <div className="text-2xl font-black text-cyan-400">{stats.topSplit}%</div>
                <div className="text-[13px] text-slate-400 font-medium">
                  Highest profit split recorded{stats.topSplitConditional ? ', with conditions' : ''}
                </div>
              </div>
            )}
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 backdrop-blur-sm">
              <div className="text-2xl font-black text-purple-400">{stats.checkedDate}</div>
              <div className="text-[13px] text-slate-400 font-medium">Data last checked</div>
            </div>
          </div>
        </div>
      </div>

      <PropFirmsExplorer checked={propFirms.filter((f) => isPricingChecked(f.slug)).map((f) => f.slug)} />
    </div>
  );
}
