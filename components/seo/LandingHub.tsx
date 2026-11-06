// Plain-markup hub for the landing-page families (by regulator, by platform). Server component.
import Link from 'next/link';
import { JsonLd } from '@/components/seo/json-ld';
import { breadcrumbLd, itemListLd } from '@/lib/seo';

export default function LandingHub({ path, crumbName, h1, intro, items, other }: {
  path: string; crumbName: string; h1: string; intro: string;
  items: Array<{ href: string; name: string; detail: string; count: number }>;
  other: { heading: string; href: string; label: string };
}) {
  const muted = { color: 'var(--ph-text-2)' } as const;
  return (
    <>
      <JsonLd data={[
        breadcrumbLd([{ name: 'Brokers', path: '/brokers/' }, { name: crumbName, path }]),
        itemListLd(h1, path, items.map((i) => ({ name: i.name, path: i.href }))),
      ]} />
      <div className="relative isolate min-h-screen overflow-hidden">
        <div className="ph-mesh-bg" />
        <div className="relative z-10 mx-auto max-w-[1150px] px-5 pb-24 pt-6 md:px-8">
          <nav aria-label="Breadcrumb" className="mb-8 text-[13px]" style={muted}>
            <ol className="flex flex-wrap items-center gap-1.5">
              <li><Link href="/" className="hover:underline">Home</Link></li>
              <li className="flex items-center gap-1.5"><span aria-hidden>/</span><Link href="/brokers/" className="hover:underline">Brokers</Link></li>
              <li className="flex items-center gap-1.5"><span aria-hidden>/</span><span aria-current="page">{crumbName}</span></li>
            </ol>
          </nav>
          <h1 className="text-[clamp(1.9rem,4.5vw,3rem)] font-bold leading-[1.1] tracking-[-0.02em]">{h1}</h1>
          <p className="mt-4 max-w-3xl text-[16px] leading-relaxed" style={muted}>{intro}</p>
          <ul className="mt-8 grid list-none gap-3 p-0 md:grid-cols-2 lg:grid-cols-3">
            {items.map((i) => (
              <li key={i.href} className="rounded-2xl p-4 ph-glass">
                <Link href={i.href} className="text-[17px] font-semibold hover:underline">{i.name}</Link>
                <p className="mt-1 text-[13.5px]" style={muted}>{i.detail}</p>
                <p className="mt-1 text-[13.5px]" style={muted}>{i.count} brokers</p>
              </li>
            ))}
          </ul>
          <p className="mt-10 text-[15px]">
            <span style={muted}>{other.heading}: </span><Link href={other.href} className="underline">{other.label}</Link>.
            {' '}All brokers: <Link href="/brokers/" className="underline">full broker list</Link>.
          </p>
        </div>
      </div>
    </>
  );
}
