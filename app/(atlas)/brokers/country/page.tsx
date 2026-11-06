import { FamilyHub, hubMeta } from '@/components/seo/landing-family';

export const metadata = hubMeta('country');
export default function Hub() {
  return <FamilyHub kind="country" />;
}
