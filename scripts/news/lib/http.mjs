// Polite fetching for the news ingest: identifies itself, checks robots.txt, waits between requests to the same host
// and caches every response on disk so a re-run does not hit the source again within the cache window.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const CACHE_DIR = path.join(HERE, '..', '.cache');
export const USER_AGENT = 'ForexBrokerRatingsBot/1.0 (+https://forexbrokerratings.net; public-data news aggregation; honours robots.txt)';

const MIN_GAP_MS = 1200; // per host
const lastHit = new Map();
const robotsCache = new Map();
let refresh = false;
export const setRefresh = (v) => { refresh = !!v; };

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const escapeRe = (s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&');

/** Reads the rules that apply to us and picks the longest matching Allow/Disallow, as the robots.txt standard says. */
export function robotsAllows(text, pathAndQuery) {
  const groups = [];
  let cur = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim();
    const m = line.match(/^([A-Za-z-]+)\s*:\s*(.*)$/);
    if (!m) continue;
    const key = m[1].toLowerCase();
    if (key === 'user-agent') {
      if (!cur || cur.rules.length) { cur = { agents: [], rules: [] }; groups.push(cur); }
      cur.agents.push(m[2].toLowerCase());
    } else if (cur && (key === 'allow' || key === 'disallow')) {
      cur.rules.push([key, m[2]]);
    }
  }
  const mine = groups.find((g) => g.agents.some((a) => a && a !== '*' && 'forexbrokerratingsbot'.includes(a))) || groups.find((g) => g.agents.includes('*'));
  if (!mine) return true;
  let best = null;
  for (const [kind, rule] of mine.rules) {
    if (!rule) continue;
    const re = new RegExp(`^${escapeRe(rule).replace(/\\\*/g, '.*').replace(/\\\$$/, '$')}`);
    if (re.test(pathAndQuery) && (!best || rule.length > best.rule.length)) best = { kind, rule };
  }
  return !best || best.kind === 'allow';
}

async function rawGet(url, opts = {}) {
  const res = await fetch(url, {
    method: opts.method || 'GET',
    redirect: 'follow',
    headers: { 'user-agent': USER_AGENT, accept: opts.accept || '*/*', ...(opts.headers || {}) },
    body: opts.body,
    signal: AbortSignal.timeout(opts.timeout || 30000),
  });
  return { status: res.status, type: res.headers.get('content-type') || '', text: await res.text() };
}

async function allowedByRobots(u) {
  if (!robotsCache.has(u.origin)) {
    let rules = null;
    try {
      const r = await rawGet(`${u.origin}/robots.txt`, { timeout: 15000 });
      if (r.status === 200 && !/<html/i.test(r.text.slice(0, 300))) rules = r.text;
      else if (r.status >= 500) rules = 'User-agent: *\nDisallow: /';
    } catch { /* unreachable robots.txt: treat as no rules */ }
    robotsCache.set(u.origin, rules);
  }
  const rules = robotsCache.get(u.origin);
  return rules === null || robotsAllows(rules, u.pathname + u.search);
}

/**
 * GET (or POST with opts.body) text from a public URL.
 * opts: ttlMs (cache window, default 30 min), accept, method, body, headers, ignoreRobots (only for an API whose
 * terms publish it for programmatic use; the caller must say why).
 * Throws on a robots.txt disallow, a non-200 answer or a network error; the source turns that into a note in the report.
 * Error messages carry the host only, never the URL, so keys in query strings cannot leak.
 */
export async function getText(url, opts = {}) {
  const u = new URL(url);
  const key = crypto.createHash('sha1').update(`${opts.method || 'GET'} ${url} ${opts.body || ''}`).digest('hex');
  const file = path.join(CACHE_DIR, `${key}.json`);
  const ttl = opts.ttlMs ?? 30 * 60 * 1000;
  if (!refresh && fs.existsSync(file)) {
    const c = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (Date.now() - c.at < ttl) return c.text;
  }
  if (!opts.ignoreRobots && !(await allowedByRobots(u))) throw new Error(`robots.txt on ${u.host} disallows ${u.pathname}`);
  const wait = (lastHit.get(u.host) || 0) + MIN_GAP_MS - Date.now();
  if (wait > 0) await sleep(wait);
  lastHit.set(u.host, Date.now());
  const r = await rawGet(url, opts);
  if (r.status !== 200) throw new Error(`HTTP ${r.status} from ${u.host}`);
  if (/text\/html/i.test(r.type) && !opts.allowHtml) throw new Error(`${u.host} returned an HTML page, not data`);
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  fs.writeFileSync(file, JSON.stringify({ at: Date.now(), text: r.text }));
  return r.text;
}

export async function getJson(url, opts = {}) {
  return JSON.parse(await getText(url, { accept: 'application/json', ...opts }));
}
