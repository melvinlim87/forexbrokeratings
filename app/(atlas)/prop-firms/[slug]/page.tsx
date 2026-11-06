// Prop firm in-depth review page — /prop-firms/[slug]/
//
// SEO: generates rich metadata (title, description, OG, keywords) from the
// per-firm rich JSON + JSON-LD structured data (Review, AggregateRating,
// FinancialService, FAQPage) for Google rich snippets.

import * as fs from 'fs';
import * as path from 'path';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import RelatedLinks from '@/components/seo/RelatedLinks';
import { comparePath } from '@/lib/routes';
import { buildMetadata, fitDescription, ORG_ID } from '@/lib/seo';
import PropFirmReview from '@/app/preview-hero/_components/PropFirmReview';
import generatedPropFirmsJson from '@/app/preview-hero/_data/generated/prop-firms.json';

import { SITE_NAME, absoluteUrl } from '@/lib/site.mjs';
import { reviewPages } from '@/lib/review-pages.mjs';

const YEAR       = new Date().getFullYear();

type HeroFirm = {
  slug: string;
  name: string;
  logo: string | null;
  logoColor: string;
  rating: number;
  evaluationModel: string;
  accountSizes: number[];
  pricing: Record<string, { standard: number; discounted: number; additionalRebate: number }>;
  profitSplit: string;
  lastVerified: string;
  popularityRank: number;
  headquarters: string | null;
  founded: string | null;
  affiliateUrl: string | null;
};

const ALL_FIRMS = (generatedPropFirmsJson as unknown as { propFirms: HeroFirm[] }).propFirms;

/* ------------------------------------------------------------------ */
/* Data loaders                                                         */
/* ------------------------------------------------------------------ */

function loadRichFirm(slug: string): Record<string, unknown> | null {
  try {
    const file = path.join(
      process.cwd(), 'app', 'preview-hero', '_data', 'generated', 'prop-firms-rich', `${slug}.json`
    );
    if (!fs.existsSync(file)) return null;
    return JSON.parse(fs.readFileSync(file, 'utf-8'));
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* SEO helpers                                                          */
/* ------------------------------------------------------------------ */

function buildDescription(firm: HeroFirm, rich: Record<string, unknown> | null): string {
  return fitDescription(buildDescriptionRaw(firm, rich));
}

function buildDescriptionRaw(firm: HeroFirm, rich: Record<string, unknown> | null): string {
  const desc = typeof rich?.description === 'string' ? rich.description
             : typeof rich?.summary === 'string'     ? rich.summary
             : '';
  if (desc.length > 80) {
    return desc.slice(0, 155).trimEnd() + (desc.length > 155 ? '…' : '');
  }
  if ((firm as { pricingVerified?: boolean }).pricingVerified !== true) {
    return `${firm.name} prop firm review ${YEAR}: ${firm.evaluationModel ?? 'evaluation'} model. Prices not checked yet. Challenge rules, payouts and trader reviews.`.slice(0, 160);
  }
  const split   = firm.profitSplit ?? 'up to 90%';
  const model   = firm.evaluationModel ?? 'evaluation';
  const sizes   = firm.accountSizes?.length > 0
    ? `$${Math.min(...firm.accountSizes).toLocaleString()}–$${Math.max(...firm.accountSizes).toLocaleString()}`
    : '';
  return `${firm.name} prop firm review ${YEAR}: ${model} model, ${split} profit split${sizes ? `, accounts from ${sizes}` : ''}. Full challenge rules, payouts & expert analysis.`.slice(0, 160);
}

function buildKeywords(firm: HeroFirm): string {
  const n = firm.name;
  const parts = [
    `${n} review`,
    `${n} review ${YEAR}`,
    `${n} prop firm`,
    `${n} challenge`,
    `${n} profit split`,
    `${n} payout`,
    `is ${n} legit`,
    `${n} rules`,
    `best prop trading firm ${YEAR}`,
    `funded trader review`,
    `prop firm review ${YEAR}`,
  ];
  if (firm.headquarters) parts.push(`${n} ${firm.headquarters}`);
  return parts.join(', ');
}

function buildJsonLd(firm: HeroFirm, rich: Record<string, unknown> | null): object {
  const url  = absoluteUrl(`/prop-firms/${firm.slug}/`);
  const desc = buildDescription(firm, rich);
  const faqs = (rich?.faqData as Array<{ question?: string; answer?: string }> | undefined)
            ?? (rich?.faq   as Array<{ question?: string; answer?: string }> | undefined)
            ?? [];

  const trustData = rich?.trust_and_credibility as any;
  const tpRating  = trustData?.trustpilot_score ?? (rich?.userReviewsData as any)?.trustpilot?.rating;
  const tpCount   = trustData?.trustpilot_review_count ?? (rich?.userReviewsData as any)?.trustpilot?.reviews;

  const graph: object[] = [
    /* Prop firm as a FinancialService */
    {
      '@type': 'FinancialService',
      '@id': url,
      name: firm.name,
      description: desc,
      url: firm.affiliateUrl ?? undefined,
      foundingDate: firm.founded ?? undefined,
      areaServed: 'Worldwide',
      // No aggregateRating: the only ratings held are Trustpilot's, a third party's. Ours is on the Review below.
    },

    /* Our editorial Review */
    {
      '@type': 'Review',
      '@id': `${url}#review`,
      name: `${firm.name} Review ${YEAR}`,
      description: desc,
      datePublished: firm.lastVerified,
      dateModified:  firm.lastVerified,
      author: {
        '@type': 'Organization',
        '@id': ORG_ID,
        name: SITE_NAME,
      },
      publisher: { '@id': ORG_ID },
      itemReviewed: { '@id': url },
      reviewRating: {
        '@type': 'Rating',
        ratingValue: String(firm.rating.toFixed(1)),
        bestRating: '10',
        worstRating: '1',
      },
    },

    /* BreadcrumbList */
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home',       item: absoluteUrl('/') },
        { '@type': 'ListItem', position: 2, name: 'Prop Firms', item: absoluteUrl('/prop-firms/') },
        { '@type': 'ListItem', position: 3, name: `${firm.name} Review`, item: url },
      ],
    },
  ];

  /* FAQPage schema — generates expandable FAQ rich snippets in Google */
  if (faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.question ?? '',
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.answer ?? '',
        },
      })),
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

/* ------------------------------------------------------------------ */
/* Next.js exports                                                      */
/* ------------------------------------------------------------------ */

// Duplicates, untriaged names and non-prop-firms get no page; closed firms keep one (with a warning).
// The rule lives in lib/review-pages.mjs, shared with the sitemap and redirects.
export function generateStaticParams() {
  return reviewPages().firmPages.map((slug) => ({ slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const firm = ALL_FIRMS.find((f) => f.slug === params.slug);
  if (!firm) return { title: 'Prop firm not found' };

  const rich  = loadRichFirm(params.slug);
  // Only firms whose prices were checked on their own site get "Prices" in the title.
  const priced = (firm as { pricingVerified?: boolean }).pricingVerified === true;
  const title = `${firm.name} Review ${YEAR}: ${priced ? 'Rules, Payouts and Prices' : 'Rules and Payouts'}`;
  const desc  = buildDescription(firm, rich);
  const meta = buildMetadata({
    path: `/prop-firms/${firm.slug}/`,
    title,
    description: desc,
    type: 'article',
    published: firm.lastVerified || undefined,
    modified: firm.lastVerified || undefined,
    keywords: buildKeywords(firm),
  });
  return { ...meta, authors: [{ name: SITE_NAME, url: absoluteUrl('/') }] };
}

export default function PropFirmReviewPage({ params }: { params: { slug: string } }) {
  const summary = ALL_FIRMS.find((f) => f.slug === params.slug);
  if (!summary) notFound();
  // Three other firms with a review page, closest in rating (ties by name): plain links, no claims.
  const pages = new Set(reviewPages().firmPages);
  const similar = ALL_FIRMS
    .filter((f) => f.slug !== summary.slug && pages.has(f.slug) && typeof f.rating === 'number')
    .sort((a, b) => Math.abs((a.rating as number) - (summary.rating as number)) - Math.abs((b.rating as number) - (summary.rating as number)) || a.name.localeCompare(b.name))
    .slice(0, 3);

  const rich   = loadRichFirm(params.slug);
  const jsonLd = buildJsonLd(summary, rich);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PropFirmReview summary={summary} rich={rich} />
      <RelatedLinks title={`More on ${summary.name}`} groups={[
        { heading: 'Compare', links: similar.map((f) => ({ name: `${summary.name} vs ${f.name}`, href: comparePath(summary.slug, f.slug) })) },
        { heading: 'Similar prop firms', links: similar.map((f) => ({ name: `${f.name} review`, href: `/prop-firms/${f.slug}/` })) },
        { heading: 'Explore', links: [
          { name: 'All prop firms', href: '/prop-firms/' }, { name: 'Prop-firm discount codes', href: '/promotions/' },
          { name: 'Broker Watch', href: '/watch/' }, { name: 'How we rate', href: '/methodology/' },
        ] },
      ]} />
    </>
  );
}
