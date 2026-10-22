// Blog drafts for high-impact events, written from official data only. Run on demand from the project root:
//   node scripts/news/drafts.mjs
// Each draft goes to content/articles/<slug>.md with `draft: true` (not published until a person sets it to false),
// and its chart to public/news-charts/<slug>.svg. A draft whose `draft:` line was changed to false is never overwritten.
//
// Every number comes from a named official source; the market-context box is historical statistics from the ECB
// reference rates, labelled as such. No forecast, no buy or sell call, and the CFD risk warning is always included.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnv } from './lib/env.mjs';
import { getJson, getText } from './lib/http.mjs';
import { lineChart } from './lib/chart.mjs';
import { ecbRates, releaseDayStats, sign } from './lib/fx.mjs';
import { onsFetch, onsUrl, points, ONS_SERIES } from './sources/ons.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
loadEnv(ROOT);
const ARTICLES = path.join(ROOT, 'content', 'articles');
const CHARTS = path.join(ROOT, 'public', 'news-charts');
const TODAY = new Date().toISOString().slice(0, 10);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const SHORT = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

const longDate = (iso) => { const [y, m, d] = iso.slice(0, 10).split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
const londonDate = (instant) => new Date(instant).toLocaleDateString('en-CA', { timeZone: 'Europe/London' });
const ms = (iso) => Date.parse(`${iso.slice(0, 10)}T00:00:00Z`);

const RISK = 'CFDs are complex instruments and come with a high risk of losing money rapidly due to leverage. Between 70% and 85% of retail investor accounts lose money when trading CFDs. Consider whether you understand how CFDs work and whether you can afford to take the high risk of losing your money.';

// ---------- event dates ----------

/** Decision (second-day) dates of scheduled FOMC meetings from the Fed's own calendar page. */
async function fomcDecisionDates() {
  const html = await getText('https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm', { allowHtml: true, ttlMs: 6 * 3600e3 });
  const lines = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, '\n').replace(/&nbsp;/g, ' ')
    .split('\n').map((s) => s.trim()).filter(Boolean);
  const out = [];
  let year = null, monthEnd = null;
  for (const line of lines) {
    const y = line.match(/^(\d{4}) FOMC Meetings$/);
    if (y) { year = +y[1]; monthEnd = null; continue; }
    if (!year) continue;
    const mo = line.match(/^([A-Z][a-z]{2,8})(?:\/([A-Z][a-z]{2,8}))?$/);
    if (mo && SHORT.includes(mo[2] ? mo[2].slice(0, 3).toLowerCase() : mo[1].slice(0, 3).toLowerCase())) { monthEnd = SHORT.indexOf((mo[2] || mo[1]).slice(0, 3).toLowerCase()); continue; }
    const dr = line.match(/^(\d{1,2})-(\d{1,2})\*?$/);
    if (dr && monthEnd !== null) {
      out.push(`${year}-${String(monthEnd + 1).padStart(2, '0')}-${String(+dr[2]).padStart(2, '0')}`);
      monthEnd = null;
    }
  }
  return [...new Set(out)].filter((d) => d < TODAY && d >= '2021-01-01').sort();
}

/** Release dates of an ONS series, from the ONS's own per-value update date. Keeps only dates that fit the data's reference month. */
function onsReleaseDates(json, freq = 'months', maxLagDays = 120) {
  const out = [];
  let dropped = 0;
  for (const p of json[freq] || []) {
    if (!p.updateDate || !p.value) continue;
    const m = p.date.match(/^(\d{4}) ([A-Z]{3})$/);
    if (!m) continue;
    const monthEnd = Date.UTC(+m[1], SHORT.indexOf(m[2].toLowerCase()) + 1, 0);
    const lag = (Date.parse(p.updateDate) - monthEnd) / 864e5;
    if (m[1] < '2019' || lag < 5 || lag > maxLagDays) { if (m[1] >= '2019') dropped += 1; continue; }
    const date = londonDate(p.updateDate);
    if (date < TODAY) out.push({ date, ref: p.date });
  }
  const uniq = [...new Map(out.map((e) => [e.date, e])).values()].sort((a, b) => a.date.localeCompare(b.date));
  return { dates: uniq, dropped };
}

// ---------- market context ----------

function cross(a, b) { // a and b are EUR-based ECB series; returns a/b on shared dates, e.g. GBP/USD = USD per EUR / GBP per EUR
  const bm = new Map(b.map((r) => [r.date, r.rate]));
  return a.filter((r) => bm.has(r.date)).map((r) => ({ date: r.date, rate: r.rate / bm.get(r.date) }));
}

function contextBox({ indicator, pairs, slot, releaseDesc, windowDesc, extraNote }) {
  const rows = pairs.map(({ label, stats }) => {
    const s = stats;
    return `| ${label} | ${s.n} | ${s.meanAbs.toFixed(2)}% | ${s.baselineMeanAbs === null ? 'n/a' : `${s.baselineMeanAbs.toFixed(2)}%`} | ${sign(s.meanMove)} | ${sign(s.min)} to ${sign(s.max)} |`;
  }).join('\n');
  const first = pairs[0].stats;
  return [
    '> **Market context: historical statistics, not a forecast or a trade recommendation**',
    '>',
    `> The table shows how the exchange rate moved around ${indicator} releases in the past: the ${first.n} releases before this one, from ${longDate(first.from)} to ${longDate(first.to)}. ${releaseDesc} ${windowDesc}`,
    '>',
    '> | Pair | Releases | Average size of the move | Average size on all days | Average move, with direction | Range of moves |',
    '> | --- | --- | --- | --- | --- | --- |',
    ...rows.split('\n').map((r) => `> ${r}`),
    '>',
    `"Average size" ignores direction. "Average move, with direction" nets rises against falls, so a value near zero means no consistent direction in the sample, not that the rate stood still. ${extraNote || ''}`.trim().replace(/^/, '> '),
    '>',
    '> These figures describe what happened before. They do not say what will happen after this release, and a sample this size says little about any single day.',
    '',
    `**Risk warning.** ${RISK}`,
    '',
    '*This article is general information from public data. It is not investment advice, and it does not recommend buying or selling anything.*',
  ].join('\n');
}

// ---------- drafts ----------

function frontmatter(f) {
  return ['---', ...Object.entries(f).map(([k, v]) => `${k}: ${typeof v === 'string' || Array.isArray(v) ? JSON.stringify(v) : v}`), '---', ''].join('\n');
}

function write(slug, fm, body, svg) {
  const file = path.join(ARTICLES, `${slug}.md`);
  if (fs.existsSync(file) && !/^draft:\s*true\s*$/m.test(fs.readFileSync(file, 'utf8'))) {
    console.log(`  skipped ${slug}: the file exists and is no longer marked draft: true`);
    return;
  }
  fs.mkdirSync(CHARTS, { recursive: true });
  if (svg) fs.writeFileSync(path.join(CHARTS, `${slug}.svg`), svg);
  fs.writeFileSync(file, `${frontmatter(fm)}\n${body}\n`);
  console.log(`  wrote content/articles/${slug}.md${svg ? ` and public/news-charts/${slug}.svg` : ''}`);
}

const change = (a, b) => (b > a ? 'rose' : b < a ? 'fell' : 'was unchanged');

async function ukDraft({ series, slug, headline, summary, pairsSpec, topic, indicatorName, chartTitle, valueLabel, feedFilter, cbSentence }) {
  const j = await onsFetch(series);
  const pts = points(j, series.freq).filter((p) => p.date >= '2019');
  const last = pts.at(-1), prev = pts.at(-2);
  const releaseDate = londonDate(j.description.releaseDate);
  const { dates: allDates, dropped } = onsReleaseDates(j, series.freq, 60);
  const dates = allDates.filter((d) => d.date < releaseDate);
  const [usd, gbp] = await Promise.all([ecbRates('USD'), ecbRates('GBP')]);
  const pairs = pairsSpec.map(({ label, rates }) => ({ label, stats: releaseDayStats(rates({ usd, gbp }), dates, 'before') }));
  const periodWord = (p) => { const m = p.match(/^(\d{4}) ([A-Z]{3})$/); return `${MONTHS[SHORT.indexOf(m[2].toLowerCase())]} ${m[1]}`; };

  const recent = pts.slice(-6).reverse();
  const releaseOf = new Map((onsReleaseDates(j, series.freq, 150).dates).map((d) => [d.ref, d.date]));
  const table = ['| Period | ' + valueLabel + ' | Published |', '| --- | --- | --- |',
    ...recent.map((p) => `| ${periodWord(p.date)} | ${p.value.toFixed(1)}% | ${p.date === last.date ? longDate(releaseDate) : releaseOf.has(p.date) ? longDate(releaseOf.get(p.date)) : 'date not in the ONS data'} |`)].join('\n');

  const last24 = pts.slice(-24).map((p) => ({ t: Date.UTC(+p.date.slice(0, 4), SHORT.indexOf(p.date.slice(5).toLowerCase()), 15), y: p.value }));
  const svg = lineChart({
    title: chartTitle, desc: `Line chart of the ${valueLabel} over the last 24 months, from ${periodWord(pts.at(-24).date)} to ${periodWord(last.date)}. The latest value is ${last.value.toFixed(1)}%.`,
    series: [{ name: valueLabel, points: last24 }], yUnit: '%', yDecimals: 1,
    source: `Source: Office for National Statistics, series ${series.id.toUpperCase()}. Retrieved ${longDate(TODAY)}.`,
  });

  const feed = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'news-feed.json'), 'utf8'));
  const cb = feedFilter ? feed.items.find(feedFilter) : null;
  const nextRelease = j.description.nextRelease;
  const bulletin = `https://www.ons.gov.uk${j.relatedDocuments?.[0]?.uri || ''}`;

  const body = [
    `## What happened`,
    '',
    summary({ last, prev, releaseDate, periodWord, change }),
    '',
    `Source: [Office for National Statistics, series ${series.id.toUpperCase()}](${onsUrl(series)}), published ${longDate(releaseDate)}. Read the ONS's own [bulletin](${bulletin}) for the full release.${nextRelease ? ` The next release is due on ${nextRelease}.` : ''}`,
    '',
    table,
    '',
    `## The last 24 months`,
    '',
    `![${chartTitle}](/news-charts/${slug}.svg)`,
    '',
    `*Chart: the ONS figures as published, with the latest value highlighted. Retrieved ${longDate(TODAY)}.*`,
    '',
    ...(cb && cbSentence ? [`## Central bank context`, '', cbSentence(cb, longDate), ''] : []),
    `## Market context`,
    '',
    contextBox({
      indicator: indicatorName, pairs, slot: 'before',
      releaseDesc: `The ONS publishes at 07:00 UK time, before the ECB fixes its daily reference rates at about 14:15 Central European Time, so each move is from the previous day's reference rate to the reference rate on the release day.`,
      windowDesc: `That window is about 24 hours and holds other news as well. ${dropped ? `${dropped} release ${dropped === 1 ? 'date' : 'dates'} in the ONS data did not fit ${dropped === 1 ? 'its' : 'their'} reference month and ${dropped === 1 ? 'was' : 'were'} left out. ` : ''}${Math.max(...pairs.map((p) => p.stats.skipped)) ? `Releases that fell on a day without an ECB rate were skipped. ` : ''}`.trim(),
      extraNote: 'Rates are from the ECB euro foreign exchange reference rates; GBP/USD is the US dollar rate divided by the sterling rate.',
    }),
  ].join('\n');

  const fm = {
    title: headline({ last, prev, periodWord, change }), description: `${headline({ last, prev, periodWord, change })}. Official ONS figures, a 24-month chart and historical EUR/GBP and GBP/USD moves on past release days. Draft.`,
    slug, date: releaseDate, author: 'Forex Broker Ratings Research Team', category: 'Market news', tags: ['news', 'GBP', topic], draft: true,
  };
  write(slug, fm, body, svg);
  return { slug, pairs };
}

async function fomcDraft() {
  const dates = await fomcDecisionDates();
  const effr = await getJson(`https://markets.newyorkfed.org/api/rates/unsecured/effr/search.json?startDate=${new Date(Date.now() - 740 * 864e5).toISOString().slice(0, 10)}&endDate=${TODAY}`, { ttlMs: 6 * 3600e3 });
  const rows = effr.refRates.filter((r) => r.type === 'EFFR').sort((a, b) => a.effectiveDate.localeCompare(b.effectiveDate));
  const feed = JSON.parse(fs.readFileSync(path.join(ROOT, 'public', 'news-feed.json'), 'utf8'));
  const stmt = feed.items.filter((i) => i.source === 'Federal Reserve' && /issues FOMC statement/i.test(i.title)).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))[0];
  if (!stmt) throw new Error('no FOMC statement in the news feed; run node scripts/news/run.mjs first');
  const stmtDate = londonDate(stmt.publishedAt);
  const page = await getText(stmt.sourceUrl, { allowHtml: true, ttlMs: 24 * 3600e3 });
  const text = page.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, '\n').replace(/&nbsp;|&#160;/g, ' ').replace(/\s+/g, ' ');
  const vote = (text.match(/for release by a (\d+ [–-] \d+) vote:/) || [])[1]?.replace(/\s*[–-]\s*/, '–');
  const decision = (text.match(/(The Committee decided[^.]*\.)/) || [])[1];
  if (!decision) throw new Error('could not find the decision sentence in the FOMC statement');
  const range = (r) => `${r.targetRateFrom.toFixed(2)}%–${r.targetRateTo.toFixed(2)}%`;
  const before = rows.filter((r) => r.effectiveDate < stmtDate).at(-1), after = rows.find((r) => r.effectiveDate > stmtDate);
  const dir = before && after ? (after.targetRateTo > before.targetRateTo ? 'raised' : after.targetRateTo < before.targetRateTo ? 'cut' : 'held') : null;
  const latest = rows.at(-1);

  const [usd, jpy] = await Promise.all([ecbRates('USD'), ecbRates('JPY')]);
  const ev = dates.filter((d) => d < stmtDate).map((date) => ({ date }));
  const pairs = [
    { label: 'EUR/USD', stats: releaseDayStats(usd, ev, 'after') },
    { label: 'USD/JPY', stats: releaseDayStats(cross(jpy, usd), ev, 'after') },
  ];

  const t = (iso) => Date.parse(`${iso}T12:00:00Z`);
  const svg = lineChart({
    title: 'Federal funds: effective rate and target range', desc: `Line chart of the effective federal funds rate and the upper and lower limits of the Fed's target range from ${longDate(rows[0].effectiveDate)} to ${longDate(latest.effectiveDate)}. The latest effective rate is ${latest.percentRate.toFixed(2)}%.`,
    series: [
      { name: 'Effective federal funds rate', points: rows.map((r) => ({ t: t(r.effectiveDate), y: r.percentRate })) },
      { name: 'Target range, upper limit', color: '#43D9A3', step: true, points: rows.map((r) => ({ t: t(r.effectiveDate), y: r.targetRateTo })) },
      { name: 'Target range, lower limit', color: '#8EA4FF', step: true, points: rows.map((r) => ({ t: t(r.effectiveDate), y: r.targetRateFrom })) },
    ],
    markers: dates.filter((d) => d >= rows[0].effectiveDate).map((d) => ({ t: t(d) })), markerLabel: 'FOMC decision days',
    yUnit: '%', yDecimals: 2,
    source: `Source: Federal Reserve Bank of New York, effective federal funds rate (EFFR). Retrieved ${longDate(TODAY)}.`,
  });

  const slug = 'fomc-statement-september-2026';
  const when = `${MONTHS[+stmtDate.slice(5, 7) - 1]} ${stmtDate.slice(0, 4)}`;
  const title = dir === 'held' ? `Fed held its target range at ${range(after)} in ${when}` : dir ? `Fed ${dir} its target range to ${range(after)} in ${when}` : `FOMC statement, ${longDate(stmtDate)}`;
  const body = [
    `## What happened`,
    '',
    `The Federal Open Market Committee (FOMC) released its policy statement on ${longDate(stmtDate)}${vote ? `, approved by a ${vote} vote` : ''}. The decision paragraph reads: "${decision}"`,
    '',
    before && after ? `The New York Fed's published target range moved from ${range(before)} to ${range(after)}, and the effective federal funds rate was ${latest.percentRate.toFixed(2)}% on ${longDate(latest.effectiveDate)}.` : '',
    '',
    `Source: [Federal Reserve statement](${stmt.sourceUrl}), ${longDate(stmtDate)}; [New York Fed reference rates](https://www.newyorkfed.org/markets/reference-rates/effr). The Committee's [meeting calendar](https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm) lists the next meeting.`,
    '',
    `## The last 24 months`,
    '',
    `![Federal funds: effective rate and target range](/news-charts/${slug}.svg)`,
    '',
    `*Chart: official daily rates as published, with FOMC decision days dashed. Retrieved ${longDate(TODAY)}.*`,
    '',
    `## Market context`,
    '',
    contextBox({
      indicator: 'FOMC statement', pairs, slot: 'after',
      releaseDesc: 'The statement comes out at 2:00 p.m. New York time, after the ECB fixes its daily reference rates (about 14:15 Central European Time), so each move is from the reference rate on the decision day to the reference rate on the next working day.',
      windowDesc: 'That window is about 24 hours and holds other news as well. Scheduled meetings only; the date is the second day of each meeting.',
      extraNote: 'Rates are from the ECB euro foreign exchange reference rates; USD/JPY is the yen rate divided by the US dollar rate.',
    }),
  ].filter((l, i, a) => !(l === '' && a[i - 1] === '')).join('\n');

  write(slug, {
    title, description: `${title}. The Fed's own statement, a 24-month chart of the federal funds rate and historical EUR/USD and USD/JPY moves on past FOMC decision days. Draft.`,
    slug, date: stmtDate, author: 'Forex Broker Ratings Research Team', category: 'Market news', tags: ['news', 'USD', 'central banks'], draft: true,
  }, body, svg);
  return { slug, pairs };
}

console.log('drafts:');
fs.mkdirSync(ARTICLES, { recursive: true });
const report = [];
const cpiSeries = ONS_SERIES.find((s) => s.id === 'd7g7');
const gbpPairs = [
  { label: 'GBP/USD', rates: ({ usd, gbp }) => cross(usd, gbp) },
  { label: 'EUR/GBP', rates: ({ gbp }) => gbp },
];
const run = async (fn) => { try { report.push(await fn()); } catch (e) { console.log(`  failed: ${e.message}`); } };

await run(() => ukDraft({
  series: cpiSeries, slug: 'uk-cpi-inflation-september-2026', topic: 'inflation', pairsSpec: gbpPairs, indicatorName: 'UK CPI', valueLabel: 'CPI annual rate',
  chartTitle: 'UK CPI inflation, annual rate, last 24 months',
  headline: ({ last, prev, periodWord, change }) => `UK inflation ${change(prev.value, last.value)} to ${last.value.toFixed(1)}% in ${periodWord(last.date)}`,
  summary: ({ last, prev, releaseDate, periodWord }) => `The Office for National Statistics reported on ${longDate(releaseDate)} that the UK consumer prices index (CPI) was ${last.value.toFixed(1)}% higher in the 12 months to ${periodWord(last.date)}, compared with ${prev.value.toFixed(1)}% in the 12 months to ${periodWord(prev.date)}.`,
  feedFilter: (i) => i.source === 'Bank of England' && /bank rate/i.test(i.title) && i.impact === 'high',
  cbSentence: (i, ld) => `On ${ld(i.publishedAt)} the Bank of England published its latest rate decision: "${i.title}". Source: [Bank of England](${i.sourceUrl}).`,
}));
await run(fomcDraft);

for (const r of report) for (const p of r.pairs) console.log(`  ${r.slug} ${p.label}: n=${p.stats.n} mean abs ${p.stats.meanAbs.toFixed(3)}% vs all days ${p.stats.baselineMeanAbs?.toFixed(3)}%`);
