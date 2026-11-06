import { FamilyHub, hubMeta } from '@/components/seo/landing-family';

export const metadata = hubMeta('payment');
export default function Hub() {
  return <FamilyHub kind="payment" />;
}
