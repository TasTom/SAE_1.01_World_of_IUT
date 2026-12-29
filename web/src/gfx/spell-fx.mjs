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
  const parts = [], tone = TONES[element] || TONES.none, core = tone.map(v => Math.min(1, v * 0.45 + 0.55)), way = Math.sign(to.x - from.x) || 1;
  const add = (model, x, y, z, size, tint = tone, extra = {}) => { const s = Array.isArray(size) ? size : [size, size, size]; if (Math.max(...s) > 0.02) parts.push({ model, x, y, z, scale: s, yaw: 0, radius: 3, tint: [...tint, 1], cls: CLS.EMISSIVE, clip: 'idle', clipTime: 0, ...extra }); };
  // The matter of each element: flames rise, water beads, stones tumble, air cuts.
  const bit = (i, x, y, z, size, tint) => { const model = element === 'feu' ? 'flame' : element === 'terre' ? 'rockA' : element === 'eau' ? 'crystal' : 'block';
    add(model, x, y, z, element === 'air' ? [size * 2.1, size * 0.28, size * 0.36] : element === 'terre' ? size * 0.54 : size, tint, { yaw: i * 1.7 + t * 5 }); };
  const burstAt = (x, y, k, size = 1, many = 12) => {
    if (k <= 0 || k >= 1) return;
    if (k < 0.42) add('rockC', x, y, 0.28, 0.62 * size * (1 - k / 0.42), core, { flat: true });
    for (let i = 0; i < many; i++) { const a = i / many * 6.28 + rnd(i), d = size * (0.28 + k * (0.98 + rnd(i, 2))); bit(i, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, Math.sin(i * 2.4) * 0.5, 0.4 * (1 - k) * size, i % 3 === 0 ? core : tone); }
  };
  const ringAt = (x, k, maxR, tint = tone, count = 12, y = 0.06) => {
    if (k <= 0 || k >= 1) return;
    const r = 0.22 + (1 - (1 - k) ** 2) * maxR, thick = 0.14 * (1 - k);
    for (let i = 0; i < count; i++) { const a = i / count * 6.28 + k * 0.5; add('block', x + Math.cos(a) * r, y, Math.sin(a) * r * 0.65 + 0.12, [0.24 + 0.34 * (1 - k), Math.max(0.05, thick), 0.12], i % 2 ? tint : core, { yaw: -a + 1.57, flat: true }); }
  };
  const chest = to.tall * 0.55, hand = from.tall * 0.62, x0 = from.x + way * 0.7;
  let light = null;
  const glow = (x, y, k) => { light = { x, y, z: 1.6, color: tone.map(v => v * 1.75 * k), radius: 6.4 }; };

  if (fx === 'bolt') {
    const k = span(t, 0.2, 0.46), x = x0 + (to.x - x0) * k, y = hand + (chest - hand) * k + HOVER(k) * 0.35;
    if (t > 0.06 && k < 1) {
      const grow = span(t, 0.06, 0.2);
      // Elemental casting charge ring at caster's hand before launch
      if (t < 0.26) ringAt(x0, span(t, 0.04, 0.26), 0.72, core, 8, hand * 0.75);
      add('crystal', x, y - 0.15, 0.2, 0.52 * grow, core);
      add('block', x - way * 0.18, y, 0.18, [0.68 * grow, 0.18 * grow, 0.18 * grow], tone, { flat: true });
      for (let i = 1; i < 10; i++) if (k > i * 0.04) bit(i, x - way * i * 0.22, y + (rnd(i) - 0.5) * 0.32, 0.12, 0.36 - i * 0.032, i < 4 ? core : tone);
      glow(x, y, 1.18);
    }
    burstAt(to.x, chest, span(t, 0.46, 0.88), 1.08, 16);
    ringAt(to.x, span(t, 0.46, 0.90), 1.55, tone, 14);
    if (t >= 0.46) glow(to.x, chest, 1.32 * (1 - span(t, 0.46, 0.92)));
  } else if (fx === 'slash') {
    const gap = Math.min(0.14, 0.42 / hits);
    for (let n = 0; n < hits; n++) { const k = span(t, 0.26 + n * gap, 0.5 + n * gap); if (k <= 0 || k >= 1) continue;
      const turn = n % 2 ? -1 : 1, head = k * 1.5; for (let i = 0; i < 18; i++) { const u = i / 17; if (u > head || u < head - 0.82) continue; const a = -1.15 + u * 2.3; const r = to.tall * 0.45;
        const hot = u > head - 0.26;
        add('block', to.x - way * 1.05 + way * Math.cos(a) * r * 1.38, chest + turn * Math.sin(a) * r * 1.18 - 0.05, 0.75, [0.14 + 0.38 * HOVER(u), hot ? 0.24 : 0.16, 0.07], hot ? core : tone);
        if (element && i % 3 === 0) bit(i, to.x + way * (Math.cos(a) * r * 0.52 - 0.18), chest + turn * Math.sin(a) * r, 0.82, 0.32 * (1 - k)); }
      ringAt(to.x, span(k, 0.18, 0.98), 1.12, tone, 10, 0.05); }
    glow(to.x, chest, HOVER(span(t, 0.22, 0.58 + (hits - 1) * gap)) * 1.08);
  } else if (fx === 'rain') {
    for (let i = 0; i < 24; i++) { const k = span(t, 0.08 + rnd(i) * 0.28, 0.38 + rnd(i) * 0.34); if (k > 0 && k < 1) { const px = to.x + (rnd(i, 2) - 0.5) * 2.3 - way * (1 - k) * 1.15, py = to.tall * 1.62 * (1 - k) + 0.1, pz = (rnd(i, 3) - 0.5) * 1.3; bit(i, px, py, pz, 0.52, i % 3 === 0 ? core : tone); add('block', px, py + 0.26, pz, [0.1, 0.48, 0.1], core, { flat: true }); } }
    burstAt(to.x, 0.52, span(t, 0.48, 0.95), 1.18, 16);
    ringAt(to.x, span(t, 0.46, 0.96), 1.92, tone, 16);
    glow(to.x, chest, HOVER(span(t, 0.18, 0.95)) * 1.18);
  } else if (fx === 'burst') {
    const k = span(t, 0.28, 0.95);
    for (let i = 0; i < 32 && k > 0; i++) { const a = i * 2.4, d = 0.32 + rnd(i) * 1.48 * Math.min(1, k * 2), high = HOVER(clamp(k * 1.2 - rnd(i, 4) * 0.2)); bit(i, to.x + Math.cos(a) * d, k * to.tall * 1.22 * rnd(i, 2), Math.sin(a) * d * 0.62, 0.96 * high, i % 3 === 0 ? core : tone); }
    burstAt(to.x, chest, span(t, 0.36, 0.84), 1.62, 18);
    ringAt(to.x, span(t, 0.34, 0.94), 2.3, core, 18);
    glow(to.x, chest, 1.85 * HOVER(k));
  } else if (fx === 'gust') {
    const k = span(t, 0.2, 0.95); if (k > 0) for (let i = 0; i < 32; i++) { const u = i / 32, a = u * 14 + t * 16, r = (0.35 + u * 1.05) * Math.min(1, k * 3); add('block', to.x + Math.cos(a) * r, u * to.tall * 1.18, Math.sin(a) * r * 0.7, [0.46 * HOVER(k), 0.1, 0.1], i % 4 === 0 ? core : tone, { yaw: -a + 1.57 }); if (element === 'feu' && i % 3 === 0) add('flame', to.x + Math.cos(a) * r, u * to.tall, Math.sin(a) * r * 0.7, 0.36 * HOVER(k)); }
    ringAt(to.x, span(t, 0.24, 0.92), 1.55, core, 12);
    glow(to.x, chest, HOVER(k));
  } else if (fx === 'wave' || fx === 'mud') {
    const k = span(t, 0.12, 0.6), low = fx === 'mud'; for (let i = 0; i < 24; i++) { const u = i / 23, x = x0 + (to.x + way * 0.45 - x0) * u, d = Math.abs(u - k * 1.15), high = Math.max(0, 1 - d * 5) * (low ? 0.56 : 1.32) * (1 - span(t, 0.75, 0.98)); if (high > 0.04) { add('block', x, 0, 0.15 + (i % 3) * 0.25, [0.32, high, 0.52]); if (!low && high > 0.52) add('crystal', x, high, 0.3, 0.22, core); else if (low && high > 0.28) add('rockA', x, high * 0.85, 0.25, 0.18, tone); } }
    burstAt(to.x, low ? 0.42 : chest, span(t, 0.5, 0.92), low ? 0.78 : 1.15, 14);
    ringAt(to.x, span(t, 0.48, 0.94), low ? 1.25 : 1.65, low ? tone : core, 12);
    glow(x0 + (to.x - x0) * k, 1.05, 1.08 * (1 - span(t, 0.7, 1)));
  } else if (fx === 'spikes') {
    for (let i = 0; i < 14; i++) { const k = HOVER(span(t, 0.22 + rnd(i) * 0.12, 0.98)), a = i * 2.4, d = 0.2 + (i / 14) * 1.08, sh = (0.76 + rnd(i, 3) * 1.15) * Math.min(1, k * 1.6) * to.tall * 0.5; add('crystal', to.x + Math.cos(a) * d, 0, Math.sin(a) * d * 0.7 + 0.2, [0.36, sh, 0.36], i % 3 === 0 ? core : tone, { yaw: i }); }
    ringAt(to.x, span(t, 0.22, 0.8), 1.6, tone, 12);
    glow(to.x, 0.85, HOVER(span(t, 0.2, 0.95)));
  } else if (fx === 'drain') {
    burstAt(to.x, chest, span(t, 0.3, 0.55), 0.85);
    for (let i = 0; i < 14; i++) { const k = span(t, 0.34 + i * 0.02, 0.72 + i * 0.02); if (k > 0 && k < 1) add('crystal', to.x + (from.x - to.x) * k, chest + (hand - chest) * k + HOVER(k) * (0.5 + rnd(i) * 0.7), (rnd(i, 2) - 0.5) * 0.7, 0.26, k > 0.58 ? TONES.soin : i % 2 ? tone : core); }
    ringAt(from.x, span(t, 0.6, 0.96), 1.1, TONES.soin, 10);
    glow(from.x, hand, span(t, 0.5, 0.8) * (1 - span(t, 0.85, 1)));
  } else if (fx === 'smoke') {
    for (let i = 0; i < 20; i++) { const k = span(t, rnd(i) * 0.24, 0.6 + rnd(i) * 0.4), a = i * 2.4; add('rockA', from.x + Math.cos(a) * (0.28 + k * 0.95), 0.1 + rnd(i, 2) * from.tall * 0.82 + k * 0.42, Math.sin(a) * 0.62 + 0.3, 0.46 * HOVER(k), i % 3 === 0 ? [0.76, 0.78, 0.86] : [0.48, 0.5, 0.58], { yaw: i }); }
  } else if (fx === 'shield') {
    const k = HOVER(span(t, 0.05, 0.98)), ward = element ? tone : TONES.garde;
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28 + t * 1.6; for (const y of [0.25, 0.62]) add('block', from.x + Math.cos(a) * 0.95, from.tall * y, Math.sin(a) * 0.8, [0.42, 0.52 * k, 0.07], i % 2 ? ward : core, { yaw: -a + 1.57 }); }
    ringAt(from.x, span(t, 0.06, 0.92), 1.25, ward, 12);
    light = { x: from.x, y: 1.2, z: 1.6, color: TONES.garde.map(v => v * k * 1.15), radius: 5.5 };
  } else if (fx === 'heal' || fx === 'aura') {
    const color = fx === 'heal' ? TONES.soin : TONES.elan, bright = color.map(v => Math.min(1, v * 0.5 + 0.5));
    for (let i = 0; i < 22; i++) { const k = span(t, rnd(i) * 0.38, 0.58 + rnd(i) * 0.4), a = i * 2.4 + t * 1.4; add('crystal', from.x + Math.cos(a) * 0.82, k * from.tall * 1.12, Math.sin(a) * 0.65, 0.24 * HOVER(k), i % 3 === 0 ? bright : color, { yaw: i + t * 3 }); }
    ringAt(from.x, span(t, 0.08, 0.92), 1.35, color, 12);
    light = { x: from.x, y: 1.3, z: 1.6, color: color.map(v => v * HOVER(t) * 1.15), radius: 5.5 };
  } else if (fx === 'seed') {
    const k = span(t, 0.18, 0.55);
    if (k > 0) {
      const sx = x0 + (to.x - x0) * k, sy = hand * (1 - k) + HOVER(k) * 1.4 + 0.05;
      add('crystal', sx, sy, 0.6, 0.38 * (1 + Math.sin(t * 24) * 0.15), core);
      for (let i = 1; i < 5; i++) if (k > i * 0.08) { const tk = k - i * 0.06; add('crystal', x0 + (to.x - x0) * tk, hand * (1 - tk) + HOVER(tk) * 1.4 + 0.05, 0.55, 0.16 * (1 - i * 0.18), tone); }
      glow(sx, Math.max(0.6, sy), 0.95);
    }
    ringAt(to.x, span(t, 0.55, 0.95), 1.1, tone, 10);
  }
  return { parts, light };
}
