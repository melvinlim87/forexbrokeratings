import { FamilyHub, hubMeta } from '@/components/seo/landing-family';

export const metadata = hubMeta('feature');
export default function Hub() {
  return <FamilyHub kind="feature" />;
}
