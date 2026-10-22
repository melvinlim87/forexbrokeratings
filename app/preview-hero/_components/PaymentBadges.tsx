'use client';

/**
 * Payment method badges — extracted at runtime from fullReview markdown.
 * Uses branded colours for ~20 known methods; generic fallback for others.
 */

import { CreditCard } from 'lucide-react';

const KNOWN_METHODS: Record<string, { label: string; color: string; bg: string }> = {
  visa:            { label: 'Visa',            color: '#C3D0DE', bg: 'rgba(120,190,255,0.06)' },
  mastercard:      { label: 'Mastercard',      color: '#C3D0DE', bg: 'rgba(120,190,255,0.06)' },
  paypal:          { label: 'PayPal',          color: '#C3D0DE', bg: 'rgba(120,190,255,0.06)' },
  skrill:          { label: 'Skrill',          color: '#C3D0DE', bg: 'rgba(120,190,255,0.06)' },
  neteller:        { label: 'Neteller',        color: '#C3D0DE', bg: 'rgba(120,190,255,0.06)' },
  'bank wire':     { label: 'Bank Wire',       color: '#C3D0DE', bg: 'rgba(120,190,255,0.06)' },
  'bank transfer': { label: 'Bank Transfer',   color: '#C3D0DE', bg: 'rgba(120,190,255,0.06)' },
  bitcoin:         { label: 'Bitcoin',         color: '#C3D0DE', bg: 'rgba(120,190,255,0.06)' },
  crypto:          { label: 'Crypto',          color: '#C3D0DE', bg: 'rgba(120,190,255,0.06)' },
  'apple pay':     { label: 'Apple Pay',       color: '#C3D0DE', bg: 'rgba(120,190,255,0.06)' },
  'google pay':    { label: 'Google Pay',      color: '#C3D0DE', bg: 'rgba(120,190,255,0.06)' },
  unionpay:        { label: 'UnionPay',        color: '#C3D0DE', bg: 'rgba(120,190,255,0.06)' },
  poli:            { label: 'POLi',            color: '#C3D0DE', bg: 'rgba(120,190,255,0.06)' },
  bpay:            { label: 'BPAY',            color: '#C3D0DE', bg: 'rgba(120,190,255,0.06)' },
  klarna:          { label: 'Klarna',          color: '#C3D0DE', bg: 'rgba(120,190,255,0.06)' },
  fasapay:         { label: 'FasaPay',         color: '#C3D0DE', bg: 'rgba(120,190,255,0.06)' },
  sticpay:         { label: 'SticPay',         color: '#C3D0DE', bg: 'rgba(120,190,255,0.06)' },
  pix:             { label: 'PIX',             color: '#C3D0DE', bg: 'rgba(120,190,255,0.06)' },
  sofort:          { label: 'SOFORT',          color: '#C3D0DE', bg: 'rgba(120,190,255,0.06)' },
  ideal:           { label: 'iDEAL',           color: '#C3D0DE', bg: 'rgba(120,190,255,0.06)' },
};

/**
 * Scan fullReview markdown for known payment method names.
 * Returns deduplicated array of labels in the order they appear.
 */
export function extractPaymentMethods(fullReview: string | undefined | null): string[] {
  if (!fullReview) return [];
  const lower = fullReview.toLowerCase();
  const found: string[] = [];
  for (const [key, val] of Object.entries(KNOWN_METHODS)) {
    if (lower.includes(key) && !found.includes(val.label)) {
      found.push(val.label);
    }
  }
  return found;
}

function getMethodStyle(label: string) {
  const entry = Object.values(KNOWN_METHODS).find((m) => m.label === label);
  return entry ?? { label, color: 'var(--ph-text-2)', bg: 'rgba(255,255,255,0.05)' };
}

export function PaymentBadge({ label }: { label: string }) {
  const s = getMethodStyle(label);
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-semibold"
      style={{ color: s.color, background: s.bg, border: `1px solid ${s.color}33` }}
    >
      {label}
    </span>
  );
}

export function PaymentBadges({ methods }: { methods: string[] }) {
  if (!methods?.length) return null;
  return (
    <div className="flex flex-wrap gap-2">
      <span className="flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--ph-text-3)' }}>
        <CreditCard className="h-3.5 w-3.5" />
        Deposit methods
      </span>
      {methods.map((m) => (
        <PaymentBadge key={m} label={m} />
      ))}
    </div>
  );
}
