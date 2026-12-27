// Stage pieces for Le Pays qui sait tout (zone 26): door-sized fact tags,
// staggered towers of dictionaries with an open book, rotating library globes,
// signposts pointing every way, card-catalogue cabinets, a giant school slate
// with chalk and eraser, and a brass scholar's telescope on a tripod.
// Every local coordinate stays well inside Int16 packed bounds (quantum 1/6000).
import { sculpture } from './clairval.mjs';
import { CLS } from './materials.mjs';

const { sin, cos, PI } = Math, T = 2 * PI;
const W = CLS.WOOD, M = CLS.METAL, S = CLS.STONE, B = CLS.CLOTH,
  N = CLS.SNOW, C = CLS.CRYSTAL, G = CLS.GRASS;

const shade = (c, k) => c.map(v => Math.max(0, Math.min(255, Math.round(v * k))));
const parch = [244, 214, 144], ochre = [242, 168, 62], chalk = [248, 242, 224],
  red = [214, 72, 52], sage = [112, 168, 92], plum = [142, 92, 174],
  navy = [62, 108, 168], slateBoard = [42, 72, 58], oak = [164, 102, 62],
  walnut = [108, 68, 42], brass = [244, 194, 88], ink = [64, 42, 46],
  sea = [76, 152, 198], stone = [152, 136, 124], lens = [168, 224, 250],
  covers = [red, sage, plum, ochre, navy];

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
function volume(g, x, y, z, w, h, d, c) {
  g.box(x, y + h * 0.1, z, w, h * 0.2, d, shade(c, 0.92), B);
  g.box(x + w * 0.02, y + h * 0.5, z, w * 0.92, h * 0.6, d * 0.92, chalk, N);
  g.box(x, y + h * 0.9, z, w, h * 0.2, d, shade(c, 1.08), B);
  g.box(x - w * 0.47, y + h * 0.5, z, w * 0.08, h, d * 1.02, shade(c, 0.82), B);
  g.box(x - w * 0.47, y + h * 0.5, z + d * 0.52, w * 0.09, h * 0.18, 0.06, brass, M);
}

// 1. Door-sized parchment shipping tag tied to an oak stake with red twine.
function bigtag(g) {
  sphere(g, 0, 0.16, -0.1, 0.48, 0.2, 0.4, stone, S, 3, 8);
  post(g, 0, -0.14, 0.02, 1.62, 0.16, 0.14, oak, W, 8);
  // Notched parchment body tilted slightly back for crisp 50-degree reading.
  g.box(0, 1.98, 0.02, 2.36, 1.88, 0.22, parch, B);
  g.box(0, 3.04, 0.02, 1.76, 0.36, 0.22, shade(parch, 1.04), B);
  g.box(0, 3.36, 0.02, 1.12, 0.32, 0.22, shade(parch, 1.08), B);
  // Ochre border frame and gleaming brass grommet.
  g.box(0, 1.06, 0.14, 2.28, 0.08, 0.06, ochre, B);
  disc(g, 0, 3.22, 0.12, 0.22, 0.08, brass, M, 10);
  disc(g, 0, 3.22, 0.18, 0.1, 0.04, ink, S, 8);
  // Three crisp inked fact lines across the tag face.
  for (let r = 0; r < 3; r++) {
    const yy = 2.46 - r * 0.44;
    for (let j = 0; j < 4; j++) {
      if (r === 2 && j === 3) continue;
      g.box(-0.72 + j * 0.48, yy, 0.16, 0.34, 0.13, 0.05, ink, N);
    }
  }
  // Red tying cord draped up and down the left edge with a hanging knot.
  g.limb([-0.08, 3.3, 0.16], [-1.18, 3.58, 0.18], 0.045, 0.045, red, B, 5);
  g.limb([-1.18, 3.58, 0.18], [-1.24, 2.18, 0.18], 0.045, 0.045, red, B, 5);
  sphere(g, -1.24, 2.1, 0.18, 0.13, 0.13, 0.11, shade(red, 1.12), B, 2, 6);
}

// 2. Staggered stack of thick dictionaries topped by an open volume & red bookmark.
function bookstack(g) {
  const specs = [
    [0.0, 0.0, 0.0, 3.1, 0.48, 1.88, covers[0]],
    [-0.14, 0.48, 0.06, 2.86, 0.44, 1.72, covers[1]],
    [0.12, 0.92, -0.05, 2.62, 0.44, 1.58, covers[2]],
    [-0.08, 1.36, 0.04, 2.38, 0.42, 1.44, covers[3]],
    [0.04, 1.78, 0.0, 2.14, 0.4, 1.3, covers[4]],
  ];
  for (const [x, y, z, w, h, d, c] of specs) volume(g, x, y, z, w, h, d, c);
  // Open cream double-page dictionary resting flat at the summit.
  const top = 2.18;
  for (const s of [-1, 1]) {
    g.box(s * 0.48, top + 0.06, 0, 0.92, 0.12, 1.24, s < 0 ? chalk : shade(chalk, 0.93), N);
    for (let k = -1; k <= 1; k++) {
      g.box(s * 0.48, top + 0.14, k * 0.34, 0.68, 0.04, 0.12, ink, N);
    }
  }
  // Crimson spine seam and bookmark ribbon spilling over the front edge.
  g.box(0, top + 0.08, 0, 0.12, 0.16, 1.28, red, B);
  g.box(0.06, top - 0.18, 0.68, 0.14, 0.54, 0.06, red, B);
  // Standing spare volume leaning right at the foot.
  g.box(1.66, 0.52, 0.56, 0.24, 1.04, 0.72, covers[0], B);
  g.box(1.66, 0.52, 0.93, 0.18, 0.88, 0.04, chalk, N);
}
// Animated floating parchment slips drifting gently above the open book.
function floatingpages(g) {
  g.box(-0.56, 0.14, 0.18, 0.34, 0.04, 0.24, chalk, N);
  g.box(0.58, 0.38, -0.14, 0.3, 0.04, 0.22, parch, N);
}

// 3. Library globe on turned oak pedestal with rotating sea-and-continent sphere.
function globestand(g) {
  post(g, 0, 0, -0.02, 0.22, 1.02, 0.9, walnut, W, 14);
  post(g, 0, 0, 0.18, 0.22, 0.68, 0.32, oak, W, 12);
  post(g, 0, 0, 0.38, 1.04, 0.2, 0.17, oak, W, 10);
  // Curved brass meridian half-ring cradling the spinning globe.
  const cy = 2.48, rm = 1.24;
  for (let i = 0; i < 14; i++) {
    const a0 = -PI * 0.55 + i / 14 * PI * 1.1;
    const a1 = -PI * 0.55 + (i + 1) / 14 * PI * 1.1;
    g.limb([-cos(a0) * rm, cy + sin(a0) * rm, 0], [-cos(a1) * rm, cy + sin(a1) * rm, 0],
      0.075, 0.075, brass, M, 6);
  }
  sphere(g, 0, cy + rm, 0, 0.16, 0.16, 0.16, brass, M, 3, 7);
  sphere(g, 0, cy - rm, 0, 0.18, 0.12, 0.18, brass, M, 3, 7);
}
// Animated child sphere spinning smoothly inside the meridian cradle.
function globeball(g) {
  sphere(g, 0, 0, 0, 1.02, 1.02, 1.02, sea, C, 6, 12);
  // Bold sage & ochre raised continent patches so rotation reads cleanly from above.
  const land = [
    [0.52, 0.26, 0.84, 0.42, 0.34, 0.22, sage],
    [-0.64, 0.34, 0.66, 0.36, 0.3, 0.24, ochre],
    [0.72, -0.18, -0.66, 0.44, 0.3, 0.24, sage],
    [-0.48, -0.22, -0.82, 0.38, 0.34, 0.24, sage],
    [0.14, 0.72, -0.62, 0.36, 0.22, 0.3, ochre],
  ];
  for (const [x, y, z, rx, ry, rz, c] of land) sphere(g, x, y, z, rx, ry, rz, c, G, 3, 7);
  // Equator brass hairline.
  for (let i = 0; i < 16; i++) {
    const a0 = i * T / 16, a1 = (i + 1) * T / 16;
    g.limb([cos(a0) * 1.04, 0, sin(a0) * 1.04], [cos(a1) * 1.04, 0, sin(a1) * 1.04],
      0.032, 0.032, brass, M, 4);
  }
}

// 4. Signpost pointing every direction at once, each board neatly lettered.
function manyarrows(g) {
  sphere(g, 0, 0.16, 0, 0.48, 0.22, 0.4, stone, S, 3, 8);
  post(g, 0, 0, 0.02, 3.68, 0.13, 0.11, oak, W, 8);
  post(g, 0, 0, 3.64, 0.28, 0.24, 0.06, red, B, 8);
  const arms = [
    [3.12, 1, 1.38, parch],
    [2.54, -1, 1.24, ochre],
    [1.96, 1, 1.18, chalk],
    [1.38, -1, 1.32, sage],
  ];
  for (const [y, dir, len, c] of arms) {
    const x = dir * len * 0.48;
    g.box(x, y, 0.12, len, 0.38, 0.12, c, W);
    g.tri([x + dir * len * 0.5, y + 0.21, 0.18], [x + dir * len * 0.5, y - 0.21, 0.18],
      [x + dir * (len * 0.5 + 0.3), y, 0.18], shade(c, 1.08), W);
    g.tri([x + dir * len * 0.5, y - 0.21, 0.06], [x + dir * len * 0.5, y + 0.21, 0.06],
      [x + dir * (len * 0.5 + 0.3), y, 0.06], shade(c, 0.9), W);
    // Crisp dark word bars etched onto each arrow face.
    for (let j = 0; j < 3; j++) {
      g.box(x + (j - 1) * len * 0.25, y, 0.2, len * 0.17, 0.09, 0.04, ink, N);
    }
  }
}

// 5. Oak library card-catalogue cabinet with one drawer pulled forward showing index tabs.
function cardfiles(g) {
  const w = 3.2, d = 1.24, h = 2.94;
  for (const s of [-1, 1]) g.box(s * w * 0.43, 0.14, 0, 0.28, 0.28, d * 0.9, walnut, W);
  g.box(0, h * 0.5 + 0.14, 0, w, h, d, oak, W);
  g.box(0, h + 0.2, 0, w * 1.06, 0.18, d * 1.12, shade(oak, 1.22), W);
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const pulled = r === 2 && c === 1;
      const out = pulled ? 0.54 : 0;
      const x = (c - 1.5) * w * 0.235;
      const y = 0.58 + r * 0.68;
      g.box(x, y, d * 0.5 + out * 0.5, w * 0.215, 0.58, 0.12 + out, shade(oak, 1.08 + ((r + c) % 2) * 0.1), W);
      g.box(x, y + 0.14, d * 0.57 + out, w * 0.13, 0.16, 0.05, chalk, N);
      sphere(g, x, y - 0.1, d * 0.59 + out, 0.07, 0.07, 0.06, brass, M, 2, 6);
      if (pulled) {
        for (let k = -1; k <= 1; k++) {
          g.box(x + k * 0.14, y + 0.34, d * 0.56 + 0.14, 0.08, 0.26, 0.22, k % 2 ? parch : chalk, N);
        }
      }
    }
  }
  // Small red almanac left on top of the cabinet.
  volume(g, 0.66, h + 0.28, 0.02, 1.08, 0.34, 0.78, red);
}

// 6. Giant forest-green school chalkboard on an oak easel with chalk rail & plum eraser.
function bigslate(g) {
  const w = 4.2, h = 2.46;
  for (const s of [-1, 1]) {
    g.box(s * w * 0.45, 0.08, 0, 0.32, 0.16, 1.4, walnut, W);
    g.limb([s * w * 0.45, 0.08, 0.18], [s * w * 0.45, 3.68, -0.32], 0.14, 0.13, oak, W, 7);
    // Rear easel prop leg.
    g.limb([s * w * 0.45, 0.08, -0.62], [s * w * 0.45, 2.38, -0.2], 0.11, 0.1, walnut, W, 6);
  }
  // Tilted slate-green board & oak trim frame (angled slightly upward for 50-degree legibility).
  g.box(0, 2.28, -0.1, w * 0.92, h, 0.2, slateBoard, S);
  g.box(0, 3.56, -0.18, w * 0.98, 0.22, 0.28, shade(oak, 1.2), W);
  g.box(0, 1.02, 0.04, w * 0.98, 0.22, 0.42, shade(oak, 1.15), W);
  // Crisp chalk writing lines + an unmistakable curved ochre question mark on the slate.
  for (let r = 0; r < 3; r++) {
    const yy = 2.94 - r * 0.56;
    const len = [1.85, 2.35, 1.45][r];
    g.box(-0.78 + len * 0.25, yy, 0.03, len, 0.12, 0.04, chalk, N);
  }
  g.box(1.18, 2.96, 0.04, 0.52, 0.14, 0.04, ochre, N);
  g.box(0.96, 2.8, 0.04, 0.16, 0.26, 0.04, ochre, N);
  g.box(1.4, 2.74, 0.04, 0.18, 0.36, 0.04, ochre, N);
  g.box(1.24, 2.48, 0.04, 0.34, 0.15, 0.04, ochre, N);
  g.box(1.16, 2.3, 0.04, 0.18, 0.28, 0.04, ochre, N);
  sphere(g, 1.16, 1.9, 0.05, 0.14, 0.14, 0.06, ochre, N, 2, 6);
  // Coloured chalk sticks & plum felt eraser resting on the ledge.
  const chalkCols = [chalk, ochre, red, sea];
  for (let i = 0; i < 4; i++) {
    g.box(0.4 + i * 0.34, 1.16, 0.18, 0.22, 0.08, 0.12, chalkCols[i], N);
  }
  g.box(-1.26, 1.2, 0.16, 0.48, 0.16, 0.24, plum, B);
}

// 7. Scholar's brass refracting telescope angled skyward on a mahogany tripod.
function telescope(g) {
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * T + 0.52;
    g.limb([0, 1.78, 0], [cos(a) * 0.9, 0.02, sin(a) * 0.9], 0.085, 0.068, oak, W, 6);
  }
  post(g, 0, 0, 1.66, 0.26, 0.24, 0.2, brass, M, 10);
  // Tapered brass optical tube angled up-and-right toward the sky.
  g.limb([-0.72, 1.56, 0.22], [0.84, 2.86, -0.34], 0.12, 0.28, brass, M, 10);
  // Mahogany centre sleeve and brass reinforcing collars.
  g.limb([-0.24, 1.96, 0.04], [0.34, 2.44, -0.16], 0.22, 0.24, walnut, W, 10);
  for (const [x, y, z, r] of [[-0.58, 1.68, 0.16, 0.16], [0.76, 2.8, -0.31, 0.31]]) {
    sphere(g, x, y, z, r, r, r * 0.9, shade(brass, 1.14), M, 3, 8);
  }
  // Eyepiece knob & glowing cerulean objective glass lens.
  sphere(g, -0.78, 1.51, 0.25, 0.11, 0.11, 0.11, ink, M, 2, 6);
  sphere(g, 0.88, 2.89, -0.36, 0.22, 0.22, 0.14, lens, C, 3, 8);
}

const meshes = {
  bigtag, bookstack, floatingpages, globestand, globeball,
  manyarrows, cardfiles, bigslate, telescope,
};
// Crisp warm library parchment-and-chalk daylight haze.
const bank = [0.91, 0.86, 0.74, 0.12];
const townBank = [0.91, 0.86, 0.74, 0.06];
const warm = [1.0, 0.86, 0.5], star = [0.68, 0.88, 1.0];

function buildScholar(base, area, ground, lib, entities, town = false) {
  if (!base || base.horizon || !lib?.models || !area.blocked) return base;
  const removed = new Set(), statics = [], lights = [];
  const occupied = new Set([...area.entities, ...entities, ...(area.doors || [])].map(e => e.y * area.width + e.x));
  for (const f of area.flora || []) {
    if (!Object.hasOwn(meshes, f.model) || f.model === 'globeball' || f.model === 'floatingpages') continue;
    if (!f.cells?.length || f.cells.some(([i, j]) => !area.blocked[j]?.[i] || occupied.has(j * area.width + i))) continue;
    const { x, z, tall, wide } = f, y = ground.heightAt(x, z);
    removed.add(f);
    const scale = ({
      bigtag: tall / 3.55,
      bookstack: wide / 3.35,
      globestand: tall / 3.85,
      manyarrows: tall / 3.92,
      cardfiles: wide / 3.45,
      bigslate: wide / 4.35,
      telescope: tall / 3.05,
    })[f.model] ?? 1;
    const put = (name, h = 0, d = 0, opts = {}, dx = 0) => {
      const model = 'scholar:' + name;
      if (!lib.models.has(model)) lib.models.set(model, sculpture(meshes[name]));
      const part = { model, x: x + dx * scale, y: y + h * scale, z: z + d * scale, scale, yaw: 0, radius: 6, ...opts };
      statics.push(part);
      return part;
    };
    const body = put(f.model);
    function glowAt(dx, h, d, r, color = warm, power = 0.78) {
      const site = { x: x + dx * scale, y: y + h * scale, z: z + d * scale, r, color };
      (body.halos ??= []).push(site);
      if (power) lights.push({ x: site.x, y: site.y, z: site.z, radius: r, color: color.map(v => v * power) });
    }
    switch (f.model) {
      case 'globestand':
        put('globeball', 2.48, 0, { spin: true, yaw: x * 0.5 + z * 0.3 });
        glowAt(0, 2.48, 0.25, 3.75, star, 0.65);
        break;
      case 'bookstack':
        put('floatingpages', 2.42, 0, { bob: true, bobAmp: 0.1 * scale, phase: x * 0.41 + z * 0.29 });
        break;
      case 'bigslate':
        glowAt(0, 2.15, 0.6, 4.65, warm, 0.68);
        break;
      case 'telescope':
        glowAt(0.88, 2.89, -0.36, 3.6, star, 0.72);
        break;
      case 'bigtag':
        if (town) glowAt(0, 2.1, 0.35, 3.6, warm, 0.52);
        break;
      case 'manyarrows':
        if (town) glowAt(0, 2.4, 0.3, 3.5, warm, 0.48);
        break;
    }
  }
  const retain = o => !removed.has(o.propOrigin);
  return {
    ...base,
    statics: base.statics.filter(retain).concat(statics),
    lights: (base.lights || []).filter(retain).concat(lights),
    horizon: { zone: 26, bank: town ? townBank : bank },
  };
}
export function scholarScene(base, area, ground, lib, entities = []) {
  return area?.id === 'savoir.wild' ? buildScholar(base, area, ground, lib, entities, false) : base;
}
export function scholarTownScene(base, area, ground, lib, entities = []) {
  return area?.id === 'savoir.town' ? buildScholar(base, area, ground, lib, entities, true) : base;
}
