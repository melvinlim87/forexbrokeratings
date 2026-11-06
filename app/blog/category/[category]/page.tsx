import { Metadata } from 'next';
import { buildMetadata } from '@/lib/seo';
import Link from 'next/link';
import { articlesMeta, getArticlesByCategory, getCategories } from '@/lib/articles-meta';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, ArrowRight, FileText, ChevronRight } from 'lucide-react';
import RankedBrokerTable from '@/components/ranked/ranked-broker-table';
import { checkedDate, eligibleBrokers } from '@/lib/eligible-brokers';

// Map URL slugs to display names and actual category values
const CATEGORY_MAP: Record<string, { display: string; filter: string }> = {
  'reviews': { display: 'Broker Reviews', filter: 'Broker Reviews' },
  'comparisons': { display: 'Comparisons', filter: 'Comparison' },
  'guides': { display: 'Guides & Rankings', filter: 'Rankings' },
};

const CATEGORY_SLUGS = Object.keys(CATEGORY_MAP);

// One-line summaries shown under the heading and in the meta description.
const SUMMARY: Record<string, string> = {
  reviews: 'Reviews of individual forex brokers, covering licences, trading costs, platforms and account types.',
  comparisons: 'Head-to-head comparisons of two brokers at a time, on costs, regulation and platforms.',
  guides: 'Rankings and best-of guides to help you build a shortlist of forex brokers.',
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
    title: `${cat.display}: ${n} Forex Broker Articles for 2026`,
    description: `${SUMMARY[category]} ${n} articles. Broker data last verified ${checkedDate}.`,
  });
}

export default async function BlogCategoryPage({ params }: Props) {
  const { category } = await params;
  const cat = CATEGORY_MAP[category];

  if (!cat) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">Category Not Found</h1>
          <p className="text-muted-foreground mb-6">The category "{category}" doesn't exist.</p>
          <Link href="/blog" className="text-primary hover:underline">← Back to Blog</Link>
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
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="container mx-auto px-4 py-16">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
          <Link href="/blog" className="hover:text-primary transition-colors">Blog</Link>
          <ChevronRight className="h-3 w-3" />
          <span className="text-foreground font-medium">{cat.display}</span>
        </nav>

        {/* Hero */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-gray-900 to-gray-600 dark:from-gray-100 dark:to-gray-400 bg-clip-text text-transparent">
            {cat.display}
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">{SUMMARY[category]}</p>
          <p className="text-sm text-muted-foreground max-w-2xl mx-auto mt-4">
            {articles.length} article{articles.length !== 1 ? 's' : ''}{range ? `, ${range}` : ''}, newest first.
            {category === 'reviews' &&
              ' Prices, spreads and licences change, so use each article for background and open the linked broker page for current figures.'}
            {category === 'comparisons' &&
              ' Each one sets two brokers against each other. For more than two, use the comparison tool.'}
            {category === 'guides' &&
              ' For lists that update with our data, see the best brokers by category and the top 20 rankings.'}
            {' '}Broker data was last verified on {checkedDate}.
          </p>
        </div>

        {/* Category Nav */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          <Link href="/blog">
            <Badge variant="secondary" className="text-sm px-4 py-2 cursor-pointer hover:opacity-80">
              All Articles
            </Badge>
          </Link>
          {CATEGORY_SLUGS.map(slug => (
            <Link key={slug} href={`/blog/category/${slug}`}>
              <Badge
                variant={slug === category ? 'default' : 'secondary'}
                className="text-sm px-4 py-2 cursor-pointer hover:opacity-80"
              >
                {CATEGORY_MAP[slug].display}
              </Badge>
            </Link>
          ))}
        </div>

        {/* Articles Grid */}
        {articles.length === 0 ? (
          <div className="text-center py-16">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">No articles yet</h2>
            <p className="text-muted-foreground">Check back soon for new {cat.display.toLowerCase()}.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {articles.map((article) => (
              <Link key={article.slug} href={`/blog/${article.slug}`}>
                <Card className="h-full hover:shadow-lg transition-all duration-300 hover:-translate-y-1 border-border/50 hover:border-primary/30">
                  <CardHeader>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline" className="text-xs">
                        {article.category}
                      </Badge>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(article.date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <CardTitle className="text-lg leading-tight line-clamp-3 group-hover:text-primary">
                      {article.title}
                    </CardTitle>
                    <CardDescription className="line-clamp-3 mt-2">
                      {article.excerpt}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center text-sm font-medium text-primary">
                      Read Article <ArrowRight className="h-4 w-4 ml-1" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}

        {/* Article Count */}
        <div className="text-center mt-12 text-muted-foreground">
          <FileText className="h-5 w-5 inline mr-2" />
          {articles.length} article{articles.length !== 1 ? 's' : ''} in {cat.display}
        </div>

        {/* Related reading: links into the data-driven pages */}
        <section className="mt-16 max-w-5xl mx-auto" aria-labelledby="blog-related">
          <h2 id="blog-related" className="text-2xl font-bold mb-4">Highest-rated brokers with a confirmed licence</h2>
          <p className="text-sm text-muted-foreground mb-4">
            {category === 'reviews' && 'These five rank highest among'}
            {category === 'comparisons' && 'Before you read a head-to-head, shortlist from the brokers that pass our checks. These five rank highest among'}
            {category === 'guides' && 'Our best-of guides are snapshots, so here is the current top five among'}
            {' '}the {eligibleBrokers.length} brokers that are operating, hold a licence we have confirmed at a top-tier regulator and carry no
            avoid or high-risk verdict. Open a review for the licences, costs and account types. The full list is in the{' '}
            <Link href="/rankings/" className="text-primary hover:underline">top 20 rankings</Link>.
          </p>
          <Card>
            <CardContent className="p-4 md:p-6">
              <RankedBrokerTable brokers={topFive} caption="Five highest-rated brokers with a confirmed top-tier licence" />
            </CardContent>
          </Card>

          {category === 'reviews' && (
            <p className="text-sm text-muted-foreground mt-4">
              Not sure what a review should cover? Read{' '}
              <Link href="/guides/how-to-choose/" className="text-primary hover:underline">how to choose a forex broker</Link> and the{' '}
              <Link href="/methodology/" className="text-primary hover:underline">methodology</Link> behind our ratings.
            </p>
          )}

          {category === 'comparisons' && (
            <ul className="space-y-2 text-sm text-muted-foreground mt-4">
              <li>
                <Link href="/compare/" className="text-primary hover:underline">Broker comparison tool</Link>: pick up to three
                brokers or prop firms and see confirmed licences, costs, platforms and cashback side by side.
              </li>
              <li>
                <Link href="/guides/how-to-choose/" className="text-primary hover:underline">How to choose a forex broker</Link>: the
                checks to run before you deposit, whichever broker wins the comparison.
              </li>
            </ul>
          )}

          {category === 'guides' && (
            <ul className="space-y-2 text-sm text-muted-foreground mt-4">
              <li>
                <Link href="/best/" className="text-primary hover:underline">Best brokers by category</Link>: the top five for ECN
                execution, lowest cost and beginners.
              </li>
              <li>
                <Link href="/guides/how-to-choose/" className="text-primary hover:underline">How to choose a forex broker</Link>: a
                checklist for licences, costs, withdrawals, bonuses and clone sites.
              </li>
              <li>
                <Link href="/methodology/" className="text-primary hover:underline">Methodology</Link>: how ratings and rankings are built.
              </li>
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
