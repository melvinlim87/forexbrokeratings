'use client';

/**
 * Region, category and impact filters for the news page. The items are server-rendered; filtering is a generated
 * stylesheet over their data attributes, so the page never ships the feed twice.
 */

import { useMemo, useState } from 'react';

type Row = [region: string, category: string, impact: string];
type Impact = 'hm' | 'high' | 'all';

const IMPACTS: [Impact, string][] = [['hm', 'High and medium'], ['high', 'High only'], ['all', 'All']];

function Chips({ label, value, options, onPick }: { label: string; value: string; options: [string, string, number][]; onPick: (v: string) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={label}>
      <span className="w-full text-[13px] text-atl-steel sm:w-24">{label}</span>
      {options.map(([key, text, n]) => (
        <button key={key || 'all'} type="button" aria-pressed={value === key} onClick={() => onPick(key)} className={`atl-chip ${value === key ? 'atl-chip-on' : ''}`}>
          {text} <span className="tnum ml-1.5 text-atl-steel">{n}</span>
        </button>
      ))}
    </div>
  );
}

export default function NewsFilters({ rows, regions, categories }: { rows: Row[]; regions: string[]; categories: [string, string][] }) {
  const [region, setRegion] = useState('');
  const [category, setCategory] = useState('');
  const [impact, setImpact] = useState<Impact>('hm');

  const impactOk = (i: string) => impact === 'all' || i === 'high' || (impact === 'hm' && i === 'medium');
  const shown = useMemo(
    () => rows.filter(([r, c, i]) => (!region || r === region) && (!category || c === category) && impactOk(i)).length,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rows, region, category, impact],
  );
  // Counts beside each chip answer "how many would I see if I picked this", given the other two filters.
  const count = (f: (r: Row) => boolean) => rows.filter((r) => f(r) && impactOk(r[2])).length;

  // The values come from the feed's fixed region and category names; anything else is stripped before it reaches the selector.
  const safe = (v: string) => v.replace(/[^\w -]/g, '');
  const css = [
    region && `[data-news-item]:not([data-region="${safe(region)}"]){display:none}`,
    category && `[data-news-item]:not([data-category="${safe(category)}"]){display:none}`,
    impact === 'high' && '[data-news-item]:not([data-impact="high"]){display:none}',
    impact === 'hm' && '[data-news-item][data-impact="low"]{display:none}',
  ].filter(Boolean).join('');

  return (
    <div>
      {css && <style dangerouslySetInnerHTML={{ __html: css }} />}
      <div className="atl-panel space-y-4 p-4 md:p-5">
        <Chips label="Region" value={region} onPick={setRegion}
          options={[['', 'All', count((r) => !category || r[1] === category)], ...regions.map((r): [string, string, number] => [r, r, count((x) => x[0] === r && (!category || x[1] === category))])]} />
        <Chips label="Category" value={category} onPick={setCategory}
          options={[['', 'All', count((r) => !region || r[0] === region)], ...categories.map(([k, name]): [string, string, number] => [k, name, count((x) => x[1] === k && (!region || x[0] === region))])]} />
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Impact">
          <span className="w-full text-[13px] text-atl-steel sm:w-24">Impact</span>
          {IMPACTS.map(([k, text]) => (
            <button key={k} type="button" aria-pressed={impact === k} onClick={() => setImpact(k)} className={`atl-chip ${impact === k ? 'atl-chip-on' : ''}`}>{text}</button>
          ))}
        </div>
      </div>
      <p className="tnum mt-4 text-[13.5px] text-atl-steel" aria-live="polite">{shown} {shown === 1 ? 'item' : 'items'} shown</p>
      {shown === 0 && (
        <div className="atl-panel mt-3 p-5 text-center">
          <p className="text-[15px] text-atl-ice">Nothing matches these filters.</p>
          <p className="mt-1 text-[13.5px] text-atl-steel">Try another region or category, or include lower-impact items.</p>
          <button type="button" onClick={() => { setRegion(''); setCategory(''); setImpact('all'); }} className="atl-btn mt-4">Show everything</button>
        </div>
      )}
    </div>
  );
}
