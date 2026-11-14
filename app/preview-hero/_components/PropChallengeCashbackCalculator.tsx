'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Zap,
  Check,
  Copy,
  Wallet,
  ArrowRight,
  ExternalLink,
  Calculator,
  ShieldCheck,
} from 'lucide-react';
import { useRebatesStore, type TradingPlatform } from '@/lib/rebates-store';
import { useBrokerAuth } from '@/lib/auth-context';

export interface PropPricingTierRow {
  size: number;
  standard: number;
  discounted: number;
  additionalRebate: number;
}

export interface PropChallengeCashbackCalculatorProps {
  slug: string;
  name: string;
  logo?: string | null;
  currencySymbol: string;
  pricingRows: PropPricingTierRow[];
  profitSplit?: string | null;
  promoCode?: {
    code: string;
    discount?: string;
    validUntil?: string;
    source?: string;
  };
  pricingProgram?: string;
  lastVerifiedLabel?: string | null;
  affiliateUrl?: string | null;
}

function parseSplitFraction(raw?: string | null): number {
  if (!raw) return 0.8;
  const nums = (String(raw).match(/\d+/g) || []).map(Number).filter((n) => n > 0 && n <= 100);
  if (!nums.length) return 0.8;
  return Math.max(...nums) / 100;
}

export default function PropChallengeCashbackCalculator({
  slug,
  name,
  logo,
  currencySymbol: cur,
  pricingRows,
  profitSplit,
  promoCode,
  pricingProgram,
  lastVerifiedLabel,
  affiliateUrl,
}: PropChallengeCashbackCalculatorProps) {
  const { user, isAuthenticated, openAuthModal } = useBrokerAuth();
  const { wallet, linkAccount } = useRebatesStore(user?.email);

  // Default to $100K tier if present, otherwise middle tier
  const defaultIdx = useMemo(() => {
    const idx100 = pricingRows.findIndex((r) => r.size === 100000);
    if (idx100 >= 0) return idx100;
    return Math.floor(pricingRows.length / 2);
  }, [pricingRows]);

  const [selectedIdx, setSelectedIdx] = useState<number>(defaultIdx);
  const [evalCount, setEvalCount] = useState<number>(2);
  const [copiedCode, setCopiedCode] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<TradingPlatform>('MT5');
  const [linkStatus, setLinkStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  if (!pricingRows.length) return null;

  const activeTier = pricingRows[Math.min(selectedIdx, pricingRows.length - 1)] ?? pricingRows[0];
  const splitFraction = parseSplitFraction(profitSplit);
  const splitPctLabel = Math.round(splitFraction * 100);

  const instantCheckoutSaving = Math.max(0, activeTier.standard - activeTier.discounted);
  const walletCashback = Math.max(0, activeTier.additionalRebate);
  const netEffectiveCost = Math.max(0, activeTier.discounted - walletCashback);
  const totalSavingPerEval = instantCheckoutSaving + walletCashback;
  const savingPct =
    activeTier.standard > 0 ? Math.round((totalSavingPerEval / activeTier.standard) * 100) : 0;

  const annualSavings = totalSavingPerEval * evalCount;
  // Funded gross profit required to 100% recover net challenge fee at trader's profit split
  const grossProfitToRecover = splitFraction > 0 ? netEffectiveCost / splitFraction : netEffectiveCost;
  const breakEvenGainPct =
    activeTier.size > 0 ? (grossProfitToRecover / activeTier.size) * 100 : 0;

  const partnerCode = promoCode?.code || `FBR-${slug.toUpperCase().slice(0, 12)}`;

  const linkedForThisProp = wallet.linkedAccounts.filter((a) => a.slug === slug);

  const handleCopy = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(partnerCode).catch(() => {});
    }
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2200);
  };

  const handleLinkOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setLinkStatus(null);
    if (!isAuthenticated) {
      openAuthModal('cashback');
      return;
    }
    const rebateValue = walletCashback > 0 ? walletCashback : Math.max(5, instantCheckoutSaving);
    const res = linkAccount({
      kind: 'prop',
      slug,
      name,
      logo: logo || `/logos/${slug}.png`,
      accountNumber: orderId,
      platform: selectedPlatform,
      accountType: `${cur}${(activeTier.size / 1000).toFixed(0)}K Challenge`,
      ratePerLot: rebateValue,
      monthlyLots: 1,
    });
    if (!res.ok) {
      setLinkStatus({ ok: false, msg: res.error || 'Could not register evaluation ID.' });
      return;
    }
    setOrderId('');
    setLinkStatus({
      ok: true,
      msg: `Registered ${name} ${cur}${(activeTier.size / 1000).toFixed(0)}K Evaluation #${res.account?.accountNumber} in your Rebate Wallet!`,
    });
  };

  return (
    <section
      id="cashback"
      aria-labelledby="prop-calc-heading"
      className="mb-6 scroll-mt-24 overflow-hidden rounded-3xl border border-cyan-400/25 ph-glass-strong p-5 md:p-7"
      style={{
        background:
          'radial-gradient(ellipse 75% 55% at 0% 0%, rgba(16,185,129,0.12) 0%, transparent 58%), radial-gradient(ellipse 65% 50% at 100% 100%, rgba(56,189,248,0.12) 0%, transparent 60%), rgba(6,13,26,0.94)',
      }}
    >
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-white/10 pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 text-[13px] font-semibold text-emerald-300">
              <Calculator className="h-3.5 w-3.5" />
              {name} Challenge Fee &amp; Cashback Calculator
            </span>
            {pricingProgram && (
              <span className="inline-flex items-center rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-1 text-[13px] font-medium text-sky-200">
                {pricingProgram}
              </span>
            )}
          </div>
          <h2
            id="prop-calc-heading"
            className="text-[clamp(1.3rem,2.8vw,1.75rem)] font-bold leading-tight text-white"
          >
            Calculate Your Net {name} Challenge Cost &amp; Fee Recovery
          </h2>
          <p className="mt-1 text-[14px] leading-relaxed text-slate-300">
            Select an evaluation size to compare standard checkout price, verified discount code, FBR partner cashback, and the funded gain needed to recover your net fee.
          </p>
        </div>

        {/* Promo / Partner Code Box */}
        <div className="shrink-0 rounded-2xl border border-emerald-400/30 bg-slate-950/80 p-3.5">
          <div className="text-[13px] font-medium text-slate-300">
            {promoCode ? `${name} Verified Promo Code` : `${name} Partner Tracking Code`}
          </div>
          <div className="mt-1 flex items-center gap-2.5">
            <code className="font-mono text-[15px] font-bold tracking-wide text-emerald-300">
              {partnerCode}
            </code>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[13px] font-semibold text-white transition hover:bg-white/[0.12] cursor-pointer"
            >
              {copiedCode ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-sky-300" />
                  Copy
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="mt-5 grid gap-6 lg:grid-cols-12">
        {/* Left Controls */}
        <div className="space-y-5 lg:col-span-7">
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-[14px] font-semibold text-white">
                1. Choose Funded Account Size
              </span>
              {lastVerifiedLabel && (
                <span className="text-[13px] text-slate-400">Checked {lastVerifiedLabel}</span>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {pricingRows.map((row, idx) => {
                const active = idx === selectedIdx;
                const rowNet = Math.max(0, row.discounted - row.additionalRebate);
                return (
                  <button
                    key={row.size}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    className={`rounded-2xl border p-3.5 text-left transition cursor-pointer ${
                      active
                        ? 'border-emerald-400/70 bg-emerald-500/15 shadow-[0_0_18px_rgba(16,185,129,0.18)]'
                        : 'border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.05]'
                    }`}
                  >
                    <div className="text-[15px] font-bold text-white">
                      {cur}{(row.size / 1000).toFixed(0)}K Account
                    </div>
                    <div className="mt-1 flex items-baseline gap-1.5 text-[13px]">
                      <span className="ph-money font-bold text-emerald-300">
                        {cur}{rowNet} net
                      </span>
                      {rowNet < row.standard && (
                        <span className="ph-money text-slate-400 line-through">
                          {cur}{row.standard}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Evaluations per year selector */}
          <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-[14px] font-semibold text-white">
                2. Evaluations Purchased Per Year (Scaling Plan)
              </span>
              <span className="ph-money text-[13px] font-semibold text-sky-300">
                {evalCount} {evalCount === 1 ? 'challenge' : 'challenges'} / yr
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 5, 10].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setEvalCount(n)}
                  className={`rounded-xl border px-3.5 py-1.5 text-[13px] font-semibold transition cursor-pointer ${
                    evalCount === n
                      ? 'border-sky-400/60 bg-sky-500/20 text-sky-200'
                      : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white'
                  }`}
                >
                  {n}x / yr
                </button>
              ))}
            </div>

            {/* Funded Fee Recovery Insight */}
            <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-3.5 text-[13px] leading-relaxed text-slate-300">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-white">
                  Payout #1 Break-Even Gain ({splitPctLabel}% Profit Split):
                </span>
                <span className="ph-money font-bold text-emerald-300">
                  +{breakEvenGainPct.toFixed(2)}% ({cur}{Math.round(grossProfitToRecover)})
                </span>
              </div>
              <p className="mt-1 text-slate-300">
                On a {cur}{activeTier.size.toLocaleString('en-US')} funded account at {splitPctLabel}% profit split, earning just{' '}
                <strong className="text-white">+{breakEvenGainPct.toFixed(2)}%</strong> gross profit recovers 100% of your{' '}
                <strong className="text-emerald-300">{cur}{netEffectiveCost}</strong> net challenge fee.
              </p>
            </div>
          </div>
        </div>

        {/* Right Result + Inline Order Registration */}
        <div className="flex flex-col justify-between rounded-3xl border border-emerald-400/30 bg-slate-950/85 p-5 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between text-[13px]">
              <span className="font-semibold uppercase tracking-wider text-emerald-300">
                Net Effective Challenge Fee
              </span>
              <span className="ph-money text-slate-300">
                {cur}{(activeTier.size / 1000).toFixed(0)}K Tier
              </span>
            </div>

            <div className="mt-2 flex items-baseline gap-2.5">
              <span className="ph-money text-[clamp(2.1rem,4.5vw,2.9rem)] font-extrabold leading-none text-white">
                {cur}{netEffectiveCost}
              </span>
              {totalSavingPerEval > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-[13px] font-bold text-emerald-300">
                  <Zap className="h-3.5 w-3.5" />
                  Save {cur}{totalSavingPerEval} ({savingPct}%)
                </span>
              )}
            </div>

            {/* Fee Breakdown */}
            <div className="mt-4 space-y-2 rounded-2xl border border-white/10 bg-slate-900/75 p-3.5 text-[13px]">
              <div className="flex items-center justify-between">
                <span className="text-slate-300">Standard {name} Fee:</span>
                <span className="ph-money font-semibold text-white">{cur}{activeTier.standard}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">
                  Checkout Promo {promoCode ? `(${promoCode.code})` : 'Discount'}:
                </span>
                <span className="ph-money font-semibold text-sky-300">
                  {instantCheckoutSaving > 0 ? `-${cur}${instantCheckoutSaving}` : `${cur}0`}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-300">FBR Partner Wallet Rebate:</span>
                <span className="ph-money font-bold text-emerald-300">
                  {walletCashback > 0 ? `-${cur}${walletCashback}` : `${cur}0`}
                </span>
              </div>
              {annualSavings > 0 && (
                <div className="flex items-center justify-between border-t border-white/10 pt-2">
                  <span className="font-medium text-sky-200">
                    Annual Savings ({evalCount}x challenges):
                  </span>
                  <span className="ph-money font-bold text-white">{cur}{annualSavings}</span>
                </div>
              )}
            </div>

            {/* Inline Order Linker */}
            <form onSubmit={handleLinkOrder} className="mt-4 space-y-2.5 border-t border-white/10 pt-4">
              <div className="flex items-center justify-between text-[13px]">
                <span className="font-semibold text-white">Log Challenge Order for Rebate</span>
                {!isAuthenticated && (
                  <button
                    type="button"
                    onClick={() => openAuthModal('cashback')}
                    className="font-semibold text-sky-300 hover:underline cursor-pointer"
                  >
                    Sign in to sync
                  </button>
                )}
              </div>

              <div className="grid grid-cols-[112px_1fr] gap-2">
                <select
                  value={selectedPlatform}
                  onChange={(e) => setSelectedPlatform(e.target.value as TradingPlatform)}
                  aria-label={`${name} challenge platform`}
                  className="rounded-xl border border-white/15 bg-slate-900 px-2.5 py-2 text-[13px] font-medium text-white focus:border-emerald-400 focus:outline-none"
                >
                  <option value="MT5">MT5</option>
                  <option value="MT4">MT4</option>
                  <option value="cTrader">cTrader</option>
                  <option value="TradingView">TradingView</option>
                  <option value="Proprietary">Proprietary</option>
                </select>
                <input
                  id={`prop-order-${slug}`}
                  type="text"
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  placeholder="Order / Login # (e.g. FTMO-49201)"
                  aria-label={`${name} challenge order number`}
                  className="rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-[13.5px] text-white placeholder:text-slate-400 focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-[14px] font-bold text-slate-950 transition hover:bg-emerald-400 cursor-pointer"
              >
                <Wallet className="h-4 w-4" />
                Track {name} Challenge Rebate
              </button>

              {linkStatus && (
                <div
                  role="status"
                  className={`rounded-xl border px-3 py-2 text-[13px] leading-snug ${
                    linkStatus.ok
                      ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                      : 'border-rose-400/40 bg-rose-500/15 text-rose-200'
                  }`}
                >
                  {linkStatus.msg}
                </div>
              )}

              {linkedForThisProp.length > 0 && (
                <div className="rounded-xl border border-sky-400/30 bg-sky-500/10 px-3 py-2 text-[13px] text-sky-200">
                  ✓ {linkedForThisProp.length} {name}{' '}
                  {linkedForThisProp.length === 1 ? 'evaluation' : 'evaluations'} tracked in your Rebate Wallet.
                </div>
              )}
            </form>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3.5 text-[13px]">
            <Link
              href={`/rebates/?firm=${encodeURIComponent(slug)}`}
              className="inline-flex items-center gap-1 font-semibold text-sky-300 hover:text-sky-200 hover:underline"
            >
              Open Rebate Wallet
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            {affiliateUrl && (
              <a
                href={affiliateUrl}
                target="_blank"
                rel="noopener sponsored"
                className="inline-flex items-center gap-1 font-semibold text-emerald-300 hover:text-emerald-200 hover:underline"
              >
                Start {name} Challenge
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-[13px] leading-relaxed text-slate-300">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
        <div>
          <span className="font-semibold text-white">How prop challenge cashback works: </span>
          Purchase your evaluation through our partner link{promoCode ? ` using promo code ${promoCode.code}` : ''}, then submit your Order or MT5 Login ID above to credit any eligible partner rebate to your USDT / Wise / PayPal wallet.
        </div>
      </div>
    </section>
  );
}

