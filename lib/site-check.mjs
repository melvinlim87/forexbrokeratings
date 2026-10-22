/**
 * "Check a website": classify a URL or domain against public/domain-index.json
 * (built by data-validation/scripts/build-domain-index.js).
 * Shared by the /preview-hero/check page (browser) and Atlas AI's check_website tool (server).
 *
 * Verdicts, most specific first:
 *   official   a domain we confirmed as the firm's own site (the firm's status and safety verdict still apply;
 *              `notices` lists any regulator warning about the site itself)
 *   clone      a regulator named this domain as impersonating the firm (basis 'named'), or put a domain that
 *              spells the firm's brand on its warning list (basis 'brand')
 *   flagged    named in a regulator warning or our safety evidence
 *   warning    on a regulator's own warning list (FCA, ASIC, CONSOB…): `warnings` gives regulator, date and link
 *   lookalike  spells or closely misspells a known firm's name but isn't a confirmed domain
 *   unknown    not in our registry (which doesn't make it safe)
 *   invalid    couldn't read a domain from the input
 */

const SECOND_LEVEL = new Set(['co.uk', 'org.uk', 'ltd.uk', 'com.au', 'net.au', 'com.cy', 'co.za', 'com.sg', 'co.nz', 'com.my', 'co.jp', 'com.hk', 'co.id', 'com.br', 'com.mx', 'com.tr', 'com.ng', 'co.ke', 'com.ph', 'com.vn', 'com.cn', 'com.ar', 'com.co', 'co.in', 'co.th']);
// Brand labels that are ordinary words would match too much in look-alike checks.
const GENERIC = new Set(['markets', 'trade', 'trading', 'capital', 'global', 'invest', 'finance', 'broker', 'brokers', 'forex', 'funded', 'funding', 'prime', 'trader', 'traders', 'group', 'online', 'money']);

export function hostOf(input) {
  let s = String(input || '').trim().toLowerCase();
  if (!s) return null;
  if (!/^[a-z]+:\/\//.test(s)) s = `http://${s}`;
  try {
    const h = new URL(s).hostname.replace(/^www\./, '').replace(/\.$/, '');
    return /^[a-z0-9.-]+\.[a-z]{2,}$/.test(h) ? h : null;
  } catch {
    return null;
  }
}
export function registrable(h) {
  const parts = h.split('.');
  return parts.slice(SECOND_LEVEL.has(parts.slice(-2).join('.')) ? -3 : -2).join('.');
}
/** The browser copy of the index splits `warned` into this many files, public/domain-index/w-XX.json. */
export const WARNED_SHARDS = 64;
/** Shard number "00".."63" for a host: FNV-1a of its registrable domain, so a subdomain lands with its parent. */
export function shardOf(host) {
  let x = 0x811c9dc5;
  for (const c of registrable(String(host || '').toLowerCase())) x = Math.imul(x ^ c.charCodeAt(0), 0x01000193) >>> 0;
  return String(x % WARNED_SHARDS).padStart(2, '0');
}
export function labelOf(h) {
  const r = registrable(h).split('.');
  return r[0] || '';
}
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return dp[a.length][b.length];
}

/** Undo common look-alike swaps: ftm0 -> ftmo, paypa1 -> paypal, rnarkets -> markets. */
const deglyph = (s) => s.replace(/rn/g, 'm').replace(/vv/g, 'w').replace(/0/g, 'o').replace(/[1!|]/g, 'l').replace(/3/g, 'e').replace(/5/g, 's').replace(/7/g, 't');

/** Brand label -> { slug, hosts } built once per index. */
const brandCache = new WeakMap();
function brands(index) {
  let m = brandCache.get(index);
  if (m) return m;
  m = new Map();
  for (const [h, [slug]] of Object.entries(index.official)) {
    const l = labelOf(h).replace(/-/g, '');
    if (l.length < 4 || GENERIC.has(l)) continue;
    const e = m.get(l) || { slug, hosts: [] };
    if (e.slug === slug) e.hosts.push(h);
    m.set(l, e);
  }
  brandCache.set(index, m);
  return m;
}
const officialHostsOf = (index, slug) => Object.entries(index.official).filter(([, [s]]) => s === slug).map(([h]) => h);

/** The same name on another domain, a misspelling, or the name plus extra words -> { slug, sameName } or null. */
function lookalikeOf(index, host) {
  // When several brands match ("pepperstonetrade" holds "pepperstone" and "etrade"), the longest wins.
  const lab = deglyph(labelOf(host).replace(/-/g, ''));
  let best = null;
  for (const [b, e] of brands(index)) {
    const near = lab === b
      || (b.length >= 5 && lab.includes(b))
      || (b.length >= 6 && lev(lab, b) <= (b.length >= 9 ? 2 : 1));
    if (near && (!best || b.length > best.b.length)) best = { b, e };
  }
  // sameName only when the name is spelled exactly (ftm0.com is a misspelling, not the same name).
  return best ? { slug: best.e.slug, sameName: labelOf(host).replace(/-/g, '') === best.b } : null;
}

/** A compact warning-list record [reg, path, date, kind, name, target?] -> a readable warning with its link. */
function warningOf(index, [r, p, date, k, name, target]) {
  const reg = index.regs?.[r] || {};
  return { regulator: reg.n || r, country: reg.c || '', date: date || '', url: /^https?:/.test(p) ? p : `${reg.b || ''}${p}`, kind: k === 'c' ? 'clone' : 'unauthorised', name: name || '', target: target || '', list: reg.l || '' };
}

export function checkSite(index, input) {
  const host = hostOf(input);
  if (!host) return { verdict: 'invalid', input };
  const reg = registrable(host);
  const firm = (slug) => {
    const f = index.firms[slug];
    return f ? { slug, name: f[0], kind: f[1], status: f[2], safety: f[3], officialHosts: officialHostsOf(index, slug) } : { slug, name: slug, kind: 'broker', status: 'unknown', safety: null, officialHosts: [] };
  };
  const pick = (map) => map?.[host] || map?.[reg];
  const own = pick(index.official);
  if (own) {
    const notices = (pick(index.notices) || []).map((x) => warningOf(index, x));
    return { verdict: 'official', host, firm: firm(own[0]), ...(notices.length ? { notices } : {}) };
  }
  const clone = pick(index.clones);
  if (clone) return { verdict: 'clone', host, firm: firm(clone.s), issuer: clone.issuer, date: clone.date, source: clone.src, basis: clone.k || 'named', listedAs: clone.n || '' };
  const flag = pick(index.flagged);
  if (flag) return { verdict: 'flagged', host, firm: firm(flag.s), why: flag.why, source: flag.src };
  const warned = pick(index.warned);
  if (warned) {
    // Context only: a firm whose name the domain uses. It is never called that firm's site or a clone of it here.
    const near = warned.s ? { slug: warned.s, sameName: true } : lookalikeOf(index, host);
    return { verdict: 'warning', host, warnings: warned.w.map((x) => warningOf(index, x)), ...(near ? { firm: firm(near.slug), sameName: near.sameName } : {}) };
  }
  const near = lookalikeOf(index, host);
  if (near) return { verdict: 'lookalike', host, firm: firm(near.slug), sameName: near.sameName };
  return { verdict: 'unknown', host };
}
