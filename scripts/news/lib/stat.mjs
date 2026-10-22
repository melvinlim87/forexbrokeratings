// Helpers for the statistics sources: one feed item per latest release of an indicator.
import { STAT_KINDS } from './impact.mjs';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const SHORT = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

/** "2026 SEP", "2026-09", "2026 Q2", "2026-Q2" to "September 2026" / "Q2 2026". */
export function periodLabel(p) {
  let m = String(p).match(/^(\d{4})[ -]?Q([1-4])$/i);
  if (m) return `Q${m[2]} ${m[1]}`;
  m = String(p).match(/^(\d{4})[ -](\d{2})$/);
  if (m) return `${MONTHS[+m[2] - 1]} ${m[1]}`;
  m = String(p).match(/^(\d{4}) ([A-Z]{3})$/i);
  if (m) return `${MONTHS[SHORT.indexOf(m[2].toUpperCase())]} ${m[1]}`;
  return String(p);
}

export const fmt = (v, dp = 1) => (Number.isFinite(v) ? v.toFixed(dp) : String(v));

/**
 * Builds the feed item for the latest value of an indicator.
 * spec: { idPrefix, source, sourceUrl, region, currencies, kind, name, unit ('%'), period, value, previous?: {period, value},
 *         phrase (how the figure reads, e.g. 'a year'), publishedAt, publishedAtKind, extra? (sentence appended) }
 */
export function statItem(spec) {
  const { value, previous } = spec;
  const label = periodLabel(spec.period);
  const dir = previous && Number.isFinite(previous.value)
    ? (value > previous.value ? `up from ${fmt(previous.value)}% in ${periodLabel(previous.period)}` : value < previous.value ? `down from ${fmt(previous.value)}% in ${periodLabel(previous.period)}` : `unchanged from ${periodLabel(previous.period)}`)
    : '';
  const unit = spec.unit ?? '%';
  const figure = `${fmt(value)}${unit}${spec.phrase ? ` ${spec.phrase}` : ''}`;
  return {
    id: `${spec.idPrefix}-${String(spec.period).replace(/\s+/g, '-').toLowerCase()}`,
    source: spec.source,
    sourceUrl: spec.sourceUrl,
    title: `${spec.name}: ${figure} in ${label}`,
    summary: [`${spec.name} was ${figure} in ${label}${dir ? `, ${dir}` : ''}.`, spec.extra].filter(Boolean).join(' '),
    publishedAt: spec.publishedAt,
    publishedAtKind: spec.publishedAtKind,
    region: spec.region,
    currencies: spec.currencies,
    ...STAT_KINDS[spec.kind],
    language: 'en',
    data: { period: spec.period, value, unit, previous: previous ?? null },
  };
}
