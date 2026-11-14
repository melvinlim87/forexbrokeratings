'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Award, Flame, ArrowRight, ArrowUpRight, DollarSign, ShieldCheck, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getTopPropFirms } from '@/lib/propfirms';

export default function PropFirmsSpotlight() {
  const topFirms = getTopPropFirms(6);

  return (
    <section className="py-16 bg-slate-900/60 border-y border-slate-800/80">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[13px] font-bold uppercase tracking-wider mb-2">
              <Flame className="h-3.5 w-3.5" /> Funded Trader Programs
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white">
              Featured <span className="bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">Prop Trading Firms</span>
            </h2>
            <p className="text-slate-400 text-sm md:text-base mt-1 max-w-xl">
              Get funded up to $2,000,000. Institutional evaluations, instant funding models, and up to 95% profit splits.
            </p>
          </div>

          <Link href="/prop-firms">
            <Button variant="outline" className="border-amber-500/40 text-amber-400 hover:bg-amber-500/10 gap-2 h-11 px-5">
              Explore All 160+ Prop Firms <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {/* 6 Firm Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {topFirms.map((firm, i) => (
            <motion.div
              key={firm.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="bg-slate-950/80 border border-slate-800 hover:border-amber-500/50 rounded-2xl p-6 transition-all duration-300 hover:shadow-xl hover:shadow-amber-500/10 flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center font-black text-xl text-amber-400 group-hover:scale-105 transition-transform">
                      {firm.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-base text-white group-hover:text-amber-300 transition-colors">
                        {firm.name}
                      </h3>
                      <div className="text-[13px] text-slate-400">{firm.evaluationModel}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-lg">
                    <span className="text-amber-400 text-[13px]">★</span>
                    <span className="text-[13px] font-bold text-amber-400">{firm.rating}</span>
                  </div>
                </div>

                <div className="text-[13px] text-amber-300 font-semibold bg-amber-500/10 rounded-lg px-2.5 py-1 mb-4">
                  {firm.bestFor}
                </div>

                <div className="grid grid-cols-2 gap-2 bg-slate-900 p-2.5 rounded-xl border border-slate-800 text-[13px] mb-4">
                  <div>
                    <span className="text-slate-400 text-[13px]">Profit Split:</span>
                    <div className="font-bold text-emerald-400">{firm.profitSplit}</div>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[13px]">Fee From:</span>
                    <div className="font-bold text-white">${firm.challengeFeeFrom}</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
                <Link href={`/prop-firm/${firm.slug}`}>
                  <Button variant="ghost" className="w-full text-[13px] text-slate-300 hover:text-white hover:bg-slate-800 h-9">
                    Review
                  </Button>
                </Link>
                <Link href={`/prop-firm/${firm.slug}`}>
                  <Button className="w-full text-[13px] font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 h-9">
                    View Challenge
                  </Button>
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
