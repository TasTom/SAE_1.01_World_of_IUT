// Stage pieces for Le Pays ou tout le monde gagne (zone 27): a four-way first-place
// podium, giant golden trophy cups, loaded six-only dice, a spinning carnival tombola
// wheel, festive sagging bunting, pleated winner rosettes and standing skittles with
// a bowling ball stopped short. Coordinates stay strictly inside Int16 bounds (1/6000).
import { sculpture } from './clairval.mjs';
import { CLS } from './materials.mjs';

const { sin, cos, PI } = Math, T = 2 * PI;
const W = CLS.WOOD, M = CLS.METAL, S = CLS.STONE, B = CLS.CLOTH, N = CLS.SNOW;

const shade = (c, k) => c.map(v => Math.max(0, Math.min(255, Math.round(v * k))));
const red = [218, 68, 56], gold = [252, 202, 76], cream = [250, 238, 204],
  green = [102, 168, 86], plum = [158, 76, 132], blue = [76, 132, 194],
  oak = [168, 108, 62], walnut = [106, 66, 40], ink = [52, 36, 40],
  stone = [156, 132, 114],
  flags = [red, gold, cream, green, plum];

function post(g, x, z, y, h, r, s, c, k = W, n = 10) {
  g.limb([x, y, z], [x, y + h, z], r, s, c, k, n);
}
function sphere(g, x, y, z, rx, ry, rz, c, k = B, rings = 4, segs = 8) {
  const pt = (i, j) => {
    const phi = PI * i / rings - PI / 2;
    const th = T * j / segs;
    return [x + rx * cos(phi) * cos(th), y + ry * sin(phi), z + rz * cos(phi) * sin(th)];
  };
  for (let i = 0; i < rings; i++) {
    const f = 0.8 + 0.24 * ((i + 0.5) / rings);
    for (let j = 0; j < segs; j++) {
      const a = pt(i, j), b = pt(i, j + 1), cc = pt(i + 1, j + 1), d = pt(i + 1, j);
      const col = shade(c, f * (0.92 + 0.12 * sin(j * 1.9)));
      if (i === 0) g.tri(a, cc, d, col, k);
      else if (i === rings - 1) g.tri(a, b, d, col, k);
      else g.quad(a, b, cc, d, col, k);
    }
  }
}
function disc(g, x, y, z, r, d, c, k = M, n = 12) {
  g.limb([x, y, z], [x, y, z + d], r, r, c, k, n);
}
function rosette(g, x, y, z, r, c) {
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * T;
    sphere(g, x + cos(a) * r * 0.72, y + sin(a) * r * 0.72, z,
      r * 0.34, r * 0.34, r * 0.16, shade(c, i % 2 ? 1.12 : 0.86), B, 3, 6);
  }
  disc(g, x, y, z + r * 0.08, r * 0.46, r * 0.14, cream, N, 10);
  disc(g, x, y, z + r * 0.2, r * 0.24, r * 0.1, gold, M, 9);
  for (const s of [-1, 1]) {
    g.box(x + s * r * 0.32, y - r * 1.05, z - r * 0.06, r * 0.36, r * 1.18, r * 0.1, shade(c, s < 0 ? 1 : 0.84), B);
    g.tri([x + s * r * 0.14, y - r * 1.64, z - r * 0.02], [x + s * r * 0.5, y - r * 1.64, z - r * 0.02],
      [x + s * r * 0.32, y - r * 1.38, z - r * 0.02], shade(c, 0.72), B);
  }
}

// 1. Four-block podium where every single step is first place, crowned in gold.
function podium(g) {
  const cols = [red, green, plum, blue];
  const heights = [1.56, 1.66, 1.52, 1.62];
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 1.04;
    const h = heights[i];
    g.box(x, h * 0.5, 0, 0.98, h, 1.08, cols[i], W);
    g.box(x, h + 0.08, 0, 1.04, 0.16, 1.16, gold, M);
    // Bold crisp ivory "1" on front face AND top cap so it reads clearly at 50-degree pitch.
    g.box(x, h * 0.52, 0.56, 0.16, h * 0.54, 0.06, cream, N);
    g.box(x - 0.1, h * 0.7, 0.56, 0.2, 0.12, 0.06, cream, N);
    g.box(x, h * 0.26, 0.56, 0.42, 0.11, 0.06, cream, N);
    g.box(x, h + 0.17, 0, 0.18, 0.05, 0.54, cream, N);
    g.box(x - 0.1, h + 0.17, -0.16, 0.2, 0.05, 0.14, cream, N);
    g.box(x, h + 0.17, 0.26, 0.42, 0.05, 0.12, cream, N);
  }
}

// 2. Giant golden trophy cup taller than a child, twin handles & crimson winner rosette.
function bigcup(g) {
  g.box(0, 0.22, 0, 1.46, 0.44, 1.16, walnut, W);
  g.box(0, 0.24, 0.6, 0.86, 0.22, 0.06, cream, N);
  post(g, 0, 0, 0.42, 0.74, 0.28, 0.22, gold, M, 12);
  sphere(g, 0, 0.78, 0, 0.34, 0.2, 0.34, shade(gold, 1.12), M, 3, 10);
  // Broad rounded chalice bowl with bright flared gold lip.
  sphere(g, 0, 1.66, 0, 0.9, 0.7, 0.8, gold, M, 4, 12);
  post(g, 0, 0, 1.66, 1.24, 0.84, 0.92, shade(gold, 1.04), M, 14);
  post(g, 0, 0, 2.84, 0.18, 1.02, 1.06, shade(gold, 1.16), M, 14);
  // Dark shadowed cup hollow visible from high pitch.
  post(g, 0, 0, 2.98, 0.04, 0.78, 0.78, shade(walnut, 0.68), M, 12);
  // Twin curved golden handles.
  for (const s of [-1, 1]) {
    g.limb([s * 0.86, 2.66, 0], [s * 1.28, 2.48, 0], 0.11, 0.11, gold, M, 6);
    g.limb([s * 1.28, 2.48, 0], [s * 1.26, 1.76, 0], 0.11, 0.1, gold, M, 6);
    g.limb([s * 1.26, 1.76, 0], [s * 0.74, 1.56, 0], 0.1, 0.09, shade(gold, 0.92), M, 6);
  }
  rosette(g, 1.16, 2.1, 0.22, 0.42, red);
}

// 3. Giant loaded ivory die showing six pips on both front and top faces.
function bigdie(g) {
  const s = 1.92;
  g.box(0, s * 0.5, 0, s, s, s * 0.94, cream, N);
  g.box(0, s + 0.03, 0, s * 0.92, 0.08, s * 0.86, shade(cream, 1.06), N);
  // Six bold ink pips on the top face.
  for (const sx of [-0.52, 0.52]) {
    for (const sz of [-0.48, 0, 0.48]) {
      sphere(g, sx, s + 0.08, sz, 0.17, 0.06, 0.17, ink, S, 2, 7);
    }
  }
  // Six bold ink pips on the front (+z) face.
  for (const sx of [-0.52, 0.52]) {
    for (const sy of [0.46, 0.98, 1.5]) {
      sphere(g, sx, sy, s * 0.48, 0.17, 0.17, 0.06, ink, S, 2, 7);
    }
  }
  // Subtle crimson border pip accent on sides.
  for (const sSide of [-1, 1]) {
    sphere(g, sSide * s * 0.51, s * 0.52, 0, 0.06, 0.2, 0.2, red, B, 2, 6);
  }
}

// 4. Carnival lottery wheel stand with spinning 12-slice red/cream wheel.
function tombola(g) {
  for (const s of [-1, 1]) {
    g.box(s * 0.78, 0.1, -0.18, 0.36, 0.2, 1.38, walnut, W);
    g.limb([s * 0.78, 0.14, 0.28], [s * 0.78, 2.74, -0.18], 0.12, 0.11, oak, W, 6);
    g.limb([s * 0.78, 0.14, -0.66], [s * 0.78, 2.74, -0.18], 0.11, 0.1, walnut, W, 6);
  }
  g.box(0, 0.98, -0.18, 1.66, 0.18, 0.24, oak, W);
  // Top axle bracket & plum rubber flapper clapper.
  g.box(0, 4.18, 0.12, 0.26, 0.46, 0.2, plum, B);
  g.box(0, 4.44, 0.06, 0.18, 0.26, 0.18, oak, W);
}
// Animated child wheel rotating continuously around the Z axis.
function tombolawheel(g) {
  const r = 1.36;
  disc(g, 0, 0, -0.12, r + 0.08, 0.14, walnut, W, 18);
  for (let i = 0; i < 12; i++) {
    const a0 = i / 12 * T, a1 = (i + 1) / 12 * T;
    const c = i % 2 ? cream : (i % 4 === 0 ? red : gold);
    g.tri([0, 0, 0.04], [cos(a0) * r, sin(a0) * r, 0.04], [cos(a1) * r, sin(a1) * r, 0.04], c, B);
    g.tri([0, 0, -0.12], [cos(a1) * r, sin(a1) * r, -0.12], [cos(a0) * r, sin(a0) * r, -0.12], shade(c, 0.8), B);
    // Gleaming brass peg around the wheel rim.
    const px = cos(a0) * (r + 0.03), py = sin(a0) * (r + 0.03);
    sphere(g, px, py, 0.12, 0.1, 0.1, 0.1, i % 2 ? gold : oak, M, 2, 6);
  }
  disc(g, 0, 0, 0.04, 0.34, 0.14, gold, M, 12);
}

// 5. Twin festival poles carrying sagging triangular pennants (animated sway).
function bunting(g) {
  for (const s of [-1, 1]) {
    sphere(g, s * 2.24, 0.14, 0, 0.34, 0.18, 0.3, stone, S, 3, 7);
    post(g, s * 2.24, 0, 0.02, 3.16, 0.11, 0.095, oak, W, 8);
    sphere(g, s * 2.24, 3.24, 0, 0.22, 0.22, 0.22, gold, M, 3, 8);
  }
}
function buntingflags(g) {
  const n = 13;
  for (let i = 0; i < n; i++) {
    const u0 = i / n, u1 = (i + 1) / n, um = (u0 + u1) * 0.5;
    const pt = u => [(u - 0.5) * 4.44, 0.5 - sin(u * PI) * 0.56, 0.04];
    const a = pt(u0), b = pt(u1), m = pt(um);
    g.limb(a, b, 0.028, 0.028, oak, W, 4);
    const col = flags[i % flags.length];
    g.tri([m[0] - 0.16, m[1], 0.06], [m[0] + 0.16, m[1], 0.06], [m[0], m[1] - 0.56, 0.08], col, B);
  }
}

// 6. Giant rosette on a post surrounded by fallen festival confetti petals.
function rosettepost(g) {
  sphere(g, 0, 0.16, -0.06, 0.46, 0.2, 0.38, stone, S, 3, 8);
  post(g, 0, -0.08, 0.02, 3.04, 0.12, 0.1, oak, W, 8);
  rosette(g, 0, 3.18, 0.08, 0.68, red);
  // Scattered bright confetti petals around the base.
  for (const [x, z, c] of [[-0.64, 0.42, gold], [0.58, 0.38, plum], [-0.28, 0.64, green], [0.36, -0.34, cream]]) {
    sphere(g, x, 0.04, z, 0.16, 0.04, 0.14, c, B, 2, 5);
  }
}

// 7. Three cream bowling skittles with red stripes & a blue bowling ball stopped short.
function skittles(g) {
  const pin = (x, z, s = 1) => {
    sphere(g, x, 0.46 * s, z, 0.3 * s, 0.48 * s, 0.3 * s, cream, W, 4, 9);
    post(g, x, z, 0.72 * s, 0.56 * s, 0.2 * s, 0.15 * s, cream, W, 9);
    post(g, x, z, 0.96 * s, 0.11 * s, 0.2 * s, 0.19 * s, red, B, 9);
    post(g, x, z, 1.12 * s, 0.09 * s, 0.19 * s, 0.18 * s, red, B, 9);
    sphere(g, x, 1.44 * s, z, 0.22 * s, 0.24 * s, 0.22 * s, cream, W, 3, 8);
  };
  pin(-0.84, 0.04, 0.94);
  pin(0, -0.32, 1.08);
  pin(0.84, 0.08, 0.96);
  // Glossy blue bowling ball stopped short before reaching the pins.
  sphere(g, 0.92, 0.38, 0.68, 0.38, 0.38, 0.38, blue, W, 4, 10);
  for (const [dx, dy, dz] of [[-0.08, 0.66, 0.88], [0.08, 0.66, 0.88], [0.0, 0.72, 0.76]]) {
    sphere(g, 0.92 + dx, dy, dz, 0.06, 0.05, 0.05, ink, S, 2, 5);
  }
}

const meshes = {
  podium, bigcup, bigdie, tombola, tombolawheel,
  bunting, buntingflags, rosettepost, skittles,
};
// Warm golden fairground afternoon haze.
const bank = [0.95, 0.85, 0.62, 0.1];
const townBank = [0.95, 0.85, 0.62, 0.05];
const trophy = [1.0, 0.82, 0.38];

function buildChampion(base, area, ground, lib, entities, town = false) {
  if (!base || base.horizon || !lib?.models || !area.blocked) return base;
  const removed = new Set(), statics = [], lights = [];
  const occupied = new Set([...area.entities, ...entities, ...(area.doors || [])].map(e => e.y * area.width + e.x));
  for (const f of area.flora || []) {
    if (!Object.hasOwn(meshes, f.model) || f.model === 'tombolawheel' || f.model === 'buntingflags') continue;
    if (!f.cells?.length || f.cells.some(([i, j]) => !area.blocked[j]?.[i] || occupied.has(j * area.width + i))) continue;
    const { x, z, tall, wide } = f, y = ground.heightAt(x, z);
    removed.add(f);
    const scale = ({
      podium: wide / 4.35,
      bigcup: tall / 3.55,
      bigdie: Math.min(wide, tall) / 2.25,
      tombola: tall / 4.25,
      bunting: wide / 4.75,
      rosettepost: tall / 3.85,
      skittles: wide / 3.15,
    })[f.model] ?? 1;
    const put = (name, h = 0, d = 0, opts = {}, dx = 0) => {
      const model = 'champion:' + name;
      if (!lib.models.has(model)) lib.models.set(model, sculpture(meshes[name]));
      const part = { model, x: x + dx * scale, y: y + h * scale, z: z + d * scale, scale, yaw: 0, radius: 6, ...opts };
      statics.push(part);
      return part;
    };
    const body = put(f.model);
    function glowAt(dx, h, d, r, color = trophy, power = 0.78) {
      const site = { x: x + dx * scale, y: y + h * scale, z: z + d * scale, r, color };
      (body.halos ??= []).push(site);
      if (power) lights.push({ x: site.x, y: site.y, z: site.z, radius: r, color: color.map(v => v * power) });
    }
    switch (f.model) {
      case 'tombola':
        put('tombolawheel', 2.66, 0.14, { turning: true, phase: x * 0.37 + z * 0.21 });
        glowAt(0, 2.66, 0.32, 4.65, trophy, 0.85);
        break;
      case 'bigcup':
        glowAt(0, 2.1, 0.2, 3.9, trophy, 0.72);
        break;
      case 'bunting':
        put('buntingflags', 2.64, 0, { swayYaw: true, phase: x * 0.29 + z * 0.17 });
        if (town) glowAt(0, 2.55, 0.25, 4.2, trophy, 0.48);
        break;
      case 'podium':
        if (town) glowAt(0, 1.9, 0.55, 4.4, trophy, 0.58);
        break;
      case 'rosettepost':
        if (town) glowAt(0, 2.8, 0.25, 3.4, trophy, 0.48);
        break;
    }
  }
  const retain = o => !removed.has(o.propOrigin);
  return {
    ...base,
    statics: base.statics.filter(retain).concat(statics),
    lights: (base.lights || []).filter(retain).concat(lights),
    horizon: { zone: 27, bank: town ? townBank : bank },
  };
}
export function championScene(base, area, ground, lib, entities = []) {
  return area?.id === 'bravo.wild' ? buildChampion(base, area, ground, lib, entities, false) : base;
}
export function championTownScene(base, area, ground, lib, entities = []) {
  return area?.id === 'bravo.town' ? buildChampion(base, area, ground, lib, entities, true) : base;
}
