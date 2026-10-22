// UK Office for National Statistics: time-series JSON from ons.gov.uk (Open Government Licence v3.0, no key).
// The ONS gives the release date of the latest value (description.releaseDate) and, per month, the date each value was
// published (updateDate), which is what the market-context statistics use.
import { getJson } from '../lib/http.mjs';
import { statItem } from '../lib/stat.mjs';

const BASE = 'https://www.ons.gov.uk';
export const ONS_SERIES = [
  { id: 'd7g7', dataset: 'mm23', topic: 'economy/inflationandpriceindices', kind: 'inflation', name: 'UK CPI inflation', phrase: 'a year', freq: 'months' },
  { id: 'mgsx', dataset: 'lms', topic: 'employmentandlabourmarket/peoplenotinwork/unemployment', kind: 'jobs', name: 'UK unemployment rate (aged 16 and over)', freq: 'months', extra: 'The ONS rate covers the three months to the month shown.' },
  { id: 'ihyq', dataset: 'qna', topic: 'economy/grossdomesticproductgdp', kind: 'growth', name: 'UK GDP growth on the previous quarter', freq: 'quarters' },
  { id: 'j5ek', dataset: 'drsi', topic: 'businessindustryandtrade/retailindustry', kind: 'retail', name: 'UK retail sales volume, change on the previous month', freq: 'months', derive: 'mom', extra: 'Computed from the ONS retail sales volume index (series J5EK).' },
];

export const onsUrl = (s, suffix = '') => `${BASE}/${s.topic}/timeseries/${s.id}/${s.dataset}${suffix}`;
export const onsFetch = (s, ttlMs) => getJson(onsUrl(s, '/data'), { ttlMs });

export function points(json, freq) {
  return (json[freq] || []).map((p) => ({ date: p.date, value: Number(p.value), updated: p.updateDate })).filter((p) => Number.isFinite(p.value));
}

export default {
  id: 'ons',
  name: 'UK Office for National Statistics',
  async fetchItems(ctx) {
    const out = [];
    for (const s of ONS_SERIES) {
      try {
        const j = await onsFetch(s);
        let pts = points(j, s.freq);
        if (s.derive === 'mom') pts = pts.map((p, i) => (i ? { ...p, value: ((p.value / pts[i - 1].value) - 1) * 100 } : null)).filter(Boolean);
        const last = pts.at(-1), prev = pts.at(-2);
        if (!last) { ctx.note(`ONS ${s.id}: no data points`); continue; }
        const released = j.description?.releaseDate;
        out.push(statItem({
          idPrefix: `ons-${s.id}`, source: 'Office for National Statistics', sourceUrl: onsUrl(s), region: 'UK', currencies: ['GBP'],
          kind: s.kind, name: s.name, phrase: s.phrase, period: last.date, value: last.value,
          previous: prev ? { period: prev.date, value: prev.value } : undefined,
          publishedAt: new Date(released || last.updated).toISOString(), publishedAtKind: 'official',
          extra: [s.extra, j.description?.nextRelease ? `Next release: ${j.description.nextRelease}.` : ''].filter(Boolean).join(' '),
        }));
        ctx.count(`ons-${s.id}`, 1);
      } catch (e) { ctx.note(`ONS ${s.id}: ${e.message}`); }
    }
    return out;
  },
};
