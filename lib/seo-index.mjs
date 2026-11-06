// Which pages search engines should index. Build-time only (reads the generated data with fs).
//
// A broker review is THIN, and gets noindex (still followed, and still linked from lists), unless it has a rating or at
// least MIN_SECTIONS sections of its own data (confirmed licences, account types, payments, platforms, costs, client
// protection, trading environment, background, promotions, news). It is re-evaluated on every build and on every dev
// request, so a page starts being indexed as soon as the pipeline stores enough. The sitemap leaves thin pages out.
//
// Legacy URLs (/broker/, /prop-firm/, /preview-hero/) are not pages any more: they 301 (public/_redirects).
// /search/ is noindex in its own metadata.

import fs from 'fs';
import path from 'path';
import { reviewPages } from './review-pages.mjs';

const GEN = path.join(process.cwd(), 'app', 'preview-hero', '_data', 'generated');
const CONFIRMED = new Set(['regulated', 'authorised']);
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));


/** Changes whenever the pipeline rewrites the generated data, so dev servers re-evaluate instead of serving a stale cache. */
function dataStamp() {
  try { return `${fs.statSync(path.join(GEN, 'brokers.json')).mtimeMs}|${fs.statSync(path.join(GEN, 'brokers-rich')).mtimeMs}`; } catch { return ''; }
}

let cache = null;
let cacheStamp = '';

function confirmedLicences(rich) {
  const er = rich?.entityRegulations;
  const rows = Array.isArray(er) && er.length > 0
    ? er
    : (Array.isArray(rich?.licenses) ? rich.licenses : []).filter((l) => l && l.regulator && l.entity && typeof l.source === 'string' && l.source);
  return rows.filter((r) => CONFIRMED.has(String(r.status || '').toLowerCase()));
}

const has = (v) => (Array.isArray(v) ? v.length > 0 : v && typeof v === 'object' ? ('value' in v ? has(v.value) : Object.keys(v).length > 0) : !!v);

/** Data sections a review has of its own (stored, sourced). Re-counted on every build, so a page earns its way in. */
export function dataSections(rich) {
  const e = rich?.enrichment || {};
  const a = e.account || {};
  const sections = {
    licences: confirmedLicences(rich).length > 0,
    accounts: has(a.accountTypes) || has(e.accountTypesDetail),
    payments: has(e.payments?.psps) || has(a.depositMethods),
    platforms: has(a.platforms),
    costs: has(e.costs),
    protection: has(e.clientProtection),
    trading: has(e.tradingEnvironment),
    background: has(e.background),
    promotions: has(e.promotions),
    news: has(rich?.news),
  };
  return Object.entries(sections).filter(([, v]) => v).map(([k]) => k);
}

export const MIN_SECTIONS = 3;

function build() {
  const summary = new Map(readJson(path.join(GEN, 'brokers.json')).brokers.map((b) => [b.slug, b]));
  const thin = new Set();
  const why = {};
  for (const slug of reviewPages().brokerPages) {
    let rich = null;
    try { rich = readJson(path.join(GEN, 'brokers-rich', `${slug}.json`)); } catch { /* summary only */ }
    const b = summary.get(slug) || {};
    const rated = (typeof b.rating === 'number' && b.rating > 0) || (typeof rich?.rating === 'number' && rich.rating > 0);
    const sections = dataSections(rich);
    if (!rated && sections.length < MIN_SECTIONS) { thin.add(slug); why[slug] = sections; }
  }
  return { thinBrokers: thin, sectionsOfThin: why };
}

/** @returns {{ thinBrokers: Set<string> }} */
export function indexRules() {
  const st = dataStamp();
  if (!cache || st !== cacheStamp) { cache = build(); cacheStamp = st; }
  return cache;
}

export const isThinBroker = (slug) => indexRules().thinBrokers.has(slug);

const HIDDEN = new Set(['defunct', 'flagged_scam', 'suspended', 'duplicate', 'unverified-status']);

/** Brokers the /brokers/ list shows (same rule as app/(atlas)/brokers/page.tsx). */
export function listedBrokerCount() {
  const brokers = readJson(path.join(GEN, 'brokers.json')).brokers;
  const pages = new Set(reviewPages().brokerPages);
  return brokers.filter((b) => pages.has(b.slug) && !HIDDEN.has(b.operationalStatus ?? '') && !b.notForex).length;
}

/** "300+" style figure: the count rounded down to the nearest 50 (never claims more than the data holds). */
export function roundedCount(n) {
  return n >= 100 ? `${Math.floor(n / 50) * 50}+` : String(n);
}
