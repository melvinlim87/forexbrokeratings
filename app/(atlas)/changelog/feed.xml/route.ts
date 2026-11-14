// RSS feed of "What we checked" (/changelog/feed.xml). Static: written at build time from the same
// changelog.json as the page (data-validation/scripts/features/build-features.js). Owned by the features session.

import raw from '@/components/atlas/features/data/changelog.json';
import { SITE_URL, SITE_NAME } from '@/lib/site.mjs';

export const dynamic = 'force-static';

type Entry = { date: string; kind: string; title: string; note?: string; items?: { t: string }[] };
const data = raw as unknown as { builtAt: string; entries: Entry[] };

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rfc = (d: string) => new Date(`${d}T12:00:00Z`).toUTCString();

export function GET() {
  const link = `${SITE_URL}/changelog/`;
  const items = data.entries.slice(0, 60).map((e, i) => {
    const extra = e.items && e.items.length ? ` ${e.items.slice(0, 10).map((x) => x.t).join('; ')}${e.items.length > 10 ? `; and ${e.items.length - 10} more` : ''}.` : '';
    return `<item><title>${esc(e.title)}</title><link>${link}</link><guid isPermaLink="false">${esc(`${e.date}-${e.kind}-${i}-${e.title.slice(0, 40)}`)}</guid><pubDate>${rfc(e.date)}</pubDate><description>${esc(`${e.note ?? ''}${extra}`.trim())}</description></item>`;
  }).join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${esc(`${SITE_NAME}: what we checked`)}</title><link>${link}</link><description>Dated log of licence checks, regulator warnings, new brokers and data refreshes.</description><language>en</language><lastBuildDate>${rfc(data.builtAt)}</lastBuildDate>${items}</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
