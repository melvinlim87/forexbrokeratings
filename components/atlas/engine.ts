/**
 * Atlas query engine.
 *
 * Turns a plain-English question into an answer built *only* from the verified
 * index (public/atlas-index.json). Deterministic and instant — no model, no
 * network after the index loads — so every sentence is traceable to data.
 */

/* ------------------------------------------------------------------ */
/* Index types (mirror data-validation/scripts/build-atlas-index.js)    */
/* ------------------------------------------------------------------ */

export type Status = 'ok' | 'warn' | 'closed' | 'changing' | 'unknown' | 'dup' | 'stock';

export interface IdxBroker {
  s: string; n: string; r: number; st: Status; os?: string; note?: string;
  lc?: [string, string][]; lu?: [string, string][]; lx?: [string, string, string][];
  rg: string[]; jid: string[]; md: number | null; pf: string[]; lev?: string; sp?: number; cm?: number; ex?: string;
  tp?: [number | null, number]; wc?: number; cc?: number; w1?: string; cb?: number; rr?: [string, number][]; f?: string; hq?: string; best?: string;
  cur?: 1; feat?: string[]; promo?: string;
  /** Forensic verdict from the low-rating investigation: [severity, plain-English reason]. */
  rk?: ['avoid' | 'high-risk' | 'caution' | 'ok-but-weak', string];
}
export interface IdxProp {
  s: string; n: string; r: number; st: Status; model?: string; px?: Record<string, [number, number]>; cur?: string;
  per?: string; prog?: string; code?: [string, string]; split?: string; asset?: string; hq?: string; f?: string; v?: 1;
}
export interface IdxWatch { slug: string; name: string; when: string; status: string; headline: string }
export interface IdxReg { id: string; reg: string; c: string; lat: number; lng: number }
export interface AtlasIndex {
  v: number; checkedAt: string;
  counts: { brokers: number; curated: number; props: number; regulators: number };
  brokers: IdxBroker[]; props: IdxProp[]; watch: IdxWatch[]; regs: IdxReg[];
}

/* ------------------------------------------------------------------ */
/* Answer types                                                        */
/* ------------------------------------------------------------------ */

export type Block =
  | { kind: 'broker'; b: IdxBroker }
  | { kind: 'brokers'; items: IdxBroker[]; sortedBy: string }
  | { kind: 'compare'; items: IdxBroker[] }
  | { kind: 'prop'; p: IdxProp }
  | { kind: 'props'; items: IdxProp[]; size?: number }
  | { kind: 'watch'; items: IdxWatch[] }
  | { kind: 'cashback'; b: IdxBroker; lots: number }
  | { kind: 'help' };

export interface Answer {
  text: string;
  blocks: Block[];
  /** Jurisdiction ids the core should light up. */
  highlight: string[];
  followUps: string[];
}

/* ------------------------------------------------------------------ */
/* Normalisation helpers                                               */
/* ------------------------------------------------------------------ */

const norm = (s: string) =>
  ` ${s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9$.:\s-]/g, ' ').replace(/-/g, ' ').replace(/\s+/g, ' ').trim()} `;
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const has = (q: string, re: RegExp) => re.test(q);
const money = (n: number, cur = 'USD') => `${cur === 'EUR' ? '€' : cur === 'GBP' ? '£' : '$'}${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
/** First n sentences of a researcher note, so answers stay readable. */
/** First sentences of a status note, skipping ones that only describe our sourcing. */
const brief = (s: string | undefined, n = 2) => (s || '')
  .split(/(?<=[.!?])\s+/)
  .filter((x, i) => !/^(source|sources|per |via )|\bour (file|data|records?)\b|not confirmed on/i.test(x) && !(i > 0 && /…$/.test(x)))
  .slice(0, n).join(' ').replace(/…$/, '.');
const ASSET: Record<string, string> = { both: 'forex/CFD and futures', 'forex/CFD': 'forex and CFDs', futures: 'futures only' };
const listJoin = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

/* Canonical regulator keys, with the words people actually type. */
const REG_WORDS: Record<string, string[]> = {
  fca: ['fca', 'uk', 'united kingdom', 'britain', 'british', 'england'],
  asic: ['asic', 'australia', 'australian'],
  cysec: ['cysec', 'cyprus', 'eu', 'europe', 'european', 'esma'],
  nfa: ['nfa', 'cftc', 'us', 'usa', 'america', 'american', 'united states'],
  finma: ['finma', 'swiss', 'switzerland'],
  mas: ['mas', 'singapore'],
  bafin: ['bafin', 'germany', 'german'],
  dfsa: ['dfsa', 'dubai', 'difc'],
  fsca: ['fsca', 'south africa', 'south african'],
  jfsa: ['jfsa', 'japan', 'japanese'],
  ciro: ['ciro', 'iiroc', 'canada', 'canadian'],
  fma: ['fma', 'new zealand'],
  sfc: ['sfc', 'hong kong'],
  cbi: ['central bank of ireland', 'ireland', 'irish'],
  seychelles: ['seychelles'],
  mauritius: ['mauritius'],
  vfsc: ['vfsc', 'vanuatu'],
  scb: ['scb', 'bahamas'],
  cima: ['cima', 'cayman'],
};
const REG_LABEL: Record<string, string> = {
  fca: 'FCA', asic: 'ASIC', cysec: 'CySEC', nfa: 'NFA', finma: 'FINMA', mas: 'MAS', bafin: 'BaFin', dfsa: 'DFSA',
  fsca: 'FSCA', jfsa: 'JFSA', ciro: 'CIRO', fma: 'FMA', sfc: 'SFC', cbi: 'Central Bank of Ireland',
  seychelles: 'FSA Seychelles', mauritius: 'FSC Mauritius', vfsc: 'VFSC', scb: 'SCB', cima: 'CIMA',
};
const REG_JID: Record<string, string> = {
  fca: 'gb-fca', asic: 'au-asic', cysec: 'cy-cysec', nfa: 'us-nfa', finma: 'ch-finma', mas: 'sg-mas', bafin: 'de-bafin',
  dfsa: 'ae-dfsa', fsca: 'za-fsca', jfsa: 'jp-fsa', ciro: 'ca-ciro', fma: 'nz-fma', sfc: 'hk-sfc', cbi: 'ie-cbi',
  seychelles: 'sc-fsa', mauritius: 'mu-fsc', vfsc: 'vu-vfsc', scb: 'bs-scb', cima: 'ky-cima',
};
const TIER1 = new Set(['fca', 'asic', 'cysec', 'nfa', 'finma', 'mas', 'bafin', 'jfsa', 'ciro', 'fma', 'cbi', 'dfsa']);

/** Map any regulator label in the data ("FSC Mauritius", "Mauritius FSC", "FCA") to a canonical key. */
export function regKey(label: string): string {
  const l = label.toLowerCase();
  if (l.includes('mauritius')) return 'mauritius';
  if (l.includes('seychelles')) return 'seychelles';
  if (l.includes('ireland') || l === 'cbi') return 'cbi';
  if (l.includes('cayman') || l === 'cima') return 'cima';
  for (const k of Object.keys(REG_LABEL)) if (l === k || l.startsWith(`${k} `) || l === REG_LABEL[k].toLowerCase()) return k;
  return l;
}

const PLATFORM_WORDS: Record<string, string[]> = {
  MT4: ['mt4', 'metatrader 4', 'metatrader4'],
  MT5: ['mt5', 'metatrader 5', 'metatrader5'],
  cTrader: ['ctrader', 'c trader'],
  TradingView: ['tradingview', 'trading view'],
};

/* ------------------------------------------------------------------ */
/* Entity matching                                                     */
/* ------------------------------------------------------------------ */

const GENERIC = new Set(['trade', 'trading', 'global', 'capital', 'prime', 'markets', 'market', 'forex', 'fx', 'pro', 'one',
  'first', 'smart', 'easy', 'go', 'city', 'core', 'alpha', 'top', 'best', 'safe', 'funded', 'funding', 'trader', 'traders',
  'the', 'group', 'bank', 'financial', 'finance', 'invest', 'broker', 'brokers', 'firm', 'prop', 'challenge', 'next']);
const STRIP = /\b(markets?|group|capital|fx|forex|bank|securities|trading|global|limited|ltd|financial|international|investments?|brokers?)\b|\(.*?\)/g;
const SHORT_OK = new Set(['ig', 'xm', 'fbs', 'hfm', 'axi', 'ic', 'cmc', 'atfx', 'fxtm', 'tmgm', 'hycm', 'ftmo', 'e8', 'oanda', 'xtb']);
const MANUAL: Record<string, string> = {
  forextime: 'fxtm', hotforex: 'hfm', 'hot forex': 'hfm', 'admiral markets': 'admirals', admiral: 'admirals',
  'interactive brokers': 'interactive-brokers', ibkr: 'interactive-brokers', 'ic markets': 'ic-markets', ic: 'ic-markets',
  'forex com': 'forex-com', 'forex.com': 'forex-com', 'saxo': 'saxo-bank', octa: 'octafx', 'the5ers': 'the5ers', '5ers': 'the5ers',
  'funding pips': 'fundingpips', 'funded next': 'fundednext', apex: 'apex-trader-funding', 'blue guardian': 'blueguardian',
  'city traders imperium': 'citytradersimperium', cti: 'citytradersimperium', 'e8': 'e8-markets', 'e8 markets': 'e8-markets',
  lmax: 'lmax-exchange', hantec: 'hantec-markets', // short directory duplicates of reviewed brokers
  'the funded trader': 'thefundedtrader', 'my funded fx': 'myfundedfx', 'trading 212': 'trading-212', 'capital com': 'capital-com',
};

interface Alias { alias: string; kind: 'broker' | 'prop'; slug: string; weight: number }

export function buildAliases(idx: AtlasIndex): Alias[] {
  const out: Alias[] = [];
  const add = (alias: string, kind: Alias['kind'], slug: string, weight: number) => {
    const a = norm(alias).trim();
    if (a.length >= 2) out.push({ alias: a, kind, slug, weight });
  };
  const visible = (st: Status) => st !== 'dup';
  for (const b of idx.brokers) {
    if (!visible(b.st)) continue;
    const w = (b.cur ? 2 : 1) + b.r / 10;
    add(b.n, 'broker', b.s, w);
    add(b.s.replace(/-/g, ' '), 'broker', b.s, w);
    const stripped = norm(b.n.replace(STRIP, ' ')).trim();
    if (stripped && (stripped.length >= 4 || SHORT_OK.has(stripped)) && !GENERIC.has(stripped)) add(stripped, 'broker', b.s, w - 0.5);
  }
  for (const p of idx.props) {
    const w = 2 + p.r / 10;
    add(p.n, 'prop', p.s, w);
    add(p.s.replace(/-/g, ' '), 'prop', p.s, w);
  }
  for (const [alias, slug] of Object.entries(MANUAL)) {
    const kind = idx.props.some((p) => p.s === slug) ? 'prop' : 'broker';
    if (kind === 'prop' || idx.brokers.some((b) => b.s === slug)) add(alias, kind, slug, 5);
  }
  // Longest aliases first so "ic markets" wins over "ic".
  return out.sort((a, b) => b.alias.length - a.alias.length || b.weight - a.weight);
}

function findEntities(q: string, aliases: Alias[]) {
  let rest = q;
  const found: (Alias & { at: number })[] = [];
  for (const a of aliases) {
    const re = new RegExp(`(^| )${esc(a.alias)}( |$)`);
    const m = re.exec(rest);
    if (m && !found.some((f) => f.slug === a.slug)) {
      found.push({ ...a, at: m.index });
      // Blank the span with same-length padding so later positions stay comparable.
      rest = rest.slice(0, m.index) + ' '.repeat(m[0].length) + rest.slice(m.index + m[0].length);
    }
  }
  return found.sort((x, y) => x.at - y.at); // the order the user typed them
}

/* ------------------------------------------------------------------ */
/* Filters                                                             */
/* ------------------------------------------------------------------ */

interface Filters {
  regs: string[]; platforms: string[]; maxDeposit: number | null; minLeverage: number | null;
  lowCost: boolean; beginner: boolean; copy: boolean; confirmedOnly: boolean;
}

function parseFilters(q: string): Filters {
  const regs = Object.entries(REG_WORDS).filter(([, ws]) => ws.some((w) => new RegExp(`(^| )${esc(w)}( |$)`).test(q))).map(([k]) => k);
  const platforms = Object.entries(PLATFORM_WORDS).filter(([, ws]) => ws.some((w) => q.includes(` ${w} `) || q.includes(` ${w}`))).map(([k]) => k);
  let maxDeposit: number | null = null;
  const dep = q.match(/(under|below|less than|max|maximum|up to|within|<|no more than|cheaper than)\s*\$?\s*(\d[\d,.]*)\s*(k)?/);
  if (dep) maxDeposit = Number(dep[2].replace(/,/g, '')) * (dep[3] ? 1000 : 1);
  if (has(q, / no min| zero deposit| \$0 | no minimum| 0 deposit/)) maxDeposit = 0;
  let minLeverage: number | null = null;
  const lev = q.match(/1:(\d{2,4})/);
  if (lev) minLeverage = Number(lev[1]);
  else if (has(q, / high leverage| max leverage| highest leverage/)) minLeverage = 500;
  return {
    regs, platforms, maxDeposit, minLeverage,
    lowCost: has(q, / (low|lowest|tight|tightest|cheap|cheapest|best) (spread|spreads|cost|costs|fee|fees|commission)| raw | ecn | scalp| cheapest /),
    beginner: has(q, / beginner| new to| first time| starter| small account| learning /),
    copy: has(q, / copy| social trading| mirror trading/),
    confirmedOnly: has(q, / confirmed| verified| proven/),
  };
}

const leverageOf = (b: IdxBroker) => Number((b.lev || '').match(/1:(\d[\d,]*)/)?.[1]?.replace(/,/g, '') || 0);
const confirmedKeys = (b: IdxBroker) => (b.lc || []).map(([r]) => regKey(r));
const claimedKeys = (b: IdxBroker) => [...(b.lu || []).map(([r]) => regKey(r)), ...b.rg.map(regKey)];
const hasTier1 = (b: IdxBroker, confirmedOnly = false) =>
  (confirmedOnly ? confirmedKeys(b) : [...confirmedKeys(b), ...claimedKeys(b)]).some((k) => TIER1.has(k));
const flagged = (b: IdxBroker) => b.rk?.[0] === 'avoid' || b.rk?.[0] === 'high-risk';
const recommendable = (b: IdxBroker) => !flagged(b) && (b.st === 'ok' || b.st === 'changing' && !/not accepting|halted|stopped onboarding/i.test(b.note || ''));

function filterBrokers(idx: AtlasIndex, f: Filters) {
  let list = idx.brokers.filter((b) => b.st === 'ok' && !flagged(b));
  for (const r of f.regs) list = list.filter((b) => (f.confirmedOnly ? confirmedKeys(b) : [...confirmedKeys(b), ...claimedKeys(b)]).includes(r));
  for (const p of f.platforms) list = list.filter((b) => b.pf.some((x) => x.toLowerCase().includes(p.toLowerCase())));
  if (f.maxDeposit !== null) list = list.filter((b) => b.md !== null && b.md <= f.maxDeposit!);
  if (f.minLeverage !== null) list = list.filter((b) => leverageOf(b) >= f.minLeverage!);
  if (f.beginner) list = list.filter((b) => (b.md ?? 9999) <= 250 && hasTier1(b));
  if (f.copy) list = list.filter((b) => /copy|social|mirror/i.test(`${b.best} ${(b.feat || []).join(' ')} ${b.pf.join(' ')}`));
  const sortedBy = f.lowCost ? 'lowest EUR/USD spread' : 'rating';
  list = f.lowCost
    ? list.filter((b) => typeof b.sp === 'number' && b.sp > 0).sort((a, b) => (a.sp! + (a.cm || 0) / 10) - (b.sp! + (b.cm || 0) / 10))
    : list.sort((a, b) => (b.cur ? 1 : 0) - (a.cur ? 1 : 0) || b.r - a.r);
  return { list, sortedBy };
}

function describeFilters(f: Filters) {
  const parts: string[] = [];
  if (f.regs.length) {
    const names = listJoin(f.regs.map((r) => REG_LABEL[r]));
    // "an FCA", "an ASIC", but "a CySEC", "a VFSC", "a FINMA": spelled-out letters F/H/L/M/N/R/S/X take "an".
    const an = /^[AEIOU]/.test(names) || (/^[FHLMNRSX][A-Z]/.test(names) && !/^FINMA/.test(names));
    parts.push(`${f.confirmedOnly ? 'with a confirmed' : `holding ${an ? 'an' : 'a'}`} ${names} licence`);
  }
  if (f.platforms.length) parts.push(`offering ${listJoin(f.platforms)}`);
  if (f.maxDeposit !== null) parts.push(f.maxDeposit === 0 ? 'with no minimum deposit' : `with a minimum deposit of ${money(f.maxDeposit)} or less`);
  if (f.minLeverage !== null) parts.push(`offering leverage of at least 1:${f.minLeverage}`);
  if (f.beginner) parts.push('suited to a first account (low deposit, top-tier licence)');
  if (f.copy) parts.push('with copy or social trading');
  return parts.join(', ');
}

/* ------------------------------------------------------------------ */
/* Sentence builders                                                   */
/* ------------------------------------------------------------------ */

function licenceLine(b: IdxBroker) {
  const lc = b.lc || [];
  const lu = b.lu || [];
  if (!b.cur) return b.rg.length ? `Listed regulators: ${listJoin(b.rg)} (not yet individually confirmed).` : 'No regulator on record.';
  const conf = lc.length ? `Confirmed: ${listJoin(lc.slice(0, 4).map(([r, n]) => `${r} ${n}`.trim()))}${lc.length > 4 ? ` and ${lc.length - 4} more` : ''}.` : 'No licence confirmed on a register yet.';
  const claim = lu.length ? ` ${plural(lu.length, 'further licence')} claimed but not yet confirmed.` : '';
  const lost = b.lx?.length ? ` No longer valid: ${listJoin(b.lx.map(([r, n, s]) => `${r} ${n} (${s})`))}.` : '';
  return conf + claim + lost;
}

function brokerSentence(b: IdxBroker, safety: boolean) {
  const rating = `Our rating: ${b.r.toFixed(1)}/10.`;
  const tp = b.tp ? (b.tp[0] === null ? ` Trustpilot is withholding its score (${b.tp[1].toLocaleString()} reviews).` : ` Trustpilot ${b.tp[0]}/5 from ${b.tp[1].toLocaleString()} reviews.`) : '';
  switch (b.st) {
    case 'warn':
      return `Caution. ${b.n} is the subject of a regulator warning and we don't recommend opening an account. ${brief(b.note)}`.trim();
    case 'closed':
      return `${b.n} is no longer operating. ${brief(b.note)} Treat any site still using the name with suspicion.`.trim();
    case 'unknown':
      if (b.rk?.[0] === 'avoid') return `I'd avoid ${b.n}. ${b.rk[1]}`;
      return `I couldn't confirm that ${b.n} is still operating. ${brief(b.note)}`.trim();
    case 'changing':
      return `${b.n} is operating, but things are changing. ${brief(b.note)} ${licenceLine(b)}`.trim();
    case 'stock':
      return `${b.n} is a stock and ETF broker rather than a forex broker, so it isn't in our forex rankings. ${licenceLine(b)}`;
    default: {
      const rk = b.rk;
      const extras = `${b.wc ? ` ${plural(b.wc, 'regulator warning')} on record — see the panel.` : ''}${b.cc ? ` Regulators have flagged ${plural(b.cc, 'clone site')} impersonating ${b.n}; use only the official domain.` : ''}`;
      if (rk?.[0] === 'avoid') return `I'd avoid ${b.n}. ${rk[1]} ${licenceLine(b)}${extras}`;
      if (rk?.[0] === 'high-risk') return `${b.n} is high-risk. ${rk[1]} ${licenceLine(b)} ${rating}${tp}${extras}`;
      if (rk?.[0] === 'caution') return `${b.n} is licensed, but read this first: ${rk[1]} ${licenceLine(b)} ${rating}${tp}${extras}`;
      const lead = safety
        ? (b.lc?.some(([r]) => TIER1.has(regKey(r))) ? `${b.n} checks out.` : b.lc?.length ? `${b.n} is licensed, but only offshore.` : `${b.n} is operating, but I can't confirm a licence yet.`)
        : `${b.n} is operating.`;
      // A licence being surrendered or a brand retiring matters even while the firm still operates.
      const change = /surrender|returning its|applied to cancel|cancel(l)?ation|retir|wind(ing)? down|closing/i.test(b.note || '') ? ` ${brief(b.note, 1)}` : '';
      return `${lead}${change} ${licenceLine(b)} ${rating}${tp}${extras}${rk?.[0] === 'ok-but-weak' ? ` About its weak reviews: ${rk[1]}` : ''}`;
    }
  }
}

/* ------------------------------------------------------------------ */
/* Main entry                                                          */
/* ------------------------------------------------------------------ */

export const EXAMPLES = [
  'Is XM regulated?',
  'FCA brokers with MT5 under $200',
  'Pepperstone vs IC Markets',
  'Cheapest 100K prop challenge',
  'Which brokers closed this year?',
  'Cashback on 40 lots with IC Markets',
  'Is Grand Capital safe?',
  'Lowest spread brokers with cTrader',
];

export function ask(idx: AtlasIndex, aliases: Alias[], raw: string): Answer {
  const q = norm(raw);
  const bySlug = new Map(idx.brokers.map((b) => [b.s, b]));
  const propBySlug = new Map(idx.props.map((p) => [p.s, p]));
  const ents = findEntities(q, aliases);
  const brokers = ents.filter((e) => e.kind === 'broker').map((e) => bySlug.get(e.slug)!).filter(Boolean);
  const props = ents.filter((e) => e.kind === 'prop').map((e) => propBySlug.get(e.slug)!).filter(Boolean);
  const f = parseFilters(q);
  const hl = (bs: IdxBroker[]) => Array.from(new Set(bs.flatMap((b) => b.jid)));

  const propContext = props.length > 0 || has(q, / prop| funded| challenge| evaluation| payout| profit split| futures firm/);
  const wantsWatch = has(q, / closed| close | shut| ceased| bankrupt| collapse| scam| scams| warning| warnings| flagged| blacklist| news| changed| alerts?| acquired| bought| sold| wind/);
  const wantsCashback = has(q, / cashback| rebate| rebates| paid back| earn back/);
  const wantsCompare = has(q, / vs | versus | compare | against | or | better /);
  const safety = has(q, / safe| legit| legitimate| scam| regulated| licen| trust| real | genuine| reliable/);

  // 0. Greeting / help
  // Whole words only: "high leverage" or "highest rebate" are questions, not greetings.
  if (q.trim().length < 2 || has(q, /^ (hi|hello|hey|help|what can you do|who are you)( |$)/)) {
    return {
      text: `I check brokers and prop firms against the records we re-verified on ${idx.checkedAt}: licences, closures, regulator warnings and real prices. Ask me about any firm by name, or describe what you need.`,
      blocks: [{ kind: 'help' }], highlight: [], followUps: EXAMPLES.slice(0, 4),
    };
  }

  // 1. Compare
  if (wantsCompare && brokers.length >= 2) {
    const items = brokers.slice(0, 3);
    const best = [...items].sort((a, b) => b.r - a.r)[0];
    const cheaper = items.filter((b) => typeof b.sp === 'number').sort((a, b) => a.sp! - b.sp!)[0];
    return {
      text: `${listJoin(items.map((b) => b.n))}, side by side. ${best.n} has the higher rating (${best.r.toFixed(1)})${cheaper && cheaper !== best ? `, while ${cheaper.n} is cheaper on EUR/USD (${cheaper.sp} pips avg)` : ''}. Check the licence rows — that's what protects your deposit.`,
      blocks: [{ kind: 'compare', items }], highlight: hl(items), followUps: items.map((b) => `Is ${b.n} safe?`),
    };
  }

  // 2. Cashback
  if (wantsCashback && brokers.length >= 1) {
    const b = brokers[0];
    const lots = Number(q.match(/(\d+(?:\.\d+)?)\s*(lots?|lot)/)?.[1] || 40);
    if (!recommendable(b)) return { text: brokerSentence(b, true), blocks: [{ kind: 'broker', b }], highlight: hl([b]), followUps: ['Show safer alternatives'] };
    const rate = b.cb ?? 0;
    return {
      text: rate
        ? `At ${lots} lots a month with ${b.n}, an indicative rebate of ${money(rate)} per lot comes to about ${money(rate * lots)} a month, ${money(rate * lots * 12)} a year. Rates are indicative until confirmed in your account.`
        : `I don't have a rebate rate for ${b.n} yet.`,
      blocks: [{ kind: 'cashback', b, lots }], highlight: hl([b]), followUps: [`Is ${b.n} safe?`, `${b.n} vs Pepperstone`],
    };
  }

  // 3. Watch list
  if (wantsWatch && brokers.length === 0 && props.length === 0) {
    const closedProps = idx.props.filter((p) => p.st === 'closed' || p.st === 'changing');
    if (propContext) {
      return {
        text: `${plural(closedProps.length, 'prop firm')} in our records closed or went offline: ${listJoin(closedProps.map((p) => p.n))}. None of them appear in our rankings, and their pages explain what happened.`,
        blocks: [{ kind: 'props', items: closedProps }], highlight: [],
        followUps: ['Cheapest 100K prop challenge', 'Prop firms with discount codes', 'Is FTMO legit?'],
      };
    }
    return {
      text: `Here's what changed in the market this year: ${plural(idx.watch.length, 'event')} on brokers, plus ${plural(closedProps.length, 'prop firm')} that closed or went offline (${listJoin(closedProps.slice(0, 4).map((p) => p.n))}). Closed and flagged firms are already out of our rankings.`,
      blocks: [{ kind: 'watch', items: idx.watch }], highlight: hl(idx.watch.map((w) => bySlug.get(w.slug)!).filter(Boolean)),
      followUps: ['Is Grand Capital safe?', 'Which prop firms closed?', 'FCA brokers with MT5'],
    };
  }

  // 4. Prop firms
  if (propContext && brokers.length === 0) {
    if (props.length >= 2) {
      const items = props.slice(0, 3);
      const common = items.map((p) => Object.keys(p.px || {})).reduce((a, k) => a.filter((x) => k.includes(x)));
      const size = common.includes('100000') ? 100000 : common.length ? Number(common.sort((a, b) => Number(a) - Number(b))[Math.floor(common.length / 2)]) : 0;
      const priced = items.filter((p) => p.st === 'ok' && size && p.px?.[String(size)]);
      const closed = items.filter((p) => p.st !== 'ok');
      return {
        text: `${listJoin(items.map((p) => p.n))}, side by side.${priced.length >= 2 ? ` At ${size / 1000}K: ${listJoin(priced.map((p) => `${p.n} ${money(p.px![String(size)][1], p.cur)}${p.per === 'month' ? '/month' : ''}${p.code && p.px![String(size)][1] < p.px![String(size)][0] ? ` with ${p.code[0]}` : ''}`))}.` : ' I don\'t have verified prices at a common account size for all of them.'}${closed.length ? ` ${listJoin(closed.map((p) => p.n))} ${closed.length === 1 ? 'is' : 'are'} no longer operating.` : ''} Compare the rules and profit split too, not just the fee.`,
        blocks: [{ kind: 'props', items, size: size || undefined }], highlight: [],
        followUps: items.map((p) => `Is ${p.n} legit?`).slice(0, 2).concat(['Cheapest 100K prop challenge']),
      };
    }
    if (props.length === 1) {
      const p = props[0];
      const sizes = p.px ? Object.keys(p.px).map(Number).sort((a, b) => a - b) : [];
      const from = sizes.length ? p.px![String(sizes[0])] : null;
      const status = p.st === 'closed' ? `${p.n} is no longer operating — don't buy a challenge from any site using the name.` : p.st === 'changing' ? `${p.n}'s site is offline and payouts are disputed; treat it as closed.` : `${p.n} is operating.`;
      return {
        text: `${status}${p.st === 'ok' && from ? ` ${p.prog || 'Main program'} starts at ${money(from[1], p.cur)}${p.per === 'month' ? ' a month' : ''} for a ${sizes[0] / 1000}K account${p.code ? `, using code ${p.code[0]}` : ''}.` : ''}${p.asset ? ` Markets: ${ASSET[p.asset] || p.asset}.` : ''}`,
        blocks: [{ kind: 'prop', p }], highlight: [], followUps: ['Cheapest 100K prop challenge', 'Prop firms with discount codes'],
      };
    }
    const sizeK = Number(q.match(/(\d{1,4})\s*k\b/)?.[1] || 0) * 1000 || (has(q, / 100 000| 100,000/) ? 100000 : 0);
    let list = idx.props.filter((p) => p.st === 'ok' && p.v);
    if (has(q, / futures/)) list = list.filter((p) => /futures/i.test(p.asset || ''));
    if (has(q, / forex| cfd/)) list = list.filter((p) => !/^futures$/i.test(p.asset || ''));
    if (has(q, / 1 step| one step| 1 phase| one phase/)) list = list.filter((p) => p.model === '1-step');
    if (has(q, / 2 step| two step| 2 phase| two phase/)) list = list.filter((p) => p.model === '2-step');
    if (has(q, / instant/)) list = list.filter((p) => p.model === 'instant');
    if (has(q, / code| discount| coupon| promo/)) list = list.filter((p) => p.code);
    const priceAt = (p: IdxProp) => {
      if (!p.px) return Infinity;
      const k = sizeK ? String(sizeK) : Object.keys(p.px).sort((a, b) => Number(a) - Number(b))[0];
      return p.px[k] ? p.px[k][1] : Infinity;
    };
    if (sizeK) list = list.filter((p) => p.px?.[String(sizeK)]);
    list.sort((a, b) => (has(q, / cheap| cheapest| lowest| low cost| budget/) || sizeK ? priceAt(a) - priceAt(b) : b.r - a.r));
    const top = list[0];
    return {
      text: list.length
        ? `${plural(list.length, 'prop firm')} with prices checked on their own sites${sizeK ? ` offer a ${sizeK / 1000}K account` : ''}. ${top ? `${sizeK || has(q, / cheap/) ? 'Cheapest' : 'Top rated'}: ${top.n}${priceAt(top) !== Infinity ? ` at ${money(priceAt(top), top.cur)}${top.per === 'month' ? '/month' : ''}` : ''}${top.code ? ` with code ${top.code[0]}` : ''}.` : ''} Prices are the firm's list price minus any live public code.`
        : 'No verified prop firm matches that combination yet. Try a different account size or drop a filter.',
      blocks: [{ kind: 'props', items: list.slice(0, 8), size: sizeK || undefined }], highlight: [],
      followUps: ['Cheapest 100K prop challenge', 'Futures prop firms', 'Which prop firms closed?'],
    };
  }

  // 5. Single broker
  if (brokers.length >= 1) {
    const b = brokers[0];
    return {
      text: brokerSentence(b, safety),
      blocks: [{ kind: 'broker', b }], highlight: hl([b]),
      followUps: recommendable(b)
        ? [`Cashback on 40 lots with ${b.n}`, `${b.n} vs Pepperstone`, 'FCA brokers with MT5']
        : ['Show safer alternatives', 'Which brokers closed this year?'],
    };
  }

  // 6. Filtered search
  const anyFilter = f.regs.length || f.platforms.length || f.maxDeposit !== null || f.minLeverage !== null || f.lowCost || f.beginner || f.copy
    || has(q, / alternatives| best broker| best brokers| top broker| recommend| safest/);
  if (anyFilter) {
    if (has(q, / alternatives| safest| safe /) && !f.regs.length) f.confirmedOnly = true;
    const { list, sortedBy } = filterBrokers(idx, f);
    const ranked = has(q, / alternatives| safest/) ? list.filter((b) => hasTier1(b, true)) : list;
    const crit = describeFilters(f);
    const top = ranked[0];
    return {
      text: ranked.length
        ? `${plural(ranked.length, 'operating broker')} ${crit ? `${crit}` : (f.confirmedOnly ? 'with a confirmed top-tier licence' : 'match')}, ranked by ${sortedBy}. ${top ? `First is ${top.n} (${top.r.toFixed(1)}/10${typeof top.sp === 'number' && f.lowCost ? `, ${top.sp} pips` : ''}).` : ''}${f.regs.length && !f.confirmedOnly ? ' The table marks which licences we have confirmed.' : ''}`
        : `Nothing in the verified set ${crit || 'matches that'}. Loosen one condition — the deposit cap usually does it.`,
      blocks: [{ kind: 'brokers', items: ranked.slice(0, 8), sortedBy }],
      highlight: f.regs.map((r) => REG_JID[r]).filter(Boolean).concat(hl(ranked.slice(0, 8))),
      followUps: top ? [`Is ${top.n} safe?`, `${top.n} vs ${ranked[1]?.n || 'Pepperstone'}`, `Cashback on 40 lots with ${top.n}`] : EXAMPLES.slice(0, 3),
    };
  }

  // 7. Nothing recognised: suggest close names.
  const words = q.trim().split(' ').filter((w) => w.length >= 3);
  const near = idx.brokers.filter((b) => b.st !== 'dup' && words.some((w) => b.n.toLowerCase().startsWith(w) || b.s.startsWith(w))).slice(0, 4);
  return {
    text: near.length
      ? `I didn't catch a firm name. Did you mean ${listJoin(near.map((b) => b.n))}?`
      : `I can answer from licences, closures, warnings and prices. Try a broker or prop firm name, a regulator (FCA, ASIC, CySEC), a platform, or a deposit limit.`,
    blocks: near.length ? [{ kind: 'brokers', items: near, sortedBy: 'name match' }] : [{ kind: 'help' }],
    highlight: [], followUps: near.length ? near.map((b) => `Is ${b.n} safe?`) : EXAMPLES.slice(0, 4),
  };
}

export const REGULATOR_LABEL = REG_LABEL;
export { TIER1, regKey as canonicalRegulator };
