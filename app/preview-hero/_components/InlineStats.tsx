'use client';

/**
 * Inline stats grid — lives in the hero's right column directly under
 * the globe.
 *
 * Every figure here is derived from the data we actually hold (see
 * LIVE_STATS in _data/entities.ts). We deliberately do not show
 * "paid out" or "active traders" counters until they can be wired to
 * real ledger numbers — invented figures are a trust and compliance risk.
 */

import CountUp from 'react-countup';
import { Building2, Landmark, LineChart, ShieldCheck } from 'lucide-react';
import { LIVE_STATS } from '../_data/entities';

export default function InlineStats() {
  const items = [
    { icon: Building2, label: 'Active brokers tracked', value: LIVE_STATS.brokerCount, accent: 'var(--ph-violet)' },
    { icon: LineChart, label: 'Active prop firms tracked', value: LIVE_STATS.propFirmCount, accent: 'var(--ph-amber)' },
    { icon: Landmark, label: 'Regulators covered', value: LIVE_STATS.jurisdictionsCovered, accent: 'var(--ph-cyan)' },
  ];

  return (
    <div className="relative z-10 rounded-2xl ph-glass-strong p-4 md:p-5">
      <div className="grid grid-cols-3 gap-3">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-start sm:gap-3">
              <div
                className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl"
                style={{
                  background: `${item.accent}18`,
                  border: `1px solid ${item.accent}44`,
                  color: item.accent,
                }}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div
                  className="ph-money truncate text-[20px] font-bold leading-tight md:text-[22px]"
                  style={{ color: 'var(--ph-text-1)' }}
                >
                  <CountUp end={item.value} duration={1.2} separator="," preserveValue />
                </div>
                <div
                  className="text-[12px] uppercase tracking-[0.08em] leading-tight"
                  style={{ color: 'var(--ph-text-2)' }}
                >
                  {item.label}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {LIVE_STATS.latestCheck && (
        <div
          className="mt-3 flex items-center gap-1.5 border-t pt-3 text-[12px]"
          style={{ borderColor: 'var(--ph-border-subtle)', color: 'var(--ph-text-3)' }}
        >
          <ShieldCheck className="h-3.5 w-3.5" style={{ color: 'var(--ph-emerald)' }} />
          <span>
            Licences and status last checked {LIVE_STATS.latestCheck} · closed or flagged firms are removed from rankings
          </span>
        </div>
      )}
    </div>
  );
}
