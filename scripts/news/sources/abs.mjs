// Australian Bureau of Statistics Data API (SDMX-JSON, no key). Monthly CPI, annual change, all groups, Australia.
// The API returns no release timestamp, so the item is dated when we first saw the value (publishedAtKind 'observed').
import { getJson } from '../lib/http.mjs';
import { statItem } from '../lib/stat.mjs';

const URL = 'https://data.api.abs.gov.au/rest/data/ABS,CPI,2.0.0/3.10001.10.50.M?format=jsondata';

export default {
  id: 'abs',
  name: 'Australian Bureau of Statistics',
  async fetchItems(ctx) {
    try {
      const since = new Date(Date.now() - 400 * 864e5).toISOString().slice(0, 7);
      const j = await getJson(`${URL}&startPeriod=${since}`);
      const periods = j.data.structures[0].dimensions.observation[0].values.map((v) => v.id);
      const obs = Object.values(j.data.dataSets[0].series)[0].observations;
      const pts = Object.entries(obs).map(([i, v]) => ({ period: periods[+i], value: v[0] })).filter((p) => Number.isFinite(p.value)).sort((a, b) => a.period.localeCompare(b.period));
      const last = pts.at(-1), prev = pts.at(-2);
      if (!last) { ctx.note('ABS CPI: no values'); return []; }
      ctx.count('abs-cpi', 1);
      return [statItem({
        idPrefix: 'abs-cpi-monthly', source: 'Australian Bureau of Statistics', sourceUrl: 'https://www.abs.gov.au/statistics/economy/price-indexes-and-inflation/monthly-consumer-price-index-indicator/latest-release',
        region: 'Australia', currencies: ['AUD'], kind: 'inflation', name: 'Australia monthly CPI inflation', phrase: 'a year',
        period: last.period, value: last.value, previous: prev ? { period: prev.period, value: prev.value } : undefined,
        publishedAt: new Date().toISOString(), publishedAtKind: 'observed',
      })];
    } catch (e) { ctx.note(`ABS CPI: ${e.message}`); return []; }
  },
};
