// Stage pieces for Le Pays ou tout le monde est d'accord (zone 28):
// weathervane cocks all turning east in gentle unison, four-arrow signposts where
// every board says yes, ballot boxes with half-inserted cream slips, soup tables laid
// for two with tureen & salt equally reachable, plaster window slices with louvered
// sage shutters (one slightly ajar), and stoppered jar shelves keeping the noes.
// Every local coordinate stays strictly inside Int16 packed bounds (quantum 1/6000).
import { sculpture } from './clairval.mjs';
import { CLS } from './materials.mjs';

const { sin, cos, PI } = Math, T = 2 * PI;
const W = CLS.WOOD, M = CLS.METAL, S = CLS.STONE, B = CLS.CLOTH,
  N = CLS.SNOW, C = CLS.CRYSTAL, E = CLS.EMISSIVE;

const shade = (c, k) => c.map(v => Math.max(0, Math.min(255, Math.round(v * k))));
const terra = [209, 102, 76], sage = [112, 158, 102], plum = [153, 76, 117],
  cream = [250, 237, 204], oak = [158, 102, 56], walnut = [104, 66, 38],
  iron = [96, 82, 87], brass = [242, 194, 87], ink = [56, 33, 38],
  plaster = [237, 199, 163], stone = [143, 117, 107], glow = [255, 209, 128],
  jars = [[158, 219, 184], [245, 184, 107], [194, 158, 235], [240, 143, 128], [168, 209, 240]];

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

// 1. Iron weathervane pole with cardinal crossarms and brass finial.
function windvane(g) {
  sphere(g, 0, 0.16, 0, 0.52, 0.22, 0.44, stone, S, 3, 8);
  post(g, 0, 0, 0.04, 3.36, 0.11, 0.085, iron, M, 10);
  // Four cardinal arms with brass knobs.
  for (const [dx, dz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    g.limb([0, 2.74, 0], [dx * 0.88, 2.74, dz * 0.88], 0.045, 0.045, iron, M, 6);
    sphere(g, dx * 0.94, 2.74, dz * 0.94, 0.12, 0.12, 0.12, brass, M, 3, 7);
  }
  // Cardinal east-bar emphasis so the unanimous east wind reads from above.
  g.box(0.54, 2.94, 0, 0.24, 0.18, 0.06, cream, N);
  sphere(g, 0, 3.4, 0, 0.17, 0.16, 0.17, brass, M, 3, 8);
}
// Animated weathercock mounted atop windvane (all gently fluttering east in unison).
function vanecock(g) {
  // Body facing +x (east) with sculpted comb, brass beak & arched tail plumes.
  sphere(g, 0, 0.24, 0, 0.54, 0.34, 0.19, terra, M, 4, 9);
  sphere(g, 0.38, 0.62, 0, 0.25, 0.25, 0.17, shade(terra, 1.12), M, 3, 8);
  g.tri([0.56, 0.69, 0.07], [0.56, 0.55, 0.07], [0.84, 0.62, 0], brass, M);
  g.tri([0.56, 0.55, -0.07], [0.56, 0.69, -0.07], [0.84, 0.62, 0], shade(brass, 0.88), M);
  for (let i = 0; i < 3; i++) {
    sphere(g, 0.24 + i * 0.11, 0.88 - i * 0.04, 0, 0.09, 0.12, 0.06, [224, 68, 54], M, 2, 6);
  }
  sphere(g, 0.44, 0.65, 0.14, 0.055, 0.055, 0.04, ink, S, 2, 5);
  // Sweeping tail feathers trailing west (-x).
  for (let i = 0; i < 4; i++) {
    const a = 0.55 + i * 0.28;
    g.limb([-0.42, 0.28, (i % 2 - 0.5) * 0.07],
      [-0.42 - cos(a) * 0.58, 0.28 + sin(a) * 0.62, (i % 2 - 0.5) * 0.09],
      0.085, 0.045, i % 2 ? sage : shade(terra, 0.85), M, 5);
  }
}

// 2. Four-arrow wooden signpost where every plank faces a different way and says yes.
function yespost(g) {
  sphere(g, 0, 0.16, -0.1, 0.48, 0.2, 0.4, stone, S, 3, 8);
  post(g, 0, -0.12, 0.02, 3.68, 0.13, 0.11, oak, W, 8);
  sphere(g, 0, 3.8, -0.12, 0.22, 0.2, 0.22, brass, M, 3, 8);
  const arms = [
    [3.12, 1, 1.38, terra, cream],
    [2.54, -1, 1.3, cream, ink],
    [1.96, 1, 1.24, sage, cream],
    [1.38, -1, 1.34, brass, ink],
  ];
  for (const [y, dir, len, c, p] of arms) {
    const x = dir * len * 0.44;
    g.box(x, y, 0.1, len, 0.38, 0.12, c, W);
    g.tri([x + dir * len * 0.5, y + 0.21, 0.16], [x + dir * len * 0.5, y - 0.21, 0.16],
      [x + dir * (len * 0.5 + 0.3), y, 0.16], shade(c, 1.08), W);
    g.tri([x + dir * len * 0.5, y - 0.21, 0.04], [x + dir * len * 0.5, y + 0.21, 0.04],
      [x + dir * (len * 0.5 + 0.3), y, 0.04], shade(c, 0.9), W);
    // Crisp "OUI" 3-letter bar silhouette on the front face.
    for (let j = 0; j < 3; j++) {
      g.box(x + (j - 1) * len * 0.25, y, 0.18, len * 0.15, j === 1 ? 0.12 : 0.18, 0.04, p, N);
    }
    // Checkmark / yes tick etched atop each arrow for 50-degree reading.
    g.box(x, y + 0.2, 0.1, len * 0.52, 0.04, 0.06, p, N);
  }
}

// 3. Wooden stand with brass-trimmed ballot box, half-inserted cream slip & scattered ballots.
function ballotbox(g) {
  const w = 1.98, h = 1.18, d = 1.18, legH = 1.02;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    g.box(sx * w * 0.42, legH * 0.5, sz * d * 0.38, 0.16, legH, 0.16, walnut, W);
  }
  g.box(0, legH, 0, w * 1.14, 0.16, d * 1.16, oak, W);
  // Ballot box body & brass lid rim with dark slot.
  g.box(0, legH + h * 0.5 + 0.06, 0, w * 0.88, h, d * 0.84, terra, W);
  g.box(0, legH + h + 0.1, 0, w * 0.98, 0.16, d * 0.96, brass, M);
  g.box(0, legH + h + 0.19, 0, w * 0.48, 0.04, 0.14, ink, S);
  // Front cream placard displaying unanimous vote bars.
  g.box(0, legH + h * 0.54, d * 0.44, w * 0.52, h * 0.48, 0.06, cream, N);
  for (const [u, bh] of [[-0.26, 0.28], [0, 0.38], [0.26, 0.24]]) {
    g.box(u * w * 0.56, legH + h * 0.52, d * 0.48, 0.14, bh, 0.04, ink, N);
  }
  // Scattered spare cream ballots lying neatly around the stand.
  for (const [x, z, yaw] of [[-0.74, 0.88, 0.25], [0.64, 0.94, -0.35], [0.12, 1.06, 0.12]]) {
    const ca = cos(yaw), sa = sin(yaw);
    const pt = (lx, lz) => [x + lx * ca - lz * sa, 0.04, z + lx * sa + lz * ca];
    g.quad(pt(-0.22, -0.15), pt(0.22, -0.15), pt(0.22, 0.15), pt(-0.22, 0.15), cream, N);
  }
}
// Animated cream ballot paper gently hovering / slipping down into the box slot.
function ballotslip(g) {
  g.box(0.06, 0.22, 0, 0.58, 0.44, 0.05, cream, N);
  g.box(0.06, 0.24, 0.035, 0.34, 0.08, 0.02, sage, B);
}

// 4. Table laid for two: checkered cloth, soup tureen, plates, salt shaker & facing oak chairs.
function souptable(g) {
  const w = 2.08, d = 1.48, h = 0.92;
  g.box(0, 0.08, 0, w * 0.48, 0.14, d * 0.48, walnut, W);
  post(g, 0, 0, 0.1, h - 0.14, 0.22, 0.18, walnut, W, 9);
  g.box(0, h - 0.04, 0, w, 0.18, d, terra, B);
  for (let i = -3; i <= 3; i += 2) {
    g.box(i * w * 0.125, h - 0.03, 0, w * 0.125, 0.2, d * 1.02, cream, B);
  }
  // Draped side cloth lip.
  for (const sz of [-1, 1]) {
    g.box(0, h - 0.18, sz * d * 0.51, w * 1.01, 0.18, 0.06, sage, B);
  }
  // Cream porcelain soup tureen with lid & brass handles centered equally between both guests.
  sphere(g, 0, h + 0.26, -0.04, 0.44, 0.28, 0.38, cream, N, 4, 10);
  post(g, 0, -0.04, h + 0.48, 0.09, 0.14, 0.06, terra, B, 8);
  for (const s of [-1, 1]) {
    sphere(g, s * 0.45, h + 0.28, -0.04, 0.09, 0.07, 0.08, brass, M, 2, 6);
    // Porcelain plate & gleaming steel spoon for each guest.
    post(g, s * 0.68, 0.14, h + 0.05, 0.05, 0.28, 0.3, cream, N, 10);
    post(g, s * 0.68, 0.14, h + 0.09, 0.02, 0.17, 0.17, shade(cream, 0.88), N, 8);
    g.box(s * 0.68, h + 0.09, 0.48, 0.06, 0.04, 0.26, iron, M);
  }
  // Brass salt shaker perched right at center front within equal reach.
  post(g, 0.16, 0.42, h + 0.05, 0.24, 0.09, 0.075, brass, M, 8);
  sphere(g, 0.16, h + 0.3, 0.42, 0.09, 0.06, 0.09, ink, M, 2, 6);
  // Two facing oak chairs looking directly across at each other.
  for (const s of [-1, 1]) {
    const cx = s * 1.54;
    for (const [ux, uz] of [[-0.24, -0.26], [0.24, -0.26], [-0.24, 0.26], [0.24, 0.26]]) {
      g.box(cx + ux, 0.29, uz, 0.1, 0.58, 0.1, walnut, W);
    }
    g.box(cx, 0.58, 0, 0.64, 0.12, 0.66, oak, W);
    for (const uz of [-0.26, 0.26]) g.box(cx + s * 0.27, 1.04, uz, 0.1, 0.86, 0.1, walnut, W);
    g.box(cx + s * 0.27, 1.38, 0, 0.11, 0.26, 0.66, oak, W);
  }
}

// 5. Plaster wall slice with warm glowing window, sage louvered shutters (one ajar) & flower pots.
function shutters(g) {
  const w = 3.2, h = 3.38;
  g.box(0, h * 0.5, -0.18, w, h, 0.34, plaster, S);
  // Sloped terracotta coping ledge atop the wall slice.
  g.box(0, h + 0.14, -0.12, w * 1.08, 0.28, 0.62, terra, B);
  for (let i = -3; i <= 3; i++) {
    g.box(i * 0.44, h + 0.29, -0.12, 0.12, 0.08, 0.62, shade(terra, 0.78), B);
  }
  // Recessed warm amber glowing window with oak cross mullions.
  const wh = 1.94, wy = 1.92;
  g.box(0, wy, 0.01, 1.48, wh, 0.12, walnut, W);
  g.box(0, wy, 0.08, 1.24, wh * 0.84, 0.06, glow, E);
  g.box(0, wy, 0.12, 0.08, wh * 0.84, 0.05, oak, W);
  g.box(0, wy + 0.08, 0.12, 1.24, 0.08, 0.05, oak, W);
  // Two louvered sage shutters (right one ajar forward).
  for (const s of [-1, 1]) {
    const ajar = s === 1;
    const sx = s * (ajar ? 0.96 : 1.08);
    const sz = ajar ? 0.3 : 0.06;
    g.box(sx, wy, sz, 0.72, wh, 0.1, ajar ? shade(sage, 1.12) : sage, W);
    for (let i = 0; i < 6; i++) {
      g.box(sx, wy - wh * 0.36 + i * wh * 0.14, sz + 0.07, 0.54, 0.08, 0.04, shade(sage, 0.68), W);
    }
    g.box(s * 1.38, wy - wh * 0.22, sz + 0.06, 0.12, 0.12, 0.06, iron, M);
  }
  // Oak windowsill with twin terracotta pots and plum blossoms.
  g.box(0, wy - wh * 0.5 - 0.1, 0.16, 1.72, 0.18, 0.44, oak, W);
  for (const s of [-1, 1]) {
    post(g, s * 0.44, 0.22, wy - wh * 0.5 - 0.02, 0.28, 0.15, 0.19, terra, B, 9);
    sphere(g, s * 0.44, wy - wh * 0.5 + 0.32, 0.22, 0.24, 0.18, 0.2, sage, CLS.FOLIAGE, 3, 7);
    sphere(g, s * 0.44, wy - wh * 0.5 + 0.48, 0.24, 0.12, 0.1, 0.12, plum, CLS.FLOWER, 2, 6);
  }
}

// 6. Shelf unit packed with stoppered pastel glass jars keeping the "noes" safely bottled.
function nobottles(g) {
  const w = 2.9, h = 2.86;
  for (const s of [-1, 1]) g.box(s * w * 0.48, h * 0.5, -0.06, 0.18, h, 0.72, walnut, W);
  g.box(0, h * 0.5, -0.36, w, h, 0.12, shade(walnut, 0.74), W);
  g.box(0, h + 0.07, -0.04, w * 1.08, 0.16, 0.84, oak, W);
  for (let r = 0; r < 3; r++) {
    const y = 0.24 + r * 0.86;
    const zShelf = (1 - r) * 0.14;
    g.box(0, y, zShelf, w * 0.96, 0.1, 0.58, oak, W);
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 0.62;
      const c = jars[(i + r * 2) % jars.length];
      post(g, x, zShelf + 0.06, y + 0.05, 0.44, 0.22, 0.22, c, C, 9);
      sphere(g, x, y + 0.49, zShelf + 0.06, 0.21, 0.11, 0.21, shade(c, 1.1), C, 2, 8);
      post(g, x, zShelf + 0.06, y + 0.56, 0.11, 0.1, 0.09, oak, W, 7);
      g.box(x, y + 0.26, zShelf + 0.28, 0.28, 0.2, 0.04, cream, N);
      g.box(x, y + 0.28, zShelf + 0.31, 0.18, 0.06, 0.02, ink, N);
    }
  }
}

const meshes = { windvane, vanecock, yespost, ballotbox, ballotslip, souptable, shutters, nobottles };
// Warm cream-sage consensus daylight haze; gentler inside Comme-Tu-Veux.
const bank = [0.92, 0.89, 0.78, 0.1];
const townBank = [0.92, 0.89, 0.78, 0.05];
const hearth = [1.0, 0.8, 0.42];

function buildAssent(base, area, ground, lib, entities, town = false) {
  if (!base || base.horizon || !lib?.models || !area.blocked) return base;
  const removed = new Set(), statics = [], lights = [];
  const occupied = new Set([...area.entities, ...entities, ...(area.doors || [])].map(e => e.y * area.width + e.x));
  for (const f of area.flora || []) {
    if (!Object.hasOwn(meshes, f.model) || f.model === 'vanecock' || f.model === 'ballotslip') continue;
    if (!f.cells?.length || f.cells.some(([i, j]) => !area.blocked[j]?.[i] || occupied.has(j * area.width + i))) continue;
    const { x, z, tall, wide } = f, y = ground.heightAt(x, z);
    removed.add(f);
    const scale = ({
      windvane: tall / 4.25,
      yespost: tall / 3.9,
      ballotbox: wide / 2.45,
      souptable: wide / 3.85,
      shutters: wide / 3.35,
      nobottles: wide / 3.05,
    })[f.model] ?? 1;
    const put = (name, h = 0, d = 0, opts = {}, dx = 0) => {
      const model = 'assent:' + name;
      if (!lib.models.has(model)) lib.models.set(model, sculpture(meshes[name]));
      const part = { model, x: x + dx * scale, y: y + h * scale, z: z + d * scale, scale, yaw: 0, radius: 6, ...opts };
      statics.push(part);
      return part;
    };
    const body = put(f.model);
    function glowAt(dx, h, d, r, color = hearth, power = 0.78) {
      const site = { x: x + dx * scale, y: y + h * scale, z: z + d * scale, r, color };
      (body.halos ??= []).push(site);
      if (power) lights.push({ x: site.x, y: site.y, z: site.z, radius: r, color: color.map(v => v * power) });
    }
    switch (f.model) {
      case 'windvane':
        put('vanecock', 3.44, 0, { swayYaw: true, phase: x * 0.12 + z * 0.08 });
        break;
      case 'ballotbox':
        put('ballotslip', 2.28, 0, { bob: true, bobAmp: 0.09 * scale, phase: x * 0.35 + z * 0.25 });
        break;
      case 'shutters':
        glowAt(0, 1.92, 0.34, 4.45, hearth, 0.92);
        break;
      case 'souptable':
        glowAt(0, 1.38, 0.02, 3.65, hearth, 0.45);
        break;
      case 'windvane':
        if (town) glowAt(0, 2.8, 0.25, 3.6, hearth, 0.52);
        break;
      case 'yespost':
        if (town) glowAt(0, 2.3, 0.25, 3.4, hearth, 0.48);
        break;
    }
  }
  const retain = o => !removed.has(o.propOrigin);
  return {
    ...base,
    statics: base.statics.filter(retain).concat(statics),
    lights: (base.lights || []).filter(retain).concat(lights),
    horizon: { zone: 28, bank: town ? townBank : bank },
  };
}
export function assentScene(base, area, ground, lib, entities = []) {
  return area?.id === 'accord.wild' ? buildAssent(base, area, ground, lib, entities, false) : base;
}
export function assentTownScene(base, area, ground, lib, entities = []) {
  return area?.id === 'accord.town' ? buildAssent(base, area, ground, lib, entities, true) : base;
}
