// Which broker and prop-firm review pages exist, and where every other review slug goes.
// Build-time only (reads the generated data with fs). One rule set for generateStaticParams, the sitemap,
// lib/review-routes.json (links in client components) and public/_redirects — see scripts/build-routes.mjs.
//
//  - Broker pages: every slug in the generated summary list or the rich dossiers, except a duplicate whose main
//    review has a page (the duplicate 301s to it). A duplicate whose main has no page keeps its own page and
//    the main slug points at it (ebc-financial-group → ebc-group).
//  - Prop-firm pages: firms with a rating and account sizes that are not duplicates, non-prop-firms,
//    untriaged names or not found. Closed firms keep a page.
//  - Legacy slugs with no page go to Broker Watch when the firm is listed there, else to the list page.

import fs from 'fs';
import path from 'path';

const GEN = path.join(process.cwd(), 'app', 'preview-hero', '_data', 'generated');
const LIB = path.join(process.cwd(), 'lib');
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));

const FIRM_NO_PAGE = new Set(['duplicate', 'not-a-prop-firm', 'unverified-listing', 'not-found']);
// Statuses Broker Watch lists (app/(atlas)/watch/page.tsx).
const WATCH_BROKER = new Set(['ceased', 'not-found', 'flagged_scam', 'unknown', 'acquired', 'rebranded']);
const WATCH_FIRM = new Set(['defunct', 'suspended']);

let cache = null;

function resolveChain(slug, dupOf, pages) {
  let s = slug;
  for (let i = 0; i < 5 && dupOf[s] && !pages.has(s); i++) s = dupOf[s];
  return pages.has(s) ? s : null;
}

function build() {
  /* ---- Brokers ---- */
  const summary = readJson(path.join(GEN, 'brokers.json')).brokers;
  const richDir = path.join(GEN, 'brokers-rich');
  const richSlugs = fs.existsSync(richDir) ? fs.readdirSync(richDir).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)) : [];
  const candidates = new Set([...summary.map((b) => b.slug).filter(Boolean), ...richSlugs]);
  const dupOf = {};
  for (const b of summary) if (b.slug && b.duplicateOf) dupOf[b.slug] = b.duplicateOf;
  for (const s of richSlugs) {
    if (dupOf[s]) continue;
    try { const d = readJson(path.join(richDir, `${s}.json`)).duplicateOf; if (d) dupOf[s] = d; } catch { /* unreadable dossier: no duplicate */ }
  }
  // A duplicate gives way only when its main review is a page that is not itself a duplicate.
  const brokerPages = new Set([...candidates].filter((s) => !(dupOf[s] && candidates.has(dupOf[s]) && !dupOf[dupOf[s]])));
  const brokerAlias = {};
  for (const [dup, main] of Object.entries(dupOf)) {
    if (!brokerPages.has(dup)) { const to = resolveChain(dup, dupOf, brokerPages); if (to) brokerAlias[dup] = to; }
    else if (!candidates.has(main)) brokerAlias[main] = dup; // the main slug has no page; its duplicate is the review
  }

  /* ---- Prop firms ---- */
  const firms = readJson(path.join(GEN, 'prop-firms.json')).propFirms;
  const firmPages = new Set(firms
    .filter((f) => f.rating > 0 && (f.accountSizes?.length ?? 0) > 0 && !FIRM_NO_PAGE.has(f.operationalStatus ?? ''))
    .map((f) => f.slug));
  const firmDupOf = {};
  for (const f of firms) if (f.duplicateOf) firmDupOf[f.slug] = f.duplicateOf;
  const firmAlias = {};
  for (const dup of Object.keys(firmDupOf)) {
    if (firmPages.has(dup)) continue;
    const to = resolveChain(dup, firmDupOf, firmPages);
    if (to) firmAlias[dup] = to;
  }

  /* ---- Legacy slugs (old /broker/ and /prop-firm/ reviews) ---- */
  const curated = readJson(path.join(LIB, 'brokers-data.json'));
  const legacyBrokers = {};
  for (const b of curated) {
    const to = brokerPages.has(b.slug) ? b.slug : brokerAlias[b.slug];
    legacyBrokers[b.slug] = to
      ? `/brokers/${to}/`
      : WATCH_BROKER.has(b.operationalStatus ?? '') || b.notOnboarding ? '/watch/' : '/brokers/';
  }
  const curatedFirms = readJson(path.join(LIB, 'propfirms-data.json'));
  const legacyFirms = {};
  for (const f of curatedFirms) {
    if (FIRM_NO_PAGE.has(f.operationalStatus ?? '')) continue; // never had a legacy page
    const to = firmPages.has(f.slug) ? f.slug : firmAlias[f.slug];
    legacyFirms[f.slug] = to ? `/prop-firms/${to}/` : WATCH_FIRM.has(f.operationalStatus ?? '') ? '/watch/' : '/prop-firms/';
  }

  return {
    brokerPages: [...brokerPages].sort(),
    brokerAlias,
    firmPages: [...firmPages].sort(),
    firmAlias,
    legacyBrokers,
    legacyFirms,
  };
}

/** @returns {{ brokerPages: string[], brokerAlias: Record<string,string>, firmPages: string[], firmAlias: Record<string,string>, legacyBrokers: Record<string,string>, legacyFirms: Record<string,string> }} */
export function reviewPages() {
  if (!cache) cache = build();
  return cache;
}
