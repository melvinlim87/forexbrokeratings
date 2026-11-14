'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Wallet, LogOut, Bell, ChevronDown, Sparkles, PlusCircle, ShieldCheck } from 'lucide-react';
import { useBrokerAuth } from '@/lib/auth-context';
import { useRebatesStore } from '@/lib/rebates-store';

export function HeaderAuthPill({ mobile = false }: { mobile?: boolean }) {
  const { user, isAuthenticated, isLoaded, openAuthModal, signOut } = useBrokerAuth();
  const { totals } = useRebatesStore(user?.email);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onPointer = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  if (!isLoaded) {
    return (
      <div
        aria-hidden="true"
        className="h-9 w-28 animate-pulse rounded-lg border border-atl-line bg-white/[0.03]"
      />
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <button
        type="button"
        onClick={() => openAuthModal('cashback')}
        className={`inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-400/40 bg-emerald-500/10 px-3.5 py-2 text-[13.5px] font-semibold text-emerald-200 transition-all hover:border-emerald-300/70 hover:bg-emerald-500/20 hover:text-white ${
          mobile ? 'w-full min-h-[44px]' : 'whitespace-nowrap'
        }`}
      >
        <Wallet className="h-4 w-4 text-emerald-300" />
        <span>Sign In · Cashback</span>
      </button>
    );
  }

  const initials = (user.name || user.email || 'TR')
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join('') || 'TR';

  if (mobile) {
    return (
      <div className="rounded-xl border border-atl-line bg-[#081223] p-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 text-[13px] font-bold text-[#030B17]">
              {initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[14px] font-semibold text-atl-ice">{user.name}</p>
              <p className="truncate text-[13px] text-emerald-300">
                {totals.linkedCount > 0
                  ? `$${totals.estimatedMonthlyUsd.toLocaleString()}/mo cashback active`
                  : '0 linked accounts · Link for rebates'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={signOut}
            className="rounded-lg border border-white/15 px-3 py-1.5 text-[13px] font-medium text-slate-300 hover:bg-white/10 hover:text-white"
          >
            Sign out
          </button>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Link
            href="/rebates/"
            className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-emerald-500/15 border border-emerald-400/40 px-3 text-[13.5px] font-semibold text-emerald-200 hover:bg-emerald-500/25"
          >
            <Wallet className="h-4 w-4" />
            Cashback Wallet
          </Link>
          <Link
            href="/rebates/#link-account"
            className="flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-sky-400/35 bg-sky-500/10 px-3 text-[13.5px] font-semibold text-sky-200 hover:bg-sky-500/20"
          >
            <PlusCircle className="h-4 w-4" />
            Link Account
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex items-center gap-2 rounded-lg border border-emerald-400/40 bg-[#071426] px-3 py-1.5 text-[13.5px] font-semibold text-atl-ice transition-all hover:border-emerald-300/70 hover:bg-[#0B1E38]"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-emerald-400 text-[13px] font-bold text-[#030B17]">
          {initials[0]}
        </span>
        <span className="max-w-[110px] truncate">{user.name}</span>
        {totals.linkedCount > 0 ? (
          <span className="tnum rounded-md bg-emerald-500/20 px-1.5 py-0.5 text-[13px] font-bold text-emerald-300">
            ${Math.round(totals.estimatedMonthlyUsd)}/mo
          </span>
        ) : (
          <span className="rounded-md bg-sky-500/20 px-1.5 py-0.5 text-[13px] font-medium text-sky-300">
            Wallet
          </span>
        )}
        <ChevronDown className={`h-3.5 w-3.5 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-white/15 bg-[#071120] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
        >
          <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
            <div className="min-w-0">
              <p className="truncate text-[15px] font-bold text-white">{user.name}</p>
              <p className="truncate text-[13px] text-slate-300">{user.email}</p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-0.5 text-[13px] font-semibold text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified
            </span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2.5 rounded-xl border border-white/10 bg-[#0B192E] p-3">
            <div>
              <p className="text-[13px] text-slate-300">Est. Cashback</p>
              <p className="tnum mt-0.5 text-[18px] font-bold text-emerald-300">
                ${totals.estimatedMonthlyUsd.toLocaleString()}<span className="text-[13px] font-normal text-slate-300">/mo</span>
              </p>
            </div>
            <div>
              <p className="text-[13px] text-slate-300">Linked Accounts</p>
              <p className="tnum mt-0.5 text-[18px] font-bold text-sky-300">{totals.linkedCount}</p>
            </div>
          </div>

          <div className="mt-3 space-y-1">
            <Link
              href="/rebates/"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between rounded-lg px-3 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-white/[0.07]"
            >
              <span className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-emerald-300" />
                FX Cashback Dashboard
              </span>
              <span className="text-[13px] text-emerald-300">Open →</span>
            </Link>
            <Link
              href="/rebates/#link-account"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between rounded-lg px-3 py-2.5 text-[14px] text-slate-200 transition-colors hover:bg-white/[0.07] hover:text-white"
            >
              <span className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-sky-300" />
                Link MT4 / MT5 / cTrader ID
              </span>
              <span className="text-[13px] text-sky-300">+ Add</span>
            </Link>
            <Link
              href="/rebates/#watchlist"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between rounded-lg px-3 py-2.5 text-[14px] text-slate-200 transition-colors hover:bg-white/[0.07] hover:text-white"
            >
              <span className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-amber-300" />
                Regulator & Promo Alerts
              </span>
              <span className="tnum rounded bg-white/10 px-2 py-0.5 text-[13px] text-slate-200">{totals.watchedCount}</span>
            </Link>
          </div>

          <div className="mt-3 border-t border-white/10 pt-2.5">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                signOut();
              }}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[13.5px] font-medium text-rose-300 transition-colors hover:bg-rose-500/10 hover:text-rose-200"
            >
              <LogOut className="h-4 w-4" />
              Sign out of member portal
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

