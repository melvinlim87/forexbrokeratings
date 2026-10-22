// Eurostat dissemination API (JSON-stat, no key). Euro-area headline indicators. Eurostat reports when each dataset was
// last updated, which is used as the publication time of the latest value. The old HICP dataset (prc_hicp_manr) stops at
// December 2025 because of the ECOICOP version 2 switch, so inflation comes from prc_hicp_minr.
import { getJson } from '../lib/http.mjs';
import { statItem } from '../lib/stat.mjs';

const API = 'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data';
const PAGE = 'https://ec.europa.eu/eurostat/databrowser/view';

const SERIES = [
  { code: 'prc_hicp_minr', q: 'geo=EA21&coicop18=TOTAL&unit=RCH_A', since: '2025-06', kind: 'inflation', name: 'Euro area HICP inflation', phrase: 'a year' },
  { code: 'une_rt_m', q: 'geo=EA21&s_adj=SA&age=TOTAL&unit=PC_ACT&sex=T', since: '2025-06', kind: 'jobs', name: 'Euro area unemployment rate (seasonally adjusted)' },
  { code: 'namq_10_gdp', q: 'geo=EA&s_adj=SCA&na_item=B1GQ&unit=CLV_PCH_PRE', since: '2025-Q1', kind: 'growth', name: 'Euro area GDP growth on the previous quarter' },
  { code: 'sts_trtu_m', q: 'geo=EA21&s_adj=SCA&nace_r2=G47&indic_bt=VOL_SLS&unit=PCH_PRE', since: '2025-06', kind: 'retail', name: 'Euro area retail trade volume, change on the previous month' },
];

/** Time-ordered [{period, value}] from a one-series JSON-stat response. */
export function series(json) {
  const idx = json.dimension.time.category.index;
  const byPos = Object.entries(idx).sort((a, b) => a[1] - b[1]).map(([k]) => k);
  return byPos.map((k, i) => ({ period: k, value: json.value[String(i)] })).filter((p) => Number.isFinite(p.value));
}

export const eurostatUrl = (s, since) => `${API}/${s.code}?format=JSON&lang=EN&${s.q}&sinceTimePeriod=${since || s.since}`;

export default {
  id: 'eurostat',
  name: 'Eurostat',
  async fetchItems(ctx) {
    const out = [];
    for (const s of SERIES) {
      try {
        const j = await getJson(eurostatUrl(s));
        const pts = series(j);
        const last = pts.at(-1), prev = pts.at(-2);
        if (!last) { ctx.note(`Eurostat ${s.code}: no values`); continue; }
        out.push(statItem({
          idPrefix: `eurostat-${s.code}`, source: 'Eurostat', sourceUrl: `${PAGE}/${s.code}/default/table`, region: 'Eurozone', currencies: ['EUR'],
          kind: s.kind, name: s.name, phrase: s.phrase, period: last.period, value: last.value,
          previous: prev ? { period: prev.period, value: prev.value } : undefined,
          publishedAt: new Date(j.updated).toISOString(), publishedAtKind: 'official',
        }));
        ctx.count(`eurostat-${s.code}`, 1);
      } catch (e) { ctx.note(`Eurostat ${s.code}: ${e.message}`); }
    }
    return out;
  },
};
