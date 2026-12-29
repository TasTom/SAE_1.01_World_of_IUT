// Dedicated combat ASCII particle stream and tactile impact choreography for StageView.
// Pure math & deterministic particle layout (7 floats per point: x, y, z, r, g, b, cls / 255)
// matching Renderer.draw({ particles }) without allocating per frame.
import { CLS } from './materials.mjs';
import { TONES, FX_LANDS, FX_SECONDS } from './spell-fx.mjs';

const { sin, cos, PI, exp, abs, max, min } = Math;
const fract = v => v - Math.floor(v);
const rnd = (i, k = 1) => fract(sin(i * 127.1 + k * 311.7) * 43758.5453);
const clamp = (v, lo = 0, hi = 1) => max(lo, min(hi, v));
const span = (t, a, b) => clamp((t - a) / (b - a));

export const ELEMENT_PALETTES = Object.freeze({
  feu:   { core: [1.0, 0.88, 0.52], mid: [1.0, 0.48, 0.14], cls: CLS.EMISSIVE },
  eau:   { core: [0.82, 0.96, 1.0], mid: [0.28, 0.68, 1.0], cls: CLS.CRYSTAL },
  terre: { core: [0.95, 0.84, 0.52], mid: [0.72, 0.56, 0.24], cls: CLS.SNOW },
  air:   { core: [0.92, 1.0, 0.96], mid: [0.58, 0.96, 0.84], cls: CLS.EMISSIVE },
  soin:  { core: [0.86, 1.0, 0.88], mid: [0.42, 0.98, 0.54], cls: CLS.EMISSIVE },
  garde: { core: [0.82, 0.92, 1.0], mid: [0.42, 0.74, 1.0], cls: CLS.CRYSTAL },
  elan:  { core: [1.0, 0.96, 0.72], mid: [1.0, 0.80, 0.30], cls: CLS.EMISSIVE },
  none:  { core: [1.0, 0.96, 0.86], mid: [0.94, 0.84, 0.64], cls: CLS.EMISSIVE },
});

const BIOME_MOTES = {
  volcanic: { count: 28, color: [1.0, 0.48, 0.14], cls: CLS.EMISSIVE, rise: 0.75, drift: 0.55 },
  snow:     { count: 32, color: [0.82, 0.90, 1.0], cls: CLS.SNOW,     rise: -0.55, drift: 0.45 },
  marsh:    { count: 22, color: [0.56, 0.92, 0.78], cls: CLS.CRYSTAL, rise: 0.18, drift: 0.32 },
  darkwood: { count: 24, color: [0.78, 0.96, 0.46], cls: CLS.EMISSIVE, rise: 0.14, drift: 0.36 },
  crystal:  { count: 26, color: [0.76, 0.62, 1.0], cls: CLS.CRYSTAL,  rise: 0.24, drift: 0.38 },
  coast:    { count: 20, color: [0.68, 0.90, 1.0], cls: CLS.CRYSTAL,  rise: 0.12, drift: 0.52 },
  desert:   { count: 22, color: [0.94, 0.80, 0.52], cls: CLS.SNOW,    rise: 0.08, drift: 0.65 },
  default:  { count: 16, color: [0.86, 0.82, 0.68], cls: CLS.SNOW,    rise: 0.10, drift: 0.28 },
};

/**
 * Computes damped micro camera shake and brief impact hit-stop for combat hits.
 * Respects reduced motion strictly (always returns zeroed impulse when !motion).
 */
export function impactShake(impacts, time, motion) {
  if (!motion || !impacts?.length) return { x: 0, y: 0, freeze: false };
  let sx = 0, sy = 0, freeze = false;
  for (const hit of impacts) {
    const age = time - hit.at;
    if (age < 0 || age > 0.32) continue;
    const heavy = hit.crit || hit.weak || hit.heavy;
    if (heavy && age < 0.045) freeze = true;
    const amp = hit.crit ? 0.145 : hit.weak ? 0.115 : hit.heavy ? 0.10 : hit.physical ? 0.065 : 0.055;
    const env = exp(-age * 13.5);
    const dir = hit.side === 'hero' ? -1 : 1;
    sx += dir * amp * env * cos(age * 58.0);
    sy += amp * 0.58 * env * sin(age * 74.0 + 0.6);
  }
  return {
    x: clamp(sx, -0.18, 0.18),
    y: clamp(sy, -0.10, 0.10),
    freeze,
  };
}

export class CombatParticles {
  constructor(capacity = 520) {
    this.buffer = new Float32Array(capacity * 7);
    this.length = 0;
  }

  step({ time = 0, biome = 'meadow', indoor = false, hall = false, motion = true, effects = [], impacts = [], stand }) {
    const out = this.buffer;
    let at = 0;
    const put = (x, y, z, color, cls, glow = 1) => {
      if (at + 7 > out.length || glow <= 0.05) return;
      out[at++] = x;
      out[at++] = max(0.04, y);
      out[at++] = z;
      out[at++] = min(1.35, color[0] * glow);
      out[at++] = min(1.35, color[1] * glow);
      out[at++] = min(1.35, color[2] * glow);
      out[at++] = cls / 255;
    };

    const t = motion ? time : 0;

    // 1. Subtle ambient arena motes (brazier embers in halls, biome motes outdoors)
    const mote = hall ? BIOME_MOTES.volcanic : indoor ? BIOME_MOTES.default : (BIOME_MOTES[biome] || BIOME_MOTES.default);
    const ambientCount = indoor ? 10 : mote.count;
    for (let i = 0; i < ambientCount; i++) {
      const spanX = 11.5;
      const baseX = (rnd(i, 1) - 0.5) * spanX + sin(t * mote.drift + i * 1.3) * 0.65;
      const y = 0.25 + fract(rnd(i, 2) + t * mote.rise * 0.22) * 3.6;
      const z = -2.8 + rnd(i, 3) * 4.4;
      const pulse = 0.35 + 0.55 * (0.5 + 0.5 * sin(t * 2.1 + i * 2.7));
      put(baseX, y, z, mote.color, mote.cls, pulse * (hall ? 0.85 : 0.68));
    }

    // 2. Active elemental spell particle ribbons & bursts
    if (stand && effects?.length) {
      for (const one of effects) {
        const age = time - one.at;
        if (age < 0 || age > FX_SECONDS) continue;
        const from = stand(one.from), to = stand(one.to);
        if (!from || !to) continue;
        const pal = ELEMENT_PALETTES[one.element] || ELEMENT_PALETTES[one.fx === 'heal' ? 'soin' : one.fx === 'shield' ? 'garde' : one.fx === 'aura' ? 'elan' : 'none'];
        const tone = TONES[one.element] || pal.mid;
        const way = Math.sign(to.x - from.x) || 1;
        const hand = (from.tall || 2.1) * 0.60;
        const chest = (to.tall || 2.1) * 0.54;
        const lands = FX_LANDS[one.fx] || 0.42;

        if (one.fx === 'bolt' || one.fx === 'seed') {
          const k = span(age, 0.14, lands);
          if (k > 0 && k < 1) {
            for (let i = 0; i < 18; i++) {
              const u = clamp(k - i * 0.028);
              if (u <= 0) continue;
              const px = from.x + way * 0.6 + (to.x - from.x - way * 0.6) * u;
              const py = hand + (chest - hand) * u + sin(u * PI) * (one.fx === 'seed' ? 1.35 : 0.38) + (rnd(i, 9) - 0.5) * 0.28;
              const pz = from.z + (to.z - from.z) * u + (rnd(i, 10) - 0.5) * 0.34;
              put(px, py, pz, i < 5 ? pal.core : tone, pal.cls, (1 - i / 20) * 1.15);
            }
          }
        } else if (one.fx === 'slash') {
          const k = span(age, 0.22, 0.62);
          if (k > 0 && k < 1) {
            for (let i = 0; i < 20; i++) {
              const a = -1.25 + (i / 19) * 2.5;
              const r = (to.tall || 2.0) * (0.44 + k * 0.35);
              const px = to.x - way * 0.35 + way * cos(a) * r;
              const py = chest + sin(a) * r * 0.95;
              const pz = to.z + 0.55 + (rnd(i, 12) - 0.5) * 0.25;
              put(px, py, pz, i % 3 === 0 ? pal.core : tone, pal.cls, (1 - k) * 1.25);
            }
          }
        } else if (one.fx === 'rain') {
          for (let i = 0; i < 28; i++) {
            const k = span(age, 0.06 + rnd(i, 1) * 0.34, 0.42 + rnd(i, 1) * 0.38);
            if (k <= 0 || k >= 1) continue;
            const px = to.x + (rnd(i, 2) - 0.5) * 2.4 - way * (1 - k) * 0.9;
            const py = (to.tall || 2.2) * 1.65 * (1 - k) + 0.12;
            const pz = to.z + (rnd(i, 3) - 0.5) * 1.3;
            put(px, py, pz, i % 3 === 0 ? pal.core : tone, pal.cls, 1.15 * (1 - k * 0.35));
          }
        } else if (one.fx === 'burst' || one.fx === 'spikes') {
          const k = span(age, 0.20, 0.92);
          if (k > 0 && k < 1) {
            for (let i = 0; i < 34; i++) {
              const a = i * 2.39996 + t * 2.2;
              const dist = 0.25 + k * (1.1 + rnd(i, 4) * 0.95);
              const py = one.fx === 'spikes' ? (0.15 + sin(k * PI) * (0.8 + rnd(i, 5) * 1.2)) : (chest + sin(a * 1.7) * dist * 0.72 + k * 0.55);
              put(to.x + cos(a) * dist, py, to.z + sin(a) * dist * 0.55, i % 3 === 0 ? pal.core : tone, pal.cls, (1 - k) * 1.22);
            }
          }
        } else if (one.fx === 'gust' || one.fx === 'wave' || one.fx === 'mud') {
          const k = span(age, 0.12, 0.88);
          if (k > 0 && k < 1) {
            for (let i = 0; i < 28; i++) {
              const u = i / 28;
              const a = u * 12.5 + age * 14;
              const px = one.fx === 'gust' ? to.x + cos(a) * (0.35 + u * 1.0) : from.x + (to.x - from.x) * clamp(k * 1.25 - u * 0.35);
              const py = one.fx === 'gust' ? u * (to.tall || 2.1) * 1.2 : 0.2 + sin(u * PI) * (one.fx === 'mud' ? 0.65 : 1.35) + (rnd(i, 6) - 0.5) * 0.25;
              const pz = to.z + sin(a) * 0.65;
              put(px, py, pz, i % 4 === 0 ? pal.core : tone, pal.cls, sin(k * PI) * 1.18);
            }
          }
        } else if (one.fx === 'heal' || one.fx === 'aura' || one.fx === 'shield' || one.fx === 'drain') {
          const k = span(age, 0.08, 0.94);
          const anchor = one.fx === 'drain' && k < 0.5 ? to : from;
          if (k > 0 && k < 1) {
            for (let i = 0; i < 26; i++) {
              const a = (i / 26) * PI * 2 + age * (one.fx === 'shield' ? 2.4 : 4.2);
              const r = one.fx === 'shield' ? 0.92 : 0.42 + rnd(i, 7) * 0.58;
              const py = fract(rnd(i, 8) + age * 1.15) * (anchor.tall || 2.1) * 1.12;
              put(anchor.x + cos(a) * r, py, anchor.z + sin(a) * r * 0.65, i % 3 === 0 ? pal.core : pal.mid, pal.cls, sin(k * PI) * 1.16);
            }
          }
        }
      }
    }

    // 3. Radial impact spark bursts when blows land
    if (stand && impacts?.length) {
      for (const hit of impacts) {
        const age = time - hit.at;
        if (age < 0 || age > 0.52) continue;
        const target = stand(hit.side);
        if (!target) continue;
        const k = age / 0.52;
        const pal = ELEMENT_PALETTES[hit.element] || ELEMENT_PALETTES.none;
        const count = hit.crit ? 34 : hit.weak ? 28 : 16;
        const cy = (target.tall || 2.1) * 0.54;
        for (let i = 0; i < count; i++) {
          const a = (i / count) * PI * 2 + rnd(i, 17) * 0.45;
          const speed = (hit.crit ? 1.85 : hit.weak ? 1.55 : 1.15) * (0.55 + rnd(i, 18) * 0.75);
          const px = target.x + cos(a) * speed * k;
          const py = cy + sin(a) * speed * 0.78 * k - k * k * 0.48;
          const pz = target.z + 0.35 + (rnd(i, 19) - 0.5) * 0.7 * k;
          const col = (hit.crit || hit.weak) && i % 2 === 0 ? [1.0, 0.92, 0.55] : (i % 3 === 0 ? pal.core : pal.mid);
          put(px, py, pz, col, CLS.EMISSIVE, (1 - k) * (hit.crit ? 1.32 : 1.15));
        }
      }
    }

    this.length = at;
  }

  data() {
    return this.length ? this.buffer.subarray(0, this.length) : null;
  }
}
