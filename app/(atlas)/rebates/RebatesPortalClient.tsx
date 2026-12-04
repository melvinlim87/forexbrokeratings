'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Wallet,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Copy,
  Check,
  ArrowRight,
  Trash2,
  Bell,
  DollarSign,
  TrendingDown,
  Lock,
  Layers,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { BrokerLogo } from '@/app/preview-hero/_components/BrokerLogo';
import { useBrokerAuth } from '@/lib/auth-context';
import {
  PAYOUT_METHOD_LABELS,
  partnerIbCodeFor,
  type PayoutMethod,
  type TradingPlatform,
  useRebatesStore,
} from '@/lib/rebates-store';
import { brokerPath, firmPath } from '@/lib/routes';

export interface RebateBrokerOption {
  slug: string;
  name: string;
  rating: number;
  regulators: string[];
  spreadEurUsd: number | null;
  commissionRt: number;
  defaultRate: number;
  accounts: [string, number][];
}

export interface RebatePropOption {
  slug: string;
  name: string;
  rating: number;
  model: string;
  price100k: number;
  cashbackUsd: number;
  promoCode: string | null;
}

const PLATFORMS: TradingPlatform[] = ['MT5', 'MT4', 'cTrader', 'TradingView', 'Proprietary'];

export default function RebatesPortalClient({
  brokers,
  props,
}: {
  brokers: RebateBrokerOption[];
  props: RebatePropOption[];
}) {
  const searchParams = useSearchParams();
  const { user, isAuthenticated, openAuthModal } = useBrokerAuth();
  const {
    wallet,
    hydrated,
    totals,
    linkAccount,
    updateAccountLots,
    removeAccount,
    savePayoutConfig,
    requestPayout,
    toggleWatch,
  } = useRebatesStore(user?.email);

  const [entityKind, setEntityKind] = useState<'broker' | 'prop'>('broker');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrokerSlug, setSelectedBrokerSlug] = useState(brokers[0]?.slug || 'pepperstone');
  const [selectedPropSlug, setSelectedPropSlug] = useState(props[0]?.slug || 'ftmo');
  const [accountTypeIdx, setAccountTypeIdx] = useState(0);
  const [platform, setPlatform] = useState<TradingPlatform>('MT5');
  const [accountNumber, setAccountNumber] = useState('');
  const [monthlyLots, setMonthlyLots] = useState(40);
  const [copiedCode, setCopiedCode] = useState(false);
  const [linkFeedback, setLinkFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Payout form state
  const [payoutMethod, setPayoutMethod] = useState<PayoutMethod>('usdt-trc20');
  const [payoutDest, setPayoutDest] = useState('');
  const [minAutoUsd, setMinAutoUsd] = useState(50);
  const [autoMonthly, setAutoMonthly] = useState(true);
  const [payoutFeedback, setPayoutFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Prefill from URL params (?broker=pepperstone&account=Razor&lots=50 or ?firm=ftmo)
  useEffect(() => {
    const qBroker = searchParams.get('broker');
    const qFirm = searchParams.get('firm');
    const qLots = Number(searchParams.get('lots'));
    const qAcct = searchParams.get('account');

    if (qFirm && props.some((p) => p.slug === qFirm)) {
      setEntityKind('prop');
      setSelectedPropSlug(qFirm);
    } else if (qBroker && brokers.some((b) => b.slug === qBroker)) {
      setEntityKind('broker');
      setSelectedBrokerSlug(qBroker);
      const found = brokers.find((b) => b.slug === qBroker);
      if (found && qAcct) {
        const idx = found.accounts.findIndex(([n]) => n.toLowerCase() === qAcct.toLowerCase());
        if (idx >= 0) setAccountTypeIdx(idx);
      }
    }
    if (Number.isFinite(qLots) && qLots >= 1 && qLots <= 2000) {
      setMonthlyLots(Math.round(qLots));
    }
  }, [searchParams, brokers, props]);

  // Sync saved payout settings into form
  useEffect(() => {
    if (!hydrated) return;
    setPayoutMethod(wallet.payoutConfig.method);
    setPayoutDest(wallet.payoutConfig.destination);
    setMinAutoUsd(wallet.payoutConfig.minAutoPayoutUsd);
    setAutoMonthly(wallet.payoutConfig.autoMonthly);
  }, [hydrated, wallet.payoutConfig]);

  const activeBroker = useMemo(
    () => brokers.find((b) => b.slug === selectedBrokerSlug) ?? brokers[0],
    [brokers, selectedBrokerSlug],
  );
  const activeProp = useMemo(
    () => props.find((p) => p.slug === selectedPropSlug) ?? props[0],
    [props, selectedPropSlug],
  );

  useEffect(() => {
    setAccountTypeIdx(0);
  }, [selectedBrokerSlug]);

  const filteredBrokers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return (q ? brokers.filter((b) => b.name.toLowerCase().includes(q) || b.slug.includes(q)) : brokers).slice(0, 12);
  }, [brokers, searchQuery]);

  const filteredProps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return (q ? props.filter((p) => p.name.toLowerCase().includes(q) || p.slug.includes(q)) : props).slice(0, 12);
  }, [props, searchQuery]);

  const activeAccountTuple = activeBroker?.accounts[accountTypeIdx] ?? ['Standard', activeBroker?.defaultRate ?? 4];
  const currentRate = entityKind === 'broker' ? activeAccountTuple[1] : activeProp?.cashbackUsd ?? 25;
  const estMonthly = entityKind === 'broker' ? Math.round(currentRate * monthlyLots * 100) / 100 : currentRate;

  // Gross vs Net EUR/USD cost per standard lot
  const grossCostPerLot = useMemo(() => {
    if (entityKind !== 'broker' || !activeBroker) return 10;
    const spreadUsd = (activeBroker.spreadEurUsd ?? 0.8) * 10;
    return Math.max(3.5, Math.round((spreadUsd + (activeBroker.commissionRt ?? 0)) * 100) / 100);
  }, [entityKind, activeBroker]);
  const netCostPerLot = Math.max(0.5, Math.round((grossCostPerLot - currentRate) * 100) / 100);
  const savingsPct = Math.min(65, Math.max(8, Math.round(((grossCostPerLot - netCostPerLot) / grossCostPerLot) * 100)));

  const currentIbCode = partnerIbCodeFor(entityKind === 'broker' ? activeBroker?.slug || 'broker' : activeProp?.slug || 'prop');

  const handleCopyIb = () => {
    navigator.clipboard?.writeText(currentIbCode).catch(() => undefined);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleLinkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLinkFeedback(null);

    if (!isAuthenticated) {
      openAuthModal('cashback');
      setLinkFeedback({
        ok: false,
        text: 'Sign in or create your free member profile in 10 seconds to bind cashback payouts to your wallet.',
      });
      return;
    }

    const res =
      entityKind === 'broker' && activeBroker
        ? linkAccount({
            kind: 'broker',
            slug: activeBroker.slug,
            name: activeBroker.name,
            logo: `/logos/${activeBroker.slug}.png`,
            accountNumber,
            platform,
            accountType: activeAccountTuple[0],
            ratePerLot: currentRate,
            monthlyLots,
          })
        : activeProp
          ? linkAccount({
              kind: 'prop',
              slug: activeProp.slug,
              name: activeProp.name,
              logo: `/logos/${activeProp.slug}.png`,
              accountNumber,
              platform,
              accountType: activeProp.model || 'Evaluation',
              ratePerLot: activeProp.cashbackUsd,
              monthlyLots: 1,
            })
          : { ok: false, error: 'Select a verified broker or prop firm first.' };

    if (!res.ok) {
      setLinkFeedback({ ok: false, text: res.error || 'Could not link account.' });
      return;
    }

    setAccountNumber('');
    setLinkFeedback({
      ok: true,
      text: `Success! ${res.account?.name} account #${res.account?.accountNumber} is now linked under IB code ${res.account?.ibPartnerCode}.`,
    });
  };

  const handleSavePayout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      openAuthModal('cashback');
      return;
    }
    const res = savePayoutConfig({
      method: payoutMethod,
      destination: payoutDest,
      minAutoPayoutUsd: minAutoUsd,
      autoMonthly,
    });
    setPayoutFeedback(
      res.ok
        ? { ok: true, text: `Saved ${PAYOUT_METHOD_LABELS[payoutMethod].label} payout settings.` }
        : { ok: false, text: res.error || 'Invalid payout details.' },
    );
  };

  const handleWithdrawNow = () => {
    if (!isAuthenticated) {
      openAuthModal('cashback');
      return;
    }
    const res = requestPayout();
    setPayoutFeedback(
      res.ok
        ? {
            ok: true,
            text: `Withdrawal of $${res.record?.amountUsd.toFixed(2)} scheduled (${res.record?.txRef}) to ${res.record?.destinationMasked}.`,
          }
        : { ok: false, text: res.error || 'Unable to process withdrawal.' },
    );
  };

  return (
    <div className="space-y-14">
      {/* 1. HERO + MEMBER WALLET SUMMARY */}
      <section className="relative overflow-hidden rounded-3xl border border-emerald-400/25 bg-gradient-to-br from-[#061527] via-[#040D1A] to-[#071B1E] p-6 md:p-10 shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-500/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-sky-500/15 blur-3xl"
        />

        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-3.5 py-1 text-[13px] font-semibold text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              Zero Spread Markup · Paid From Broker IB Commission
            </div>
            <h1 className="mt-4 font-display text-[34px] font-bold leading-[1.12] text-white sm:text-[44px]">
              FX Rebate Cashback &amp; Trader Wallet
            </h1>
            <p className="mt-3 text-[16px] leading-relaxed text-slate-200">
              Earn automatic cash rebates on every standard lot you trade — win or lose — at Tier-1 regulated brokers.
              Your spreads, raw commissions, and execution speed stay <strong className="text-white">100% identical</strong> to opening directly.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!isAuthenticated ? (
              <button
                type="button"
                onClick={() => openAuthModal('cashback')}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-sky-400 px-5 py-3.5 text-[15px] font-bold text-[#030A14] shadow-lg shadow-emerald-500/20 transition-transform hover:scale-[1.02]"
              >
                <Wallet className="h-4 w-4" />
                Sign In / Activate Free Wallet
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <div className="rounded-2xl border border-emerald-400/35 bg-[#07192B]/90 px-5 py-3.5">
                <p className="text-[13px] text-emerald-300 font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" />
                  Cashback Member Active
                </p>
                <p className="mt-0.5 text-[15px] font-bold text-white">{user?.name} ({user?.email})</p>
              </div>
            )}
            <a
              href="#link-account"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.06] px-5 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-white/[0.12]"
            >
              Link Trading Account
            </a>
          </div>
        </div>

        {/* 4 Live Wallet KPIs */}
        <div className="relative z-10 mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(() => {
            const showPreview = !isAuthenticated && totals.linkedCount === 0;
            const displayMonthly = showPreview ? estMonthly : totals.estimatedMonthlyUsd;
            const displayYearly = showPreview ? Math.round(estMonthly * 12) : totals.estimatedYearlyUsd;
            return (
              <div className="rounded-2xl border border-emerald-400/20 bg-[#06101F]/90 p-5 transition-colors hover:border-emerald-400/40">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[13.5px] font-medium text-slate-300">
                    {showPreview ? 'Projected Monthly Rebate' : 'Estimated Monthly Rebate'}
                  </p>
                  {showPreview && (
                    <span className="rounded-md border border-emerald-400/35 bg-emerald-500/10 px-2 py-0.5 text-[13px] font-semibold text-emerald-300">
                      Preview
                    </span>
                  )}
                </div>
                <p className="tnum mt-2 font-display text-[34px] font-bold leading-none text-emerald-300">
                  ${displayMonthly.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="mt-2 text-[13px] text-slate-300">
                  {showPreview
                    ? `$${displayYearly.toLocaleString('en-US')}/yr at ${entityKind === 'broker' ? `${monthlyLots} lots/mo (${activeBroker?.name})` : activeProp?.name}`
                    : `$${displayYearly.toLocaleString('en-US', { maximumFractionDigits: 0 })}/yr projected at current volume`}
                </p>
              </div>
            );
          })()}

          <div className="rounded-2xl border border-white/12 bg-[#06101F]/90 p-5">
            <p className="text-[13.5px] font-medium text-slate-300">Available Accrued Balance</p>
            <div className="mt-2 flex items-baseline justify-between gap-2">
              <p className="tnum font-display text-[34px] font-bold leading-none text-white">
                ${totals.availableBalanceUsd.toFixed(2)}
              </p>
              {totals.availableBalanceUsd > 0 && (
                <button
                  type="button"
                  onClick={handleWithdrawNow}
                  className="rounded-lg bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-1 text-[13px] font-semibold text-emerald-200 hover:bg-emerald-500/30"
                >
                  Withdraw
                </button>
              )}
            </div>
            <p className="mt-2 text-[13px] text-slate-300">
              Lifetime paid: <span className="tnum text-white font-semibold">${totals.lifetimePaidUsd.toFixed(2)}</span>
            </p>
          </div>

          <div className="rounded-2xl border border-white/12 bg-[#06101F]/90 p-5">
            <p className="text-[13.5px] font-medium text-slate-300">Linked Trading Accounts</p>
            <p className="tnum mt-2 font-display text-[34px] font-bold leading-none text-sky-300">
              {totals.linkedCount}
            </p>
            <p className="mt-2 text-[13px] text-slate-300">
              Supports MT4, MT5, cTrader &amp; TradingView IDs
            </p>
          </div>

          <div className="rounded-2xl border border-white/12 bg-[#06101F]/90 p-5">
            <p className="text-[13.5px] font-medium text-slate-300">Payout Method &amp; Speed</p>
            <p className="mt-2 font-display text-[22px] font-bold leading-tight text-white">
              {PAYOUT_METHOD_LABELS[wallet.payoutConfig.method].label}
            </p>
            <p className="mt-2 text-[13px] text-emerald-300">
              {wallet.payoutConfig.destination ? 'Configured & ready' : 'Set payout wallet below →'}
            </p>
          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE 3-STEP ACCOUNT LINKER */}
      <section id="link-account" className="scroll-mt-20 grid grid-cols-1 gap-8 lg:grid-cols-[1.25fr_1fr]">
        <div className="atl-panel p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-atl-line pb-5">
            <div>
              <span className="text-[13px] font-semibold uppercase tracking-wider text-sky-300">Step-by-Step Activation</span>
              <h2 className="mt-1 font-display text-[28px] font-bold text-white">Link Your Broker or Prop Account</h2>
            </div>
            <div className="inline-flex rounded-xl border border-atl-line bg-[#040B16] p-1">
              <button
                type="button"
                onClick={() => setEntityKind('broker')}
                className={`rounded-lg px-3.5 py-2 text-[13.5px] font-semibold transition-colors ${
                  entityKind === 'broker' ? 'bg-sky-500/20 text-sky-200 border border-sky-400/40' : 'text-slate-300 hover:text-white'
                }`}
              >
                Forex / CFD Brokers
              </button>
              <button
                type="button"
                onClick={() => setEntityKind('prop')}
                className={`rounded-lg px-3.5 py-2 text-[13.5px] font-semibold transition-colors ${
                  entityKind === 'prop' ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40' : 'text-slate-300 hover:text-white'
                }`}
              >
                Prop Firm Challenges
              </button>
            </div>
          </div>

          <form onSubmit={handleLinkSubmit} className="mt-6 space-y-6">
            {/* Step 1: Pick Regulated Broker or Prop Firm with White-Badge Logos */}
            <div>
              <label htmlFor="rebate-entity-search" className="block text-[14px] font-semibold text-white">
                1. Choose {entityKind === 'broker' ? 'Verified Tier-1 / Regulated Broker' : 'Verified Prop Firm'}
              </label>
              <input
                id="rebate-entity-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Filter ${entityKind === 'broker' ? 'brokers (e.g. Pepperstone, IC Markets, IG, XM)…' : 'prop firms (e.g. FTMO, FundedNext, The5ers)…'}`}
                className="mt-2 h-11 w-full rounded-xl border border-white/15 bg-[#050C18] px-4 text-[14.5px] text-white placeholder:text-slate-400 outline-none focus:border-sky-400"
              />

              <div className="mt-3 grid max-h-68 grid-cols-1 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-2 xl:grid-cols-3">
                {entityKind === 'broker'
                  ? filteredBrokers.map((b) => {
                      const active = b.slug === activeBroker?.slug;
                      return (
                        <button
                          key={b.slug}
                          type="button"
                          onClick={() => setSelectedBrokerSlug(b.slug)}
                          className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all ${
                            active
                              ? 'border-emerald-400 bg-emerald-500/15 shadow-[0_0_20px_rgba(16,185,129,0.18)]'
                              : 'border-white/10 bg-[#071120] hover:border-white/25 hover:bg-[#0B192E]'
                          }`}
                        >
                          <BrokerLogo logo={`/logos/${b.slug}.png`} name={b.name} logoColor="#38BDF8" size={38} />
                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-1 text-[13.5px] font-semibold leading-tight text-white">{b.name}</p>
                            <p className="tnum mt-0.5 text-[13px] font-medium text-emerald-300">${b.defaultRate.toFixed(2)}/lot</p>
                          </div>
                        </button>
                      );
                    })
                  : filteredProps.map((p) => {
                      const active = p.slug === activeProp?.slug;
                      return (
                        <button
                          key={p.slug}
                          type="button"
                          onClick={() => setSelectedPropSlug(p.slug)}
                          className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all ${
                            active
                              ? 'border-emerald-400 bg-emerald-500/15 shadow-[0_0_20px_rgba(16,185,129,0.18)]'
                              : 'border-white/10 bg-[#071120] hover:border-white/25 hover:bg-[#0B192E]'
                          }`}
                        >
                          <BrokerLogo logo={`/logos/${p.slug}.png`} name={p.name} logoColor="#10B981" size={38} />
                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-1 text-[13.5px] font-semibold leading-tight text-white">{p.name}</p>
                            <p className="tnum mt-0.5 text-[13px] font-medium text-emerald-300">${p.cashbackUsd} rebate</p>
                          </div>
                        </button>
                      );
                    })}
              </div>
            </div>

            {/* Step 2: IB Partner Tag Instruction Box */}
            <div className="rounded-2xl border border-sky-400/30 bg-[#07162B] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[13.5px] font-semibold text-sky-200">
                    2. Use Partner IB Code when opening or transferring at {entityKind === 'broker' ? activeBroker?.name : activeProp?.name}
                  </p>
                  <p className="mt-0.5 text-[13px] text-slate-300">
                    Already have an account? Send a 1-line IB transfer email in your client portal quoting this Partner ID:
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyIb}
                  className="inline-flex items-center gap-2 rounded-xl border border-sky-300/40 bg-sky-500/15 px-3.5 py-2 font-mono text-[14px] font-bold text-white hover:bg-sky-500/25"
                >
                  <span>{currentIbCode}</span>
                  {copiedCode ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4 text-sky-300" />}
                </button>
              </div>
            </div>

            {/* Step 3: Account Type, Platform, Account ID & Monthly Volume */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {entityKind === 'broker' && activeBroker && (
                <div>
                  <span className="mb-1.5 block text-[13.5px] font-semibold text-white">Account Tier</span>
                  <div className="flex flex-wrap gap-2">
                    {activeBroker.accounts.map(([acctName, acctRate], idx) => (
                      <button
                        key={acctName}
                        type="button"
                        onClick={() => setAccountTypeIdx(idx)}
                        className={`rounded-lg border px-3 py-2 text-[13.5px] font-semibold transition-colors ${
                          accountTypeIdx === idx
                            ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                            : 'border-white/15 bg-[#060E1B] text-slate-200 hover:border-white/30'
                        }`}
                      >
                        {acctName} · <span className="tnum">${acctRate.toFixed(2)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <span className="mb-1.5 block text-[13.5px] font-semibold text-white">Trading Platform</span>
                <div className="flex flex-wrap gap-1.5">
                  {PLATFORMS.map((pf) => (
                    <button
                      key={pf}
                      type="button"
                      onClick={() => setPlatform(pf)}
                      className={`rounded-lg border px-3 py-2 text-[13.5px] font-semibold transition-colors ${
                        platform === pf
                          ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                          : 'border-white/15 bg-[#060E1B] text-slate-200 hover:border-white/30'
                      }`}
                    >
                      {pf}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="trading-acct-id" className="mb-1.5 block text-[13.5px] font-semibold text-white">
                  3. {entityKind === 'broker' ? 'Trading Account Number (MT4/MT5/cTrader)' : 'Challenge Order / Login ID'}
                </label>
                <input
                  id="trading-acct-id"
                  type="text"
                  required
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder={entityKind === 'broker' ? 'e.g. 88412095' : 'e.g. FTMO-994120'}
                  className="h-11 w-full rounded-xl border border-white/15 bg-[#050C18] px-4 text-[15px] text-white placeholder:text-slate-400 outline-none focus:border-emerald-400"
                />
              </div>

              {entityKind === 'broker' && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-[13.5px]">
                    <label htmlFor="rebate-lots-range" className="font-semibold text-white">Expected Monthly Lots</label>
                    <span className="tnum font-bold text-emerald-300">{monthlyLots} lots/mo</span>
                  </div>
                  <input
                    id="rebate-lots-range"
                    type="range"
                    min={5}
                    max={500}
                    step={5}
                    value={monthlyLots}
                    onChange={(e) => setMonthlyLots(Number(e.target.value))}
                    style={{ ['--fill' as string]: `${((monthlyLots - 5) / 495) * 100}%` }}
                    className="atl-range mt-2 w-full"
                  />
                </div>
              )}
            </div>

            {linkFeedback && (
              <div
                role="status"
                className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-[14px] ${
                  linkFeedback.ok
                    ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-100'
                    : 'border-amber-400/40 bg-amber-500/15 text-amber-100'
                }`}
              >
                {linkFeedback.ok ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                )}
                <span>{linkFeedback.text}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-atl-line pt-5">
              <div>
                <p className="text-[13px] text-slate-300">Projected Rebate for This Account</p>
                <p className="tnum font-display text-[28px] font-bold text-emerald-300">
                  ${estMonthly.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  {entityKind === 'broker' ? (
                    <span className="text-[14px] font-normal text-slate-300"> / month (${(estMonthly * 12).toLocaleString()}/yr)</span>
                  ) : (
                    <span className="text-[14px] font-normal text-slate-300"> flat challenge cashback</span>
                  )}
                </p>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-sky-400 px-6 py-3.5 text-[15px] font-bold text-[#030A14] shadow-lg shadow-emerald-500/20 transition-transform hover:scale-[1.02]"
              >
                <Sparkles className="h-4 w-4" />
                Link Account &amp; Activate Cashback
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Live Effective Cost Visualizer + Selected Broker Proof */}
        <div className="flex flex-col gap-6">
          <div className="atl-panel p-6">
            <div className="flex items-center gap-3">
              <BrokerLogo
                logo={`/logos/${entityKind === 'broker' ? activeBroker?.slug : activeProp?.slug}.png`}
                name={(entityKind === 'broker' ? activeBroker?.name : activeProp?.name) || 'Broker'}
                logoColor="#38BDF8"
                size={54}
              />
              <div>
                <h3 className="font-display text-[22px] font-bold text-white">
                  {entityKind === 'broker' ? activeBroker?.name : activeProp?.name}
                </h3>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  {entityKind === 'broker' &&
                    activeBroker?.regulators.slice(0, 4).map((r) => (
                      <span
                        key={r}
                        className="rounded-md border border-emerald-400/40 bg-emerald-500/10 px-2 py-0.5 text-[13px] font-semibold text-emerald-300"
                      >
                        {r}
                      </span>
                    ))}
                  {entityKind === 'prop' && (
                    <span className="rounded-md border border-sky-400/40 bg-sky-500/10 px-2 py-0.5 text-[13px] font-semibold text-sky-200">
                      {activeProp?.model || 'Verified Prop Evaluation'}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {entityKind === 'broker' ? (
              <div className="mt-6 space-y-4">
                <div className="flex items-center justify-between text-[14px]">
                  <span className="flex items-center gap-1.5 font-semibold text-slate-200">
                    <TrendingDown className="h-4 w-4 text-emerald-300" />
                    Net Trading Cost Reduction (EUR/USD 1 Lot)
                  </span>
                  <span className="tnum rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[13px] font-bold text-emerald-300">
                    Save {savingsPct}%
                  </span>
                </div>

                <div className="space-y-3 rounded-xl border border-white/10 bg-[#050C18] p-4">
                  <div>
                    <div className="flex justify-between text-[13.5px] text-slate-300">
                      <span>Standard Direct All-In Cost</span>
                      <span className="tnum font-semibold text-white">${grossCostPerLot.toFixed(2)} / lot</span>
                    </div>
                    <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-white/10">
                      <div className="h-full w-full rounded-full bg-slate-400/70" />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[13.5px]">
                      <span className="font-semibold text-emerald-300">Effective Net Cost After Rebate</span>
                      <span className="tnum font-bold text-emerald-300">${netCostPerLot.toFixed(2)} / lot</span>
                    </div>
                    <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-sky-400 transition-all duration-500"
                        style={{ width: `${Math.max(20, 100 - savingsPct)}%` }}
                      />
                    </div>
                  </div>
                </div>

                <p className="text-[13.5px] leading-relaxed text-slate-300">
                  Every lot returns <strong className="text-white">${currentRate.toFixed(2)}</strong> straight to your cashback wallet regardless of trade direction or outcome.
                </p>
              </div>
            ) : (
              <div className="mt-6 rounded-xl border border-white/10 bg-[#050C18] p-4 space-y-2 text-[14px] text-slate-200">
                <p>
                  100K Challenge Benchmark: <strong className="tnum text-white">${activeProp?.price100k || 499}</strong>
                </p>
                <p>
                  Verified Cashback Bonus: <strong className="tnum text-emerald-300">${activeProp?.cashbackUsd} USD</strong> credited after evaluation purchase verification.
                </p>
                {activeProp?.promoCode && (
                  <p>
                    Stackable Promo Code: <span className="font-mono font-bold text-sky-300">{activeProp.promoCode}</span>
                  </p>
                )}
              </div>
            )}

            <div className="mt-5 flex flex-wrap gap-2.5 border-t border-white/10 pt-4">
              <Link
                href={
                  (entityKind === 'broker'
                    ? brokerPath(activeBroker?.slug || '')
                    : firmPath(activeProp?.slug || '')) || '/brokers/'
                }
                className="atl-btn text-[13.5px]"
              >
                Read Full Audit &amp; Licence Check
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Why Your Spreads Never Widen Card */}
          <div className="atl-panel p-6 space-y-3">
            <h3 className="flex items-center gap-2 font-display text-[20px] font-bold text-white">
              <Lock className="h-5 w-5 text-sky-300" />
              Why Your Spreads Never Widen
            </h3>
            <p className="text-[14px] leading-relaxed text-slate-200">
              Regulated brokers already budget a marketing referral fee inside their existing spread/commission. When you link your account under our Partner IB code, the broker pays us that institutional fee — and we share up to <strong className="text-emerald-300">80% of it back to you in cash</strong>.
            </p>
            <ul className="space-y-2 pt-1 text-[13.5px] text-slate-200">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                Identical raw spreads, swap rates, and execution servers
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                We never touch your trading capital — funds stay with your FCA/ASIC/MAS broker
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                Scam or unverified offshore brokers are strictly banned from our rebate pool
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 3. LINKED ACCOUNTS LEDGER & PAYOUT SETTINGS */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-[1.35fr_1fr]">
        {/* Active Linked Accounts Table */}
        <div className="atl-panel p-6 md:p-7">
          <div className="flex items-center justify-between gap-3 border-b border-atl-line pb-4">
            <div>
              <h2 className="font-display text-[24px] font-bold text-white flex items-center gap-2">
                <Layers className="h-5 w-5 text-sky-300" />
                Your Linked Cashback Accounts ({wallet.linkedAccounts.length})
              </h2>
              <p className="mt-0.5 text-[13.5px] text-slate-300">
                Adjust monthly lot volume anytime to forecast rebates across your portfolio.
              </p>
            </div>
          </div>

          {wallet.linkedAccounts.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-white/15 bg-[#050C18] p-8 text-center">
              <DollarSign className="mx-auto h-10 w-10 text-emerald-300/70" />
              <p className="mt-3 text-[16px] font-semibold text-white">No trading accounts linked yet</p>
              <p className="mx-auto mt-1 max-w-md text-[14px] text-slate-300">
                Use the linker above to add your first MT4, MT5, cTrader, or Prop Challenge ID and start accruing rebates automatically.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {wallet.linkedAccounts.map((acc) => {
                const monthly = acc.kind === 'broker' ? acc.ratePerLot * acc.monthlyLots : acc.ratePerLot;
                return (
                  <div
                    key={acc.id}
                    className="rounded-2xl border border-white/12 bg-[#06101F] p-4 transition-colors hover:border-white/25"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <BrokerLogo logo={acc.logo} name={acc.name} logoColor="#38BDF8" size={44} />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[15.5px] font-bold text-white">{acc.name}</span>
                            <span className="rounded-md bg-white/10 px-2 py-0.5 font-mono text-[13px] text-slate-200">
                              #{acc.accountNumber}
                            </span>
                            <span className="rounded-md border border-emerald-400/35 bg-emerald-500/10 px-2 py-0.5 text-[13px] font-semibold text-emerald-300">
                              Active Tracking
                            </span>
                          </div>
                          <p className="mt-0.5 text-[13px] text-slate-300">
                            {acc.platform} · {acc.accountType} · IB Tag <span className="font-mono text-sky-300">{acc.ibPartnerCode}</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="tnum text-[18px] font-bold text-emerald-300">
                            ${monthly.toFixed(2)}<span className="text-[13px] font-normal text-slate-300">{acc.kind === 'broker' ? '/mo' : ' flat'}</span>
                          </p>
                          <p className="tnum text-[13px] text-slate-300">
                            Accrued: <span className="text-white font-semibold">${acc.accruedBalanceUsd.toFixed(2)}</span>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeAccount(acc.id)}
                          aria-label={`Remove ${acc.name} account ${acc.accountNumber}`}
                          className="rounded-lg border border-white/10 p-2 text-slate-400 hover:border-rose-400/40 hover:bg-rose-500/10 hover:text-rose-300"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {acc.kind === 'broker' && (
                      <div className="mt-3 flex items-center gap-3 border-t border-white/10 pt-3 text-[13px]">
                        <span className="text-slate-300 whitespace-nowrap">Monthly Volume:</span>
                        <input
                          type="range"
                          min={1}
                          max={500}
                          value={acc.monthlyLots}
                          onChange={(e) => updateAccountLots(acc.id, Number(e.target.value))}
                          aria-label={`Monthly lots for ${acc.name}`}
                          style={{ ['--fill' as string]: `${(acc.monthlyLots / 500) * 100}%` }}
                          className="atl-range flex-1"
                        />
                        <span className="tnum font-semibold text-white w-20 text-right">{acc.monthlyLots} lots</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Payout Settings & Watchlist */}
        <div className="space-y-6">
          <div className="atl-panel p-6">
            <h2 className="font-display text-[22px] font-bold text-white flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-300" />
              Cashback Payout Settings
            </h2>
            <p className="mt-1 text-[13.5px] text-slate-300">
              Choose where automatic monthly rebates or instant withdrawals are sent.
            </p>

            <form onSubmit={handleSavePayout} className="mt-4 space-y-4">
              <div>
                <label htmlFor="payout-method" className="mb-1.5 block text-[13.5px] font-semibold text-white">
                  Payout Rail
                </label>
                <select
                  id="payout-method"
                  value={payoutMethod}
                  onChange={(e) => setPayoutMethod(e.target.value as PayoutMethod)}
                  className="h-11 w-full rounded-xl border border-white/15 bg-[#050C18] px-3.5 text-[14px] text-white outline-none focus:border-emerald-400"
                >
                  {(Object.keys(PAYOUT_METHOD_LABELS) as PayoutMethod[]).map((m) => (
                    <option key={m} value={m} className="bg-[#050C18] text-white">
                      {PAYOUT_METHOD_LABELS[m].label} — {PAYOUT_METHOD_LABELS[m].fee}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="payout-dest" className="mb-1.5 block text-[13.5px] font-semibold text-white">
                  Wallet Address / Account Email / IBAN
                </label>
                <input
                  id="payout-dest"
                  type="text"
                  value={payoutDest}
                  onChange={(e) => setPayoutDest(e.target.value)}
                  placeholder={PAYOUT_METHOD_LABELS[payoutMethod].placeholder}
                  className="h-11 w-full rounded-xl border border-white/15 bg-[#050C18] px-3.5 text-[14px] text-white placeholder:text-slate-400 outline-none focus:border-emerald-400"
                />
                <p className="mt-1 text-[13px] text-slate-300">
                  Typical settlement speed: <strong className="text-emerald-300">{PAYOUT_METHOD_LABELS[payoutMethod].speed}</strong>
                </p>
              </div>

              <label className="flex items-center gap-2.5 text-[13.5px] text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoMonthly}
                  onChange={(e) => setAutoMonthly(e.target.checked)}
                  className="h-4 w-4 rounded border-white/20 accent-emerald-400"
                />
                Auto-disburse on the 5th of every month once balance exceeds ${minAutoUsd}
              </label>

              {payoutFeedback && (
                <p
                  role="status"
                  className={`rounded-xl border p-3 text-[13.5px] ${
                    payoutFeedback.ok
                      ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                      : 'border-amber-400/40 bg-amber-500/15 text-amber-200'
                  }`}
                >
                  {payoutFeedback.text}
                </p>
              )}

              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="submit"
                  className="rounded-xl bg-white/10 border border-white/20 px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-white/20"
                >
                  Save Payout Destination
                </button>
                <button
                  type="button"
                  onClick={handleWithdrawNow}
                  className="rounded-xl border border-emerald-400/45 bg-emerald-500/15 px-4 py-2.5 text-[14px] font-semibold text-emerald-200 hover:bg-emerald-500/25"
                >
                  Withdraw Accrued (${totals.availableBalanceUsd.toFixed(2)})
                </button>
              </div>
            </form>

            {wallet.payoutHistory.length > 0 && (
              <div className="mt-5 border-t border-white/10 pt-4">
                <p className="text-[13.5px] font-semibold text-white">Recent Payout Requests</p>
                <ul className="mt-2 space-y-2 text-[13px]">
                  {wallet.payoutHistory.slice(0, 4).map((p) => (
                    <li key={p.id} className="flex items-center justify-between rounded-lg bg-[#050C18] px-3 py-2 text-slate-200">
                      <span>
                        <strong className="tnum text-emerald-300">${p.amountUsd.toFixed(2)}</strong> → {p.destinationMasked}
                      </span>
                      <span className="font-mono text-sky-300">{p.txRef}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Followed Regulator & Promo Watchlist */}
          <div id="watchlist" className="atl-panel p-6 scroll-mt-20">
            <h2 className="font-display text-[20px] font-bold text-white flex items-center gap-2">
              <Bell className="h-5 w-5 text-amber-300" />
              Followed Broker &amp; Licence Alerts ({wallet.watchlist.length})
            </h2>
            <p className="mt-1 text-[13.5px] text-slate-300">
              Click &ldquo;Follow Alerts&rdquo; on any broker or prop firm review to track licence changes and promo codes here.
            </p>
            {wallet.watchlist.length === 0 ? (
              <p className="mt-4 rounded-xl border border-white/10 bg-[#050C18] p-3.5 text-[13.5px] text-slate-300">
                No brokers followed yet. Visit <Link href="/brokers/" className="text-sky-300 underline">All Brokers</Link> or <Link href="/promotions/" className="text-sky-300 underline">Live Promotions</Link> to follow firms.
              </p>
            ) : (
              <ul className="mt-4 space-y-2">
                {wallet.watchlist.map((w) => (
                  <li key={w.slug} className="flex items-center justify-between rounded-xl border border-white/10 bg-[#050C18] px-3.5 py-2.5">
                    <Link
                      href={(w.kind === 'prop' ? firmPath(w.slug) : brokerPath(w.slug)) || '/brokers/'}
                      className="text-[14px] font-semibold text-white hover:text-sky-300"
                    >
                      {w.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleWatch(w)}
                      className="text-[13px] text-slate-400 hover:text-rose-300"
                    >
                      Unfollow
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
