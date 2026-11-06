/**
 * Home page strip: the three newest high-impact items from the official news feed (/news/).
 * Server component; the feed is read at build time from public/news-feed.json.
 */

import Link from 'next/link';
import { latestHighImpact, newsTime, publisherHost } from '@/lib/news';

export default function LatestNewsStrip() {
  const items = latestHighImpact(3);
  if (!items.length) return null;
  return (
    <section aria-labelledby="news-title">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <h2 id="news-title" className="font-display text-[30px] font-semibold leading-tight text-atl-ice">Latest high-impact news</h2>
        <Link href="/news/" className="atl-link text-[14px]">All market news</Link>
      </div>
      <ol className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {items.map((i) => (
          <li key={i.id} className="atl-panel flex flex-col p-4">
            <time dateTime={i.publishedAt} className="tnum text-[13px] text-atl-steel">{i.publishedAtKind === 'observed' ? 'First seen ' : ''}{newsTime(i.publishedAt)}</time>
            <a href={i.sourceUrl} target="_blank" rel="noopener noreferrer nofollow" className="mt-1.5 text-[16px] font-semibold leading-snug text-atl-ice hover:underline">{i.title}</a>
            <span className="mt-auto pt-3 text-[13px] text-atl-steel">{i.source}, via {publisherHost(i.sourceUrl)}</span>
          </li>
        ))}
      </ol>
      <p className="mt-3 text-[12.5px] text-atl-steel">Official releases, reported as published. Not investment advice.</p>
    </section>
  );
}
