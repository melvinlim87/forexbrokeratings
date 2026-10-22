'use client';

/**
 * Broker In-depth Review — full redesign matching the hero page theme.
 *
 * Sections (in order; each new block only renders where the broker has the data):
 *   1. Breadcrumb + sticky section jump nav
 *   2. Hero — glass card, regulatory trust pills, rating ring, cashback preview, CTA
 *   3. Update box — byline, last verified date, "what changed" note
 *   4. Verdict card — rating, best for, not ideal for, status, safety verdict
 *   5. Key facts table — founded, HQ, regulators and licences, deposit, leverage, platforms, costs
 *   6. Fees and costs — spread and commission by account, all-in cost, indicative rebate
 *   7. Cashback strip + rebate rates table (hidden for brokers we do not recommend)
 *   8. Scores, regulation cards, pros and cons
 *   9. Who it suits / who should look elsewhere
 *  10. Full in-depth review, user reviews, FAQ
 *  11. Alternatives — three operating, top-tier-licensed brokers
 *  12. CTA, verification footer, risk warning
 */

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import CompanyDetails, { type CompanyRecord } from './CompanyDetails';
import EnrichmentSections, { type Enrichment } from './Enrichment';
import { motion, AnimatePresence } from 'framer-motion';
import CountUp from 'react-countup';
import {
  ArrowRight,
  Shield,
  Star,
  Zap,
  Clock,
  DollarSign,
  Globe2,
  Layers,
  Wallet,
  Check,
  X as XIcon,
  ExternalLink,
  BookOpen,
  HelpCircle,
  ChevronDown,
  TrendingUp,
  Award,
  BarChart2,
  AlertTriangle,
} from 'lucide-react';
import { MarkdownProse, ReviewsPanel } from './ReviewShared';
import { BrokerLogo } from './BrokerLogo';
import { PlatformBadges } from './PlatformBadges';
import { extractPaymentMethods, PaymentBadges } from './PaymentBadges';
import { AuthProvider, useBrokerAuth } from '@/lib/auth-context';
import MemberGate from '@/components/atlas/MemberGate';
import { brokerPath, comparePath } from '@/lib/routes';

/* ------------------------------------------------------------------ */
/*  Types                                                               */
/* ------------------------------------------------------------------ */

type Summary = {
  slug: string;
  name: string;
  logo: string | null;
  logoColor: string;
  /** null = the data holds no rating. Show "Not rated"; never a number. */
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

type EntityRegulation = {
  name?: string;
  regulator?: string;
  licenseNumber?: string;
  country?: string;
  flag?: string;
  status?: string;
  licenseType?: string;
  depositProtection?: string;
  tier?: number | string;
};

type FaqEntry = { question?: string; answer?: string };

type Rich = Record<string, unknown> & {
  fullReview?: string;
  description?: string;
  pros?: string[];
  cons?: string[];
  features?: string[];
  entityRegulations?: EntityRegulation[];
  companyRecords?: CompanyRecord[];
  enrichment?: Enrichment;
  faqData?: FaqEntry[];
  userReviewsData?: any;
  companyProfileData?: { founded?: string; headquarters?: string; parentCompany?: string; employees?: string };
  quickStats?: { minDeposit?: string; regulators?: string; tradingCost?: string; leverage?: string; platforms?: string; instruments?: string };
  avgSpreadEurUsd?: number;
  scores?: Record<string, number>;
  bestFor?: string;
  leverage?: string;
  minDeposit?: number;
  tradingInstruments?: number;
  executionType?: string;
  parentCompany?: string;
  operationalStatus?: string;
  statusNote?: string;
  lastVerified?: string;
  verification?: { checkedAt?: string };
  riskVerdict?: { severity: string; one: string };
  tradingConditions?: { maxLeverage?: string };
  tradingConditionsDeep?: {
    spreads?: Array<{ pair: string; raw?: number; standard?: number }>;
    commission?: { raw?: string; standard?: string };
  };
};

/** Computed on the server (page.tsx) because they need the whole broker set. */
type Cost = { spread: number | null; commission: number | null; allIn: number | null; split?: boolean };
type AltCard = {
  slug: string; name: string; logo: string | null; logoColor: string; rating: number;
  sharedPlatforms: string[]; regulators: string[]; allIn: number | null;
};
type ReviewExtras = { checkedAt?: string | null; cost?: Cost | null; alternatives?: AltCard[] };

/* ------------------------------------------------------------------ */
/*  Helpers                                                             */
/* ------------------------------------------------------------------ */

const MONTHLY_LOTS = 40;

/** ISO 3166-1 alpha-2 code → flag emoji */
function codeToFlag(code: string): string {
  if (!code || code.length < 2) return '';
  const c = code.slice(0, 2).toUpperCase();
  try {
    return String.fromCodePoint(c.charCodeAt(0) + 127397) +
           String.fromCodePoint(c.charCodeAt(1) + 127397);
  } catch { return ''; }
}

/** Map common regulator abbreviations to country codes */
const REGULATOR_COUNTRY: Record<string, string> = {
  fca: 'gb', pra: 'gb',
  asic: 'au',
  cysec: 'cy',
  nfa: 'us', cftc: 'us', finra: 'us',
  bafin: 'de',
  mas: 'sg',
  sfc: 'hk',
  finma: 'ch',
  mfsa: 'mt',
  ifsc: 'bz', fsc: 'bz',
  cima: 'ky',
  fma: 'nz',
  fsca: 'za',
  dfsa: 'ae', fsra: 'ae', adgm: 'ae', sca: 'ae',
  fsa: 'jp', jfsa: 'jp',
  iiroc: 'ca',
  amf: 'fr',
  afm: 'nl',
  consob: 'it',
  cnmv: 'es',
  cmvm: 'pt',
  fma_at: 'at',
  fsb: 'za',
  secp: 'pk',
  sc: 'my',
  sec: 'us',
  fsra_abu: 'ae',
  msc: 'mu', fscm: 'mu',
  fsas: 'sc',
  cbr: 'ru',
  nbrb: 'by',
};

function regulatorToFlag(name: string): string {
  const key = name.toLowerCase().replace(/[^a-z]/g, '');
  const code = REGULATOR_COUNTRY[key];
  return code ? codeToFlag(code) : '';
}

function tierColor(tier: number | string | undefined): { bg: string; text: string; label: string } {
  const t = Number(tier);
  if (t === 1) return { bg: 'rgba(100, 160, 255,0.18)', text: 'var(--ph-emerald)', label: 'Tier 1' };
  if (t === 2) return { bg: 'rgba(100, 200, 255,0.14)',  text: 'var(--ph-cyan)',    label: 'Tier 2' };
  if (t === 3) return { bg: 'rgba(251,191,36,0.14)',  text: 'var(--ph-amber)',   label: 'Tier 3' };
  return { bg: 'rgba(192,132,252,0.14)', text: 'var(--ph-violet)', label: String(tier ?? 'Offshore') };
}

/** Filter out auto-generated placeholder pros/cons so only meaningful copy shows. */
function filterMeaningful(items: string[]): string[] {
  const SKIP = [
    /^regulated by /i,
    /^supports /i,
    /^low entry barrier$/i,
    /offshore regulation offers/i,
    /spreads may vary based on market conditions/i,
  ];
  return items.filter((s) => s.length > 20 && !SKIP.some((re) => re.test(s.trim())));
}

function ratingStars(rating: number, outOf = 10) {
  const filled = Math.round((rating / outOf) * 5);
  return Array.from({ length: 5 }, (_, i) => i < filled);
}

function prettyScoreKey(key: string): string {
  return key.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
}

/* ---- Review-page helpers: colour carries meaning (mint confirmed, amber claimed or caution, red closed or warned) ---- */

type Tone = 'ok' | 'warn' | 'bad';
const TONE_CLASS: Record<Tone, string> = {
  ok: 'border-atl-mint/40 bg-atl-mint/10 text-atl-mint',
  warn: 'border-atl-amber/40 bg-atl-amber/10 text-atl-amber',
  bad: 'border-atl-red/40 bg-atl-red/10 text-atl-red',
};
const TONE_HEX: Record<Tone, string> = { ok: '#43D9A3', warn: '#FFB347', bad: '#FF5D5D' };

/** How we show a licence, from the status we recorded for it. */
function regState(status?: string): { tone: Tone; label: string } {
  const st = String(status || 'unverified').toLowerCase();
  // Only register-checked statuses count as confirmed. "active" is a legacy status carried over from the
  // original dossiers without a register source, so it shows as claimed.
  if (st === 'regulated' || st === 'authorised') return { tone: 'ok', label: 'Confirmed' };
  if (st === 'unregulated') return { tone: 'bad', label: 'Unregulated' };
  if (['revoked', 'lapsed', 'suspended', 'withdrawn'].includes(st)) return { tone: 'bad', label: st.charAt(0).toUpperCase() + st.slice(1) };
  return { tone: 'warn', label: 'Claimed' };
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "2026-10-15" or a full ISO timestamp to "15 Oct 2026". Manual, so server and browser always agree. */
function fmtDate(iso?: string | null): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
  if (!m) return null;
  const mo = Number(m[2]);
  if (mo < 1 || mo > 12) return null;
  return `${Number(m[3])} ${MONTHS[mo - 1]} ${m[1]}`;
}

const SEVERE_STATUS = ['ceased', 'not-found', 'flagged_scam', 'defunct'];
function statusChip(st: string): { tone: Tone; label: string } | null {
  if (!st) return null;
  if (st === 'operating') return { tone: 'ok', label: 'Operating' };
  const label =
    st === 'flagged_scam' ? 'Regulator warning'
    : st === 'ceased' || st === 'defunct' ? 'Ceased operations'
    : st === 'not-found' ? 'Website offline'
    : st === 'acquired' ? 'Ownership change'
    : st === 'rebranded' ? 'Rebranded'
    : st === 'duplicate' ? 'Part of a group review'
    : st === 'suspended' ? 'Suspended'
    : 'Status under review';
  return { tone: SEVERE_STATUS.includes(st) ? 'bad' : 'warn', label };
}

/** "Best for" text from the curated record; placeholders and warnings are dropped. */
function cleanBestFor(v: unknown): { label: string; text: string } | null {
  if (typeof v !== 'string') return null;
  const t = v.trim();
  if (!t || /^new listing$/i.test(t) || /do not use|not recommended|unverified/i.test(t) || t.includes('⚠')) return null;
  if (/^best for\s+/i.test(t)) return { label: 'Best for', text: t.replace(/^best for\s+/i, '') };
  if (/^best\s+/i.test(t)) return { label: 'Our pick', text: t };
  return { label: 'Best for', text: t };
}

type FeeRow = { label: string; spread: number; commission: string | null };
/** Spread and commission by account type, from the curated trading-conditions record. */
function feeRowsOf(deep: Rich['tradingConditionsDeep']): FeeRow[] {
  const eu = deep?.spreads?.find((s) => s.pair === 'EUR/USD');
  if (!eu) return [];
  const clean = (t?: string) => {
    const s = (t || '').trim();
    return !s || /^n\/a/i.test(s) || /^varies/i.test(s) ? null : s;
  };
  const mk = (label: string, sp: number | undefined, cm: string | undefined): FeeRow | null =>
    typeof sp === 'number' && sp > 0 ? { label, spread: sp, commission: clean(cm) } : null;
  const rows = [
    mk('Raw or ECN account', eu.raw, deep?.commission?.raw),
    mk('Standard account', eu.standard, deep?.commission?.standard),
  ].filter((r): r is FeeRow => r !== null);
  if (rows.length === 2 && rows[0].spread === rows[1].spread && rows[0].commission === rows[1].commission) {
    return [{ ...rows[0], label: 'All accounts' }];
  }
  return rows;
}

const fmtMoney = (n: number) => `$${n.toFixed(2)}`;
const fmtPips = (n: number) => `${Number(n.toFixed(2))} pips`;

/** Licence number without the regulator prefix and without placeholder text, or '' when we have none. */
function licenceOnly(r: EntityRegulation): string {
  let lic = String(r.licenseNumber || '').trim();
  if (!lic || /^(not disclosed|n\/a|none|unknown)$/i.test(lic) || /^(active\/|bc registered)/i.test(lic)) return '';
  const reg = String(r.regulator || '').trim();
  if (reg) lic = lic.replace(new RegExp('^' + reg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*', 'i'), '').trim();
  return lic;
}

/* ------------------------------------------------------------------ */
/*  Sub-components                                                      */
/* ------------------------------------------------------------------ */

/** Animated SVG rating ring */
function RatingRing({ rating, max = 10, color = '#7FA8FF' }: { rating: number; max?: number; color?: string }) {
  const pct = Math.min(1, rating / max);
  const r = 34;
  const circ = 2 * Math.PI * r;
  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width="90" height="90" style={{ overflow: 'visible' }}>
        <defs>
          <linearGradient id={`rg-${rating}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#64C8FF" />
            <stop offset="50%" stopColor="#43D9A3" />
            <stop offset="100%" stopColor="#8EA4FF" />
          </linearGradient>
        </defs>
        <circle cx="45" cy="45" r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="5.5" />
        <motion.circle
          cx="45" cy="45" r={r} fill="none"
          stroke={`url(#rg-${rating})`} strokeWidth="5.5"
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: circ * (1 - pct) }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: 0.4 }}
          style={{ transform: 'rotate(-90deg)', transformOrigin: '45px 45px' }}
        />
      </svg>
      <div className="absolute text-center">
        <div
          className="ph-money text-[22px] font-bold leading-none"
          style={{
            background: 'linear-gradient(180deg,#fff 0%,#cbd5e1 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          {rating.toFixed(1)}
        </div>
        <div className="mt-0.5 text-[13px]" style={{ color: 'var(--ph-text-3)' }}>/ {max}</div>
      </div>
    </div>
  );
}

/** Animated bar chart of cashback at different lot volumes */
function CashbackBars({ ratePerLot, highlightLots = MONTHLY_LOTS }: { ratePerLot: number; highlightLots?: number }) {
  const volumes = [10, 20, 40, 80, 120];
  const maxEarning = ratePerLot * Math.max(...volumes);
  return (
    <div className="mt-5 space-y-2.5">
      <div className="mb-2 text-[13px] font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--ph-text-3)' }}>
        Monthly cashback by trading volume
      </div>
      {volumes.map((lots, idx) => {
        const amount = ratePerLot * lots;
        const pct = maxEarning > 0 ? (amount / maxEarning) * 100 : 0;
        const isHl = lots === highlightLots;
        return (
          <div key={lots} className="flex items-center gap-3">
            <div className="w-[52px] shrink-0 text-right text-[13px] tabular-nums" style={{ color: 'var(--ph-text-3)' }}>
              {lots} lots
            </div>
            <div className="relative h-7 flex-1 overflow-hidden rounded-lg" style={{ background: 'rgba(255,255,255,0.04)' }}>
              <motion.div
                className="absolute inset-y-0 left-0 rounded-lg"
                initial={{ width: 0 }}
                whileInView={{ width: `${pct}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1], delay: idx * 0.07 }}
                style={{
                  background: isHl
                    ? 'linear-gradient(90deg,#64C8FF,#43D9A3)'
                    : 'linear-gradient(90deg,rgba(100, 200, 255,0.30),rgba(67, 217, 163,0.25))',
                }}
              />
              {isHl && (
                <div className="absolute inset-y-0 left-3 flex items-center">
                  <span className="text-[13px] font-bold" style={{ color: '#02050A' }}>← typical</span>
                </div>
              )}
            </div>
            <div
              className="w-[72px] shrink-0 text-right ph-money text-[13px] font-semibold tabular-nums"
              style={{ color: isHl ? 'var(--ph-emerald)' : 'var(--ph-text-2)' }}
            >
              ${amount.toFixed(0)}/mo
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Horizontal animated score bars */
function ScoreBars({ scores }: { scores: Record<string, number> }) {
  const entries = Object.entries(scores).filter(([, v]) => typeof v === 'number' && v > 0);
  if (!entries.length) return null;
  return (
    <div className="space-y-3.5">
      {entries.map(([key, val], idx) => {
        const pct = Math.min(100, (val / 10) * 100);
        const color = pct >= 80 ? '#64C8FF' : pct >= 60 ? '#43D9A3' : pct >= 40 ? '#4C8DFF' : '#FF7A8A';
        return (
          <div key={key}>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="text-[13px]" style={{ color: 'var(--ph-text-2)' }}>{prettyScoreKey(key)}</span>
              <span className="ph-money text-[13px] font-bold" style={{ color }}>{val.toFixed(1)}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
              <motion.div
                className="h-full rounded-full"
                initial={{ width: 0 }}
                whileInView={{ width: `${pct}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: idx * 0.06 }}
                style={{
                  background: pct >= 80
                    ? 'linear-gradient(90deg,#64C8FF,#43D9A3)'
                    : pct >= 60
                      ? 'linear-gradient(90deg,#43D9A3,#4C8DFF)'
                      : pct >= 40
                        ? 'linear-gradient(90deg,#4C8DFF,#8EA4FF)'
                        : 'linear-gradient(90deg,#8EA4FF,#FF7A8A)',
                  boxShadow: `0 0 10px ${color}70`,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Regulation card with flag + tier badge */
/** Get 2-letter ISO country code for a regulator (for flagcdn images) */
function regToCountryCode(regName: string): string {
  const key = regName.toLowerCase().replace(/[^a-z]/g, '');
  return REGULATOR_COUNTRY[key] ?? '';
}

function RegCard({ reg, idx }: { reg: EntityRegulation; idx: number }) {
  const regName = reg.regulator || reg.name || '—';
  // Derive country code for flagcdn.com image
  const countryCode = regToCountryCode(regName);
  const tc = tierColor(reg.tier);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.35, delay: idx * 0.07 }}
      className="relative overflow-hidden rounded-2xl p-4"
      style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid var(--ph-border-subtle)',
      }}
    >
      {/* Top row: flag image + regulator + tier */}
      <div className="mb-2.5 flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          {countryCode ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`https://flagcdn.com/w80/${countryCode}.png`}
              alt={countryCode.toUpperCase()}
              width={32}
              height={24}
              className="rounded-[2px] shrink-0"
              style={{ objectFit: 'cover' }}
            />
          ) : (
            <Shield className="h-7 w-7 shrink-0" style={{ color: 'var(--ph-violet)' }} />
          )}
          <div>
            <div className="text-[15px] font-bold" style={{ color: 'var(--ph-text-1)' }}>{regName}</div>
            {reg.country && (
              <div className="text-[13px]" style={{ color: 'var(--ph-text-3)' }}>{reg.country}</div>
            )}
          </div>
        </div>
        {reg.tier !== undefined && (
          <span
            className="shrink-0 rounded-full px-2 py-0.5 text-[13px] font-bold uppercase tracking-wider"
            style={{ background: tc.bg, color: tc.text, border: `1px solid ${tc.text}33` }}
          >
            {tc.label}
          </span>
        )}
      </div>

      {/* License number */}
      {reg.licenseNumber && (
        <div className="mb-1.5 flex items-center gap-1.5">
          <Shield className="h-3 w-3 shrink-0" style={{ color: 'var(--ph-violet)' }} />
          <span className="ph-money text-[13px]" style={{ color: 'var(--ph-text-2)' }}>
            {reg.licenseNumber}
          </span>
        </div>
      )}

      {/* Status badge — colour reflects what we could actually confirm */}
      <div className="flex flex-wrap gap-1.5">
        {(() => {
          const { tone, label } = regState(reg.status);
          const color = TONE_HEX[tone];
          return (
            <span
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[13px] font-semibold"
              style={{ background: `${color}1f`, color, border: `1px solid ${color}55` }}
            >
              {tone === 'ok' ? <Check className="h-3 w-3" /> : <Shield className="h-3 w-3" />}
              {tone === 'warn' ? 'Claimed, not yet confirmed' : label}
            </span>
          );
        })()}
        {(reg as { source?: string }).source && (
          <a
            href={(reg as { source?: string }).source}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="inline-flex items-center rounded-full px-2 py-0.5 text-[13px] underline-offset-2 hover:underline"
            style={{ color: 'var(--ph-text-3)', border: '1px solid var(--ph-border-subtle)' }}
          >
            Source
          </a>
        )}
        {reg.licenseType && (
          <span
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[13px]"
            style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--ph-text-3)', border: '1px solid var(--ph-border-subtle)' }}
          >
            {reg.licenseType}
          </span>
        )}
      </div>

      {/* Deposit protection */}
      {reg.depositProtection && (
        <div className="mt-2 flex items-center gap-1.5 text-[13px]" style={{ color: 'var(--ph-cyan)' }}>
          <Shield className="h-3 w-3" />
          <span>{reg.depositProtection}</span>
        </div>
      )}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                      */
/* ------------------------------------------------------------------ */

function BrokerReviewInner({ summary, rich, extras }: { summary: Summary; rich: Rich | null; extras?: ReviewExtras }) {
  const { isAuthenticated, user, openAuthModal } = useBrokerAuth();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const highestRate = Math.max(...summary.rebateRates.map((r) => r.ratePerLot), 0);
  // The account (and instrument class) the best rate actually belongs to, for its label.
  const bestRateRow = summary.rebateRates.find((r) => r.ratePerLot === highestRate);
  const bestMonthly = highestRate * MONTHLY_LOTS;
  const bestAnnual  = bestMonthly * 12;

  const ratesByAccount = summary.accountTypes.map((at) => {
    const rates = summary.rebateRates.filter((r) => r.accountType === at);
    const forex = rates.find((r) => r.instrumentClass === 'forex') ?? rates[0];
    return { accountType: at, forexRate: forex?.ratePerLot ?? 0 };
  });

  const entityRegs   = rich?.entityRegulations ?? [];
  // Closed, regulator-flagged or not-onboarding firms keep their review page but lose every CTA.
  const firmStatus   = String((rich as { operationalStatus?: string } | null)?.operationalStatus || '');
  const riskVerdict = (rich as { riskVerdict?: { severity: string; one: string } } | null)?.riskVerdict ?? null;
  const notRecommended = ['ceased', 'not-found', 'flagged_scam', 'defunct', 'suspended', 'duplicate', 'unknown'].includes(firmStatus)
    || riskVerdict?.severity === 'avoid' || riskVerdict?.severity === 'high-risk';
  const rawPros      = rich?.pros ?? [];
  const rawCons      = rich?.cons ?? [];
  const pros         = filterMeaningful(rawPros);
  const cons         = filterMeaningful(rawCons);
  const faqs         = rich?.faqData ?? [];
  const userReviews  = rich?.userReviewsData ?? null;
  const fullReview   = typeof rich?.fullReview === 'string' && rich.fullReview.length > 200 ? rich.fullReview : '';
  const description  = typeof rich?.description === 'string' ? rich.description : '';
  const rating       = summary.rating;
  const stars        = rating === null ? null : ratingStars(rating);
  // The dossiers of unrated brokers carry template category scores (an "overall" of 8.2 beside no rating): not shown.
  const scores       = rating !== null && rich?.scores && Object.keys(rich.scores).length > 0 ? rich.scores : null;
  const paymentMethods = extractPaymentMethods(fullReview || (typeof rich?.description === 'string' ? rich.description : ''));

  // Build jurisdiction pills with country codes for flagcdn.com images
  const jurisdictionPills = summary.jurisdictions.slice(0, 8).map((j, idx) => {
    const rawId = summary.jurisdictionIds[idx] ?? '';
    // jurisdictionIds are like "au-asic", "cy-cysec" — extract the 2-letter country code
    const countryCode = rawId.slice(0, 2).toLowerCase();
    return { name: j, countryCode: countryCode.length === 2 ? countryCode : '' };
  });

  /* ---- Review-page blocks: each is built only from fields this broker actually has ---- */
  const statusInfo     = statusChip(firmStatus);
  const statusNote     = String(rich?.statusNote || '').trim();
  const safetyChip     = riskVerdict && riskVerdict.severity !== 'ok-but-weak'
    ? { tone: (riskVerdict.severity === 'caution' ? 'warn' : 'bad') as Tone,
        label: riskVerdict.severity === 'avoid' ? 'Avoid' : riskVerdict.severity === 'high-risk' ? 'High risk' : 'Caution' }
    : null;
  const bestFor        = notRecommended ? null : cleanBestFor(rich?.bestFor);
  const notIdealFor    = cons[0] ?? null;
  const hasVerdict     = !!(bestFor || notIdealFor || statusInfo || safetyChip);

  const lastVerifiedIso = summary.lastVerified || rich?.lastVerified || extras?.checkedAt || null;
  const lastVerified    = fmtDate(lastVerifiedIso);
  const changedOn       = fmtDate(rich?.verification?.checkedAt) ?? lastVerified;
  const showWhatChanged = !!statusNote && !!firmStatus && firmStatus !== 'operating';

  // Cashback is never promoted for brokers we do not recommend (avoid, high risk, closed, unconfirmed).
  const showCashback = !notRecommended && highestRate > 0;
  const cost         = extras?.cost ?? null;
  const feeRows      = feeRowsOf(rich?.tradingConditionsDeep);
  const defaultRebate =
    summary.rebateRates.find((r) => r.accountType === summary.defaultAccountType && r.instrumentClass === 'forex') ??
    summary.rebateRates.find((r) => r.instrumentClass === 'forex');
  const rebatePerLot = showCashback && defaultRebate && defaultRebate.ratePerLot > 0 ? defaultRebate.ratePerLot : null;
  const costAfterRebate = cost?.allIn != null && rebatePerLot != null && cost.allIn - rebatePerLot >= 0
    ? Math.round((cost.allIn - rebatePerLot) * 100) / 100 : null;
  const showFees = (!!cost && cost.spread != null) || feeRows.length > 0;

  const alternatives = extras?.alternatives ?? [];
  const goodFit = bestFor || pros.length > 0;
  const showWho = !!(goodFit && !notRecommended) || cons.length > 0;

  /* Key facts: one row per field we hold; a missing field simply has no row. */
  const regRows = [...entityRegs]
    .map((r, i) => ({ r, i, st: regState(r.status) }))
    .sort((a, b) => (a.st.tone === 'ok' ? 0 : a.st.tone === 'warn' ? 1 : 2) - (b.st.tone === 'ok' ? 0 : b.st.tone === 'warn' ? 1 : 2)
      || (Number(a.r.tier) || 9) - (Number(b.r.tier) || 9) || a.i - b.i)
    .slice(0, 12);
  const minDeposit = typeof rich?.minDeposit === 'number' ? rich.minDeposit : summary.minDeposit > 0 ? summary.minDeposit : null;
  const leverage = (typeof rich?.leverage === 'string' && rich.leverage.trim()) || rich?.quickStats?.leverage || rich?.tradingConditions?.maxLeverage || '';
  const instruments = rich?.quickStats?.instruments
    || (typeof rich?.tradingInstruments === 'number' && rich.tradingInstruments > 0 ? rich.tradingInstruments.toLocaleString('en-US') : '');
  // A lone "Standard" is the directory default, not something we recorded for the broker.
  const accountTypesKnown = summary.accountTypes.length > 1
    || (summary.accountTypes.length === 1 && summary.accountTypes[0].toLowerCase() !== 'standard');
  const parentCompany = rich?.parentCompany || rich?.companyProfileData?.parentCompany || '';
  const keyFacts: Array<{ label: string; value: ReactNode }> = [];
  if (summary.founded) keyFacts.push({ label: 'Founded', value: String(summary.founded) });
  if (summary.headquarters) keyFacts.push({ label: 'Headquarters', value: summary.headquarters });
  if (parentCompany) keyFacts.push({ label: 'Parent company', value: parentCompany });
  if (regRows.length > 0) {
    keyFacts.push({
      label: 'Regulators',
      value: (
        <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
          {regRows.map(({ r, st }, i) => {
            const lic = licenceOnly(r);
            return (
              <li key={i} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[13px] font-semibold ${TONE_CLASS[st.tone]}`}>{st.label}</span>
                <span className="font-semibold text-atl-ice">{r.regulator || r.name}</span>
                {lic && <span className="ph-money text-[13px] text-atl-steel">{lic}</span>}
              </li>
            );
          })}
        </ul>
      ),
    });
  }
  if (minDeposit !== null) keyFacts.push({ label: 'Minimum deposit', value: minDeposit === 0 ? 'No minimum' : `$${minDeposit.toLocaleString('en-US')}` });
  if (leverage) keyFacts.push({ label: 'Max leverage', value: leverage });
  if (summary.platforms.length > 0) keyFacts.push({ label: 'Platforms', value: <PlatformBadges platforms={summary.platforms} /> });
  if (accountTypesKnown) keyFacts.push({ label: 'Account types', value: summary.accountTypes.join(', ') });
  if (instruments) keyFacts.push({ label: 'Instruments', value: String(instruments) });
  if (rich?.executionType) keyFacts.push({ label: 'Execution', value: rich.executionType });
  if (cost?.spread != null) keyFacts.push({ label: 'Average EUR/USD spread', value: fmtPips(cost.spread) + (cost.split ? ' (standard account)' : '') });
  if (cost?.commission != null) keyFacts.push({ label: 'Round-turn commission', value: cost.commission === 0 ? 'None' : `${fmtMoney(cost.commission)} per standard lot${cost.split ? ' (raw account)' : ''}` });
  if (cost?.allIn != null) {
    keyFacts.push({
      label: 'All-in EUR/USD cost',
      value: (
        <>
          <span className="font-semibold text-atl-ice">{fmtMoney(cost.allIn)} per standard lot</span>
          <span className="mt-0.5 block text-[13px] text-atl-steel">Our calculation: spread × 10 + commission</span>
        </>
      ),
    });
  }

  const SECTIONS = [
    { id: 'overview',          label: 'Overview'           },
    ...(hasVerdict ? [{ id: 'verdict', label: 'Verdict' }] : []),
    ...(keyFacts.length > 0 ? [{ id: 'key-facts', label: 'Key facts' }] : []),
    ...(showFees ? [{ id: 'fees', label: 'Fees and costs' }] : []),
    ...(showCashback ? [{ id: 'cashback', label: 'Cashback' }] : []),
    ...(scores ? [{ id: 'scores', label: 'Scores' }] : []),
    ...(entityRegs.length > 0 ? [{ id: 'regulation', label: 'Regulation' }] : []),
    ...(rich?.enrichment?.clientProtection?.length ? [{ id: 'client-protection', label: 'Client protection' }] : []),
    ...(rich?.enrichment?.regulatoryHistory?.length ? [{ id: 'regulatory-history', label: 'Regulatory history' }] : []),
    ...(rich?.companyRecords?.length ? [{ id: 'company-details', label: 'Company details' }] : []),
    ...(showWho ? [{ id: 'who-for', label: 'Who it suits' }] : []),
    ...(fullReview ? [{ id: 'review', label: 'Audit report' }] : []),
    { id: 'community-reviews', label: 'Trader reviews' },
    ...(faqs.length  ? [{ id: 'faq',     label: 'FAQ'     }] : []),
    ...(alternatives.length > 0 ? [{ id: 'alternatives', label: 'Alternatives' }] : []),
  ];

  function scrollTo(id: string) {
    const el = document.getElementById(id);
    if (!el) return;
    // Leave room for the sticky jump nav so the section heading is not hidden under it.
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 72, behavior: 'smooth' });
  }

  return (
    <div className="preview-hero-root relative isolate min-h-screen overflow-hidden">
      <div className="ph-mesh-bg" />

      <div className="relative z-10 mx-auto max-w-[1100px] px-5 pb-24 pt-6 md:px-8 lg:pt-10">

        {/* ── Breadcrumb + Auth Status ──────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-4 flex flex-wrap items-center justify-between gap-3 text-[13px]"
        >
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2" style={{ color: 'var(--ph-text-3)' }}>
            <Link href="/" className="ph-focus-ring transition-colors hover:text-white">Home</Link>
            <span className="opacity-50" aria-hidden>›</span>
            <Link href="/brokers/" className="ph-focus-ring transition-colors hover:text-white">Brokers</Link>
            <span className="opacity-50" aria-hidden>›</span>
            <span aria-current="page" style={{ color: 'var(--ph-text-1)' }}>{summary.name}</span>
          </nav>

          <div>
            {isAuthenticated ? (
              <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[13px] font-semibold bg-violet-500/15 text-violet-300 border border-violet-500/30">
                <span className="h-1.5 w-1.5 rounded-full bg-violet-400 animate-pulse" />
                <span>Free Member: {user?.name || 'Active'}</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal()}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-semibold bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors cursor-pointer"
              >
                <span>🔒 Member Sign In</span>
              </button>
            )}
          </div>
        </motion.div>

        {/* ── Status banner: closed, flagged or changed-hands firms ── */}
        {(() => {
          const st = String((rich as { operationalStatus?: string } | null)?.operationalStatus || '');
          const note = String((rich as { statusNote?: string } | null)?.statusNote || '');
          const rv = (rich as { riskVerdict?: { severity: string; one: string } } | null)?.riskVerdict;
          if ((!st || st === 'operating') && rv && rv.severity !== 'ok-but-weak') {
            const avoid = rv.severity === 'avoid';
            const c = avoid ? '#FF5D5D' : '#FFB347';
            return (
              <div role="status" className="mb-6 rounded-2xl px-4 py-3 text-[14px] leading-relaxed"
                style={{ background: avoid ? 'rgba(255,93,93,0.08)' : 'rgba(255,179,71,0.07)', border: `1px solid ${c}55`, color: 'var(--ph-text-2)' }}>
                <div className="mb-0.5 font-semibold" style={{ color: c }}>
                  {avoid ? 'Our safety check: avoid' : rv.severity === 'high-risk' ? 'Our safety check: high risk' : 'Our safety check: read this first'}
                </div>
                <div>{rv.one}</div>
                <Link href={`/safety/#risk-${summary.slug}`} className="mt-1 inline-block font-semibold underline-offset-2 hover:underline" style={{ color: '#64C8FF' }}>See the evidence</Link>
              </div>
            );
          }
          if (!st || st === 'operating') return null;
          const severe = ['ceased', 'not-found', 'flagged_scam', 'defunct'].includes(st);
          const title =
            st === 'flagged_scam' ? 'Regulator warning — we do not recommend this firm'
            : st === 'ceased' || st === 'defunct' ? 'This firm has ceased operations'
            : st === 'not-found' ? 'This firm’s website is offline'
            : st === 'acquired' ? 'Ownership change in progress'
            : st === 'rebranded' ? 'This firm has rebranded'
            : st === 'duplicate' ? 'This page is part of a group review'
            : 'Status under review';
          const color = severe ? '#F87171' : 'var(--ph-amber)';
          return (
            <div
              role="status"
              className="mb-6 rounded-2xl px-4 py-3 text-[14px] leading-relaxed"
              style={{ background: `${severe ? 'rgba(248,113,113,0.10)' : 'rgba(255,214,10,0.08)'}`, border: `1px solid ${color}55`, color: 'var(--ph-text-2)' }}
            >
              <div className="mb-0.5 font-semibold" style={{ color }}>{title}</div>
              {note && <div>{note}</div>}
            </div>
          );
        })()}

        {/* ── Section jump nav ───────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="no-scrollbar sticky top-0 z-30 mb-7 -mx-5 flex gap-2 overflow-x-auto px-5 py-3 md:-mx-8 md:px-8"
          style={{
            background: 'rgba(4, 8, 16,0.80)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            borderBottom: '1px solid var(--ph-border-subtle)',
          }}
        >
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => scrollTo(s.id)}
              className="ph-focus-ring whitespace-nowrap rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors ph-glass hover:text-white"
              style={{ color: 'var(--ph-text-2)' }}
            >
              {s.label}
            </button>
          ))}
        </motion.div>

        {/* ── Unified Hero & Specifications Cockpit Card ───────────── */}
        <motion.header
          id="overview"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="relative mb-6 overflow-hidden rounded-3xl ph-card-hero"
        >
          <div
            className="pointer-events-none absolute inset-0"
            style={{ background: `radial-gradient(ellipse 80% 60% at -10% -10%, ${summary.logoColor}28 0%, transparent 55%)` }}
          />
          <div
            className="pointer-events-none absolute inset-0"
            style={{ background: `radial-gradient(ellipse 50% 50% at 110% 110%, ${summary.logoColor}14 0%, transparent 60%)` }}
          />

          {/* Single Unified Hero Body — Zero Dividing Line */}
          <div className="relative p-5 md:p-7 lg:p-8">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">

              {/* LEFT: logo, name, meta, regulator pills */}
              <div className="flex-1">
                <div className="flex items-start gap-4 md:gap-5">
                  <BrokerLogo logo={summary.logo} name={summary.name} logoColor={summary.logoColor} size={74} className="md:!h-20 md:!w-20" />

                  <div className="flex-1">
                    <div className="mb-1.5 flex flex-wrap items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.16em]" style={{ color: 'var(--ph-text-3)' }}>
                      <span className="ph-live-dot" aria-hidden />
                      Broker review
                      {summary.popularityRank <= 20 && (
                        <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[13px]"
                            style={{ background: 'rgba(100, 160, 255,0.16)', color: 'var(--ph-emerald)', border: '1px solid rgba(100, 160, 255,0.35)' }}>
                          <Award className="h-3 w-3" />
                          #{summary.popularityRank} most popular
                        </span>
                      )}
                    </div>

                    <h1 className="text-[clamp(1.85rem,4vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.025em]">
                      <span className="ph-gradient-text">{summary.name}</span>{' '}
                      <span className="ph-gradient-text-brand">Review</span>
                    </h1>

                    <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px]" style={{ color: 'var(--ph-text-2)' }}>
                      {summary.founded && (
                        <span className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5" />
                          Since {summary.founded}
                        </span>
                      )}
                      {summary.headquarters && <span>{summary.headquarters}</span>}
                      <span className="flex items-center gap-1.5 font-medium" style={{ color: 'var(--ph-emerald)' }}>
                        <Shield className="h-3.5 w-3.5" />
                        Audited {summary.lastVerified}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Regulatory trust pills — with country flags */}
                {jurisdictionPills.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {jurisdictionPills.map((pill) => (
                      <span
                        key={pill.name}
                        className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[13px] font-semibold ph-glass"
                        style={{ color: 'var(--ph-text-1)', border: '1px solid var(--ph-border-subtle)' }}
                      >
                        {pill.countryCode ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={`https://flagcdn.com/w40/${pill.countryCode}.png`}
                            alt={pill.countryCode.toUpperCase()}
                            width={20}
                            height={15}
                            className="rounded-[2px]"
                            style={{ objectFit: 'cover' }}
                          />
                        ) : (
                          <Shield className="h-4 w-4" style={{ color: 'var(--ph-emerald)' }} />
                        )}
                        {pill.name}
                      </span>
                    ))}
                    {summary.jurisdictions.length > 8 && (
                      <span className="rounded-full px-2.5 py-1 text-[13px]" style={{ color: 'var(--ph-text-3)', border: '1px solid var(--ph-border-subtle)' }}>
                        +{summary.jurisdictions.length - 8} more
                      </span>
                    )}
                  </div>
                )}

                {/* Platform badges */}
                {summary.platforms.length > 0 && (
                  <div className="mt-3">
                    <PlatformBadges platforms={summary.platforms} />
                  </div>
                )}
              </div>

              {/* RIGHT — SVG rating ring + cashback + CTA */}
              <div className="flex flex-row items-center gap-4 lg:flex-col lg:items-end lg:gap-3.5 lg:min-w-[200px]">
                {/* SVG animated rating ring */}
                <div className="flex-shrink-0 rounded-2xl p-3 text-center ph-glass" style={{ minWidth: 110 }}>
                  {rating !== null && stars ? (<>
                    <div className="flex justify-center">
                      <RatingRing rating={rating} color={summary.logoColor} />
                    </div>
                    <div className="mt-1 flex justify-center gap-0.5">
                      {stars.map((filled, i) => (
                        <Star
                          key={i}
                          className="h-3 w-3"
                          style={{ color: '#FBBF24' }}
                          fill={filled ? '#FBBF24' : 'none'}
                          strokeWidth={filled ? 0 : 1.5}
                        />
                      ))}
                    </div>
                  </>) : (
                    <div className="flex h-[90px] flex-col items-center justify-center">
                      <div className="text-[15px] font-semibold text-atl-ice">Not rated</div>
                      <div className="mt-0.5 text-[13px]" style={{ color: 'var(--ph-text-3)' }}>No score published</div>
                    </div>
                  )}
                </div>

                {/* CTA */}
                <div className="flex flex-col gap-1.5">
                  {notRecommended ? (
                    <div
                      className="rounded-2xl px-5 py-3 text-center text-[13px] font-semibold"
                      style={{ border: '1px solid rgba(248,113,113,0.4)', color: '#F87171', background: 'rgba(248,113,113,0.08)' }}
                    >
                      Not recommended — see status above
                    </div>
                  ) : (<>
                  <a
                    href={summary.affiliateUrl ?? '#'}
                    target="_blank"
                    rel="noopener sponsored"
                    className="ph-focus-ring ph-btn-primary group flex items-center justify-center gap-2 whitespace-nowrap rounded-2xl px-5 py-3 text-[14px] font-semibold"
                  >
                    Open an account
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </a>
                  {bestMonthly > 0 && (
                    <div className="text-center text-[13px]" style={{ color: 'var(--ph-text-3)' }}>
                      Earn{' '}
                      <span className="ph-money font-semibold" style={{ color: '#43D9A3' }}>
                        ${bestMonthly.toFixed(0)}/mo
                      </span>{' '}
                      indicative cashback
                    </div>
                  )}
                  </>)}
                </div>
              </div>
            </div>

            {/* ── Key Broker Specifications (Merged Directly in One Section, Zero Dividing Line) ── */}
            <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-3">
              <InlineMetric icon={DollarSign} label="Min Deposit" value={summary.minDeposit === 0 ? 'No min' : `$${summary.minDeposit.toLocaleString()}`} color="var(--ph-emerald)" />
              <InlineMetric icon={Globe2}     label="Regulators"  value={`${summary.jurisdictions.length}`} color="var(--ph-cyan)" />
              <InlineMetric icon={Layers}     label="Accounts"    value={`${summary.accountTypes.length} type${summary.accountTypes.length === 1 ? '' : 's'}`} color="var(--ph-violet)" />
              <InlineMetric icon={Wallet}     label="Platforms"   value={summary.platforms.length > 0 ? `${summary.platforms.length}` : '—'} color="var(--ph-amber)" />
              {rich?.quickStats?.instruments && (
                <InlineMetric icon={BarChart2} label="Instruments" value={rich.quickStats.instruments} color="var(--ph-text-2)" />
              )}
              {rich?.quickStats?.leverage && (
                <InlineMetric icon={TrendingUp} label="Leverage" value={rich.quickStats.leverage} color="var(--ph-text-2)" />
              )}
            </div>
          </div>
        </motion.header>

        {/* ── Update box: byline, last verified, what changed ──────── */}
        <motion.section
          aria-label="About this review"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mb-6 rounded-2xl border border-atl-line bg-white/[0.02] px-4 py-3.5 text-[13px] md:px-5"
        >
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 text-atl-steel">
            <span>
              Written by the <span className="font-semibold text-atl-ice">Forex Broker Ratings research team</span>
            </span>
            {lastVerified && (
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-atl-mint" aria-hidden />
                Last verified <span className="font-semibold text-atl-ice">{lastVerified}</span>
              </span>
            )}
            <Link href="/methodology/" className="ph-focus-ring text-atl-arc underline-offset-2 hover:underline">How we rate brokers</Link>
            <Link href="/methodology/" className="ph-focus-ring text-atl-arc underline-offset-2 hover:underline">How we make money</Link>
          </div>
          {showWhatChanged && (
            <div role="note" className={`mt-3 rounded-xl border px-3.5 py-2.5 leading-relaxed ${TONE_CLASS[statusInfo?.tone ?? 'warn']}`}>
              <div className="font-semibold">
                What changed in this update{changedOn ? `, ${changedOn}` : ''}
              </div>
              <div className="mt-0.5 text-atl-ice/85">{statusNote}</div>
            </div>
          )}
        </motion.section>

        {/* ── Verdict card ─────────────────────────────────────────── */}
        {hasVerdict && (
          <motion.section
            id="verdict"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="mb-6 scroll-mt-24 overflow-hidden rounded-3xl ph-glass-strong p-5 md:p-6"
            style={{
              border: `1px solid ${safetyChip?.tone === 'bad' || statusInfo?.tone === 'bad' ? 'rgba(255,93,93,0.40)'
                : safetyChip?.tone === 'warn' || statusInfo?.tone === 'warn' ? 'rgba(255,179,71,0.40)'
                : 'rgba(120,190,255,0.14)'}`,
            }}
          >
            <h2 className="mb-4 text-lg font-bold text-atl-ice md:text-xl">Our verdict on {summary.name}</h2>
            <div className="flex flex-col gap-5 md:flex-row md:gap-8">
              <div className="shrink-0 md:w-[168px]">
                <div className="text-[13px] text-atl-steel">Our rating</div>
                {rating !== null && stars ? (<>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="ph-money text-[2.5rem] font-bold leading-none text-atl-ice">{rating.toFixed(1)}</span>
                    <span className="text-[14px] text-atl-steel">out of 10</span>
                  </div>
                  <div className="mt-2 flex gap-0.5" aria-hidden>
                    {stars.map((filled, i) => (
                      <Star key={i} className="h-3.5 w-3.5" style={{ color: '#FBBF24' }} fill={filled ? '#FBBF24' : 'none'} strokeWidth={filled ? 0 : 1.5} />
                    ))}
                  </div>
                </>) : (<>
                  <div className="mt-1 text-[1.75rem] font-bold leading-none text-atl-ice">Not rated</div>
                  <div className="mt-2 text-[13px] leading-snug text-atl-steel">We have not published a score for this broker.</div>
                </>)}
              </div>
              <dl className="grid flex-1 gap-x-8 gap-y-4 sm:grid-cols-2">
                {bestFor && (
                  <div>
                    <dt className="flex items-center gap-1.5 text-[13px] text-atl-steel"><Check className="h-3.5 w-3.5 text-atl-mint" aria-hidden />{bestFor.label}</dt>
                    <dd className="mt-1 text-[15px] font-semibold leading-snug text-atl-ice">{bestFor.text}</dd>
                  </div>
                )}
                {notIdealFor && (
                  <div>
                    <dt className="flex items-center gap-1.5 text-[13px] text-atl-steel"><AlertTriangle className="h-3.5 w-3.5 text-atl-amber" aria-hidden />Not ideal for</dt>
                    <dd className="mt-1 text-[15px] leading-snug text-atl-ice">{notIdealFor}</dd>
                  </div>
                )}
                {statusInfo && (
                  <div>
                    <dt className="text-[13px] text-atl-steel">Operating status</dt>
                    <dd className="mt-1">
                      <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[13px] font-semibold ${TONE_CLASS[statusInfo.tone]}`}>{statusInfo.label}</span>
                    </dd>
                  </div>
                )}
                {safetyChip && (
                  <div>
                    <dt className="text-[13px] text-atl-steel">Our safety check</dt>
                    <dd className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[13px] font-semibold ${TONE_CLASS[safetyChip.tone]}`}>{safetyChip.label}</span>
                      <Link href={`/safety/#risk-${summary.slug}`} className="ph-focus-ring text-[13px] text-atl-arc underline-offset-2 hover:underline">See the evidence</Link>
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          </motion.section>
        )}

        {/* ── Key facts ────────────────────────────────────────────── */}
        {keyFacts.length > 0 && (
          <Panel id="key-facts" title={`${summary.name} key facts`} subtitle={lastVerified ? `Checked ${lastVerified}` : undefined}>
            <dl className="divide-y divide-atl-line">
              {keyFacts.map((f) => (
                <div key={f.label} className="grid grid-cols-[104px_minmax(0,1fr)] gap-x-4 py-3 text-[14px] first:pt-0 last:pb-0 sm:grid-cols-[200px_minmax(0,1fr)]">
                  <dt className="text-atl-steel">{f.label}</dt>
                  <dd className="min-w-0 text-atl-ice">{f.value}</dd>
                </div>
              ))}
            </dl>
          </Panel>
        )}

        {/* ── Payment methods ─────────────────────────────────────── */}
        {paymentMethods.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.07 }}
            className="mb-6 rounded-3xl ph-glass-strong p-5 md:p-6"
          >
            <PaymentBadges methods={paymentMethods} />
          </motion.section>
        )}

        {/* ── Fees and costs ───────────────────────────────────────── */}
        {showFees && (
          <Panel id="fees" title="Fees and costs" subtitle="EUR/USD, on a standard lot of 100,000 units">
            {cost && cost.spread != null && (
              <div className="grid gap-3 sm:grid-cols-3">
                {cost.spread != null && <CostTile label="Average spread" value={fmtPips(cost.spread)} note={cost.split ? 'Standard account' : undefined} />}
                {cost.commission != null && (
                  <CostTile label="Round-turn commission" value={cost.commission === 0 ? 'None' : `${fmtMoney(cost.commission)} per lot`} note={cost.split ? 'Raw account' : undefined} />
                )}
                {cost.allIn != null && (
                  <CostTile label="All-in cost per lot" value={fmtMoney(cost.allIn)} note="Our calculation: spread × 10 + commission" highlight />
                )}
              </div>
            )}

            {feeRows.length > 0 && (() => {
              const showComm = feeRows.some((r) => r.commission);
              const cols = showComm ? 'sm:grid-cols-[1.1fr_0.9fr_2fr]' : 'sm:grid-cols-[1.1fr_0.9fr]';
              return (
                <div className={cost && cost.spread != null ? 'mt-6' : ''}>
                  <h3 className="mb-2.5 text-base font-bold text-atl-ice">Spread and commission by account</h3>
                  <div role="table" aria-label="Spread and commission by account type" className="overflow-hidden rounded-2xl border border-atl-line">
                    <div role="row" className={`hidden gap-4 border-b border-atl-line bg-atl-arc/5 px-4 py-2.5 text-[13px] text-atl-steel sm:grid ${cols}`}>
                      <div role="columnheader">Account</div>
                      <div role="columnheader">EUR/USD spread</div>
                      {showComm && <div role="columnheader">Commission</div>}
                    </div>
                    {feeRows.map((row) => (
                      <div key={row.label} role="row" className={`grid gap-x-4 gap-y-0.5 border-b border-atl-line px-4 py-3 text-[14px] last:border-b-0 ${cols}`}>
                        <div role="cell" className="font-semibold text-atl-ice">{row.label}</div>
                        <div role="cell" className="text-atl-ice">{fmtPips(row.spread)}</div>
                        {showComm && <div role="cell" className="text-atl-steel">{row.commission}</div>}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            {cost?.allIn != null && (
              <p className="mt-5 text-[13px] leading-relaxed text-atl-steel">
                <span className="font-semibold text-atl-ice">How we measure costs.</span>{' '}
                All-in cost is the average EUR/USD spread in pips × $10 (one pip on one standard lot) plus the round-turn commission.
                It leaves out swaps, slippage and non-trading fees.
              </p>
            )}

            {rebatePerLot != null && (
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <CostTile label="Indicative rebate per lot" value={fmtMoney(rebatePerLot)} note={`Indicative figure for the ${summary.defaultAccountType} account`} />
                {costAfterRebate != null && (
                  <CostTile label="Cost after indicative rebate" value={`${fmtMoney(costAfterRebate)} per lot`} note="All-in cost minus the indicative rebate" highlight />
                )}
              </div>
            )}
          </Panel>
        )}


        {/* Cashback is hidden for brokers we do not recommend */}
        {showCashback && (
          <>
        {/* ── Cashback strip + bar chart ─────────────────────────── */}
        <motion.section
          id="cashback"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="mb-6 overflow-hidden rounded-3xl ph-glass-strong p-5 md:p-7"
          style={{ background: 'radial-gradient(ellipse at 0% 50%,rgba(100, 200, 255,0.15) 0%,transparent 55%),rgba(5,3,20,0.90)' }}
        >
          <div
            className="pointer-events-none absolute inset-0"
            style={{ background: 'linear-gradient(90deg,rgba(100, 200, 255,0.06) 0%,transparent 60%)' }}
          />
          <div className="relative">
            <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
              <div className="flex-1">
                <div className="mb-2 flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.16em]" style={{ color: '#64C8FF' }}>
                  <Zap className="h-3.5 w-3.5" />
                  Your cashback on this broker
                </div>
                <div className="flex items-baseline gap-3">
                  <span
                    className="ph-money text-[clamp(2.5rem,6vw,3.75rem)] font-bold leading-none"
                    style={{
                      background: 'linear-gradient(180deg,#fff 0%,#cbd5e1 100%)',
                      WebkitBackgroundClip: 'text',
                      backgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    }}
                  >
                    <CountUp end={bestMonthly} duration={1.4} separator="," prefix="$" />
                  </span>
                  <span className="text-[13px]" style={{ color: 'var(--ph-text-3)' }}>
                    /month<br />at {MONTHLY_LOTS} lots
                  </span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-3 text-[13px]">
                  <span style={{ color: 'var(--ph-text-2)' }}>
                    Best rate:{' '}
                    <span className="ph-money font-semibold" style={{ color: 'var(--ph-emerald)' }}>
                      ${highestRate.toFixed(2)}/lot
                    </span>{' '}
                    on the <span style={{ color: 'var(--ph-text-1)' }}>{bestRateRow?.accountType ?? summary.defaultAccountType}</span> account
                    {bestRateRow && bestRateRow.instrumentClass !== 'forex' ? ` (${bestRateRow.instrumentClass})` : ''}
                  </span>
                  <span style={{ color: 'var(--ph-text-2)' }}>
                    <span className="ph-money font-semibold" style={{ color: 'var(--ph-text-1)' }}>
                      ${bestAnnual.toLocaleString()}
                    </span>{' '}
                    per year
                  </span>
                </div>

                {/* Bar chart */}
                {highestRate > 0 && <CashbackBars ratePerLot={highestRate} />}
              </div>

              <div className="shrink-0 inline-flex items-center gap-2 self-start rounded-2xl px-4 py-3 text-[13px] font-semibold"
                style={{ background: 'rgba(100, 200, 255,0.10)', border: '1px solid rgba(100, 200, 255,0.30)', color: '#64C8FF', boxShadow: '0 0 12px rgba(100, 200, 255,0.15)' }}>
                <TrendingUp className="h-4 w-4" />
                Up to 85% of commission rebated
              </div>
            </div>
          </div>
        </motion.section>

        {/* ── Rebate rates table with bar visualisers ─────────────── */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="mb-6 rounded-3xl ph-glass-strong p-5 md:p-6"
        >
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold md:text-xl" style={{ color: 'var(--ph-text-1)' }}>
                Rebate rates by account
              </h2>
              <p className="mt-0.5 text-[13px]" style={{ color: 'var(--ph-text-3)' }}>
                Based on {MONTHLY_LOTS} forex lots/month
              </p>
            </div>
            <div className="rounded-full px-3 py-1 text-[13px] uppercase tracking-[0.1em]" style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--ph-text-3)', border: '1px solid var(--ph-border-subtle)' }}>
              {ratesByAccount.length} tiers
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-[14px]">
              <thead>
                <tr className="border-b text-left text-[13px] uppercase tracking-[0.1em]" style={{ borderColor: 'var(--ph-border-subtle)', color: 'var(--ph-text-3)' }}>
                  <th className="pb-3 w-[140px]">Account Type</th>
                  <th className="pb-3 w-[100px]">Rate</th>
                  <th className="pb-3">Visual</th>
                  <th className="pb-3 text-right">@ {MONTHLY_LOTS} lots/mo</th>
                  <th className="pb-3 text-right">Annually</th>
                </tr>
              </thead>
              <tbody>
                {ratesByAccount.map((row, ridx) => {
                  const monthly = row.forexRate * MONTHLY_LOTS;
                  const yearly  = monthly * 12;
                  const isBest  = row.forexRate === highestRate;
                  const barPct  = highestRate > 0 ? (row.forexRate / highestRate) * 100 : 0;
                  return (
                    <tr key={row.accountType} className="border-b transition-colors hover:bg-white/[0.025]" style={{ borderColor: 'var(--ph-border-subtle)' }}>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold" style={{ color: 'var(--ph-text-1)' }}>{row.accountType}</span>
                          {isBest && (
                            <span className="rounded-full px-2 py-0.5 text-[13px] font-semibold uppercase tracking-wider" style={{ background: 'rgba(100, 160, 255,0.16)', color: 'var(--ph-emerald)', border: '1px solid rgba(100, 160, 255,0.35)' }}>
                              Best
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 pr-4 ph-money font-bold" style={{ color: 'var(--ph-text-1)' }}>
                        ${row.forexRate.toFixed(2)}/lot
                      </td>
                      <td className="py-3 pr-6">
                        <div className="relative h-2 w-full overflow-hidden rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
                          <motion.div
                            className="absolute inset-y-0 left-0 rounded-full"
                            initial={{ width: 0 }}
                            whileInView={{ width: `${barPct}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.55, ease: [0.16,1,0.3,1], delay: ridx * 0.06 }}
                            style={{ background: isBest ? 'linear-gradient(90deg,#64C8FF,#43D9A3)' : 'rgba(100, 200, 255,0.22)', boxShadow: isBest ? '0 0 10px rgba(100, 200, 255,0.5)' : 'none' }}
                          />
                        </div>
                      </td>
                      <td className="py-3 text-right ph-money font-bold" style={{ color: '#64C8FF' }}>
                        ${monthly.toFixed(0)}
                      </td>
                      <td className="py-3 text-right ph-money font-semibold" style={{ color: 'var(--ph-text-1)' }}>
                        ${yearly.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </motion.section>
          </>
        )}

        {/* ── Scores breakdown ───────────────────────────────────── */}
        {scores && (
          <motion.section
            id="scores"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.11 }}
            className="mb-6 overflow-hidden rounded-3xl ph-glass-strong p-5 md:p-6"
          >
            <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse 60% 40% at 100% 0%,rgba(100, 160, 255,0.08) 0%,transparent 60%)' }} />
            <div className="relative">
              <div className="mb-5 flex items-center gap-3">
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-xl"
                  style={{ background: 'rgba(100, 200, 255,0.10)', border: '1px solid rgba(100, 200, 255,0.28)', color: '#64C8FF', boxShadow: '0 0 12px rgba(100, 200, 255,0.12)' }}
                >
                  <BarChart2 className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-[13px] font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--ph-emerald)' }}>
                    Category breakdown
                  </div>
                  <h2 className="text-lg font-bold md:text-xl" style={{ color: 'var(--ph-text-1)' }}>
                    Score by category
                  </h2>
                </div>
              </div>
              <MemberGate title="See every category score, free" teaser="The full breakdown across all categories is for members." previewHeight={130}>
                <ScoreBars scores={scores} />
              </MemberGate>
            </div>
          </motion.section>
        )}

        {/* ── Regulation cards with flags ────────────────────────── */}
        {entityRegs.length > 0 && (
          <motion.section
            id="regulation"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.12 }}
            className="mb-6 overflow-hidden rounded-3xl ph-glass-strong p-5 md:p-6"
          >
            <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse 50% 40% at 100% 0%,rgba(142, 164, 255,0.08) 0%,transparent 55%)' }} />
            <div className="relative">
              <div className="mb-5 flex items-start justify-between gap-3">
                <div>
                  <div className="mb-1 flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--ph-violet)' }}>
                    <Shield className="h-3.5 w-3.5" />
                    Verified regulatory licences
                  </div>
                  <h2 className="text-lg font-bold md:text-xl" style={{ color: 'var(--ph-text-1)' }}>
                    Regulation details
                  </h2>
                  <p className="mt-0.5 text-[13px]" style={{ color: 'var(--ph-text-3)' }}>
                    Every active licence we verified, with jurisdiction-specific terms
                  </p>
                </div>
                <div className="rounded-2xl px-3 py-2 text-center ph-glass shrink-0" style={{ minWidth: 72 }}>
                  <div className="ph-money text-2xl font-bold" style={{ color: 'var(--ph-violet)' }}>
                    {entityRegs.length}
                  </div>
                  <div className="text-[13px] uppercase tracking-[0.1em]" style={{ color: 'var(--ph-text-3)' }}>licences</div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {entityRegs.map((reg, i) => (
                  <RegCard key={i} reg={reg} idx={i} />
                ))}
              </div>
            </div>
          </motion.section>
        )}

        <EnrichmentSections data={rich?.enrichment} brokerName={summary.name} />
        {rich?.companyRecords && rich.companyRecords.length > 0 && <CompanyDetails records={rich.companyRecords} brokerName={summary.name} />}

        {/* ── Pros / Cons ────────────────────────────────────────── */}
        {(pros.length > 0 || cons.length > 0) && (
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.14 }}
            className="mb-6 grid gap-4 md:grid-cols-2"
          >
            {pros.length > 0 && (
              <div className="relative overflow-hidden rounded-3xl ph-glass-strong p-5 md:p-6">
                <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse 60% 40% at 0% 0%,rgba(100, 160, 255,0.10) 0%,transparent 60%)' }} />
                <div className="relative">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-base font-bold md:text-lg" style={{ color: 'var(--ph-emerald)' }}>Pros</h3>
                    <span className="rounded-full px-2.5 py-1 text-[13px] font-semibold" style={{ background: 'rgba(100, 160, 255,0.12)', color: 'var(--ph-emerald)' }}>{pros.length}</span>
                  </div>
                  <ul className="space-y-2.5">
                    {pros.map((p, i) => (
                      <motion.li
                        key={i}
                        initial={{ opacity: 0, x: -8 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.3, delay: i * 0.06 }}
                        className="flex items-start gap-2.5 text-[14px] leading-[1.55]"
                        style={{ color: 'var(--ph-text-2)' }}
                      >
                        <Check className="mt-0.5 h-4 w-4 flex-shrink-0" style={{ color: 'var(--ph-emerald)' }} />
                        {p}
                      </motion.li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
            {cons.length > 0 && (
              <div className="relative overflow-hidden rounded-3xl ph-glass-strong p-5 md:p-6">
                <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse 60% 40% at 0% 0%,rgba(248,113,113,0.06) 0%,transparent 60%)' }} />
                <div className="relative">
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-base font-bold md:text-lg" style={{ color: '#F87171' }}>Cons</h3>
                    <span className="rounded-full px-2.5 py-1 text-[13px] font-semibold" style={{ background: 'rgba(248,113,113,0.12)', color: '#F87171' }}>{cons.length}</span>
                  </div>
                  <ul className="space-y-2.5">
                    {cons.map((c, i) => (
                      <motion.li
                        key={i}
                        initial={{ opacity: 0, x: -8 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.3, delay: i * 0.06 }}
                        className="flex items-start gap-2.5 text-[14px] leading-[1.55]"
                        style={{ color: 'var(--ph-text-2)' }}
                      >
                        <XIcon className="mt-0.5 h-4 w-4 flex-shrink-0" style={{ color: '#F87171' }} />
                        {c}
                      </motion.li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </motion.section>
        )}

        {/* ── Who it suits / who should look elsewhere ───────────── */}
        {showWho && (() => {
          const fit = goodFit && !notRecommended;
          return (
            <motion.section
              id="who-for"
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.15 }}
              className={`mb-6 grid gap-4 ${fit && cons.length > 0 ? 'md:grid-cols-2' : ''}`}
            >
              {fit && (
                <div className="rounded-3xl ph-glass-strong p-5 md:p-6">
                  <h2 className="mb-3 text-lg font-bold text-atl-ice md:text-xl">Who should use {summary.name}</h2>
                  <ul className="space-y-2.5 text-[14px] leading-[1.55] text-atl-steel">
                    {bestFor && (
                      <li className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-atl-mint" aria-hidden />
                        <span><span className="font-semibold text-atl-ice">{bestFor.label}</span> {bestFor.text}</span>
                      </li>
                    )}
                    {pros.slice(0, 3).map((p, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-atl-mint" aria-hidden />
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {cons.length > 0 && (
                <div className="rounded-3xl ph-glass-strong p-5 md:p-6">
                  <h2 className="mb-3 text-lg font-bold text-atl-ice md:text-xl">Who should look elsewhere</h2>
                  <p className="mb-3 text-[14px] leading-[1.55] text-atl-steel">
                    {notRecommended
                      ? `We do not recommend ${summary.name} right now. The main reasons are below.`
                      : 'Look at other brokers if any of these is a deal-breaker for you.'}
                  </p>
                  <ul className="space-y-2.5 text-[14px] leading-[1.55] text-atl-steel">
                    {cons.slice(0, 3).map((c, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-atl-amber" aria-hidden />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.section>
          );
        })()}

        {/* Description fallback */}
        {!fullReview && description && (
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="mb-6 rounded-3xl ph-glass-strong p-5 md:p-6"
          >
            <h2 className="mb-3 text-lg font-bold md:text-xl" style={{ color: 'var(--ph-text-1)' }}>Overview</h2>
            <p className="text-[15px] leading-[1.75]" style={{ color: 'var(--ph-text-2)' }}>{description}</p>
          </motion.section>
        )}

        {/* ── Full in-depth review ───────────────────────────────── */}
        {fullReview && (
          <motion.section
            id="review"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.16 }}
            className="relative mb-6 overflow-hidden rounded-3xl ph-glass-strong p-5 md:p-8"
          >
            <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse 50% 30% at 100% 0%,rgba(100, 160, 255,0.09) 0%,transparent 55%)' }} />
            <div className="relative">
              <div className="mb-6 flex flex-col gap-3 border-b pb-5 sm:flex-row sm:items-center sm:justify-between" style={{ borderColor: 'var(--ph-border-subtle)' }}>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl" style={{ background: 'rgba(100, 160, 255,0.14)', border: '1px solid rgba(100, 160, 255,0.35)', color: 'var(--ph-emerald)' }}>
                    <BookOpen className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <div className="text-[13px] font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--ph-emerald)' }}>Our review</div>
                    <h2 className="text-xl font-bold md:text-2xl" style={{ color: 'var(--ph-text-1)' }}>
                      {summary.name} review
                    </h2>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full px-3 py-1.5 text-[13px] font-semibold ph-glass" style={{ color: 'var(--ph-text-3)' }}>
                    Licence table verified {summary.lastVerified}
                  </span>
                </div>
              </div>
              <p className="mb-5 rounded-xl px-4 py-3 text-[13px] leading-relaxed" style={{ background: 'rgba(255,214,10,0.06)', border: '1px solid rgba(255,214,10,0.25)', color: 'var(--ph-text-2)' }}>
                This review is written from the licence table, fees and conditions shown on this page, which were checked against regulator registers and the firm&apos;s own disclosures on {summary.lastVerified}.
              </p>
              <MarkdownProse content={fullReview} hasEntityRegulations={false} />
            </div>
          </motion.section>
        )}

        {/* ── User reviews ───────────────────────────────────────── */}
        <motion.div
          id="reviews"
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, delay: 0.18 }}
          className="mb-6"
        >
          <ReviewsPanel reviews={userReviews} entityName={summary.name} isPropFirm={false} />
        </motion.div>

        {/* ── FAQ accordion ──────────────────────────────────────── */}
        {faqs.length > 0 && (
          <motion.section
            id="faq"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.2 }}
            className="mb-6 overflow-hidden rounded-3xl ph-glass-strong p-5 md:p-6"
          >
            <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse 40% 30% at 50% 0%,rgba(100, 200, 255,0.07) 0%,transparent 60%)' }} />
            <div className="relative">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: 'rgba(100, 200, 255,0.14)', border: '1px solid rgba(100, 200, 255,0.35)', color: 'var(--ph-cyan)' }}>
                  <HelpCircle className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-[13px] font-semibold uppercase tracking-[0.14em]" style={{ color: 'var(--ph-cyan)' }}>Common questions</div>
                  <h2 className="text-lg font-bold md:text-xl" style={{ color: 'var(--ph-text-1)' }}>
                    Frequently asked questions
                  </h2>
                </div>
              </div>

              <div className="space-y-2.5">
                {faqs.map((faq, i) => (
                  <div
                    key={i}
                    className="overflow-hidden rounded-2xl transition-colors"
                    style={{
                      background: openFaq === i ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.02)',
                      border: `1px solid ${openFaq === i ? 'rgba(34,211,238,0.25)' : 'var(--ph-border-subtle)'}`,
                    }}
                  >
                    <button
                      type="button"
                      className="ph-focus-ring flex w-full items-center justify-between gap-4 px-4 py-4 text-left"
                      onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    >
                      <span className="text-[14px] font-semibold leading-[1.4]" style={{ color: 'var(--ph-text-1)' }}>
                        {faq.question}
                      </span>
                      <ChevronDown
                        className="h-4 w-4 flex-shrink-0 transition-transform duration-200"
                        style={{ color: 'var(--ph-text-3)', transform: openFaq === i ? 'rotate(180deg)' : 'rotate(0deg)' }}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {openFaq === i && faq.answer && (
                        <motion.div
                          key="answer"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="border-t px-4 pb-4 pt-3 text-[14px] leading-[1.65]" style={{ borderColor: 'var(--ph-border-subtle)', color: 'var(--ph-text-2)' }}>
                            {faq.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </div>
            </div>
          </motion.section>
        )}

        {/* ── Alternatives ─────────────────────────────────────────── */}
        {alternatives.length > 0 && (
          <Panel
            id="alternatives"
            title={`Alternatives to ${summary.name}`}
            subtitle={`Operating brokers that our safety check has not flagged and that hold a confirmed top-tier licence, matched on platforms${rating !== null ? ' and a nearby rating' : ''}.`}
          >
            <div className="grid gap-4 md:grid-cols-3">
              {alternatives.map((a) => (
                <div key={a.slug} className="flex flex-col rounded-2xl border border-atl-line bg-white/[0.02] p-4">
                  <div className="flex items-center gap-3">
                    <BrokerLogo logo={a.logo} name={a.name} logoColor={a.logoColor} size={44} />
                    <div className="min-w-0 flex-1">
                      <Link href={(brokerPath(a.slug) ?? '/brokers/')} className="ph-focus-ring block truncate font-semibold text-atl-ice hover:underline">
                        {a.name}
                      </Link>
                      <div className="text-[13px] text-atl-steel">
                        Rated <span className="ph-money font-semibold text-atl-ice">{a.rating.toFixed(1)}</span> out of 10
                      </div>
                    </div>
                  </div>
                  <ul className="mt-3 flex-1 space-y-1.5 text-[13px] leading-snug text-atl-steel">
                    <li>Confirmed licences: <span className="text-atl-ice">{a.regulators.join(', ')}</span></li>
                    {a.sharedPlatforms.length > 0 && <li>Shared platforms: <span className="text-atl-ice">{a.sharedPlatforms.join(', ')}</span></li>}
                    {a.allIn != null && <li>All-in EUR/USD cost: <span className="text-atl-ice">{fmtMoney(a.allIn)} per lot</span></li>}
                  </ul>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      href={(brokerPath(a.slug) ?? '/brokers/')}
                      className="ph-focus-ring inline-flex h-9 items-center rounded-lg bg-atl-arc px-3.5 text-[13px] font-semibold text-atl-void"
                    >
                      Read review
                    </Link>
                    <Link
                      href={comparePath(summary.slug, a.slug)}
                      className="ph-focus-ring inline-flex h-9 items-center rounded-lg border border-atl-arc/45 px-3.5 text-[13px] font-semibold text-atl-ice hover:bg-atl-arc/10"
                    >
                      Compare
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        )}

        {/* ── CTA ──────────────────────────────────────────────────── */}
        {showCashback && (
          <motion.section
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.22 }}
            className="relative mb-6 overflow-hidden rounded-3xl ph-glass-strong p-5 md:p-6"
          >
            <div className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(ellipse 70% 50% at 50% 100%,${summary.logoColor}18 0%,transparent 60%)` }} />
            <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="max-w-[620px]">
                <h3 className="mb-2 text-base font-bold md:text-lg" style={{ color: 'var(--ph-text-1)' }}>
                  Ready to start earning?
                </h3>
                <p className="text-[14px] leading-[1.65]" style={{ color: 'var(--ph-text-2)' }}>
                  Link your {summary.name} account through us and we&apos;ll pay most of your
                  commission back. No change to your trading, platform, or strategy.
                </p>
                {bestMonthly > 0 && (
                  <div className="mt-3 inline-flex items-center gap-2 rounded-xl px-3 py-2 text-[13px]" style={{ background: 'rgba(100, 160, 255,0.10)', border: '1px solid rgba(100, 160, 255,0.25)' }}>
                    <Zap className="h-3.5 w-3.5" style={{ color: 'var(--ph-emerald)' }} />
                    <span style={{ color: 'var(--ph-text-2)' }}>
                      Est. <span className="ph-money font-bold" style={{ color: 'var(--ph-emerald)' }}>${bestAnnual.toLocaleString()}</span> back per year at {MONTHLY_LOTS} lots/mo
                    </span>
                  </div>
                )}
              </div>
              <a
                href={summary.affiliateUrl ?? '#'}
                target="_blank"
                rel="noopener sponsored"
                className="ph-focus-ring group flex shrink-0 items-center justify-center gap-2 rounded-2xl px-5 py-3 text-[14px] font-semibold"
                style={{ background: 'linear-gradient(135deg,#64C8FF 0%,#43D9A3 100%)', color: '#02050A', boxShadow: '0 0 32px rgba(100, 200, 255,0.50), 0 0 60px rgba(67, 217, 163,0.25)' }}
              >
                Open an account with {summary.name}
                <ExternalLink className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </a>
            </div>
          </motion.section>
        )}

        {/* ── Verification footer ────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.24 }}
          className="mb-6 flex flex-col items-center gap-1.5 rounded-2xl p-5 text-center text-[13px] ph-glass"
          style={{ color: 'var(--ph-text-3)' }}
        >
          <div className="flex items-center gap-2">
            <Shield className="h-3.5 w-3.5" style={{ color: 'var(--ph-emerald)' }} />
            <span style={{ color: 'var(--ph-text-2)' }}>
              Audited on {summary.lastVerified}.
              {summary.jurisdictions.length > 0 && (
                <> Cross-checked against {summary.jurisdictions.length} regulator{summary.jurisdictions.length !== 1 ? 's' : ''} and public sources.</>
              )}
            </span>
          </div>
          <div>We re-audit every broker on a rolling 90-day cycle for peace of mind.</div>
        </motion.div>

        {/* ── Risk warning ─────────────────────────────────────────── */}
        <section role="note" aria-label="Risk warning" className="rounded-2xl border border-atl-amber/35 bg-atl-amber/[0.06] px-4 py-3.5 text-[13px] leading-relaxed text-atl-steel md:px-5">
          <div className="mb-1 flex items-center gap-1.5 font-semibold text-atl-amber">
            <AlertTriangle className="h-4 w-4" aria-hidden />
            Risk warning
          </div>
          CFDs are complex instruments and come with a high risk of losing money rapidly due to leverage. You should consider
          whether you understand how CFDs work and whether you can afford to take the high risk of losing your money.
        </section>

      </div>
    </div>
  );
}

export default function BrokerReview({ summary, rich, extras }: { summary: Summary; rich: Rich | null; extras?: ReviewExtras }) {
  return (
    <AuthProvider>
      <BrokerReviewInner summary={summary} rich={rich} extras={extras} />
    </AuthProvider>
  );
}

/* ------------------------------------------------------------------ */
/*  Review-page building blocks                                         */
/* ------------------------------------------------------------------ */

/** Standard glass section with an anchor id, a sentence-case heading and an optional one-line subtitle. */
function Panel({ id, title, subtitle, children }: { id: string; title: string; subtitle?: string; children: ReactNode }) {
  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45, delay: 0.1 }}
      className="mb-6 overflow-hidden rounded-3xl ph-glass-strong p-5 md:p-6"
    >
      <h2 className="text-lg font-bold text-atl-ice md:text-xl">{title}</h2>
      {subtitle && <p className="mt-0.5 text-[13px] leading-relaxed text-atl-steel">{subtitle}</p>}
      <div className="mt-4">{children}</div>
    </motion.section>
  );
}

/** One cost figure with a small label and an optional note. */
function CostTile({ label, value, note, highlight = false }: { label: string; value: string; note?: string; highlight?: boolean }) {
  return (
    <div className={`rounded-2xl border px-4 py-3.5 ${highlight ? 'border-atl-arc/40 bg-atl-arc/10' : 'border-atl-line bg-white/[0.02]'}`}>
      <div className="text-[13px] text-atl-steel">{label}</div>
      <div className="ph-money mt-1 text-xl font-bold text-atl-ice">{value}</div>
      {note && <div className="mt-1 text-[13px] leading-snug text-atl-steel">{note}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Subcomponents                                                       */
/* ------------------------------------------------------------------ */

function MetricCard({ icon: Icon, label, value, color }: { icon: typeof DollarSign; label: string; value: string; color: string }) {
  return (
    <div className="relative overflow-hidden rounded-2xl ph-glass p-3.5 md:p-4">
      <div className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(ellipse 80% 60% at 0% 0%,${color}0D 0%,transparent 70%)` }} />
      <div className="relative">
        <div className="mb-1.5 flex items-center gap-1.5 text-[13px] uppercase tracking-[0.12em]" style={{ color: 'var(--ph-text-3)' }}>
          <Icon className="h-3.5 w-3.5" style={{ color }} />
          {label}
        </div>
        <div className="text-base font-bold md:text-lg" style={{ color: 'var(--ph-text-1)' }}>{value}</div>
      </div>
    </div>
  );
}

/** Compact inline metric for the single-row strip */
function InlineMetric({ icon: Icon, label, value, color }: { icon: typeof DollarSign; label: string; value: string; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="h-4 w-4 shrink-0" style={{ color }} />
      <span className="text-[13px] font-semibold uppercase tracking-[0.08em]" style={{ color: 'var(--ph-text-3)' }}>{label}</span>
      <span className="text-[14px] md:text-[15px] font-bold" style={{ color: 'var(--ph-text-1)' }}>{value}</span>
    </div>
  );
}
