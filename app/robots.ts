import { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/site.mjs';

// Retired paths (/broker/, /prop-firm/, /preview-hero/) are not disallowed: crawlers must fetch them to see the 301.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: ['/api/'] },
    ],
    sitemap: absoluteUrl('/sitemap.xml'),
  }
}
