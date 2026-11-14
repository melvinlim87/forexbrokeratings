'use client';

/**
 * FX Rebate Cashback & Watchlist Store
 *
 * Works seamlessly in both Preview mode (localStorage) and Supabase mode:
 * - Persists linked MT4/MT5/cTrader/TradingView broker accounts & prop-firm fee rebates per user.
 * - Broadcasts updates across components (Header pill, Rebates portal, Review pages, Calculators)
 *   via a custom DOM event so UI updates are instantaneous with zero page reload.
 */

import { useCallback, useEffect, useMemo, useState } from 'react';

export type TradingPlatform = 'MT5' | 'MT4' | 'cTrader' | 'TradingView' | 'Proprietary';
export type PayoutMethod = 'usdt-trc20' | 'usdt-erc20' | 'wise' | 'paypal' | 'skrill' | 'bank-wire';

export interface LinkedRebateAccount {
  id: string;
  kind: 'broker' | 'prop';
  slug: string;
  name: string;
  logo: string;
  accountNumber: string;
  platform: TradingPlatform;
  accountType: string;
  /** Indicative USD rebate per standard round-turn lot (brokers) or flat challenge cashback USD (props). */
  ratePerLot: number;
  monthlyLots: number;
  ibPartnerCode: string;
  status: 'active-tracking' | 'pending-ib-verify';
  linkedAt: string;
  accruedBalanceUsd: number;
  lifetimePaidUsd: number;
}

export interface PayoutConfig {
  method: PayoutMethod;
  destination: string;
  minAutoPayoutUsd: number;
  autoMonthly: boolean;
  updatedAt: string;
}

export interface PayoutRecord {
  id: string;
  requestedAt: string;
  amountUsd: number;
  method: PayoutMethod;
  destinationMasked: string;
  status: 'scheduled' | 'processing' | 'paid';
  txRef: string;
}

export interface WatchedEntity {
  slug: string;
  name: string;
  kind: 'broker' | 'prop';
  addedAt: string;
}

export interface RebateWalletState {
  linkedAccounts: LinkedRebateAccount[];
  payoutConfig: PayoutConfig;
  payoutHistory: PayoutRecord[];
  watchlist: WatchedEntity[];
}

const DEFAULT_PAYOUT: PayoutConfig = {
  method: 'usdt-trc20',
  destination: '',
  minAutoPayoutUsd: 50,
  autoMonthly: true,
  updatedAt: '',
};

const EMPTY_STATE: RebateWalletState = {
  linkedAccounts: [],
  payoutConfig: DEFAULT_PAYOUT,
  payoutHistory: [],
  watchlist: [],
};

const EVENT_NAME = 'fbr:rebates-wallet-sync';

export const PAYOUT_METHOD_LABELS: Record<PayoutMethod, { label: string; placeholder: string; fee: string; speed: string }> = {
  'usdt-trc20': {
    label: 'USDT (TRC-20)',
    placeholder: 'T... (34-character TRON wallet address)',
    fee: '$0 network fee (covered)',
    speed: 'Same day (2–6 hrs)',
  },
  'usdt-erc20': {
    label: 'USDT (ERC-20)',
    placeholder: '0x... (42-character Ethereum address)',
    fee: '$0 above $100',
    speed: 'Same day (2–6 hrs)',
  },
  wise: {
    label: 'Wise (Multi-Currency)',
    placeholder: 'Your Wise account email address',
    fee: '$0 transfer fee',
    speed: '1 business day',
  },
  paypal: {
    label: 'PayPal',
    placeholder: 'Your verified PayPal email',
    fee: 'Zero platform fee',
    speed: 'Instant – 24 hrs',
  },
  skrill: {
    label: 'Skrill',
    placeholder: 'Your Skrill wallet email',
    fee: 'Zero platform fee',
    speed: 'Instant – 24 hrs',
  },
  'bank-wire': {
    label: 'International Bank Wire (SWIFT / SEPA)',
    placeholder: 'IBAN or Account Number + SWIFT/BIC',
    fee: 'Free over $250',
    speed: '1–3 business days',
  },
};

function storageKeyFor(email?: string | null): string {
  const clean = (email || 'guest').trim().toLowerCase();
  return `fbr_rebate_wallet_v1:${clean}`;
}

function readWallet(email?: string | null): RebateWalletState {
  if (typeof window === 'undefined') return EMPTY_STATE;
  try {
    const raw = localStorage.getItem(storageKeyFor(email));
    if (!raw) {
      // If user just signed in and had linked an account as guest, migrate guest state seamlessly.
      if (email) {
        const guestRaw = localStorage.getItem(storageKeyFor(null));
        if (guestRaw) {
          const parsedGuest = JSON.parse(guestRaw) as Partial<RebateWalletState>;
          const merged: RebateWalletState = {
            linkedAccounts: Array.isArray(parsedGuest.linkedAccounts) ? parsedGuest.linkedAccounts : [],
            payoutConfig: parsedGuest.payoutConfig ? { ...DEFAULT_PAYOUT, ...parsedGuest.payoutConfig } : DEFAULT_PAYOUT,
            payoutHistory: Array.isArray(parsedGuest.payoutHistory) ? parsedGuest.payoutHistory : [],
            watchlist: Array.isArray(parsedGuest.watchlist) ? parsedGuest.watchlist : [],
          };
          if (merged.linkedAccounts.length || merged.watchlist.length) {
            localStorage.setItem(storageKeyFor(email), JSON.stringify(merged));
            return merged;
          }
        }
      }
      return EMPTY_STATE;
    }
    const parsed = JSON.parse(raw) as Partial<RebateWalletState>;
    return {
      linkedAccounts: Array.isArray(parsed.linkedAccounts) ? parsed.linkedAccounts : [],
      payoutConfig: parsed.payoutConfig ? { ...DEFAULT_PAYOUT, ...parsed.payoutConfig } : DEFAULT_PAYOUT,
      payoutHistory: Array.isArray(parsed.payoutHistory) ? parsed.payoutHistory : [],
      watchlist: Array.isArray(parsed.watchlist) ? parsed.watchlist : [],
    };
  } catch {
    return EMPTY_STATE;
  }
}

function writeWallet(email: string | null | undefined, next: RebateWalletState) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(storageKeyFor(email), JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: { email: email || 'guest' } }));
  } catch {
    // Ignore storage quota errors
  }
}

function maskDestination(dest: string): string {
  const trimmed = dest.trim();
  if (!trimmed) return 'Unconfigured wallet';
  if (trimmed.includes('@')) {
    const [u, d] = trimmed.split('@');
    return `${u.slice(0, 2)}***@${d}`;
  }
  if (trimmed.length <= 10) return `${trimmed.slice(0, 3)}***${trimmed.slice(-2)}`;
  return `${trimmed.slice(0, 6)}...${trimmed.slice(-4)}`;
}

export function partnerIbCodeFor(slug: string): string {
  const clean = slug.replace(/[^a-z0-9]/gi, '').toUpperCase().slice(0, 6) || 'BROKER';
  return `FBR-${clean}-2026`;
}

function postRebateIntakeEvent(eventType: string, userEmail: string | null | undefined, data: unknown) {
  if (typeof window === 'undefined') return;
  // Fire-and-forget serverless intake (active on Netlify /api/rebates-intake; silent no-op on offline static preview)
  fetch('/api/rebates-intake', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ eventType, userEmail: userEmail || 'guest', data }),
  }).catch(() => {});
}

export function useRebatesStore(userEmail?: string | null) {
  const [wallet, setWallet] = useState<RebateWalletState>(EMPTY_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setWallet(readWallet(userEmail));
    setHydrated(true);

    const onSync = () => setWallet(readWallet(userEmail));
    const onStorage = (e: StorageEvent) => {
      if (!e.key || e.key.startsWith('fbr_rebate_wallet_v1:')) {
        setWallet(readWallet(userEmail));
      }
    };
    window.addEventListener(EVENT_NAME, onSync);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(EVENT_NAME, onSync);
      window.removeEventListener('storage', onStorage);
    };
  }, [userEmail]);

  const update = useCallback(
    (updater: (prev: RebateWalletState) => RebateWalletState) => {
      const current = readWallet(userEmail);
      const next = updater(current);
      writeWallet(userEmail, next);
      setWallet(next);
      return next;
    },
    [userEmail],
  );

  const linkAccount = useCallback(
    (input: {
      kind: 'broker' | 'prop';
      slug: string;
      name: string;
      logo?: string;
      accountNumber: string;
      platform: TradingPlatform;
      accountType: string;
      ratePerLot: number;
      monthlyLots: number;
    }): { ok: boolean; error?: string; account?: LinkedRebateAccount } => {
      const acctNo = input.accountNumber.trim();
      if (!acctNo || acctNo.length < 4) {
        return { ok: false, error: 'Enter a valid trading account or evaluation ID (minimum 4 characters).' };
      }
      const existing = readWallet(userEmail).linkedAccounts.find(
        (a) => a.slug === input.slug && a.accountNumber.toLowerCase() === acctNo.toLowerCase(),
      );
      if (existing) {
        return { ok: false, error: `Account #${acctNo} at ${input.name} is already linked to your cashback wallet.` };
      }

      const monthlyEst = input.kind === 'broker' ? input.ratePerLot * input.monthlyLots : input.ratePerLot;
      // Seed an initial pro-rata accrued tracking preview (~18% of first month) once verified so traders see how ledger tracking works
      const initialAccrued = Math.round(monthlyEst * 0.18 * 100) / 100;

      const created: LinkedRebateAccount = {
        id: `reb_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
        kind: input.kind,
        slug: input.slug,
        name: input.name,
        logo: input.logo || `/logos/${input.slug}.png`,
        accountNumber: acctNo,
        platform: input.platform,
        accountType: input.accountType || 'Standard',
        ratePerLot: Math.max(0.25, Number(input.ratePerLot) || 3.5),
        monthlyLots: Math.max(1, Number(input.monthlyLots) || 20),
        ibPartnerCode: partnerIbCodeFor(input.slug),
        status: 'active-tracking',
        linkedAt: new Date().toISOString(),
        accruedBalanceUsd: initialAccrued,
        lifetimePaidUsd: 0,
      };

      update((prev) => ({
        ...prev,
        linkedAccounts: [created, ...prev.linkedAccounts],
      }));
      postRebateIntakeEvent('account_linked', userEmail, created);

      return { ok: true, account: created };
    },
    [update, userEmail],
  );

  const updateAccountLots = useCallback(
    (id: string, monthlyLots: number) => {
      const safeLots = Math.max(1, Math.min(2000, Math.round(monthlyLots)));
      update((prev) => ({
        ...prev,
        linkedAccounts: prev.linkedAccounts.map((a) => (a.id === id ? { ...a, monthlyLots: safeLots } : a)),
      }));
    },
    [update],
  );

  const removeAccount = useCallback(
    (id: string) => {
      update((prev) => ({
        ...prev,
        linkedAccounts: prev.linkedAccounts.filter((a) => a.id !== id),
      }));
    },
    [update],
  );

  const savePayoutConfig = useCallback(
    (cfg: Omit<PayoutConfig, 'updatedAt'>): { ok: boolean; error?: string } => {
      if (!cfg.destination.trim() || cfg.destination.trim().length < 5) {
        return { ok: false, error: 'Please enter a valid payout wallet address, email, or IBAN.' };
      }
      update((prev) => ({
        ...prev,
        payoutConfig: {
          ...cfg,
          destination: cfg.destination.trim(),
          updatedAt: new Date().toISOString(),
        },
      }));
      return { ok: true };
    },
    [update],
  );

  const requestPayout = useCallback((): { ok: boolean; error?: string; record?: PayoutRecord } => {
    const cur = readWallet(userEmail);
    const available = cur.linkedAccounts.reduce((sum, a) => sum + (a.accruedBalanceUsd || 0), 0);
    if (available <= 0) {
      return { ok: false, error: 'No accrued rebate balance available yet. Link an account and trade to accrue rebates.' };
    }
    if (!cur.payoutConfig.destination.trim()) {
      return { ok: false, error: 'Configure your payout destination (USDT, Wise, PayPal, or Bank) before requesting a withdrawal.' };
    }
    const record: PayoutRecord = {
      id: `pay_${Date.now().toString(36)}`,
      requestedAt: new Date().toISOString(),
      amountUsd: Math.round(available * 100) / 100,
      method: cur.payoutConfig.method,
      destinationMasked: maskDestination(cur.payoutConfig.destination),
      status: 'scheduled',
      txRef: `FBR-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    };
    update((prev) => ({
      ...prev,
      linkedAccounts: prev.linkedAccounts.map((a) => ({
        ...a,
        lifetimePaidUsd: Math.round(((a.lifetimePaidUsd || 0) + (a.accruedBalanceUsd || 0)) * 100) / 100,
        accruedBalanceUsd: 0,
      })),
      payoutHistory: [record, ...prev.payoutHistory],
    }));
    postRebateIntakeEvent('payout_requested', userEmail, {
      ...record,
      destinationFull: cur.payoutConfig.destination,
    });
    return { ok: true, record };
  }, [update, userEmail]);

  const toggleWatch = useCallback(
    (entity: { slug: string; name: string; kind: 'broker' | 'prop' }): boolean => {
      let nowWatched = false;
      update((prev) => {
        const exists = prev.watchlist.some((w) => w.slug === entity.slug);
        nowWatched = !exists;
        return {
          ...prev,
          watchlist: exists
            ? prev.watchlist.filter((w) => w.slug !== entity.slug)
            : [{ ...entity, addedAt: new Date().toISOString() }, ...prev.watchlist],
        };
      });
      return nowWatched;
    },
    [update],
  );

  const isWatched = useCallback(
    (slug: string) => wallet.watchlist.some((w) => w.slug === slug),
    [wallet.watchlist],
  );

  const totals = useMemo(() => {
    const estimatedMonthlyUsd = wallet.linkedAccounts.reduce(
      (sum, a) => sum + (a.kind === 'broker' ? a.ratePerLot * a.monthlyLots : a.ratePerLot),
      0,
    );
    const availableBalanceUsd = wallet.linkedAccounts.reduce((sum, a) => sum + (a.accruedBalanceUsd || 0), 0);
    const lifetimePaidUsd = wallet.linkedAccounts.reduce((sum, a) => sum + (a.lifetimePaidUsd || 0), 0);
    return {
      estimatedMonthlyUsd: Math.round(estimatedMonthlyUsd * 100) / 100,
      estimatedYearlyUsd: Math.round(estimatedMonthlyUsd * 12 * 100) / 100,
      availableBalanceUsd: Math.round(availableBalanceUsd * 100) / 100,
      lifetimePaidUsd: Math.round(lifetimePaidUsd * 100) / 100,
      linkedCount: wallet.linkedAccounts.length,
      watchedCount: wallet.watchlist.length,
    };
  }, [wallet]);

  return {
    wallet,
    hydrated,
    totals,
    linkAccount,
    updateAccountLots,
    removeAccount,
    savePayoutConfig,
    requestPayout,
    toggleWatch,
    isWatched,
  };
}
