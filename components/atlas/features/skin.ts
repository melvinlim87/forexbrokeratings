// Site skin for the feature pages (finder, IB programmes, report, changelog). The components in this folder are
// shared with FX Rebater (forexbrokerratings-net-atlas/components/atlas/features); only this file differs.
// Flagship: Atlas tokens from globals.css and the atl colours in tailwind.config.ts.

export const SKIN = {
  site: 'flagship' as const,
  panel: 'atl-panel',
  chip: 'atl-chip',
  chipOn: 'atl-chip-on',
  btn: 'atl-btn',
  btnPrimary: 'atl-btn border-atl-arc bg-atl-arc/[0.12]',
  link: 'atl-link',
  ice: 'text-atl-ice',
  body: 'text-[#C3D0DE]',
  muted: 'text-atl-steel',
  soft: 'text-[#B3C3D6]',
  line: 'border-atl-line',
  divide: 'divide-atl-line',
  display: 'font-display',
  num: 'tnum',
  input: 'min-h-[44px] rounded-lg border border-atl-line bg-[#050B14] px-3 text-[15px] text-atl-ice focus:border-atl-arc focus:outline-none',
  // Chart colours carry meaning (ATLAS_CONCEPT): mint confirmed, amber claimed, red warnings, arc for neutral data.
  color: { accent: '#64C8FF', confirmed: '#43D9A3', claimed: '#FFB347', warn: '#FF5D5D', track: 'rgba(120,190,255,0.10)', cell: '#050B14', text: '#EAF4FF', muted: '#8193A8' },
};

export type Skin = typeof SKIN;
