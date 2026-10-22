// ECB euro foreign exchange reference rates (daily, around 14:15 CET, published on TARGET working days) and the
// "market context" statistics built on them. Historical description only: nothing here is a forecast or a signal.
//
// How a release day is measured. The ECB rate is one fixing per day, so the move is the change between the last fixing
// before the release and the first fixing after it:
//   slot 'before'  the release came out before that day's fixing (UK ONS data at 07:00 London time): move = previous
//                  fixing to the fixing on the release day.
//   slot 'after'   the release came out after that day's fixing (FOMC statement at 14:00 New York time): move = the
//                  fixing on the release day to the next fixing.
// Either way the window is about 24 hours and holds other news too, which is why every figure is shown next to the
// average for all days.
import { getText } from './http.mjs';

const BASE = 'https://data-api.ecb.europa.eu/service/data/EXR';

/** Daily reference rate [{date, rate}] oldest first: units of `ccy` per 1 euro. */
export async function ecbRates(ccy, from = '2019-01-01') {
  const csv = await getText(`${BASE}/D.${ccy}.EUR.SP00.A?format=csvdata&startPeriod=${from}`, { accept: 'text/csv', ttlMs: 12 * 3600e3 });
  const rows = csv.trim().split(/\r?\n/);
  const head = rows[0].split(',');
  const iT = head.indexOf('TIME_PERIOD'), iV = head.indexOf('OBS_VALUE');
  if (iT < 0 || iV < 0) throw new Error('ECB csv has no TIME_PERIOD/OBS_VALUE columns');
  return rows.slice(1).map((r) => r.split(',')).map((c) => ({ date: c[iT], rate: Number(c[iV]) })).filter((r) => Number.isFinite(r.rate)).sort((a, b) => a.date.localeCompare(b.date));
}

const pct = (a, b) => (b / a - 1) * 100;
const mean = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length;
const median = (xs) => { const s = xs.slice().sort((a, b) => a - b); const h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };

/**
 * events: [{ date: 'YYYY-MM-DD' }]; slot: 'before' | 'after'.
 * Returns { n, skipped, meanMove, meanAbs, medianAbs, min, max, baselineMeanAbs, baselineN, from, to, moves: [{date, move}] }.
 * `skipped` counts events with no fixing on that date (a non-TARGET day) or no neighbouring fixing.
 */
export function releaseDayStats(rates, events, slot) {
  const idx = new Map(rates.map((r, i) => [r.date, i]));
  const moves = [];
  let skipped = 0;
  for (const e of events) {
    const i = idx.get(e.date);
    const j = slot === 'before' ? i - 1 : i + 1;
    if (i === undefined || j < 0 || j >= rates.length) { skipped += 1; continue; }
    const move = slot === 'before' ? pct(rates[j].rate, rates[i].rate) : pct(rates[i].rate, rates[j].rate);
    moves.push({ date: e.date, move });
  }
  if (!moves.length) return null;
  const first = moves.map((m) => m.date).sort()[0], last = moves.map((m) => m.date).sort().at(-1);
  const daily = [];
  for (let k = 1; k < rates.length; k += 1) if (rates[k].date >= first && rates[k].date <= last) daily.push(Math.abs(pct(rates[k - 1].rate, rates[k].rate)));
  const abs = moves.map((m) => Math.abs(m.move)), mv = moves.map((m) => m.move);
  return {
    n: moves.length, skipped,
    meanMove: mean(mv), meanAbs: mean(abs), medianAbs: median(abs), min: Math.min(...mv), max: Math.max(...mv),
    baselineMeanAbs: daily.length ? mean(daily) : null, baselineN: daily.length, from: first, to: last, moves,
  };
}

export const sign = (v, dp = 2) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(dp)}%`;
