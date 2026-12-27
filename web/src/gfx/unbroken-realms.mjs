// Stage pieces for Le Pays ou rien ne casse (zone 29):
// warm egg incubators with glowing heat lamps, glaziers' racks of unbroken sky-blue
// glass panes, striped egg stalls with whole-egg pyramids, giant grooved walnuts and
// a defeated iron hammer, trees wrapped snugly in quilted mattresses, and strapped
// bales of straw stuffing. Local coordinates stay strictly inside Int16 bounds (1/6000).
import { sculpture } from './clairval.mjs';
import { CLS } from './materials.mjs';

const { sin, cos, PI } = Math, T = 2 * PI;
const W = CLS.WOOD, M = CLS.METAL, S = CLS.STONE, B = CLS.CLOTH,
  N = CLS.SNOW, C = CLS.CRYSTAL, E = CLS.EMISSIVE, L = CLS.FOLIAGE;

const shade = (c, k) => c.map(v => Math.max(0, Math.min(255, Math.round(v * k))));
const shell = [250, 237, 209], mustard = [224, 168, 61], teal = [71, 143, 143],
  brick = [194, 92, 71], oak = [158, 107, 61], walnut = [168, 117, 66],
  walnutDark = [110, 74, 42], iron = [102, 87, 82], brass = [242, 194, 87],
  pane = [173, 219, 245], straw = [235, 194, 92], leaf = [122, 160, 76],
  ink = [61, 41, 36], lamp = [255, 224, 128],
  eggs = [[250, 237, 209], [237, 204, 158], [209, 230, 240], [245, 219, 184]];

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

// 1. Warm stepped egg incubator cabinet with three egg trays and glowing top heat lamp.
function incubator(g) {
  const w = 3.2, h = 1.94, d = 1.26;
  for (const s of [-1, 1]) {
    g.box(s * w * 0.44, 0.26, 0, 0.24, 0.52, d * 0.84, walnutDark, W);
  }
  g.box(0, 0.52 + h * 0.5, -0.14, w, h, d * 0.78, oak, W);
  g.box(0, 0.52 + h + 0.08, -0.06, w * 1.06, 0.18, d * 1.02, shade(oak, 0.86), W);
  // Warm darkened interior recessed behind stepped egg trays so all 3 rows read from 50°.
  g.box(0, 0.52 + h * 0.48, 0.26, w * 0.88, h * 0.86, 0.12, [98, 62, 38], S);
  for (let r = 0; r < 3; r++) {
    const y = 0.72 + r * 0.54;
    const zShelf = 0.48 - r * 0.14;
    g.box(0, y, zShelf, w * 0.86, 0.09, 0.44, shade(oak, 1.18), W);
    for (let i = 0; i < 5; i++) {
      const ex = (i - 2) * 0.5;
      sphere(g, ex, y + 0.22, zShelf + 0.06, 0.16, 0.21, 0.16, eggs[(i + r) % eggs.length], N, 3, 8);
    }
  }
  // Brass vertical glass-door mullion.
  g.box(0, 0.52 + h * 0.5, 0.56, 0.08, h * 0.9, 0.06, brass, M);
  // Domed mustard heat lamp housing + permanently glowing amber bulb.
  sphere(g, 0, 0.52 + h + 0.34, 0, 0.52, 0.32, 0.46, mustard, M, 3, 10);
  sphere(g, 0, 0.52 + h + 0.26, 0.14, 0.24, 0.18, 0.22, lamp, E, 3, 8);
}

// 2. Glazier's oak A-frame rack displaying three pristine uncracked sky-blue panes.
function panerack(g) {
  const w = 2.38, h = 2.94;
  for (const s of [-1, 1]) {
    g.box(s * w * 0.5, 0.14, 0.18, 0.28, 0.28, 1.18, walnutDark, W);
    g.limb([s * w * 0.5, 0.14, 0.14], [s * w * 0.5, h, -0.18], 0.12, 0.11, oak, W, 7);
    g.limb([s * w * 0.5, 0.14, -0.46], [s * w * 0.5, h * 0.72, -0.12], 0.09, 0.08, walnutDark, W, 6);
  }
  g.box(0, h + 0.06, -0.18, w * 1.12, 0.2, 0.36, shade(oak, 1.14), W);
  g.box(0, 0.46, 0.06, w * 1.02, 0.16, 0.42, walnutDark, W);
  // Pristine gleaming sky-blue window pane divided by crisp teal muntins.
  g.box(0, 1.66, -0.02, w * 0.88, 2.28, 0.1, pane, C);
  for (const s of [-1, 0, 1]) {
    g.box(s * w * 0.42, 1.66, 0.06, 0.12, 2.32, 0.08, teal, W);
  }
  for (let i = 0; i < 3; i++) {
    g.box(0, 0.54 + i * 1.1, 0.06, w * 0.9, 0.1, 0.08, shade(teal, 1.08), W);
  }
  // Crisp diagonal specular glints confirming zero cracks.
  for (const [dx, dy] of [[-0.5, 2.08], [0.46, 1.24]]) {
    g.limb([dx - 0.16, dy - 0.22, 0.09], [dx + 0.16, dy + 0.22, 0.09], 0.055, 0.055, [242, 252, 255], N, 4);
  }
}

// 3. Striped market stall with scalloped awning and three-tier pyramid of whole eggs.
function eggstall(g) {
  const w = 2.68, h = 2.48, d = 1.28;
  for (const s of [-1, 1]) {
    g.box(s * w * 0.46, 0.48, d * 0.36, 0.14, 0.96, 0.14, walnutDark, W);
    g.box(s * w * 0.46, h * 0.48, -d * 0.38, 0.14, h * 0.96, 0.14, oak, W);
  }
  g.box(0, 0.94, 0.02, w * 1.04, 0.18, d * 0.98, oak, W);
  g.box(0, 0.56, d * 0.44, w * 0.96, 0.56, 0.08, shell, B);
  // Stepped pyramid of whole pastel eggs resting cleanly on the counter.
  for (let r = 0; r < 3; r++) {
    const count = 5 - r * 2;
    for (let i = 0; i < count; i++) {
      const ex = (i - (count - 1) / 2) * 0.42;
      const ez = 0.22 - r * 0.16;
      sphere(g, ex, 1.2 + r * 0.28, ez, 0.19, 0.25, 0.19, eggs[(i + r) % eggs.length], N, 3, 8);
    }
  }
  // Striped brick-and-cream canvas awning set high at back so the eggs stay open to view.
  for (let i = -3; i <= 3; i++) {
    const c = i % 2 ? shell : brick;
    g.box(i * w * 0.15, h - 0.1, -0.18, w * 0.152, 0.18, d * 0.92, c, B);
    sphere(g, i * w * 0.15, h - 0.24, 0.26, 0.19, 0.14, 0.1, shade(c, 0.92), B, 2, 6);
  }
}

// 4. Heap of giant grooved walnuts with a defeated iron hammer leaning at the edge.
function nutpile(g) {
  const nut = (x, y, z, r, k = 1) => {
    const c = shade(walnut, k);
    sphere(g, x, y + r * 0.72, z, r, r * 0.86, r * 0.88, c, W, 4, 9);
    // Crisp central seam ridge and warm shell highlights.
    g.box(x, y + r * 0.76, z + r * 0.02, r * 0.14, r * 1.48, r * 1.56, shade(walnutDark, k), W);
    sphere(g, x - r * 0.38, y + r * 0.96, z + r * 0.36, r * 0.26, r * 0.16, r * 0.14, shade(walnut, k * 1.25), W, 2, 6);
  };
  const spots = [
    [-0.86, 0, 0.18, 0.44, 0.95], [-0.14, 0, 0.36, 0.46, 1.05], [0.58, 0, 0.16, 0.42, 0.9],
    [-0.52, 0, -0.34, 0.44, 1.0], [0.22, 0, -0.38, 0.46, 1.08],
    [-0.4, 0.56, 0.02, 0.42, 1.04], [0.3, 0.58, -0.02, 0.42, 0.96],
    [-0.04, 1.04, -0.02, 0.4, 1.12],
  ];
  for (const [x, y, z, r, k] of spots) nut(x, y, z, r, k);
  // Defeated iron-headed wooden mallet resting beside the heap.
  g.limb([1.06, 0.06, 0.22], [1.14, 1.18, 0.14], 0.08, 0.075, oak, W, 6);
  g.box(1.14, 1.2, 0.14, 0.56, 0.28, 0.28, shade(iron, 1.18), M);
}

// 5. Leafy tree whose trunk is snugly wrapped in quilted striped mattresses.
function paddedtree(g) {
  post(g, 0, 0, 0, 2.74, 0.3, 0.26, walnutDark, W, 10);
  // Quilted cream-and-teal mattress wrapped around trunk with oak straps & dark buttons.
  g.box(0, 0.98, 0.02, 1.14, 1.56, 0.96, shell, B);
  for (const i of [-1, 0, 1]) {
    g.box(i * 0.34, 0.98, 0.51, 0.16, 1.56, 0.05, teal, B);
  }
  for (const y of [0.56, 1.38]) {
    g.box(0, y, 0.02, 1.24, 0.11, 1.04, oak, B);
    for (const s of [-0.28, 0.28]) {
      sphere(g, s, y + 0.02, 0.55, 0.09, 0.09, 0.06, ink, S, 2, 5);
    }
  }
  // Soft straw & cream cushions heaped safely around the roots.
  for (const [x, z, c] of [[-0.78, 0.44, straw], [-0.26, 0.64, shell], [0.34, 0.62, straw], [0.8, 0.42, shell]]) {
    sphere(g, x, 0.16, z, 0.38, 0.18, 0.3, c, B, 3, 7);
  }
  // Rounded protective leafy canopy above the padded trunk.
  const puffs = [
    [0, 2.86, 0, 1.18, 0.88, 1.02, leaf],
    [-0.78, 2.48, 0.14, 0.82, 0.64, 0.72, shade(leaf, 0.9)],
    [0.82, 2.54, -0.08, 0.86, 0.66, 0.74, shade(leaf, 1.08)],
    [-0.24, 3.36, 0.18, 0.78, 0.6, 0.68, shade(leaf, 1.12)],
    [0.36, 3.24, 0.22, 0.68, 0.54, 0.62, shade(leaf, 0.96)],
  ];
  for (const [x, y, z, rx, ry, rz, c] of puffs) sphere(g, x, y, z, rx, ry, rz, c, L, 4, 9);
}

// 6. Stacked bales of golden straw stuffing cinched with twin brick-red straps.
function bales(g) {
  const bale = (x, y, z, w, h, d, c, strap) => {
    g.box(x, y + h * 0.5, z, w, h, d, c, B);
    for (const s of [-0.36, 0.36]) {
      g.box(x + s * w, y + h * 0.5, z, w * 0.12, h * 1.03, d * 1.04, strap, B);
    }
    // Fluffy peeking stuffing tufts along the front seam.
    for (const [dx, dy] of [[-0.42, 0.26], [0.06, 0.72], [0.38, 0.42]]) {
      sphere(g, x + dx * w, y + dy * h, z + d * 0.51, 0.2, 0.16, 0.09, shade(c, 1.12), N, 2, 6);
    }
  };
  bale(-0.82, 0, 0.06, 1.54, 0.98, 1.04, straw, brick);
  bale(0.82, 0, -0.06, 1.54, 0.98, 1.04, shell, teal);
  bale(0.02, 0.98, 0, 1.52, 0.98, 1.02, straw, brick);
}

const meshes = { incubator, panerack, eggstall, nutpile, paddedtree, bales };
// Cozy protective eggshell-gold afternoon haze; softer inside Tient-Bon.
const bank = [0.95, 0.9, 0.78, 0.1];
const townBank = [0.95, 0.9, 0.78, 0.05];
const warm = [1.0, 0.84, 0.44], sheen = [0.76, 0.92, 1.0];

function buildUnbroken(base, area, ground, lib, entities, town = false) {
  if (!base || base.horizon || !lib?.models || !area.blocked) return base;
  const removed = new Set(), statics = [], lights = [];
  const occupied = new Set([...area.entities, ...entities, ...(area.doors || [])].map(e => e.y * area.width + e.x));
  for (const f of area.flora || []) {
    if (!Object.hasOwn(meshes, f.model)) continue;
    if (!f.cells?.length || f.cells.some(([i, j]) => !area.blocked[j]?.[i] || occupied.has(j * area.width + i))) continue;
    const { x, z, tall, wide } = f, y = ground.heightAt(x, z);
    removed.add(f);
    const scale = ({
      incubator: wide / 3.45,
      panerack: tall / 3.2,
      eggstall: wide / 2.85,
      nutpile: wide / 2.65,
      paddedtree: tall / 4.05,
      bales: wide / 3.35,
    })[f.model] ?? 1;
    const put = (name, h = 0, d = 0, opts = {}, dx = 0) => {
      const model = 'unbroken:' + name;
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
      case 'incubator':
        glowAt(0, 2.74, 0.24, 4.75, warm, 1.05);
        break;
      case 'panerack':
        glowAt(0, 1.66, 0.22, 3.65, sheen, 0.62);
        break;
      case 'eggstall':
        if (town) glowAt(0, 1.9, 0.35, 4.0, warm, 0.58);
        break;
      case 'paddedtree':
        if (town) glowAt(0, 2.0, 0.45, 3.6, warm, 0.42);
        break;
    }
  }
  const retain = o => !removed.has(o.propOrigin);
  return {
    ...base,
    statics: base.statics.filter(retain).concat(statics),
    lights: (base.lights || []).filter(retain).concat(lights),
    horizon: { zone: 29, bank: town ? townBank : bank },
  };
}
export function unbrokenScene(base, area, ground, lib, entities = []) {
  return area?.id === 'coque.wild' ? buildUnbroken(base, area, ground, lib, entities, false) : base;
}
export function unbrokenTownScene(base, area, ground, lib, entities = []) {
  return area?.id === 'coque.town' ? buildUnbroken(base, area, ground, lib, entities, true) : base;
}
