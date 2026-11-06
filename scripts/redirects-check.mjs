// Checks public/_redirects (built by scripts/build-routes.mjs): every old URL must reach a live page in ONE hop.
// Simulates Netlify: first matching rule wins, matching ignores a trailing slash, :splat has no trailing slash,
// and a rule applies only where no exported page exists at that URL.
//
//   node scripts/redirects-check.mjs        (exit code 1 on any chain, loop or dead end)
import fs from 'fs';
import path from 'path';
import { reviewPages } from '../lib/review-pages.mjs';

const root = process.cwd();
const r = reviewPages();

// Live pages: everything the router exports. Section pages, then dynamic pages.
const live = new Set(['/', '/brokers/', '/prop-firms/', '/compare/', '/promotions/', '/safety/', '/check/', '/watch/', '/news/', '/search/',
  '/best/', '/best/beginner-brokers/', '/best/ecn-brokers/', '/best/low-spread-brokers/', '/rankings/', '/top-10/',
  '/top-10-forex-brokers-2026/', '/singapore/', '/guides/how-to-choose/', '/methodology/', '/blog/']);
for (const s of r.brokerPages) live.add(`/brokers/${s}/`);
for (const s of r.firmPages) live.add(`/prop-firms/${s}/`);
for (const d of ['blog', 'category', 'country']) {
  const dir = path.join(root, 'out', d);
  if (fs.existsSync(dir)) for (const e of fs.readdirSync(dir)) live.add(`/${d}/${e}/`);
}
try {
  const { getArticleSlugs } = await import('../lib/articles-slugs.mjs').catch(() => ({}));
  if (getArticleSlugs) for (const s of getArticleSlugs()) live.add(`/blog/${s}/`);
} catch { /* optional */ }
const articlesDir = path.join(root, 'content', 'articles');
if (fs.existsSync(articlesDir)) for (const f of fs.readdirSync(articlesDir)) if (f.endsWith('.md')) live.add(`/blog/${f.slice(0, -3)}/`);

const rules = fs.readFileSync(path.join(root, 'public', '_redirects'), 'utf8').split('\n')
  .filter((l) => l.trim() && !l.startsWith('#'))
  .map((l) => { const [from, to, status] = l.trim().split(/\s+/); return { from, to, status }; })
  .filter((x) => !/^https?:/.test(x.from)); // host rules are checked separately

const strip = (p) => (p.length > 1 ? p.replace(/\/+$/, '') : p);
function match(url) {
  const u = strip(url.split('?')[0]);
  for (const rule of rules) {
    const f = strip(rule.from);
    if (f.endsWith('/*')) {
      const base = f.slice(0, -2);
      if (u.startsWith(base + '/')) return { rule, to: rule.to.replace(':splat', u.slice(base.length + 1)) };
    } else if (f === u) return { rule, to: rule.to };
  }
  return null;
}
function follow(url) {
  const hops = [];
  let cur = url;
  for (let i = 0; i < 6; i++) {
    if (live.has(cur.endsWith('/') ? cur : cur + '/') && i === 0) return { hops, final: cur, note: 'live' };
    const m = match(cur);
    if (!m) break;
    hops.push(`${cur} -> ${m.to}`);
    cur = m.to;
    if (live.has(cur)) break;
  }
  return { hops, final: cur };
}

// Test URLs: every literal rule source, plus the wildcard prefixes with real old slugs.
const tests = new Set();
for (const rule of rules) if (!rule.from.includes('*')) tests.add(rule.from);
// Legacy-only slugs never had a /preview-hero/ page, so only /broker/ and /prop-firm/ are tested for them.
for (const s of Object.keys(r.legacyBrokers)) tests.add(`/broker/${s}/`);
for (const s of Object.keys(r.legacyFirms)) tests.add(`/prop-firm/${s}/`);
for (const s of Object.keys(r.brokerAlias)) tests.add(`/preview-hero/brokers/${s}/`);
for (const s of Object.keys(r.firmAlias)) tests.add(`/preview-hero/firms/${s}/`);
for (const s of r.brokerPages) { tests.add(`/broker/${s}/`); tests.add(`/preview-hero/brokers/${s}/`); }
for (const s of r.firmPages) { tests.add(`/prop-firm/${s}/`); tests.add(`/preview-hero/firms/${s}/`); }
for (const p of ['compare', 'promotions', 'safety', 'check', 'watch', 'search', 'news']) tests.add(`/preview-hero/${p}/`);

const bad = { chains: [], dead: [] };
let single = 0;
for (const t of tests) {
  const { hops, final, note } = follow(t);
  if (note === 'live' || hops.length === 0) continue; // an exported page, or no rule
  const to = final.endsWith('/') ? final : final + '/';
  if (hops.length > 1) bad.chains.push(hops.join(' -> '));
  else if (!live.has(to)) bad.dead.push(`${t} -> ${final}`);
  else single++;
}
console.log(`redirects-check: ${rules.length} rules, ${tests.size} test URLs, ${single} resolve in one hop to a live page`);
for (const [k, v] of Object.entries(bad)) if (v.length) console.log(`${k}: ${v.length}`, '\n  ' + v.slice(0, 15).join('\n  '));
if (bad.chains.length || bad.dead.length) process.exitCode = 1;
