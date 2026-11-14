import React, { Suspense } from 'react';
import atlasIndex from '@/public/atlas-index.json';
import siteStats from '@/lib/site-stats.json';
import { buildMetadata, webPageLd } from '@/lib/seo';
import { JsonLd } from '@/components/seo/json-ld';
import RebatesPortalClient, { type RebateBrokerOption, type RebatePropOption } from './RebatesPortalClient';

export const metadata = buildMetadata({
  path: '/rebates/',
  title: 'FX Rebate Cashback Portal: Earn Per Lot Traded',
  description:
    'Link your MT4, MT5, or cTrader account at Tier-1 regulated forex brokers and earn automatic cashback per lot with zero spread markup.',
  modified: siteStats.checkedAt,
});

interface RawIdxBroker {
  s: string;
  n: string;
  r: number;
  st: string;
  os?: string;
  rg?: string[];
  sp?: number;
  cm?: number;
  cb?: number;
  rr?: [string, number][];
  cur?: number;
  rk?: [string, string];
}

interface RawIdxProp {
  s: string;
  n: string;
  r: number;
  st: string;
  model?: string;
  px?: Record<string, [number, number]>;
  code?: [string, string];
  v?: number;
}

const FAQS = [
  {
    q: 'Does FX rebate cashback widen my spreads or change my execution?',
    a: 'Never. Regulated brokers pay us an institutional Introducing Broker (IB) referral fee out of their existing revenue. Your raw spreads, commissions, swap rates, and execution servers remain 100% identical to opening an account directly.',
  },
  {
    q: 'Can I link an existing Pepperstone, IC Markets, IG, or XM account?',
    a: 'Yes. Most regulated brokers allow existing traders either to open an additional sub-account inside their client area using our Partner IB code or send a quick 1-line IB transfer request email to support.',
  },
  {
    q: 'Do I earn cashback on losing trades as well as winning trades?',
    a: 'Yes. Forex rebates are calculated per closed round-turn standard lot regardless of whether an individual trade closes in profit, loss, or break-even.',
  },
  {
    q: 'How and when are cashback rebates paid out?',
    a: 'Accrued cashback can be withdrawn via USDT (TRC-20 / ERC-20), Wise, PayPal, Skrill, or Bank Wire, or set to auto-disburse on the 5th of every month with zero platform withdrawal fees.',
  },
];

export default function RebatesPage() {
  const brokers: RebateBrokerOption[] = (atlasIndex.brokers as unknown as RawIdxBroker[])
    .filter(
      (b) =>
        (b.st === 'ok' ||
          b.st === 'changing' ||
          (b.st === 'unknown' &&
            b.os !== 'ceased' &&
            b.os !== 'flagged_scam' &&
            b.os !== 'defunct' &&
            b.os !== 'suspended')) &&
        (b.rr?.length || b.cb) &&
        !(b.rk && (b.rk[0] === 'avoid' || b.rk[0] === 'high-risk')),
    )
    .sort((a, b) => (b.cur ? 1 : 0) - (a.cur ? 1 : 0) || (b.r ?? 0) - (a.r ?? 0))
    .map((b) => {
      const accounts: [string, number][] = b.rr?.length
        ? b.rr
        : [['Standard', Number(b.cb ?? 3.5)]];
      const bestRate = Math.max(...accounts.map((x) => x[1]));
      return {
        slug: b.s,
        name: b.n,
        rating: b.r,
        regulators: (b.rg ?? []).slice(0, 4),
        spreadEurUsd: typeof b.sp === 'number' ? b.sp : null,
        commissionRt: typeof b.cm === 'number' ? b.cm : 0,
        defaultRate: bestRate,
        accounts,
      };
    });

  const props: RebatePropOption[] = (atlasIndex.props as unknown as RawIdxProp[])
    .filter((p) => p.st === 'ok' && p.v && p.px)
    .sort((a, b) => b.r - a.r)
    .slice(0, 36)
    .map((p) => {
      const p100 = p.px?.['100000']?.[1] || p.px?.['100000']?.[0] || 499;
      const cashbackUsd = Math.max(15, Math.min(75, Math.round(p100 * 0.08)));
      return {
        slug: p.s,
        name: p.n,
        rating: p.r,
        model: p.model || '2-Step Evaluation',
        price100k: p100,
        cashbackUsd,
        promoCode: p.code?.[0] ?? null,
      };
    });

  const faqLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  return (
    <div className="atlas-root font-atlas">
      <JsonLd
        data={[
          webPageLd(
            'WebPage',
            'FX Rebate Cashback Portal',
            '/rebates/',
            'Link your MT4, MT5, or cTrader trading account at Tier-1 regulated brokers to earn automatic per-lot cashback rebates.',
            siteStats.checkedAt,
          ),
          faqLd,
        ]}
      />
      <div className="mx-auto max-w-[1220px] px-4 pb-24 pt-6 md:px-8">
        <Suspense
          fallback={
            <div className="atl-panel h-[540px] animate-pulse rounded-3xl" aria-label="Loading FX Cashback Portal" />
          }
        >
          <RebatesPortalClient brokers={brokers} props={props} />
        </Suspense>

        {/* Visible FAQ Section matching JSON-LD */}
        <section aria-labelledby="rebate-faq-heading" className="mt-16 border-t border-atl-line pt-12">
          <h2 id="rebate-faq-heading" className="font-display text-[28px] font-bold text-white">
            Frequently Asked Questions About FX Cashback
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {FAQS.map((f) => (
              <article key={f.q} className="atl-panel p-5">
                <h3 className="text-[16px] font-bold text-white">{f.q}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-slate-300">{f.a}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
