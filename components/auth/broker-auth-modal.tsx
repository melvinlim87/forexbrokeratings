'use client';

/**
 * Free membership & FX Cashback Rebate account modal (Atlas style).
 * Opened with a reason so the headline matches what the trader was trying to do:
 * claim FX cashback rebates, reveal a full licence audit, follow alerts, or use Atlas AI.
 */

import { useEffect, useRef, useState } from 'react';
import { X, ShieldCheck, Wallet, Sparkles } from 'lucide-react';
import { useBrokerAuth, type AuthReason } from '@/lib/auth-context';

const COPY: Record<AuthReason, { title: string; lead: string }> = {
  cashback: {
    title: 'Activate your FX Cashback Wallet',
    lead: 'Link new or existing MT4, MT5 or cTrader accounts in 60 seconds. Earn verified per-lot cashback with zero spread markup.',
  },
  'ai-limit': {
    title: 'You’ve used today’s free questions',
    lead: 'Create a free member account to keep asking Atlas AI: 30 questions a day, no card needed.',
  },
  ai: {
    title: 'Ask Atlas AI as much as you need',
    lead: 'Free members get 30 Atlas AI questions a day about any broker, prop firm, licence or promotion.',
  },
  reveal: {
    title: 'Read the full audit report, free',
    lead: 'Full regulator registers, entity warnings and cashback rates by account type are unlocked for members in 20 seconds.',
  },
  alerts: {
    title: 'Get instant alerts when a firm changes',
    lead: 'Follow brokers and prop firms to be alerted when a licence status, payout rule or bonus code changes.',
  },
  general: {
    title: 'Sign in to Member & Cashback Portal',
    lead: 'Access your FX Rebate Cashback wallet, linked trading accounts, licence alerts and Atlas AI.',
  },
};

const BENEFITS = [
  'FX Cashback Wallet: link MT4/MT5/cTrader accounts & withdraw via USDT, Wise, PayPal or Bank',
  'Full regulator audit trails: licence numbers, entity warnings & negative-balance checks',
  '30 daily Atlas AI questions + live prop firm discount codes with the small print decoded',
];

export function BrokerAuthModal() {
  const { isAuthModalOpen, closeAuthModal, signIn, signUp, sendMagicLink, mode, authReason } = useBrokerAuth();
  const [tab, setTab] = useState<'signup' | 'signin'>('signup');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const first = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isAuthModalOpen) return;
    setError('');
    setNotice('');
    const t = setTimeout(() => first.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAuthModal();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [isAuthModalOpen, closeAuthModal]);

  if (!isAuthModalOpen) return null;
  const copy = COPY[authReason] ?? COPY.general;
  const needsPassword = mode === 'supabase';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    setBusy(true);
    const r =
      tab === 'signup'
        ? await signUp({ email: email.trim(), password, name: name.trim() })
        : await signIn({ email: email.trim(), password });
    setBusy(false);
    if (!r.ok) setError(r.error || 'Something went wrong.');
    else if (r.needsConfirm) setNotice('Check your inbox: we sent a link to confirm your email.');
  };

  const magic = async () => {
    setError('');
    setNotice('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter your email first.');
      return;
    }
    setBusy(true);
    const r = await sendMagicLink(email.trim());
    setBusy(false);
    if (!r.ok) setError(r.error || 'Could not send the link.');
    else setNotice('Check your inbox for a sign-in link.');
  };

  return (
    <div
      className="fixed inset-0 z-[200] flex items-end justify-center bg-black/75 p-0 font-atlas text-[#D6E3F0] backdrop-blur-md sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeAuthModal();
      }}
    >
      <div
        className="atl-panel relative w-full max-w-[460px] rounded-b-none border border-sky-400/25 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.85)] sm:rounded-[16px] sm:p-7"
        style={{ background: 'linear-gradient(180deg, rgba(10,18,32,0.99) 0%, rgba(5,10,18,0.99) 100%)' }}
      >
        <button
          type="button"
          onClick={closeAuthModal}
          className="atl-icon-btn absolute right-3 top-3 text-slate-300 hover:text-white"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-1 text-[13px] font-semibold text-sky-300">
          {authReason === 'cashback' ? <Wallet className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
          <span>{authReason === 'cashback' ? 'Zero Spread Markup · Paid Monthly' : 'Free Trader Account · Instant Access'}</span>
        </div>

        <h2 id="auth-title" className="pr-8 font-display text-[28px] font-semibold leading-tight text-[#EAF4FF]">
          {copy.title}
        </h2>
        <p className="mt-2 text-[14.5px] leading-relaxed text-[#C3D0DE]">{copy.lead}</p>

        <ul className="mt-4 space-y-2 rounded-xl border border-white/10 bg-white/[0.03] p-3.5 text-[13.5px] text-[#D6E3F0]">
          {BENEFITS.map((b) => (
            <li key={b} className="flex items-start gap-2.5">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#43D9A3]" aria-hidden="true" />
              <span>{b}</span>
            </li>
          ))}
        </ul>

        <div role="tablist" aria-label="Account" className="mt-5 flex gap-6 border-b border-white/15">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'signup'}
            onClick={() => setTab('signup')}
            className={`pb-2.5 text-[14.5px] font-semibold transition-colors ${
              tab === 'signup' ? 'border-b-2 border-[#64C8FF] text-[#EAF4FF]' : 'text-[#9FB2C7] hover:text-white'
            }`}
          >
            Create free account
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'signin'}
            onClick={() => setTab('signin')}
            className={`pb-2.5 text-[14.5px] font-semibold transition-colors ${
              tab === 'signin' ? 'border-b-2 border-[#64C8FF] text-[#EAF4FF]' : 'text-[#9FB2C7] hover:text-white'
            }`}
          >
            Sign in
          </button>
        </div>

        <form onSubmit={submit} className="mt-4 space-y-3.5">
          <label className="block">
            <span className="mb-1.5 block text-[13.5px] font-medium text-[#C3D0DE]">Email address</span>
            <input
              id="auth-email"
              ref={first}
              type="email"
              autoComplete="email"
              placeholder="trader@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 w-full rounded-lg border border-white/20 bg-black/40 px-3.5 text-[15px] text-[#EAF4FF] placeholder:text-slate-500 outline-none focus:border-[#64C8FF]"
              required
            />
          </label>
          {tab === 'signup' && (
            <label className="block">
              <span className="mb-1.5 block text-[13.5px] font-medium text-[#C3D0DE]">
                Display name <span className="text-[#9FB2C7]">(optional)</span>
              </span>
              <input
                id="auth-name"
                type="text"
                autoComplete="name"
                placeholder="Alex Tan"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-11 w-full rounded-lg border border-white/20 bg-black/40 px-3.5 text-[15px] text-[#EAF4FF] placeholder:text-slate-500 outline-none focus:border-[#64C8FF]"
              />
            </label>
          )}
          {needsPassword && (
            <label className="block">
              <span className="mb-1.5 block text-[13.5px] font-medium text-[#C3D0DE]">
                Password{tab === 'signup' ? ' (8+ characters)' : ''}
              </span>
              <input
                type="password"
                autoComplete={tab === 'signup' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 w-full rounded-lg border border-white/20 bg-black/40 px-3.5 text-[15px] text-[#EAF4FF] outline-none focus:border-[#64C8FF]"
              />
            </label>
          )}
          {error && (
            <p className="rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-[13.5px] text-red-300" role="alert">
              {error}
            </p>
          )}
          {notice && (
            <p className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-[13.5px] text-emerald-300" role="status">
              {notice}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="flex h-11 w-full items-center justify-center rounded-lg bg-gradient-to-r from-[#64C8FF] to-[#43D9A3] text-[15px] font-bold text-[#02050A] shadow-[0_0_24px_rgba(100,200,255,0.3)] transition-all hover:brightness-110 disabled:opacity-60"
          >
            {busy ? 'Signing in…' : tab === 'signup' ? 'Activate Free Account' : 'Sign In to Portal'}
          </button>
          {needsPassword && (
            <button type="button" onClick={magic} disabled={busy} className="atl-link w-full text-center text-[13.5px]">
              Email me a magic sign-in link instead
            </button>
          )}
        </form>

        <p className="mt-4 text-[13px] leading-relaxed text-[#9FB2C7]">
          {mode === 'preview'
            ? 'Instant local trader session active: your linked cashback accounts, payout settings and watchlist save directly in this browser (and sync automatically once cloud auth is enabled).'
            : 'We only use your email for your rebate account and the licence alerts you choose. Zero spam.'}
        </p>
      </div>
    </div>
  );
}
