import { absoluteUrl } from '@/lib/site.mjs';
interface BlogSchemaProps {
  title: string;
  excerpt: string;
  date: string;
  slug: string;
  category: string;
  image?: string;
}

export default function BlogSchema({ title, excerpt, date, slug, category, image }: BlogSchemaProps) {
  const baseUrl = absoluteUrl('/');
  const url = absoluteUrl(`/blog/${slug}/`);

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description: excerpt,
    url,
    datePublished: date,
    dateModified: date,
    author: {
      '@type': 'Organization',
      name: 'Forex Broker Ratings',
      url: baseUrl,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Forex Broker Ratings',
      url: baseUrl,
      logo: {
        '@type': 'ImageObject',
        url: absoluteUrl('/logo.png'),
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    ...(image && {
      image: {
        '@type': 'ImageObject',
        url: image.startsWith('http') ? image : `${baseUrl}${image}`,
      },
    }),
    articleSection: category,
    inLanguage: 'en',
  };

  // Kept for reference; not rendered (see below).
  const _breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: baseUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Blog',
        item: absoluteUrl('/blog/'),
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: title,
        item: url,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      {/* The visible Breadcrumbs component on the page emits the BreadcrumbList (one list per page). */}
    </>
  );
}
