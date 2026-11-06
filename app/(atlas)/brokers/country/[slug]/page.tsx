import type { Metadata } from 'next';
import { FamilyPage, metaFor, paramsFor } from '@/components/seo/landing-family';

export const generateStaticParams = () => paramsFor('country');
export const generateMetadata = ({ params }: { params: { slug: string } }): Metadata => metaFor('country', params.slug);
export default function Page({ params }: { params: { slug: string } }) {
  return <FamilyPage kind="country" slug={params.slug} />;
}
