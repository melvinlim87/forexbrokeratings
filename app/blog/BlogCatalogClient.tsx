'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Calendar, Clock, Search, Sparkles, ArrowRight, ShieldCheck, TrendingUp } from 'lucide-react';
import type { ArticleMeta } from '@/lib/articles-meta';

function formatShortDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
  if (!m) return iso;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${Number(m[3])} ${months[Math.max(0, Math.min(11, Number(m[2]) - 1))]} ${m[1]}`;
}

export default function BlogCatalogClient({
  articles,
  categories,
}: {
  articles: ArticleMeta[];
  categories: string[];
}) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [query, setQuery] = useState('');

  const sorted = useMemo(
    () => [...articles].sort((a, b) => b.date.localeCompare(a.date)),
    [articles],
  );

  const spotlight = useMemo(() => sorted.slice(0, 3), [sorted]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sorted.filter((a) => {
      const catOk = selectedCategory === 'All' || a.category === selectedCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        (a.tags ?? []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [sorted, selectedCategory, query]);

  return (
    <div className="space-y-12">
      {/* Spotlight Hero Grid: Latest Macro & Trader Intelligence */}
      {spotlight.length > 0 && selectedCategory === 'All' && !query.trim() && (
        <section aria-labelledby="featured-research-heading">
          <div className="mb-4 flex items-center gap-2 text-[13.5px] font-semibold text-emerald-300">
            <TrendingUp className="h-4 w-4" />
            <span id="featured-research-heading">Latest Market Intelligence &amp; Deep-Dive Audits</span>
          </div>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.35fr_1fr]">
            {/* Primary Lead Story */}
            <Link
              href={`/blog/${spotlight[0].slug}/`}
              className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-sky-400/30 bg-gradient-to-br from-[#07182E] via-[#040D1B] to-[#071D21] p-6 md:p-8 shadow-[0_24px_70px_rgba(0,0,0,0.55)] transition-all hover:border-sky-300/60"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2.5 text-[13px]">
                  <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-3 py-1 font-bold text-emerald-300">
                    Featured Analysis · {spotlight[0].category}
                  </span>
                  <span className="tnum flex items-center gap-1 text-slate-300">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatShortDate(spotlight[0].date)}
                  </span>
                  <span className="tnum flex items-center gap-1 text-slate-300">
                    <Clock className="h-3.5 w-3.5" />
                    {spotlight[0].readTime}
                  </span>
                </div>
                <h2 className="mt-4 font-display text-[26px] font-bold leading-tight text-white group-hover:text-sky-300 sm:text-[32px]">
                  {spotlight[0].title}
                </h2>
                <p className="mt-3 text-[15.5px] leading-relaxed text-slate-200">
                  {spotlight[0].excerpt}
                </p>
              </div>
              <div className="mt-6 inline-flex items-center gap-2 text-[14.5px] font-bold text-emerald-300 group-hover:translate-x-1 transition-transform">
                Read Full Market Brief <ArrowRight className="h-4 w-4" />
              </div>
            </Link>

            {/* Secondary Lead Stories */}
            <div className="flex flex-col gap-5">
              {spotlight.slice(1, 3).map((item) => (
                <Link
                  key={item.slug}
                  href={`/blog/${item.slug}/`}
                  className="group atl-panel flex flex-1 flex-col justify-between p-5 transition-all hover:border-sky-400/45"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-[13px]">
                      <span className="rounded-md border border-sky-400/35 bg-sky-500/10 px-2.5 py-0.5 font-semibold text-sky-300">
                        {item.category}
                      </span>
                      <span className="tnum text-slate-300">{formatShortDate(item.date)} · {item.readTime}</span>
                    </div>
                    <h3 className="mt-2.5 font-display text-[20px] font-bold leading-snug text-white group-hover:text-sky-300">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-[14px] leading-relaxed text-slate-300">
                      {item.excerpt}
                    </p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-emerald-300">
                    Read article <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Search & Category Filter Bar */}
      <section aria-label="Filter research articles" className="atl-panel p-4 md:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  aria-pressed={active}
                  className={`rounded-xl border px-3.5 py-2 text-[13.5px] font-semibold transition-all ${
                    active
                      ? 'border-sky-400 bg-sky-500/20 text-white shadow-[0_0_16px_rgba(56,189,248,0.2)]'
                      : 'border-white/12 bg-[#050C18] text-slate-300 hover:border-white/25 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="relative min-w-[260px] lg:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Gold, Nvidia, FTMO, spreads…"
              aria-label="Search articles"
              className="h-11 w-full rounded-xl border border-white/15 bg-[#050C18] pl-10 pr-4 text-[14px] text-white placeholder:text-slate-400 outline-none focus:border-sky-400"
            />
          </div>
        </div>
      </section>

      {/* Conversion Banner: FX Cashback + Licence Checker */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-400/30 bg-[#061626] p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-emerald-300" />
          <div>
            <p className="text-[15.5px] font-bold text-white">
              Trading Forex, Gold (XAU/USD), or US Equity CFDs this week?
            </p>
            <p className="text-[13.5px] text-slate-300">
              Verify your broker&apos;s Tier-1 licence and link your MT4/MT5/cTrader ID to claim automatic cash rebates on every lot.
            </p>
          </div>
        </div>
        <Link
          href="/rebates/"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-400 to-sky-400 px-4 py-2.5 text-[14px] font-bold text-[#030A14]"
        >
          <Sparkles className="h-4 w-4" />
          Activate Cashback →
        </Link>
      </div>

      {/* Article Cards Grid */}
      <div>
        <p className="mb-4 text-[13.5px] text-slate-300">
          Showing <strong className="tnum text-white">{filtered.length}</strong> verified research reports
          {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
        </p>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((article) => (
            <Link
              key={article.slug}
              href={`/blog/${article.slug}/`}
              className="group atl-panel flex h-full flex-col justify-between p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-400/50"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
                  <span className="rounded-md border border-white/15 bg-white/[0.06] px-2.5 py-0.5 font-semibold text-sky-200">
                    {article.category}
                  </span>
                  <span className="tnum text-slate-300">
                    {formatShortDate(article.date)} · {article.readTime}
                  </span>
                </div>
                <h2 className="mt-3 font-display text-[19px] font-bold leading-snug text-white group-hover:text-sky-300 line-clamp-3">
                  {article.title}
                </h2>
                <p className="mt-2.5 line-clamp-3 text-[14px] leading-relaxed text-slate-300">
                  {article.excerpt}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-atl-line pt-3.5 text-[13.5px] font-semibold text-emerald-300">
                <span>Read Full Analysis</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

