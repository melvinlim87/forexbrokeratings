// SEO metadata audit. Crawls a running dev server (no build) and reports, per route:
// title (<=60), description (<=155), canonical, robots, Open Graph, Twitter and JSON-LD types.
// Lists missing / too-long / duplicate metadata and structured-data coverage.
//
//   node scripts/seo-check.mjs [baseUrl] [--out report.json] [--max 3000] [--seed /a/,/b/]
//
// Routes come from the review-page list (when lib/review-pages.mjs exists), a seed list, and every internal
// link found while crawling. Read-only: it fetches pages and writes only the optional --out report.
import fs from 'fs';
import path from 'path';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
const BASE = (argv.find((a) => /^https?:/.test(a)) || 'http://localhost:3000').replace(/\/+$/, '');
const OUT = flag('--out');
const MAX = parseInt(flag('--max', '4000'), 10);
const CONC = 3;
const TITLE_MAX = 60;
const DESC_MAX = 155;
const DESC_MIN = 70;

const seeds = new Set(['/', '/brokers/', '/prop-firms/', '/compare/', '/promotions/', '/safety/', '/check/', '/watch/', '/news/',
  '/search/', '/blog/', '/best/', '/methodology/', '/rankings/', '/top-10/', '/singapore/', '/about/', '/contact/', '/privacy/', '/terms/']);
(flag('--seed', '') || '').split(',').filter(Boolean).forEach((s) => seeds.add(s));
try {
  const { reviewPages } = await import(new URL('../lib/review-pages.mjs', import.meta.url));
  const { brokerPages, firmPages } = reviewPages();
  brokerPages.forEach((s) => seeds.add(`/brokers/${s}/`));
  firmPages.forEach((s) => seeds.add(`/prop-firms/${s}/`));
} catch { /* not this site layout; the crawl finds them */ }

// Sitemap: only fetch /sitemap.xml on static exports (next dev with output:'export' throws on /sitemap.xml route).
let sitemapPaths = null;
if (!/localhost:(3000|3001|3002)/.test(BASE)) {
  try {
    const r = await fetch(BASE + '/sitemap.xml', { signal: AbortSignal.timeout(10000) });
    if (r.ok && /<urlset/.test(await r.clone().text())) {
      const xml = await r.text();
      sitemapPaths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
      sitemapPaths.forEach((p) => seeds.add(p));
    }
  } catch { /* no sitemap served by this server */ }
}

const attr = (tag, name) => { const m = new RegExp(`${name}="([^"]*)"`).exec(tag); return m ? decode(m[1]) : null; };
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

function analyse(html) {
  const head = html.slice(0, html.indexOf('</head>') > 0 ? html.indexOf('</head>') : 60000);
  const title = (/<title>([\s\S]*?)<\/title>/.exec(head) || [])[1];
  const metas = [...head.matchAll(/<meta [^>]*>/g)].map((m) => m[0]);
  const meta = (key) => { const t = metas.find((m) => attr(m, 'name') === key || attr(m, 'property') === key); return t ? attr(t, 'content') : null; };
  const canon = (/<link rel="canonical"[^>]*>/.exec(head) || [])[0];
  const ld = [];
  for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      const j = JSON.parse(decode(m[1]));
      for (const n of Array.isArray(j) ? j : j['@graph'] || [j]) ld.push(...[].concat(n['@type'] || []));
    } catch { ld.push('INVALID_JSON'); }
  }
  return {
    title: title ? decode(title) : null,
    description: meta('description'),
    canonical: canon ? attr(canon, 'href') : null,
    robots: meta('robots'),
    ogTitle: meta('og:title'), ogDescription: meta('og:description'), ogUrl: meta('og:url'), ogImage: meta('og:image'),
    twitterCard: meta('twitter:card'), twitterTitle: meta('twitter:title'),
    h1: (html.match(/<h1[\s>]/g) || []).length,
    ld,
    hasFaqVisible: /<details|FAQ|Frequently asked/i.test(html),
  };
}

const norm = (p) => { try { const u = new URL(p, BASE); if (u.origin !== BASE) return null; if (/\.[a-z0-9]{2,5}$/i.test(u.pathname)) return null; let q = u.pathname; if (!q.endsWith('/')) q += '/'; return q; } catch { return null; } };

const linked = new Set(); // paths found as a link on a crawled page (a guessed seed that 404s is not a broken link)
const queue = [...seeds];
const seen = new Set(queue);
const rows = {};
async function worker() {
  while (queue.length && Object.keys(rows).length < MAX) {
    const p = queue.shift();
    try {
      let res;
      try {
        res = await fetch(BASE + p, { redirect: 'manual', signal: AbortSignal.timeout(20000) });
      } catch {
        res = await fetch(BASE + p, { redirect: 'manual', signal: AbortSignal.timeout(25000) });
      }
      if (res.status >= 300 && res.status < 400) { rows[p] = { status: res.status, redirect: res.headers.get('location') }; continue; }
      const html = await res.text();
      rows[p] = { status: res.status, ...analyse(html) };
      for (const m of html.matchAll(/<a [^>]*href="([^"#?]*)/g)) {
        const n = norm(decode(m[1]));
        if (n) linked.add(n);
        if (n && !seen.has(n)) { seen.add(n); queue.push(n); }
      }
    } catch (e) { rows[p] = { status: 0, error: String(e.message || e) }; }
  }
}
await Promise.all(Array.from({ length: CONC }, worker));

const pages = Object.entries(rows);
const ok = pages.filter(([, r]) => r.status === 200);
const noindex = ok.filter(([, r]) => /noindex/.test(r.robots || ''));
const indexable = ok.filter(([, r]) => !/noindex/.test(r.robots || ''));
const issues = { notFound: [], redirects: [], noTitle: [], titleLong: [], noDesc: [], descLong: [], descShort: [], noCanonical: [], badCanonical: [], noOg: [], noTwitter: [], noH1: [], multiH1: [], noOrgLd: [], invalidLd: [] };
for (const [p, r] of pages) {
  if ((r.status === 404 || r.status === 0) && (linked.has(p) || !seeds.has(p))) issues.notFound.push(p);
  else if (r.status >= 300 && r.status < 400) issues.redirects.push(`${p} -> ${r.redirect}`);
}
for (const [p, r] of indexable) {
  if (!r.title) issues.noTitle.push(p); else if (r.title.length > TITLE_MAX) issues.titleLong.push(`${p} (${r.title.length})`);
  if (!r.description) issues.noDesc.push(p); else { if (r.description.length > DESC_MAX) issues.descLong.push(`${p} (${r.description.length})`); if (r.description.length < DESC_MIN) issues.descShort.push(`${p} (${r.description.length})`); }
  if (!r.canonical) issues.noCanonical.push(p); else if (!r.canonical.endsWith(p)) issues.badCanonical.push(`${p} -> ${r.canonical}`);
  if (!r.ogTitle || !r.ogUrl) issues.noOg.push(p);
  if (!r.twitterCard) issues.noTwitter.push(p);
  if (r.h1 === 0) issues.noH1.push(p); if (r.h1 > 1) issues.multiH1.push(p);
  if (!r.ld.includes('Organization') || !r.ld.includes('WebSite')) issues.noOrgLd.push(p);
  if (r.ld.includes('INVALID_JSON')) issues.invalidLd.push(p);
}
const dup = (field) => { const m = new Map(); for (const [p, r] of indexable) if (r[field]) (m.get(r[field]) || m.set(r[field], []).get(r[field])).push(p); return [...m].filter(([, v]) => v.length > 1).map(([k, v]) => ({ value: k, pages: v })); };
const dups = { title: dup('title'), description: dup('description'), canonical: dup('canonical') };
const ldCount = {};
for (const [, r] of indexable) for (const t of new Set(r.ld)) ldCount[t] = (ldCount[t] || 0) + 1;

console.log(`Base ${BASE}: ${pages.length} routes crawled, ${ok.length} x 200, ${noindex.length} noindex, ${indexable.length} indexable`);
if (sitemapPaths) {
  const inMap = new Set(sitemapPaths);
  const bad = sitemapPaths.filter((p) => { const r = rows[p]; return !r || r.status !== 200 || /noindex/.test(r.robots || '') || (r.canonical && !r.canonical.endsWith(p)); });
  const missing = indexable.map(([p]) => p).filter((p) => !inMap.has(p));
  console.log(`Sitemap: ${sitemapPaths.length} URLs; ${bad.length} not 200/indexable/self-canonical${bad.length ? ': ' + bad.slice(0, 8).join(' | ') : ''}; ${missing.length} crawled indexable pages not listed${missing.length ? ': ' + missing.slice(0, 8).join(' | ') : ''}`);
}
console.log('Unique titles:', new Set(indexable.map(([, r]) => r.title).filter(Boolean)).size, '/', indexable.length);
console.log('Unique descriptions:', new Set(indexable.map(([, r]) => r.description).filter(Boolean)).size, '/', indexable.length);
console.log('JSON-LD types on indexable pages:', JSON.stringify(ldCount));
for (const [k, v] of Object.entries(issues)) if (v.length) console.log(`${k}: ${v.length}`, v.slice(0, 6).join(' | '));
for (const [k, v] of Object.entries(dups)) if (v.length) console.log(`duplicate ${k}: ${v.length} groups`, v.slice(0, 3).map((d) => `${d.pages.length}x "${d.value.slice(0, 60)}" e.g. ${d.pages.slice(0, 2).join(',')}`).join(' | '));
if (OUT) { fs.mkdirSync(path.dirname(path.resolve(OUT)), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify({ base: BASE, rows, issues, dups, ldCount }, null, 1)); console.log('wrote', OUT); }
