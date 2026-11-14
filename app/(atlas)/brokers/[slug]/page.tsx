// Broker in-depth review page — /brokers/[slug]/
//
// SEO: generates rich metadata (title, description, OG, keywords) from the
// per-broker rich JSON + JSON-LD structured data (Review, AggregateRating,
// FinancialService, FAQPage) for Google rich snippets.

import * as fs from 'fs';
import * as path from 'path';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import BrokerReview from '@/app/preview-hero/_components/BrokerReview';
import generatedBrokersJson from '@/app/preview-hero/_data/generated/brokers.json';
import riskReport from '@/lib/risk-report.json';
import curatedJson from '@/lib/brokers-data.json';
import siteStats from '@/lib/site-stats.json';
import { PAYWALL_LD } from '@/lib/paywall';
import { SITE_NAME, absoluteUrl } from '@/lib/site.mjs';
import { reviewPages } from '@/lib/review-pages.mjs';
import { ratingOrNull } from '@/lib/rating';
import { buildMetadata, fitDescription, ORG_ID, newsListLd } from '@/lib/seo';
import { JsonLd } from '@/components/seo/json-ld';
import { isThinBroker } from '@/lib/seo-index.mjs';
import RelatedLinks, { type RelatedGroup } from '@/components/seo/RelatedLinks';
import { landingData, slugify, comparePairs } from '@/lib/landing.mjs';
import { comparePath } from '@/lib/routes';
import { licenceGuideFor } from '@/lib/seo-links';

const YEAR       = new Date().getFullYear();

type HeroBroker = {
  slug: string;
  name: string;
  logo: string | null;
  logoColor: string;
  /** null = the data holds no rating: the page says "Not rated" and declares none. */
  rating: number | null;
  minDeposit: number;
  jurisdictions: string[];
  jurisdictionIds: string[];
  platforms: string[];
  accountTypes: string[];
  defaultAccountType: string;
  rebateRates: Array<{ accountType: string; instrumentClass: string; ratePerLot: number; _synthesized?: boolean }>;
  lastVerified: string;
  popularityRank: number;
  headquarters: string | null;
  founded: string | null;
  affiliateUrl: string | null;
};

const ALL_BROKERS = (generatedBrokersJson as { brokers: HeroBroker[] }).brokers;

/* ------------------------------------------------------------------ */
/* Data loaders                                                         */
/* ------------------------------------------------------------------ */

// Only this broker's forensic verdict is passed to the client component, not the whole report.
type RiskEntry = { slug: string; severity: string; one: string; why: string[] };
const RISK = new Map((riskReport as unknown as { brokers: RiskEntry[] }).brokers.map((r) => [r.slug, r]));
function withRisk(rich: Record<string, unknown> | null, slug: string) {
  const r = RISK.get(slug);
  if (!r) return rich;
  return { ...(rich ?? {}), riskVerdict: { severity: r.severity, one: r.one } } as Record<string, unknown>;
}

function loadRichBroker(slug: string): Record<string, unknown> | null {
  try {
    const file = path.join(
      process.cwd(), 'app', 'preview-hero', '_data', 'generated', 'brokers-rich', `${slug}.json`
    );
    if (!fs.existsSync(file)) return null;
    return JSON.parse(fs.readFileSync(file, 'utf-8'));
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Review-page data: curated overlay, licences, costs, alternatives     */
/* ------------------------------------------------------------------ */

type Obj = Record<string, any>;

const CHECKED_AT: string | null = (siteStats as { checkedAt?: string }).checkedAt ?? null;

// Hand-checked records (lib/brokers-data.json). The generated rich JSON still carries stale
// placeholders for these brokers ("New Listing", generic pros and cons), so the curated values win.
const CURATED = new Map<string, Obj>((curatedJson as unknown as Obj[]).map((b) => [String(b.slug), b]));
const CURATED_OVERRIDE = [
  'bestFor', 'pros', 'cons', 'avgSpreadEurUsd', 'commissionRt', 'executionType', 'tradingConditionsDeep', 'parentCompany',
] as const;

/** Licence list for a broker: verified entity table first, else the sourced rows of `licenses`. */
function deriveRegs(rich: Obj): Obj[] {
  const er = rich.entityRegulations;
  if (Array.isArray(er) && er.length > 0) return er;
  const lic: Obj[] = Array.isArray(rich.licenses) ? rich.licenses : [];
  // Rows without an `entity` + `source` are generated placeholders ("Active/Verified"); skip them.
  return lic
    .filter((l) => l && l.regulator && l.entity && typeof l.source === 'string' && l.source)
    .map((l) => ({
      name: l.entity,
      regulator: l.regulator,
      licenseNumber: l.licenseNumber || undefined,
      status: l.status,
      source: l.source,
    }));
}

function prepareRich(rich: Obj | null, slug: string): Obj | null {
  if (!rich) return null;
  const out: Obj = { ...rich };
  const cur = CURATED.get(slug);
  if (cur) {
    for (const k of CURATED_OVERRIDE) {
      if (cur[k] !== undefined && cur[k] !== null) out[k] = cur[k];
    }
  }
  if (!Array.isArray(out.entityRegulations) || out.entityRegulations.length === 0) {
    const derived = deriveRegs(out);
    if (derived.length > 0) out.entityRegulations = derived;
  }
  return out;
}

// split: the spread is the standard account's and the commission the raw account's, so they can't be added.
type Cost = { spread: number | null; commission: number | null; allIn: number | null; split?: boolean };

/** Average EUR/USD spread, round-turn commission and all-in cost per standard lot (our calculation). */
function costOf(rich: Obj): Cost | null {
  const sp = rich.avgSpreadEurUsd;
  const cm = rich.commissionRt;
  // A 0.0 average spread is a "from 0.0 pips" marketing figure, not a measured average.
  const spread = typeof sp === 'number' && sp > 0 ? sp : null;
  const commission = typeof cm === 'number' && cm >= 0 ? cm : null;
  if (spread === null && commission === null) return null;
  let allIn: number | null = null;
  let split = false;
  if (spread !== null && commission !== null) {
    allIn = Math.round((spread * 10 + commission) * 100) / 100;
    // Guard: where our spread is the commission-free standard-account spread but the commission is the
    // raw-account one, adding them would double count. Show no all-in figure rather than a wrong one.
    const eu = (rich.tradingConditionsDeep?.spreads as Obj[] | undefined)?.find((s) => s.pair === 'EUR/USD');
    if (
      commission > 0 && eu && typeof eu.standard === 'number' && eu.standard > 0 &&
      Math.abs(eu.standard - spread) < 0.05 &&
      !(typeof eu.raw === 'number' && eu.raw > 0 && Math.abs(eu.raw - spread) < 0.05)
    ) { allIn = null; split = true; }
  }
  return { spread, commission, allIn, split };
}

/* Top-tier regulators, by normalised name (letters only, lower case). */
const TOP_TIER: Record<string, string> = {
  fca: 'FCA', financialconductauthority: 'FCA',
  asic: 'ASIC', australiansecuritiesinvestmentscommission: 'ASIC',
  cysec: 'CySEC', cyprussecuritiesexchangecommission: 'CySEC',
  nfa: 'NFA', finma: 'FINMA', mas: 'MAS', bafin: 'BaFin', jfsa: 'JFSA',
  ciro: 'CIRO', iiroc: 'CIRO', fma: 'FMA', cbi: 'CBI',
  dfsa: 'DFSA', dubaifinancialservicesauthority: 'DFSA',
};
// Register-checked statuses only; legacy "active" licences carry no register source and count as claimed.
const CONFIRMED = new Set(['regulated', 'authorised']);

function confirmedTopTier(rich: Obj): string[] {
  const out = new Set<string>();
  for (const r of deriveRegs(rich)) {
    if (!CONFIRMED.has(String(r.status || '').toLowerCase())) continue;
    const name = TOP_TIER[String(r.regulator || '').toLowerCase().replace(/[^a-z]/g, '')];
    if (name) out.add(name);
  }
  return Array.from(out);
}

type AltCard = {
  slug: string; name: string; logo: string | null; logoColor: string; rating: number;
  sharedPlatforms: string[]; regulators: string[]; allIn: number | null;
};
type PoolEntry = AltCard & { platforms: string[]; rank: number };

let ALT_POOL: PoolEntry[] | null = null;
/** Operating brokers with no safety flag and a confirmed top-tier licence. Built once per process. */
function altPool(): PoolEntry[] {
  if (ALT_POOL) return ALT_POOL;
  const pool: PoolEntry[] = [];
  for (const b of ALL_BROKERS as unknown as Obj[]) {
    if (!b.slug || RISK.has(b.slug) || b.duplicateOf || b.notForex || CURATED.get(b.slug)?.notOnboarding) continue;
    const rich = prepareRich(loadRichBroker(b.slug), b.slug);
    if (!rich) continue;
    const status = rich.operationalStatus ?? b.operationalStatus ?? b.verification?.status;
    if (status !== 'operating') continue;
    if (Array.isArray(rich.regulatoryWarnings) && rich.regulatoryWarnings.length > 0) continue;
    const regulators = confirmedTopTier(rich);
    if (regulators.length === 0) continue;
    const rating = ratingOrNull(b.rating) ?? ratingOrNull(rich.rating);
    if (rating === null) continue;
    pool.push({
      slug: b.slug, name: b.name, logo: b.logo ?? null, logoColor: b.logoColor ?? '#0E7490', rating,
      platforms: Array.isArray(b.platforms) ? b.platforms : [], sharedPlatforms: [], regulators,
      allIn: costOf(rich)?.allIn ?? null, rank: typeof b.popularityRank === 'number' ? b.popularityRank : 999,
    });
  }
  ALT_POOL = pool;
  return pool;
}

function pickAlternatives(self: HeroBroker): AltCard[] {
  const norm = (p: string) => p.toLowerCase().replace(/\s+/g, '');
  const mine = new Set(self.platforms.map(norm));
  const selfDup = (self as unknown as Obj).duplicateOf as string | undefined;
  const selfRating = self.rating;
  const scored = altPool()
    .filter((a) => a.slug !== self.slug && a.slug !== selfDup)
    .map((a) => {
      const theirs = new Set(a.platforms.map(norm));
      const shared = a.platforms.filter((p) => mine.has(norm(p)));
      const union = new Set([...Array.from(mine), ...Array.from(theirs)]).size;
      const jaccard = union > 0 ? shared.length / union : 0;
      // An unrated broker has no rating to be close to: match on platforms alone, never against a made-up number.
      const closeness = selfRating === null ? 0 : Math.max(0, 1 - Math.abs(a.rating - selfRating) / 5);
      const score = selfRating === null ? jaccard : mine.size > 0 ? 0.6 * jaccard + 0.4 * closeness : closeness;
      return { a, shared, score };
    })
    .sort((x, y) => y.score - x.score || x.a.rank - y.a.rank || x.a.slug.localeCompare(y.a.slug));
  return scored.slice(0, 3).map(({ a, shared }) => ({
    slug: a.slug, name: a.name, logo: a.logo, logoColor: a.logoColor, rating: a.rating,
    sharedPlatforms: shared, regulators: a.regulators, allIn: a.allIn,
  }));
}

/* ------------------------------------------------------------------ */
/* Benchmark: where this broker sits against every listed broker        */
/* ------------------------------------------------------------------ */

// Each metric uses only the brokers that have that figure, so "better than 80%" never counts a missing value.
type BenchPool = { ratings: number[]; costs: number[]; licences: number[]; deposits: number[] };
let BENCH: BenchPool | null = null;
const BENCH_HIDDEN = new Set(['defunct', 'flagged_scam', 'suspended', 'duplicate', 'unverified-status', 'ceased', 'not-found']);
function benchPool(): BenchPool {
  if (BENCH) return BENCH;
  const pool: BenchPool = { ratings: [], costs: [], licences: [], deposits: [] };
  for (const b of ALL_BROKERS as unknown as Obj[]) {
    if (!b.slug || b.duplicateOf || b.notForex || BENCH_HIDDEN.has(String(b.operationalStatus ?? ''))) continue;
    const rich = prepareRich(loadRichBroker(b.slug), b.slug);
    const r = ratingOrNull(b.rating) ?? ratingOrNull(rich?.rating);
    if (r !== null) pool.ratings.push(r);
    const c = rich ? costOf(rich)?.allIn : null;
    if (typeof c === 'number') pool.costs.push(c);
    if (rich) pool.licences.push(deriveRegs(rich).filter((x) => CONFIRMED.has(String(x.status || '').toLowerCase())).length);
    if (typeof b.minDeposit === 'number') pool.deposits.push(b.minDeposit);
  }
  BENCH = pool;
  return pool;
}

export type Benchmark = { key: string; label: string; value: string; share: number; n: number; better: 'higher' | 'lower' }[];
/** Share of the other brokers this one beats (ties count half), for each metric this broker has a value for. */
function benchmarkFor(self: HeroBroker, rich: Obj | null): Benchmark {
  const pool = benchPool();
  // The pool includes this broker itself: leave one copy of its own value out so it is only compared with others.
  const share = (all: number[], v: number, higherIsBetter: boolean) => {
    const i = all.indexOf(v);
    const xs = i >= 0 ? [...all.slice(0, i), ...all.slice(i + 1)] : all;
    if (xs.length < 10) return null;
    let beat = 0;
    for (const x of xs) beat += x === v ? 0.5 : (higherIsBetter ? v > x : v < x) ? 1 : 0;
    return { s: Math.min(99, Math.round((beat / xs.length) * 100)), n: xs.length };
  };
  const out: Benchmark = [];
  if (self.rating !== null) {
    const s = share(pool.ratings, self.rating, true);
    if (s !== null) out.push({ key: 'rating', label: 'Our rating', value: `${self.rating.toFixed(1)}/10`, share: s.s, n: s.n, better: 'higher' });
  }
  const c = rich ? costOf(rich)?.allIn : null;
  if (typeof c === 'number') {
    const s = share(pool.costs, c, false);
    if (s !== null) out.push({ key: 'cost', label: 'All-in EUR/USD cost', value: `$${c.toFixed(2)} a lot`, share: s.s, n: s.n, better: 'lower' });
  }
  if (rich) {
    const lic = deriveRegs(rich).filter((x) => CONFIRMED.has(String(x.status || '').toLowerCase())).length;
    const s = share(pool.licences, lic, true);
    if (s !== null) out.push({ key: 'licences', label: 'Confirmed licences', value: String(lic), share: s.s, n: s.n, better: 'higher' });
  }
  if (typeof self.minDeposit === 'number' && (self as unknown as Obj).minDeposit !== null) {
    const s = share(pool.deposits, self.minDeposit, false);
    if (s !== null) out.push({ key: 'deposit', label: 'Minimum deposit', value: self.minDeposit === 0 ? 'None' : `$${self.minDeposit.toLocaleString('en-US')}`, share: s.s, n: s.n, better: 'lower' });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* SEO helpers                                                          */
/* ------------------------------------------------------------------ */

/** Regulators with a register-checked licence (status regulated or authorised), top three, as the register names them. */
function confirmedRegulators(rich: Record<string, unknown> | null): string[] {
  if (!rich) return [];
  const out: string[] = [];
  for (const r of deriveRegs(rich as Obj)) {
    if (!CONFIRMED.has(String(r.status || '').toLowerCase())) continue;
    const name = String(r.regulator || '').trim();
    if (name && !out.includes(name)) out.push(name);
  }
  return out.slice(0, 3);
}

// Built only from stored, checked fields: rating, register-confirmed regulators and a minimum deposit above zero
// (a stored 0 is not told apart from "unknown", so it is never stated). At most 155 characters.
function buildDescription(broker: HeroBroker, rich: Record<string, unknown> | null): string {
  const parts: string[] = [];
  const rating = ratingOrNull(broker.rating) ?? ratingOrNull(rich?.rating);
  if (rating !== null) parts.push(`rated ${rating.toFixed(1)}/10`);
  const regs = confirmedRegulators(rich);
  if (regs.length > 0) parts.push(`${regs.join(', ')} licence${regs.length > 1 ? 's' : ''} register-checked`);
  if (broker.minDeposit > 0) parts.push(`from $${broker.minDeposit} deposit`);
  const lead = `${broker.name} review ${YEAR}`;
  const tail = parts.length > 0 ? `${lead}: ${parts.join(', ')}.` : `${lead}: licences, costs and platforms checked against sources.`;
  return fitDescription(`${tail} Spreads, fees, platforms and cashback.`);
}

function buildKeywords(broker: HeroBroker): string {
  const n = broker.name;
  const parts = [
    `${n} review`,
    `${n} review ${YEAR}`,
    `${n} cashback`,
    `${n} rebate`,
    `${n} regulation`,
    `${n} spreads`,
    `${n} minimum deposit`,
    `is ${n} legit`,
    `${n} trading platform`,
    `best forex broker cashback`,
    `forex broker review ${YEAR}`,
  ];
  if (broker.headquarters) parts.push(`${n} ${broker.headquarters}`);
  return parts.join(', ');
}

function buildJsonLd(broker: HeroBroker, rich: Record<string, unknown> | null): object {
  const url     = absoluteUrl(`/brokers/${broker.slug}/`);
  const desc    = buildDescription(broker, rich);
  const faqs    = (rich?.faqData as Array<{ question?: string; answer?: string }> | undefined) ?? [];
  const regs    = (rich?.entityRegulations as Array<{ regulator?: string }> | undefined) ?? [];
  const reviews = rich?.userReviewsData as any;
  // Only a rating the data holds is declared. No rating: no reviewRating, no AggregateRating.
  const rating  = ratingOrNull(broker.rating);

  const graph: object[] = [
    /* The broker as a FinancialService */
    {
      '@type': 'FinancialService',
      '@id': url,
      name: broker.name,
      description: desc,
      url: broker.affiliateUrl ?? undefined,
      foundingDate: broker.founded ?? undefined,
      areaServed: 'Worldwide',
      ...(regs.length > 0 && {
        knowsAbout: regs.map((r) => r.regulator).filter(Boolean),
      }),
      // No aggregateRating: the only ratings in the data are Trustpilot's, a third party's, which Google does not
      // accept as this page's own. Our rating is declared on the Review below.
    },

    /* Our editorial Review */
    {
      '@type': 'Review',
      '@id': `${url}#review`,
      // Part of the audit is for free members (MemberGate); declared so indexing it isn't cloaking.
      ...PAYWALL_LD,
      name: `${broker.name} Review ${YEAR}`,
      description: desc,
      datePublished: broker.lastVerified,
      dateModified: broker.lastVerified,
      author: {
        '@type': 'Organization',
        '@id': ORG_ID,
        name: SITE_NAME,
      },
      publisher: { '@id': ORG_ID },
      itemReviewed: { '@id': url },
      ...(rating !== null && {
        reviewRating: {
          '@type': 'Rating',
          ratingValue: rating.toFixed(1),
          bestRating: '10',
          worstRating: '1',
        },
      }),
    },

    /* BreadcrumbList */
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home',    item: absoluteUrl('/') },
        { '@type': 'ListItem', position: 2, name: 'Brokers', item: absoluteUrl('/brokers/') },
        { '@type': 'ListItem', position: 3, name: `${broker.name} Review`, item: url },
      ],
    },
  ];

  /* FAQPage — generates rich FAQ snippets in Google SERP */
  if (faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.question ?? '',
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.answer ?? '',
        },
      })),
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}

/* ------------------------------------------------------------------ */
/* Next.js exports                                                      */
/* ------------------------------------------------------------------ */

// Every broker in the summary list or the rich dossiers, except duplicates whose main review has a page: those
// 301 to it (public/_redirects). The rule lives in lib/review-pages.mjs, shared with the sitemap and redirects.
export function generateStaticParams() {
  return reviewPages().brokerPages.map((slug) => ({ slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  let broker = ALL_BROKERS.find((b) => b.slug === params.slug);
  const rich  = loadRichBroker(params.slug);
  if (!broker && !rich) return { title: 'Broker not found' };
  if (!broker && rich) {
    broker = {
      slug: params.slug,
      name: (rich.name as string) || params.slug,
      logo: null,
      logoColor: '#0E7490',
      rating: ratingOrNull(rich.rating),
      minDeposit: 0,
      jurisdictions: [],
      jurisdictionIds: [],
      platforms: ['MT4', 'MT5'],
      accountTypes: ['Standard'],
      defaultAccountType: 'Standard',
      rebateRates: [],
      lastVerified: (typeof rich.lastVerified === 'string' && rich.lastVerified) || CHECKED_AT || '',
      popularityRank: 99,
      headquarters: null,
      founded: null,
      affiliateUrl: null,
    };
  }

  // Duplicates whose main review has a page are not exported (they 301), so every page here is its own canonical.
  // A duplicate whose main has no page (ebc-group) is the firm's only review.
  const prepared = prepareRich(rich, params.slug);
  const meta = buildMetadata({
    path: `/brokers/${broker!.slug}/`,
    title: `${broker!.name} Review ${YEAR}: Licences, Fees and Cashback`,
    description: buildDescription(broker!, prepared),
    type: 'article',
    published: broker!.lastVerified || undefined,
    modified: broker!.lastVerified || undefined,
    keywords: buildKeywords(broker!),
    noindex: isThinBroker(broker!.slug), // no rating and no register-confirmed licence: nothing of its own yet
  });
  return { ...meta, authors: [{ name: SITE_NAME, url: absoluteUrl('/') }] };
}

/** Plain internal links under the review: compare, regulator and platform landing pages, the lists. */
function relatedGroups(self: HeroBroker, rich: Record<string, unknown> | null, alts: AltCard[]): RelatedGroup[] {
  const land = landingData() as { regulators: Array<{ slug: string; short: string }>; platforms: Array<{ slug: string; name: string }> };
  const regPages = new Map(land.regulators.map((r) => [r.slug, r.short]));
  const platPages = new Map(land.platforms.map((p) => [p.slug, p.name]));
  const regs = confirmedRegulators(rich).length > 0 ? deriveRegs((rich ?? {}) as Obj).filter((r) => CONFIRMED.has(String(r.status || '').toLowerCase())) : [];
  const regLinks = Array.from(new Set(regs.map((r) => slugify(String(r.regulator || '')))))
    .filter((s) => regPages.has(s))
    .map((s) => ({ name: `Brokers regulated by ${regPages.get(s)}`, href: `/brokers/regulator/${s}/` }));
  const platLinks = Array.from(new Set(self.platforms.map((p) => ({ MT4: 'mt4', MT5: 'mt5', cTrader: 'ctrader', TradingView: 'tradingview' } as Record<string, string>)[p]).filter(Boolean)))
    .filter((s) => platPages.has(s))
    .map((s) => ({ name: `${platPages.get(s)} brokers`, href: `/brokers/platform/${s}/` }));
  return [
    { heading: 'Compare', links: [
      ...(comparePairs().pairs as Array<{ slug: string; thin: boolean; a: { slug: string; name: string }; b: { slug: string; name: string } }>)
        .filter((p) => !p.thin && (p.a.slug === self.slug || p.b.slug === self.slug)).slice(0, 8)
        .map((p) => ({ name: `${p.a.name} vs ${p.b.name}`, href: `/compare/${p.slug}/` })),
      ...alts.map((a) => ({ name: `${self.name} vs ${a.name}`, href: comparePath(self.slug, a.slug) })),
    ] },
    { heading: 'Similar brokers', links: alts.map((a) => ({ name: `${a.name} review`, href: `/brokers/${a.slug}/` })) },
    { heading: 'Regulators and platforms', links: [...regLinks, ...platLinks] },
    { heading: 'Explore', links: [
      { name: 'All brokers', href: '/brokers/' }, { name: 'Brokers by regulator', href: '/brokers/regulator/' },
      { name: 'Brokers to avoid', href: '/safety/' }, { name: 'Broker Watch', href: '/watch/' }, { name: 'How we rate', href: '/methodology/' },
      { name: 'Find a broker', href: '/finder/' }, { name: 'IB programmes', href: '/ib-programmes/' }, { name: 'Data report', href: '/report/' }, { name: 'Learn', href: '/learn/' },
    ] },
    { heading: 'How to check these licences', links: Array.from(new Set(regs.map((r) => slugify(String(r.regulator || ''))))).map((s) => licenceGuideFor(s)).filter((x): x is { name: string; href: string } => !!x) },
  ];
}

export default function BrokerReviewPage({ params }: { params: { slug: string } }) {
  let summary = ALL_BROKERS.find((b) => b.slug === params.slug);
  const rich   = loadRichBroker(params.slug);
  if (!summary && !rich) notFound();

  if (!summary && rich) {
    summary = {
      slug: params.slug,
      name: (rich.name as string) || params.slug,
      logo: (rich.logo as string) || null,
      logoColor: '#0E7490',
      rating: ratingOrNull(rich.rating),
      minDeposit: 0,
      jurisdictions: [],
      jurisdictionIds: [],
      platforms: ['MT4', 'MT5'],
      accountTypes: ['Standard'],
      defaultAccountType: 'Standard',
      rebateRates: [],
      lastVerified: (typeof rich.lastVerified === 'string' && rich.lastVerified) || CHECKED_AT || '',
      popularityRank: 99,
      headquarters: null,
      founded: null,
      affiliateUrl: null,
    };
  } else if (summary) {
    // The summary's rating, else the dossier's, else none: "Not rated" is shown, no number is made up.
    summary = { ...summary, rating: ratingOrNull(summary.rating) ?? ratingOrNull(rich?.rating) };
  }

  const prepared = prepareRich(rich, params.slug);
  const jsonLd = buildJsonLd(summary!, prepared);
  // Dated, sourced news stored for this broker (shown in the review's news section): NewsArticle ItemList.
  const newsRaw = (Array.isArray((rich as Obj | null)?.news) ? (rich as Obj).news : []) as Array<Obj>;
  const newsLd = newsListLd(`${summary!.name} news`, `/brokers/${summary!.slug}/`,
    newsRaw.map((n) => ({ headline: String(n.headline ?? ''), date: String(n.date ?? ''), url: String(n.url ?? ''), publisher: String(n.publisher ?? ''), description: typeof n.summary === 'string' ? n.summary : undefined })),
    absoluteUrl(`/brokers/${summary!.slug}/`));
  const extras = {
    checkedAt: CHECKED_AT,
    cost: prepared ? costOf(prepared) : null,
    alternatives: pickAlternatives(summary!),
    benchmark: benchmarkFor(summary!, prepared),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <BrokerReview summary={summary!} rich={withRisk(prepared, params.slug)} extras={extras} />
      {newsLd && <JsonLd data={newsLd} />}
      <RelatedLinks title={`More on ${summary!.name}`} groups={relatedGroups(summary!, prepared, extras.alternatives)} />
    </>
  );
}
