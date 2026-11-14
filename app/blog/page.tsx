import React from 'react';
import { articlesMeta, getCategories } from '@/lib/articles-meta';
import siteStats from '@/lib/site-stats.json';
import { buildMetadata, webPageLd } from '@/lib/seo';
import { JsonLd } from '@/components/seo/json-ld';
import BlogCatalogClient from './BlogCatalogClient';

export const metadata = buildMetadata({
  path: '/blog/',
  title: 'Market Intelligence, Macro Analysis & Broker Audits',
  description:
    'Independent macro market research, Gold (XAU/USD) & tech equity volatility analysis, prop firm rules, and register-checked forex broker reviews.',
  modified: siteStats.checkedAt,
});

export default function BlogPage() {
  const categories = getCategories();

  return (
    <div className="atlas-root font-atlas">
      <JsonLd
        data={[
          webPageLd(
            'CollectionPage',
            'Forex Broker Ratings Market Intelligence & Insights',
            '/blog/',
            'Macro volatility research, equity & gold correlation guides, FX cashback strategies, and independent broker audits.',
            siteStats.checkedAt,
          ),
        ]}
      />
      <div className="mx-auto max-w-[1220px] px-4 pb-24 pt-8 md:px-8">
        <header className="mb-10 max-w-3xl">
          <p className="text-[13px] font-semibold uppercase tracking-wider text-sky-300">
            Editorial &amp; Quantitative Desk · Updated {siteStats.checkedAt}
          </p>
          <h1 className="mt-2 font-display text-[36px] font-bold leading-tight text-white sm:text-[46px]">
            Market Intelligence &amp; Broker Audits
          </h1>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-200">
            Actionable macro research on equity shockwaves, Gold (XAU/USD) liquidity events, prop firm drawdown mechanics, and regulator-verified broker reviews.
          </p>
        </header>

        <BlogCatalogClient articles={articlesMeta} categories={categories} />
      </div>
    </div>
  );
}
