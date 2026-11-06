import { notFound } from 'next/navigation';
import { getArticleBySlug, getArticleSlugs } from '@/lib/articles';
import { getRelatedArticles, articlesMeta } from '@/lib/articles-meta';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Calendar, ArrowLeft, BookOpen, ArrowRight, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import SidebarTopBrokers from '@/components/widgets/sidebar-top-brokers';
import BlogSchema from '@/components/seo/blog-schema';
import Breadcrumbs from '@/components/breadcrumbs';
import { buildMetadata } from '@/lib/seo';
import siteStats from '@/lib/site-stats.json';

// UTC so a build in any timezone prints the same day.
const checkedDate = new Date(`${siteStats.checkedAt}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

const FAQS = [
  {
    q: 'How can I check that a broker is regulated?',
    a: 'Find the licence number on the broker’s website, then search for it on the regulator’s own register and check that the company name and website match. Our how-to-choose guide walks through the steps.',
  },
  {
    q: 'How up to date are these reviews?',
    a: `Articles carry the date they were published, and prices and spreads change. Our broker data was last verified on ${checkedDate}, and each broker review page shows the licences and entities we have confirmed. Check the review page for the latest figures.`,
  },
  {
    q: 'Do you earn commissions from broker referrals?',
    a: 'Yes, we may earn affiliate commissions when you open an account through our links. However, our editorial team maintains full independence. Affiliate relationships never influence our ratings or recommendations.',
  },
];

// Article category (lib/articles.ts) to the slug of its page under /blog/category/ (app/blog/category/[category]).
const CATEGORY_SLUG: Record<string, string> = {
  'Broker Reviews': 'reviews',
  Comparison: 'comparisons',
  Rankings: 'guides',
};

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
      // Drafts only exist on the dev server; keep them out of any index if one is ever shown.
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
  const faqs = FAQS;

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <BlogSchema
        title={article.title}
        excerpt={article.excerpt}
        date={article.date}
        slug={article.slug}
        category={article.category}
      />
      <article className="container mx-auto px-4 py-12 max-w-4xl">
        {article.draft && (
          <p role="note" className="mb-6 rounded-lg border border-amber-500/50 bg-amber-500/10 px-4 py-3 text-sm">
            <strong>Draft, not published.</strong> This article is hidden from the production site, the sitemap and the blog index until someone approves it and sets <code>draft: false</code> in its file.
          </p>
        )}

        {/* Breadcrumbs for SEO + navigation */}
        <Breadcrumbs items={[
          { label: 'Blog', href: '/blog' },
          { label: article.category, href: CATEGORY_SLUG[article.category] ? `/blog/category/${CATEGORY_SLUG[article.category]}/` : undefined },
          { label: article.title },
        ]} />

        {/* Article Header */}
        <header className="mb-10">
          <div className="flex items-center gap-3 mb-4">
            <Badge variant="secondary">{article.category}</Badge>
            <span className="text-sm text-muted-foreground flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              {new Date(article.date).toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold leading-tight mb-4">
            {article.title}
          </h1>
          <p className="text-lg text-muted-foreground">{article.excerpt}</p>
        </header>

        {/* Divider */}
        <div className="border-t border-border mb-10" />

        {/* Article Content */}
        <div className="prose prose-lg dark:prose-invert max-w-none
          prose-headings:font-bold prose-headings:tracking-tight
          prose-h1:text-3xl prose-h2:text-2xl prose-h3:text-xl
          prose-h2:mt-10 prose-h3:mt-8
          prose-p:leading-relaxed prose-p:text-foreground/90
          prose-a:text-primary prose-a:no-underline hover:prose-a:underline
          prose-strong:text-foreground
          prose-table:text-sm
          prose-img:rounded-lg
          prose-code:text-sm prose-code:bg-muted prose-code:px-1 prose-code:rounded
          prose-blockquote:border-l-primary prose-blockquote:bg-muted/30 prose-blockquote:py-1 prose-blockquote:px-4
        ">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              // The article header above already holds the page's only <h1>, so a "# " heading
              // in the markdown body is rendered as an <h2> with the same look.
              h1: ({ children }) => (
                <h2 className="text-3xl font-bold mt-8 mb-4 text-foreground">{children}</h2>
              ),
              h2: ({ children }) => (
                <h2 className="text-2xl font-bold mt-10 mb-4 text-foreground border-b border-border pb-2">
                  {children}
                </h2>
              ),
              h3: ({ children }) => (
                <h3 className="text-xl font-semibold mt-8 mb-3 text-foreground">{children}</h3>
              ),
              table: ({ children }) => (
                <div className="overflow-x-auto my-6">
                  <table className="w-full border-collapse border border-border rounded-lg">
                    {children}
                  </table>
                </div>
              ),
              thead: ({ children }) => (
                <thead className="bg-muted/50">{children}</thead>
              ),
              th: ({ children }) => (
                <th className="border border-border px-4 py-3 text-left font-semibold text-sm">
                  {children}
                </th>
              ),
              td: ({ children }) => (
                <td className="border border-border px-4 py-3 text-sm">{children}</td>
              ),
              ul: ({ children }) => (
                <ul className="list-disc pl-6 space-y-2 my-4">{children}</ul>
              ),
              ol: ({ children }) => (
                <ol className="list-decimal pl-6 space-y-2 my-4">{children}</ol>
              ),
              blockquote: ({ children }) => (
                <blockquote className="border-l-4 border-primary pl-4 my-6 italic text-muted-foreground">
                  {children}
                </blockquote>
              ),
              strong: ({ children }) => (
                <strong className="font-bold text-foreground">{children}</strong>
              ),
              a: ({ href, children }) => (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  {children}
                </a>
              ),
            }}
          >
            {article.content}
          </ReactMarkdown>
        </div>

        {/* FAQ Section — for SEO rich snippets */}
        <section className="mt-16" id="faq">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            <span>❓</span> Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <details key={i} className="group bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                <summary className="flex items-center justify-between cursor-pointer p-5 font-medium text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
                  {faq.q}
                  <ChevronRight className="h-4 w-4 text-gray-400 group-open:rotate-90 transition-transform" />
                </summary>
                <div className="px-5 pb-5 text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
          {/* FAQ JSON-LD */}
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                '@context': 'https://schema.org',
                '@type': 'FAQPage',
                mainEntity: faqs.map((faq) => ({
                  '@type': 'Question',
                  name: faq.q,
                  acceptedAnswer: { '@type': 'Answer', text: faq.a },
                })),
              }),
            }}
          />
        </section>

        {/* Related Articles */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold mb-6">Related Articles</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {related.map((relatedArticle) => (
              <Link key={relatedArticle.slug} href={`/blog/${relatedArticle.slug}`}>
                <Card className="h-full hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-border/50 hover:border-primary/30">
                  <CardHeader>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline" className="text-xs">
                        {relatedArticle.category}
                      </Badge>
                    </div>
                    <CardTitle className="text-base leading-tight line-clamp-3">
                      {relatedArticle.title}
                    </CardTitle>
                    <CardDescription className="line-clamp-2 mt-2 text-sm">
                      {relatedArticle.excerpt}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center text-sm font-medium text-primary">
                      Read Review <ArrowRight className="h-4 w-4 ml-1" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>

        {/* Sidebar: Top Brokers */}
        <div className="mt-12">
          <SidebarTopBrokers />
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 p-8 bg-muted/50 rounded-xl text-center border border-border/50">
          <BookOpen className="h-8 w-8 mx-auto mb-4 text-primary" />
          <h3 className="text-xl font-bold mb-2">Want more broker insights?</h3>
          <p className="text-muted-foreground mb-4">
            Explore all our honest reviews and comparisons.
          </p>
          <Link
            href="/blog"
            className="inline-flex items-center justify-center rounded-lg bg-primary text-primary-foreground px-6 py-3 font-medium hover:opacity-90 transition-opacity"
          >
            Browse All Articles
          </Link>
        </div>
      </article>
    </div>
  );
}
