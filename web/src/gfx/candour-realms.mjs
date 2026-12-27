// Stage pieces for Le Pays où l'on ne ment plus (zone 32):
// red-and-linen apple stalls with candid chalk slates, pitched noticeboards
// packed with blunt pinned notes, tall silver standing mirrors (and veiled ones
// draped in tied dust sheets), razor-clipped low boxwood hedges, and plain
// stone-legged benches. Local coordinates fit Int16 bounds (quantum 1/6000).
import { sculpture } from './clairval.mjs';
import { CLS } from './materials.mjs';

const { sin, cos, PI } = Math, T = 2 * PI;
const W = CLS.WOOD, M = CLS.METAL, S = CLS.STONE, B = CLS.CLOTH,
  N = CLS.SNOW, C = CLS.CRYSTAL, G = CLS.GRASS;

const shade = (c, k) => c.map(v => Math.max(0, Math.min(255, Math.round(v * k))));
const oak = [173, 120, 72], pale = [219, 173, 117], walnut = [116, 78, 46],
  paper = [250, 242, 217], linen = [242, 245, 247], red = [214, 56, 51],
  silver = [174, 214, 247], gold = [238, 190, 82], slate = [48, 64, 76],
  ink = [46, 41, 61], leaf = [82, 143, 71], stone = [168, 168, 178],
  cord = [158, 128, 107],
  fruits = [[219, 51, 46], [168, 194, 61], [230, 117, 51]];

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
      const col = shade(c, f * (0.93 + 0.1 * sin(j * 1.9)));
      if (i === 0) g.tri(a, cc, d, col, k);
      else if (i === rings - 1) g.tri(a, b, d, col, k);
      else g.quad(a, b, cc, d, col, k);
    }
  }
}

// 1. Striped-awning orchard stall displaying honest red/green/amber apples & slate sign.
function applestall(g) {
  const w = 2.94, h = 2.38, y = 0.82;
  for (const s of [-1, 1]) {
    g.box(s * w * 0.46, h * 0.52, -0.52, 0.16, h * 1.04, 0.16, walnut, W);
    g.box(s * w * 0.46, h * 0.41, 0.52, 0.16, h * 0.82, 0.16, walnut, W);
  }
  // Counter deck and pale planked front apron.
  g.box(0, y, 0, w, 0.18, 1.24, oak, W);
  g.box(0, y * 0.5, 0.58, w * 0.94, y * 0.68, 0.1, shade(pale, 0.88), W);
  // Three sloped rows of plump apples.
  for (let r = 0; r < 3; r++) {
    for (let i = 0; i < 7; i++) {
      const col = fruits[i < 4 ? 0 : i < 6 ? 1 : 2];
      const ax = (i - 3) * 0.36 + (r % 2) * 0.08;
      const az = (r - 1) * 0.3;
      const ay = y + 0.16 + (2 - r) * 0.08;
      sphere(g, ax, ay, az, 0.15, 0.135, 0.15, shade(col, 0.92 + ((i + r) % 3) * 0.06), B, 3, 7);
    }
  }
  // Crisp red-and-linen striped awning and scalloped valance.
  for (let i = 0; i < 6; i++) {
    const sx = (i - 2.5) * 0.52;
    const c = i % 2 ? linen : red;
    g.box(sx, h * 0.91, 0.04, 0.52, 0.18, 1.56, c, B);
    g.box(sx, h * 0.81, 0.78, 0.48, 0.18, 0.1, shade(c, 0.9), B);
  }
  // Honest chalk slate hanging on the right front edge.
  g.box(0.88, y * 0.56, 0.68, 0.68, 0.46, 0.07, slate, S);
  g.box(0.88, y * 0.64, 0.73, 0.48, 0.06, 0.02, paper, N);
  g.box(0.84, y * 0.48, 0.73, 0.36, 0.055, 0.02, paper, N);
  // Side wooden barrel of green apples.
  post(g, -w * 0.56, 0.56, 0, 0.48, 0.25, 0.28, shade(pale, 0.9), W, 9);
  for (let i = -1; i <= 1; i++) {
    sphere(g, -w * 0.56 + i * 0.12, 0.5, 0.56 + (i % 2) * 0.08, 0.11, 0.1, 0.11, fruits[1], B, 2, 6);
  }
}

// 2. Twin-post pitched noticeboard covered in blunt pinned sheets.
function noticeboard(g) {
  const w = 2.08, y = 0.86, h = 1.48;
  for (const s of [-1, 1]) {
    g.box(s * w * 0.48, 1.32, 0, 0.17, 2.64, 0.17, walnut, W);
    g.box(s * w * 0.48, 0.08, 0, 0.28, 0.16, 0.64, stone, S);
  }
  g.box(0, y + h * 0.5, 0, w * 0.92, h, 0.14, shade(pale, 0.82), W);
  // Sloped red-tile gable roof cap over the noticeboard.
  const ry = y + h + 0.04, peak = y + h + 0.46, rw = w * 0.62, rd = 0.38;
  g.quad([-rw, ry, rd], [rw, ry, rd], [rw, peak, 0], [-rw, peak, 0], red, CLS.ROOF);
  g.quad([rw, ry, -rd], [-rw, ry, -rd], [-rw, peak, 0], [rw, peak, 0], shade(red, 0.84), CLS.ROOF);
  g.tri([-rw, ry, -rd], [-rw, ry, rd], [-rw, peak, 0], walnut, W);
  g.tri([rw, ry, rd], [rw, ry, -rd], [rw, peak, 0], walnut, W);
  g.limb([-rw - 0.04, peak, 0], [rw + 0.04, peak, 0], 0.065, 0.065, shade(red, 1.12), CLS.ROOF, 6);
  // Nine neatly pinned notes with ink bars and red/gold tacks.
  for (let i = 0; i < 9; i++) {
    const col = i % 3, row = Math.floor(i / 3);
    const px = (col - 1) * 0.54 + ((i % 2) ? 0.03 : -0.02);
    const py = y + 0.26 + row * 0.48;
    const pw = 0.42 + (i % 3) * 0.03, ph = 0.34 + ((i + 1) % 2) * 0.04;
    g.box(px, py, 0.085 + i * 0.004, pw, ph, 0.025, shade(paper, 0.94 + (i % 3) * 0.03), N);
    g.box(px - 0.03, py + 0.06, 0.105 + i * 0.004, pw * 0.68, 0.04, 0.015, ink, B);
    g.box(px - 0.05, py - 0.04, 0.105 + i * 0.004, pw * 0.52, 0.035, 0.015, ink, B);
    sphere(g, px, py + ph * 0.38, 0.115 + i * 0.004, 0.04, 0.04, 0.03, i % 2 ? red : gold, M, 2, 6);
  }
}
// Animated child mesh: one freshly pinned cream sheet curling gently in the clear breeze.
function noteflutter(g) {
  g.quad([-0.18, 0.0, 0.0], [0.18, 0.0, 0.0],
    [0.24, -0.34, 0.14], [-0.14, -0.36, 0.12], paper, N);
  g.quad([0.18, 0.0, 0.01], [-0.18, 0.0, 0.01],
    [-0.14, -0.36, 0.13], [0.24, -0.34, 0.15], shade(paper, 0.9), N);
  sphere(g, 0, -0.02, 0.03, 0.04, 0.04, 0.03, gold, M, 2, 6);
}

// 3. Tall silver-blue cheval standing mirror in gilded oak frame.
function mirrorstand(g) {
  const w = 1.62, y = 0.56, h = 1.88;
  for (const s of [-1, 1]) {
    g.box(s * w * 0.52, 0.09, 0, 0.22, 0.18, 0.84, walnut, W);
    g.box(s * w * 0.52, 0.94, 0, 0.16, 1.72, 0.16, oak, W);
    sphere(g, s * w * 0.52, 1.84, 0, 0.14, 0.14, 0.14, gold, M, 3, 7);
  }
  g.box(0, y + h * 0.5, 0, w * 0.84, h, 0.18, oak, W);
  sphere(g, 0, y + h, 0, w * 0.42, 0.22, 0.16, oak, W, 3, 9);
  sphere(g, 0, y + h + 0.04, 0.04, 0.3, 0.2, 0.12, gold, M, 3, 7);
  // Gleaming mirror glass with diagonal reflection glints.
  g.box(0, y + h * 0.5, 0.1, w * 0.68, h * 0.88, 0.05, silver, C);
  for (let i = 0; i < 4; i++) {
    g.box(-0.28 + i * 0.16, y + 0.38 + i * 0.32, 0.132, 0.12, 0.32, 0.02, linen, C);
  }
}

// 4. Same standing mirror draped under a pleated linen dust sheet tied with hemp cord.
function veiledmirror(g) {
  const w = 1.56, top = 2.42;
  for (const s of [-1, 1]) {
    g.box(s * w * 0.48, 0.09, 0, 0.22, 0.18, 0.82, walnut, W);
  }
  g.box(0, 1.18, -0.06, w * 0.78, 1.98, 0.18, walnut, W);
  sphere(g, 0, top - 0.18, 0, w * 0.47, 0.28, 0.28, linen, N, 4, 9);
  // Six vertical linen folds falling unevenly past the mirror frame.
  for (let i = 0; i < 6; i++) {
    const fx = (i - 2.5) * 0.22;
    const low = 0.24 + (i % 3) * 0.14;
    const fh = top - 0.18 - low;
    g.box(fx, low + fh * 0.5, 0.14 + (i % 2) * 0.04, 0.24, fh, 0.12, shade(linen, 0.9 + (i % 2) * 0.09), N);
  }
  // Pooled cloth at the foot and taut cord tied around the waist.
  sphere(g, 0.34, 0.14, 0.2, 0.32, 0.14, 0.22, shade(linen, 0.9), N, 3, 7);
  g.box(0, 1.44, 0.22, w * 0.88, 0.065, 0.09, cord, B);
}

// 5. Razor-clipped low boxwood hedge on stone curb so nothing can hide behind it.
function cuthedge(g) {
  const w = 3.04, n = 4;
  g.box(0, 0.08, 0, w * 1.03, 0.16, 0.88, shade(stone, 0.94), S);
  for (let i = 0; i < n; i++) {
    const hx = (i - (n - 1) * 0.5) * (w / n);
    const hh = 0.94 + (i % 2) * 0.04;
    g.box(hx, 0.16 + hh * 0.5, 0, w / n * 1.01, hh, 0.72, shade(leaf, 0.9 + (i % 2) * 0.14), G);
    g.box(hx, 0.16 + hh + 0.04, 0, w / n * 0.96, 0.08, 0.64, shade(leaf, 1.24), G);
    for (let k = 0; k < 4; k++) {
      sphere(g, hx + (k - 1.5) * 0.16, 0.34 + ((i + k) % 3) * 0.22, 0.37, 0.09, 0.09, 0.06, shade(leaf, 0.78 + (k % 2) * 0.35), G, 2, 6);
    }
  }
  // Small honest note pinned neatly to the front of the hedge.
  g.box(0.56, 0.66, 0.4, 0.34, 0.24, 0.03, paper, N);
  g.box(0.56, 0.67, 0.422, 0.22, 0.04, 0.015, ink, B);
}

// 6. Plain stone-legged oak bench: no cushion, no carving, only faint ink tally marks.
function plainbench(g) {
  const w = 2.52, y = 0.48;
  for (const s of [-1, 1]) {
    g.box(s * w * 0.42, y * 0.5, 0, 0.22, y, 0.76, stone, S);
    g.box(s * w * 0.42, y + 0.34, -0.32, 0.13, 0.68, 0.13, walnut, W);
  }
  for (let i = 0; i < 3; i++) {
    g.box(0, y, (i - 1) * 0.24, w, 0.1, 0.2, shade(pale, 0.9 + i * 0.06), W);
  }
  for (let i = 0; i < 2; i++) {
    g.box(0, y + 0.26 + i * 0.26, -0.34, w, 0.16, 0.09, shade(pale, 0.96 + i * 0.05), W);
  }
  for (let i = 0; i < 3; i++) {
    g.box(-0.56 + i * 0.12, y + 0.058, 0.18, 0.04, 0.02, 0.18, ink, B);
  }
}

const meshes = {
  applestall, noticeboard, noteflutter, mirrorstand, veiledmirror, cuthedge, plainbench,
};
// Crystal-clear honest silver-blue morning haze; even clearer inside town/hamlet.
const bank = [0.93, 0.95, 0.97, 0.065];
const townBank = [0.93, 0.95, 0.97, 0.032];
const mirrorGlow = [0.86, 0.94, 1.0];
const orchardGlow = [1.0, 0.88, 0.62];

function buildCandour(base, area, ground, lib, entities, town = false) {
  if (!base || base.horizon || !lib?.models || !area.blocked) return base;
  const removed = new Set(), statics = [], lights = [];
  const occupied = new Set([...area.entities, ...entities, ...(area.doors || [])].map(e => e.y * area.width + e.x));
  for (const f of area.flora || []) {
    if (!Object.hasOwn(meshes, f.model) || f.model === 'noteflutter') continue;
    if (!f.cells?.length || f.cells.some(([i, j]) => !area.blocked[j]?.[i] || occupied.has(j * area.width + i))) continue;
    const { x, z, tall, wide } = f, y = ground.heightAt(x, z);
    removed.add(f);
    const scale = ({
      applestall: wide / 3.25,
      noticeboard: tall / 2.75,
      mirrorstand: tall / 2.65,
      veiledmirror: tall / 2.55,
      cuthedge: wide / 3.2,
      plainbench: wide / 2.65,
    })[f.model] ?? 1;
    const put = (name, h = 0, d = 0, opts = {}, dx = 0) => {
      const model = 'candour:' + name;
      if (!lib.models.has(model)) lib.models.set(model, sculpture(meshes[name]));
      const part = { model, x: x + dx * scale, y: y + h * scale, z: z + d * scale, scale, yaw: 0, radius: 6, ...opts };
      statics.push(part);
      return part;
    };
    const body = put(f.model);
    function glowAt(dx, h, d, r, color = mirrorGlow, power = 0.58) {
      const site = { x: x + dx * scale, y: y + h * scale, z: z + d * scale, r, color };
      (body.halos ??= []).push(site);
      if (power) lights.push({ x: site.x, y: site.y, z: site.z, radius: r, color: color.map(v => v * power) });
    }
    switch (f.model) {
      case 'applestall':
        glowAt(0, 1.45, 0.35, 3.8, orchardGlow, 0.48);
        break;
      case 'noticeboard':
        put('noteflutter', 1.48, 0.14, { swayYaw: true, phase: x * 0.29 + z * 0.21 }, -0.62);
        if (town) glowAt(0, 1.75, 0.45, 3.6, orchardGlow, 0.46);
        break;
      case 'mirrorstand':
        glowAt(0, 1.55, 0.3, 4.1, mirrorGlow, 0.62);
        break;
    }
  }
  const retain = o => !removed.has(o.propOrigin);
  return {
    ...base,
    statics: base.statics.filter(retain).concat(statics),
    lights: (base.lights || []).filter(retain).concat(lights),
    horizon: { zone: 32, bank: town ? townBank : bank },
  };
}
export function candourScene(base, area, ground, lib, entities = []) {
  return area?.id === 'franc.wild' ? buildCandour(base, area, ground, lib, entities, false) : base;
}
export function candourTownScene(base, area, ground, lib, entities = []) {
  return area?.id === 'franc.town' ? buildCandour(base, area, ground, lib, entities, true) : base;
}
