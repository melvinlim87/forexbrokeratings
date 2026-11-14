'use client';

/**
 * Scam radar: the last 90 days of regulator warnings and Broker Watch events on a sweeping radar.
 *
 * - Distance from the centre is age (today in the middle; rings at a week, a month and three months).
 * - Each slice is one source (ASIC, CONSOB, FCA, Broker Watch), sized by how much it flagged.
 * - Every blip is a real record; hover or tap shows it, and the list beside the radar links each source.
 *
 * The page renders the summary and newest records on the server; the full feed (/radar-feed.json) loads
 * when the radar scrolls into view. Canvas 2D, paused off-screen; reduced motion draws one still frame.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { blipUrl, KIND_LABEL, type BlipKind, type RadarBlip, type RadarFeed, type RadarSummary } from '@/lib/radar-shared';

const COLOR: Record<BlipKind, string> = { clone: '#FF5D5D', closed: '#FF5D5D', unauthorised: '#FFB347', changed: '#64C8FF' };
const RINGS: [number, string][] = [[7, '1 week'], [30, '1 month'], [90, '3 months']];
const SWEEP_MS = 7000;
const TRAIL = 70; // degrees of afterglow behind the beam

const fmt = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const ageOf = (asOf: string, date: string) => Math.max(0, Math.round((Date.parse(`${asOf}T00:00:00Z`) - Date.parse(`${date}T00:00:00Z`)) / 86400000));

type Placed = { b: RadarBlip; x: number; y: number };

export default function ScamRadar({ summary }: { summary: RadarSummary }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [blips, setBlips] = useState<RadarBlip[]>(summary.latest);
  const [loaded, setLoaded] = useState(false);
  const [show, setShow] = useState<Record<BlipKind, boolean>>({ clone: true, unauthorised: true, closed: true, changed: true });
  const [hover, setHover] = useState<Placed | null>(null);
  const [picked, setPicked] = useState<RadarBlip | null>(null);
  const placed = useRef<Placed[]>([]);
  const pickedRef = useRef<RadarBlip | null>(null);
  pickedRef.current = picked;

  const visible = useMemo(() => blips.filter((b) => show[b.kind]), [blips, show]);
  const list = visible.slice(0, 12);

  // Load the full feed once the radar is near the viewport.
  useEffect(() => {
    const el = wrap.current;
    if (!el || loaded) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      fetch('/radar-feed.json')
        .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
        .then((f: RadarFeed) => { setBlips(f.blips); setLoaded(true); })
        .catch(() => setLoaded(true)); // keep the newest records from the page
    }, { rootMargin: '300px' });
    io.observe(el);
    return () => io.disconnect();
  }, [loaded]);

  // Draw loop.
  useEffect(() => {
    const cv = canvas.current;
    const box = wrap.current;
    if (!cv || !box) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let size = 0;
    let R = 0;
    let raf = 0;
    let onScreen = true;
    const t0 = performance.now();

    const layout = () => {
      size = Math.min(box.clientWidth, 560);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = size * dpr;
      cv.height = size * dpr;
      cv.style.width = `${size}px`;
      cv.style.height = `${size}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      R = size / 2 - (size < 420 ? 26 : 34);
      const c = size / 2;
      placed.current = visible.map((b) => {
        const age = Math.min(summary.windowDays, ageOf(summary.asOf, b.date));
        const r = R * (0.07 + 0.93 * Math.sqrt(age / summary.windowDays));
        const a = (b.angle * Math.PI) / 180;
        return { b, x: c + r * Math.sin(a), y: c - r * Math.cos(a) };
      });
    };

    const draw = (now: number) => {
      const c = size / 2;
      ctx.clearRect(0, 0, size, size);
      // Nothing to draw until the box has a real width (hidden or not laid out yet).
      if (R <= 0) return;
      // Disc.
      const bg = ctx.createRadialGradient(c, c, 0, c, c, R);
      bg.addColorStop(0, 'rgba(100,200,255,0.07)');
      bg.addColorStop(1, 'rgba(100,200,255,0.015)');
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.fill();
      // Age rings and their labels (min 13px per global typography gate).
      ctx.font = '13px Barlow, system-ui, sans-serif';
      for (const [d, label] of RINGS) {
        const r = R * (0.07 + 0.93 * Math.sqrt(d / summary.windowDays));
        ctx.strokeStyle = d === summary.windowDays ? 'rgba(120,190,255,0.32)' : 'rgba(120,190,255,0.14)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(c, c, r, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgba(129,147,168,0.9)';
        ctx.fillText(label, c + 4, c - r + 12);
      }
      // Sector dividers and labels.
      ctx.textAlign = 'center';
      for (const s of summary.sectors) {
        const a = (s.start * Math.PI) / 180;
        ctx.strokeStyle = 'rgba(120,190,255,0.16)';
        ctx.beginPath(); ctx.moveTo(c, c); ctx.lineTo(c + R * Math.sin(a), c - R * Math.cos(a)); ctx.stroke();
        const m = (((s.start + s.end) / 2) * Math.PI) / 180;
        ctx.fillStyle = 'rgba(234,244,255,0.85)';
        // Keep every label inside the canvas (long names like "Other regulators" clipped on phones).
        const half = ctx.measureText(s.source).width / 2 + 2;
        const lx = Math.min(size - half, Math.max(half, c + (R + 14) * Math.sin(m)));
        ctx.fillText(s.source, lx, c - (R + 14) * Math.cos(m) + 4);
      }
      ctx.textAlign = 'start';
      // Sweep: a fading wedge behind a bright leading edge.
      const sweep = reduced ? -1 : (((now - t0) / SWEEP_MS) * 360) % 360;
      if (sweep >= 0) {
        const steps = 28;
        for (let i = 0; i < steps; i++) {
          const a0 = ((sweep - (TRAIL * (i + 1)) / steps) * Math.PI) / 180;
          const a1 = ((sweep - (TRAIL * i) / steps) * Math.PI) / 180;
          ctx.fillStyle = `rgba(100,200,255,${0.16 * (1 - i / steps)})`;
          ctx.beginPath(); ctx.moveTo(c, c);
          ctx.arc(c, c, R, a0 - Math.PI / 2, a1 - Math.PI / 2);
          ctx.closePath(); ctx.fill();
        }
        const a = (sweep * Math.PI) / 180;
        ctx.strokeStyle = 'rgba(160,220,255,0.75)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(c, c); ctx.lineTo(c + R * Math.sin(a), c - R * Math.cos(a)); ctx.stroke();
      }
      // Blips: flare as the beam passes, then settle to a steady glow so none ever disappears.
      const sel = pickedRef.current;
      for (const p of placed.current) {
        const since = sweep < 0 ? 999 : (sweep - p.b.angle + 360) % 360;
        const flare = sweep < 0 ? 0 : Math.exp(-since / 55);
        const alpha = 0.5 + 0.5 * flare;
        const rad = (p.b.kind === 'unauthorised' ? 2.2 : 3) + 2.5 * flare;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = COLOR[p.b.kind];
        ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, Math.PI * 2); ctx.fill();
        if (flare > 0.05) {
          ctx.globalAlpha = 0.35 * flare;
          ctx.beginPath(); ctx.arc(p.x, p.y, rad * 2.6, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
        if (sel && sel === p.b) {
          const pulse = reduced ? 0.5 : (Math.sin(now / 220) + 1) / 2;
          ctx.strokeStyle = '#EAF4FF';
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(p.x, p.y, 7 + 4 * pulse, 0, Math.PI * 2); ctx.stroke();
        }
      }
      // Centre: today.
      ctx.fillStyle = '#EAF4FF';
      ctx.beginPath(); ctx.arc(c, c, 2.5, 0, Math.PI * 2); ctx.fill();
    };

    const loop = (now: number) => { draw(now); raf = requestAnimationFrame(loop); };
    const start = () => { if (!raf && onScreen && !document.hidden && !reduced) raf = requestAnimationFrame(loop); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };

    layout();
    draw(performance.now());
    start();
    const ro = new ResizeObserver(() => { layout(); draw(performance.now()); });
    ro.observe(box);
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen) start(); else stop(); }, { threshold: 0.05 });
    io.observe(cv);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVis);
    // Reduced motion: redraw on interaction instead of animating.
    const redraw = () => { if (reduced) draw(performance.now()); };
    window.addEventListener('scam-radar-redraw', redraw);
    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('scam-radar-redraw', redraw);
    };
  }, [visible, summary]);

  useEffect(() => { window.dispatchEvent(new Event('scam-radar-redraw')); }, [picked]);

  const nearest = (clientX: number, clientY: number) => {
    const cv = canvas.current;
    if (!cv) return null;
    const r = cv.getBoundingClientRect();
    const x = clientX - r.left;
    const y = clientY - r.top;
    let best: Placed | null = null;
    let bd = 12 * 12;
    for (const p of placed.current) {
      const d = (p.x - x) ** 2 + (p.y - y) ** 2;
      if (d < bd) { bd = d; best = p; }
    }
    return best;
  };

  const toggle = (k: BlipKind) => setShow((s) => ({ ...s, [k]: !s[k] }));
  const fcaStale = summary.newestBySource.FCA && ageOf(summary.asOf, summary.newestBySource.FCA) > summary.windowDays;
  const detail = picked ?? hover?.b ?? null;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start">
      <div ref={wrap} className="relative mx-auto w-full min-w-0 max-w-[560px]">
        <canvas
          ref={canvas}
          aria-hidden="true"
          // Square and full width from the first paint (the script later sets the same size), so the page doesn't jump.
          className="block aspect-square w-full max-w-full cursor-crosshair touch-manipulation"
          onPointerMove={(e) => { if (e.pointerType === 'mouse') setHover(nearest(e.clientX, e.clientY)); }}
          onPointerLeave={() => setHover(null)}
          onClick={(e) => { const n = nearest(e.clientX, e.clientY); setPicked(n ? n.b : null); }}
        />
        {hover && !picked && (
          <div
            className="pointer-events-none absolute z-10 w-56 -translate-x-1/2 rounded-lg border border-atl-line bg-[#06101C]/95 px-3 py-2 text-[13px] shadow-lg"
            style={{ left: hover.x, top: hover.y + 14 }}
          >
            <p className="font-semibold text-atl-ice">{hover.b.name}</p>
            <p className="mt-0.5 text-atl-steel">{hover.b.source} / {fmt(hover.b.date)}</p>
          </div>
        )}
        {!loaded && <p className="mt-2 text-center text-[13px] text-atl-steel">Loading the last {summary.windowDays} days of warnings</p>}
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Show on the radar">
          {(Object.keys(KIND_LABEL) as BlipKind[]).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={show[k]}
              onClick={() => toggle(k)}
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[13px] transition-colors ${show[k] ? 'border-atl-strong text-atl-ice' : 'border-atl-line text-atl-steel opacity-60'}`}
            >
              <span className="h-2 w-2 rounded-full" style={{ background: COLOR[k] }} aria-hidden="true" />
              {KIND_LABEL[k]}
              <span className="tnum text-atl-steel">{summary.counts[k]}</span>
            </button>
          ))}
        </div>

        {detail ? (
          <div className="mt-4 rounded-2xl border border-atl-strong bg-white/[0.03] p-4">
            <p className="text-[13px]" style={{ color: COLOR[detail.kind] }}>{KIND_LABEL[detail.kind]}</p>
            <p className="mt-1 break-words text-[17px] font-semibold text-atl-ice">{detail.name}</p>
            {detail.note && <p className="mt-1 text-[14px] text-atl-steel">{detail.note}</p>}
            {detail.domains.length > 0 && (
              <p className="mt-1 break-all text-[14px] text-atl-steel">
                {detail.domains.join(', ')}{detail.more ? ` and ${detail.more} more` : ''}
              </p>
            )}
            <p className="mt-2 text-[13px] text-atl-steel">{detail.source}, {fmt(detail.date)}</p>
            <div className="mt-3 flex flex-wrap gap-3 text-[14px]">
              <a href={blipUrl(detail, summary.bases)} target={detail.source === 'Broker Watch' ? undefined : '_blank'} rel="noopener noreferrer nofollow" className="atl-link">
                {detail.source === 'Broker Watch' ? 'Read on Broker Watch' : `Read the ${detail.source} warning`}
              </a>
              {picked && <button type="button" className="text-atl-steel hover:text-atl-ice" onClick={() => setPicked(null)}>Clear</button>}
            </div>
          </div>
        ) : (
          <p className="mt-4 text-[14px] text-atl-steel">Hover or tap a blip to see the record behind it.</p>
        )}

        <h3 className="mt-6 text-[16px] font-semibold text-atl-ice">Newest on the radar</h3>
        <ol className="mt-2 divide-y divide-white/[0.06]">
          {list.map((b) => (
            <li key={`${b.source}-${b.url}-${b.name}`}>
              <button
                type="button"
                onClick={() => setPicked(b)}
                className={`flex w-full items-start gap-3 py-2.5 text-left ${picked === b ? 'text-atl-ice' : ''}`}
              >
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: COLOR[b.kind] }} aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] text-atl-ice">{b.name}</span>
                  <span className="block text-[13px] text-atl-steel">{b.source}, {fmt(b.date)}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
        {fcaStale && (
          <p className="mt-4 text-[13px] leading-relaxed text-atl-steel">
            The FCA&apos;s warning list is in the website checker, but our copy runs only to {fmt(summary.newestBySource.FCA)},
            so the FCA has no blips in the last {summary.windowDays} days.
          </p>
        )}
      </div>
    </div>
  );
}
