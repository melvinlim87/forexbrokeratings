import { Metadata } from 'next';
import { buildMetadata } from '@/lib/seo';
import Link from 'next/link';
import { getArticlesByCategory } from '@/lib/articles-meta';
import { Calendar, ArrowRight, FileText, ChevronRight, Sparkles } from 'lucide-react';
import RankedBrokerTable from '@/components/ranked/ranked-broker-table';
import { checkedDate, eligibleBrokers } from '@/lib/eligible-brokers';

const CATEGORY_MAP: Record<string, { display: string; filter: string }> = {
  'market-intelligence': { display: 'Market Intelligence', filter: 'Market Intelligence' },
  'trading-strategy': { display: 'Trading Strategy', filter: 'Trading Strategy' },
  'trader-safety': { display: 'Trader Safety', filter: 'Trader Safety' },
  'prop-trading': { display: 'Prop Trading', filter: 'Prop Trading' },
  'reviews': { display: 'Broker Reviews', filter: 'Broker Reviews' },
  'comparisons': { display: 'Comparisons', filter: 'Comparison' },
  'guides': { display: 'Guides & Rankings', filter: 'Rankings' },
};

const CATEGORY_SLUGS = Object.keys(CATEGORY_MAP);

const SUMMARY: Record<string, string> = {
  'market-intelligence': 'Macro analysis on equity governance shocks, Gold (XAU/USD) crashes, central bank divergence and cross-asset FX correlations.',
  'trading-strategy': 'Quantitative execution breakdowns on raw spreads, commission math, slippage control and per-lot FX cashback rebates.',
  'trader-safety': 'Step-by-step regulator register verification guides across FCA, ASIC, MAS, NFA/CFTC and CySEC before you fund an account.',
  'prop-trading': 'Evaluations decoded: static vs trailing drawdowns, consistency rules, payout watchouts and verified prop discount codes.',
  'reviews': 'Reviews of individual forex brokers, covering licences, trading costs, platforms and account types.',
  'comparisons': 'Head-to-head comparisons of two brokers at a time, on costs, regulation and platforms.',
  'guides': 'Rankings and best-of guides to help you build a shortlist of forex brokers.',
};

interface Props {
  params: Promise<{ category: string }>;
}

const sortedDates = (cat: string) =>
  getArticlesByCategory(CATEGORY_MAP[cat].filter).map((a) => a.date).sort();

const monthYear = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });

export async function generateStaticParams() {
  return CATEGORY_SLUGS.map((category) => ({ category }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  const cat = CATEGORY_MAP[category];
  if (!cat) return { title: 'Category Not Found' };
  const n = getArticlesByCategory(cat.filter).length;
  return buildMetadata({
    path: `/blog/category/${category}/`,
    title: `${cat.display}: ${n} Trading & Broker Articles (2026)`,
    description: `${SUMMARY[category]}`.slice(0, 152),
  });
}

export default async function BlogCategoryPage({ params }: Props) {
  const { category } = await params;
  const cat = CATEGORY_MAP[category];

  if (!cat) {
    return (
      <div className="atlas-root font-atlas flex min-h-[70vh] items-center justify-center px-4">
        <div className="atl-panel max-w-md p-8 text-center">
          <h1 className="font-display text-[28px] font-semibold text-atl-ice">Category Not Found</h1>
          <p className="mt-2 text-[15px] text-atl-steel">The category &ldquo;{category}&rdquo; does not exist.</p>
          <Link href="/blog/" className="atl-link mt-5 inline-block text-[14px] font-semibold">← Back to Market Insights</Link>
        </div>
      </div>
    );
  }

  const articles = getArticlesByCategory(cat.filter).sort((a, b) => b.date.localeCompare(a.date));
  const dates = sortedDates(category);
  const range =
    dates.length === 0
      ? ''
      : monthYear(dates[0]) === monthYear(dates[dates.length - 1])
        ? `published in ${monthYear(dates[0])}`
        : `published between ${monthYear(dates[0])} and ${monthYear(dates[dates.length - 1])}`;
  const topFive = eligibleBrokers.slice(0, 5);

  return (
    <div className="atlas-root font-atlas min-h-screen">
      <div className="atl-backdrop" aria-hidden="true" />
      <div className="relative z-10 mx-auto max-w-[1160px] px-4 pb-24 pt-8 md:px-8">
        <nav className="mb-6 flex items-center gap-2 text-[13.5px] text-atl-steel">
          <Link href="/blog/" className="transition-colors hover:text-atl-ice">Insights &amp; Blog</Link>
          <ChevronRight className="h-3.5 w-3.5 opacity-60" />
          <span className="font-semibold text-atl-ice">{cat.display}</span>
        </nav>

        <header className="mb-10 max-w-3xl">
          <h1 className="font-display text-[clamp(2.3rem,5.4vw,3.6rem)] font-semibold leading-[1.05] text-atl-ice">
            {cat.display}
          </h1>
          <p className="mt-3 text-[17px] leading-relaxed text-[#B3C3D6]">{SUMMARY[category]}</p>
          <p className="mt-2.5 text-[14px] text-atl-steel">
            {articles.length} article{articles.length !== 1 ? 's' : ''}{range ? `, ${range}` : ''}, newest first. Broker registry last checked {checkedDate}.
          </p>
        </header>

        <div className="mb-10 flex flex-wrap gap-2">
          <Link
            href="/blog/"
            className="rounded-full border border-atl-line bg-white/[0.03] px-4 py-1.5 text-[13.5px] font-medium text-atl-steel transition-colors hover:border-atl-arc/40 hover:text-atl-ice"
          >
            All Insights
          </Link>
          {CATEGORY_SLUGS.map((slug) => (
            <Link
              key={slug}
              href={`/blog/category/${slug}/`}
              className={`rounded-full border px-4 py-1.5 text-[13.5px] font-semibold transition-colors ${
                slug === category
                  ? 'border-sky-400/50 bg-sky-500/15 text-sky-200'
                  : 'border-atl-line bg-white/[0.03] text-atl-steel hover:border-atl-arc/40 hover:text-atl-ice'
              }`}
            >
              {CATEGORY_MAP[slug].display}
            </Link>
          ))}
        </div>

        {articles.length === 0 ? (
          <div className="atl-panel py-16 text-center">
            <FileText className="mx-auto mb-3 h-10 w-10 text-atl-steel" />
            <h2 className="font-display text-[22px] font-semibold text-atl-ice">No articles yet</h2>
            <p className="mt-1 text-[14.5px] text-atl-steel">Check back soon for new {cat.display.toLowerCase()}.</p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <Link
                key={article.slug}
                href={`/blog/${article.slug}/`}
                className="atl-panel group flex h-full flex-col justify-between p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-atl-arc/50"
              >
                <div>
                  <div className="mb-3 flex flex-wrap items-center gap-2 text-[13px]">
                    <span className="rounded-full border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-0.5 font-semibold text-emerald-300">
                      {article.category}
                    </span>
                    <span className="flex items-center gap-1 text-atl-steel">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(article.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                  <h2 className="font-display text-[20px] font-semibold leading-snug text-atl-ice group-hover:text-sky-300">
                    {article.title}
                  </h2>
                  <p className="mt-2.5 line-clamp-3 text-[14px] leading-relaxed text-[#B3C3D6]">
                    {article.excerpt}
                  </p>
                </div>
                <div className="mt-5 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-sky-300 transition-all group-hover:gap-2.5">
                  Read Full Analysis <ArrowRight className="h-4 w-4" />
                </div>
              </Link>
            ))}
          </div>
        )}

        <section className="atl-panel mt-14 p-6 md:p-7" aria-labelledby="blog-related">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="blog-related" className="font-display text-[24px] font-semibold text-atl-ice">
                Highest-rated brokers with a confirmed licence
              </h2>
              <p className="mt-1 max-w-3xl text-[14.5px] text-[#B3C3D6]">
                Top five among the {eligibleBrokers.length} operating brokers with a register-confirmed top-tier licence and no avoid
                or high-risk verdict. See the full <Link href="/rankings/" className="atl-link">top 20 rankings</Link>.
              </p>
            </div>
            <Link
              href="/rebates/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/12 px-4 py-2 text-[13.5px] font-semibold text-emerald-200 hover:bg-emerald-500/20"
            >
              <Sparkles className="h-4 w-4 text-emerald-300" />
              Activate FX Cashback
            </Link>
          </div>
          <RankedBrokerTable brokers={topFive} caption="Five highest-rated brokers with a confirmed top-tier licence" />
        </section>
      </div>
    </div>
  );
}
