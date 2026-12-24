// What a blow or a spell looks like, drawn with the same models as the rest of the
// scene. Pure: given a moment, returns what to draw. Nothing here decides anything.
import { CLS } from './materials.mjs';

export const TONES = { feu: [1, 0.5, 0.16], eau: [0.3, 0.68, 1], terre: [0.72, 0.62, 0.24], air: [0.74, 1, 0.9], none: [1, 0.93, 0.78], soin: [0.5, 1, 0.55], garde: [0.5, 0.75, 1], elan: [1, 0.82, 0.35] };
export const FX_SECONDS = 1;
// When the blow lands, for the flash and the numbers.
export const FX_LANDS = { bolt: 0.46, rain: 0.5, burst: 0.4, gust: 0.4, wave: 0.5, mud: 0.4, spikes: 0.38, drain: 0.34, slash: 0.3, seed: 0.55 };
const clamp = v => Math.max(0, Math.min(1, v)), span = (t, from, to) => clamp((t - from) / (to - from)), rnd = (i, s = 1) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const HOVER = t => Math.sin(clamp(t) * Math.PI);

/** t: seconds since the start. from, to: { x, tall } feet on the ground. */
export function drawFx(fx, element, t, from, to, hits = 1) {
  if (t < 0 || t > FX_SECONDS) return { parts: [], light: null };
  const parts = [], tone = TONES[element] || TONES.none, way = Math.sign(to.x - from.x) || 1;
  const add = (model, x, y, z, size, tint = tone, extra = {}) => { const s = Array.isArray(size) ? size : [size, size, size]; if (Math.max(...s) > 0.02) parts.push({ model, x, y, z, scale: s, yaw: 0, radius: 3, tint: [...tint, 1], cls: CLS.EMISSIVE, clip: 'idle', clipTime: 0, ...extra }); };
  // The matter of each element: flames rise, water beads, stones tumble, air cuts.
  const bit = (i, x, y, z, size, tint) => { const model = element === 'feu' ? 'flame' : element === 'terre' ? 'rockA' : element === 'eau' ? 'crystal' : 'block';
    add(model, x, y, z, element === 'air' ? [size * 1.9, size * 0.3, size * 0.4] : element === 'terre' ? size * 0.5 : size, tint, { yaw: i * 1.7 + t * 5 }); };
  const burstAt = (x, y, k, size = 1, many = 12) => { if (k > 0 && k < 1) for (let i = 0; i < many; i++) { const a = i / many * 6.28 + rnd(i), d = size * (0.25 + k * (0.9 + rnd(i, 2))); bit(i, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, Math.sin(i * 2.4) * 0.5, 0.38 * (1 - k) * size); } };
  const chest = to.tall * 0.55, hand = from.tall * 0.62, x0 = from.x + way * 0.7;
  let light = null;
  const glow = (x, y, k) => { light = { x, y, z: 1.6, color: tone.map(v => v * 1.6 * k), radius: 6 }; };

  if (fx === 'bolt') {
    const k = span(t, 0.2, 0.46), x = x0 + (to.x - x0) * k, y = hand + (chest - hand) * k + HOVER(k) * 0.35;
    if (t > 0.08 && k < 1) { add('crystal', x, y - 0.15, 0.2, 0.42 * span(t, 0.08, 0.2)); for (let i = 1; i < 7; i++) if (k > i * 0.05) bit(i, x - way * i * 0.26, y + (rnd(i) - 0.5) * 0.3, 0.1, 0.32 - i * 0.04); glow(x, y, 1); }
    burstAt(to.x, chest, span(t, 0.46, 0.85), 0.9); if (t >= 0.46) glow(to.x, chest, 1 - span(t, 0.46, 0.9));
  } else if (fx === 'slash') {
    const gap = Math.min(0.14, 0.42 / hits);
    for (let n = 0; n < hits; n++) { const k = span(t, 0.26 + n * gap, 0.5 + n * gap); if (k <= 0 || k >= 1) continue;
      const turn = n % 2 ? -1 : 1, head = k * 1.5; for (let i = 0; i < 16; i++) { const u = i / 15; if (u > head || u < head - 0.75) continue; const a = -1.1 + u * 2.2; const r = to.tall * 0.42;
        add('block', to.x - way * 1.05 + way * Math.cos(a) * r * 1.35, chest + turn * Math.sin(a) * r * 1.15 - 0.05, 0.75, [0.1 + 0.3 * HOVER(u), 0.16, 0.05]); if (element && i % 4 === 0) bit(i, to.x + way * (Math.cos(a) * r * 0.5 - 0.2), chest + turn * Math.sin(a) * r, 0.8, 0.26 * (1 - k)); } }
    glow(to.x, chest, HOVER(span(t, 0.24, 0.55 + (hits - 1) * gap)) * 0.8);
  } else if (fx === 'rain') {
    for (let i = 0; i < 16; i++) { const k = span(t, 0.12 + rnd(i) * 0.3, 0.42 + rnd(i) * 0.35); if (k > 0 && k < 1) bit(i, to.x + (rnd(i, 2) - 0.5) * 2 - way * (1 - k) * 1.2, to.tall * 1.5 * (1 - k) + 0.1, (rnd(i, 3) - 0.5) * 1.2, 0.5); }
    burstAt(to.x, 0.5, span(t, 0.5, 0.95), 1); glow(to.x, chest, HOVER(span(t, 0.2, 0.95)));
  } else if (fx === 'burst') {
    const k = span(t, 0.3, 0.95); for (let i = 0; i < 26 && k > 0; i++) { const a = i * 2.4, d = 0.35 + rnd(i) * 1.3 * Math.min(1, k * 2), high = HOVER(clamp(k * 1.2 - rnd(i, 4) * 0.2)); bit(i, to.x + Math.cos(a) * d, k * to.tall * 1.1 * rnd(i, 2), Math.sin(a) * d * 0.6, 0.85 * high); }
    burstAt(to.x, chest, span(t, 0.38, 0.8), 1.4, 16); glow(to.x, chest, 1.5 * HOVER(k));
  } else if (fx === 'gust') {
    const k = span(t, 0.2, 0.95); if (k > 0) for (let i = 0; i < 30; i++) { const u = i / 30, a = u * 14 + t * 16, r = (0.35 + u * 1) * Math.min(1, k * 3); add('block', to.x + Math.cos(a) * r, u * to.tall * 1.15, Math.sin(a) * r * 0.7, [0.42 * HOVER(k), 0.09, 0.09], tone, { yaw: -a + 1.57 }); if (element === 'feu' && i % 3 === 0) add('flame', to.x + Math.cos(a) * r, u * to.tall, Math.sin(a) * r * 0.7, 0.34 * HOVER(k)); }
    glow(to.x, chest, HOVER(k));
  } else if (fx === 'wave' || fx === 'mud') {
    const k = span(t, 0.12, 0.6), low = fx === 'mud'; for (let i = 0; i < 22; i++) { const u = i / 21, x = x0 + (to.x + way * 0.4 - x0) * u, d = Math.abs(u - k * 1.15), high = Math.max(0, 1 - d * 5) * (low ? 0.5 : 1.25) * (1 - span(t, 0.75, 0.98)); if (high > 0.04) add('block', x, 0, 0.15 + (i % 3) * 0.25, [0.3, high, 0.5]); if (!low && high > 0.6) add('crystal', x, high, 0.3, 0.2, [0.85, 0.97, 1]); }
    burstAt(to.x, low ? 0.4 : chest, span(t, 0.5, 0.92), low ? 0.7 : 1.1); glow(x0 + (to.x - x0) * k, 1, 1 - span(t, 0.7, 1));
  } else if (fx === 'spikes') {
    for (let i = 0; i < 13; i++) { const k = HOVER(span(t, 0.22 + rnd(i) * 0.12, 0.98)), a = i * 2.4, d = 0.2 + (i / 13) * 1.05; add('crystal', to.x + Math.cos(a) * d, 0, Math.sin(a) * d * 0.7 + 0.2, [0.34, (0.7 + rnd(i, 3) * 1.1) * Math.min(1, k * 1.6) * to.tall * 0.5, 0.34], tone, { yaw: i }); }
    glow(to.x, 0.8, HOVER(span(t, 0.2, 0.95)));
  } else if (fx === 'drain') {
    burstAt(to.x, chest, span(t, 0.3, 0.55), 0.8); for (let i = 0; i < 12; i++) { const k = span(t, 0.34 + i * 0.022, 0.72 + i * 0.022); if (k > 0 && k < 1) add('crystal', to.x + (from.x - to.x) * k, chest + (hand - chest) * k + HOVER(k) * (0.5 + rnd(i) * 0.7), (rnd(i, 2) - 0.5) * 0.7, 0.24, k > 0.6 ? TONES.soin : tone); } glow(from.x, hand, span(t, 0.5, 0.8) * (1 - span(t, 0.85, 1)));
  } else if (fx === 'smoke') {
    for (let i = 0; i < 18; i++) { const k = span(t, rnd(i) * 0.25, 0.6 + rnd(i) * 0.4), a = i * 2.4; add('rockA', from.x + Math.cos(a) * (0.3 + k * 0.9), 0.1 + rnd(i, 2) * from.tall * 0.8 + k * 0.4, Math.sin(a) * 0.6 + 0.3, 0.42 * HOVER(k), [0.6, 0.62, 0.7], { yaw: i }); }
  } else if (fx === 'shield') {
    const k = HOVER(span(t, 0.05, 0.98)); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28 + t * 1.6; for (const y of [0.25, 0.62]) add('block', from.x + Math.cos(a) * 0.95, from.tall * y, Math.sin(a) * 0.8, [0.4, 0.5 * k, 0.06], element ? tone : TONES.garde, { yaw: -a + 1.57 }); } light = { x: from.x, y: 1.2, z: 1.6, color: TONES.garde.map(v => v * k), radius: 5 };
  } else if (fx === 'heal' || fx === 'aura') {
    const color = fx === 'heal' ? TONES.soin : TONES.elan; for (let i = 0; i < 20; i++) { const k = span(t, rnd(i) * 0.4, 0.6 + rnd(i) * 0.4), a = i * 2.4; add('crystal', from.x + Math.cos(a) * 0.8, k * from.tall * 1.1, Math.sin(a) * 0.65, 0.22 * HOVER(k), color, { yaw: i + t * 3 }); } light = { x: from.x, y: 1.3, z: 1.6, color: color.map(v => v * HOVER(t)), radius: 5 };
  } else if (fx === 'seed') {
    const k = span(t, 0.18, 0.55); if (k > 0) add('crystal', x0 + (to.x - x0) * k, hand * (1 - k) + HOVER(k) * 1.4 + 0.05, 0.6, 0.34 * (1 + Math.sin(t * 24) * 0.15)); glow(x0 + (to.x - x0) * k, 0.6, 0.9);
  }
  return { parts, light };
}
