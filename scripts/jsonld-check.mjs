// Checks the JSON-LD on a sample of pages against the schema.org vocabulary and the rich-result basics.
//
//   node scripts/jsonld-check.mjs <baseUrl> --vocab schemaorg-current-https.jsonld [--paths /a/,/b/] [--sample 40]
//
// The vocabulary is https://schema.org/version/latest/schemaorg-current-https.jsonld (download it once).
// Per node: the @type exists; every property is defined for that type or an ancestor; Review, FAQPage,
// BreadcrumbList and ItemList have the properties Google needs; a FAQPage question is visible in the page text.
import fs from 'fs';

const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
const BASE = (argv.find((a) => /^https?:/.test(a)) || 'http://localhost:3000').replace(/\/+$/, '');
const vocabFile = flag('--vocab');
if (!vocabFile) { console.error('pass --vocab <schemaorg-current-https.jsonld>'); process.exit(2); }
const SAMPLE = parseInt(flag('--sample', '40'), 10);

const g = JSON.parse(fs.readFileSync(vocabFile, 'utf8'))['@graph'];
const short = (id) => String(id).replace(/^schema:/, '').replace(/^https?:\/\/schema\.org\//, '');
const arr = (v) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);
const classes = new Map(), props = new Map();
for (const n of g) {
  const t = arr(n['@type']).map(short);
  if (t.some((x) => x === 'rdfs:Class')) classes.set(short(n['@id']), arr(n['rdfs:subClassOf']).map((x) => short(x['@id'])));
  if (t.some((x) => x === 'rdf:Property')) props.set(short(n['@id']), arr(n['schema:domainIncludes']).map((x) => short(x['@id'])));
}
const ancestors = (c, seen = new Set()) => { if (seen.has(c)) return seen; seen.add(c); for (const p of classes.get(c) || []) ancestors(p, seen); return seen; };
const allowed = (type, prop) => { const d = props.get(prop); if (!d) return false; const anc = ancestors(type); return d.some((x) => anc.has(x)) || ['Thing'].some((x) => d.includes(x) && anc.has(x)); };

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const problems = [];
const typeCount = {};
let nodes = 0;

function walk(node, ctx, page) {
  if (Array.isArray(node)) return node.forEach((n) => walk(n, ctx, page));
  if (!node || typeof node !== 'object') return;
  const types = arr(node['@type']);
  if (types.length) {
    nodes++;
    for (const t of types) {
      typeCount[t] = (typeCount[t] || 0) + 1;
      if (!classes.has(t)) { problems.push(`${page}: unknown type ${t}`); continue; }
      for (const k of Object.keys(node)) {
        if (k.startsWith('@') || k === 'query-input') continue; // query-input: Google's SearchAction extension
        if (!allowed(t, k)) problems.push(`${page}: ${t} has no property "${k}"`);
      }
      if (t === 'Review' && !(node.itemReviewed && node.author)) problems.push(`${page}: Review needs itemReviewed and author`);
      if (t === 'Review' && node.reviewRating && node.reviewRating.ratingValue === undefined) problems.push(`${page}: reviewRating without ratingValue`);
      if (t === 'FAQPage' && !(node.mainEntity || []).length) problems.push(`${page}: FAQPage without questions`);
      if (t === 'BreadcrumbList') (node.itemListElement || []).forEach((it, i, all) => { if (!it.name || !it.position || (!it.item && i !== all.length - 1)) problems.push(`${page}: breadcrumb item incomplete`); });
      if (t === 'ItemList' && !(node.itemListElement || []).length) problems.push(`${page}: ItemList is empty`);
      if (t === 'SearchAction' && !String(node.target?.urlTemplate || '').includes('{search_term_string}')) problems.push(`${page}: SearchAction target lacks {search_term_string}`);
    }
  }
  for (const [k, v] of Object.entries(node)) if (!k.startsWith('@')) walk(v, ctx, page);
  if (node['@graph']) walk(node['@graph'], ctx, page);
}

let paths = flag('--paths') ? flag('--paths').split(',') : null;
if (!paths) {
  // Sample from the crawl report if present, else a fixed set.
  const rep = flag('--report');
  if (rep) { const rows = JSON.parse(fs.readFileSync(rep, 'utf8')).rows; const all = Object.keys(rows).filter((p) => rows[p].status === 200); const step = Math.max(1, Math.floor(all.length / SAMPLE)); paths = all.filter((_, i) => i % step === 0).slice(0, SAMPLE); }
  else paths = ['/', '/brokers/', '/prop-firms/', '/brokers/pepperstone/', '/brokers/regulator/fca/', '/brokers/platform/mt5/'];
}
let faqVisibleFail = 0, faqChecked = 0;
for (const p of paths) {
  let html;
  try { html = await (await fetch(BASE + p)).text(); } catch (e) { problems.push(`${p}: fetch failed`); continue; }
  const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  if (blocks.length === 0) problems.push(`${p}: no JSON-LD`);
  const visible = decode(html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
  for (const b of blocks) {
    let j;
    try { j = JSON.parse(decode(b[1])); } catch { problems.push(`${p}: invalid JSON`); continue; }
    if (j['@context'] && !/schema\.org/.test(JSON.stringify(j['@context']))) problems.push(`${p}: @context is not schema.org`);
    walk(j, null, p);
    const faq = (j['@graph'] || [j]).find((n) => n['@type'] === 'FAQPage');
    if (faq) for (const q of (faq.mainEntity || []).slice(0, 3)) {
      faqChecked++;
      const needle = String(q.name || '').replace(/\s+/g, ' ').trim().slice(0, 40);
      if (needle && !visible.includes(needle)) { faqVisibleFail++; problems.push(`${p}: FAQ question not visible on the page: "${needle}"`); }
    }
  }
}
console.log(`jsonld-check: ${paths.length} pages, ${nodes} nodes, types ${JSON.stringify(typeCount)}`);
console.log(`FAQ questions checked for visibility: ${faqChecked}, not visible: ${faqVisibleFail}`);
console.log(problems.length ? `${problems.length} problems:\n  ` + [...new Set(problems)].slice(0, 25).join('\n  ') : 'No problems found.');
if (problems.length) process.exitCode = 1;
