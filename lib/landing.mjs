// Data for the SEO landing pages /brokers/regulator/{reg}/ and /brokers/platform/{platform}/.
// Build-time only (reads the generated data with fs). Everything comes from stored, sourced fields:
//  - a broker is listed under a regulator only when a licence for it is register-confirmed (status regulated or
//    authorised, with the register's own source URL), the same rule the review pages use;
//  - a broker is listed under a platform when the broker's profile lists it, and it holds at least one confirmed
//    licence from any regulator, is operating and carries no regulator warning;
//  - a landing page exists only when it has at least MIN_BROKERS such brokers, so no page is thin.

import fs from 'fs';
import path from 'path';
import { reviewPages } from './review-pages.mjs';
import { isThinBroker } from './seo-index.mjs';

export const MIN_BROKERS = 5;
const GEN = path.join(process.cwd(), 'app', 'preview-hero', '_data', 'generated');
const CONFIRMED = new Set(['regulated', 'authorised']);
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));

// Full names of regulators, where the register short name needs spelling out. Names not listed here are used as stored.
const FULL_NAMES = {
  FCA: 'Financial Conduct Authority', ASIC: 'Australian Securities and Investments Commission',
  CySEC: 'Cyprus Securities and Exchange Commission', BaFin: 'Federal Financial Supervisory Authority (BaFin)',
  DFSA: 'Dubai Financial Services Authority', JFSA: 'Japan Financial Services Agency', NFA: 'National Futures Association',
  MAS: 'Monetary Authority of Singapore', FINMA: 'Swiss Financial Market Supervisory Authority',
  CIRO: 'Canadian Investment Regulatory Organization', 'FSA Seychelles': 'Financial Services Authority Seychelles',
  'FSC BVI': 'British Virgin Islands Financial Services Commission', 'FSC Belize': 'Financial Services Commission Belize',
  VFSC: 'Vanuatu Financial Services Commission', 'CMA Kenya': 'Capital Markets Authority of Kenya',
  'SCA (UAE)': 'Securities and Commodities Authority (UAE)', SCB: 'Securities Commission of The Bahamas',
};
const PLATFORM_NAMES = { mt4: 'MetaTrader 4', mt5: 'MetaTrader 5', ctrader: 'cTrader', tradingview: 'TradingView' };
const PLATFORM_KEYS = { MT4: 'mt4', MT5: 'mt5', cTrader: 'ctrader', TradingView: 'tradingview' };

export const slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');


const ISO = { GB: 'United Kingdom', ZA: 'South Africa', SC: 'Seychelles', KM: 'Comoros', AU: 'Australia', CY: 'Cyprus', AE: 'United Arab Emirates', US: 'United States', DE: 'Germany', JP: 'Japan', CA: 'Canada', SG: 'Singapore', CH: 'Switzerland', KE: 'Kenya', BS: 'Bahamas', VU: 'Vanuatu', BZ: 'Belize', VG: 'British Virgin Islands', MU: 'Mauritius', MT: 'Malta', IE: 'Ireland' };
export const countryName = (c) => { const t = String(c || '').replace(/\s*\(.*\)\s*$/, '').trim(); return ISO[t] || t; };

const PAY = [
  ['skrill', 'Skrill', /skrill/i], ['neteller', 'Neteller', /neteller/i], ['paypal', 'PayPal', /paypal/i],
  ['crypto', 'Crypto', /crypto|bitcoin|\bbtc\b|usdt|binance/i], ['bank-wire', 'Bank wire', /bank transfer|bank wire|wire transfer|\bwire\b/i],
];
const factVal = (f) => (f && typeof f === 'object' && 'value' in f ? f : null);

/** Sourced feature facts for one broker; every entry names the source it came from. */
function factsOf(rich, summary) {
  const e = rich.enrichment || {};
  const te = e.tradingEnvironment || {};
  const out = { payments: {}, islamic: null, copy: null, ecn: null, lowDeposit: null };
  const methods = [];
  for (const f of [factVal(e.payments?.psps), factVal(e.account?.depositMethods)]) {
    if (f && Array.isArray(f.value)) methods.push({ list: f.value.map(String), source: f.source || null });
  }
  for (const [slug, label, re] of PAY) {
    const hit = methods.find((m) => m.list.some((x) => re.test(x)));
    if (hit) out.payments[slug] = { label, source: hit.source };
  }
  const isl = factVal(te.islamicAccount);
  if (isl && isl.value === true) out.islamic = { source: isl.source || null };
  const cp = factVal(te.copyTrading);
  if (cp && typeof cp.value === 'string' && !/^\s*(no|not)\b/i.test(cp.value)) out.copy = { detail: cp.value, source: cp.source || null };
  const at = factVal(e.account?.accountTypes);
  const ex = factVal(te.executionModel);
  const names = Array.isArray(at?.value) ? at.value.map((x) => String(x?.name ?? x)) : [];
  const rawName = names.find((n) => /\b(raw|ecn)\b/i.test(n));
  if (rawName) out.ecn = { detail: `Account: ${rawName}`, source: at.source || null };
  else if (ex && typeof ex.value === 'string' && /\becn\b/i.test(ex.value)) out.ecn = { detail: 'ECN execution stated', source: ex.source || null };
  if (typeof summary.minDeposit === 'number' && summary.minDeposit > 0 && summary.minDeposit <= 50) out.lowDeposit = { detail: `$${summary.minDeposit}`, source: null };
  return out;
}


/** Changes whenever the pipeline rewrites the generated data, so dev servers re-evaluate instead of serving a stale cache. */
function dataStamp() {
  try { return `${fs.statSync(path.join(GEN, 'brokers.json')).mtimeMs}|${fs.statSync(path.join(GEN, 'brokers-rich')).mtimeMs}`; } catch { return ''; }
}

let cache = null;
let cacheStamp = '';

function build() {
  const summary = new Map(readJson(path.join(GEN, 'brokers.json')).brokers.map((b) => [b.slug, b]));
  const brokers = [];
  for (const slug of reviewPages().brokerPages) {
    const b = summary.get(slug);
    if (!b || b.duplicateOf || b.notForex || isThinBroker(slug)) continue;
    let rich;
    try { rich = readJson(path.join(GEN, 'brokers-rich', `${slug}.json`)); } catch { continue; }
    const status = rich.operationalStatus ?? b.operationalStatus ?? b.verification?.status;
    if (status !== 'operating') continue;
    if (Array.isArray(rich.regulatoryWarnings) && rich.regulatoryWarnings.length > 0) continue;
    const licences = (Array.isArray(rich.entityRegulations) ? rich.entityRegulations : [])
      .filter((e) => e && CONFIRMED.has(String(e.status || '').toLowerCase()) && e.regulator && e.source)
      .map((e) => ({
        regulator: String(e.regulator).trim(), entity: e.name || null, number: e.licenseNumber || null,
        country: e.country || null, source: e.source, checkedAt: e.checkedAt || null, protection: e.depositProtection || null,
      }));
    if (licences.length === 0) continue;
    const rating = typeof b.rating === 'number' && b.rating > 0 ? b.rating : typeof rich.rating === 'number' && rich.rating > 0 ? rich.rating : null;
    const facts = factsOf(rich, b);
    const maxRebate = Array.isArray(b.rebateRates) && b.rebateRates.length
      ? Math.max(...b.rebateRates.map((x) => Number(x.ratePerLot) || 0))
      : 0;
    const avgSpreadEurUsd = typeof rich.avgSpreadEurUsd === 'number' ? rich.avgSpreadEurUsd
      : typeof rich.tradingEnvironment?.avgSpreadEurUsd === 'number' ? rich.tradingEnvironment.avgSpreadEurUsd
      : null;
    const commissionRt = typeof rich.commissionRt === 'number' ? rich.commissionRt
      : typeof rich.tradingEnvironment?.commissionRt === 'number' ? rich.tradingEnvironment.commissionRt
      : null;
    const executionType = typeof rich.executionType === 'string' ? rich.executionType
      : typeof rich.tradingEnvironment?.executionModel === 'string' ? rich.tradingEnvironment.executionModel
      : null;
    brokers.push({
      slug, name: b.name, logo: b.logo || null, logoTile: b.logoTile || null,
      facts, rating, minDeposit: typeof b.minDeposit === 'number' && b.minDeposit >= 0 ? b.minDeposit : null,
      platforms: Array.isArray(b.platforms) ? b.platforms : [], licences, rank: typeof b.popularityRank === 'number' ? b.popularityRank : 999,
      lastVerified: b.lastVerified || null,
      founded: b.founded || null, headquarters: b.headquarters || null,
      accountTypes: Array.isArray(b.accountTypes) ? b.accountTypes : [],
      avgSpreadEurUsd, commissionRt, executionType, maxRebate: maxRebate > 0 ? maxRebate : null,
    });
  }
  brokers.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1) || a.rank - b.rank || a.name.localeCompare(b.name));

  const regs = new Map();
  for (const b of brokers) {
    for (const reg of new Set(b.licences.map((l) => l.regulator))) {
      const slug = slugify(reg);
      if (!regs.has(slug)) regs.set(slug, { slug, short: reg, full: FULL_NAMES[reg] || reg, country: null, brokers: [] });
      const r = regs.get(slug);
      r.brokers.push({ ...b, licences: b.licences.filter((l) => l.regulator === reg) });
      r.country ||= b.licences.find((l) => l.regulator === reg)?.country ?? null;
    }
  }
  const plats = new Map();
  for (const b of brokers) {
    for (const p of new Set(b.platforms)) {
      const key = PLATFORM_KEYS[p];
      if (!key) continue;
      if (!plats.has(key)) plats.set(key, { slug: key, name: PLATFORM_NAMES[key], brokers: [] });
      plats.get(key).brokers.push(b);
    }
  }
  const fam = (test) => {
    const m = new Map();
    for (const b of brokers) for (const k of test(b)) {
      if (!m.has(k.slug)) m.set(k.slug, { slug: k.slug, name: k.name, brokers: [] });
      m.get(k.slug).brokers.push({ ...b, detail: k.detail ?? null, detailSource: k.source ?? null });
    }
    return m;
  };
  const countries = fam((b) => {
    const seen = new Map();
    for (const l of b.licences) { const n = countryName(l.country); if (n && !seen.has(n)) seen.set(n, { slug: slugify(n), name: n, detail: `${l.entity ?? 'Entity'} (${l.regulator})`, source: l.source }); }
    return [...seen.values()];
  });
  const payments = fam((b) => PAY.filter(([slug]) => b.facts.payments[slug]).map(([slug, label]) => ({ slug, name: label, detail: 'Listed as a deposit method', source: b.facts.payments[slug].source })));
  const FEATURES = [
    ['islamic-accounts', 'Islamic (swap-free) accounts', (b) => b.facts.islamic && { detail: 'Islamic account stated', source: b.facts.islamic.source }],
    ['copy-trading', 'Copy trading', (b) => b.facts.copy && { detail: b.facts.copy.detail.slice(0, 140), source: b.facts.copy.source }],
    ['ecn-raw-spread-accounts', 'ECN and raw-spread accounts', (b) => b.facts.ecn],
    ['low-minimum-deposit', 'Minimum deposit of $50 or less', (b) => b.facts.lowDeposit],
  ];
  const features = fam((b) => FEATURES.flatMap(([slug, name, get]) => { const f = get(b); return f ? [{ slug, name, detail: f.detail, source: f.source }] : []; }));
  const enough = (m) => [...m.values()].filter((x) => x.brokers.length >= MIN_BROKERS).sort((a, b) => b.brokers.length - a.brokers.length);
  return { regulators: enough(regs), platforms: enough(plats), countries: enough(countries), payments: enough(payments), features: enough(features), eligibleBrokers: brokers.length, all: brokers };
}

/** @returns {{ regulators: any[], platforms: any[], countries: any[], payments: any[], features: any[], eligibleBrokers: number, all: any[] }} */
export function landingData() {
  const st = dataStamp();
  if (!cache || st !== cacheStamp) { cache = build(); cacheStamp = st; }
  return cache;
}

/** The `n` highest-rated operating, licence-confirmed brokers, for ItemList data on /brokers/. */
export function topBrokers(n = 20) {
  return landingData().all.slice(0, n).map((b) => ({ slug: b.slug, name: b.name }));
}

/**
 * The most popular `n` eligible brokers (lowest popularityRank) and every pair of them, for /compare/{a}-vs-{b}/.
 * The slug order inside a pair is alphabetical, so each pair has one URL.
 */
export function comparePairs(n = 15) {
  const all = landingData().all;
  const byRating = all.slice(0, n);
  const byRank = [...all].sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name)).slice(0, n);
  const seen = new Set();
  const top = [];
  for (const b of [...byRating, ...byRank]) {
    if (!seen.has(b.slug)) {
      seen.add(b.slug);
      top.push(b);
    }
  }
  const pairs = [];
  for (let i = 0; i < top.length; i++) for (let j = i + 1; j < top.length; j++) {
    const [a, b] = [top[i], top[j]].sort((x, y) => x.slug.localeCompare(y.slug));
    pairs.push({ slug: `${a.slug}-vs-${b.slug}`, a, b, thin: a.rating === null || b.rating === null });
  }
  return { top, pairs };
}
