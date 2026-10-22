'use client';

/**
 * Atlas core — the one bold element on the page.
 *
 * A holographic registry globe: wireframe meridians, one beacon per regulator we
 * track (lit when an answer involves it), and three instrument rings whose speed
 * reflects what Atlas is doing (idle, listening, thinking, answering).
 *
 * Plain three.js (no R3F) so the chunk stays small. Performance rules:
 *  - DPR capped (1.75 desktop / 1.25 mobile); paused when off-screen or tab hidden.
 *  - `still` renders one frame per state change instead of animating
 *    (prefers-reduced-motion, ?reduced=1, low-memory devices).
 *
 * variant="globe" is the regulator explorer's map: a lit, textured Earth (NASA Blue Marble,
 * /earth-2k.jpg) with ocean glint and an atmosphere, the regulator beacons on top, no reactor
 * or scanner rings, and a closer camera. `focus` turns the globe to face the chosen regulator,
 * and the reader can drag it to spin (which calls `onInteract`).
 *
 * Both variants place everything with the same latLng() mapping as three.js sphere UVs, so
 * beacons sit on the right spot of the texture; the core's land dots come from a mask of the
 * same image (worldDots.ts).
 */

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { landDots } from './worldDots';

export type CoreState = 'boot' | 'idle' | 'listening' | 'thinking' | 'answer';
export interface CoreReg { id: string; lat: number; lng: number }

const ARC = new THREE.Color('#64C8FF');
const ICE = new THREE.Color('#EAF4FF');
const AMBER = new THREE.Color('#FFB347');
const R = 1.32;

const SPEED: Record<CoreState, number> = { boot: 1.4, idle: 1, listening: 1.7, thinking: 3.6, answer: 1.25 };
const GLOW: Record<CoreState, number> = { boot: 0.5, idle: 0.55, listening: 0.85, thinking: 1, answer: 0.7 };

function latLng(lat: number, lng: number, r: number) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lng + 180) * Math.PI) / 180;
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
}

function circlePoints(r: number, segs = 160, y = 0) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = (i / segs) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r));
  }
  return pts;
}

export default function AtlasCore({
  state,
  regs,
  highlight,
  still,
  onReady,
  focus = null,
  variant = 'core',
  onInteract,
}: {
  state: CoreState;
  regs: CoreReg[];
  highlight: string[];
  still: boolean;
  onReady?: (ok: boolean) => void;
  focus?: string | null;
  variant?: 'core' | 'globe';
  onInteract?: () => void;
}) {
  const mount = useRef<HTMLDivElement>(null);
  const interactRef = useRef(onInteract);
  interactRef.current = onInteract;
  const stateRef = useRef<CoreState>(state);
  const focusRef = useRef<string | null>(focus);
  const highlightRef = useRef<string[]>(highlight);
  const api = useRef<{ setHighlight: (ids: string[]) => void; renderOnce: () => void } | null>(null);
  stateRef.current = state;
  focusRef.current = focus;
  highlightRef.current = highlight;

  useEffect(() => { api.current?.setHighlight(highlight); }, [highlight]);
  useEffect(() => { if (still) api.current?.renderOnce(); }, [state, still, focus]);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      onReady?.(false);
      return;
    }
    const mobile = window.matchMedia('(max-width: 767px)').matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.75));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    el.appendChild(renderer.domElement);

    const isGlobe = variant === 'globe';
    const CAM_Z = isGlobe ? 6.1 : 9;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0, CAM_Z);
    const root = new THREE.Group();
    scene.add(root);
    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(x: T) => (disposables.push(x), x);

    /* ---- Halo ---------------------------------------------------- */
    const haloCanvas = document.createElement('canvas');
    haloCanvas.width = haloCanvas.height = 256;
    const g = haloCanvas.getContext('2d')!;
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, 'rgba(100,200,255,0.30)');
    grad.addColorStop(0.35, 'rgba(100,200,255,0.10)');
    grad.addColorStop(1, 'rgba(100,200,255,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
    const haloTex = track(new THREE.CanvasTexture(haloCanvas));
    const halo = new THREE.Sprite(track(new THREE.SpriteMaterial({ map: haloTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })));
    halo.scale.setScalar(isGlobe ? 4.2 : 4.6);
    root.add(halo);

    /* ---- Globe --------------------------------------------------- */
    const globe = new THREE.Group();
    root.add(globe);
    const lineMat = (opacity: number) => track(new THREE.LineBasicMaterial({ color: ARC, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }));
    // Graticule: the instrument grid. Over the textured Earth it is a faint overlay just above the surface.
    const gridR = isGlobe ? R * 1.003 : R;
    for (const lat of [-60, -30, 0, 30, 60]) {
      const r = gridR * Math.cos((lat * Math.PI) / 180);
      const y = gridR * Math.sin((lat * Math.PI) / 180);
      globe.add(new THREE.LineLoop(track(new THREE.BufferGeometry().setFromPoints(circlePoints(r, 128, y))), lineMat(isGlobe ? (lat === 0 ? 0.16 : 0.05) : lat === 0 ? 0.32 : 0.13)));
    }
    for (let i = 0; i < 8; i++) {
      const lon = (i / 8) * Math.PI;
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 128; k++) {
        const t = (k / 128) * Math.PI * 2;
        pts.push(new THREE.Vector3(gridR * Math.sin(t) * Math.cos(lon), gridR * Math.cos(t), gridR * Math.sin(t) * Math.sin(lon)));
      }
      globe.add(new THREE.LineLoop(track(new THREE.BufferGeometry().setFromPoints(pts)), lineMat(isGlobe ? 0.04 : 0.1)));
    }

    // Earth (explorer only): satellite texture lit from the viewer's upper left, so whatever faces
    // the reader is in daylight and the far limb falls into a soft terminator. Oceans get a sun glint;
    // the image is graded slightly cool to sit in the Atlas palette.
    const earthMat = track(new THREE.ShaderMaterial({
      uniforms: {
        uDay: { value: null as THREE.Texture | null },
        uReady: { value: 0 },
        uLight: { value: new THREE.Vector3(-0.5, 0.42, 0.76).normalize() },
        uRim: { value: ARC },
      },
      vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV;
        void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0);
          vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform sampler2D uDay; uniform float uReady; uniform vec3 uLight; uniform vec3 uRim;
        varying vec2 vUv; varying vec3 vN; varying vec3 vV;
        void main(){
          vec3 N = normalize(vN); vec3 V = normalize(vV); vec3 L = normalize(uLight);
          vec3 day = texture2D(uDay, vUv).rgb;
          float lit = smoothstep(-0.3, 0.6, dot(N, L));
          float lum = dot(day, vec3(0.299, 0.587, 0.114));
          float water = smoothstep(0.02, 0.12, day.b - max(day.r, day.g)) * (1.0 - smoothstep(0.42, 0.62, lum));
          float glint = pow(max(dot(N, normalize(L + V)), 0.0), 120.0) * water * lit;
          vec3 col = day * (0.14 + 1.08 * lit);
          col = mix(col, col * vec3(0.84, 0.94, 1.12), 0.3);
          col += vec3(0.72, 0.86, 1.0) * glint * 0.32;
          float rim = pow(1.0 - max(dot(N, V), 0.0), 2.6);
          col += uRim * rim * (0.12 + 0.22 * lit);
          gl_FragColor = vec4(mix(vec3(0.02, 0.05, 0.1) + uRim * rim * 0.3, col, uReady), 1.0);
        }`,
    }));
    // Atmosphere: a back-face shell whose glow peaks at the limb.
    const atmoMat = track(new THREE.ShaderMaterial({
      uniforms: { uColor: { value: new THREE.Color('#6FC4FF') } },
      vertexShader: `varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      // Back faces seen around the limb: t is 0 at the shell's outer edge and grows towards the Earth,
      // so the haze is brightest at the horizon and fades into space.
      fragmentShader: `uniform vec3 uColor; varying vec3 vN;
        void main(){ float t = clamp(-dot(vN, vec3(0.0, 0.0, 1.0)), 0.0, 1.0); float i = smoothstep(0.0, 0.42, t) * 0.5;
          gl_FragColor = vec4(uColor * i, i); }`,
      side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    if (isGlobe) {
      globe.add(new THREE.Mesh(track(new THREE.SphereGeometry(R, mobile ? 64 : 96, mobile ? 48 : 72)), earthMat));
      root.add(new THREE.Mesh(track(new THREE.SphereGeometry(R * 1.07, 64, 48)), atmoMat));
      new THREE.TextureLoader().load('/earth-2k.jpg', (tex) => {
        tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        track(tex);
        earthMat.uniforms.uDay.value = tex;
        earthMat.uniforms.uReady.value = 1;
        if (still) renderer.render(scene, camera);
      });
    }
    // Fresnel shell: the hologram edge glow.
    const shellMat = track(new THREE.ShaderMaterial({
      uniforms: { uColor: { value: ARC }, uIntensity: { value: 0.55 } },
      vertexShader: `varying vec3 vN; varying vec3 vV;
        void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 uColor; uniform float uIntensity; varying vec3 vN; varying vec3 vV;
        void main(){ float f = pow(1.0 - max(dot(vN, vV), 0.0), 3.0); gl_FragColor = vec4(uColor, f * uIntensity); }`,
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    if (isGlobe) shellMat.uniforms.uIntensity.value = 0.3;
    globe.add(new THREE.Mesh(track(new THREE.SphereGeometry(R * 1.01, 64, 48)), shellMat));

    // Land (core only): a dotted world map, faded on the far side so the globe reads as solid.
    const land = isGlobe ? [] : landDots(mobile ? 5200 : 9000);
    const lpos = new Float32Array(land.length * 3);
    land.forEach(([la, ln], i) => latLng(la, ln, R * 1.004).toArray(lpos, i * 3));
    const landGeo = track(new THREE.BufferGeometry());
    landGeo.setAttribute('position', new THREE.BufferAttribute(lpos, 3));
    const landMat = track(new THREE.ShaderMaterial({
      uniforms: { uColor: { value: ARC }, uScale: { value: 1 }, uAlpha: { value: isGlobe ? 0.62 : 0.4 } },
      vertexShader: `uniform float uScale; varying float vFace;
        void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0);
          vFace = dot(normalize(normalMatrix * normalize(position)), vec3(0.0,0.0,1.0));
          gl_PointSize = 2.2 * uScale * (6.0 / -mv.z);
          gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 uColor; uniform float uAlpha; varying float vFace;
        void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard;
          gl_FragColor = vec4(uColor, uAlpha * mix(0.06, 1.0, smoothstep(-0.15, 0.45, vFace))); }`,
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    globe.add(new THREE.Points(landGeo, landMat));

    // Regulator beacons.
    const n = regs.length;
    const pos = new Float32Array(n * 3);
    const hot = new Float32Array(n);
    regs.forEach((r, i) => latLng(r.lat, r.lng, R * 1.012).toArray(pos, i * 3));
    const beaconGeo = track(new THREE.BufferGeometry());
    beaconGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    beaconGeo.setAttribute('aHot', new THREE.BufferAttribute(hot, 1));
    const beaconMat = track(new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uScale: { value: 1 }, uArc: { value: ARC }, uHot: { value: AMBER }, uIce: { value: ICE }, uGlobe: { value: isGlobe ? 1 : 0 } },
      vertexShader: `attribute float aHot; uniform float uTime; uniform float uScale; varying float vHot; varying float vFace;
        void main(){ vHot = aHot; vec4 mv = modelViewMatrix * vec4(position,1.0);
          vFace = dot(normalize(normalMatrix * normalize(position)), vec3(0.0,0.0,1.0));
          float pulse = aHot * (0.55 + 0.45 * sin(uTime * 4.0));
          gl_PointSize = (5.0 + 7.0 * aHot + 5.0 * pulse) * uScale * (6.0 / -mv.z);
          gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 uArc; uniform vec3 uHot; uniform vec3 uIce; uniform float uGlobe; varying float vHot; varying float vFace;
        void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard;
          float a = smoothstep(0.5, 0.0, d);
          float core = smoothstep(0.18, 0.0, d);
          vec3 c = mix(uArc, uHot, vHot); c = mix(c, uIce, core * 0.6);
          // On the satellite map: a solid dot with a thin dark ring so it reads over bright land.
          float disc = smoothstep(0.30, 0.22, d);
          float ring = smoothstep(0.24, 0.30, d) * (1.0 - smoothstep(0.34, 0.40, d));
          c = mix(c, vec3(0.01, 0.03, 0.07), ring * uGlobe * 0.75);
          a = mix(a, max(disc, ring * 0.8) + a * 0.35, uGlobe);
          a *= mix(0.12, 1.0, smoothstep(-0.25, 0.35, vFace));
          gl_FragColor = vec4(c, a * mix(0.55 + 0.45 * vHot, 1.0, uGlobe)); }`,
      transparent: true, blending: isGlobe ? THREE.NormalBlending : THREE.AdditiveBlending, depthWrite: false,
    }));
    globe.add(new THREE.Points(beaconGeo, beaconMat));

    // Inner reactor.
    const reactor = new THREE.LineSegments(track(new THREE.EdgesGeometry(track(new THREE.IcosahedronGeometry(0.36, 1)))), lineMat(0.45));
    if (!isGlobe) root.add(reactor);

    /* ---- Instrument rings ---------------------------------------- */
    const rings = new THREE.Group();
    root.add(rings);
    // A: fine dashed orbit.
    const ringA = new THREE.Line(
      track(new THREE.BufferGeometry().setFromPoints(circlePoints(1.84, 256))),
      track(new THREE.LineDashedMaterial({ color: ARC, dashSize: 0.035, gapSize: 0.05, transparent: true, opacity: 0.55, depthWrite: false })),
    );
    ringA.computeLineDistances();
    ringA.rotation.x = 1.22;
    if (!isGlobe) rings.add(ringA);
    // B: graduated dial with ticks (every 4°, long every 30°).
    const ticks: number[] = [];
    for (let d = 0; d < 360; d += 4) {
      const t = (d * Math.PI) / 180;
      const r0 = 2.08;
      const r1 = r0 + (d % 30 === 0 ? 0.13 : 0.045);
      ticks.push(Math.cos(t) * r0, 0, Math.sin(t) * r0, Math.cos(t) * r1, 0, Math.sin(t) * r1);
    }
    const tickGeo = track(new THREE.BufferGeometry());
    tickGeo.setAttribute('position', new THREE.Float32BufferAttribute(ticks, 3));
    const ringB = new THREE.Group();
    ringB.add(new THREE.LineSegments(tickGeo, lineMat(0.5)));
    ringB.add(new THREE.LineLoop(track(new THREE.BufferGeometry().setFromPoints(circlePoints(2.08, 200))), lineMat(0.22)));
    ringB.rotation.set(1.32, 0.2, 0);
    if (isGlobe) ringB.scale.setScalar(0.86);
    rings.add(ringB);
    // C: three scanner arcs with real thickness.
    const ringC = new THREE.Group();
    const arcMat = track(new THREE.MeshBasicMaterial({ color: ARC, transparent: true, opacity: 0.7, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(track(new THREE.RingGeometry(2.36, 2.39, 64, 1, (i * 2 * Math.PI) / 3, 0.62)), arcMat);
      m.rotation.x = -Math.PI / 2;
      ringC.add(m);
    }
    ringC.rotation.set(1.18, -0.12, 0);
    if (!isGlobe) rings.add(ringC);

    /* ---- Dust ---------------------------------------------------- */
    const DUST = isGlobe ? 160 : mobile ? 380 : 800;
    const dpos = new Float32Array(DUST * 3);
    for (let i = 0; i < DUST; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(2.55 + Math.random() * 0.75);
      v.toArray(dpos, i * 3);
    }
    const dustGeo = track(new THREE.BufferGeometry());
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
    const dust = new THREE.Points(dustGeo, track(new THREE.PointsMaterial({ color: ARC, size: 0.018, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending })));
    root.add(dust);

    /* ---- Sizing, pointer, visibility ----------------------------- */
    const resize = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Keep the whole instrument in frame on narrow screens.
      camera.position.z = w / h < 0.9 ? CAM_Z / Math.max(w / h, 0.62) * 0.9 : CAM_Z;
      camera.updateProjectionMatrix();
      beaconMat.uniforms.uScale.value = Math.min(renderer.getPixelRatio(), 1.75) * (h / 520);
      landMat.uniforms.uScale.value = Math.min(renderer.getPixelRatio(), 1.75) * (h / 520) * (isGlobe ? 0.8 : 1);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    const pointer = { x: 0, y: 0 };
    const onPointer = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      // Clamp: a pointer far outside the canvas should not swing the instrument.
      pointer.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      pointer.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
    };
    // The explorer globe skips parallax so a focused regulator stays dead centre.
    if (!still && !isGlobe) window.addEventListener('pointermove', onPointer, { passive: true });

    // Drag to spin (explorer). Vertical swipes still scroll the page on touch screens.
    let dragging = false;
    let manual = false;
    let lastFocus = focusRef.current;
    const drag = { x: 0, y: 0 };
    const onDown = (e: PointerEvent) => {
      dragging = true;
      manual = true;
      drag.x = e.clientX;
      drag.y = e.clientY;
      el.style.cursor = 'grabbing';
      try { el.setPointerCapture(e.pointerId); } catch { /* capture is optional */ }
      interactRef.current?.();
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      globe.rotation.y += (e.clientX - drag.x) * 0.006;
      globe.rotation.x = Math.max(-1.1, Math.min(1.1, globe.rotation.x + (e.clientY - drag.y) * 0.004));
      drag.x = e.clientX;
      drag.y = e.clientY;
      if (still) renderer.render(scene, camera);
    };
    const onUp = () => { dragging = false; el.style.cursor = 'grab'; };
    if (isGlobe) {
      el.style.touchAction = 'pan-y';
      el.style.cursor = 'grab';
      el.addEventListener('pointerdown', onDown);
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerup', onUp);
      el.addEventListener('pointercancel', onUp);
    }

    /* ---- Loop ---------------------------------------------------- */
    const clock = new THREE.Clock();
    let speed = SPEED.boot;
    let glow = GLOW.boot;
    let boot = still ? 1 : 0;
    let raf = 0;
    let visible = true;

    const step = (dt: number) => {
      const s = stateRef.current;
      const k = Math.min(1, dt * 2.5);
      speed += (SPEED[s] - speed) * k;
      glow += (GLOW[s] - glow) * k;
      if (boot < 1) boot = Math.min(1, boot + dt / 1.4);
      const e = 1 - Math.pow(1 - boot, 3);
      const t = clock.elapsedTime;

      // A drag hands the globe to the reader until they pick another regulator.
      if (focusRef.current !== lastFocus) { manual = false; lastFocus = focusRef.current; }
      // Focus: turn the shortest way until the regulator faces the viewer, tilted to its latitude.
      const f = focusRef.current ? regs.find((r) => r.id === focusRef.current) : null;
      if (manual) {
        if (!dragging) globe.rotation.y += dt * 0.03; // a slow drift so the Earth still feels alive
      } else if (f) {
        const p = latLng(f.lat, f.lng, 1);
        let d = -Math.atan2(p.x, p.z) - globe.rotation.y;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        const kf = still ? 1 : Math.min(1, dt * 3.2);
        globe.rotation.y += d * kf;
        globe.rotation.x += (((f.lat * Math.PI) / 180) * 0.8 - globe.rotation.x) * kf;
      } else {
        globe.rotation.y += dt * 0.12 * speed;
        globe.rotation.x += ((isGlobe ? 0.28 : 0) - globe.rotation.x) * (still ? 1 : Math.min(1, dt * 2));
      }
      reactor.rotation.x -= dt * 0.35 * speed;
      reactor.rotation.y += dt * 0.25 * speed;
      ringA.rotation.y += dt * 0.08 * speed; // spin about the ring's own normal (local Y)
      ringB.rotation.y -= dt * 0.05 * speed;
      ringC.rotation.y += dt * 0.35 * speed * (s === 'thinking' ? 1.6 : 1);
      dust.rotation.y += dt * 0.015 * speed;

      rings.scale.setScalar(0.72 + 0.28 * e);
      (ringA.material as THREE.LineDashedMaterial).opacity = 0.55 * e;
      arcMat.opacity = (0.45 + 0.4 * glow) * e;
      shellMat.uniforms.uIntensity.value = (isGlobe ? 0.45 : 1) * (0.35 + 0.45 * glow);
      halo.material.opacity = (isGlobe ? 0.5 : 1) * (0.55 + 0.45 * glow);
      beaconMat.uniforms.uTime.value = t;

      root.rotation.x += (pointer.y * 0.1 - root.rotation.x) * k;
      root.rotation.y += (pointer.x * 0.16 - root.rotation.y) * k;
    };

    const renderOnce = () => {
      if (still) { step(0); boot = 1; step(0); }
      renderer.render(scene, camera);
    };
    const loop = () => {
      raf = requestAnimationFrame(loop);
      step(Math.min(clock.getDelta(), 0.05));
      renderer.render(scene, camera);
    };
    const start = () => { if (!raf && !still && visible && !document.hidden) { clock.getDelta(); loop(); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };

    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start(); else stop(); }, { threshold: 0.02 });
    io.observe(el);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVis);

    api.current = {
      setHighlight: (ids) => {
        const set = new Set(ids);
        regs.forEach((r, i) => { hot[i] = set.has(r.id) ? 1 : 0; });
        beaconGeo.attributes.aHot.needsUpdate = true;
        if (still) renderOnce();
      },
      renderOnce,
    };
    api.current.setHighlight(highlightRef.current); // the highlight effect ran before the scene existed
    if (still) renderOnce(); else start();
    onReady?.(true);

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pointermove', onPointer);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.domElement.remove();
      api.current = null;
    };
    // regs/still are stable for the life of the page; highlight + state flow through refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [regs, still, variant]);

  return <div ref={mount} className="absolute inset-0" aria-hidden="true" />;
}
