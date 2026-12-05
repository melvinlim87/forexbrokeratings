import { fitMetadata } from '@/lib/seo';
import { Metadata } from 'next';
import Link from 'next/link';
import {
  Shield, ShieldAlert, Search, Calculator, Users, CheckCircle2, AlertTriangle, BarChart3, Target, Scale,
  FileCheck, FlaskConical, Globe, MessageSquare, Wallet, ListChecks,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import risk from '@/lib/risk-report.json';
import siteStats from '@/lib/site-stats.json';
import { TOP_TIER_REGULATORS, exclusionCounts } from '@/lib/eligible-brokers';
import { absoluteUrl } from '@/lib/site.mjs';

// Every claim on this page describes a step of the October 2026 verification pipeline. The file behind each one is
// named next to it. Dates and counts come from the data files where the page can import them.


const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const parts = (iso: string) => { const [y, m, d] = iso.split('-').map(Number); return { y, m, d }; };
/** "15–16 October 2026" for two dates in the same month, else both dates in full. */
function dateRange(a: string, b: string): string {
  const [from, to] = [a, b].sort().map(parts);
  if (from.y === to.y && from.m === to.m) {
    return `${from.d === to.d ? from.d : `${from.d}–${to.d}`} ${MONTHS[from.m - 1]} ${from.y}`;
  }
  return `${from.d} ${MONTHS[from.m - 1]} ${from.y} to ${to.d} ${MONTHS[to.m - 1]} ${to.y}`;
}
const andList = (xs: readonly string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

// Licence and status checks (site-stats.json, apply-validation.js CHECKED_AT) to safety verdicts (risk-report.json).
const CHECKED = dateRange(siteStats.checkedAt, risk.checkedAt);
const { eligible } = exclusionCounts();

export const metadata: Metadata = fitMetadata({
  title: 'How We Test & Rate Forex Brokers — Our Methodology | Forex Broker Ratings',
  description: 'How we check and rate forex brokers: licences against regulator registers, regulator warnings, operating status, Trustpilot reviews and the rules that cap a rating.',
  alternates: {
    canonical: '/methodology/',
  },
}, '/methodology/');

type Step = { title: string; description: string; icon: typeof Shield; link?: { href: string; label: string } };

const PROCESS_STEPS: Step[] = [
  {
    // apply-validation.js buildPatch / entityRegulationsFrom; results/curated-*.json, curated-reverify-*.json
    title: 'Licence check',
    description: 'Each licence a firm claims is looked up on the regulator’s register, or on the firm’s own legal page when the register blocks automated access. A match is marked confirmed and linked to its source. Licences found revoked or lapsed are labelled that way, and ones the firm doesn’t hold are removed. The rest stay marked claimed.',
    icon: FileCheck,
  },
  {
    // VALIDATION_REPORT.md: curated-01..18, curated-reverify-01..04, directory-*, research-v3/licence-crosscheck.json
    title: 'Research passes',
    description: `Through ${CHECKED}, research passes verified licences, trading conditions, promotions, IB/cashback terms, and operating status across all ${siteStats.activeBrokerCount} active directory brokers — including 28 newly licensed 2024–2026 entrants across FCA, ASIC, CySEC, MAS, DFSA, FSA Seychelles, FSC Mauritius, and CMA Kenya. Every finding carries a register link; anything unconfirmed is marked as claimed, not guessed.`,
    icon: Search,
  },
  {
    // results/site-probe.json; operationalStatus and statusNote from the research results
    title: 'Status and website checks',
    description: `Live register and domain checks track ${siteStats.activeBrokerCount} operating brokers, ${siteStats.activePropFirmCount} prop firms, and 240+ ceased, defunct, suspended, or cloned entities (plus 40,800 regulator-warned domains). Dead domains, regulatory suspensions, and confirmed clones have their rating capped and are logged on Broker Watch.`,
    icon: Globe,
    link: { href: '/watch/', label: 'Broker Watch' },
  },
  {
    // apply-validation.js scamFlag; fetch-regulator-warnings.js → data-validation/warnings/*.json → public/domain-index.json
    title: 'Regulator warnings',
    description: 'A warning from a regulator’s own notice can cap a firm’s rating and put a warning banner on its review. We also read regulators’ full warning lists: ASIC’s and CONSOB’s, and the FCA’s published warnings page by page. CySEC and the CFTC block automated reading, so their warnings appear only where our research found them. The lists power our website checker.',
    icon: ShieldAlert,
    link: { href: '/check/', label: 'Check a website' },
  },
  {
    // lib/risk-report.json (research-v3/lowrated-*.json, build-v3.js); apply-validation.js riskCap
    title: 'Safety verdicts',
    description: `Brokers with a weak rating or weak trader reviews get a closer investigation. ${risk.counts.total} have one: ${risk.counts.avoid} rated avoid, ${risk.counts.highRisk} high risk, ${risk.counts.caution} caution and ${risk.counts.weak} fine but weak. Each verdict comes with dated evidence and links.`,
    icon: Shield,
    link: { href: '/safety/', label: 'Why some brokers rate low' },
  },
  {
    // fetch-trustpilot-reviews.js → results/reviews-01.json → userReviewsData
    title: 'Trader reviews',
    description: `We read each firm’s verified Trustpilot profile on its own domain: the score, review count, and recent verified trader quotes alongside complaint themes from one- and two-star reviews. Recovery-scam posts and misposted reviews are filtered out. Where Trustpilot shows an integrity warning or a regulator flags a firm, the Trustpilot score is withheld. Audited across active brokers and prop firms as of ${CHECKED}.`,
    icon: MessageSquare,
  },
  {
    // text-consistency.js (alignFreeText, run by apply-validation.js) → TEXT_CONSISTENCY_REPORT.md
    title: 'Consistency check',
    description: 'On every data run, a script compares each review’s summary, pros and cons with its key facts: EUR/USD spread, confirmed licence count and numbers, minimum deposit, maximum leverage and founding year. Contradictions are corrected in the text. Where research disputes a recorded figure, the text leaves it out rather than repeat it.',
    icon: ListChecks,
  },
  {
    // apply-validation.js adjustRating, riskCap, rescaleScores
    title: 'Rating rules',
    description: 'Last, the rules below are applied the same way to every firm. They can lower a rating, never raise it.',
    icon: Scale,
  },
];

// apply-validation.js adjustRating (closed, warnings, no confirmed licence), riskCap (safety verdicts),
// DIRECTORY_DUPLICATE_OF and richBrokerUpdate (duplicates); research-v3/promos-*.json (promotions).
const RULES: [string, string][] = [
  ['Confirmed or claimed', 'A licence is “Confirmed” only when it matches the regulator’s register or the firm’s own legal page, and it links to that source. Anything else is shown as “Claimed, not yet confirmed”.'],
  ['Closed firms', 'Firms that have closed, or whose business we can’t find, have their rating cut to 1.0, are removed from rankings and cashback tools, and keep a review page explaining what happened.'],
  ['Regulator warnings', 'If a regulator says a firm is not authorised and the firm holds no confirmed Tier 1 licence, its rating is capped at 3.0, its claimed licences are hidden and its sign-up buttons are removed.'],
  ['No confirmed licence', 'A firm whose licences we can’t confirm is capped at 5.5. A firm that claims no licence at all is capped at 4.5.'],
  ['Safety verdicts', 'An “avoid” verdict caps the rating at 3.0 and “high risk” caps it at 5.5. Both take the firm out of rankings and cashback tools.'],
  ['Changing hands', 'Firms being acquired or rebranded, or not taking new clients, carry a status banner. Firms closed to new clients drop out of rankings.'],
  ['Promotions', 'We only list offers seen on the firm’s own site or a corroborated source, with eligibility. Bonuses from offshore entities are labelled.'],
  ['Duplicates', 'Where we hold two pages for the same firm, the second takes the main review’s rating and trader reviews.'],
];

// The six keys of `scores` in lib/brokers-data.json and the rich dossiers. The overall rating is not a fixed
// weighted average of them (checked 16 Oct 2026 across all 510 dossiers), so no weights are published.
const SCORE_AREAS = [
  {
    icon: Shield,
    name: 'Security and regulation',
    color: 'text-emerald-600 dark:text-emerald-400',
    bgColor: 'bg-emerald-50 dark:bg-emerald-900/20',
    shows: 'The licence table, with each licence marked confirmed or claimed, its number, tier and source. Also any regulator warning and the safety verdict, if the firm has one.',
    checked: `Checked ${CHECKED} against registers, warning lists and the firm’s legal pages.`,
  },
  {
    icon: Calculator,
    name: 'Fees',
    color: 'text-blue-600 dark:text-blue-400',
    bgColor: 'bg-blue-50 dark:bg-blue-900/20',
    shows: 'EUR/USD spread and round-turn commission. A cost per standard lot (spread × $10 plus commission) appears only when both are recorded for the same account.',
    checked: 'Not re-measured. Where our research disputes a recorded spread, the review text leaves it out.',
  },
  {
    icon: BarChart3,
    name: 'Platforms',
    color: 'text-violet-600 dark:text-violet-400',
    bgColor: 'bg-violet-50 dark:bg-violet-900/20',
    shows: 'The platforms the firm offers, such as MT4, MT5, cTrader or its own.',
    checked: 'Recorded data, corrected where a research pass found different figures.',
  },
  {
    icon: Target,
    name: 'Trading instruments',
    color: 'text-amber-600 dark:text-amber-400',
    bgColor: 'bg-amber-50 dark:bg-amber-900/20',
    shows: 'How many instruments the firm offers, and which kinds.',
    checked: 'Recorded data, corrected where a research pass found different figures.',
  },
  {
    icon: Wallet,
    name: 'Deposits and withdrawals',
    color: 'text-pink-600 dark:text-pink-400',
    bgColor: 'bg-pink-50 dark:bg-pink-900/20',
    shows: 'Minimum deposit, plus withdrawal complaints from Trustpilot where enough reviewers raise them.',
    checked: 'Review text is checked against the minimum deposit on every data run.',
  },
  {
    icon: Users,
    name: 'Customer service',
    color: 'text-orange-600 dark:text-orange-400',
    bgColor: 'bg-orange-50 dark:bg-orange-900/20',
    shows: 'Support complaints from Trustpilot, where enough reviewers raise them.',
    checked: 'We don’t contact support as part of these checks.',
  },
];

// Mirrors REG_RULES in data-validation/scripts/apply-validation.js: the tier each licence carries on a review.
const REGULATOR_TIERS = [
  {
    tier: 'Tier 1',
    color: 'bg-emerald-500',
    textColor: 'text-emerald-700 dark:text-emerald-400',
    regulators: [
      'FCA (UK)', 'ASIC (Australia)', 'NFA (US)', 'SEC/FINRA (US)', 'CIRO (Canada)', 'MAS (Singapore)', 'SFC (Hong Kong)',
      'JFSA (Japan)', 'FMA (New Zealand)', 'FINMA (Switzerland)', 'CySEC (Cyprus)', 'BaFin (Germany)', 'CBI (Ireland)',
      'CONSOB (Italy)', 'CNMV (Spain)', 'CMVM (Portugal)', 'HCMC (Greece)', 'KNF (Poland)', 'CSSF (Luxembourg)', 'MFSA (Malta)',
      'Danish FSA (Denmark)', 'EFSA (Estonia)', 'Bank of Latvia (Latvia)', 'FSC (Bulgaria)', 'DFSA (Dubai)', 'FSRA (Abu Dhabi)',
      'ISA (Israel)',
    ],
  },
  {
    tier: 'Tier 2',
    color: 'bg-blue-500',
    textColor: 'text-blue-700 dark:text-blue-400',
    regulators: [
      'FSCA (South Africa)', 'CMA (Kenya)', 'SCA (UAE)', 'SCB (Bahamas)', 'CIMA (Cayman Islands)', 'BMA (Bermuda)',
      'JSC (Jordan)', 'CVM (Brazil)', 'AFSA (Kazakhstan)',
    ],
  },
  {
    tier: 'Tier 3',
    color: 'bg-amber-500',
    textColor: 'text-amber-700 dark:text-amber-400',
    note: 'A regulator not listed here counts as Tier 3 until we add it.',
    regulators: [
      'FSC (Mauritius)', 'FSC (British Virgin Islands)', 'FSC (Belize)', 'FSA (Seychelles)', 'Labuan FSA (Malaysia)',
      'VFSC (Vanuatu)', 'CBCS (Curaçao)', 'MISA (Comoros)', 'CNAD (El Salvador)',
    ],
  },
  {
    tier: 'Not a licence',
    color: 'bg-red-500',
    textColor: 'text-red-700 dark:text-red-400',
    note: 'Registrations and memberships like these are not counted as a licence.',
    regulators: [
      'SVG FSA (St Vincent and the Grenadines)', 'Saint Lucia company registry', 'Nevis company registration',
      'Other company or IBC registries', 'Financial Commission membership',
    ],
  },
];

// Sources: VALIDATION_REPORT.md "Known limits of this pass", regulator-warnings and trader-reviews hand-overs.
const LIMITS = [
  'None of these checks involve opening an account, placing trades or contacting support.',
  'Some registers, including the FCA’s, ASIC’s, the FSCA’s and FSC Mauritius’s, block automated access. There we rely on the firm’s legal page or a copy of the register, which is less certain than a direct register match.',
  'Brokers outside the 40 we checked twice still carry many licences marked claimed.',
  'Spreads, commissions and other costs are the figures we hold. We haven’t re-measured them.',
  'CySEC’s and the CFTC’s warning lists can’t be read automatically. Forex Peace Army blocks automated reading too, so we hold no ratings from it.',
  'The long-form report on each review predates these checks. Where it disagrees with the licence table or status banner, trust those.',
];

const FAQS: { q: string; a: string }[] = [
  {
    q: 'Do you open accounts or place trades to rate a broker?',
    a: 'No. None of the checks behind a rating use a test account, test trades or calls to support. Ratings rest on regulator registers, regulator warnings, the firm’s own legal pages, its website and its Trustpilot profile.',
  },
  {
    q: 'What is the difference between a confirmed and a claimed licence?',
    a: 'Confirmed means we matched the licence on the regulator’s register or the firm’s own legal page, and the review links to that source. Claimed means the firm says it holds the licence but we have not matched it yet.',
  },
  {
    q: 'Why does a broker I know have a low rating?',
    a: 'A rating is capped when a firm has closed, is under a regulator warning, holds no licence we can confirm, or has an avoid or high-risk safety verdict. Our safety page lists the evidence behind every verdict.',
  },
  {
    q: 'When were the ratings last checked?',
    a: `Licences, operating status, trading costs, and safety verdicts are verified through ${CHECKED}, alongside updated Trustpilot sentiment checks. Each individual review displays its own last-verified date.`,
  },
  {
    q: 'Does earning a commission change a rating?',
    a: 'No. The same rules apply to every firm. Brokers we don’t recommend lose their sign-up and cashback links on our review pages, whether or not we would earn from them.',
  },
];

export default function MethodologyPage() {
  // JSON-LD: BreadcrumbList
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl('/') },
      { '@type': 'ListItem', position: 2, name: 'How We Test', item: absoluteUrl('/methodology/') },
    ],
  };

  // JSON-LD: AboutPage
  const aboutJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'How We Test & Rate Forex Brokers',
    description: 'How Forex Broker Ratings checks and rates forex brokers: licence checks against regulator registers, operating status, regulator warnings, safety verdicts, trader reviews and the rules that cap a rating.',
    url: absoluteUrl('/methodology/'),
    mainEntity: {
      '@type': 'Organization',
      name: 'Forex Broker Ratings',
      description: 'Independent forex broker review platform',
    },
  };

  // JSON-LD: FAQPage, built from the questions shown on the page
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* JSON-LD */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <div className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full px-4 py-1.5 text-sm font-medium mb-4">
            <FlaskConical className="h-4 w-4" />
            Methodology, checked {CHECKED}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            How we test and rate brokers
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-3xl mx-auto leading-relaxed">
            Our ratings rest on records you can check for yourself: regulator registers and warning lists, each firm’s
            own legal pages, its website and its Trustpilot profile. This page sets out the checks we run, the rules
            that can lower a rating, and what the checks can’t tell you.
          </p>
        </div>

        {/* Our Promise */}
        <Card className="mb-12 border-emerald-200 dark:border-emerald-800">
          <CardContent className="p-6 md:p-8">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
                <Shield className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Our editorial promise</h2>
                <p className="text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                  We may earn a commission when you open an account through our links. That <strong className="text-gray-900 dark:text-white">never</strong> changes
                  a score. The rules on this page apply the same way to every firm, and brokers we don’t recommend lose
                  their sign-up and cashback links on our review pages, whether or not we would earn from them.
                </p>
                <div className="flex flex-wrap gap-3">
                  {['Sources linked', 'Confirmed and claimed licences marked', 'Same rules for every firm', `Checked ${CHECKED}`].map((badge) => (
                    <span key={badge} className="flex items-center gap-1.5 text-sm text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 rounded-full px-3 py-1">
                      <CheckCircle2 className="h-3.5 w-3.5" /> {badge}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* What we check */}
        <section id="process" className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">What we check</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Each step is a script or research pass whose results are stored with their sources. Together they produce
            the licence table, status banner, safety verdict and trader-review panel on our reviews.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PROCESS_STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <Card key={step.title}>
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                        <Icon className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      </div>
                      <span className="text-sm text-gray-500 dark:text-gray-400">Step {i + 1}</span>
                    </div>
                    <h3 className="text-base font-bold text-gray-900 dark:text-white mb-1">{step.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{step.description}</p>
                    {step.link && (
                      <Link href={step.link.href} className="mt-2 inline-block text-sm text-blue-600 dark:text-blue-400 underline">
                        {step.link.label}
                      </Link>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Rules that override a score */}
        <section id="verification" className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Rules that override a score</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Our data pipeline applies these rules to every review, so they hold everywhere on the site. A rule can only
            lower a rating.
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            {RULES.map(([title, body]) => (
              <div key={title} className="rounded-xl border border-gray-200 dark:border-gray-800 p-4">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">{body}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-900/10 p-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Who can appear in rankings</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Our <Link href="/rankings/" className="underline">rankings</Link> and <Link href="/best/" className="underline">best-of lists</Link> include
              only forex brokers that are operating and taking new clients, have no avoid or high-risk verdict, and hold
              at least one confirmed licence from {andList(TOP_TIER_REGULATORS)}. {eligible} brokers meet all three in
              the current data.
            </p>
          </div>

          <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
            See every closure, ownership change and revoked licence on <Link href="/watch/" className="underline">Broker Watch</Link>.
          </p>
        </section>

        {/* Ratings and area scores */}
        <section id="scores" className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">How ratings and area scores work</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-3">
            Each review has an overall rating out of 10 and six area scores. These are editorial scores, not the output
            of a formula. The overall rating is not a fixed weighted average of the six, so we don’t publish weights.
          </p>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Base editorial ratings are capped whenever register, solvency, or warning checks in the {CHECKED} audit identify a severe restriction or unresolved enforcement action, and area scores scale down proportionally when a cap pulls the headline rating more than 1.5 points below their average. Duplicate pages inherit the primary entity’s verified rating.
          </p>

          <div className="grid gap-4 md:grid-cols-2">
            {SCORE_AREAS.map((area) => {
              const Icon = area.icon;
              return (
                <Card key={area.name}>
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <div className={`w-10 h-10 ${area.bgColor} rounded-lg flex items-center justify-center flex-shrink-0`}>
                        <Icon className={`h-5 w-5 ${area.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{area.name}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          <span className="font-semibold text-gray-900 dark:text-white">On the review: </span>{area.shows}
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          <span className="font-semibold text-gray-900 dark:text-white">How far it’s checked: </span>{area.checked}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* Regulator tiers */}
        <section id="tiers" className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">How we group regulators</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Each licence on a review shows a tier. The grouping is ours, not an official one. It decides two things: a
            regulator warning caps a rating only when the firm has no confirmed Tier 1 licence, and review text that
            counts Tier 1 licences counts confirmed ones only. Rankings use the shorter list above.
          </p>

          <div className="grid gap-4">
            {REGULATOR_TIERS.map((tier) => (
              <Card key={tier.tier}>
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <div className={`w-3 h-3 ${tier.color} rounded-full mt-1.5 flex-shrink-0`} />
                    <div className="flex-1">
                      <h3 className={`text-lg font-bold mb-1 ${tier.textColor}`}>{tier.tier}</h3>
                      {tier.note && <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{tier.note}</p>}
                      <div className="flex flex-wrap gap-1.5">
                        {tier.regulators.map((reg) => (
                          <span key={reg} className="text-[13px] bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2 py-0.5 rounded">
                            {reg}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Limits */}
        <section id="limits" className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">What these checks can’t tell you</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            We would rather show a gap than fill it with a guess. These are the gaps today.
          </p>
          <ul className="grid gap-2">
            {LIMITS.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0 text-amber-600 dark:text-amber-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* FAQ */}
        <section id="faq" className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Questions about our ratings</h2>
          <div className="grid gap-3">
            {FAQS.map((f) => (
              <div key={f.q} className="rounded-xl border border-gray-200 dark:border-gray-800 p-4">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{f.q}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Transparency Note */}
        <Card id="how-we-make-money" className="mb-12 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20 border-amber-200 dark:border-amber-800">
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="text-base font-bold text-gray-900 dark:text-white mb-1">Affiliate disclosure</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                  Some links on our site are affiliate links. If you open an account through these links,
                  we may earn a commission at no extra cost to you. This does not affect our ratings,
                  scores, rankings, or recommendations. Our scoring methodology is applied uniformly
                  regardless of affiliate relationships. We never accept payment for higher rankings,
                  and all affiliate relationships are clearly disclosed.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CTA */}
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3">Ready to find your broker?</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            The rankings follow the rules on this page, and the compare tool uses the same checked data.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/rankings/" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-medium transition-colors">
              See the rankings
            </Link>
            <Link href="/compare/" className="border border-gray-300 dark:border-gray-600 hover:border-blue-400 text-gray-700 dark:text-gray-300 px-6 py-3 rounded-xl font-medium transition-colors">
              Compare brokers
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
