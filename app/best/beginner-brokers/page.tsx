import { fitMetadata, itemListLd } from '@/lib/seo';
import { JsonLd } from '@/components/seo/json-ld';
import { Metadata } from 'next';
import Link from 'next/link';
import { GraduationCap, ShieldCheck, Sparkles, Zap, TrendingDown, ArrowRight } from 'lucide-react';
import RankedBrokerTable from '@/components/ranked/ranked-broker-table';
import { checkedDate, eligibleBrokers, rank, rankings } from '@/lib/eligible-brokers';
import { brokerPath } from '@/lib/routes';

export const metadata: Metadata = fitMetadata({
  alternates: { canonical: '/best/beginner-brokers/' },
  title: 'Best Forex Brokers for Beginners 2026: Safe, Low-Deposit Picks',
  description: 'Start safely with the 10 best Tier-1 regulated forex brokers for beginners in 2026. Minimum deposits under $100, negative balance protection & cashback.',
}, '/best/beginner-brokers/');

const pool = eligibleBrokers.filter(rankings.beginners.filter);
const brokers = rank(rankings.beginners.filter, rankings.beginners.sort, 10);
const zeroDepCount = pool.filter((b) => b.minDeposit === 0).length;

export default function BeginnerBrokersPage() {
  const ldItems = brokers.map((b) => ({ name: b.name, path: brokerPath(b.slug) ?? '/brokers/' }));

  return (
    <div className="atlas-root font-atlas min-h-screen">
      <div className="atl-backdrop" aria-hidden="true" />
      <JsonLd data={itemListLd('Best Forex Brokers for Beginners 2026', '/best/beginner-brokers/', ldItems)} />
      <div className="relative z-10 mx-auto max-w-[1140px] px-4 pb-24 pt-8 md:px-8">
        <header className="mb-8 max-w-4xl">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/35 bg-violet-500/12 px-3.5 py-1 text-[13px] font-semibold text-violet-200">
              <GraduationCap className="h-3.5 w-3.5" /> First-Time Trader Safe List
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-3.5 py-1 text-[13px] font-semibold text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" /> Checked {checkedDate}
            </span>
          </div>
          <h1 className="font-display text-[clamp(2.25rem,5.2vw,3.6rem)] font-semibold leading-[1.05] text-atl-ice">
            Best forex brokers for beginners 2026
          </h1>
          <p className="mt-4 text-[16.5px] leading-relaxed text-[#B3C3D6]">
            New traders need two protections above everything else: a <strong className="text-atl-ice">register-confirmed top-tier licence</strong>
            {' '}(segregated client money &amp; negative balance protection) and a <strong className="text-atl-ice">low starting deposit under $100</strong>
            {' '}so early learning mistakes stay small. Every broker below passes both checks.
          </p>
        </header>

        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="atl-panel p-5">
            <div className="text-[13px] text-atl-steel">Eligible Starter Brokers</div>
            <div className="mt-1 tnum font-display text-[30px] font-semibold text-violet-300">{pool.length}</div>
            <div className="text-[13px] text-atl-steel">Deposit under $100 &amp; rated &gt; 7/10</div>
          </div>
          <div className="atl-panel p-5">
            <div className="text-[13px] text-atl-steel">$0 Minimum Deposit Options</div>
            <div className="mt-1 tnum font-display text-[30px] font-semibold text-emerald-300">{zeroDepCount}</div>
            <div className="text-[13px] text-atl-steel">Start with micro-lots (0.01 lot)</div>
          </div>
          <div className="atl-panel p-5">
            <div className="text-[13px] text-atl-steel">60-Second Safety Check</div>
            <div className="mt-1 font-display text-[22px] font-semibold text-atl-ice">Verify Before Funding</div>
            <Link href="/blog/how-new-traders-verify-forex-broker-licences-fca-asic-mas-2026/" className="atl-link text-[13px]">
              Read register guide →
            </Link>
          </div>
        </div>

        <section className="atl-panel mb-8 p-5 md:p-7">
          <RankedBrokerTable brokers={brokers} caption="Top 10 beginner-friendly regulated forex brokers (2026)" />
        </section>

        <section className="atl-panel mb-8 p-6 md:p-7">
          <h2 className="font-display text-[24px] font-semibold text-atl-ice">Three rules every new trader should follow on day one</h2>
          <ol className="mt-3 list-decimal space-y-2.5 pl-5 text-[15px] leading-relaxed text-[#C3D0DE]">
            <li>
              <strong className="text-atl-ice">Verify the onboarding legal entity:</strong> Use our{' '}
              <Link href="/check/" className="atl-link">Fake Website Checker</Link> and confirm the exact domain on FCA, ASIC, MAS or CySEC registers.
            </li>
            <li>
              <strong className="text-atl-ice">Test a $20–$50 withdrawal first:</strong> Place one 0.01-lot trade and withdraw back to your bank or card before depositing serious capital.
            </li>
            <li>
              <strong className="text-atl-ice">Skip offshore deposit bonuses — activate cash rebates instead:</strong> Credit bonuses lock withdrawals behind huge lot quotas, whereas{' '}
              <Link href="/rebates/" className="atl-link">per-lot FX cashback</Link> pays withdrawable cash on every micro-lot or standard lot with zero lockup.
            </li>
          </ol>
        </section>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Link href="/guides/how-to-choose/" className="atl-panel group p-5 transition-colors hover:border-atl-arc/50">
            <div className="flex items-center gap-2 font-display text-[19px] font-semibold text-atl-ice">
              <ShieldCheck className="h-5 w-5 text-emerald-400" /> 6-Step Safety Checklist
            </div>
            <p className="mt-1.5 text-[14px] text-atl-steel">How to audit licences, entities, spreads and withdrawals step by step.</p>
            <span className="mt-3 inline-flex items-center gap-1 text-[13.5px] font-semibold text-sky-300 group-hover:gap-2 transition-all">
              Read guide <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
          <Link href="/best/low-spread-brokers/" className="atl-panel group p-5 transition-colors hover:border-atl-arc/50">
            <div className="flex items-center gap-2 font-display text-[19px] font-semibold text-atl-ice">
              <TrendingDown className="h-5 w-5 text-sky-400" /> Lowest Cost Brokers
            </div>
            <p className="mt-1.5 text-[14px] text-atl-steel">Compare recorded all-in EUR/USD spread + commission costs.</p>
            <span className="mt-3 inline-flex items-center gap-1 text-[13.5px] font-semibold text-sky-300 group-hover:gap-2 transition-all">
              View ranking <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
          <Link href="/rebates/" className="atl-panel group p-5 transition-colors hover:border-emerald-400/50">
            <div className="flex items-center gap-2 font-display text-[19px] font-semibold text-emerald-300">
              <Sparkles className="h-5 w-5 text-emerald-400" /> FX Cashback Portal
            </div>
            <p className="mt-1.5 text-[14px] text-atl-steel">Earn automatic rebates from your very first 0.01-lot trade.</p>
            <span className="mt-3 inline-flex items-center gap-1 text-[13.5px] font-semibold text-emerald-300 group-hover:gap-2 transition-all">
              Open wallet <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
