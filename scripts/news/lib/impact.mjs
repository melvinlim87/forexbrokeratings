// Rule-based impact and category. The rules are deliberately plain and public (shown on /news/), not a model's opinion.
//   high   central-bank rate decisions and policy statements; CPI, employment, GDP and retail-sales releases.
//   medium minutes, projections and policy reports from central banks.
//   low    everything else (speeches, operations, publications, administration).

const DECISION = /(fomc statement|monetary policy (decisions?|statement|summary|assessment|meeting)|statement by the monetary policy board|statement on monetary policy|(maintains?|holds?|keeps?|raises?|lowers?|cuts?|increases?|reduces?|hikes?|leaves?|changes?|unchanged).{0,40}(policy|interest|cash|bank) rate|(policy|official cash|bank) rate (decision|announcement|unchanged)|interest rate decision|monetary policy committee (decision|vote)|official cash rate)/i;
const NOT_A_DECISION = /(schedule|calendar|timetable|consultation|framework review|review of|survey|appoint|biograph|questionnaire|call for|has published|publishes|will publish|speech|lecture|interview)/i;
const MEDIUM = /(summary of economic projections|economic projections|monetary policy report|economic outlook|financial stability report|press conference|beige book|account of)/i;
const MINUTES = /^(summary of opinions|minutes)/i; // medium only when about monetary policy; other committees' minutes are routine
const POLICY_MINUTES = /(monetary policy|open market committee|policy board)/i;
const SPEECH = /\b(speech|remarks|testimony|lecture|interview|keynote|panel|opening statement|introductory statement|address by)\b/i;

export const CATEGORIES = {
  rates: 'Interest rates',
  inflation: 'Inflation',
  jobs: 'Jobs',
  growth: 'Growth',
  retail: 'Retail sales',
  speeches: 'Speeches',
  other: 'Other',
};

/** Classifies a central-bank item from its title (the decision rules above). */
export function classifyCentralBank(title) {
  if (MINUTES.test(title)) return POLICY_MINUTES.test(title) ? { category: 'rates', impact: 'medium' } : { category: 'other', impact: 'low' };
  if (DECISION.test(title) && !NOT_A_DECISION.test(title)) return { category: 'rates', impact: 'high' };
  if (MEDIUM.test(title)) return { category: 'rates', impact: 'medium' };
  if (SPEECH.test(title)) return { category: 'speeches', impact: 'low' };
  return { category: 'other', impact: 'low' };
}

/** Routine items that are not news (balance-sheet tables, staff pages). Dropped before the feed is written. */
const ROUTINE = /^(bank of japan accounts|japanese government bonds held|developments in real|statistical release|h\.4\.1|minutes of the board.s discount rate)/i;
export const isRoutine = (title) => ROUTINE.test(title);

/** Indicator kinds of the statistics sources. All four are high impact by rule. */
export const STAT_KINDS = {
  inflation: { category: 'inflation', impact: 'high' },
  jobs: { category: 'jobs', impact: 'high' },
  growth: { category: 'growth', impact: 'high' },
  retail: { category: 'retail', impact: 'high' },
};
