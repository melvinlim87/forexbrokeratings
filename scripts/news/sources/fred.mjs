// FRED (St. Louis Fed) API: only runs when FRED_API_KEY is set in .env.local. Latest US CPI, unemployment and
// payrolls. FRED states no publication time per value, so items are dated when first seen ('observed'). The key is
// sent only to api.stlouisfed.org and is never printed, logged or cached.
import { getJson } from '../lib/http.mjs';
import { statItem } from '../lib/stat.mjs';

const SERIES = [
  { id: 'CPIAUCSL', units: 'pc1', kind: 'inflation', name: 'US CPI inflation (FRED CPIAUCSL)', phrase: 'a year' },
  { id: 'UNRATE', units: 'lin', kind: 'jobs', name: 'US unemployment rate (FRED UNRATE)' },
  { id: 'PAYEMS', units: 'chg', kind: 'jobs', name: 'US nonfarm payrolls monthly change in thousands (FRED PAYEMS)', unit: 'k' },
  { id: 'GDPC1', units: 'pch', kind: 'growth', name: 'US real GDP growth on the previous quarter, not annualised (FRED GDPC1)' },
];

export default {
  id: 'fred',
  name: 'FRED',
  enabled: (env) => (env.FRED_API_KEY ? true : 'off: no FRED_API_KEY in .env.local'),
  async fetchItems(ctx) {
    const out = [];
    for (const s of SERIES) {
      try {
        const url = `https://api.stlouisfed.org/fred/series/observations?series_id=${s.id}&units=${s.units}&sort_order=desc&limit=3&file_type=json&api_key=${encodeURIComponent(ctx.env.FRED_API_KEY)}`;
        const j = await getJson(url, { ttlMs: 6 * 3600e3 });
        const periodOf = (d) => (s.id === 'GDPC1' ? `${d.slice(0, 4)}-Q${Math.floor((+d.slice(5, 7) - 1) / 3) + 1}` : d.slice(0, 7));
        const pts = (j.observations || []).filter((o) => o.value !== '.').map((o) => ({ period: periodOf(o.date), value: Number(o.value) }));
        if (!pts.length) continue;
        out.push(statItem({
          idPrefix: `fred-${s.id.toLowerCase()}`, source: 'FRED, Federal Reserve Bank of St. Louis', sourceUrl: `https://fred.stlouisfed.org/series/${s.id}`,
          region: 'US', currencies: ['USD'], kind: s.kind, name: s.name, phrase: s.phrase, unit: s.unit,
          period: pts[0].period, value: pts[0].value, previous: pts[1],
          publishedAt: new Date().toISOString(), publishedAtKind: 'observed',
        }));
        ctx.count(`fred-${s.id}`, 1);
      } catch (e) { ctx.note(`FRED ${s.id}: ${e.message}`); }
    }
    return out;
  },
};
