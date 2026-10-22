import Link from 'next/link';
import Image from 'next/image';
import { Shield, Star } from 'lucide-react';
import type { Broker } from '@/lib/brokers';
import { confirmedTopTier, describeCost, eurUsdCost, formatMoney } from '@/lib/eligible-brokers';
import { brokerPath } from '@/lib/routes';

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
          <tr className="border-b border-gray-200 dark:border-gray-700 text-left text-xs text-gray-500 dark:text-gray-400">
            <th scope="col" className="py-2 pr-3 font-medium">Rank</th>
            <th scope="col" className="py-2 pr-3 font-medium">Broker</th>
            <th scope="col" className="py-2 pr-3 font-medium">Rating</th>
            <th scope="col" className="py-2 pr-3 font-medium">Confirmed licences</th>
            <th scope="col" className="py-2 pr-3 font-medium">Min. deposit</th>
            <th scope="col" className="py-2 font-medium">EUR/USD cost</th>
          </tr>
        </thead>
        <tbody>
          {brokers.map((b, i) => {
            const licences = confirmedTopTier(b);
            const { allIn } = eurUsdCost(b);
            return (
              <tr key={b.slug} className="border-b border-gray-100 dark:border-gray-800 align-top last:border-0">
                <td className="py-3 pr-3">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                      i === 0
                        ? 'bg-gradient-to-br from-amber-400 to-amber-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    {i + 1}
                  </span>
                </td>
                <td className="py-3 pr-3">
                  <Link href={(brokerPath(b.slug) ?? '/brokers/')} className="flex items-center gap-3 group">
                    <span className="relative hidden h-8 w-16 flex-shrink-0 overflow-hidden rounded bg-gray-50 dark:bg-gray-800 sm:block">
                      <Image src={b.logo} alt="" fill className="object-contain p-1" unoptimized />
                    </span>
                    <span className="font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
                      {b.name}
                      <span className="block text-xs font-normal text-blue-600 dark:text-blue-400">Read review</span>
                    </span>
                  </Link>
                </td>
                <td className="py-3 pr-3">
                  <span className="inline-flex items-center rounded bg-amber-50 dark:bg-amber-900/20 px-2 py-1">
                    <Star className="mr-1 h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                    <span className="text-sm font-bold text-amber-700 dark:text-amber-400">{b.rating}</span>
                    <span className="ml-0.5 text-xs text-amber-700/70 dark:text-amber-400/70">/10</span>
                  </span>
                </td>
                <td className="py-3 pr-3">
                  <div className="flex flex-wrap gap-1">
                    {licences.map((r) => (
                      <span
                        key={r}
                        className="rounded bg-green-50 dark:bg-green-900/20 px-1.5 py-0.5 text-xs font-medium text-green-700 dark:text-green-400"
                      >
                        <Shield className="mr-0.5 inline h-2.5 w-2.5" />
                        {r}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="py-3 pr-3 whitespace-nowrap text-gray-800 dark:text-gray-200">{formatMoney(b.minDeposit)}</td>
                <td className="py-3 text-gray-800 dark:text-gray-200">
                  {describeCost(b)}
                  {allIn !== null && (
                    <span className="block text-xs text-gray-500 dark:text-gray-400">About {formatMoney(allIn)} per lot all-in</span>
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
