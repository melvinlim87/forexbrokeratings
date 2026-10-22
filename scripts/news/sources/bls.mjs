// US Bureau of Labor Statistics public API v1 (no key, 25 queries a day). OFF BY DEFAULT: api.bls.gov serves a
// robots.txt that disallows everything, and the ingest honours robots.txt. The BLS also publishes this API for
// programmatic use under its own terms (https://www.bls.gov/developers/), so this source can be switched on with
// BLS_API_OPT_IN=1 once the owner has decided that reading is acceptable. Not exercised by the default run.
import { getText } from '../lib/http.mjs';
import { statItem } from '../lib/stat.mjs';

const ENDPOINT = 'https://api.bls.gov/publicAPI/v1/timeseries/data/';
const MONTH = { M01: '01', M02: '02', M03: '03', M04: '04', M05: '05', M06: '06', M07: '07', M08: '08', M09: '09', M10: '10', M11: '11', M12: '12' };

export default {
  id: 'bls',
  name: 'US Bureau of Labor Statistics',
  enabled: (env) => (env.BLS_API_OPT_IN === '1' ? true : 'off: api.bls.gov robots.txt disallows automated access (set BLS_API_OPT_IN=1 to override)'),
  async fetchItems(ctx) {
    const year = new Date().getUTCFullYear();
    const body = JSON.stringify({ seriesid: ['CUUR0000SA0', 'CES0000000001', 'LNS14000000'], startyear: String(year - 2), endyear: String(year) });
    const j = JSON.parse(await getText(ENDPOINT, { method: 'POST', body, headers: { 'content-type': 'application/json' }, accept: 'application/json', ignoreRobots: true, ttlMs: 6 * 3600e3 }));
    if (j.status !== 'REQUEST_SUCCEEDED') { ctx.note(`BLS: ${j.status} ${(j.message || []).join(' ')}`); return []; }
    const rows = (id) => (j.Results.series.find((s) => s.seriesID === id)?.data || [])
      .filter((d) => MONTH[d.period]).map((d) => ({ period: `${d.year}-${MONTH[d.period]}`, value: Number(d.value) })).sort((a, b) => a.period.localeCompare(b.period));
    const out = [];
    const base = { source: 'US Bureau of Labor Statistics', region: 'US', currencies: ['USD'], publishedAt: new Date().toISOString(), publishedAtKind: 'observed' };

    const cpi = rows('CUUR0000SA0');
    const yoy = cpi.map((p, i) => { const prior = cpi.find((q) => q.period === `${+p.period.slice(0, 4) - 1}${p.period.slice(4)}`); return prior ? { period: p.period, value: (p.value / prior.value - 1) * 100 } : null; }).filter(Boolean);
    if (yoy.length) out.push(statItem({ ...base, idPrefix: 'bls-cpi', sourceUrl: 'https://www.bls.gov/cpi/', kind: 'inflation', name: 'US CPI-U inflation, not seasonally adjusted (computed from the BLS index)', phrase: 'a year', period: yoy.at(-1).period, value: yoy.at(-1).value, previous: yoy.length > 1 ? yoy.at(-2) : undefined }));

    const u = rows('LNS14000000');
    if (u.length) out.push(statItem({ ...base, idPrefix: 'bls-unemployment', sourceUrl: 'https://www.bls.gov/cps/', kind: 'jobs', name: 'US unemployment rate', period: u.at(-1).period, value: u.at(-1).value, previous: u.length > 1 ? u.at(-2) : undefined }));

    const nfp = rows('CES0000000001');
    if (nfp.length > 1) {
      const change = nfp.at(-1).value - nfp.at(-2).value;
      out.push(statItem({ ...base, idPrefix: 'bls-payrolls', sourceUrl: 'https://www.bls.gov/ces/', kind: 'jobs', name: 'US nonfarm payrolls monthly change in thousands (computed from the BLS level)', unit: 'k', period: nfp.at(-1).period, value: change }));
    }
    ctx.count('bls', out.length);
    return out;
  },
};
