import React from 'react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Calendar, Clock, ShieldCheck, ChevronRight, Sparkles, ArrowRight, ExternalLink } from 'lucide-react';
import { getArticleBySlug, getArticleSlugs } from '@/lib/articles';
import { getRelatedArticles } from '@/lib/articles-meta';
import BlogSchema from '@/components/seo/blog-schema';
import BlogInteractiveWidgets, { type BlogTopicFocus } from '@/components/blog/BlogInteractiveWidgets';
import ArticleReadingProgress from '@/components/atlas/ArticleReadingProgress';
import { buildMetadata } from '@/lib/seo';
import siteStats from '@/lib/site-stats.json';

function detectArticleTopic(slug: string, title: string, category: string): BlogTopicFocus {
  const text = `${slug} ${title} ${category}`.toLowerCase();
  if (/gold|xau|bullion|silver|metal/.test(text)) return 'gold';
  if (/nvidia|nvda|ceo|stock|nasdaq|equit|s&p|tech/.test(text)) return 'stocks';
  if (/prop|ftmo|funded|drawdown|challenge|the5ers/.test(text)) return 'prop';
  return 'forex';
}

const checkedDate = new Date(`${siteStats.checkedAt}T00:00:00Z`).toLocaleDateString('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

const FAQS = [
  {
    q: 'How can I verify that a forex or CFD broker licence is genuine?',
    a: 'Locate the legal entity name and licence number in the footer of the broker’s website, then search the regulator’s official register (FCA, ASIC, MAS, NFA, FINMA, BaFin, or CySEC) and verify the approved domain matches the exact URL you are visiting.',
  },
  {
    q: 'Does claiming FX rebate cashback affect my spreads or execution speed?',
    a: 'No. Regulated brokers pay an Introducing Broker (IB) referral commission out of their standard fee structure. Linking your MT4, MT5, or cTrader account returns up to 80% of that commission to you in cash with zero spread markup.',
  },
  {
    q: 'How frequently are broker spreads, promotions, and regulator checks updated?',
    a: `Articles show their publication or update date, while our underlying broker and prop firm registry was last verified on ${checkedDate}. Always confirm live margin requirements inside your trading platform before news releases.`,
  },
];

const CATEGORY_SLUG: Record<string, string> = {
  'Broker Reviews': 'reviews',
  Comparison: 'comparisons',
  Rankings: 'guides',
};

function headingId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 64);
}

function extractHeadings(markdown: string): { id: string; text: string }[] {
  const out: { id: string; text: string }[] = [];
  for (const line of markdown.split(/\r?\n/)) {
    const m = line.match(/^##\s+(.+)$/);
    if (m) {
      const clean = m[1].replace(/[*_`[\]()]/g, '').trim();
      if (clean) out.push({ id: headingId(clean), text: clean });
    }
  }
  return out.slice(0, 12);
}

function childrenToText(children: React.ReactNode): string {
  if (typeof children === 'string' || typeof children === 'number') return String(children);
  if (Array.isArray(children)) return children.map(childrenToText).join('');
  if (React.isValidElement(children)) return childrenToText((children.props as { children?: React.ReactNode }).children);
  return '';
}

interface ArticlePageProps {
  params: { slug: string };
}

export async function generateStaticParams() {
  return getArticleSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: ArticlePageProps) {
  try {
    const article = await getArticleBySlug(params.slug);
    return {
      ...buildMetadata({
        path: `/blog/${params.slug}/`,
        title: article.title,
        description: article.excerpt,
        type: 'article',
        published: article.date,
        modified: article.date,
      }),
      ...(article.draft ? { robots: { index: false, follow: false } } : {}),
    };
  } catch {
    return { title: 'Article Not Found' };
  }
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  let article;
  try {
    article = await getArticleBySlug(params.slug);
  } catch {
    notFound();
  }

  const related = getRelatedArticles(params.slug, article.category);
  const headings = extractHeadings(article.content);
  const topic = detectArticleTopic(article.slug, article.title, article.category);
  const formattedPubDate = new Date(`${article.date}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

  return (
    <div className="atlas-root font-atlas">
      <ArticleReadingProgress />
      <BlogSchema
        title={article.title}
        excerpt={article.excerpt}
        date={article.date}
        slug={article.slug}
        category={article.category}
      />

      <div className="mx-auto max-w-[1220px] px-4 pb-24 pt-6 md:px-8">
        {article.draft && (
          <p role="note" className="mb-6 rounded-xl border border-amber-400/50 bg-amber-500/15 px-4 py-3 text-[14px] text-amber-100">
            <strong>Draft, not published.</strong> Hidden from the production sitemap and blog index until approved.
          </p>
        )}

        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-[13.5px] text-slate-300">
          <Link href="/" className="hover:text-white">Home</Link>
          <span aria-hidden="true" className="text-slate-500">/</span>
          <Link href="/blog/" className="hover:text-white">Market Insights</Link>
          {CATEGORY_SLUG[article.category] && (
            <>
              <span aria-hidden="true" className="text-slate-500">/</span>
              <Link href={`/blog/category/${CATEGORY_SLUG[article.category]}/`} className="hover:text-white">
                {article.category}
              </Link>
            </>
          )}
          <span aria-hidden="true" className="text-slate-500">/</span>
          <span className="truncate max-w-[300px] text-white font-medium">{article.title}</span>
        </nav>

        {/* Article Hero Header */}
        <header className="rounded-3xl border border-white/12 bg-gradient-to-br from-[#07162B] via-[#040C18] to-[#071920] p-6 md:p-10 shadow-[0_20px_60px_rgba(0,0,0,0.5)]">
          <div className="flex flex-wrap items-center gap-3 text-[13.5px]">
            <span className="rounded-full border border-sky-400/40 bg-sky-500/15 px-3 py-1 font-bold text-sky-200">
              {article.category}
            </span>
            <span className="tnum inline-flex items-center gap-1.5 text-slate-300">
              <Calendar className="h-4 w-4 text-sky-300" />
              {formattedPubDate}
            </span>
            {article.readTime && (
              <span className="tnum inline-flex items-center gap-1.5 text-slate-300">
                <Clock className="h-4 w-4 text-emerald-300" />
                {article.readTime}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-3 py-1 font-semibold text-emerald-300">
              <ShieldCheck className="h-4 w-4" />
              Registry Verified ({checkedDate})
            </span>
          </div>

          <h1 className="mt-4 font-display text-[30px] font-bold leading-[1.15] text-white sm:text-[42px]">
            {article.title}
          </h1>
          <p className="mt-4 max-w-3xl text-[16.5px] leading-relaxed text-slate-200">
            {article.excerpt}
          </p>
        </header>

        {/* 2-Column Editorial Layout: Main Prose + Sticky Sidebar */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
          <article className="min-w-0">
            <div className="atl-panel p-6 md:p-9">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  h1: ({ children }) => (
                    <h2 className="mt-8 mb-4 font-display text-[26px] font-bold text-white">{children}</h2>
                  ),
                  h2: ({ children }) => {
                    const id = headingId(childrenToText(children));
                    return (
                      <h2
                        id={id}
                        className="scroll-mt-24 mt-10 mb-4 border-b border-white/12 pb-2.5 font-display text-[24px] font-bold text-white"
                      >
                        {children}
                      </h2>
                    );
                  },
                  h3: ({ children }) => (
                    <h3 className="mt-7 mb-3 font-display text-[19.5px] font-bold text-sky-200">{children}</h3>
                  ),
                  h4: ({ children }) => (
                    <h4 className="mt-5 mb-2 text-[16px] font-bold text-emerald-200">{children}</h4>
                  ),
                  p: ({ children }) => (
                    <p className="mb-4 text-[15.5px] leading-[1.8] text-slate-200">{children}</p>
                  ),
                  ul: ({ children }) => (
                    <ul className="my-4 list-disc space-y-2.5 pl-6 text-[15.5px] leading-[1.75] text-slate-200">
                      {children}
                    </ul>
                  ),
                  ol: ({ children }) => (
                    <ol className="my-4 list-decimal space-y-2.5 pl-6 text-[15.5px] leading-[1.75] text-slate-200">
                      {children}
                    </ol>
                  ),
                  li: ({ children }) => <li className="pl-1">{children}</li>,
                  strong: ({ children }) => <strong className="font-bold text-white">{children}</strong>,
                  blockquote: ({ children }) => (
                    <blockquote className="my-6 rounded-r-2xl border-l-4 border-sky-400 bg-[#07162B] px-5 py-4 text-[15px] leading-relaxed text-slate-100">
                      {children}
                    </blockquote>
                  ),
                  code: ({ children }) => (
                    <code className="rounded-md border border-white/10 bg-[#050C18] px-1.5 py-0.5 font-mono text-[13.5px] text-sky-300">
                      {children}
                    </code>
                  ),
                  table: ({ children }) => (
                    <div className="my-6 overflow-x-auto rounded-2xl border border-white/15 bg-[#050C18]">
                      <table className="w-full border-collapse text-left text-[14px]">{children}</table>
                    </div>
                  ),
                  thead: ({ children }) => (
                    <thead className="border-b border-white/15 bg-[#09182E] text-[13.5px] text-sky-200">
                      {children}
                    </thead>
                  ),
                  th: ({ children }) => (
                    <th className="px-4 py-3 font-bold text-white">{children}</th>
                  ),
                  td: ({ children }) => (
                    <td className="border-t border-white/10 px-4 py-3 text-slate-200">{children}</td>
                  ),
                  a: ({ href, children }) => {
                    const url = href || '#';
                    if (url.startsWith('/')) {
                      return (
                        <Link href={url} className="font-semibold text-sky-300 underline underline-offset-2 hover:text-emerald-300">
                          {children}
                        </Link>
                      );
                    }
                    return (
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-sky-300 underline underline-offset-2 hover:text-emerald-300"
                      >
                        <span>{children}</span>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      </a>
                    );
                  },
                }}
              >
                {article.content}
              </ReactMarkdown>
            </div>

            {/* Context-Aware Broker Spread, Licence & Cashback Conversion Widget */}
            <BlogInteractiveWidgets topic={topic} />

            {/* FAQ Section + FAQPage JSON-LD */}
            <section id="faq" className="mt-12 atl-panel p-6 md:p-8">
              <h2 className="font-display text-[24px] font-bold text-white">
                Frequently Asked Questions
              </h2>
              <div className="mt-5 space-y-3">
                {FAQS.map((faq, i) => (
                  <details
                    key={i}
                    className="group overflow-hidden rounded-2xl border border-white/12 bg-[#050C18] transition-colors open:border-sky-400/40"
                  >
                    <summary className="flex cursor-pointer items-center justify-between gap-4 p-4 text-[15px] font-semibold text-white hover:bg-white/[0.04]">
                      <span>{faq.q}</span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-90" />
                    </summary>
                    <div className="border-t border-white/10 px-4 pb-4 pt-3 text-[14.5px] leading-relaxed text-slate-200">
                      {faq.a}
                    </div>
                  </details>
                ))}
              </div>
              <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                  __html: JSON.stringify({
                    '@context': 'https://schema.org',
                    '@type': 'FAQPage',
                    mainEntity: FAQS.map((faq) => ({
                      '@type': 'Question',
                      name: faq.q,
                      acceptedAnswer: { '@type': 'Answer', text: faq.a },
                    })),
                  }),
                }}
              />
            </section>

            {/* Related Research */}
            {related.length > 0 && (
              <section className="mt-12">
                <div className="mb-5 flex items-center justify-between">
                  <h2 className="font-display text-[24px] font-bold text-white">Related Research &amp; Audits</h2>
                  <Link href="/blog/" className="atl-link text-[14px]">All insights →</Link>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  {related.map((rel) => (
                    <Link
                      key={rel.slug}
                      href={`/blog/${rel.slug}/`}
                      className="group atl-panel flex flex-col justify-between p-5 transition-colors hover:border-sky-400/45"
                    >
                      <div>
                        <span className="inline-block rounded-md border border-white/15 bg-white/[0.05] px-2.5 py-0.5 text-[13px] font-semibold text-sky-200">
                          {rel.category}
                        </span>
                        <h3 className="mt-2.5 font-display text-[17px] font-bold leading-snug text-white group-hover:text-sky-300 line-clamp-3">
                          {rel.title}
                        </h3>
                        <p className="mt-2 line-clamp-2 text-[13.5px] leading-relaxed text-slate-300">
                          {rel.excerpt}
                        </p>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1 text-[13.5px] font-semibold text-emerald-300">
                        Read report <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </article>

          {/* Sticky Right Rail: Table of Contents + Rebate CTA + Safety Tools */}
          <aside className="space-y-6 lg:sticky lg:top-20 lg:self-start">
            {headings.length > 0 && (
              <nav aria-label="Table of contents" className="atl-panel p-5">
                <p className="text-[13px] font-bold uppercase tracking-wider text-sky-300">On This Page</p>
                <ul className="mt-3 space-y-2 text-[13.5px]">
                  {headings.map((h) => (
                    <li key={h.id}>
                      <a
                        href={`#${h.id}`}
                        className="block rounded-lg px-2.5 py-1.5 text-slate-300 transition-colors hover:bg-white/[0.06] hover:text-white"
                      >
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}

            <div className="rounded-2xl border border-emerald-400/35 bg-gradient-to-b from-[#071A2C] to-[#05121E] p-5">
              <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-emerald-300">
                <Sparkles className="h-4 w-4" />
                FX Rebate Wallet
              </span>
              <h3 className="mt-2 font-display text-[20px] font-bold text-white">
                Stop Leaving Per-Lot Commissions on the Table
              </h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-slate-200">
                Link your MT4, MT5, or cTrader ID at Pepperstone, IC Markets, IG, or XM and earn automatic monthly cash back with zero spread markup.
              </p>
              <Link
                href="/rebates/"
                className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-400 to-sky-400 px-4 py-3 text-[14px] font-bold text-[#030A14]"
              >
                Calculate &amp; Claim Cashback →
              </Link>
            </div>

            <div className="atl-panel p-5 space-y-3">
              <h3 className="font-display text-[18px] font-bold text-white">Trader Safety Toolkit</h3>
              <ul className="space-y-2 text-[13.5px]">
                <li>
                  <Link href="/check/" className="flex items-center justify-between rounded-lg bg-[#050C18] px-3 py-2.5 text-slate-200 hover:text-sky-300">
                    <span>Check a Broker Website URL</span>
                    <ArrowRight className="h-4 w-4 text-sky-300" />
                  </Link>
                </li>
                <li>
                  <Link href="/compare/" className="flex items-center justify-between rounded-lg bg-[#050C18] px-3 py-2.5 text-slate-200 hover:text-sky-300">
                    <span>Compare Spreads &amp; Licences</span>
                    <ArrowRight className="h-4 w-4 text-sky-300" />
                  </Link>
                </li>
                <li>
                  <Link href="/promotions/" className="flex items-center justify-between rounded-lg bg-[#050C18] px-3 py-2.5 text-slate-200 hover:text-sky-300">
                    <span>Verified Nov 2026 Offers</span>
                    <ArrowRight className="h-4 w-4 text-sky-300" />
                  </Link>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
