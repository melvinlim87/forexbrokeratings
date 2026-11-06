// Plain internal-link block for review pages: related lists, compare links, regulator and platform landing pages.
// Server component, no styling beyond the Atlas glass class; the design session restyles or moves it.
import Link from 'next/link';

export type RelatedGroup = { heading: string; links: Array<{ name: string; href: string }> };

export default function RelatedLinks({ title, groups }: { title: string; groups: RelatedGroup[] }) {
  const shown = groups.filter((g) => g.links.length > 0);
  if (shown.length === 0) return null;
  return (
    <aside aria-label={title} className="relative z-10 mx-auto max-w-[1150px] px-5 pb-16 md:px-8">
      <h2 className="mb-4 text-[20px] font-semibold">{title}</h2>
      <div className="grid gap-6 md:grid-cols-2">
        {shown.map((g) => (
          <nav key={g.heading} aria-label={g.heading}>
            <h3 className="mb-2 text-[15px] font-semibold" style={{ color: 'var(--ph-text-2)' }}>{g.heading}</h3>
            <ul className="flex list-none flex-wrap gap-2 p-0 text-[14px]">
              {g.links.map((l) => (
                <li key={l.href}><Link href={l.href} className="inline-block rounded-full px-3 py-1.5 ph-glass hover:underline">{l.name}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </aside>
  );
}
