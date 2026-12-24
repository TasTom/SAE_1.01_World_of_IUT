// Small moving lights and flakes, drawn as points: each one lands on a single
// glyph. Layout per particle: x, y, z, r, g, b, class / 255.
import { CLS } from './materials.mjs';

const AIR = {
  fireflies: { count: 46, color: [0.85, 1, 0.45], cls: CLS.EMISSIVE, fall: 0, drift: 0.35, low: 0.4, high: 2.4, blink: true },
  snow: { count: 420, color: [0.86, 0.92, 1], cls: CLS.SNOW, fall: 1.1, drift: 0.5, low: 0, high: 7 },
  ash: { count: 160, color: [0.7, 0.55, 0.5], cls: CLS.SNOW, fall: 0.35, drift: 0.55, low: 0, high: 5 },
  spores: { count: 110, color: [0.65, 0.95, 0.85], cls: CLS.CRYSTAL, fall: -0.16, drift: 0.3, low: 0.2, high: 3.5, blink: true },
  // Red, orange and gold leaves that never stop coming down.
  leaves: { count: 150, colors: [[0.86, 0.25, 0.12], [0.95, 0.5, 0.14], [0.95, 0.74, 0.25], [0.6, 0.16, 0.2]], cls: CLS.SNOW, fall: 0.6, drift: 0.7, low: 0, high: 6 },
  bubbles: { count: 60, color: [0.6, 0.95, 1], cls: CLS.CRYSTAL, fall: -0.45, drift: 0.25, low: 0, high: 5 },
  // A shower that stopped between two instants: drops hang where they were.
  still: { count: 260, color: [0.72, 0.78, 0.95], cls: CLS.CRYSTAL, fall: 0, drift: 0, low: 0.2, high: 5, still: true },
  dust: { count: 40, color: [0.55, 0.55, 0.62], cls: CLS.SNOW, fall: 0.06, drift: 0.45, low: 0.2, high: 3 },
};
const SOURCES = {
  ember: { count: 16, color: [1, 0.55, 0.15], cls: CLS.EMISSIVE, rise: 1.5, spread: 0.5, life: 1.6 },
  smoke: { count: 14, color: [0.3, 0.32, 0.38], cls: CLS.SOIL, rise: 0.7, spread: 0.7, life: 3.4 },
  spark: { count: 14, color: [0.72, 0.55, 1], cls: CLS.CRYSTAL, rise: 1, spread: 1.3, life: 2 },
};

const fract = v => v - Math.floor(v);
const rnd = (i, k) => fract(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453);

export class Particles {
  reset(scene) {
    this.air = AIR[scene.air] || AIR.dust;
    this.emitters = scene.emitters;
    this.buffer = new Float32Array((this.air.count + 40 * 16) * 7);
    this.length = 0;
  }

  step(_delta, time, camera, halfX, halfZ, figures) {
    let at = 0;
    const out = this.buffer;
    const put = (x, y, z, color, cls, glow = 1) => {
      if (at + 7 > out.length) return;
      out[at++] = x; out[at++] = y; out[at++] = z;
      out[at++] = color[0] * glow; out[at++] = color[1] * glow; out[at++] = color[2] * glow;
      out[at++] = cls / 255;
    };
    const air = this.air;
    const spanX = halfX * 2 + 6, spanZ = halfZ * 2 + 6;
    for (let i = 0; i < air.count; i++) {
      // World anchored: particles wrap around the view instead of following it.
      const baseX = rnd(i, 1) * spanX + Math.sin(time * air.drift + i) * 0.8;
      const baseZ = rnd(i, 2) * spanZ + Math.cos(time * air.drift * 0.8 + i * 1.7) * 0.6;
      const x = camera.x - spanX / 2 + fract((baseX - camera.x) / spanX + 0.5) * spanX;
      const z = camera.z - spanZ / 2 + fract((baseZ - camera.z) / spanZ + 0.5) * spanZ;
      const rise = air.high - air.low;
      const y = air.low + fract(rnd(i, 3) - (time * air.fall) / rise + (air.fall || air.still ? 0 : Math.sin(time * 0.7 + i) * 0.06)) * rise;
      const glow = air.blink ? Math.max(0, Math.sin(time * 1.8 + i * 3.1)) : 1;
      if (glow > 0.15) put(x, y, z, air.colors ? air.colors[i % air.colors.length] : air.color, air.cls, glow);
    }
    const emit = (kind, x, y, z) => {
      const source = SOURCES[kind];
      if (!source || Math.abs(x - camera.x) > halfX + 2 || Math.abs(z - camera.z) > halfZ + 3) return;
      for (let i = 0; i < source.count; i++) {
        const age = fract(time / source.life + rnd(i, x + 7));
        const sway = Math.sin(time * 2 + i * 2.3) * source.spread * age;
        put(x + sway + (rnd(i, z) - 0.5) * source.spread * 0.5, y + age * source.rise * source.life, z + (rnd(i, x) - 0.5) * 0.4, source.color, source.cls, 1 - age * 0.7);
      }
    };
    for (const e of this.emitters) emit(e.type, e.x, e.y, e.z);
    for (const figure of figures) if (figure.look.emitter) emit(figure.look.emitter, figure.entity.x + 0.5, 0.7, figure.entity.y + 0.5);
    this.length = at;
  }

  data() { return this.buffer.subarray(0, this.length); }
}
