// Scam radar types and helpers that are safe in the browser (no fs). The feed itself is built in lib/radar-feed.ts.

export type BlipKind = 'clone' | 'unauthorised' | 'closed' | 'changed';

export interface RadarBlip {
  kind: BlipKind;
  name: string;
  domains: string[]; // at most two; `more` counts the rest
  more?: number;
  source: string; // 'FCA' | 'ASIC' | 'CONSOB' | 'Broker Watch'
  date: string; // YYYY-MM-DD
  /** Path on the source's site (joined to `bases[source]` by blipUrl), or a full / site-relative URL. */
  url: string;
  angle: number; // degrees, 0 = north, clockwise
  note?: string;
}

export interface RadarSector {
  source: string;
  start: number;
  end: number;
  count: number;
}

export interface RadarFeed {
  asOf: string;
  windowDays: number;
  warnedDomains: number;
  /** Newest record per regulator list we hold, so the page can say when a list is out of date. */
  newestBySource: Record<string, string>;
  /** Base URL per source; blip URLs are stored relative to it to keep the feed small. */
  bases: Record<string, string>;
  sectors: RadarSector[];
  blips: RadarBlip[];
  counts: Record<BlipKind, number>;
}

export type RadarSummary = Omit<RadarFeed, 'blips'> & { total: number; latest: RadarBlip[] };

/** Full link for a blip: source-relative paths are joined to that source's base URL. */
export function blipUrl(b: Pick<RadarBlip, 'url' | 'source'>, bases: Record<string, string>): string {
  return /^(https?:)?\//.test(b.url) ? b.url : `${bases[b.source] ?? ''}${b.url}`;
}

export const KIND_LABEL: Record<BlipKind, string> = {
  clone: 'Clone of a real firm',
  unauthorised: 'Unauthorised firm',
  closed: 'Closed or licence lost',
  changed: 'Changed hands',
};
