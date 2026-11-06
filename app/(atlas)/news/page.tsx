// Market news: central-bank announcements and statistics releases from official sources, each linked to its publisher.
// Built from public/news-feed.json, which `node scripts/news/run.mjs` writes. No newswire is republished here.

import { buildMetadata, newsListLd } from '@/lib/seo';
import { JsonLd } from '@/components/seo/json-ld';
import type { Metadata } from 'next';
import NewsFilters from './NewsFilters';
import { NEWS_CATEGORIES, NEWS_GENERATED_AT, NEWS_ITEMS, newsTime, publisherHost, type NewsImpact } from '@/lib/news';

export const metadata: Metadata = buildMetadata({
  path: '/news/',
  title: 'Market News: Central Banks and Economic Data',
  description: 'Interest-rate decisions, inflation, jobs and growth releases from central banks and statistics agencies, linked to the official source.',
});

const IMPACT: Record<NewsImpact, { label: string; chip: string }> = {
  high: { label: 'High impact', chip: 'border-atl-amber/60 bg-atl-amber/[0.10] text-atl-amber' },
  medium: { label: 'Medium impact', chip: 'border-atl-arc/50 bg-atl-arc/[0.08] text-atl-arc' },
  low: { label: 'Low impact', chip: 'border-atl-line text-atl-steel' },
};

const REGION_ORDER = ['US', 'Eurozone', 'UK', 'Japan', 'Australia', 'Canada', 'New Zealand', 'Switzerland', 'China', 'Global'];
const regions = REGION_ORDER.filter((r) => NEWS_ITEMS.some((i) => i.region === r));
const categories = Object.entries(NEWS_CATEGORIES).filter(([k]) => NEWS_ITEMS.some((i) => i.category === k));
const rows = NEWS_ITEMS.map((i): [string, string, string] => [i.region, i.category, i.impact]);

export default function NewsPage() {
  const updated = newsTime(NEWS_GENERATED_AT);
  const newsLd = newsListLd('Market news from official sources', '/news/', NEWS_ITEMS.map((i) => ({ headline: i.title, date: i.publishedAt, url: i.sourceUrl, publisher: i.source, description: i.summary })));
  return (
    <>
    {newsLd && <JsonLd data={newsLd} />}
    <div className="atlas-root font-atlas">
      <div className="atl-backdrop" aria-hidden="true" />
      <div className="relative z-10 mx-auto max-w-[1100px] px-4 pb-24 pt-10 md:px-8">
        <header className="[&>p]:max-w-3xl">
          <h1 className="font-display text-[clamp(2.4rem,6vw,4rem)] font-semibold leading-[1.02] text-atl-ice">Market news from official sources</h1>
          <p className="mt-4 text-[17px] leading-relaxed text-[#C3D0DE]">
            Interest-rate decisions, inflation, jobs, growth and retail sales, straight from central banks and statistics agencies.
            Every item links to the publisher and shows the time it was published. Updated {updated}.
          </p>
          <p className="mt-3 text-[14px] leading-relaxed text-atl-steel">
            This page reports what was published. It does not forecast prices, recommend trades or give investment advice.
          </p>
        </header>

        <section aria-label="Filter news" className="mt-10">
          <NewsFilters rows={rows} regions={regions} categories={categories} />
        </section>

        <ol className="mt-4 space-y-3">
          {NEWS_ITEMS.map((i) => {
            const imp = IMPACT[i.impact];
            return (
              <li key={i.id} data-news-item data-region={i.region} data-category={i.category} data-impact={i.impact} className="atl-panel grid gap-3 p-4 md:grid-cols-[170px_minmax(0,1fr)] md:gap-6 md:p-5">
                <div className="text-[13.5px]">
                  <time dateTime={i.publishedAt} className="tnum block text-atl-ice">{newsTime(i.publishedAt)}</time>
                  {i.publishedAtKind === 'observed' && <span className="mt-1 block text-atl-steel">First seen by us; the source gives no time</span>}
                  <span className={`mt-2 inline-flex rounded-md border px-2 py-0.5 text-[13px] font-semibold ${imp.chip}`}>{imp.label}</span>
                </div>
                <div className="min-w-0">
                  <h2 className="text-[18px] font-semibold leading-snug text-atl-ice">
                    <a href={i.sourceUrl} target="_blank" rel="noopener noreferrer nofollow" className="hover:underline">{i.title}</a>
                  </h2>
                  {i.summary && i.summary !== i.title && <p className="mt-1.5 text-[15px] leading-relaxed text-[#C3D0DE]">{i.summary}</p>}
                  <p className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13.5px] text-atl-steel">
                    <span>{i.source}</span>
                    <span>{i.region}</span>
                    <span>{NEWS_CATEGORIES[i.category] ?? i.category}</span>
                    {i.currencies.length > 0 && <span className="tnum">{i.currencies.join(', ')}</span>}
                    <a href={i.sourceUrl} target="_blank" rel="noopener noreferrer nofollow" className="atl-link">Official source on {publisherHost(i.sourceUrl)}</a>
                  </p>
                </div>
              </li>
            );
          })}
        </ol>

        <section aria-labelledby="how-title" className="mt-20 grid gap-8 border-t border-atl-line pt-12 md:grid-cols-[1fr_2fr]">
          <h2 id="how-title" className="font-display text-[30px] font-semibold leading-tight text-atl-ice">How this page is built</h2>
          <div className="space-y-5 text-[15px] leading-relaxed text-[#C3D0DE]">
            <p>
              We read the public feeds and data services of the Federal Reserve, European Central Bank, Bank of England, Bank of Japan,
              Reserve Bank of Australia, Bank of Canada, Reserve Bank of New Zealand and Swiss National Bank, plus the UK Office for National
              Statistics, Eurostat and the Australian Bureau of Statistics. Headlines and summaries are the publisher&apos;s own words.
              Figures that a source does not publish as a rate are computed from its index and labelled as computed.
            </p>
            <div>
              <h3 className="text-[16px] font-semibold text-atl-ice">How impact is set</h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-5">
                <li><span className="text-atl-amber">High:</span> central-bank interest-rate decisions and policy statements, and releases of inflation (CPI), employment, GDP and retail sales.</li>
                <li><span className="text-atl-arc">Medium:</span> minutes, economic projections and policy reports from central banks.</li>
                <li><span className="text-atl-steel">Low:</span> speeches, publications and everything else.</li>
              </ul>
              <p className="mt-2">These are fixed rules, not a judgement of how a market will react.</p>
            </div>
            <div>
              <h3 className="text-[16px] font-semibold text-atl-ice">Not included yet</h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-5">
                <li>People&apos;s Bank of China: its English site asks automated readers to stay out.</li>
                <li>US inflation and jobs releases, and Statistics Canada: not connected to a data service yet.</li>
              </ul>
            </div>
            <p className="text-[14px] text-atl-steel">
              <span className="text-atl-ice">Risk warning.</span> CFDs are complex instruments and come with a high risk of losing money rapidly due to leverage.
              Between 70% and 85% of retail investor accounts lose money when trading CFDs. Consider whether you understand how CFDs work and
              whether you can afford to take the high risk of losing your money.
            </p>
          </div>
        </section>
      </div>
    </div>
    </>
  );
}
