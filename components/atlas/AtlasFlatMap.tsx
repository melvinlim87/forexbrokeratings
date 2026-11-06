'use client';

/**
 * Static stand-in for the 3D regulator globe on phones, low-end devices and without WebGL:
 * a flat dotted world map (from the same land mask as the globe) with one beacon per regulator.
 * The chosen regulator gets a ring; tapping a beacon picks it. One SVG, no animation loop.
 */

import { useMemo } from 'react';
import { isLand } from './worldDots';

const STEP = 3; // degrees between dots
const W = 360;
const H = 150; // 75N to 75S

const x = (lng: number) => lng + 180;
const y = (lat: number) => 75 - lat;

export default function AtlasFlatMap({
  regs, focus, onPick,
}: { regs: { id: string; lat: number; lng: number; reg?: string }[]; focus: string; onPick?: (id: string) => void }) {
  const land = useMemo(() => {
    let d = '';
    for (let lat = 75 - STEP / 2; lat > -60; lat -= STEP) {
      for (let lng = -180 + STEP / 2; lng < 180; lng += STEP) {
        if (isLand(lat, lng)) d += `M${x(lng).toFixed(1)} ${y(lat).toFixed(1)}h0`;
      }
    }
    return d;
  }, []);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="absolute left-2 top-3 h-[calc(100%-96px)] w-[calc(100%-16px)]" role="img" aria-label="Map of the regulators we track">
      <defs>
        <radialGradient id="atl-flat-glow"><stop offset="0" stopColor="#64C8FF" stopOpacity=".35" /><stop offset="1" stopColor="#64C8FF" stopOpacity="0" /></radialGradient>
      </defs>
      <path d={land} stroke="#64C8FF" strokeOpacity=".28" strokeWidth="1.5" strokeLinecap="round" />
      {regs.map((r) => {
        const on = r.id === focus;
        return (
          <g key={r.id} transform={`translate(${x(r.lng)} ${y(r.lat)})`} onClick={onPick ? () => onPick(r.id) : undefined} style={onPick ? { cursor: 'pointer' } : undefined}>
            {on && <circle r="14" fill="url(#atl-flat-glow)" />}
            {on && <circle r="5.5" fill="none" stroke="#EAF4FF" strokeWidth=".8" />}
            <circle r={on ? 2.4 : 1.6} fill={on ? '#EAF4FF' : '#64C8FF'} fillOpacity={on ? 1 : 0.8} />
            {onPick && <circle r="7" fill="transparent" />}
          </g>
        );
      })}
    </svg>
  );
}
