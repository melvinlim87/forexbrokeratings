import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { buildMetadata } from '@/lib/seo';
import { JsonLd } from '@/components/seo/json-ld';
import { allGuides, getGuide } from '@/content/learn';
import { GuideView, faqJsonLd } from '../_components/GuideView';
import { absoluteUrl } from '@/lib/site.mjs';

export const dynamicParams = false;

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
  };
  return (
    <>
      <JsonLd data={faq ? [article, faq] : [article]} />
      <GuideView guide={g} />
    </>
  );
}
