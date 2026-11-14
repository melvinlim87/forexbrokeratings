'use client';

import React from 'react';
import Link from 'next/link';
import { Bell, BellRing, Sparkles, Scale, Calculator } from 'lucide-react';
import { useBrokerAuth } from '@/lib/auth-context';
import { useRebatesStore } from '@/lib/rebates-store';

export function ReviewActionBar({
  slug,
  name,
  kind,
  showCashback,
  rateLabel,
}: {
  slug: string;
  name: string;
  kind: 'broker' | 'prop';
  showCashback: boolean;
  rateLabel?: string | null;
}) {
  const { user } = useBrokerAuth();
  const { isWatched, toggleWatch } = useRebatesStore(user?.email);
  const watched = isWatched(slug);

  const rebateHref =
    kind === 'broker'
      ? `/rebates/?broker=${encodeURIComponent(slug)}&lots=40`
      : `/rebates/?firm=${encodeURIComponent(slug)}`;

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-4">
      {showCashback && (
        <a
          href="#cashback"
          className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/50 bg-emerald-500/20 px-4 py-2 text-[13.5px] font-bold text-emerald-200 transition-all hover:border-emerald-300 hover:bg-emerald-500/30 hover:text-white"
        >
          <Calculator className="h-4 w-4 text-emerald-300" />
          <span>
            {kind === 'broker'
              ? rateLabel
                ? `IB Rebate Calculator (${rateLabel})`
                : `${name} IB Rebate Calculator`
              : rateLabel
                ? `Challenge Calculator (${rateLabel})`
                : `${name} Challenge Calculator`}
          </span>
        </a>
      )}

      {showCashback && (
        <Link
          href={rebateHref}
          className="inline-flex items-center gap-2 rounded-xl border border-sky-400/40 bg-sky-500/15 px-3.5 py-2 text-[13.5px] font-semibold text-sky-200 transition-all hover:border-sky-300 hover:bg-sky-500/25 hover:text-white"
        >
          <Sparkles className="h-4 w-4 text-sky-300" />
          <span>Open Full Rebate Portal</span>
        </Link>
      )}

      <button
        type="button"
        onClick={() => toggleWatch({ slug, name, kind })}
        aria-pressed={watched}
        className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-[13.5px] font-semibold transition-all ${
          watched
            ? 'border-amber-400/50 bg-amber-500/15 text-amber-200'
            : 'border-white/15 bg-white/[0.04] text-slate-200 hover:border-white/30 hover:bg-white/[0.08] hover:text-white'
        }`}
      >
        {watched ? <BellRing className="h-4 w-4 text-amber-300" /> : <Bell className="h-4 w-4 text-slate-300" />}
        <span>{watched ? 'Following Licence & Promo Alerts' : 'Follow Alerts'}</span>
      </button>

      {kind === 'broker' && (
        <Link
          href="/compare/"
          className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-[13.5px] font-semibold text-slate-200 transition-colors hover:border-sky-400/40 hover:text-sky-200"
        >
          <Scale className="h-4 w-4 text-sky-300" />
          <span>Compare Costs</span>
        </Link>
      )}
    </div>
  );
}

