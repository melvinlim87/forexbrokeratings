// Scam radar feed: the last 90 days of regulator warnings (every list in public/domain-index.json: ASIC, CONSOB,
// FCA, AMF, BaFin, MAS and the IOSCO I-SCAN regulators)
// plus Broker Watch events, trimmed at build time so the page never downloads the 1.7 MB domain index.
// Server-only (reads files with fs). Every blip is a real record with its date and a link to the source.

import fs from 'fs';
import path from 'path';

import type { BlipKind, RadarBlip, RadarFeed, RadarSector, RadarSummary } from './radar-shared';

export type { BlipKind, RadarBlip, RadarFeed, RadarSector, RadarSummary };

type Draft = Omit<RadarBlip, 'angle' | 'more'> & { id: string };

const WINDOW = 90;
const MONTHS: Record<string, number> = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };

/** Stable 0..1 from a string (FNV-1a), so a blip keeps its angle between builds. */
function unit(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  // Final avalanche (murmur3 fmix32): ids that differ only at the end would otherwise get near-identical
  // high bits, and so near-identical angles.
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

const days = (a: string, b: string) => Math.round((Date.parse(`${a}T00:00:00Z`) - Date.parse(`${b}T00:00:00Z`)) / 86400000);

type Warning = [reg: string, page: string, date: string, kind: string, name: string];
type Index = {
  built: string;
  warned: Record<string, { w: Warning[] }>;
  regs: Record<string, { n: string; c?: string; b?: string }>;
};
type WatchItem = { slug: string; name: string; when: string; status: string; headline: string; date?: string; url?: string; newsType?: string };

let cached: RadarFeed | null = null;

export function getRadarFeed(): RadarFeed {
  if (cached) return cached;
  const root = process.cwd();
  const index = JSON.parse(fs.readFileSync(path.join(root, 'public/domain-index.json'), 'utf8')) as Index;
  const watchRaw = JSON.parse(fs.readFileSync(path.join(root, 'app/preview-hero/_data/generated/watch-feed.json'), 'utf8'));
  const watch: WatchItem[] = Array.isArray(watchRaw) ? watchRaw : watchRaw.items ?? [];

  // "Today" is the newest record we hold, so the radar never implies freshness the data doesn't have.
  let asOf = index.built;
  for (const v of Object.values(index.warned)) for (const w of v.w) if (w[2] > asOf) asOf = w[2];

  // One blip per warning notice (a notice can name several domains).
  const nameCount = new Map<string, number>();
  for (const r of Object.values(index.regs)) nameCount.set(r.n, (nameCount.get(r.n) ?? 0) + 1);
  const nameOf = (id: string) => {
    const r = index.regs[id];
    if (!r) return id.toUpperCase();
    return (nameCount.get(r.n) ?? 0) > 1 && r.c ? `${r.n} (${r.c})` : r.n;
  };
  const byNotice = new Map<string, Draft>();
  const newestBySource: Record<string, string> = {};
  for (const [domain, v] of Object.entries(index.warned)) {
    for (const [reg, page, date, kind, name] of v.w) {
      if (!date || date.length < 10) continue;
      const src = nameOf(reg);
      if (!newestBySource[src] || date > newestBySource[src]) newestBySource[src] = date;
      const age = days(asOf, date);
      if (age < 0 || age > WINDOW) continue;
      const key = `${reg}|${page}`;
      const hit = byNotice.get(key);
      if (hit) { if (!hit.domains.includes(domain)) hit.domains.push(domain); continue; }
      byNotice.set(key, {
        id: key,
        kind: kind === 'c' ? 'clone' : 'unauthorised',
        name,
        domains: [domain],
        source: src,
        date,
        url: page,
      });
    }
  }

  // Broker Watch: month-level dates ("Oct 2026"); placed mid-month, linked to the watch page.
  const watchBlips: Draft[] = [];
  // Items from the news pass carry an exact date and the publisher's article link; those are used as they are.
  for (const it of watch) {
    const [mon, yr] = (it.when || '').split(' ');
    const exact = typeof it.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(it.date) ? it.date : null;
    if (!exact && (!MONTHS[mon] || !/^\d{4}$/.test(yr))) continue;
    const date = exact ?? `${yr}-${String(MONTHS[mon]).padStart(2, '0')}-15`;
    const age = Math.max(0, days(asOf, date));
    if (age > WINDOW) continue;
    const closed = it.newsType === 'closure' || it.newsType === 'insolvency' || /ceased|closed|revoked|withdrawn|liquidat|wound|insolv/i.test(`${it.status} ${it.headline}`);
    watchBlips.push({
      id: `watch|${it.slug}|${it.when}`,
      kind: closed ? 'closed' : 'changed',
      name: it.name,
      domains: [],
      source: 'Broker Watch',
      date,
      url: typeof it.url === 'string' && /^https?:\/\//.test(it.url) ? it.url : '/watch/',
      note: it.headline,
    });
  }

  const all = Array.from(byNotice.values()).concat(watchBlips);
  // Slices: the five regulators with most records in the window get their own; the rest share
  // "Other regulators"; Broker Watch keeps its own. Each slice is sized by its records, with at least
  // 30 degrees so a small one stays visible. Blips still name their real regulator.
  const OTHER = 'Other regulators';
  const perSource = new Map<string, number>();
  for (const b of all) if (b.source !== 'Broker Watch') perSource.set(b.source, (perSource.get(b.source) ?? 0) + 1);
  const named = Array.from(perSource.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([n]) => n);
  const groupOf = (source: string) => (source === 'Broker Watch' || named.includes(source) ? source : OTHER);
  const order = [...named, OTHER, 'Broker Watch'];
  const counts = order.map((g) => all.filter((b) => groupOf(b.source) === g).length);
  const total = counts.reduce((a, b) => a + b, 0) || 1;
  const widths = counts.map((c) => (c === 0 ? 0 : Math.max(30, (360 * c) / total)));
  const scale = 360 / (widths.reduce((a, b) => a + b, 0) || 360);
  const sectors: RadarSector[] = [];
  let start = 0;
  order.forEach((source, i) => {
    if (!counts[i]) return;
    const w = widths[i] * scale;
    sectors.push({ source, start, end: start + w, count: counts[i] });
    start += w;
  });
  const sectorOf = new Map(sectors.map((s) => [s.source, s]));

  const blips: RadarBlip[] = all
    .map((b) => {
      const s = sectorOf.get(groupOf(b.source))!;
      const pad = Math.min(3, (s.end - s.start) / 6);
      const { id, domains, ...rest } = b;
      const angle = Math.round((s.start + pad + unit(id) * (s.end - s.start - 2 * pad)) * 10) / 10;
      return { ...rest, domains: domains.slice(0, 2), ...(domains.length > 2 ? { more: domains.length - 2 } : {}), angle };
    })
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.name.localeCompare(b.name)));

  const kinds: BlipKind[] = ['clone', 'unauthorised', 'closed', 'changed'];
  cached = {
    asOf,
    windowDays: WINDOW,
    warnedDomains: Object.keys(index.warned).length,
    newestBySource,
    bases: Object.fromEntries(Object.keys(index.regs).map((id) => [nameOf(id), index.regs[id].b ?? ''])),
    sectors: sectors.map((x) => ({ ...x, start: Math.round(x.start * 10) / 10, end: Math.round(x.end * 10) / 10 })),
    blips,
    counts: Object.fromEntries(kinds.map((k) => [k, blips.filter((b) => b.kind === k).length])) as Record<BlipKind, number>,
  };
  return cached;
}

/** What the page renders on the server: totals, sectors and the newest records (the radar fetches the rest). */
export function getRadarSummary(latest = 12): RadarSummary {
  const { blips, ...rest } = getRadarFeed();
  return { ...rest, total: blips.length, latest: blips.slice(0, latest) };
}
