"use client";

import { Shield, FileCheck, RefreshCw, Clock, BadgeCheck } from 'lucide-react';

/**
 * Review date and the basis of the review, shown on broker review pages.
 * Every figure comes from the broker's verification record (brokers-data.json `verification`):
 * the date its licences were last checked against regulator registers, and how many were confirmed.
 */
type Verification = { checkedAt: string; confirmedLicences: number; unverifiedLicences: number; corrections: number };

const fmtDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export default function ReviewTrustBar({ brokerName, verification }: { brokerName: string; verification?: Verification | null }) {
  if (!verification?.checkedAt) return null;
  const lastVerified = fmtDate(verification.checkedAt);

  const stats = [
    { icon: FileCheck, value: String(verification.confirmedLicences), label: verification.confirmedLicences === 1 ? 'licence confirmed on a register' : 'licences confirmed on a register' },
    ...(verification.unverifiedLicences > 0 ? [{ icon: Shield, value: String(verification.unverifiedLicences), label: 'claimed, not confirmed' }] : []),
    { icon: RefreshCw, value: lastVerified, label: 'last checked' },
  ];
  return (
    <div className="space-y-2 py-2">
      {/* Prominent review date — NerdWallet-style */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-2.5 px-4 rounded-lg bg-gradient-to-r from-emerald-950/40 via-emerald-900/20 to-emerald-950/40 border border-emerald-800/40">
        <div className="flex items-center gap-2">
          <BadgeCheck className="h-4 w-4 text-emerald-400 flex-shrink-0" />
          <span className="text-base font-semibold text-emerald-300">
            {brokerName} Review
          </span>
          <span className="text-base text-emerald-400/70">—</span>
          <div className="flex items-center gap-1.5">
            <Clock className="h-3 w-3 text-emerald-400/70" />
            <span className="text-base text-emerald-400/80">
              Licences last checked: <strong className="text-emerald-300">{lastVerified}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Trust stats row */}
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 py-3 px-4 rounded-lg bg-gray-900/30 border border-gray-800/60">
        <span className="text-base text-gray-400 font-medium">
          Our {brokerName} review is based on:
        </span>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
          {stats.map((stat) => (
            <div key={stat.label} className="flex items-center gap-1.5 text-base">
              <stat.icon className="h-3 w-3 text-emerald-500" />
              <span className="font-semibold text-white">{stat.value}</span>
              <span className="text-gray-400">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
