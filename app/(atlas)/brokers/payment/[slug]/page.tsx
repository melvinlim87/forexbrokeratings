import type { Metadata } from 'next';
import { FamilyPage, metaFor, paramsFor } from '@/components/seo/landing-family';

export const generateStaticParams = () => paramsFor('payment');
export const generateMetadata = ({ params }: { params: { slug: string } }): Metadata => metaFor('payment', params.slug);
export default function Page({ params }: { params: { slug: string } }) {
  return <FamilyPage kind="payment" slug={params.slug} />;
}
