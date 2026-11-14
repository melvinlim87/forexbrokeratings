'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Zap,
  Check,
  Copy,
  Layers,
  Wallet,
  TrendingDown,
  ShieldCheck,
  ExternalLink,
  ArrowRight,
  Sparkles,
  SlidersHorizontal,
} from 'lucide-react';
import {
  ASSET_CLASS_META,
  getVolumeTierForLots,
  resolveBrokerIbStructure,
  type AssetClassKey,
  type BrokerRebateRateInput,
} from '@/lib/broker-ib-structures';
import { useRebatesStore, type TradingPlatform } from '@/lib/rebates-store';
import { useBrokerAuth } from '@/lib/auth-context';

const ASSET_KEYS: AssetClassKey[] = ['forex', 'metals', 'indices', 'energies', 'crypto'];
const LOT_PRESETS = [10, 25, 40, 100, 250];

function normalizePlatformOption(raw: string): TradingPlatform | null {
  const lower = raw.toLowerCase();
  if (lower.includes('mt5') || lower.includes('metatrader 5')) return 'MT5';
  if (lower.includes('mt4') || lower.includes('metatrader 4')) return 'MT4';
  if (lower.includes('ctrader')) return 'cTrader';
  if (lower.includes('tradingview')) return 'TradingView';
  return null;
}

export interface BrokerIbCashbackCalculatorProps {
  slug: string;
  name: string;
  logo?: string | null;
  platforms: string[];
  accountTypes: string[];
  defaultAccountType: string;
  rebateRates: BrokerRebateRateInput[];
  executionType?: string;
  commissionRt?: number | null;
  allInCostPerLot?: number | null;
  affiliateUrl?: string | null;
}

export default function BrokerIbCashbackCalculator({
  slug,
  name,
  logo,
  platforms,
  accountTypes,
  defaultAccountType,
  rebateRates,
  executionType,
  commissionRt,
  allInCostPerLot,
  affiliateUrl,
}: BrokerIbCashbackCalculatorProps) {
  const { user, isAuthenticated, openAuthModal } = useBrokerAuth();
  const { wallet, linkAccount } = useRebatesStore(user?.email);

  const ibStructure = useMemo(
    () =>
      resolveBrokerIbStructure({
        slug,
        name,
        accountTypes,
        defaultAccountType,
        rebateRates,
        executionType,
        commissionRt,
      }),
    [slug, name, accountTypes, defaultAccountType, rebateRates, executionType, commissionRt],
  );

  // Pick initial account matching highest forex rebate (agrees with Hero & ScoreCard bestMonthly!)
  const initialAccountIdx = useMemo(() => {
    let bestIdx = 0;
    let bestVal = -1;
    ibStructure.accounts.forEach((a, idx) => {
      if (a.baseForexRebatePerLot > bestVal) {
        bestVal = a.baseForexRebatePerLot;
        bestIdx = idx;
      }
    });
    return bestIdx;
  }, [ibStructure.accounts]);

  const [selectedAcctIdx, setSelectedAcctIdx] = useState<number>(initialAccountIdx);
  const [calcMode, setCalcMode] = useState<'single' | 'mix'>('single');
  const [selectedAsset, setSelectedAsset] = useState<AssetClassKey>('forex');
  const [singleLots, setSingleLots] = useState<number>(40);
  const [mixLots, setMixLots] = useState<Record<AssetClassKey, number>>({
    forex: 25,
    metals: 10,
    indices: 5,
    energies: 0,
    crypto: 0,
  });

  // Inline account linking state
  const availablePlatforms = useMemo<TradingPlatform[]>(() => {
    const mapped = Array.from(
      new Set(platforms.map(normalizePlatformOption).filter((p): p is TradingPlatform => p !== null)),
    );
    if (mapped.length === 0) return ['MT5', 'MT4', 'Proprietary'];
    return mapped;
  }, [platforms]);

  const [selectedPlatform, setSelectedPlatform] = useState<TradingPlatform>(availablePlatforms[0] || 'MT5');
  const [accountNumber, setAccountNumber] = useState<string>('');
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [linkStatus, setLinkStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  const activeAccount = ibStructure.accounts[selectedAcctIdx] ?? ibStructure.accounts[0];

  const totalLots = useMemo(() => {
    if (calcMode === 'single') return Math.max(1, singleLots);
    const sum = ASSET_KEYS.reduce((acc, k) => acc + Math.max(0, mixLots[k] || 0), 0);
    return Math.max(1, sum);
  }, [calcMode, singleLots, mixLots]);

  const activeVolumeTier = useMemo(() => getVolumeTierForLots(totalLots), [totalLots]);

  // Calculate exact IB pool & trader cashback
  const calculation = useMemo(() => {
    const mult = activeVolumeTier.multiplier;
    if (calcMode === 'single') {
      const baseRate = activeAccount.assetRates[selectedAsset];
      const effectiveRatePerLot = Number((baseRate * mult).toFixed(2));
      const grossIbPoolPerLot = Number(((baseRate / 0.8) * 1).toFixed(2));
      const monthlyUsd = Number((effectiveRatePerLot * singleLots).toFixed(2));
      return {
        effectiveRatePerLot,
        grossIbPoolPerLot,
        monthlyUsd,
        quarterlyUsd: Number((monthlyUsd * 3).toFixed(2)),
        annualUsd: Number((monthlyUsd * 12).toFixed(2)),
      };
    }

    let monthlyUsd = 0;
    let grossMonthlyPool = 0;
    for (const k of ASSET_KEYS) {
      const lots = Math.max(0, mixLots[k] || 0);
      if (lots === 0) continue;
      const baseRate = activeAccount.assetRates[k];
      const effRate = baseRate * mult;
      monthlyUsd += effRate * lots;
      grossMonthlyPool += (baseRate / 0.8) * lots;
    }
    const blendedRate = totalLots > 0 ? Number((monthlyUsd / totalLots).toFixed(2)) : 0;
    const blendedGrossPool = totalLots > 0 ? Number((grossMonthlyPool / totalLots).toFixed(2)) : 0;
    return {
      effectiveRatePerLot: blendedRate,
      grossIbPoolPerLot: blendedGrossPool,
      monthlyUsd: Number(monthlyUsd.toFixed(2)),
      quarterlyUsd: Number((monthlyUsd * 3).toFixed(2)),
      annualUsd: Number((monthlyUsd * 12).toFixed(2)),
    };
  }, [calcMode, activeAccount, selectedAsset, singleLots, mixLots, activeVolumeTier, totalLots]);

  // Net effective EUR/USD cost reduction when trading Forex
  const netCostComparison = useMemo(() => {
    const fxEffRate = Number((activeAccount.assetRates.forex * activeVolumeTier.multiplier).toFixed(2));
    if (fxEffRate <= 0) return null;

    // allInCostPerLot is measured on defaultAccountType (typically Raw/Razor).
    // When viewing a non-default spread-only Standard tier, estimate its built-in spread cost (~1.9x gross IB spread pool).
    const isDefaultAcct =
      !defaultAccountType ||
      activeAccount.accountType.toLowerCase() === defaultAccountType.toLowerCase();
    const effectiveGrossCost =
      isDefaultAcct && typeof allInCostPerLot === 'number' && allInCostPerLot > fxEffRate
        ? allInCostPerLot
        : activeAccount.compensationBasis === 'spread-pip-rebate'
          ? Math.max(allInCostPerLot ?? 0, Number((activeAccount.grossMasterIbPoolPerLot * 1.9).toFixed(2)))
          : typeof allInCostPerLot === 'number' && allInCostPerLot > fxEffRate
            ? allInCostPerLot
            : Number((activeAccount.grossMasterIbPoolPerLot * 3.2).toFixed(2));

    if (effectiveGrossCost <= fxEffRate) return null;
    const netAfter = Number((effectiveGrossCost - fxEffRate).toFixed(2));
    const savedPct = Math.min(85, Math.round((fxEffRate / effectiveGrossCost) * 100));
    return {
      gross: effectiveGrossCost,
      rebate: fxEffRate,
      netAfter,
      savedPct,
    };
  }, [allInCostPerLot, defaultAccountType, activeAccount, activeVolumeTier]);

  const linkedForThisBroker = useMemo(
    () => wallet.linkedAccounts.filter((a) => a.slug === slug),
    [wallet.linkedAccounts, slug],
  );

  const handleCopyCode = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(ibStructure.partnerIbCode).catch(() => {});
    }
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleInlineLink = (e: React.FormEvent) => {
    e.preventDefault();
    const res = linkAccount({
      kind: 'broker',
      slug,
      name,
      logo: logo || `/logos/${slug}.png`,
      accountNumber,
      platform: selectedPlatform,
      accountType: activeAccount.accountType,
      ratePerLot: calculation.effectiveRatePerLot,
      monthlyLots: totalLots,
    });
    if (!res.ok) {
      setLinkStatus({ ok: false, msg: res.error || 'Could not link account.' });
      return;
    }
    setAccountNumber('');
    setLinkStatus({
      ok: true,
      msg: `Linked ${name} ${selectedPlatform} #${res.account?.accountNumber} (${activeAccount.accountType}) at $${calculation.effectiveRatePerLot.toFixed(2)}/lot!`,
    });
  };

  const portalHref = `/rebates/?broker=${encodeURIComponent(slug)}&account=${encodeURIComponent(
    activeAccount.accountType,
  )}&lots=${totalLots}`;

  return (
    <section
      id="cashback"
      aria-labelledby="broker-ib-calc-heading"
      className="mb-6 scroll-mt-24 overflow-hidden rounded-3xl border border-cyan-400/25 ph-glass-strong p-5 md:p-7"
      style={{
        background:
          'radial-gradient(ellipse 75% 55% at 0% 0%, rgba(16,185,129,0.13) 0%, transparent 58%), radial-gradient(ellipse 65% 50% at 100% 100%, rgba(56,189,248,0.12) 0%, transparent 60%), rgba(6,13,26,0.94)',
      }}
    >
      {/* Top Header Row */}
      <div className="flex flex-col gap-4 border-b border-white/10 pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 text-[13px] font-semibold text-emerald-300">
              <Zap className="h-3.5 w-3.5" />
              {name} Specific IB Rebate Calculator
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-1 text-[13px] font-medium text-sky-200">
              {ibStructure.settlementCadence}
            </span>
          </div>
          <h2
            id="broker-ib-calc-heading"
            className="text-[clamp(1.35rem,3vw,1.85rem)] font-bold leading-tight text-white"
          >
            Calculate Your {name} Cashback &amp; IB Commission Split
          </h2>
          <p className="mt-1.5 max-w-3xl text-[14px] leading-relaxed text-slate-300">
            {ibStructure.ibStructureSummary}
          </p>
        </div>

        {/* Partner IB Code Box */}
        <div className="shrink-0 rounded-2xl border border-emerald-400/30 bg-slate-950/80 p-3.5">
          <div className="text-[13px] font-medium text-slate-300">{name} Partner IB Code</div>
          <div className="mt-1 flex items-center gap-2.5">
            <code className="font-mono text-[15px] font-bold tracking-wide text-emerald-300">
              {ibStructure.partnerIbCode}
            </code>
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-[13px] font-semibold text-white transition hover:bg-white/20 cursor-pointer"
            >
              {copiedCode ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedCode ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
      </div>

      {/* Broker IB Model Explainer Strip */}
      <div className="mt-5 rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3.5 text-[13.5px] text-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-semibold text-sky-300">IB Compensation Model: </span>
            <span className="font-medium text-white">{ibStructure.ibModelHeadline}</span>
          </div>
          {ibStructure.officialIb?.url && (
            <a
              href={ibStructure.officialIb.url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-sky-300 underline-offset-2 hover:underline"
            >
              Official {name} Partner Terms
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
        <p className="mt-1 text-[13px] text-slate-300">
          <span className="font-semibold text-emerald-300">{activeAccount.basisLabel}:</span>{' '}
          {activeAccount.basisDetail}
        </p>
      </div>

      {/* Main 2-Column Interactive Calculator */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN: Controls (7 cols) */}
        <div className="space-y-5 lg:col-span-7">
          {/* 1. Account Type Selector */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-[13.5px] font-semibold text-white">
                1. Choose {name} Account Type
              </label>
              <span className="text-[13px] text-slate-300">
                {ibStructure.accounts.length}{' '}
                {ibStructure.accounts.length === 1 ? 'account tier' : 'account tiers'}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {ibStructure.accounts.map((acct, idx) => {
                const selected = idx === selectedAcctIdx;
                const effFx = (acct.baseForexRebatePerLot * activeVolumeTier.multiplier).toFixed(2);
                return (
                  <button
                    key={acct.accountType}
                    type="button"
                    onClick={() => setSelectedAcctIdx(idx)}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-left transition cursor-pointer ${
                      selected
                        ? 'border-emerald-400 bg-emerald-500/15 text-white shadow-[0_0_18px_rgba(16,185,129,0.18)]'
                        : 'border-white/12 bg-slate-900/65 text-slate-200 hover:border-white/25 hover:bg-slate-900'
                    }`}
                  >
                    <div>
                      <div className="text-[14.5px] font-bold text-white">{acct.accountType}</div>
                      <div className="text-[13px] text-slate-300">{acct.basisLabel}</div>
                    </div>
                    <div className="text-right">
                      <div className="ph-money text-[15px] font-bold text-emerald-300">${effFx}/lot</div>
                      <div className="text-[13px] text-slate-400">FX Rebate</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Mode Toggle + Asset Class Selection */}
          <div>
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-[13.5px] font-semibold text-white">
                2. Select Traded Instrument &amp; Monthly Volume
              </span>
              <div className="inline-flex rounded-xl border border-white/12 bg-slate-950/80 p-1">
                <button
                  type="button"
                  onClick={() => setCalcMode('single')}
                  className={`rounded-lg px-3 py-1 text-[13px] font-semibold transition cursor-pointer ${
                    calcMode === 'single'
                      ? 'bg-sky-500/25 text-sky-200 border border-sky-400/40'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Single Asset
                </button>
                <button
                  type="button"
                  onClick={() => setCalcMode('mix')}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1 text-[13px] font-semibold transition cursor-pointer ${
                    calcMode === 'mix'
                      ? 'bg-sky-500/25 text-sky-200 border border-sky-400/40'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Multi-Asset Mix
                </button>
              </div>
            </div>

            {calcMode === 'single' ? (
              <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-950/65 p-4">
                {/* Asset Class Pills */}
                <div className="flex flex-wrap gap-2">
                  {ASSET_KEYS.map((key) => {
                    const active = selectedAsset === key;
                    const rate = (activeAccount.assetRates[key] * activeVolumeTier.multiplier).toFixed(2);
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSelectedAsset(key)}
                        className={`rounded-xl border px-3 py-2 text-left text-[13px] transition cursor-pointer ${
                          active
                            ? 'border-sky-400 bg-sky-500/20 text-white font-semibold'
                            : 'border-white/10 bg-slate-900/80 text-slate-300 hover:border-white/25 hover:text-white'
                        }`}
                      >
                        <div>{ASSET_CLASS_META[key].shortLabel}</div>
                        <div className="ph-money text-[13px] font-bold text-emerald-300">${rate}/lot</div>
                      </button>
                    );
                  })}
                </div>

                <div className="text-[13px] text-slate-300">
                  <span className="font-semibold text-slate-100">
                    {ASSET_CLASS_META[selectedAsset].label}:
                  </span>{' '}
                  {ASSET_CLASS_META[selectedAsset].lotSpec} ({ASSET_CLASS_META[selectedAsset].examplePairs})
                </div>

                {/* Slider + Numeric Input */}
                <div>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <label
                      htmlFor={`ib-lots-slider-${slug}`}
                      className="text-[13.5px] font-medium text-slate-200"
                    >
                      Monthly closed volume (standard round-turn lots)
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        id={`ib-lots-input-${slug}`}
                        type="number"
                        min={1}
                        max={2000}
                        value={singleLots}
                        onChange={(e) =>
                          setSingleLots(Math.max(1, Math.min(2000, Number(e.target.value) || 1)))
                        }
                        aria-label="Monthly standard lots"
                        className="w-20 rounded-lg border border-white/20 bg-slate-900 px-2.5 py-1 text-right font-mono text-[14px] font-bold text-white focus:border-emerald-400 focus:outline-none"
                      />
                      <span className="text-[13px] text-slate-300">lots/mo</span>
                    </div>
                  </div>

                  <input
                    id={`ib-lots-slider-${slug}`}
                    type="range"
                    min={1}
                    max={500}
                    value={Math.min(500, singleLots)}
                    onChange={(e) => setSingleLots(Number(e.target.value))}
                    className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-emerald-400"
                  />

                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <span className="text-[13px] text-slate-400">Quick presets:</span>
                    {LOT_PRESETS.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setSingleLots(preset)}
                        className={`rounded-lg border px-2.5 py-1 text-[13px] font-medium transition cursor-pointer ${
                          singleLots === preset
                            ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                            : 'border-white/10 bg-slate-900 text-slate-300 hover:border-white/25 hover:text-white'
                        }`}
                      >
                        {preset} lots
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* Multi-Asset Portfolio Mix Inputs */
              <div className="space-y-2.5 rounded-2xl border border-white/10 bg-slate-950/65 p-4">
                <p className="text-[13px] text-slate-300">
                  Enter your monthly round-turn lots per instrument class to compute your blended {name} IB rebate:
                </p>
                {ASSET_KEYS.map((key) => {
                  const effRate = (
                    activeAccount.assetRates[key] * activeVolumeTier.multiplier
                  ).toFixed(2);
                  const val = mixLots[key] || 0;
                  return (
                    <div
                      key={key}
                      className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/70 px-3.5 py-2.5"
                    >
                      <div>
                        <div className="text-[13.5px] font-semibold text-white">
                          {ASSET_CLASS_META[key].shortLabel}
                        </div>
                        <div className="text-[13px] text-emerald-300">${effRate}/lot rebate</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={0}
                          max={2000}
                          value={val}
                          aria-label={`${ASSET_CLASS_META[key].shortLabel} monthly lots`}
                          onChange={(e) =>
                            setMixLots((prev) => ({
                              ...prev,
                              [key]: Math.max(0, Math.min(2000, Number(e.target.value) || 0)),
                            }))
                          }
                          className="w-20 rounded-lg border border-white/20 bg-slate-950 px-2.5 py-1 text-right font-mono text-[14px] font-bold text-white focus:border-emerald-400 focus:outline-none"
                        />
                        <span className="text-[13px] text-slate-300">lots</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 3. Master IB Pass-Through Tier Strip */}
          <div className="rounded-2xl border border-white/10 bg-slate-900/65 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
              <span className="font-semibold text-white">
                3. Master IB Pass-Through Tier ({totalLots} lots/mo)
              </span>
              <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 font-bold text-emerald-300">
                {activeVolumeTier.label}: {activeVolumeTier.ibPassThroughPct}% of IB Commission Pool
              </span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {ibStructure.volumeTiers.map((t) => {
                const isCurrent = t.id === activeVolumeTier.id;
                return (
                  <div
                    key={t.id}
                    className={`rounded-xl border px-3 py-2 text-[13px] ${
                      isCurrent
                        ? 'border-emerald-400/50 bg-emerald-500/15 text-white'
                        : 'border-white/10 bg-slate-950/60 text-slate-400'
                    }`}
                  >
                    <div className="font-bold text-white">{t.ibPassThroughPct}% IB Share</div>
                    <div>
                      {t.maxLots ? `${t.minLots}–${t.maxLots} lots` : `${t.minLots}+ lots (VIP)`}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Live Cashback Output + Inline Account Linker (5 cols) */}
        <div className="flex flex-col justify-between rounded-2xl border border-emerald-400/30 bg-slate-950/85 p-5 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between text-[13px]">
              <span className="font-semibold uppercase tracking-wider text-emerald-300">
                Estimated Cash Rebate
              </span>
              <span className="font-mono text-slate-300">
                {activeAccount.accountType} · {totalLots} lots/mo
              </span>
            </div>

            <div className="mt-2 flex items-baseline gap-2.5">
              <span className="ph-money text-[clamp(2.25rem,4.5vw,3.1rem)] font-extrabold leading-none text-white">
                ${calculation.monthlyUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className="text-[14px] font-medium text-slate-300">/ month</span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2.5">
                <div className="text-[13px] text-slate-400">Quarterly (3 mos)</div>
                <div className="ph-money mt-0.5 text-[16px] font-bold text-sky-300">
                  ${calculation.quarterlyUsd.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2.5">
                <div className="text-[13px] text-slate-400">Annual (12 mos)</div>
                <div className="ph-money mt-0.5 text-[16px] font-bold text-emerald-300">
                  ${calculation.annualUsd.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                </div>
              </div>
            </div>

            {/* IB Commission Split Ledger */}
            <div className="mt-4 space-y-2 rounded-xl border border-white/10 bg-slate-900/60 p-3.5 text-[13px]">
              <div className="flex items-center justify-between text-slate-300">
                <span>Est. Gross {name} IB Pool:</span>
                <span className="ph-money font-semibold text-slate-100">
                  ${calculation.grossIbPoolPerLot.toFixed(2)} / lot
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span>Your Pass-Through ({activeVolumeTier.ibPassThroughPct}%):</span>
                <span className="ph-money font-bold text-emerald-300">
                  ${calculation.effectiveRatePerLot.toFixed(2)} / lot
                </span>
              </div>
              {netCostComparison && (
                <div className="border-t border-white/10 pt-2">
                  <div className="flex items-center justify-between text-slate-200">
                    <span className="inline-flex items-center gap-1 font-medium text-sky-300">
                      <TrendingDown className="h-3.5 w-3.5" />
                      Net EUR/USD Cost After Rebate:
                    </span>
                    <span className="ph-money font-bold text-white">
                      ${netCostComparison.netAfter.toFixed(2)}/lot{' '}
                      <span className="text-emerald-300">(-{netCostComparison.savedPct}%)</span>
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Inline Account Linker */}
            <form onSubmit={handleInlineLink} className="mt-4 space-y-2.5 border-t border-white/10 pt-4">
              <div className="flex items-center justify-between text-[13px]">
                <span className="font-semibold text-white">
                  Tag Your {name} Account Instantly
                </span>
                {!isAuthenticated && (
                  <button
                    type="button"
                    onClick={() => openAuthModal()}
                    className="font-semibold text-sky-300 underline-offset-2 hover:underline cursor-pointer"
                  >
                    Sign in to sync
                  </button>
                )}
              </div>

              <div className="grid grid-cols-[118px_1fr] gap-2">
                <select
                  value={selectedPlatform}
                  onChange={(e) => setSelectedPlatform(e.target.value as TradingPlatform)}
                  aria-label={`${name} trading platform`}
                  className="rounded-xl border border-white/15 bg-slate-900 px-2.5 py-2 text-[13px] font-medium text-white focus:border-emerald-400 focus:outline-none"
                >
                  {availablePlatforms.map((plat) => (
                    <option key={plat} value={plat}>
                      {plat}
                    </option>
                  ))}
                </select>
                <input
                  id={`ib-acct-${slug}`}
                  type="text"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder={`${selectedPlatform} Account # (e.g. 88412095)`}
                  aria-label={`${name} trading account number`}
                  className="rounded-xl border border-white/15 bg-slate-900 px-3 py-2 text-[13.5px] text-white placeholder:text-slate-400 focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-[14px] font-bold text-slate-950 transition hover:bg-emerald-400 cursor-pointer"
              >
                <Wallet className="h-4 w-4" />
                Activate {name} Cashback (${calculation.effectiveRatePerLot.toFixed(2)}/lot)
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

              {linkedForThisBroker.length > 0 && (
                <div className="rounded-xl border border-sky-400/30 bg-sky-500/10 px-3 py-2 text-[13px] text-sky-200">
                  ✓ {linkedForThisBroker.length} {name}{' '}
                  {linkedForThisBroker.length === 1 ? 'account' : 'accounts'} active in your Rebate Wallet.
                </div>
              )}
            </form>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3.5 text-[13px]">
            <Link
              href={portalHref}
              className="inline-flex items-center gap-1 font-semibold text-sky-300 hover:text-sky-200 hover:underline"
            >
              Configure USDT / Wise / PayPal Payouts
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            {affiliateUrl && (
              <a
                href={affiliateUrl}
                target="_blank"
                rel="noopener sponsored"
                className="inline-flex items-center gap-1 font-semibold text-emerald-300 hover:text-emerald-200 hover:underline"
              >
                Open {name} Account
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Sub-Account IB Transfer Tip */}
      <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-[13px] leading-relaxed text-slate-300">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
        <div>
          <span className="font-semibold text-white">Existing {name} client? </span>
          {ibStructure.subAccountTransferTip}
        </div>
      </div>

      {/* Complete Broker IB Rebate Schedule Matrix (All Accounts x All Asset Classes) */}
      <div className="mt-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-[16px] font-bold text-white">
            {name} IB Cashback Schedule by Account &amp; Asset Class ({activeVolumeTier.ibPassThroughPct}% Tier)
          </h3>
          <span className="text-[13px] text-slate-400">
            Zero spread markup · Paid per closed standard lot
          </span>
        </div>
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-slate-950/60">
          <table className="w-full min-w-[640px] border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-white/10 bg-slate-900/70 text-[13px] text-slate-300">
                <th scope="col" className="px-4 py-3 font-semibold text-white">
                  {name} Account
                </th>
                <th scope="col" className="px-3 py-3 font-medium">
                  IB Basis
                </th>
                <th scope="col" className="px-3 py-3 text-right font-medium">
                  Forex (FX)
                </th>
                <th scope="col" className="px-3 py-3 text-right font-medium">
                  Gold (XAU/USD)
                </th>
                <th scope="col" className="px-3 py-3 text-right font-medium">
                  Indices (US100)
                </th>
                <th scope="col" className="px-3 py-3 text-right font-medium">
                  Oil (WTI)
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium">
                  Est. @ {totalLots} lots/mo
                </th>
              </tr>
            </thead>
            <tbody>
              {ibStructure.accounts.map((row, idx) => {
                const mult = activeVolumeTier.multiplier;
                const fx = row.assetRates.forex * mult;
                const gold = row.assetRates.metals * mult;
                const idxRate = row.assetRates.indices * mult;
                const oil = row.assetRates.energies * mult;
                const estMonthly = fx * totalLots;
                const isSelected = idx === selectedAcctIdx;
                return (
                  <tr
                    key={row.accountType}
                    onClick={() => setSelectedAcctIdx(idx)}
                    className={`border-t border-white/10 transition cursor-pointer ${
                      isSelected ? 'bg-emerald-500/10' : 'hover:bg-white/[0.03]'
                    }`}
                  >
                    <th scope="row" className="px-4 py-3 font-bold text-white">
                      <span className="inline-flex items-center gap-2">
                        {row.accountType}
                        {isSelected && (
                          <span className="rounded-full border border-emerald-400/40 bg-emerald-500/20 px-2 py-0.5 text-[13px] font-semibold text-emerald-300">
                            Selected
                          </span>
                        )}
                      </span>
                    </th>
                    <td className="px-3 py-3 text-slate-300">{row.basisLabel}</td>
                    <td className="ph-money px-3 py-3 text-right font-bold text-emerald-300">
                      ${fx.toFixed(2)}
                    </td>
                    <td className="ph-money px-3 py-3 text-right font-semibold text-slate-100">
                      ${gold.toFixed(2)}
                    </td>
                    <td className="ph-money px-3 py-3 text-right text-slate-200">
                      ${idxRate.toFixed(2)}
                    </td>
                    <td className="ph-money px-3 py-3 text-right text-slate-200">
                      ${oil.toFixed(2)}
                    </td>
                    <td className="ph-money px-4 py-3 text-right font-bold text-sky-300">
                      ${estMonthly.toFixed(0)}/mo
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
