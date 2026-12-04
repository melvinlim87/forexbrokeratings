import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { buildMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/seo/json-ld';
import { allGuides, getGuide } from '@/content/learn';
import { GuideView, faqJsonLd } from '../_components/GuideView';
import { absoluteUrl } from '@/lib/site.mjs';
import { ORG_ID, SITE_ID } from '@/lib/seo';
import RelatedLinks from '@/components/seo/RelatedLinks';
import ArticleReadingProgress from '@/components/atlas/ArticleReadingProgress';
import { landingData } from '@/lib/landing.mjs';
import { guideLinks } from '@/lib/seo-links';


export function generateStaticParams() {
  return allGuides().map((g) => ({ slug: g.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const g = getGuide(params.slug);
  if (!g) return {};
  return buildMetadata({
    path: `/learn/${g.slug}/`,
    title: g.seoTitle,
    description: g.description,
    type: 'article',
    modified: g.updated,
  });
}

export default function LearnGuidePage({ params }: { params: { slug: string } }) {
  const g = getGuide(params.slug);
  if (!g) notFound();
  const faq = faqJsonLd(g);
  const article = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: g.title,
    description: g.description,
    dateModified: g.updated,
    mainEntityOfPage: absoluteUrl(`/learn/${g.slug}/`),
    url: absoluteUrl(`/learn/${g.slug}/`),
    author: { '@id': ORG_ID },
    publisher: { '@id': ORG_ID },
    isPartOf: { '@id': SITE_ID },
  };
  return (
    <>
      <ArticleReadingProgress />
      <JsonLd data={faq ? [article, faq] : [article]} />
      <GuideView guide={g} />
      <RelatedLinks title="Put this into practice" groups={guideLinks(g.slug, g.topic, landingData())} />
    </>
  );
}

