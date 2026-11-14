'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ArrowUpRight, SlidersHorizontal } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { propFirms } from '@/lib/propfirms';

/** `checked`: slugs whose price list we checked on the firm's own site; others show "Not checked yet" in place of their fee, capital and split. */
export default function PropFirmsExplorer({ checked = [] }: { checked?: string[] }) {
  const checkedSet = useMemo(() => new Set(checked), [checked]);
  const [search, setSearch] = useState('');
  const [selectedEval, setSelectedEval] = useState<string>('all');
  const [selectedSplit, setSelectedSplit] = useState<string>('all');
  const [selectedPlatform, setSelectedPlatform] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'rating' | 'split' | 'fee' | 'reviews'>('rating');

  const evalOptions = ['all', '1-Step', '2-Step', 'Instant Funding'];
  const splitOptions = ['all', '90%', '85%', '80%'];
  const platformOptions = ['all', 'MT5', 'MT4', 'cTrader', 'DXtrade'];

  const filteredFirms = useMemo(() => {
    return propFirms
      .filter((firm) => {
        const matchesSearch =
          firm.name.toLowerCase().includes(search.toLowerCase()) ||
          firm.bestFor.toLowerCase().includes(search.toLowerCase()) ||
          firm.description.toLowerCase().includes(search.toLowerCase());

        const matchesEval =
          selectedEval === 'all' ||
          (selectedEval === '1-Step' && firm.evaluationModel.includes('1-Step')) ||
          (selectedEval === '2-Step' && firm.evaluationModel.includes('2-Step')) ||
          (selectedEval === 'Instant Funding' && firm.evaluationModel.includes('Instant'));

        // Unchecked firms show no split on the card, so the split filter can't match them either.
        const matchesSplit =
          selectedSplit === 'all' || (checkedSet.has(firm.slug) && firm.profitSplit.includes(selectedSplit));

        const matchesPlatform =
          selectedPlatform === 'all' ||
          firm.platforms.some((p) => p.toLowerCase().includes(selectedPlatform.toLowerCase()));

        return matchesSearch && matchesEval && matchesSplit && matchesPlatform;
      })
      .sort((a, b) => {
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'fee') {
          // Unchecked prices sort last: an old figure shouldn't win "cheapest".
          const ca = checkedSet.has(a.slug);
          const cb = checkedSet.has(b.slug);
          if (ca !== cb) return ca ? -1 : 1;
          return a.challengeFeeFrom - b.challengeFeeFrom;
        }
        if (sortBy === 'reviews') return parseInt(b.reviews.replace(/,/g, '')) - parseInt(a.reviews.replace(/,/g, ''));
        return 0;
      });
  }, [search, selectedEval, selectedSplit, selectedPlatform, sortBy, checkedSet]);

  return (
      <div className="container mx-auto max-w-7xl px-4 pt-10">
        {/* Controls Bar */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 md:p-6 mb-8 shadow-xl">
          <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <Input
                type="text"
                placeholder="Search by firm name, model, platform (e.g. FTMO, The5ers, MT5)..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-11 bg-slate-950 border-slate-800 text-white placeholder:text-slate-500 rounded-xl h-12 text-base"
              />
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                <span className="text-[13px] font-semibold text-slate-400 px-2">Model:</span>
                {evalOptions.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setSelectedEval(opt)}
                    className={`px-3 py-1.5 rounded-lg text-[13px] font-medium transition ${
                      selectedEval === opt
                        ? 'bg-amber-500 text-slate-950 font-bold shadow'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800'
                    }`}
                  >
                    {opt === 'all' ? 'All Models' : opt}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                <span className="text-[13px] font-semibold text-slate-400 px-2">Split:</span>
                {splitOptions.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setSelectedSplit(opt)}
                    className={`px-3 py-1.5 rounded-lg text-[13px] font-medium transition ${
                      selectedSplit === opt
                        ? 'bg-amber-500 text-slate-950 font-bold shadow'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800'
                    }`}
                  >
                    {opt === 'all' ? 'All Splits' : opt}
                  </button>
                ))}
              </div>

              {/* Sort Selector */}
              <div className="flex items-center gap-1 bg-slate-950 px-3 py-2 rounded-xl border border-slate-800 text-[13px]">
                <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400 mr-1" />
                <span className="text-slate-400">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-transparent text-amber-400 font-semibold focus:outline-none cursor-pointer"
                >
                  <option value="rating" className="bg-slate-900 text-white">Top Rated</option>
                  <option value="fee" className="bg-slate-900 text-white">Lowest Challenge Fee</option>
                  <option value="reviews" className="bg-slate-900 text-white">Most Reviewed</option>
                </select>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 flex justify-between items-center text-[13px] text-slate-400">
            <div>
              Showing <span className="font-bold text-amber-400">{filteredFirms.length}</span> of {propFirms.length} Prop Trading Firms
            </div>
            {(search || selectedEval !== 'all' || selectedSplit !== 'all' || selectedPlatform !== 'all') && (
              <button
                onClick={() => {
                  setSearch('');
                  setSelectedEval('all');
                  setSelectedSplit('all');
                  setSelectedPlatform('all');
                }}
                className="text-amber-400 hover:underline font-semibold"
              >
                Reset All Filters
              </button>
            )}
          </div>
        </div>

        {/* Prop Firm Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {filteredFirms.map((firm, idx) => (
              <motion.div
                key={firm.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3, delay: Math.min(idx * 0.03, 0.3) }}
                className="bg-slate-900/90 border border-slate-800 hover:border-amber-500/50 rounded-2xl p-6 transition-all duration-300 hover:shadow-2xl hover:shadow-amber-500/10 flex flex-col justify-between group"
              >
                <div>
                  {/* Top Row: Icon, Name, Rating */}
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-600/20 border border-amber-500/30 flex items-center justify-center font-black text-xl text-amber-400 group-hover:scale-105 transition-transform">
                        {firm.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-bold text-lg text-white group-hover:text-amber-300 transition-colors">
                          {firm.name}
                        </h3>
                        <div className="text-[13px] text-slate-400 mt-0.5">
                          Est. {firm.founded}{firm.headquarters ? `, ${firm.headquarters}` : ''}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end">
                      <div className="flex items-center gap-1 bg-amber-500/15 border border-amber-500/30 px-2.5 py-1 rounded-xl">
                        <span className="text-amber-400 text-[13px]">★</span>
                        <span className="text-sm font-bold text-amber-400">{firm.rating}</span>
                      </div>
                      <span className="text-[13px] text-slate-400 mt-1">({firm.reviews} reviews)</span>
                    </div>
                  </div>

                  {/* Best For Tagline */}
                  <div className="text-[13px] font-semibold text-amber-400/90 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-1.5 mb-4">
                    {firm.bestFor}
                  </div>

                  {/* Key Metrics Grid */}
                  <div className="grid grid-cols-2 gap-2 mb-4 bg-slate-950/80 p-3 rounded-xl border border-slate-800/80 text-[13px]">
                    <div>
                      <div className="text-slate-400 text-[13px]">Profit Split</div>
                      <div className="font-bold text-emerald-400 text-sm mt-0.5">{checkedSet.has(firm.slug) ? firm.profitSplit : <span className="font-normal text-slate-500">Not checked yet</span>}</div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-[13px]">Challenge From</div>
                      <div className="font-bold text-white text-sm mt-0.5">{checkedSet.has(firm.slug) ? `$${firm.challengeFeeFrom}` : <span className="font-normal text-slate-500">Not checked yet</span>}</div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-[13px]">Evaluation Model</div>
                      <div className="font-semibold text-slate-200 truncate mt-0.5">{firm.evaluationModel}</div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-[13px]">Max Capital</div>
                      <div className="font-semibold text-slate-200 mt-0.5">{checkedSet.has(firm.slug) ? firm.maxFunding : <span className="font-normal text-slate-500">Not checked yet</span>}</div>
                    </div>
                  </div>

                  {!checkedSet.has(firm.slug) && (
                    <p
                      className="-mt-2 mb-4 text-[13px] text-slate-500"
                      title="We have not checked this firm's price list on its own site, so its fee, capital and profit split are left blank."
                    >
                      Prices not checked
                    </p>
                  )}

                  {/* Drawdown & Payout Details */}
                  <div className="space-y-1.5 text-[13px] text-slate-300 mb-4">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Drawdown Rules:</span>
                      <span className="font-medium text-slate-200">{firm.drawdownRule}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Payout Speed:</span>
                      <span className="font-medium text-slate-200">{firm.payoutSpeed}</span>
                    </div>
                  </div>

                  {/* Platforms */}
                  <div className="flex flex-wrap gap-1 mb-5">
                    {firm.platforms.slice(0, 4).map((p) => (
                      <span
                        key={p}
                        className="text-[13px] font-medium px-2 py-0.5 bg-slate-800 text-slate-300 rounded-md border border-slate-700"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Card Action Buttons */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800">
                  <Link href={`/prop-firm/${firm.slug}`}>
                    <Button
                      variant="outline"
                      className="w-full text-[13px] font-semibold border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-slate-200 h-10"
                    >
                      Read Review
                    </Button>
                  </Link>
                  <a
                    href={`https://www.google.com/search?q=${encodeURIComponent(firm.name + ' prop firm official website')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button className="w-full text-[13px] font-bold bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 h-10 shadow-md shadow-amber-500/20">
                      Get Funded <ArrowUpRight className="h-3.5 w-3.5 ml-1" />
                    </Button>
                  </a>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {filteredFirms.length === 0 && (
          <div className="text-center py-16 bg-slate-900 rounded-2xl border border-slate-800">
            <p className="text-lg text-slate-300 font-semibold mb-2">No prop firms found matching your criteria</p>
            <p className="text-sm text-slate-500 mb-6">Try clearing your filters or changing your search terms.</p>
            <Button
              onClick={() => {
                setSearch('');
                setSelectedEval('all');
                setSelectedSplit('all');
                setSelectedPlatform('all');
              }}
              className="bg-amber-500 text-slate-950 font-bold"
            >
              Reset All Filters
            </Button>
          </div>
        )}
      </div>
  );
}
