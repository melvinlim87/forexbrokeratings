// Dependency-free SVG line chart for blog drafts. Every plotted point comes from the official series passed in; the chart
// adds nothing. The SVG has its own dark card background, so it reads the same on the light and dark blog themes.

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const COLORS = { bg: '#0B1220', line: '#1F2A44', grid: '#1B2740', text: '#B3C3D6', muted: '#8193A8', accent: '#64C8FF', warm: '#FFB347', ice: '#EAF4FF' };

function niceStep(range, ticks) {
  const raw = range / ticks;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const norm = raw / mag;
  return (norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10) * mag;
}

/**
 * spec: { title, desc, series: [{ name, color?, points: [{ t: ms, y }], step? }], markers?: [{ t, label }],
 *         yUnit ('%'), yDecimals, source, yMin?, yMax?, width?, height? }
 * Returns an SVG string.
 */
export function lineChart(spec) {
  const W = spec.width || 720, H = spec.height || 380;
  const m = { l: 56, r: 24, t: 62, b: 78 };
  const all = spec.series.flatMap((s) => s.points);
  const ts = all.map((p) => p.t), ys = all.map((p) => p.y);
  const t0 = Math.min(...ts), t1 = Math.max(...ts);
  let yLo = spec.yMin ?? Math.min(...ys), yHi = spec.yMax ?? Math.max(...ys);
  const step = niceStep(yHi - yLo || 1, 5);
  if (spec.yMin === undefined) yLo = Math.floor(yLo / step) * step;
  if (spec.yMax === undefined) yHi = Math.ceil(yHi / step) * step;
  const dp = spec.yDecimals ?? (step < 1 ? 1 : 0);
  const X = (t) => m.l + ((t - t0) / (t1 - t0 || 1)) * (W - m.l - m.r);
  const Y = (y) => H - m.b - ((y - yLo) / (yHi - yLo || 1)) * (H - m.t - m.b);
  const unit = spec.yUnit ?? '';

  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="t d" font-family="system-ui, -apple-system, Segoe UI, sans-serif">`);
  out.push(`<title id="t">${esc(spec.title)}</title><desc id="d">${esc(spec.desc)}</desc>`);
  out.push(`<rect width="${W}" height="${H}" rx="12" fill="${COLORS.bg}" stroke="${COLORS.line}"/>`);
  out.push(`<text x="${m.l}" y="30" font-size="17" font-weight="600" fill="${COLORS.ice}">${esc(spec.title)}</text>`);

  // legend (only when more than one series)
  if (spec.series.length > 1) {
    let lx = m.l;
    for (const s of spec.series) {
      const c = s.color || COLORS.accent;
      out.push(`<line x1="${lx}" y1="48" x2="${lx + 18}" y2="48" stroke="${c}" stroke-width="3" stroke-linecap="round"/><text x="${lx + 24}" y="52" font-size="12.5" fill="${COLORS.text}">${esc(s.name)}</text>`);
      lx += 24 + s.name.length * 6.6 + 22;
    }
  }

  // y grid and labels
  for (let v = yLo; v <= yHi + step / 2; v += step) {
    const y = Y(v);
    out.push(`<line x1="${m.l}" y1="${y.toFixed(1)}" x2="${W - m.r}" y2="${y.toFixed(1)}" stroke="${COLORS.grid}"/>`);
    out.push(`<text x="${m.l - 8}" y="${(y + 4).toFixed(1)}" font-size="12" text-anchor="end" fill="${COLORS.muted}">${v.toFixed(dp)}${unit}</text>`);
  }

  // x labels: about six, on month starts
  const months = [];
  for (let d = new Date(t0); d <= t1; d = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1))) {
    const first = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
    months.push(first.getTime());
  }
  const every = Math.max(1, Math.ceil(months.length / 6));
  months.forEach((t, i) => {
    if (i % every || t < t0) return;
    const d = new Date(t);
    out.push(`<line x1="${X(t).toFixed(1)}" y1="${H - m.b}" x2="${X(t).toFixed(1)}" y2="${H - m.b + 5}" stroke="${COLORS.muted}"/>`);
    out.push(`<text x="${X(t).toFixed(1)}" y="${H - m.b + 20}" font-size="12" text-anchor="middle" fill="${COLORS.muted}">${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}</text>`);
  });

  // markers (vertical lines, e.g. decision dates)
  for (const mk of spec.markers || []) {
    if (mk.t < t0 || mk.t > t1) continue;
    out.push(`<line x1="${X(mk.t).toFixed(1)}" y1="${m.t}" x2="${X(mk.t).toFixed(1)}" y2="${H - m.b}" stroke="${COLORS.warm}" stroke-opacity=".55" stroke-dasharray="3 4"/>`);
  }

  // series
  for (const s of spec.series) {
    const c = s.color || COLORS.accent;
    const pts = s.points.slice().sort((a, b) => a.t - b.t);
    let d = '';
    pts.forEach((p, i) => {
      if (s.step && i) d += `L${X(p.t).toFixed(1)} ${Y(pts[i - 1].y).toFixed(1)}`;
      d += `${i ? 'L' : 'M'}${X(p.t).toFixed(1)} ${Y(p.y).toFixed(1)}`;
    });
    out.push(`<path d="${d}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`);
    if (pts.length <= 40) for (const p of pts) out.push(`<circle cx="${X(p.t).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="3" fill="${c}"/>`);
  }

  // label the latest value of the first series
  const lead = spec.series[0].points.slice().sort((a, b) => a.t - b.t).at(-1);
  const lx = X(lead.t), ly = Y(lead.y);
  const anchor = lx > W - 90 ? 'end' : 'start';
  out.push(`<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="5.5" fill="${COLORS.bg}" stroke="${COLORS.warm}" stroke-width="2.5"/>`);
  out.push(`<text x="${(anchor === 'end' ? lx - 10 : lx + 10).toFixed(1)}" y="${(ly - 10).toFixed(1)}" font-size="13" font-weight="600" text-anchor="${anchor}" fill="${COLORS.warm}">${lead.y.toFixed(dp)}${unit}</text>`);

  if (spec.markers?.length) out.push(`<text x="${W - m.r}" y="${H - 20}" font-size="11.5" text-anchor="end" fill="${COLORS.warm}">Dashed lines mark ${esc(spec.markerLabel || 'events')}</text>`);
  out.push(`<text x="${m.l}" y="${H - 38}" font-size="11.5" fill="${COLORS.muted}">${esc(spec.source)}</text>`);
  out.push(`<text x="${m.l}" y="${H - 20}" font-size="11.5" fill="${COLORS.muted}">${esc(spec.note || 'Official data, plotted as published. Not a forecast.')}</text>`);
  out.push('</svg>');
  return out.join('');
}
