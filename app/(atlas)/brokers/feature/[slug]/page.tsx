import type { Metadata } from 'next';
import { FamilyPage, metaFor, paramsFor } from '@/components/seo/landing-family';

export const generateStaticParams = () => paramsFor('feature');
export const generateMetadata = ({ params }: { params: { slug: string } }): Metadata => metaFor('feature', params.slug);
export default function Page({ params }: { params: { slug: string } }) {
  return <FamilyPage kind="feature" slug={params.slug} />;
}
