import { smallLogo } from '@/lib/logo-small';
import Link from 'next/link';
import { Shield, Star } from 'lucide-react';
import type { Broker } from '@/lib/brokers';
import { confirmedTopTier, describeCost, eurUsdCost, formatMoney, hasRebateProgram } from '@/lib/eligible-brokers';
import { brokerPath } from '@/lib/routes';

import { logoTileOf, LOGO_TILE_BG } from '@/lib/logo-tile';
/**
 * Ranked broker table shared by /best, /rankings and /category/[type].
 * Server component: every figure comes from lib/brokers-data.json via lib/eligible-brokers.ts.
 */
export default function RankedBrokerTable({ brokers, caption }: { brokers: Broker[]; caption: string }) {
  if (brokers.length === 0) {
    return <p className="text-sm text-gray-600 dark:text-gray-400">No broker in this list meets all of our checks yet.</p>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[680px] text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-white/15 text-left text-[13.5px] text-slate-300">
            <th scope="col" className="py-2.5 pr-3 font-semibold">Rank</th>
            <th scope="col" className="py-2.5 pr-3 font-semibold">Broker</th>
            <th scope="col" className="py-2.5 pr-3 font-semibold">Rating</th>
            <th scope="col" className="py-2.5 pr-3 font-semibold">Confirmed licences</th>
            <th scope="col" className="py-2.5 pr-3 font-semibold">Min. deposit</th>
            <th scope="col" className="py-2.5 pr-3 font-semibold">EUR/USD cost</th>
            <th scope="col" className="py-2.5 text-right font-semibold">FX Cashback</th>
          </tr>
        </thead>
        <tbody>
          {brokers.map((b, i) => {
            const licences = confirmedTopTier(b);
            const { allIn } = eurUsdCost(b);
            return (
              <tr key={b.slug} className="border-b border-white/10 align-middle last:border-0 hover:bg-white/[0.02]">
                <td className="py-3.5 pr-3">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-[13px] font-bold ${
                      i === 0
                        ? 'bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950'
                        : 'bg-white/10 text-slate-200'
                    }`}
                  >
                    {i + 1}
                  </span>
                </td>
                <td className="py-3.5 pr-3">
                  <Link href={(brokerPath(b.slug) ?? '/brokers/')} className="flex items-center gap-3 group">
                    <span
                      className="relative hidden h-9 w-16 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/80 sm:flex"
                      style={{ background: LOGO_TILE_BG[logoTileOf(b.logo)] }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={smallLogo(b.logo)?.webp ?? b.logo}
                        alt={`${b.name} logo`}
                        className="h-full w-full object-contain p-1"
                        loading="eager"
                        decoding="async"
                      />
                    </span>
                    <span className="font-semibold text-white group-hover:text-sky-300">
                      {b.name}
                      <span className="block text-[13px] font-normal text-sky-300">Read audit</span>
                    </span>
                  </Link>
                </td>
                <td className="py-3.5 pr-3">
                  <span className="inline-flex items-center rounded-lg border border-amber-400/30 bg-amber-500/10 px-2.5 py-1">
                    <Star className="mr-1 h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    <span className="text-[14px] font-bold text-amber-300">{b.rating}</span>
                    <span className="ml-0.5 text-[13px] text-slate-300">/10</span>
                  </span>
                </td>
                <td className="py-3.5 pr-3">
                  <div className="flex flex-wrap gap-1">
                    {licences.map((r) => (
                      <span
                        key={r}
                        className="rounded-md border border-emerald-400/35 bg-emerald-500/10 px-2 py-0.5 text-[13px] font-semibold text-emerald-300"
                      >
                        <Shield className="mr-1 inline h-3 w-3" />
                        {r}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="py-3.5 pr-3 whitespace-nowrap text-slate-100">{formatMoney(b.minDeposit)}</td>
                <td className="py-3.5 pr-3 text-slate-100">
                  {describeCost(b)}
                  {allIn !== null && (
                    <span className="block text-[13px] text-slate-300">About {formatMoney(allIn)} per lot all-in</span>
                  )}
                </td>
                <td className="py-3.5 text-right whitespace-nowrap">
                  {hasRebateProgram(b.slug) ? (
                    <Link
                      href={`/rebates/?broker=${encodeURIComponent(b.slug)}`}
                      className="inline-flex items-center rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-[13px] font-bold text-emerald-200 hover:bg-emerald-500/25"
                    >
                      Claim Rebate →
                    </Link>
                  ) : (
                    <Link
                      href={brokerPath(b.slug)}
                      className="inline-flex items-center rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-[13px] font-semibold text-slate-200 hover:border-cyan-400/40 hover:bg-white/[0.08]"
                    >
                      Read Audit →
                    </Link>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
