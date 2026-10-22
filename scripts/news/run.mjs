// Market-news ingest. Run on demand from the project root:
//   node scripts/news/run.mjs            normal run (uses responses cached in the last 30 minutes)
//   node scripts/news/run.mjs --refresh  ignore the cache
//   node scripts/news/run.mjs --dry      print the report, do not write public/news-feed.json
// Reads public, official sources only (see sources/), fetches politely, writes the newest 200 items.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnv } from './lib/env.mjs';
import { setRefresh } from './lib/http.mjs';
import { loadSources } from './sources/index.mjs';
import { translateItems } from './lib/translate.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = path.join(ROOT, 'public', 'news-feed.json');
const LIMIT = 200;
const args = new Set(process.argv.slice(2));

loadEnv(ROOT);
setRefresh(args.has('--refresh'));

const REQUIRED = ['id', 'source', 'sourceUrl', 'title', 'summary', 'publishedAt', 'region', 'currencies', 'category', 'impact'];
const valid = (i) => REQUIRED.every((k) => i[k] !== undefined && i[k] !== null)
  && i.title && /^https?:\/\//.test(i.sourceUrl) && !Number.isNaN(+new Date(i.publishedAt));

const previous = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : { items: [] };
const prevById = new Map((previous.items || []).map((i) => [i.id, i]));

const notes = [];
const status = [];
const collected = [];
for (const src of await loadSources(process.env, ROOT)) {
  const gate = src.enabled ? src.enabled(process.env) : true;
  if (gate !== true) { status.push({ id: src.id, name: src.name, status: 'off', note: gate }); continue; }
  const counts = {};
  const srcNotes = [];
  const ctx = { env: process.env, note: (m) => srcNotes.push(m), count: (k, n) => { counts[k] = n; } };
  try {
    const items = await src.fetchItems(ctx);
    collected.push(...items);
    status.push({ id: src.id, name: src.name, status: srcNotes.length && !items.length ? 'error' : 'ok', items: items.length, note: srcNotes.join('; ') || undefined });
  } catch (e) {
    status.push({ id: src.id, name: src.name, status: 'error', note: String(e.message).slice(0, 200) });
  }
  notes.push(...srcNotes.map((n) => `${src.id}: ${n}`));
}

// Normalise, de-duplicate, keep the first-seen time of items whose source gives no publication time.
const fresh = new Map();
for (const raw of collected) {
  if (!valid(raw)) { notes.push(`dropped an invalid item from ${raw?.source ?? 'unknown source'}`); continue; }
  const item = { ...raw, currencies: [...new Set(raw.currencies)], language: raw.language || 'en', publishedAtKind: raw.publishedAtKind || 'official' };
  item.publishedAt = new Date(item.publishedAt).toISOString();
  const before = prevById.get(item.id);
  if (item.publishedAtKind === 'observed' && before) item.publishedAt = before.publishedAt;
  fresh.set(item.id, item);
}

const translated = await translateItems([...fresh.values()], process.env, (m) => notes.push(m));
const merged = new Map(prevById);
for (const item of translated) merged.set(item.id, item);

const items = [...merged.values()]
  .filter((i) => i.language === 'en')
  .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.id.localeCompare(b.id))
  .slice(0, LIMIT);

const feed = {
  generatedAt: new Date().toISOString(),
  note: 'Headlines, summaries and figures come from the named official sources and link back to them. Not investment advice.',
  count: items.length,
  sources: status,
  items,
};

const tally = (key) => items.reduce((m, i) => ((m[i[key]] = (m[i[key]] || 0) + 1), m), {});
console.log(`items: ${items.length} (new this run: ${[...fresh.keys()].filter((id) => !prevById.has(id)).length})`);
console.log('impact:', JSON.stringify(tally('impact')), ' region:', JSON.stringify(tally('region')));
for (const s of status) console.log(`  ${s.status.padEnd(5)} ${s.id}${s.items !== undefined ? ` (${s.items} items)` : ''}${s.note ? `  ${s.note}` : ''}`);
for (const n of notes.filter((n) => !status.some((s) => s.note && s.note.includes(n)))) console.log('  note:', n);

if (args.has('--dry')) console.log('dry run: nothing written');
else {
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, `${JSON.stringify(feed, null, 1)}\n`);
  console.log(`wrote ${path.relative(ROOT, OUT)}`);
}
