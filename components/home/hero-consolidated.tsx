'use client';

import { useState, useRef, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { Search, Shield, Zap, Award, ArrowRight, CheckCircle2, ChevronRight, TrendingUp, Sparkles, Building2, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { brokers } from '@/lib/brokers';
import { propFirms } from '@/lib/propfirms';

export default function HeroConsolidated() {
  const containerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const [activeTab, setActiveTab] = useState<'all' | 'brokers' | 'propfirms'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  // Unified search autocomplete across both Forex Brokers and Prop Firms
  const searchResults = useMemo(() => {
    if (searchTerm.length < 2) return [];
    const term = searchTerm.toLowerCase();

    const matchedBrokers = (activeTab === 'all' || activeTab === 'brokers')
      ? brokers
          .filter(b => b.name.toLowerCase().includes(term) || (b.bestFor && b.bestFor.toLowerCase().includes(term)))
          .slice(0, 4)
          .map(b => ({
            id: `broker-${b.id}`,
            name: b.name,
            type: 'Broker',
            badge: 'Regulated Forex',
            badgeColor: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
            highlight: b.bestFor || 'Forex & CFD Broker',
            rating: b.rating,
            url: `/broker/${b.slug}`
          }))
      : [];

    const matchedPropFirms = (activeTab === 'all' || activeTab === 'propfirms')
      ? propFirms
          .filter(f => f.name.toLowerCase().includes(term) || (f.bestFor && f.bestFor.toLowerCase().includes(term)))
          .slice(0, 4)
          .map(f => ({
            id: `firm-${f.id}`,
            name: f.name,
            type: 'Prop Firm',
            badge: `${f.profitSplit} Split`,
            badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
            highlight: f.evaluationModel || 'Funded Account Challenge',
            rating: f.rating,
            url: `/prop-firm/${f.slug}`
          }))
      : [];

    return [...matchedBrokers, ...matchedPropFirms].slice(0, 7);
  }, [searchTerm, activeTab]);

  useEffect(() => {
    setShowDropdown(searchResults.length > 0);
  }, [searchResults]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-white min-h-[580px] md:min-h-[620px] flex items-center">
      {/* Background glow effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl" />
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-emerald-500/10 rounded-full blur-[100px]" />
        
        {/* Subtle grid */}
        <div 
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)`,
            backgroundSize: '32px 32px'
          }}
        />
      </div>

      <div
        ref={containerRef}
        className="container mx-auto px-4 py-16 relative z-10 w-full"
      >
        <div className="max-w-4xl mx-auto text-center">
          {/* Market Intelligence Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-800/80 border border-slate-700/80 text-slate-200 text-sm font-medium mb-6 shadow-sm">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-emerald-400 font-semibold">2026 Live Audit:</span>
            <span>280+ Regulated Brokers &amp; 160+ Prop Trading Firms</span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white mb-5 leading-tight">
            Find the Best <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-emerald-400 bg-clip-text text-transparent">Forex Brokers</span> &amp; <span className="bg-gradient-to-r from-amber-300 via-orange-400 to-rose-400 bg-clip-text text-transparent">Prop Firms</span>
          </h1>

          <p className="text-base sm:text-lg md:text-xl text-slate-300 mb-8 max-w-2xl mx-auto font-normal leading-relaxed">
            Institutional research, live spread benchmarking, verified regulatory checking, and evaluation challenge analytics.
          </p>

          {/* Tab Filter (All / Brokers / Prop Firms) */}
          <div className="flex items-center justify-center gap-2 mb-6">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                activeTab === 'all'
                  ? 'bg-white text-slate-900 shadow-md scale-105'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 border border-slate-700'
              }`}
            >
              All Categories
            </button>
            <button
              onClick={() => setActiveTab('brokers')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'brokers'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 scale-105'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 border border-slate-700'
              }`}
            >
              <Building2 className="h-4 w-4" />
              Forex Brokers (280+)
            </button>
            <button
              onClick={() => setActiveTab('propfirms')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'propfirms'
                  ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/30 scale-105'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 border border-slate-700'
              }`}
            >
              <Wallet className="h-4 w-4" />
              Prop Firms (160+)
            </button>
          </div>

          {/* Search bar & Live Autocomplete */}
          <div className="max-w-2xl mx-auto mb-8">
            <div ref={searchRef} className="relative flex flex-col sm:flex-row gap-3">
              <div className="relative flex-grow">
                <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                  <Search className="h-5 w-5 text-slate-400" />
                </div>
                <Input
                  type="text"
                  placeholder={
                    activeTab === 'propfirms'
                      ? "Search prop firms (e.g. FTMO, The5ers, Apex, Funding Pips)..."
                      : activeTab === 'brokers'
                      ? "Search forex brokers (e.g. IC Markets, Pepperstone, XM, Exness)..."
                      : "Search 440+ brokers & prop firms (e.g. IC Markets, FTMO, Pepperstone)..."
                  }
                  className="pl-11 pr-4 py-6 w-full bg-slate-800/90 border-slate-700 text-white rounded-2xl shadow-xl placeholder:text-slate-400 text-base focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-transparent"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onFocus={() => { if (searchResults.length > 0) setShowDropdown(true); }}
                  autoComplete="off"
                />
                {showDropdown && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 overflow-hidden z-50 text-left">
                    <div className="p-2 divide-y divide-slate-800">
                      {searchResults.map((item) => (
                        <Link
                          key={item.id}
                          href={item.url}
                          onClick={() => { setShowDropdown(false); setSearchTerm(''); }}
                          className="flex items-center justify-between gap-3 p-3 hover:bg-slate-800/90 rounded-xl transition-all"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-base ${
                              item.type === 'Prop Firm' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                            }`}>
                              {item.name.charAt(0)}
                            </div>
                            <div className="truncate">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-white text-base">{item.name}</span>
                                <span className={`text-[13px] px-2 py-0.5 rounded-full border ${item.badgeColor}`}>
                                  {item.badge}
                                </span>
                              </div>
                              <div className="text-[13px] text-slate-400 truncate">{item.highlight}</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <span className="text-[13px] font-bold text-amber-400 bg-amber-400/10 px-2 py-1 rounded-md border border-amber-400/20">
                              ★ {item.rating}
                            </span>
                            <ArrowRight className="h-4 w-4 text-slate-500" />
                          </div>
                        </Link>
                      ))}
                    </div>
                    <div className="px-4 py-2.5 bg-slate-950 text-[13px] text-slate-400 flex justify-between items-center border-t border-slate-800">
                      <span>{searchResults.length} matches found</span>
                      <span className="text-slate-500">Press ESC or click outside to dismiss</span>
                    </div>
                  </div>
                )}
              </div>
              <Link href={activeTab === 'propfirms' ? "/prop-firms" : "/brokers"}>
                <Button size="lg" className="w-full sm:w-auto px-8 py-6 text-base font-semibold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 rounded-2xl shadow-lg shadow-blue-600/25">
                  Browse All
                </Button>
              </Link>
            </div>

            {/* Quick Filter Links */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[13px]">
              <span className="text-slate-400 font-medium">Quick explore:</span>
              <Link href="/prop-firms" className="px-3 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 hover:bg-amber-500/25 transition">
                ⚡ Prop Firms Hub (160+)
              </Link>
              <Link href="/best/low-spread-brokers" className="px-3 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 transition">
                0.0 Pip Raw Spreads
              </Link>
              <Link href="/best/ecn-brokers" className="px-3 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 transition">
                ECN / Direct Market Access
              </Link>
              <Link href="/compare-tool" className="px-3 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:bg-slate-700 transition">
                Interactive Comparison Matrix
              </Link>
            </div>
          </div>

          {/* 4-Column Live Stats Ribbon */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-3xl mx-auto pt-4 border-t border-slate-800">
            <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800/80">
              <div className="text-xl md:text-2xl font-black text-blue-400">280+</div>
              <div className="text-[13px] text-slate-400 font-medium mt-0.5">Regulated Brokers</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800/80">
              <div className="text-xl md:text-2xl font-black text-amber-400">160+</div>
              <div className="text-[13px] text-slate-400 font-medium mt-0.5">Prop Trading Firms</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800/80">
              <div className="text-xl md:text-2xl font-black text-emerald-400">0.0 pips</div>
              <div className="text-[13px] text-slate-400 font-medium mt-0.5">Lowest Raw Spread</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800/80">
              <div className="text-xl md:text-2xl font-black text-purple-400">100%</div>
              <div className="text-[13px] text-slate-400 font-medium mt-0.5">Verified Data</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
