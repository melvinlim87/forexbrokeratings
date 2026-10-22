'use client';

/**
 * Free membership modal (Atlas style). Opened with a reason so the headline matches what the
 * reader was trying to do: reveal a gated section, or keep asking Atlas AI past the guest limit.
 * Lists only benefits that exist today.
 */

import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useBrokerAuth, type AuthReason } from '@/lib/auth-context';

const COPY: Record<AuthReason, { title: string; lead: string }> = {
  'ai-limit': { title: 'You’ve used today’s free questions', lead: 'Create a free account to keep asking Atlas AI: 30 questions a day, no card needed.' },
  ai: { title: 'Ask Atlas AI as much as you need', lead: 'Free members get 30 Atlas AI questions a day about any broker, prop firm, licence or promotion.' },
  reveal: { title: 'Read the full report, free', lead: 'The full evidence, licence trail and cashback detail are for members. It takes 20 seconds and costs nothing.' },
  alerts: { title: 'Get alerts when a firm changes', lead: 'Members can follow brokers and prop firms. We’ll tell you when a licence, status or offer changes.' },
  general: { title: 'Create your free account', lead: 'Free members get the full registry and Atlas AI.' },
};

const BENEFITS = [
  'Atlas AI: 30 questions a day about any broker, prop firm or promotion',
  'Full reports: licence numbers, regulator actions and dated evidence',
  'Cashback by account type, live codes and the catch on every offer',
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
    setError(''); setNotice('');
    const t = setTimeout(() => first.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeAuthModal(); };
    window.addEventListener('keydown', onKey);
    return () => { clearTimeout(t); window.removeEventListener('keydown', onKey); };
  }, [isAuthModalOpen, closeAuthModal]);

  if (!isAuthModalOpen) return null;
  const copy = COPY[authReason] ?? COPY.general;
  const needsPassword = mode === 'supabase';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setNotice('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setError('Enter a valid email address.'); return; }
    setBusy(true);
    const r = tab === 'signup' ? await signUp({ email: email.trim(), password, name: name.trim() }) : await signIn({ email: email.trim(), password });
    setBusy(false);
    if (!r.ok) setError(r.error || 'Something went wrong.');
    else if (r.needsConfirm) setNotice('Check your inbox: we sent a link to confirm your email.');
  };
  const magic = async () => {
    setError(''); setNotice('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setError('Enter your email first.'); return; }
    setBusy(true);
    const r = await sendMagicLink(email.trim());
    setBusy(false);
    if (!r.ok) setError(r.error || 'Could not send the link.');
    else setNotice('Check your inbox for a sign-in link.');
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-end justify-center bg-black/70 p-0 font-atlas text-[#C3D0DE] backdrop-blur-sm sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="auth-title" onMouseDown={(e) => { if (e.target === e.currentTarget) closeAuthModal(); }}>
      <div className="atl-panel relative w-full max-w-[440px] rounded-b-none p-6 sm:rounded-[12px] sm:p-7" style={{ background: 'rgba(7,13,23,0.98)' }}>
        <button type="button" onClick={closeAuthModal} className="atl-icon-btn absolute right-2 top-2" aria-label="Close"><X className="h-5 w-5" /></button>
        <h2 id="auth-title" className="pr-8 font-display text-[28px] font-semibold leading-tight text-atl-ice">{copy.title}</h2>
        <p className="mt-2 text-[14.5px] leading-relaxed text-[#B3C3D6]">{copy.lead}</p>

        <ul className="mt-4 space-y-1.5 text-[13.5px] text-[#C3D0DE]">
          {BENEFITS.map((b) => (
            <li key={b} className="flex gap-2"><span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-atl-arc" aria-hidden />{b}</li>
          ))}
        </ul>

        <div role="tablist" aria-label="Account" className="mt-5 flex gap-6 border-b border-atl-line">
          <button type="button" role="tab" aria-selected={tab === 'signup'} onClick={() => setTab('signup')} className="atl-tab">Create account</button>
          <button type="button" role="tab" aria-selected={tab === 'signin'} onClick={() => setTab('signin')} className="atl-tab">Sign in</button>
        </div>

        <form onSubmit={submit} className="mt-4 space-y-3">
          <label className="block">
            <span className="mb-1 block text-[12.5px] text-atl-steel">Email</span>
            <input ref={first} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11 w-full rounded-lg border border-atl-line bg-black/30 px-3 text-[15px] text-atl-ice outline-none focus:border-atl-arc" required />
          </label>
          {tab === 'signup' && (
            <label className="block">
              <span className="mb-1 block text-[12.5px] text-atl-steel">Name <span className="text-atl-steel/70">(optional)</span></span>
              <input type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className="h-11 w-full rounded-lg border border-atl-line bg-black/30 px-3 text-[15px] text-atl-ice outline-none focus:border-atl-arc" />
            </label>
          )}
          {needsPassword && (
            <label className="block">
              <span className="mb-1 block text-[12.5px] text-atl-steel">Password{tab === 'signup' ? ' (8+ characters)' : ''}</span>
              <input type="password" autoComplete={tab === 'signup' ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 w-full rounded-lg border border-atl-line bg-black/30 px-3 text-[15px] text-atl-ice outline-none focus:border-atl-arc" />
            </label>
          )}
          {error && <p className="text-[13px] text-atl-red" role="alert">{error}</p>}
          {notice && <p className="text-[13px] text-atl-mint" role="status">{notice}</p>}
          <button type="submit" disabled={busy} className="flex h-11 w-full items-center justify-center rounded-lg bg-atl-arc text-[15px] font-semibold text-atl-void transition-opacity disabled:opacity-60">
            {busy ? 'One moment…' : tab === 'signup' ? 'Create free account' : 'Sign in'}
          </button>
          {needsPassword && (
            <button type="button" onClick={magic} disabled={busy} className="atl-link w-full text-center text-[13.5px]">Email me a sign-in link instead</button>
          )}
        </form>

        <p className="mt-4 text-[12px] leading-relaxed text-atl-steel">
          {mode === 'preview'
            ? 'Preview mode: accounts are kept in this browser until sign-up is connected to our account service.'
            : 'We only use your email for your account and the alerts you choose. No spam, and you can delete your account at any time.'}
        </p>
      </div>
    </div>
  );
}
