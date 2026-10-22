/**
 * Atlas AI: conversational answers about brokers, prop firms, licences, promotions and cashback,
 * grounded in our verified registry through tool calls. Shared by the Netlify function
 * (netlify/functions/atlas-ai.mjs) and the local dev server (scripts/atlas-ai-dev.mjs).
 *
 * Access tiers (all limits are env-configurable):
 *   guest   identified by a salted hash of the IP     ATLAS_GUEST_DAILY (3)  ATLAS_GUEST_PER_MIN (2)
 *   member  verified Supabase session                 ATLAS_MEMBER_DAILY (30) ATLAS_MEMBER_PER_MIN (6)
 *   global  circuit breaker across all users           ATLAS_GLOBAL_DAILY (3000)
 * Counters live in Upstash Redis when UPSTASH_REDIS_REST_URL/TOKEN are set, otherwise in memory
 * (fine for local dev, not for production: serverless instances don't share memory).
 *
 * Model: ATLAS_AI_MODEL (default claude-opus-5-5; claude-haiku-5-5 is far cheaper for volume) through the
 * official Anthropic SDK (ANTHROPIC_API_KEY), effort ATLAS_AI_EFFORT (default low), with server-side refusal
 * fallbacks on models that support them.
 * Without a key the endpoint answers 503 { error: 'ai-offline' } and the client falls back to the
 * instant registry engine.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import Anthropic from '@anthropic-ai/sdk';
import { checkSite } from '../../lib/site-check.mjs';

const env = (k, d) => (process.env[k] === undefined || process.env[k] === '' ? d : process.env[k]);
const num = (k, d) => Number(env(k, d));

/* ------------------------------------------------------------------ */
/* Data                                                                 */
/* ------------------------------------------------------------------ */
let DATA = null;
function findRoot() {
  const base = env('ATLAS_DATA_ROOT', process.cwd());
  for (const r of [base, path.join(base, 'forexbrokeratings'), path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')]) {
    if (fs.existsSync(path.join(r, 'public/atlas-index.json'))) return r;
  }
  throw new Error('atlas data not found');
}
const readJson = (root, p, fallback) => { try { return JSON.parse(fs.readFileSync(path.join(root, p), 'utf8')); } catch { return fallback; } };
const norm = (s) => ` ${String(s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, ' ').trim()} `;
const MANUAL = {
  forextime: 'fxtm', hotforex: 'hfm', 'hot forex': 'hfm', admiral: 'admirals', 'admiral markets': 'admirals', ibkr: 'interactive-brokers',
  ic: 'ic-markets', 'ic markets': 'ic-markets', 'forex com': 'forex-com', saxo: 'saxo-bank', octa: 'octafx', elev8: 'octafx',
  '5ers': 'the5ers', 'the 5ers': 'the5ers', 'funding pips': 'fundingpips', 'funded next': 'fundednext', apex: 'apex-trader-funding',
  'blue guardian': 'blueguardian', cti: 'citytradersimperium', e8: 'e8-markets', lmax: 'lmax-exchange', hantec: 'hantec-markets',
  'city index': 'city-index', 'stonex trading': 'city-index', 'capital com': 'capital-com', 'trading 212': 'trading-212',
};
export function loadData() {
  if (DATA) return DATA;
  const root = findRoot();
  const idx = readJson(root, 'public/atlas-index.json', { brokers: [], props: [], regs: [], watch: [] });
  const curated = readJson(root, 'lib/brokers-data.json', []);
  const risk = readJson(root, 'lib/risk-report.json', { brokers: [] });
  const offers = readJson(root, 'lib/live-offers.json', { brokers: [], props: [] });
  const domains = readJson(root, 'public/domain-index.json', { official: {}, clones: {}, flagged: {}, firms: {} });
  // Which review pages exist and where duplicate slugs go (scripts/build-routes.mjs).
  const routes = readJson(root, 'lib/review-routes.json', null);
  const brokers = new Map(idx.brokers.filter((b) => b.st !== 'dup').map((b) => [b.s, b]));
  const props = new Map(idx.props.map((p) => [p.s, p]));
  const aliases = [];
  const add = (a, kind, slug, w) => { const k = norm(a); if (k.trim().length >= 2) aliases.push({ k, kind, slug, w }); };
  for (const b of brokers.values()) { const w = (b.cur ? 2 : 1) + b.r / 10; add(b.n, 'broker', b.s, w); add(b.s.replace(/-/g, ' '), 'broker', b.s, w); }
  for (const p of props.values()) { add(p.n, 'prop', p.s, 2 + p.r / 10); add(p.s.replace(/-/g, ' '), 'prop', p.s, 2 + p.r / 10); }
  for (const [a, s] of Object.entries(MANUAL)) add(a, props.has(s) ? 'prop' : 'broker', s, 5);
  aliases.sort((a, b) => b.k.length - a.k.length || b.w - a.w);
  DATA = {
    idx, brokers, props, aliases,
    curated: new Map(curated.map((c) => [c.slug, c])),
    risk: new Map((risk.brokers || []).map((r) => [r.slug, r])),
    brokerOffers: new Map((offers.brokers || []).map((o) => [o.slug, o])),
    propOffers: new Map((offers.props || []).map((o) => [o.slug, o])),
    offersCheckedAt: offers.checkedAt,
    domains,
    routes: routes && { brokers: new Set(routes.brokers), firms: new Set(routes.firms), brokerAlias: routes.brokerAlias || {}, firmAlias: routes.firmAlias || {} },
  };
  return DATA;
}

function resolve(name, kind) {
  const D = loadData();
  const q = norm(name);
  const pool = D.aliases.filter((a) => !kind || a.kind === kind);
  const hit = pool.find((a) => a.k === q) || pool.find((a) => q.includes(a.k)) || pool.find((a) => a.k.startsWith(q.trimEnd()));
  return hit ? { kind: hit.kind, slug: hit.slug } : null;
}

/* ------------------------------------------------------------------ */
/* Tools                                                                */
/* ------------------------------------------------------------------ */
const STATUS_TEXT = { ok: 'operating', warn: 'regulator warning, not recommended', closed: 'no longer operating', changing: 'operating, ownership or brand changing', unknown: 'status could not be confirmed', stock: 'stock broker, not a forex broker' };
// Review URLs (data-validation/URL_STRUCTURE_2026-10-16.md): duplicates go to the main review, and a firm with no
// review page gets null, so answers never link to a page that doesn't exist.
function routeTo(kind, slug) {
  const r = loadData().routes;
  const base = kind === 'broker' ? '/brokers/' : '/prop-firms/';
  if (!r) return `${base}${slug}/`;
  const s = (kind === 'broker' ? r.brokerAlias : r.firmAlias)[slug] ?? slug;
  return (kind === 'broker' ? r.brokers : r.firms).has(s) ? `${base}${s}/` : null;
}
const reviewPath = (slug) => routeTo('broker', slug);
const firmPath = (slug) => routeTo('prop', slug);
const clip = (s, n) => { const t = String(s || '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1)}…` : t; };
const flagged = (b) => b.rk && (b.rk[0] === 'avoid' || b.rk[0] === 'high-risk');

function brokerSummary(b) {
  return {
    name: b.n, slug: b.s, review: reviewPath(b.s), rating: b.r, status: STATUS_TEXT[b.st] || b.st,
    safety_verdict: b.rk ? b.rk[0] : null,
    confirmed_licences: (b.lc || []).map(([r, n]) => `${r} ${n}`.trim()).slice(0, 6),
    min_deposit_usd: b.md, platforms: (b.pf || []).slice(0, 6),
    eurusd_avg_spread_pips: b.sp ?? null, commission_round_turn_usd: b.cm ?? null,
    indicative_rebate_usd_per_lot: flagged(b) ? null : b.cb ?? null,
  };
}

const TOOLS = [
  {
    name: 'get_broker',
    description: 'Full verified record for one forex/CFD broker: status, our rating, licences (confirmed, claimed, lost) with numbers, regulator warnings, clone-site alerts, our forensic safety verdict with dated evidence, Trustpilot, costs, platforms, indicative cashback per account and live promotions. Call this before saying anything specific about a broker.',
    input_schema: { type: 'object', properties: { name: { type: 'string', description: 'Broker name or slug, e.g. "IC Markets"' } }, required: ['name'] },
  },
  {
    name: 'search_brokers',
    description: 'Find brokers matching filters, ranked. Use for "best/cheapest/safest broker for X" or "brokers regulated by Y". Only brokers that are operating and not flagged by our safety check are returned unless include_flagged is true.',
    input_schema: {
      type: 'object',
      properties: {
        regulator: { type: 'string', description: 'e.g. FCA, ASIC, CySEC, FSCA, DFSA, MAS, FSA Seychelles' },
        confirmed_only: { type: 'boolean', description: 'Only count licences we confirmed on a register or legal page' },
        platform: { type: 'string', description: 'MT4, MT5, cTrader or TradingView' },
        max_min_deposit_usd: { type: 'number' },
        sort: { type: 'string', enum: ['rating', 'lowest_cost', 'highest_rebate'] },
        include_flagged: { type: 'boolean' },
        limit: { type: 'number', description: 'Max results, default 8' },
      },
    },
  },
  {
    name: 'get_prop_firm',
    description: 'Verified record for one prop trading firm: status, rating, evaluation model, prices by account size from the firm\'s own site (list price and price with a live code), profit split, markets and live codes or sales.',
    input_schema: { type: 'object', properties: { name: { type: 'string' } }, required: ['name'] },
  },
  {
    name: 'search_prop_firms',
    description: 'Prop firms with verified prices, optionally for one account size and model, sorted by price or rating.',
    input_schema: {
      type: 'object',
      properties: {
        account_size: { type: 'number', description: 'e.g. 100000' },
        model: { type: 'string', enum: ['1-step', '2-step', 'instant', 'subscription', 'any'] },
        futures: { type: 'boolean' },
        sort: { type: 'string', enum: ['price', 'rating'] },
        limit: { type: 'number' },
      },
    },
  },
  {
    name: 'list_promotions',
    description: 'Live promotions seen on firms\' own sites on the check date: broker offers (with eligibility, end date, catch) or prop-firm codes.',
    input_schema: { type: 'object', properties: { kind: { type: 'string', enum: ['broker', 'prop'] }, name: { type: 'string', description: 'Optional firm name' } }, required: ['kind'] },
  },
  {
    name: 'compute_cashback',
    description: 'Indicative monthly and yearly cashback for a broker, account type and monthly volume in standard lots.',
    input_schema: { type: 'object', properties: { broker: { type: 'string' }, lots_per_month: { type: 'number' }, account: { type: 'string' } }, required: ['broker', 'lots_per_month'] },
  },
  {
    name: 'check_website',
    description: 'Check whether a website or domain is a firm\'s confirmed official site, a clone a regulator named, a domain from our safety evidence, a site on a regulator\'s own warning list (FCA, ASIC, CONSOB), a look-alike of a known firm, or unknown. Use whenever the user mentions a URL or domain.',
    input_schema: { type: 'object', properties: { url: { type: 'string', description: 'URL or domain, e.g. pepperstone-trade.com' } }, required: ['url'] },
  },
  {
    name: 'recent_changes',
    description: 'What changed this year: closures, take-overs, licence withdrawals and regulator alerts, plus prop firms that closed.',
    input_schema: { type: 'object', properties: {} },
  },
];

function runTool(name, input, touched) {
  const D = loadData();
  switch (name) {
    case 'get_broker': {
      const r = resolve(input.name, 'broker');
      const b = r && D.brokers.get(r.slug);
      if (!b) return { found: false, note: `No broker called "${input.name}" in the registry.` };
      touched.add(`broker:${b.s}`);
      const c = D.curated.get(b.s);
      const rk = D.risk.get(b.s);
      const off = D.brokerOffers.get(b.s);
      return {
        ...brokerSummary(b),
        status_note: clip(c?.statusNote || b.note, 360) || null,
        claimed_not_confirmed: (b.lu || []).map(([r, n]) => `${r} ${n}`.trim()),
        lost_licences: (b.lx || []).map(([r, n, s]) => `${r} ${n} (${s})`),
        regulator_warnings: b.wc || 0, clone_site_alerts: b.cc || 0, first_warning: b.w1 || null,
        safety_check: rk ? { verdict: rk.severity, why: rk.one, evidence: (rk.evidence || []).slice(0, 3).map((e) => ({ date: e.date, type: e.type, summary: clip(e.summary, 220), source: e.source })) } : null,
        trustpilot: b.tp ? { rating: b.tp[0], reviews: b.tp[1] } : null,
        founded: b.f || null, headquarters: b.hq || null, best_for: b.best || null, leverage: b.lev || null, execution: b.ex || null,
        cashback_by_account: flagged(b) ? 'Not offered: flagged by our safety check' : (b.rr || []).map(([a, v]) => ({ account: a, usd_per_lot: v })),
        promotions: off ? off.promos.slice(0, 4).map((p) => ({ title: p.title, type: p.type, who_can_claim: clip(p.eligibility, 160), ends: p.until || 'no end date stated', catch: clip(p.terms, 160), source: p.source })) : [],
        promotions_checked: D.offersCheckedAt,
      };
    }
    case 'search_brokers': {
      const REG = (s) => String(s || '').toLowerCase();
      let list = [...D.brokers.values()].filter((b) => b.st === 'ok' || b.st === 'changing');
      if (!input.include_flagged) list = list.filter((b) => !flagged(b));
      if (input.regulator) {
        const want = REG(input.regulator).replace(/[^a-z]/g, '');
        const has = (arr) => (arr || []).some(([r]) => REG(r).replace(/[^a-z]/g, '').includes(want));
        list = list.filter((b) => has(b.lc) || (!input.confirmed_only && (has(b.lu) || (b.rg || []).some((r) => REG(r).replace(/[^a-z]/g, '').includes(want)))));
      }
      if (input.platform) list = list.filter((b) => (b.pf || []).some((p) => REG(p).includes(REG(input.platform))));
      if (typeof input.max_min_deposit_usd === 'number') list = list.filter((b) => (b.md ?? 0) <= input.max_min_deposit_usd);
      const cost = (b) => (typeof b.sp === 'number' ? b.sp * 10 + (b.cm || 0) : Infinity);
      if (input.sort === 'lowest_cost') list = list.filter((b) => cost(b) !== Infinity).sort((a, b) => cost(a) - cost(b));
      else if (input.sort === 'highest_rebate') list = list.filter((b) => b.cb).sort((a, b) => b.cb - a.cb);
      else list.sort((a, b) => b.r - a.r);
      const out = list.slice(0, Math.min(input.limit || 8, 12));
      out.forEach((b) => touched.add(`broker:${b.s}`));
      return { matches: list.length, results: out.map(brokerSummary) };
    }
    case 'get_prop_firm': {
      const r = resolve(input.name, 'prop');
      const p = r && D.props.get(r.slug);
      if (!p) return { found: false, note: `No prop firm called "${input.name}" in the registry.` };
      touched.add(`prop:${p.s}`);
      const off = D.propOffers.get(p.s);
      return {
        name: p.n, slug: p.s, review: firmPath(p.s), rating: p.r, status: STATUS_TEXT[p.st] || p.st, model: p.model, program_priced: p.prog || null,
        currency: p.cur || 'USD', billed: p.per === 'month' ? 'monthly' : 'one-off',
        prices: p.px ? Object.entries(p.px).map(([size, [list, code]]) => ({ size: Number(size), list_price: list, price_with_live_code: code })) : 'not verified',
        code_applied_to_prices: p.code ? { code: p.code[0], discount: p.code[1] } : null,
        profit_split: p.split || null, markets: p.asset || null, founded: p.f || null, headquarters: p.hq || null,
        live_codes: off ? off.codes.map((c) => ({ code: c.code, discount: c.discount, applies_to: c.appliesTo || 'not stated', ends: c.until || 'no end date stated', source: c.source })) : [],
        sales: off ? off.sales : [],
      };
    }
    case 'search_prop_firms': {
      let list = [...D.props.values()].filter((p) => p.st === 'ok' && p.v && p.px);
      if (input.model && input.model !== 'any') list = list.filter((p) => p.model === input.model);
      if (input.futures) list = list.filter((p) => /futures/i.test(p.asset || ''));
      const size = input.account_size ? String(input.account_size) : null;
      if (size) list = list.filter((p) => p.px[size]);
      const price = (p) => (size ? p.px[size][1] : Math.min(...Object.values(p.px).map((v) => v[1])));
      list.sort((a, b) => (input.sort === 'rating' ? b.r - a.r : price(a) - price(b)));
      const out = list.slice(0, Math.min(input.limit || 8, 12));
      out.forEach((p) => touched.add(`prop:${p.s}`));
      return { matches: list.length, size: size ? Number(size) : 'smallest available', results: out.map((p) => ({ name: p.n, review: firmPath(p.s), rating: p.r, model: p.model, currency: p.cur || 'USD', billed: p.per === 'month' ? 'monthly' : 'one-off', price: price(p), code: p.code ? p.code[0] : null })) };
    }
    case 'list_promotions': {
      if (input.kind === 'prop') {
        let firms = [...D.propOffers.values()].filter((f) => f.codes.length);
        if (input.name) { const r = resolve(input.name, 'prop'); firms = firms.filter((f) => f.slug === r?.slug); }
        firms.forEach((f) => touched.add(`prop:${f.slug}`));
        return { checked: D.offersCheckedAt, firms: firms.slice(0, 12).map((f) => ({ name: f.name, review: firmPath(f.slug), codes: f.codes.map((c) => ({ code: c.code, discount: c.discount, ends: c.until || 'no end date stated' })) })) };
      }
      let list = [...D.brokerOffers.values()];
      if (input.name) { const r = resolve(input.name, 'broker'); list = list.filter((o) => o.slug === r?.slug); }
      list = list.filter((o) => !flagged(D.brokers.get(o.slug) || {}));
      list.forEach((o) => touched.add(`broker:${o.slug}`));
      return { checked: D.offersCheckedAt, note: 'EU, UK and Australian regulated entities cannot offer deposit bonuses.', brokers: list.slice(0, 10).map((o) => ({ name: o.name, review: reviewPath(o.slug), offers: o.promos.slice(0, 3).map((p) => ({ title: p.title, type: p.type, who_can_claim: clip(p.eligibility, 140), ends: p.until || 'no end date stated' })) })) };
    }
    case 'compute_cashback': {
      const r = resolve(input.broker, 'broker');
      const b = r && D.brokers.get(r.slug);
      if (!b) return { found: false };
      touched.add(`broker:${b.s}`);
      if (flagged(b)) return { offered: false, reason: `Cashback is not offered on ${b.n}: our safety check rates it ${b.rk[0]}.` };
      const accounts = (b.rr && b.rr.length ? b.rr : b.cb ? [['Standard', b.cb]] : []);
      if (!accounts.length) return { offered: false, reason: `No rebate rate on file for ${b.n}.` };
      const pick = accounts.find(([a]) => input.account && a.toLowerCase().includes(String(input.account).toLowerCase())) || accounts.reduce((m, x) => (x[1] > m[1] ? x : m));
      const lots = Math.max(0, Number(input.lots_per_month) || 0);
      return { broker: b.n, review: reviewPath(b.s), account: pick[0], usd_per_lot: pick[1], lots_per_month: lots, monthly_usd: Math.round(pick[1] * lots * 100) / 100, yearly_usd: Math.round(pick[1] * lots * 12), note: 'Indicative until confirmed in the member\'s account.' };
    }
    case 'check_website': {
      const r = checkSite(D.domains, input.url);
      if (r.firm) touched.add(`${r.firm.kind === 'prop' ? 'prop' : 'broker'}:${r.firm.slug}`);
      const MEANING = {
        official: 'Confirmed official site of this firm. The firm\'s own status and safety verdict still apply. Any notices are regulator warnings about this site in a country where the firm is not authorised: mention them with the regulator and date.',
        clone: r.basis === 'brand'
          ? 'A regulator put this domain on its warning list and it uses the firm\'s name, but it is not one of the firm\'s confirmed sites. Tell the user not to use it, give the real domain and the regulator\'s warning link.'
          : 'A regulator named this domain as impersonating the firm. Tell the user not to use it and give the real domain.',
        flagged: 'Named in a regulator warning or our safety evidence.',
        warning: 'On a regulator\'s own warning list (see warnings: regulator, date, link). Tell the user not to deposit, cite the regulator and date, and give the link. If a firm is attached, the domain only uses or resembles that firm\'s name: do not say it is that firm\'s site.',
        lookalike: 'Not a confirmed domain of this firm: it uses or closely misspells the firm\'s name. Treat as a possible clone.',
        unknown: 'Not in our registry. That does not make it safe: tell the user to check the regulator\'s register.',
        invalid: 'Not a readable web address.',
      };
      return { ...r, meaning: MEANING[r.verdict] };
    }
    case 'recent_changes': {
      const closedProps = [...D.props.values()].filter((p) => p.st === 'closed' || p.st === 'changing').map((p) => p.n);
      return { broker_events: D.idx.watch.slice(0, 12).map((w) => ({ name: w.name, when: w.when || 'alert', what: w.headline, review: reviewPath(w.slug) })), prop_firms_closed: closedProps.slice(0, 15) };
    }
    default:
      return { error: `unknown tool ${name}` };
  }
}

/* ------------------------------------------------------------------ */
/* Identity and limits                                                  */
/* ------------------------------------------------------------------ */
const b64url = (s) => Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
const verified = new Map(); // token -> { sub, email, until }
async function verifyMember(token) {
  if (!token) return null;
  const hit = verified.get(token);
  if (hit && hit.until > Date.now()) return hit;
  const secret = env('SUPABASE_JWT_SECRET', '');
  let claims = null;
  const [h, p, s] = token.split('.');
  if (secret && h && p && s) {
    const header = JSON.parse(b64url(h).toString('utf8'));
    if (header.alg === 'HS256') {
      const sig = crypto.createHmac('sha256', secret).update(`${h}.${p}`).digest();
      const given = b64url(s);
      if (sig.length === given.length && crypto.timingSafeEqual(sig, given)) claims = JSON.parse(b64url(p).toString('utf8'));
    }
  }
  if (!claims && env('SUPABASE_URL', '') && env('SUPABASE_ANON_KEY', '')) {
    // Asymmetric signing keys or no secret configured: ask Supabase who this is.
    const r = await fetch(`${env('SUPABASE_URL')}/auth/v1/user`, { headers: { apikey: env('SUPABASE_ANON_KEY'), authorization: `Bearer ${token}` } }).catch(() => null);
    if (r && r.ok) { const u = await r.json(); claims = { sub: u.id, email: u.email, exp: Math.floor(Date.now() / 1000) + 300 }; }
  }
  if (!claims || !claims.sub || (claims.exp && claims.exp * 1000 < Date.now())) return null;
  const m = { sub: claims.sub, email: claims.email, until: Math.min(Date.now() + 5 * 60_000, (claims.exp || 0) * 1000 || Infinity) };
  verified.set(token, m);
  return m;
}

const memory = new Map(); // key -> { n, exp }
async function incr(key, ttl) {
  const url = env('UPSTASH_REDIS_REST_URL', '');
  const tok = env('UPSTASH_REDIS_REST_TOKEN', '');
  if (url && tok) {
    const r = await fetch(`${url}/pipeline`, { method: 'POST', headers: { authorization: `Bearer ${tok}`, 'content-type': 'application/json' }, body: JSON.stringify([['INCR', key], ['EXPIRE', key, String(ttl), 'NX']]) });
    const j = await r.json();
    return Number(j?.[0]?.result || 0);
  }
  const now = Date.now();
  const cur = memory.get(key);
  if (!cur || cur.exp < now) { memory.set(key, { n: 1, exp: now + ttl * 1000 }); return 1; }
  cur.n += 1;
  return cur.n;
}
async function peek(key) {
  const url = env('UPSTASH_REDIS_REST_URL', '');
  const tok = env('UPSTASH_REDIS_REST_TOKEN', '');
  if (url && tok) {
    const r = await fetch(`${url}/get/${encodeURIComponent(key)}`, { headers: { authorization: `Bearer ${tok}` } }).catch(() => null);
    const j = r && (await r.json().catch(() => null));
    return Number(j?.result || 0);
  }
  const cur = memory.get(key);
  return cur && cur.exp > Date.now() ? cur.n : 0;
}

const day = () => new Date().toISOString().slice(0, 10);
const secondsToMidnight = () => { const d = new Date(); return Math.max(60, Math.ceil((Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1) - d.getTime()) / 1000)); };
const LIMITS = () => ({
  guest: { day: num('ATLAS_GUEST_DAILY', 3), minute: num('ATLAS_GUEST_PER_MIN', 2) },
  member: { day: num('ATLAS_MEMBER_DAILY', 30), minute: num('ATLAS_MEMBER_PER_MIN', 6) },
  global: num('ATLAS_GLOBAL_DAILY', 3000),
});

async function identify(headers, ip) {
  const auth = headers.authorization || '';
  const member = await verifyMember(auth.startsWith('Bearer ') ? auth.slice(7) : '');
  if (member) return { tier: 'member', id: `m:${member.sub}` };
  if (env('ATLAS_ALLOW_PREVIEW_ACCOUNTS', '') === '1' && headers['x-atlas-preview-user']) {
    return { tier: 'member', id: `p:${crypto.createHash('sha256').update(String(headers['x-atlas-preview-user']).toLowerCase()).digest('hex').slice(0, 16)}`, preview: true };
  }
  const salt = env('ATLAS_SALT', 'atlas-dev-salt');
  return { tier: 'guest', id: `g:${crypto.createHash('sha256').update(`${salt}:${ip || 'unknown'}`).digest('hex').slice(0, 16)}` };
}

/* ------------------------------------------------------------------ */
/* Model                                                                */
/* ------------------------------------------------------------------ */
function systemPrompt() {
  const D = loadData();
  return `You are Atlas, the research assistant on Forex Broker Ratings. Today is ${day()}. The registry was last verified on ${D.idx.checkedAt}; promotions were checked on ${D.offersCheckedAt}.

How to answer
- Use the tools for every factual claim about a broker, prop firm, licence, promotion, price or cashback figure. If the registry has nothing, say so plainly; never fill gaps from memory.
- Lead with safety: operating status, regulator warnings, and our safety verdict (avoid, high-risk, caution) come before anything else.
- "Confirmed" licences were matched on a regulator register or the firm's legal pages; "claimed" ones were not. Say which is which.
- Never encourage opening an account with a broker rated avoid or high-risk, and never quote cashback for them.
- Cashback figures are indicative until confirmed in the member's account. Promotions: give who can claim, the end date and the catch, and note that EU, UK and Australian regulated entities cannot offer deposit bonuses.
- You are not a financial adviser: don't tell people what or when to trade, and don't forecast markets. You may explain how things work.
- Refuse to help evade KYC, regulation, sanctions or a broker's terms.

Style
- Plain, calm, sentence case. Short paragraphs; bullets for lists. Usually under 170 words unless the user asks for detail.
- Link each firm once using the review path from the tool result, as a markdown link, e.g. [IC Markets](/brokers/ic-markets/). When a result has no review path, name the firm without a link.
- No hype, no emojis, no middle-dot separators.`;
}

let CLIENT = null;
const client = () => (CLIENT ||= new Anthropic({ apiKey: env('ANTHROPIC_API_KEY', '') }));
// Server-side refusal fallbacks exist for the Opus, Sonnet and Fable lines (not Haiku).
const hasFallbacks = (model) => /opus|sonnet|fable/.test(model);
// After a mid-output fallback, model-internal blocks before the last `fallback` block must not be echoed back.
function echoable(content) {
  const last = content.map((b) => b.type).lastIndexOf('fallback');
  if (last < 0) return content;
  return content.filter((b, i) => i > last || !['thinking', 'redacted_thinking', 'tool_use', 'server_tool_use'].includes(b.type));
}

async function callClaude(messages, touched) {
  // Default: Claude Opus 5.5. For high volume at much lower cost set ATLAS_AI_MODEL=claude-haiku-5-5.
  const model = env('ATLAS_AI_MODEL', 'claude-opus-5-5');
  const tools = TOOLS.map((t, i) => (i === TOOLS.length - 1 ? { ...t, cache_control: { type: 'ephemeral' } } : t));
  const params = {
    model,
    // Thinking (on by default on current models) counts toward max_tokens, so leave headroom.
    max_tokens: num('ATLAS_MAX_TOKENS', 4000),
    // Registry Q&A is chat-like: low effort keeps answers quick and cheap; raise via ATLAS_AI_EFFORT.
    output_config: { effort: env('ATLAS_AI_EFFORT', 'low') },
    system: [{ type: 'text', text: systemPrompt(), cache_control: { type: 'ephemeral' } }],
    tools,
  };
  const convo = [...messages];
  let usage = { input_tokens: 0, output_tokens: 0 };
  for (let round = 0; round < 5; round++) {
    const j = hasFallbacks(model)
      ? await client().beta.messages.create({ ...params, messages: convo, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' })
      : await client().messages.create({ ...params, messages: convo });
    usage = { input_tokens: usage.input_tokens + (j.usage?.input_tokens || 0), output_tokens: usage.output_tokens + (j.usage?.output_tokens || 0) };
    const text = (j.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('\n').trim();
    if (j.stop_reason === 'refusal') {
      return { text: 'I can’t help with that one. Ask me about a broker, prop firm, licence, promotion or cashback.', usage, model: j.model || model };
    }
    if (j.stop_reason === 'pause_turn') { convo.push({ role: 'assistant', content: echoable(j.content) }); continue; }
    if (j.stop_reason !== 'tool_use') {
      const cut = j.stop_reason === 'max_tokens' ? '\n\n(Answer cut short. Ask a narrower question for the rest.)' : '';
      return { text: (text || 'I couldn’t put an answer together. Try rephrasing.') + cut, usage, model: j.model || model };
    }
    convo.push({ role: 'assistant', content: echoable(j.content) });
    convo.push({
      role: 'user',
      content: j.content.filter((c) => c.type === 'tool_use').map((c) => {
        let out;
        try { out = runTool(c.name, c.input || {}, touched); } catch (e) { out = { error: String(e.message || e) }; }
        return { type: 'tool_result', tool_use_id: c.id, content: JSON.stringify(out).slice(0, 12000) };
      }),
    });
  }
  return { text: 'That took more lookups than I allow for one question. Try asking about one firm at a time.', usage, model };
}

/* ------------------------------------------------------------------ */
/* Handler                                                              */
/* ------------------------------------------------------------------ */
const json = (status, body) => ({ status, body });

/**
 * @param {{ method: string, headers: Record<string,string>, ip: string, body: any }} req
 * @returns {Promise<{ status: number, body: any }>}
 */
export async function handle(req) {
  const L = LIMITS();
  const who = await identify(req.headers, req.ip);
  const limit = L[who.tier];
  const dayKey = `atlas:${day()}:${who.id}`;

  if (req.method === 'GET') {
    // Quota check for the UI ("2 of 3 free questions left today").
    const used = await peek(dayKey);
    return json(200, { tier: who.tier, used, limit: limit.day, resetsInSeconds: secondsToMidnight(), aiOnline: !!env('ANTHROPIC_API_KEY', '') });
  }
  if (req.method !== 'POST') return json(405, { error: 'method' });

  const msgs = Array.isArray(req.body?.messages) ? req.body.messages : [];
  const last = msgs[msgs.length - 1];
  const maxChars = num('ATLAS_MAX_QUESTION_CHARS', 500);
  if (!last || last.role !== 'user' || typeof last.content !== 'string' || !last.content.trim()) return json(400, { error: 'empty' });
  if (last.content.length > maxChars) return json(400, { error: 'too-long', maxChars });
  if (!env('ANTHROPIC_API_KEY', '')) return json(503, { error: 'ai-offline' });

  // Limits: per-minute burst, per-day allowance, then the global breaker.
  const minuteUsed = await incr(`atlas:min:${Math.floor(Date.now() / 60000)}:${who.id}`, 70);
  if (minuteUsed > limit.minute) return json(429, { error: 'slow-down', tier: who.tier, retryInSeconds: 60 });
  const used = await incr(dayKey, secondsToMidnight() + 60);
  if (used > limit.day) {
    return json(429, { error: 'daily-limit', tier: who.tier, used: limit.day, limit: limit.day, needs: who.tier === 'guest' ? 'signup' : 'tomorrow', resetsInSeconds: secondsToMidnight() });
  }
  const globalUsed = await incr(`atlas:global:${day()}`, secondsToMidnight() + 60);
  if (globalUsed > L.global) return json(503, { error: 'busy', note: 'Atlas AI has hit its daily capacity. The instant registry lookup still works.' });

  // Only the last few text turns are sent; the registry is reached through tools.
  const history = msgs.slice(-num('ATLAS_MAX_TURNS', 8)).filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string').map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));
  if (history[0]?.role !== 'user') history.shift();

  const touched = new Set();
  try {
    const out = await callClaude(history, touched);
    const D = loadData();
    const sources = [...touched].slice(0, 6).map((t) => {
      const [kind, slug] = t.split(':');
      const name = kind === 'broker' ? D.brokers.get(slug)?.n : D.props.get(slug)?.n;
      const href = kind === 'broker' ? reviewPath(slug) : firmPath(slug);
      return name && href ? { label: name, href } : null;
    }).filter(Boolean);
    return json(200, { answer: out.text, sources, tier: who.tier, used, limit: limit.day, model: out.model });
  } catch (e) {
    console.error('[atlas-ai]', e.message || e);
    return json(502, { error: 'upstream', note: 'Atlas AI could not answer just now. Try again in a moment.' });
  }
}

export { TOOLS, runTool, resolve };
