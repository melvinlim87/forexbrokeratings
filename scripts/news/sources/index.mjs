// Source registry. A source is a module whose default export is
//   { id, name, enabled?(env) -> true | string (the reason it is off), fetchItems(ctx) -> Promise<RawItem[]> }
// RawItem: { id, source, sourceUrl, title, summary, publishedAt, region, currencies, category, impact,
//            language? ('en' by default; anything else goes through the translation step), publishedAtKind? }
// ctx: { env, note(msg), count(sourceId, n) }.
//
// A licensed newswire (for example Jin10, under a licence from Jin10) plugs in without touching this folder: write a
// module with that shape outside the repo, or in a git-ignored scripts/news/private/ folder, and list it in
// NEWS_EXTRA_SOURCES (comma-separated paths from the project root) in .env.local. See licensed.example.mjs.
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import centralBanks from './central-banks.mjs';
import ons from './ons.mjs';
import eurostat from './eurostat.mjs';
import abs from './abs.mjs';
import bls from './bls.mjs';
import fred from './fred.mjs';

export async function loadSources(env, root) {
  const list = [centralBanks, ons, eurostat, abs, bls, fred];
  for (const p of String(env.NEWS_EXTRA_SOURCES || '').split(',').map((s) => s.trim()).filter(Boolean)) {
    const mod = await import(pathToFileURL(path.resolve(root, p)).href);
    list.push(mod.default);
  }
  return list;
}
