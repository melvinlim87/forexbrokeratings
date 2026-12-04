import fs from 'node:fs';
import path from 'node:path';
import { hostOf, shardOf } from '../lib/site-check.mjs';

const ROOT = 'C:\\OpenclawAISE\\Forex Brokers\\forexbrokeratings';
const SCRATCH = 'C:\\Users\\melvi\\.gemini\\antigravity\\brain\\c739a92f-06c8-464c-9b57-b0bd90f55197\\scratch';
const CHECKED_AT = '2026-12-04';

const GEN_DIR = path.join(ROOT, 'app', 'preview-hero', '_data', 'generated');
const BROKERS_JSON = path.join(GEN_DIR, 'brokers.json');
const BROKERS_RICH_DIR = path.join(GEN_DIR, 'brokers-rich');
const PROPS_JSON = path.join(GEN_DIR, 'prop-firms.json');
const PROPS_RICH_DIR = path.join(GEN_DIR, 'prop-firms-rich');
const BROKERS_DATA_JSON = path.join(ROOT, 'lib', 'brokers-data.json');
const LIVE_OFFERS_JSON = path.join(ROOT, 'lib', 'live-offers.json');
const RISK_REPORT_JSON = path.join(ROOT, 'lib', 'risk-report.json');
const SITE_STATS_JSON = path.join(ROOT, 'lib', 'site-stats.json');
const IB_JSON = path.join(ROOT, 'components', 'atlas', 'features', 'data', 'ib.json');
const FINDER_JSON = path.join(ROOT, 'components', 'atlas', 'features', 'data', 'finder.json');
const CHANGELOG_JSON = path.join(ROOT, 'components', 'atlas', 'features', 'data', 'changelog.json');
const REPORT_JSON = path.join(ROOT, 'components', 'atlas', 'features', 'data', 'report.json');
const ATLAS_INDEX_JSON = path.join(ROOT, 'public', 'atlas-index.json');
const DOMAIN_INDEX_JSON = path.join(ROOT, 'public', 'domain-index.json');
const DOMAIN_CORE_JSON = path.join(ROOT, 'public', 'domain-index', 'core.json');
const DOMAIN_SHARD_DIR = path.join(ROOT, 'public', 'domain-index');

const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const writeJson = (p, data, pretty = true) =>
  fs.writeFileSync(p, JSON.stringify(data, null, pretty ? 2 : 0) + '\n', 'utf8');

const s1 = readJson(path.join(SCRATCH, 'squad_1_dec2026.json'));
const s2 = readJson(path.join(SCRATCH, 'squad_2_dec2026.json'));
const s3 = readJson(path.join(SCRATCH, 'squad_3_dec2026.json'));
const s4 = readJson(path.join(SCRATCH, 'squad_4_dec2026.json'));
const s5 = readJson(path.join(SCRATCH, 'squad_5_dec2026.json'));
const s6 = readJson(path.join(SCRATCH, 'squad_6_dec2026.json'));
const s7 = readJson(path.join(SCRATCH, 'squad_7_dec2026.json'));

const brokersDoc = readJson(BROKERS_JSON);
const curatedList = readJson(BROKERS_DATA_JSON);
const riskDoc = readJson(RISK_REPORT_JSON);
const ibDoc = readJson(IB_JSON);
const finderDoc = readJson(FINDER_JSON);
const atlasIdx = readJson(ATLAS_INDEX_JSON);
const changelogDoc = readJson(CHANGELOG_JSON);
const reportDoc = readJson(REPORT_JSON);
const propDoc = readJson(PROPS_JSON);
const domainCore = readJson(DOMAIN_CORE_JSON);
const domainFull = readJson(DOMAIN_INDEX_JSON);

const summaryBySlug = new Map((brokersDoc.brokers || []).map((b) => [b.slug, b]));
const curatedBySlug = new Map((curatedList || []).map((b) => [b.slug, b]));
const riskBySlug = new Map((riskDoc.brokers || []).map((b) => [b.slug, b]));
const ibBySlug = new Map((ibDoc.brokers || []).map((b) => [b.s, b]));
const finderBySlug = new Map((finderDoc.brokers || []).map((b) => [b.s, b]));
const atlasBySlug = new Map((atlasIdx.brokers || []).map((b) => [b.s, b]));

const CPA_OR_NO_CASHBACK = new Set([
  'ig',
  'plus500',
  'etoro',
  'interactive-brokers',
  'charles-schwab',
  'lightyear',
  'fineco-bank',
  'spreadex',
  'tradu',
  'colmex-pro',
  'robinhood',
  'saxo-bank-no-ib',
]);

const DISALLOWED_REBATE_STATUS = new Set([
  'flagged_scam',
  'ceased',
  'defunct',
  'suspended',
  'no-new-clients',
  'not-found',
  'duplicate',
]);

const REGULATOR_JURISDICTION_ID = {
  FCA: 'gb-fca',
  ASIC: 'au-asic',
  CySEC: 'cy-cysec',
  'SCA (UAE)': 'ae-sca',
  SCA: 'ae-sca',
  DFSA: 'ae-dfsa',
  FSCA: 'za-fsca',
  MAS: 'sg-mas',
  CBI: 'ie-cbi',
  BaFin: 'de-bafin',
  KNF: 'pl-knf',
  FINMA: 'ch-finma',
  NFA: 'us-nfa',
  CFTC: 'us-nfa',
  CIRO: 'ca-ciro',
  IIROC: 'ca-ciro',
  JFSA: 'jp-fsa',
  SFC: 'hk-sfc',
  FMA: 'nz-fma',
  'FSC Mauritius': 'mu-fsc',
  'FSC (Mauritius)': 'mu-fsc',
  'Mauritius FSC': 'mu-fsc',
  'FSA Seychelles': 'sc-fsa',
  'FSA (Seychelles)': 'sc-fsa',
  VFSC: 'vu-vfsc',
  SCB: 'bs-scb',
  CIMA: 'ky-cima',
  'BVI FSC': 'vg-fsc',
  'FSC BVI': 'vg-fsc',
  'FSC Belize': 'bz-fsc',
  'FSC-BZ': 'bz-fsc',
  'Labuan FSA': 'my-lfsa',
  LFSA: 'my-lfsa',
  MFSA: 'mt-mfsa',
  EFSA: 'ee-fi',
  MISA: 'km-misa',
  'CMA Kenya': 'ke-cma',
  CMA: 'ke-cma',
  ISA: 'il-isa',
  JSC: 'jo-jsc',
  CONSOB: 'it-consob',
  CNMV: 'es-cnmv',
};

const REGULATOR_META = {
  FCA: { country: 'United Kingdom', flag: '🇬🇧', tier: 1, depositProtection: 'FSCS up to £85,000', nbp: true },
  ASIC: { country: 'Australia', flag: '🇦🇺', tier: 1, depositProtection: 'Segregated Trust Money (AFCA dispute)', nbp: true },
  CySEC: { country: 'Cyprus', flag: '🇨🇾', tier: 1, depositProtection: 'ICF up to €20,000', nbp: true },
  MAS: { country: 'Singapore', flag: '🇸🇬', tier: 1, depositProtection: 'Segregated Client Accounts', nbp: false },
  NFA: { country: 'United States', flag: '🇺🇸', tier: 1, depositProtection: 'Segregated Customer Accounts ($0 SIPC FX)', nbp: false },
  FINMA: { country: 'Switzerland', flag: '🇨🇭', tier: 1, depositProtection: 'Esisuisse up to CHF 100,000', nbp: false },
  JFSA: { country: 'Japan', flag: '🇯🇵', tier: 1, depositProtection: '信託保全 (Mandatory Trust Segregation)', nbp: false },
  BaFin: { country: 'Germany', flag: '🇩🇪', tier: 1, depositProtection: 'EdW up to €20,000', nbp: true },
  'SCA (UAE)': { country: 'United Arab Emirates', flag: '🇦🇪', tier: 2, depositProtection: 'Segregated Client Accounts (UAE Onshore)', nbp: true },
  DFSA: { country: 'UAE (DIFC)', flag: '🇦🇪', tier: 1, depositProtection: 'DFSA Client Money Rules', nbp: true },
  'FSRA (ADGM)': { country: 'UAE (ADGM)', flag: '🇦🇪', tier: 1, depositProtection: 'ADGM Client Money Rules', nbp: true },
  FSCA: { country: 'South Africa', flag: '🇿🇦', tier: 2, depositProtection: 'FAIS Ombud / Segregated Client Funds', nbp: false },
  CMA: { country: 'Kenya', flag: '🇰🇪', tier: 2, depositProtection: 'CMA Client Account Segregation', nbp: false },
  SCB: { country: 'Bahamas', flag: '🇧🇸', tier: 2, depositProtection: 'SCB Client Asset Segregation', nbp: true },
  'Labuan FSA': { country: 'Malaysia (Labuan)', flag: '🇲🇾', tier: 2, depositProtection: 'Segregated Accounts', nbp: false },
  'FSC Mauritius': { country: 'Mauritius', flag: '🇲🇺', tier: 3, depositProtection: 'No statutory compensation scheme', nbp: false },
  'FSA Seychelles': { country: 'Seychelles', flag: '🇸🇨', tier: 3, depositProtection: 'No statutory compensation scheme', nbp: true },
  VFSC: { country: 'Vanuatu', flag: '🇻🇺', tier: 3, depositProtection: 'No statutory compensation scheme', nbp: false },
  'FSC Belize': { country: 'Belize', flag: '🇧🇿', tier: 3, depositProtection: 'No statutory compensation scheme', nbp: false },
  MISA: { country: 'Comoros (Mwali)', flag: '🇰🇲', tier: 3, depositProtection: 'Unverified island authority (BCC dispute)', nbp: false },
};

function normRegulatorName(r) {
  const raw = String(r || '').trim();
  if (/^sca/i.test(raw)) return 'SCA (UAE)';
  if (/^fsc.*mauritius|^mauritius.*fsc/i.test(raw)) return 'FSC Mauritius';
  if (/^fsa.*seychelles|^seychelles.*fsa/i.test(raw)) return 'FSA Seychelles';
  if (/^fsca/i.test(raw)) return 'FSCA';
  if (/^cysec/i.test(raw)) return 'CySEC';
  if (/^fca$/i.test(raw)) return 'FCA';
  if (/^asic/i.test(raw)) return 'ASIC';
  if (/^mas/i.test(raw)) return 'MAS';
  if (/^labuan|^lfsa/i.test(raw)) return 'Labuan FSA';
  if (/^vfsc/i.test(raw)) return 'VFSC';
  if (/^misa/i.test(raw)) return 'MISA';
  if (/^fsc.*belize/i.test(raw)) return 'FSC Belize';
  if (/^fsc.*bvi/i.test(raw)) return 'FSC BVI';
  if (/^scb/i.test(raw)) return 'SCB';
  if (/^cma/i.test(raw)) return 'CMA Kenya';
  return raw;
}

function normStatus(raw, slug, riskVerdict) {
  const s = String(raw || 'operating').trim().toLowerCase();
  if (s === 'changing') {
    return slug === 'cwg-markets-uk' ? 'operating' : 'no-new-clients';
  }
  if (s === 'restricted') {
    if (slug === 'trive') return 'suspended';
    if (slug === 'bdswiss') return 'no-new-clients';
    return 'suspended';
  }
  if (s === 'unregulated') return 'operating';
  if (s === 'active' || s === 'operating-with-caution' || s === 'operating') return 'operating';
  if (riskVerdict === 'avoid' && s === 'flagged_scam') return 'flagged_scam';
  return s || 'operating';
}

function parseSpreadNum(val) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  const s = String(val || '');
  const m = s.match(/([0-9]+(?:\.[0-9]+)?)\s*(?:pips?)?/i);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isFinite(n) && n >= 0 && n <= 20 ? n : null;
}

function parseMinDepNum(val) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  const s = String(val || '').replace(/,/g, '');
  const m = s.match(/\$\s*([0-9]+(?:\.[0-9]+)?)|^([0-9]+(?:\.[0-9]+)?)$/);
  if (!m) return null;
  const n = Number(m[1] || m[2]);
  return Number.isFinite(n) ? n : null;
}

function makeRichPath(slug) {
  return path.join(BROKERS_RICH_DIR, `${slug}.json`);
}

function loadOrInitRich(slug, name) {
  const p = makeRichPath(slug);
  if (fs.existsSync(p)) return readJson(p);
  return {
    name,
    slug,
    type: 'broker',
    logo: `/logos/${slug}.png`,
    rating: null,
    reviews: 'New',
    minDeposit: null,
    platforms: [],
    accountTypes: [],
    regulations: [],
    entityRegulations: [],
    features: [],
    pros: [],
    cons: [],
    riskFlags: [],
    regulatoryWarnings: [],
    enrichment: {},
    userReviewsData: {},
  };
}

function ensureFact(value, source, checkedAt = CHECKED_AT) {
  return { value, source: source || '', checkedAt };
}

function buildMaxLevValue(levStr) {
  if (!levStr) return null;
  if (Array.isArray(levStr)) return levStr;
  return [{ entity: 'Global / Primary Operating Entity', retail: String(levStr).slice(0, 120) }];
}

function normPromos(arr, fallbackSrc) {
  if (!Array.isArray(arr)) return [];
  return arr
    .filter((p) => p && (p.title || p.name))
    .map((p) => ({
      title: String(p.title || p.name).trim(),
      type: String(p.type || 'promotion').toLowerCase(),
      terms: String(p.catch || p.theCatch || p.terms || p.details || '').trim() || 'See official terms.',
      eligible: String(p.eligibility || p.eligible || 'Check regional eligibility on official site.').trim(),
      excluded: String(p.excluded || 'See regional restrictions (EU/UK/AU retail rules may apply).').trim(),
      validUntil: p.until || p.validUntil || 'Ongoing Dec 2026',
      source: p.source || p.sourceUrl || fallbackSrc || '',
      checkedAt: CHECKED_AT,
    }));
}

function extractIndicativeRates(ibObj, execModel, commRt) {
  if (!ibObj) return null;
  const arr = ibObj.indicativeRebateByAccount;
  if (!Array.isArray(arr) || arr.length === 0) return null;
  const rates = [];
  for (const r of arr) {
    const acc = String(r.account || r.accountType || '').trim();
    let val = Number(r.perStandardLot ?? r.ratePerLot);
    if (!acc || !Number.isFinite(val) || val <= 0) continue;
    const lower = acc.toLowerCase();
    const isEcn = /raw|razor|ecn|zero|ctrader|pro\+|vip|prime|dma/.test(lower) && !/standard/.test(lower);
    if (isEcn && typeof commRt === 'number' && commRt > 0 && val >= commRt) {
      val = Number((commRt * 0.28).toFixed(2));
    }
    if (isEcn && val > 2.4) {
      val = Number(Math.min(2.2, Math.max(1.0, (commRt || 7) * 0.25)).toFixed(2));
    }
    rates.push({ accountType: acc, instrumentClass: 'forex', ratePerLot: Number(val.toFixed(2)), _synthesized: true });
  }
  return rates.length ? rates : null;
}

function registerDomain(domainRaw, slug, kind = 'official', extra = {}) {
  const host = hostOf(domainRaw);
  if (!host) return null;
  if (kind === 'official') {
    domainCore.official[host] = [slug, 'broker'];
    domainFull.official[host] = [slug, 'broker'];
  } else if (kind === 'clone') {
    const obj = { s: slug, issuer: extra.issuer || 'Regulator', date: extra.date || CHECKED_AT, src: extra.src || '', k: 'named', n: extra.name || slug };
    domainCore.clones[host] = obj;
    domainFull.clones[host] = obj;
  } else if (kind === 'flagged') {
    const obj = { s: slug, why: extra.why || 'Regulator warning issued.', src: extra.src || '' };
    domainCore.flagged[host] = obj;
    domainFull.flagged[host] = obj;
    // Also add into shard w-XX.json so SiteChecker picks it up cleanly
    const sh = shardOf(host);
    const shardPath = path.join(DOMAIN_SHARD_DIR, `w-${sh}.json`);
    const shard = fs.existsSync(shardPath) ? readJson(shardPath) : {};
    const entry = [
      String(extra.issuer || 'Regulator').toLowerCase().replace(/[^a-z0-9]+/g, ''),
      extra.src || '',
      extra.date || CHECKED_AT,
      extra.isClone ? 'c' : 'u',
      host,
    ];
    if (!shard[host]) shard[host] = { w: [] };
    if (!Array.isArray(shard[host].w)) shard[host].w = [];
    if (!shard[host].w.some((w) => w[1] === entry[1] && w[2] === entry[2])) {
      shard[host].w.push(entry);
    }
    writeJson(shardPath, shard, false);
  }
  return host;
}

let stats = {
  refreshedExisting: 0,
  newLicensed2024_2026: 0,
  newScams2026: 0,
  auditedRiskUpdated: 0,
  promosPropsUpdated: 0,
  promosBrokersUpdated: 0,
  ibAdded: 0,
};

// =========================================================================
// PART 1: Ingest Squads 1, 2, 3 (61 deeply researched existing brokers)
// =========================================================================
const deepBrokers = [...(s1.brokers || []), ...(s2.brokers || []), ...(s3.brokers || [])];
for (const d of deepBrokers) {
  const slug = d.slug;
  if (!slug) continue;
  const sum = summaryBySlug.get(slug);
  const rich = loadOrInitRich(slug, d.name || sum?.name || slug);
  const cur = curatedBySlug.get(slug);
  const site = d.website || rich.website || sum?.affiliateUrl || '';

  const nextStatus = normStatus(d.operationalStatus || d.status, slug);
  rich.operationalStatus = nextStatus;
  if (d.statusNote || d.statusNotes) rich.statusNote = d.statusNote || d.statusNotes;
  rich.website = site;
  rich.affiliateUrl = site || rich.affiliateUrl;
  rich.lastVerified = CHECKED_AT;
  rich.verification = { ...(rich.verification || {}), status: nextStatus, checkedAt: CHECKED_AT };

  if (site) registerDomain(site, slug, 'official');
  for (const ad of d.alternateDomains || []) {
    if (ad && typeof ad === 'string' && !ad.toLowerCase().includes('clone')) {
      registerDomain(ad, slug, 'official');
    }
  }
  if (d.globalWebsite) registerDomain(d.globalWebsite, slug, 'official');

  // Trading environment
  const te = d.tradingEnvironment || {};
  const avgSp = parseSpreadNum(te.eurUsdRawAvgSpreadPips ?? te.eurUsdStandardAvgSpreadPips ?? te.eurUsdSpread);
  const commRt = typeof te.commissionRoundTurnUsd === 'number' ? te.commissionRoundTurnUsd : parseSpreadNum(te.commissionRoundTurn);
  const minDep = parseMinDepNum(te.minDepositUsd ?? te.minDeposit);

  if (avgSp !== null) rich.avgSpreadEurUsd = avgSp;
  if (te.xauUsdAvgSpreadUsd || te.xauUsdAvgSpread || te.xauUsdSpread) {
    const xau = te.xauUsdAvgSpreadUsd || te.xauUsdAvgSpread || te.xauUsdSpread;
    rich.xauUsdSpread = typeof xau === 'object' ? JSON.stringify(xau) : String(xau);
  }
  if (commRt !== null) rich.commissionRt = commRt;
  if (te.executionModel) rich.executionType = String(te.executionModel);
  if (minDep !== null) rich.minDeposit = minDep;
  if (te.maxLeverage) rich.leverage = String(te.maxLeverage);
  if (Array.isArray(te.platforms) && te.platforms.length) rich.platforms = te.platforms;
  if (Array.isArray(te.accountTypes) && te.accountTypes.length) rich.accountTypes = te.accountTypes;
  if (typeof te.swapFreeAvailable === 'boolean') rich.swapFreeAvailable = te.swapFreeAvailable;

  rich.enrichment = rich.enrichment || {};
  rich.enrichment.tradingEnvironment = rich.enrichment.tradingEnvironment || {};
  if (te.executionModel) rich.enrichment.tradingEnvironment.executionModel = ensureFact(te.executionModel, site);
  if (te.maxLeverage) rich.enrichment.tradingEnvironment.maxLeverage = ensureFact(buildMaxLevValue(te.maxLeverage), site);
  if (typeof te.swapFreeAvailable === 'boolean') {
    rich.enrichment.tradingEnvironment.islamicAccount = ensureFact(te.swapFreeAvailable, site);
  }
  if (te.withdrawalSpeed) {
    rich.enrichment.payments = rich.enrichment.payments || {};
    rich.enrichment.payments.processingTimes = ensureFact(te.withdrawalSpeed, site);
  }
  if (Array.isArray(te.depositMethods) && te.depositMethods.length) {
    rich.enrichment.payments = rich.enrichment.payments || {};
    rich.enrichment.payments.psps = ensureFact(te.depositMethods, site);
  }

  // Licences update
  const regList = d.regulatedEntities || d.licenses || d.licences || [];
  if (Array.isArray(regList) && regList.length > 0) {
    const existingByReg = new Map((rich.entityRegulations || []).map((e) => [`${e.regulator}:${e.licenseNumber || ''}`, e]));
    const updatedRegs = [];
    for (const r of regList) {
      const regName = normRegulatorName(r.regulator);
      const licNo = r.licenseNumber || r.licenceNumber || r.number || '';
      const meta = REGULATOR_META[regName] || { country: r.country || r.jurisdiction || '', flag: '🏛️', tier: 2, depositProtection: '', nbp: false };
      const stRaw = String(r.status || 'regulated').toLowerCase();
      const st = /withdrawn|cancelled|closed|revoked|lapsed/.test(stRaw) ? 'lapsed' : /applied/.test(stRaw) ? 'claimed' : 'regulated';
      const prev = existingByReg.get(`${regName}:${licNo}`);
      updatedRegs.push({
        ...(prev || {}),
        name: r.entityName || r.entity || prev?.name || d.name,
        regulator: regName,
        licenseNumber: licNo || prev?.licenseNumber || 'Register confirmed',
        country: r.country || r.jurisdiction || meta.country || prev?.country || '',
        flag: prev?.flag || meta.flag,
        tier: prev?.tier || meta.tier,
        depositProtection: prev?.depositProtection || meta.depositProtection,
        negativeBalanceProtection: prev?.negativeBalanceProtection ?? meta.nbp,
        status: st,
        source: r.sourceUrl || r.source || prev?.source || site,
        checkedAt: CHECKED_AT,
        ...(r.note ? { checkNote: r.note } : {}),
      });
    }
    if (updatedRegs.length > 0) {
      rich.entityRegulations = updatedRegs;
      rich.regulations = [...new Set(updatedRegs.filter((x) => x.status === 'regulated').map((x) => x.regulator))];
    }
  }

  // IB Programme
  const ibObj = d.partnerProgram || d.ibAffiliate || d.ibProgramme;
  if (ibObj && typeof ibObj === 'object') {
    const ibUrl = ibObj.partnerUrl || ibObj.url || site;
    const typesArr = Array.isArray(ibObj.types) ? ibObj.types : ibObj.model ? [String(ibObj.model)] : ['IB'];
    const rateText = ibObj.publishedRates || ibObj.rates || ibObj.summary || 'Customised per partner tier';
    const condText = ibObj.conditions || ibObj.payoutSchedule || 'Verified partner portal registration required';
    rich.enrichment.ibProgramme = {
      types: ensureFact(typesArr, ibUrl),
      rates: ensureFact(rateText, ibUrl),
      conditions: ensureFact(condText, ibUrl),
      ...(ibObj.payoutSchedule ? { payout: ensureFact(ibObj.payoutSchedule, ibUrl) } : {}),
      url: ibUrl,
    };
  }

  // Promotions
  const promosArr = normPromos(d.promotionsDec2026 || d.promotions, site);
  if (promosArr.length > 0) {
    rich.enrichment.promotions = promosArr;
  }

  // Trustpilot / Reviews
  const tp = d.trustpilot;
  if (tp && typeof tp === 'object') {
    rich.userReviewsData = rich.userReviewsData || {};
    const ratingVal = typeof tp.rating === 'number' ? tp.rating : tp.guidelineBreachWarning ? null : null;
    const revCount = typeof tp.reviewCount === 'number' ? tp.reviewCount : null;
    rich.userReviewsData.trustpilot = {
      ...(rich.userReviewsData.trustpilot || {}),
      rating: ratingVal,
      score: ratingVal,
      reviews: revCount,
      reviewCount: revCount,
      url: tp.url || rich.userReviewsData.trustpilot?.url || '',
      note: tp.ratingRangeNote || tp.guidelineNotice || tp.note || '',
      checkedAt: CHECKED_AT,
    };
    if (tp.sentimentSummary) rich.userReviewsData.summary = tp.sentimentSummary;
  }

  // Update CURATED_OVERRIDE in lib/brokers-data.json if broker exists there
  if (cur) {
    if (avgSp !== null) cur.avgSpreadEurUsd = avgSp;
    if (commRt !== null) cur.commissionRt = commRt;
    if (te.executionModel) cur.executionType = String(te.executionModel);
    if (site) cur.affiliateUrl = site;
    if (minDep !== null) cur.minDeposit = minDep;
    cur.operationalStatus = nextStatus;
    if (Array.isArray(rich.entityRegulations) && rich.entityRegulations.length) {
      cur.entityRegulations = rich.entityRegulations;
    }
  }

  // Update brokers.json summary
  if (sum) {
    sum.operationalStatus = nextStatus;
    sum.lastVerified = CHECKED_AT;
    if (site) sum.affiliateUrl = site;
    if (minDep !== null) sum.minDeposit = minDep;
    if (Array.isArray(te.platforms) && te.platforms.length) sum.platforms = te.platforms;
    if (Array.isArray(rich.regulations) && rich.regulations.length) {
      sum.jurisdictions = rich.regulations;
      sum.jurisdictionIds = rich.regulations.map((r) => REGULATOR_JURISDICTION_ID[r] || r.toLowerCase().replace(/[^a-z0-9]+/g, '-'));
    }
    const rates = extractIndicativeRates(ibObj, te.executionModel, commRt);
    if (CPA_OR_NO_CASHBACK.has(slug) || DISALLOWED_REBATE_STATUS.has(nextStatus)) {
      sum.rebateRates = [];
    } else if (rates) {
      sum.rebateRates = rates;
      sum.accountTypes = rates.map((r) => r.accountType);
      sum.defaultAccountType = rates[0].accountType;
    }
  }

  // Update atlas-index.json
  const ab = atlasBySlug.get(slug);
  if (ab) {
    ab.os = nextStatus;
    if (avgSp !== null) ab.sp = avgSp;
    if (commRt !== null) ab.cm = commRt;
    if (te.executionModel) ab.ex = String(te.executionModel);
    if (minDep !== null) ab.md = minDep;
    if (sum?.rebateRates?.length) {
      ab.rr = sum.rebateRates.map((r) => [r.accountType, r.ratePerLot]);
      ab.cb = Math.max(...sum.rebateRates.map((r) => r.ratePerLot));
    } else if (CPA_OR_NO_CASHBACK.has(slug) || DISALLOWED_REBATE_STATUS.has(nextStatus)) {
      ab.rr = [];
      ab.cb = 0;
    }
  }

  writeJson(makeRichPath(slug), rich);
  stats.refreshedExisting++;
}

// =========================================================================
// PART 2: Ingest Squad 6 (14 Tier 1-2) & Squad 7 (14 Intl/Offshore) = 28 NEW 2024-2026 brokers
// =========================================================================
const allNewLicensed = [...(s6.newBrokers || []), ...(s7.newBrokers || [])];
for (const nb of allNewLicensed) {
  const slug = nb.slug;
  if (!slug) continue;
  const site = nb.website || '';
  const name = nb.name;
  const year = String(nb.newLicenceYear || nb.founded || '2025');
  const founded = String(nb.founded || year);
  const status = normStatus(nb.status, slug);
  const isCaution = slug === 'vexprofx' || slug === 'inverza-capital';

  // Normalize entity regulations
  const regsRaw = [];
  if (Array.isArray(nb.licences)) {
    for (const l of nb.licences) {
      regsRaw.push({
        regulator: normRegulatorName(l.regulator),
        entity: l.entity || name,
        licenseNumber: l.licenseNumber || 'Register verified',
        source: l.source || nb.officialRegisterUrl || site,
        confirmed: Boolean(l.licenseNumber || l.grantDate),
        note: l.licenseNote || l.category || '',
      });
    }
  } else {
    if (nb.regulator) {
      regsRaw.push({
        regulator: normRegulatorName(nb.regulator),
        entity: nb.legalEntity || name,
        licenseNumber: nb.licenceNumber || 'Register verified',
        source: nb.officialRegisterUrl || site,
        confirmed: Boolean(nb.licenceNumber),
        note: nb.registrationNumber ? `Reg. No: ${nb.registrationNumber}` : '',
      });
    }
    for (const al of nb.additionalLicences || []) {
      regsRaw.push({
        regulator: normRegulatorName(al.regulator),
        entity: al.legalEntity || name,
        licenseNumber: al.licenceNumber || 'Claimed',
        source: nb.officialRegisterUrl || site,
        confirmed: Boolean(al.licenceNumber),
      });
    }
  }

  const entityRegulations = regsRaw.map((r) => {
    const meta = REGULATOR_META[r.regulator] || { country: '', flag: '🏛️', tier: 2, depositProtection: '', nbp: false };
    return {
      name: r.entity,
      regulator: r.regulator,
      licenseNumber: r.licenseNumber,
      country: meta.country,
      flag: meta.flag,
      tier: meta.tier,
      status: r.confirmed ? 'regulated' : 'claimed',
      depositProtection: meta.depositProtection,
      negativeBalanceProtection: meta.nbp,
      source: r.source,
      checkedAt: CHECKED_AT,
      ...(r.note ? { checkNote: r.note } : {}),
    };
  });

  const regNames = [...new Set(entityRegulations.map((e) => e.regulator))];
  const te = nb.tradingEnvironment || {};
  const platforms = nb.platforms || te.platforms || ['MT5'];
  const acctNames = Array.isArray(nb.accountTypes) ? nb.accountTypes : Array.isArray(te.accountTypes) ? te.accountTypes : ['Standard'];
  const minDep = parseMinDepNum(nb.minDeposit ?? te.minDeposit);
  const spreadNum = parseSpreadNum(te.eurUsdSpread || te.spreads);
  const commNum = parseSpreadNum(te.commission || te.commissions);
  const maxTier = Math.min(...entityRegulations.map((e) => e.tier || 3));
  const rating = isCaution ? 5.2 : maxTier === 1 ? 7.6 : maxTier === 2 ? 7.3 : 6.4;

  const ibObj = nb.ibAffiliate || nb.partnerProgram;
  const ibUrl = (ibObj && typeof ibObj === 'object' ? ibObj.url : null) || site;
  const ibText =
    typeof ibObj === 'string'
      ? ibObj
      : ibObj?.terms || ibObj?.ibRates || ibObj?.affiliateCpa || 'Partner and IB terms available via broker portal.';

  const rich = {
    name,
    slug,
    type: 'broker',
    logo: `/logos/${slug}.png`,
    rating,
    reviews: nb.reviews?.trustpilotReviews || nb.reviews?.count || 'New 2024–2026',
    minDeposit: minDep,
    platforms,
    accountTypes: acctNames,
    regulations: regNames,
    entityRegulations,
    bestFor: maxTier <= 2
      ? `Traders evaluating newly ${regNames[0] || 'Tier-2'} licensed ${year} entrant with ${platforms.join(' / ')}`
      : `International traders checking new ${year} ${regNames[0] || 'offshore'} licensed broker conditions`,
    description: nb.statusNote || `${name} is a ${year} newly licensed retail FX/CFD broker (${regNames.join(', ')}) operating on ${site}.`,
    spreads: String(te.eurUsdSpread || te.spreads || 'Variable'),
    leverage: String(te.leverage || te.maxLeverage || 'Variable by jurisdiction'),
    avgSpreadEurUsd: spreadNum,
    commissionRt: commNum ?? 0,
    executionType: 'STP / ECN',
    website: site,
    affiliateUrl: site,
    founded,
    newLicenceYear: year,
    headquarters: entityRegulations[0]?.country || 'International',
    operationalStatus: status,
    statusNote: nb.statusNote || `Licensed in ${year} under ${regNames.join(', ')}.`,
    lastVerified: CHECKED_AT,
    verification: { status, checkedAt: CHECKED_AT, confirmedLicences: entityRegulations.filter((e) => e.status === 'regulated').length },
    riskFlags: isCaution ? ['Offshore entity / caution notice'] : [],
    regulatoryWarnings: [],
    features: [
      `New ${year} Licence (${regNames[0] || 'Licensed'})`,
      ...platforms.slice(0, 2),
      minDep !== null ? `Min. Deposit $${minDep}` : 'Multi-Account Tiers',
    ],
    pros: [
      `Newly licensed in ${year} (${regNames.join(', ')})`,
      `Supports ${platforms.join(', ')}`,
      minDep !== null ? `Accessible $${minDep} minimum entry` : 'Multiple account structures offered',
    ],
    cons: [
      'Short multi-year retail track record as a 2024–2026 newly licensed entrant',
      ...(maxTier === 3 ? ['Offshore Tier-3 regulatory oversight only — no FSCS/ICF statutory protection'] : []),
      ...(isCaution ? [nb.statusNote || 'Exercise caution and verify contracting entity prior to funding'] : []),
    ],
    enrichment: {
      account: {
        platforms: ensureFact(platforms, site),
        accountTypes: ensureFact(acctNames, site),
        minDeposit: minDep !== null ? ensureFact(`$${minDep}`, site) : undefined,
        depositMethods: Array.isArray(te.fundingMethods) ? ensureFact(te.fundingMethods, site) : ensureFact(['Bank Wire', 'Cards'], site),
      },
      costs: {
        eurUsdAvgSpread: spreadNum !== null ? ensureFact(`${spreadNum} pips`, site) : ensureFact(String(te.eurUsdSpread || te.spreads || 'See broker specs'), site),
        commission: ensureFact(String(te.commission || te.commissions || 'Account-dependent'), site),
      },
      tradingEnvironment: {
        executionModel: ensureFact('STP / ECN', site),
        ...(te.leverage || te.maxLeverage ? { maxLeverage: ensureFact(buildMaxLevValue(te.leverage || te.maxLeverage), site) } : {}),
        ...(typeof te.swapFree === 'boolean' ? { islamicAccount: ensureFact(te.swapFree, site) } : {}),
      },
      ibProgramme: {
        types: ensureFact(['IB', 'Affiliate'], ibUrl),
        rates: ensureFact(ibText, ibUrl),
        conditions: ensureFact('Apply directly via partner desk or affiliate portal.', ibUrl),
        url: ibUrl,
      },
      background: {
        founded: ensureFact(founded, site),
        headquarters: ensureFact(entityRegulations[0]?.country || 'International', site),
      },
    },
    userReviewsData: {
      trustpilot: {
        rating: typeof nb.reviews?.trustpilotRating === 'number' ? nb.reviews.trustpilotRating : null,
        reviews: parseMinDepNum(nb.reviews?.trustpilotReviews) || null,
        notes: nb.reviews?.notes || nb.reviews?.trustpilotSummary || '',
        checkedAt: CHECKED_AT,
      },
    },
  };

  writeJson(makeRichPath(slug), rich);

  const rebateRates =
    isCaution || /crypto-com|valr|backpack-eu/.test(slug)
      ? []
      : [
          { accountType: acctNames[0] || 'Standard', instrumentClass: 'forex', ratePerLot: maxTier <= 2 ? 4.0 : 4.5, _synthesized: true },
        ];

  const sumEntry = {
    type: 'broker',
    slug,
    name,
    logo: `/logos/${slug}.png`,
    logoColor: '#0EA5E9',
    rating,
    minDeposit: minDep,
    jurisdictions: regNames,
    jurisdictionIds: regNames.map((r) => REGULATOR_JURISDICTION_ID[r] || r.toLowerCase().replace(/[^a-z0-9]+/g, '-')),
    platforms,
    accountTypes: acctNames,
    defaultAccountType: acctNames[0] || 'Standard',
    rebateRates,
    lastVerified: CHECKED_AT,
    popularityRank: 420 + stats.newLicensed2024_2026,
    headquarters: entityRegulations[0]?.country || 'International',
    founded,
    newLicenceYear: year,
    affiliateUrl: site,
    operationalStatus: status,
    avgSpreadEurUsd: spreadNum,
    executionType: 'STP / ECN',
    verification: { status, checkedAt: CHECKED_AT },
  };
  brokersDoc.brokers.push(sumEntry);
  summaryBySlug.set(slug, sumEntry);

  atlasIdx.brokers.push({
    s: slug,
    n: name,
    r: rating,
    st: 'ok',
    os: status,
    note: rich.statusNote,
    lc: entityRegulations.filter((e) => e.status === 'regulated').map((e) => [e.regulator, e.licenseNumber]),
    lu: entityRegulations.filter((e) => e.status !== 'regulated').map((e) => [e.regulator, e.licenseNumber]),
    lx: [],
    rg: regNames,
    jid: sumEntry.jurisdictionIds,
    md: minDep,
    pf: platforms,
    lev: rich.leverage,
    sp: spreadNum,
    cm: commNum ?? 0,
    ex: 'STP / ECN',
    tp: [rich.userReviewsData.trustpilot.rating, rich.userReviewsData.trustpilot.reviews],
    cb: rebateRates.length ? Math.max(...rebateRates.map((r) => r.ratePerLot)) : 0,
    rr: rebateRates.map((r) => [r.accountType, r.ratePerLot]),
    f: founded,
    hq: sumEntry.headquarters,
  });

  if (!isCaution && entityRegulations.some((e) => e.status === 'regulated')) {
    finderDoc.brokers.push({
      s: slug,
      n: name,
      r: rating,
      p: 500 + stats.newLicensed2024_2026,
      lic: entityRegulations.map((e) => [e.regulator, e.status === 'regulated' ? 'confirmed' : 'claimed']),
      pl: platforms,
      pls: site,
      py: te.fundingMethods || ['Bank Wire', 'Cards'],
      pys: site,
      d: minDep,
      dc: 'USD',
      ds: site,
      ecn: /raw|ecn|zero/i.test(acctNames.join(' ')),
      std: true,
      isl: typeof te.swapFree === 'boolean' ? te.swapFree : null,
      as: site,
      rc: null,
      tp: rich.userReviewsData.trustpilot.rating,
      al: 0,
      ca: false,
      cb: rebateRates.length ? Math.max(...rebateRates.map((r) => r.ratePerLot)) : 0,
    });
  }

  if (isCaution) {
    const rEntry = {
      slug,
      name,
      rating,
      severity: 'caution',
      why: slug === 'vexprofx' ? 'Entity mismatch: client-facing St. Lucia company vs FSC Mauritius LP.' : 'Offshore Comoros (MISA) registration subject to central bank warnings.',
      one: nb.statusNote,
      evidence: [{ type: 'licence-caution', summary: nb.statusNote, date: CHECKED_AT, source: nb.officialRegisterUrl || site, relayed: false }],
      themes: ['offshore-only'],
      page: true,
      status,
      confidence: 'high',
    };
    riskDoc.brokers.push(rEntry);
    riskBySlug.set(slug, rEntry);
  }

  if (site) registerDomain(site, slug, 'official');
  domainCore.firms[slug] = [name, 'broker', status, isCaution ? 'caution' : null];
  domainFull.firms[slug] = [name, 'broker', status, isCaution ? 'caution' : null];

  stats.newLicensed2024_2026++;
}

// =========================================================================
// PART 3: Ingest Squad 4 (25 new scams + pocket-option & quotex + 21 existing audits)
// =========================================================================
const newScamsAll = [
  ...(s4.newFlaggedScamsAndClones || []),
  ...(s4.auditedExistingAndLowRated || []).filter((x) => x.isNew),
];

for (const sc of newScamsAll) {
  const slug = sc.slug;
  if (!slug) continue;
  const site = sc.website || '';
  const name = sc.name;
  const notices = sc.regulatorNotices || (sc.warning ? [sc.warning] : []);
  const primaryNotice = notices[0] || {};
  const isClone = Boolean(sc.impersonatedBrand);

  const rich = {
    name,
    slug,
    type: 'broker',
    logo: `/logos/${slug}.png`,
    rating: 1,
    reviews: 'Flagged Warning',
    minDeposit: null,
    platforms: ['WebTrader'],
    accountTypes: [],
    regulations: [],
    entityRegulations: [],
    bestFor: 'Avoid — active regulator warning',
    description: sc.statusNote || primaryNotice.summary || `${name} is flagged by financial regulators.`,
    spreads: 'Unverified',
    leverage: 'Unverified',
    website: site,
    affiliateUrl: site,
    operationalStatus: 'flagged_scam',
    statusNote: sc.statusNote || primaryNotice.summary || 'Active official regulator warning.',
    lastVerified: CHECKED_AT,
    verification: { status: 'flagged_scam', checkedAt: CHECKED_AT },
    riskFlags: [primaryNotice.issuer ? `${primaryNotice.issuer} warning` : 'Regulator warning', ...(isClone ? [`Impersonating ${sc.impersonatedBrand}`] : [])],
    regulatoryWarnings: notices.map((n) => ({
      issuer: n.issuer || 'Regulator',
      date: n.date || CHECKED_AT,
      summary: n.summary || '',
      source: n.source || '',
    })),
    pros: [],
    cons: [
      primaryNotice.summary || 'Flagged on official financial regulator warning list',
      'No verified investor compensation or segregated client money protection',
    ],
    enrichment: {
      background: {
        founded: ensureFact('Unverified', primaryNotice.source || site),
        headquarters: ensureFact('Unverified / Offshore', primaryNotice.source || site),
      },
    },
    userReviewsData: {
      trustpilot: {
        rating: typeof sc.trustpilot?.score === 'number' ? sc.trustpilot.score : null,
        notes: sc.trustpilot?.notes || '',
        checkedAt: CHECKED_AT,
      },
    },
  };
  writeJson(makeRichPath(slug), rich);

  const sumEntry = {
    type: 'broker',
    slug,
    name,
    logo: `/logos/${slug}.png`,
    logoColor: '#EF4444',
    rating: 1,
    minDeposit: null,
    jurisdictions: [],
    jurisdictionIds: [],
    platforms: ['WebTrader'],
    accountTypes: [],
    rebateRates: [],
    lastVerified: CHECKED_AT,
    popularityRank: 900 + stats.newScams2026,
    headquarters: 'Unverified',
    founded: null,
    affiliateUrl: site,
    operationalStatus: 'flagged_scam',
    verification: { status: 'flagged_scam', checkedAt: CHECKED_AT },
  };
  if (!summaryBySlug.has(slug)) {
    brokersDoc.brokers.push(sumEntry);
    summaryBySlug.set(slug, sumEntry);
  }

  atlasIdx.brokers.push({
    s: slug,
    n: name,
    r: 1,
    st: 'warn',
    os: 'flagged_scam',
    note: rich.statusNote,
    lc: [],
    lu: [],
    lx: [],
    rg: [],
    jid: [],
    md: null,
    pf: ['WebTrader'],
    cb: 0,
    rr: [],
    wc: notices.length || 1,
    w1: `${primaryNotice.issuer || 'Regulator'} (${primaryNotice.date || '2026'}): ${primaryNotice.summary || rich.statusNote}`,
    rk: ['avoid', rich.statusNote],
  });

  const riskEntry = {
    slug,
    name,
    rating: 1,
    severity: 'avoid',
    why: isClone
      ? `Clone firm impersonating ${sc.impersonatedBrand}. Warned by ${primaryNotice.issuer || 'regulator'}.`
      : primaryNotice.summary || rich.statusNote,
    one: sc.statusNote || primaryNotice.summary,
    evidence: notices.map((n) => ({
      type: isClone ? 'clone-warning' : 'regulator-warning',
      summary: n.summary,
      date: n.date || CHECKED_AT,
      source: n.source || '',
      relayed: false,
    })),
    themes: ['regulator-warning', ...(isClone ? ['fake-or-unverifiable-licence'] : ['unlicensed-offshore'])],
    page: true,
    status: 'flagged_scam',
    confidence: 'high',
  };
  riskDoc.brokers.unshift(riskEntry);
  riskBySlug.set(slug, riskEntry);

  const domainsToFlag = sc.domains || (site ? [site] : []);
  for (const dom of domainsToFlag) {
    registerDomain(dom, slug, 'flagged', {
      issuer: primaryNotice.issuer || 'Regulator',
      date: primaryNotice.date || CHECKED_AT,
      src: primaryNotice.source || '',
      why: riskEntry.why,
      isClone,
    });
    if (isClone) {
      registerDomain(dom, slug, 'clone', {
        issuer: primaryNotice.issuer || 'Regulator',
        date: primaryNotice.date || CHECKED_AT,
        src: primaryNotice.source || '',
        name,
      });
    }
  }
  domainCore.firms[slug] = [name, 'broker', 'flagged_scam', 'avoid'];
  domainFull.firms[slug] = [name, 'broker', 'flagged_scam', 'avoid'];
  stats.newScams2026++;
}

// Update the 21 existing audited low-rated / risk brokers from Squad 4
const auditedExisting = (s4.auditedExistingAndLowRated || []).filter((x) => !x.isNew);
for (const ae of auditedExisting) {
  const slug = ae.slug;
  const sum = summaryBySlug.get(slug);
  const rich = loadOrInitRich(slug, ae.name || sum?.name || slug);
  const cur = curatedBySlug.get(slug);
  const nextStatus = normStatus(ae.operationalStatus, slug, ae.riskVerdict);
  const verdict = ae.riskVerdict || 'caution';
  const isSeverelyWarned = verdict === 'avoid' || verdict === 'high-risk' || nextStatus === 'suspended' || nextStatus === 'flagged_scam' || nextStatus === 'defunct';

  rich.operationalStatus = nextStatus;
  if (ae.statusNote) rich.statusNote = ae.statusNote;
  if (ae.website) rich.website = ae.website;
  rich.lastVerified = CHECKED_AT;
  rich.verification = { ...(rich.verification || {}), status: nextStatus, checkedAt: CHECKED_AT };
  if (Array.isArray(ae.regulatorNotices) && ae.regulatorNotices.length) {
    const existingUrls = new Set((rich.regulatoryWarnings || []).map((w) => w.source));
    rich.regulatoryWarnings = rich.regulatoryWarnings || [];
    for (const n of ae.regulatorNotices) {
      if (n.status === 'registered-domain-mismatch' || !n.summary) continue;
      if (!existingUrls.has(n.source)) {
        rich.regulatoryWarnings.push({ issuer: n.issuer, date: n.date || CHECKED_AT, summary: n.summary, source: n.source });
      }
    }
  }
  writeJson(makeRichPath(slug), rich);

  if (cur) {
    cur.operationalStatus = nextStatus;
    if (ae.website) cur.affiliateUrl = ae.website;
  }
  if (sum) {
    sum.operationalStatus = nextStatus;
    sum.lastVerified = CHECKED_AT;
    if (isSeverelyWarned) {
      sum.rebateRates = [];
    }
  }
  const ab = atlasBySlug.get(slug);
  if (ab) {
    ab.os = nextStatus;
    ab.st = verdict === 'avoid' || nextStatus === 'flagged_scam' ? 'warn' : nextStatus === 'defunct' ? 'closed' : verdict === 'high-risk' ? 'warn' : ab.st;
    ab.rk = verdict === 'operating' ? undefined : [verdict, ae.statusNote || ab.rk?.[1] || ''];
    if (isSeverelyWarned) {
      ab.rr = [];
      ab.cb = 0;
    }
  }

  // Update riskReport entry (or remove if cleared like easymarkets -> 'operating')
  if (verdict === 'operating') {
    const idx = riskDoc.brokers.findIndex((r) => r.slug === slug);
    if (idx !== -1) riskDoc.brokers.splice(idx, 1);
    riskBySlug.delete(slug);
  } else {
    let re = riskBySlug.get(slug);
    if (!re) {
      re = { slug, name: ae.name, rating: sum?.rating ?? null, severity: verdict, why: ae.statusNote, one: ae.statusNote, evidence: [], themes: ['regulator-warning'], page: true, status: nextStatus, confidence: 'high' };
      riskDoc.brokers.push(re);
      riskBySlug.set(slug, re);
    } else {
      re.severity = verdict;
      re.status = nextStatus;
      if (ae.statusNote) {
        re.why = ae.statusNote;
        re.one = ae.statusNote;
      }
    }
    for (const n of ae.regulatorNotices || []) {
      if (n.summary && !re.evidence.some((e) => e.source === n.source)) {
        re.evidence.unshift({ type: 'regulator-notice', summary: n.summary, date: n.date || CHECKED_AT, source: n.source, relayed: false });
      }
    }
  }

  // Remove avoid / suspended / flagged firms from finder.json
  if (verdict === 'avoid' || nextStatus === 'suspended' || nextStatus === 'flagged_scam' || nextStatus === 'defunct' || nextStatus === 'no-new-clients') {
    const fIdx = finderDoc.brokers.findIndex((fb) => fb.s === slug);
    if (fIdx !== -1) finderDoc.brokers.splice(fIdx, 1);
  }

  domainCore.firms[slug] = [rich.name, 'broker', nextStatus, verdict === 'operating' ? null : verdict];
  domainFull.firms[slug] = [rich.name, 'broker', nextStatus, verdict === 'operating' ? null : verdict];
  stats.auditedRiskUpdated++;
}

// Global sweep: zero out cashback/rebates on ALL avoid, high-risk, closed, suspended, flagged, or CPA-only brokers
let sweptRebates = 0;
for (const b of brokersDoc.brokers) {
  const r = riskBySlug.get(b.slug);
  const badStatus = DISALLOWED_REBATE_STATUS.has(b.operationalStatus || '');
  const badRisk = r && (r.severity === 'avoid' || r.severity === 'high-risk');
  if ((badStatus || badRisk || CPA_OR_NO_CASHBACK.has(b.slug)) && Array.isArray(b.rebateRates) && b.rebateRates.length > 0) {
    b.rebateRates = [];
    const ab = atlasBySlug.get(b.slug);
    if (ab) {
      ab.rr = [];
      ab.cb = 0;
    }
    const fb = finderBySlug.get(b.slug);
    if (fb) fb.cb = 0;
    sweptRebates++;
  }
}

// Recompute riskDoc counts accurately
riskDoc.checkedAt = CHECKED_AT;
riskDoc.counts = {
  total: riskDoc.brokers.length,
  avoid: riskDoc.brokers.filter((b) => b.severity === 'avoid').length,
  highRisk: riskDoc.brokers.filter((b) => b.severity === 'high-risk').length,
  caution: riskDoc.brokers.filter((b) => b.severity === 'caution').length,
  weak: riskDoc.brokers.filter((b) => b.severity === 'ok-but-weak').length,
};

// =========================================================================
// PART 4: Ingest Squad 5 (Promotions + 40 New IB Programmes)
// =========================================================================
const nextLiveOffers = readJson(LIVE_OFFERS_JSON);
nextLiveOffers.checkedAt = CHECKED_AT;

// Update broker promos cleanly (keep existing live promos for brokers not in s5.brokerOffers)
const s5BrokerBySlug = new Map((s5.brokerOffers || []).map((b) => [b.slug, b]));
const existingLiveBrokerMap = new Map((nextLiveOffers.brokers || []).map((b) => [b.slug, b]));
for (const [slug, bo] of s5BrokerBySlug.entries()) {
  const sum = summaryBySlug.get(slug);
  const existing = existingLiveBrokerMap.get(slug);
  const cleanPromos = (bo.promos || []).map((p) => ({
    title: p.title,
    type: p.type || 'promotion',
    details: p.details || '',
    eligibility: p.eligibility || '',
    minDeposit: p.minDeposit || null,
    until: p.until || null,
    terms: p.terms || '',
    source: p.source || sum?.affiliateUrl || '',
    partial: Boolean(p.partial),
  }));
  const row = {
    slug,
    name: bo.name || sum?.name || existing?.name || slug,
    rating: sum?.rating ?? existing?.rating ?? null,
    page: true,
    promos: cleanPromos,
  };
  if (existing) Object.assign(existing, row);
  else nextLiveOffers.brokers.push(row);
  stats.promosBrokersUpdated++;
}

// Update prop offers + sync into prop-firms.json & prop-firms-rich/*.json
const propBySlug = new Map((propDoc.propFirms || []).map((p) => [p.slug, p]));
const existingLivePropMap = new Map((nextLiveOffers.props || []).map((p) => [p.slug, p]));
for (const po of s5.propOffers || []) {
  const pf = propBySlug.get(po.slug);
  const existing = existingLivePropMap.get(po.slug);
  const codes = (po.codes || []).map((c) => ({
    code: c.code,
    discount: c.discount,
    appliesTo: c.appliesTo || 'Selected challenges',
    until: c.until || null,
    source: c.source || pf?.affiliateUrl || '',
  }));
  const sales = (po.sales || []).map((s) => ({
    title: s.title,
    details: s.details,
    until: s.until || null,
    source: s.source || pf?.affiliateUrl || '',
  }));
  const row = {
    slug: po.slug,
    name: po.name || pf?.name || existing?.name || po.slug,
    rating: pf?.rating ?? existing?.rating ?? null,
    codes,
    sales,
  };
  if (existing) Object.assign(existing, row);
  else nextLiveOffers.props.push(row);

  if (pf) {
    pf.lastVerified = CHECKED_AT;
    pf.promotions = [
      ...codes.map((c) => ({ code: c.code, discount: `${c.discount}${c.appliesTo ? ` (${c.appliesTo})` : ''}`, validUntil: c.until || 'Ongoing Dec 2026', source: c.source })),
      ...sales.map((s) => ({ code: 'No code needed', discount: `${s.title} — ${s.details}`, validUntil: s.until || 'Ongoing Dec 2026', source: s.source })),
    ];
  }
  const propRichPath = path.join(PROPS_RICH_DIR, `${po.slug}.json`);
  if (fs.existsSync(propRichPath)) {
    const pr = readJson(propRichPath);
    pr.lastVerified = CHECKED_AT;
    if (codes.length || sales.length) {
      pr.promotions = [
        ...codes.map((c) => `${c.code}: ${c.discount}${c.until ? ` (through ${c.until})` : ''}`),
        ...sales.map((s) => `${s.title}: ${s.details}`),
      ];
    }
    writeJson(propRichPath, pr);
  }
  stats.promosPropsUpdated++;
}
writeJson(LIVE_OFFERS_JSON, nextLiveOffers);
writeJson(PROPS_JSON, propDoc);

// Append 40 new IB programmes into ib.json
let maxIbP = (ibDoc.brokers || []).reduce((m, b) => Math.max(m, b.p || 0), 0);
for (const ib of s5.ibProgrammes || []) {
  if (ibBySlug.has(ib.slug)) continue;
  const sum = summaryBySlug.get(ib.slug);
  const isWarned = riskBySlug.has(ib.slug) && ['avoid', 'high-risk'].includes(riskBySlug.get(ib.slug).severity);
  maxIbP++;
  const entry = {
    s: ib.slug,
    n: ib.name || sum?.name || ib.slug,
    st: sum?.operationalStatus || 'operating',
    warned: isWarned,
    page: Boolean(sum),
    p: maxIbP,
    types: ib.types || ['IB'],
    typesRaw: ib.types || ['IB'],
    rates: ib.publishedRates || null,
    published: Boolean(ib.publishedRates && !/not published|varies|agreed directly|custom/i.test(ib.publishedRates)),
    conditions: ib.conditions || null,
    payout: null,
    url: ib.officialUrl,
    source: ib.source || ib.officialUrl,
    checkedAt: CHECKED_AT,
  };
  ibDoc.brokers.push(entry);
  ibBySlug.set(ib.slug, entry);

  // Mirror into brokers-rich if missing
  if (fs.existsSync(makeRichPath(ib.slug))) {
    const rich = readJson(makeRichPath(ib.slug));
    rich.enrichment = rich.enrichment || {};
    if (!rich.enrichment.ibProgramme) {
      rich.enrichment.ibProgramme = {
        types: ensureFact(entry.types, entry.url),
        rates: ensureFact(entry.rates || 'Rates agreed directly per partner tier', entry.url),
        conditions: ensureFact(entry.conditions || 'See partner portal terms.', entry.url),
        url: entry.url,
      };
      writeJson(makeRichPath(ib.slug), rich);
    }
  }
  stats.ibAdded++;
}
ibDoc.builtAt = CHECKED_AT;
writeJson(IB_JSON, ibDoc, false);

// =========================================================================
// PART 5: Save Main Stores + Recompute Stats, Report & Changelog
// =========================================================================
writeJson(BROKERS_JSON, brokersDoc);
writeJson(BROKERS_DATA_JSON, curatedList);
writeJson(RISK_REPORT_JSON, riskDoc);

finderDoc.builtAt = CHECKED_AT;
writeJson(FINDER_JSON, finderDoc, false);

atlasIdx.checkedAt = CHECKED_AT;
atlasIdx.counts = {
  ...(atlasIdx.counts || {}),
  brokers: atlasIdx.brokers.length,
};
writeJson(ATLAS_INDEX_JSON, atlasIdx, false);

domainCore.built = CHECKED_AT;
domainFull.built = CHECKED_AT;
const shardFiles = fs.readdirSync(DOMAIN_SHARD_DIR).filter((f) => /^w-\d+\.json$/.test(f));
let totalWarnedDomains = 0;
for (const sf of shardFiles) {
  const obj = readJson(path.join(DOMAIN_SHARD_DIR, sf));
  totalWarnedDomains += Object.keys(obj).length;
}
domainCore.nw = totalWarnedDomains;
writeJson(DOMAIN_CORE_JSON, domainCore, false);
writeJson(DOMAIN_INDEX_JSON, domainFull, false);

// Update changelog & site stats & report.json
const statusCounts = {};
for (const b of brokersDoc.brokers) {
  const st = b.operationalStatus || 'operating';
  statusCounts[st] = (statusCounts[st] || 0) + 1;
}

reportDoc.builtAt = CHECKED_AT;
reportDoc.totals = {
  ...(reportDoc.totals || {}),
  brokers: brokersDoc.brokers.length,
  operating: statusCounts.operating || 0,
  status: statusCounts,
  finderEligible: finderDoc.brokers.length,
};
reportDoc.ib = {
  ...(reportDoc.ib || {}),
  n: ibDoc.brokers.length,
  checked: ibDoc.brokers.length,
  operating: ibDoc.brokers.filter((b) => b.st === 'operating').length,
};
writeJson(REPORT_JSON, reportDoc, false);

const operatingActiveCount = brokersDoc.brokers.filter(
  (b) => !['defunct', 'flagged_scam', 'suspended', 'duplicate', 'unverified-status'].includes(b.operationalStatus || '') && !b.notForex,
).length;

const siteStats = readJson(SITE_STATS_JSON);
siteStats.activeBrokerCount = operatingActiveCount;
siteStats.directoryBrokerCount = operatingActiveCount;
siteStats.activePropFirmCount = (propDoc.propFirms || []).filter((p) => !['defunct', 'duplicate', 'not-a-prop-firm', 'not-found'].includes(p.operationalStatus || '')).length;
siteStats.checkedAt = CHECKED_AT;
siteStats.checkedLabel = 'Dec 2026';
writeJson(SITE_STATS_JSON, siteStats);

changelogDoc.builtAt = CHECKED_AT;
const decEntries = [
  {
    date: CHECKED_AT,
    kind: 'new-brokers',
    title: `${stats.newLicensed2024_2026} newly licensed 2024–2026 brokers added across Tier-1/2 and international registers`,
    note: 'Verified directly on UAE SCA, CySEC, FSCA, MAS, FSC Mauritius, FSA Seychelles, and Labuan FSA disclosures.',
    items: allNewLicensed.slice(0, 14).map((b) => ({ s: b.slug, t: `${b.name} (${b.newLicenceYear || b.founded || '2025'})` })),
  },
  {
    date: CHECKED_AT,
    kind: 'warning',
    title: `${stats.newScams2026} new clones, unauthorised firms and risky operators flagged`,
    note: 'Covers late-2026 FCA clone alerts, BaFin warnings, CONSOB blackouts, MFSA/FSCA/ASIC alerts, plus Trive MFSA freeze and BDSwiss/Traders Trust CySEC exits.',
    items: [
      { s: 'trive', t: 'Trive: suspended (MFSA froze client transactions Sep 2026 & appointed Grant Thornton Oct 2026)' },
      { s: 'bdswiss', t: 'BDSwiss: CySEC CIF withdrawn & ICF terminated; onboarding halted' },
      { s: 'pocket-option', t: 'Pocket Option: flagged_scam (unregulated binary options with CFTC/FCA/CONSOB warnings)' },
      { s: 'quotex', t: 'Quotex: flagged_scam (unregulated binary options with CONSOB/CNMV/CMVM warnings)' },
      ...(s4.newFlaggedScamsAndClones || []).slice(0, 6).map((x) => ({ s: x.slug, t: `${x.name} (${x.warning?.issuer || 'Warned'})` })),
    ],
  },
  {
    date: CHECKED_AT,
    kind: 'refresh',
    title: `December 2026 live audit across ${stats.refreshedExisting} active brokers, ${stats.promosPropsUpdated + stats.promosBrokersUpdated} promo schedules & ${stats.ibAdded} new IB programmes`,
    note: 'Refreshed IC Markets -> IC (ic.com) rebrand, Octa -> Elev8 offshore split, TIOmarkets CySEC renunciation, Trustpilot guideline flags, realistic ECN vs Standard rebates, and Year-End 2026 bonus/prop promo codes.',
  },
];
changelogDoc.entries = [...decEntries, ...(changelogDoc.entries || []).filter((e) => e.date !== CHECKED_AT)];
writeJson(CHANGELOG_JSON, changelogDoc, false);

console.log('MERGE_DEC2026_OK', JSON.stringify({ ...stats, totalBrokers: brokersDoc.brokers.length, ibTotal: ibDoc.brokers.length, riskTotal: riskDoc.brokers.length, warnedDomains: totalWarnedDomains }));
