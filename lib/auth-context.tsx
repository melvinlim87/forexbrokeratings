'use client';

/**
 * Member accounts.
 *
 * Two modes, same API:
 *  - supabase: real accounts (email + password, or an emailed sign-in link) through Supabase Auth's REST API.
 *    Turned on by NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_ANON_KEY. The access token is sent to
 *    the Atlas AI function, which verifies it before granting member limits.
 *  - preview: no backend configured. The account lives in this browser only. It unlocks the UI for
 *    testing, but the AI server treats it as a guest unless ATLAS_ALLOW_PREVIEW_ACCOUNTS=1 (local dev).
 *
 * Only one provider is ever active: a nested <AuthProvider> renders its children unchanged.
 */

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export interface UserProfile {
  id?: string;
  email: string;
  name: string;
  memberSince?: string;
  tier?: string;
}

export type AuthMode = 'supabase' | 'preview';
export type AuthReason = 'reveal' | 'ai-limit' | 'ai' | 'alerts' | 'cashback' | 'general';
type Result = { ok: boolean; error?: string; needsConfirm?: boolean };
type Creds = { email: string; password?: string; name?: string };

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoaded: boolean;
  mode: AuthMode;
  isAuthModalOpen: boolean;
  authReason: AuthReason;
  openAuthModal: (reason?: AuthReason) => void;
  closeAuthModal: () => void;
  /** New shape: signIn({ email, password }). Legacy shape signIn(email, name) still works. */
  signIn: (a: Creds | string, name?: string) => Promise<Result>;
  signUp: (a: Creds | string, name?: string) => Promise<Result>;
  sendMagicLink: (email: string) => Promise<Result>;
  signOut: () => void;
  /** Headers proving who the caller is, for the Atlas AI function. */
  authHeaders: () => Promise<Record<string, string>>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = 'fx_trader_auth';
const SESSION_KEY = 'fbr_session';
const SB_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const SB_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const MODE: AuthMode = SB_URL && SB_KEY ? 'supabase' : 'preview';

type Session = { access_token: string; refresh_token: string; expires_at: number; user: { id: string; email: string; user_metadata?: { name?: string }; created_at?: string } };

const read = <T,>(k: string): T | null => { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : null; } catch { return null; } };
const write = (k: string, v: unknown) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked */ } };

async function sb(path: string, body: unknown): Promise<{ ok: boolean; data: any }> { // eslint-disable-line @typescript-eslint/no-explicit-any
  try {
    const r = await fetch(`${SB_URL}/auth/v1/${path}`, { method: 'POST', headers: { apikey: SB_KEY, 'content-type': 'application/json' }, body: JSON.stringify(body) });
    const data = await r.json().catch(() => ({}));
    return { ok: r.ok, data };
  } catch {
    return { ok: false, data: { msg: 'Network error. Check your connection and try again.' } };
  }
}
const sbError = (d: any) => String(d?.msg || d?.error_description || d?.message || 'Something went wrong. Please try again.'); // eslint-disable-line @typescript-eslint/no-explicit-any
const profileOf = (s: Session): UserProfile => ({
  id: s.user.id,
  email: s.user.email,
  name: s.user.user_metadata?.name || s.user.email.split('@')[0],
  memberSince: (s.user.created_at || '').slice(0, 10) || undefined,
  tier: 'Free member',
});

function Provider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isAuthModalOpen, setOpen] = useState(false);
  const [authReason, setReason] = useState<AuthReason>('general');

  useEffect(() => {
    if (MODE === 'supabase') {
      // Magic-link redirects land with the session in the URL hash.
      const h = new URLSearchParams(window.location.hash.slice(1));
      if (h.get('access_token') && h.get('refresh_token')) {
        const exp = Math.floor(Date.now() / 1000) + Number(h.get('expires_in') || 3600);
        fetch(`${SB_URL}/auth/v1/user`, { headers: { apikey: SB_KEY, authorization: `Bearer ${h.get('access_token')}` } })
          .then((r) => r.json())
          .then((u) => {
            const s: Session = { access_token: h.get('access_token')!, refresh_token: h.get('refresh_token')!, expires_at: exp, user: u };
            write(SESSION_KEY, s); setSession(s); setUser(profileOf(s));
            history.replaceState(null, '', window.location.pathname + window.location.search);
          })
          .catch(() => undefined);
      }
      const s = read<Session>(SESSION_KEY);
      if (s?.user?.email) { setSession(s); setUser(profileOf(s)); }
    } else {
      const p = read<UserProfile>(STORAGE_KEY);
      if (p?.email) setUser(p);
    }
    setIsLoaded(true);
  }, []);

  const adopt = (s: Session) => { write(SESSION_KEY, s); setSession(s); setUser(profileOf(s)); setOpen(false); };
  const norm = (a: Creds | string, name?: string): Creds => (typeof a === 'string' ? { email: a, name } : a);

  const signIn = useCallback(async (a: Creds | string, name?: string): Promise<Result> => {
    const c = norm(a, name);
    if (MODE === 'preview') {
      const p: UserProfile = { email: c.email, name: c.name || c.email.split('@')[0] || 'Trader', memberSince: new Date().toISOString().slice(0, 10), tier: 'Preview account' };
      setUser(p); write(STORAGE_KEY, p); setOpen(false);
      return { ok: true };
    }
    if (!c.password) return { ok: false, error: 'Enter your password, or use the sign-in link option.' };
    const { ok, data } = await sb('token?grant_type=password', { email: c.email, password: c.password });
    if (!ok) return { ok: false, error: sbError(data) };
    adopt({ ...data, expires_at: Math.floor(Date.now() / 1000) + Number(data.expires_in || 3600) });
    return { ok: true };
  }, []);

  const signUp = useCallback(async (a: Creds | string, name?: string): Promise<Result> => {
    const c = norm(a, name);
    if (MODE === 'preview') return signIn(c);
    if (!c.password || c.password.length < 8) return { ok: false, error: 'Use a password of at least 8 characters.' };
    const { ok, data } = await sb('signup', { email: c.email, password: c.password, data: { name: c.name || '' } });
    if (!ok) return { ok: false, error: sbError(data) };
    if (data?.access_token) { adopt({ ...data, expires_at: Math.floor(Date.now() / 1000) + Number(data.expires_in || 3600) }); return { ok: true }; }
    return { ok: true, needsConfirm: true }; // email confirmation is switched on in Supabase
  }, [signIn]);

  const sendMagicLink = useCallback(async (email: string): Promise<Result> => {
    if (MODE === 'preview') return signIn({ email });
    const { ok, data } = await sb('otp', { email, create_user: true });
    return ok ? { ok: true, needsConfirm: true } : { ok: false, error: sbError(data) };
  }, [signIn]);

  const signOut = useCallback(() => {
    setUser(null); setSession(null); write(STORAGE_KEY, null); write(SESSION_KEY, null);
  }, []);

  const authHeaders = useCallback(async (): Promise<Record<string, string>> => {
    if (MODE === 'preview') return user ? { 'x-atlas-preview-user': user.email } : {};
    let s = session;
    if (s && s.expires_at - 60 < Date.now() / 1000) {
      const { ok, data } = await sb('token?grant_type=refresh_token', { refresh_token: s.refresh_token });
      if (ok) { s = { ...data, expires_at: Math.floor(Date.now() / 1000) + Number(data.expires_in || 3600) }; write(SESSION_KEY, s); setSession(s); }
      else { signOut(); return {}; }
    }
    return s ? { authorization: `Bearer ${s.access_token}` } : {};
  }, [session, user, signOut]);

  const value = useMemo<AuthContextType>(() => ({
    user, isAuthenticated: !!user, isLoaded, mode: MODE, isAuthModalOpen, authReason,
    openAuthModal: (reason: AuthReason = 'general') => { setReason(reason); setOpen(true); },
    closeAuthModal: () => setOpen(false),
    signIn, signUp, sendMagicLink, signOut, authHeaders,
  }), [user, isLoaded, isAuthModalOpen, authReason, signIn, signUp, sendMagicLink, signOut, authHeaders]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const parent = useContext(AuthContext);
  if (parent) return <>{children}</>; // the root layout already provides one
  return <Provider>{children}</Provider>;
}

const noop = async (): Promise<Result> => ({ ok: false, error: 'Accounts are unavailable here.' });
export function useBrokerAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    // Graceful fallback outside a provider (avoids runtime crashes on isolated renders).
    return {
      user: null, isAuthenticated: false, isLoaded: true, mode: MODE, isAuthModalOpen: false, authReason: 'general',
      openAuthModal: () => {}, closeAuthModal: () => {}, signIn: noop, signUp: noop, sendMagicLink: noop, signOut: () => {},
      authHeaders: async () => ({}),
    };
  }
  return context;
}
