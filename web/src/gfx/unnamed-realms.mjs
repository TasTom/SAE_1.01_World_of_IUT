// Stage pieces for Le Pays où l'on n'appelle personne (zone 33):
// crimson crier drums left mid-announcement, four-way blank signposts, laundry
// lines bearing blank white name tags, empty rocking cradles with red ribbons,
// smooth unchristened bronze bells, and great open registry books ruled with
// empty lines. Local coordinates fit Int16 bounds (quantum 1/6000).
import { sculpture } from './clairval.mjs';
import { CLS } from './materials.mjs';

const { sin, cos, PI } = Math, T = 2 * PI;
const W = CLS.WOOD, M = CLS.METAL, S = CLS.STONE, B = CLS.CLOTH,
  N = CLS.SNOW;

const shade = (c, k) => c.map(v => Math.max(0, Math.min(255, Math.round(v * k))));
const oak = [158, 112, 72], pale = [219, 184, 132], walnut = [108, 74, 46],
  paper = [250, 245, 230], red = [209, 72, 61], linen = [242, 240, 250],
  lilac = [168, 132, 214], peach = [245, 209, 189], gold = [238, 194, 86],
  bronze = [189, 140, 72], stone = [163, 158, 178], ink = [51, 46, 76],
  crimson = [143, 76, 86];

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

// 1. Crimson crier's drum on crossed oak stand with drumsticks laid across the parchment head.
function criersdrum(g) {
  const y = 0.92, r = 0.82, h = 0.86;
  for (const s of [-1, 1]) for (const sz of [-0.32, 0.32]) {
    g.box(s * 0.56, y * 0.5, sz, 0.14, y, 0.14, walnut, W);
  }
  g.box(0, y * 0.44, 0, 1.32, 0.12, 0.18, oak, W);
  post(g, 0, 0, y, h, r, r, red, B, 14);
  post(g, 0, 0, y, 0.1, r * 1.08, r * 1.08, gold, M, 14);
  post(g, 0, 0, y + h - 0.08, 0.1, r * 1.08, r * 1.08, gold, M, 14);
  post(g, 0, 0, y + h + 0.02, 0.08, r * 0.95, r * 0.95, paper, N, 14);
  // White lacing cords along the front cylinder.
  for (let i = -2; i <= 2; i++) {
    g.box(i * 0.3, y + h * 0.5, r * 0.98, 0.055, h * 0.72, 0.06, paper, B);
  }
  // Crossed pale oak drumsticks left silent on the head.
  g.limb([-0.52, y + h + 0.14, -0.22], [0.52, y + h + 0.14, 0.28], 0.045, 0.038, pale, W, 6);
  sphere(g, 0.52, y + h + 0.14, 0.28, 0.085, 0.085, 0.085, shade(pale, 1.1), W, 3, 6);
  g.limb([0.48, y + h + 0.2, -0.24], [-0.48, y + h + 0.2, 0.26], 0.045, 0.038, pale, W, 6);
  sphere(g, -0.48, y + h + 0.2, 0.26, 0.085, 0.085, 0.085, shade(pale, 1.1), W, 3, 6);
  // Unfinished announcement sheet resting beside the stand.
  g.box(1.06, 0.3, 0.62, 0.68, 0.44, 0.06, paper, N);
  g.box(0.92, 0.42, 0.66, 0.28, 0.055, 0.02, ink, B);
}

// 2. Oak signpost holding four blank directional boards with not a letter on any.
function blankpost(g) {
  g.box(0, 0.1, 0, 0.78, 0.2, 0.64, stone, S);
  g.box(0, 1.4, 0, 0.22, 2.6, 0.22, walnut, W);
  sphere(g, 0, 2.78, 0, 0.18, 0.18, 0.18, gold, M, 3, 8);
  const dirs = [[1, 2.28, 1.06, linen], [-1, 1.88, 1.24, pale], [1, 1.48, 0.96, linen], [-1, 1.08, 1.14, pale]];
  for (const [s, y, len, col] of dirs) {
    g.box(s * (len * 0.52), y, 0.12, len, 0.26, 0.09, col, N);
    sphere(g, s * (len + 0.04), y, 0.12, 0.13, 0.14, 0.06, shade(col, 0.94), N, 3, 6);
    sphere(g, s * 0.08, y, 0.18, 0.055, 0.055, 0.04, ink, M, 2, 6);
  }
}

// 3. Twin oak laundry posts and basket; animated sheets each wear a blank white name tag.
function washline(g) {
  const hw = 1.72, h = 2.48;
  for (const s of [-1, 1]) {
    sphere(g, s * hw, 0.12, 0, 0.24, 0.16, 0.24, stone, S, 3, 7);
    post(g, s * hw, 0, 0.04, h, 0.09, 0.075, oak, W, 8);
    g.box(s * hw, h - 0.1, 0, 0.14, 0.12, 0.42, oak, W);
  }
  g.limb([-hw, h - 0.04, 0], [hw, h - 0.04, 0], 0.032, 0.032, pale, B, 5);
  post(g, hw * 0.62, 0.34, 0.02, 0.38, 0.32, 0.38, oak, W, 10);
  sphere(g, hw * 0.62, 0.42, 0.34, 0.3, 0.13, 0.28, linen, N, 2, 7);
}
// Animated child mesh: four pastel sheets each carrying a sewn white tag waiting for a name.
function tagcloth(g) {
  const cols = [linen, lilac, linen, peach];
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.78, sw = 0.62, sh = i % 2 ? 1.18 : 1.02, c = cols[i];
    g.box(x, -sh * 0.5, 0.02, sw, sh, 0.055, c, N);
    g.box(x, -sh + 0.06, 0.052, sw * 0.94, 0.08, 0.03, shade(c, 0.76), B);
    // Crisp blank white name tag sewn to front & back.
    g.box(x + 0.14, -sh * 0.42, 0.062, 0.22, 0.16, 0.025, paper, N);
    g.box(x - 0.14, -sh * 0.42, -0.02, 0.22, 0.16, 0.025, paper, N);
    for (const s of [-0.22, 0.22]) g.box(x + s, 0.02, 0.04, 0.065, 0.18, 0.065, pale, W);
  }
}

// 4. Empty rocking cradle with pale wood hood, turned-down lilac quilt and red ribbon.
function emptycradle(g) {
  const w = 1.98, y = 0.38;
  for (const s of [-1, 1]) {
    g.box(s * 0.68, 0.12, 0, 0.22, 0.24, 1.16, walnut, W);
    for (const sz of [-0.56, 0.56]) sphere(g, s * 0.68, 0.2, sz, 0.13, 0.13, 0.13, oak, W, 2, 6);
  }
  g.box(0, y, 0, w, 0.16, 1.02, oak, W);
  for (const sz of [-0.48, 0.48]) g.box(0, y + 0.32, sz, w, 0.48, 0.12, pale, W);
  g.box(-w * 0.47, y + 0.46, 0, 0.13, 0.76, 1.02, pale, W);
  g.box(w * 0.47, y + 0.28, 0, 0.13, 0.42, 1.02, pale, W);
  // Curved linen cradle hood.
  sphere(g, -w * 0.3, y + 0.76, 0, 0.46, 0.4, 0.52, linen, N, 4, 9);
  // Turned-down lilac quilt & bright red ribbon.
  g.box(0.2, y + 0.26, 0, 1.24, 0.22, 0.84, lilac, B);
  g.box(-0.34, y + 0.38, 0, 0.26, 0.11, 0.88, linen, N);
  g.box(0.24, y + 0.4, 0.04, 0.58, 0.06, 0.12, red, B);
  for (let i = 0; i < 3; i++) {
    sphere(g, -0.2 + i * 0.3, 0.08, 0.72 + (i % 2) * 0.08, 0.085, 0.075, 0.085, shade(lilac, 1.08), N, 2, 6);
  }
}

// 5. Timber frame with red-tiled cap holding a smooth unchristened bronze bell.
function blankbell(g) {
  const w = 1.98, top = 2.26;
  for (const s of [-1, 1]) {
    g.box(s * w * 0.46, top * 0.5, 0, 0.22, top, 0.22, walnut, W);
    g.box(s * w * 0.46, 0.1, 0, 0.32, 0.2, 0.96, shade(walnut, 0.84), W);
  }
  g.box(0, top, 0, w * 1.12, 0.22, 0.36, oak, W);
  for (const s of [-1, 1]) g.box(s * 0.56, top + 0.2, 0, 1.24, 0.14, 0.52, shade(red, s < 0 ? 0.88 : 1), S);
  g.box(0, top - 0.16, 0, 0.2, 0.24, 0.2, stone, M);
  // Smooth bronze bell with blank center band.
  sphere(g, 0, top - 0.48, 0, 0.5, 0.34, 0.5, bronze, M, 4, 12);
  post(g, 0, 0, 0.96, 0.74, 0.56, 0.48, bronze, M, 14);
  post(g, 0, 0, 1.26, 0.16, 0.58, 0.58, shade(bronze, 1.24), M, 14);
  post(g, 0, 0, 0.86, 0.16, 0.72, 0.62, shade(bronze, 0.92), M, 14);
  sphere(g, 0, 0.76, 0, 0.18, 0.18, 0.18, shade(stone, 0.8), M, 3, 7);
  // Silent wooden striking rod leaning against the right post.
  g.box(0.56, 0.38, 0.36, 0.08, 0.76, 0.08, pale, W);
}

// 6. Carved oak lectern holding the vast open registry of blank ruled lines.
function bigbook(g) {
  const y = 1.06;
  g.box(0, 0.09, 0, 1.18, 0.18, 0.88, walnut, W);
  post(g, 0, 0, 0.16, y - 0.12, 0.22, 0.22, oak, W, 10);
  g.box(0, y, -0.02, 2.08, 0.18, 1.08, shade(oak, 1.08), W);
  // Open crimson-bound registry with blank cream pages and faint ruled lines.
  for (const s of [-1, 1]) {
    g.box(s * 0.48, y + 0.15, 0, 0.92, 0.12, 0.92, crimson, B);
    g.box(s * 0.46, y + 0.24, 0, 0.84, 0.08, 0.84, paper, N);
    for (let i = 0; i < 4; i++) {
      g.box(s * 0.46, y + 0.29, (i - 1.5) * 0.18, 0.62 - (i % 2) * 0.1, 0.02, 0.03, shade(stone, 0.82), B);
    }
  }
  g.box(0, y + 0.24, 0, 0.08, 0.12, 0.88, red, B);
  // Resting ink quill waiting for a name.
  g.limb([0.52, y + 0.3, -0.18], [0.84, y + 0.32, 0.26], 0.038, 0.03, ink, M, 6);
  sphere(g, 0.84, y + 0.34, 0.28, 0.1, 0.11, 0.14, shade(ink, 1.25), M, 2, 6);
}

const meshes = {
  criersdrum, blankpost, washline, tagcloth, emptycradle, blankbell, bigbook,
};
// Hushed lavender-ivory morning haze; gentler inside Machin-sur-Chose and Chez-Truc.
const bank = [0.91, 0.9, 0.95, 0.08];
const townBank = [0.91, 0.9, 0.95, 0.04];
const bellGlow = [0.92, 0.86, 1.0];
const bookGlow = [1.0, 0.92, 0.78];

function buildUnnamed(base, area, ground, lib, entities, town = false) {
  if (!base || base.horizon || !lib?.models || !area.blocked) return base;
  const removed = new Set(), statics = [], lights = [];
  const occupied = new Set([...area.entities, ...entities, ...(area.doors || [])].map(e => e.y * area.width + e.x));
  for (const f of area.flora || []) {
    if (!Object.hasOwn(meshes, f.model) || f.model === 'tagcloth') continue;
    if (!f.cells?.length || f.cells.some(([i, j]) => !area.blocked[j]?.[i] || occupied.has(j * area.width + i))) continue;
    const { x, z, tall, wide } = f, y = ground.heightAt(x, z);
    removed.add(f);
    const scale = ({
      criersdrum: tall / 2.25,
      blankpost: tall / 2.9,
      washline: wide / 3.7,
      emptycradle: wide / 2.35,
      blankbell: tall / 2.65,
      bigbook: tall / 1.85,
    })[f.model] ?? 1;
    const put = (name, h = 0, d = 0, opts = {}, dx = 0) => {
      const model = 'unnamed:' + name;
      if (!lib.models.has(model)) lib.models.set(model, sculpture(meshes[name]));
      const part = { model, x: x + dx * scale, y: y + h * scale, z: z + d * scale, scale, yaw: 0, radius: 6, ...opts };
      statics.push(part);
      return part;
    };
    const body = put(f.model);
    function glowAt(dx, h, d, r, color = bookGlow, power = 0.56) {
      const site = { x: x + dx * scale, y: y + h * scale, z: z + d * scale, r, color };
      (body.halos ??= []).push(site);
      if (power) lights.push({ x: site.x, y: site.y, z: site.z, radius: r, color: color.map(v => v * power) });
    }
    switch (f.model) {
      case 'washline':
        put('tagcloth', 2.4, 0, { swayYaw: true, phase: x * 0.25 + z * 0.19 });
        break;
      case 'blankbell':
        glowAt(0, 1.45, 0.25, 4.1, bellGlow, 0.56);
        break;
      case 'bigbook':
        glowAt(0, 1.45, 0.18, 3.9, bookGlow, 0.58);
        break;
      case 'criersdrum':
        if (town) glowAt(0, 1.4, 0.3, 3.4, bookGlow, 0.48);
        break;
      case 'blankpost':
        if (town) glowAt(0, 2.1, 0.25, 3.4, bookGlow, 0.44);
        break;
    }
  }
  const retain = o => !removed.has(o.propOrigin);
  return {
    ...base,
    statics: base.statics.filter(retain).concat(statics),
    lights: (base.lights || []).filter(retain).concat(lights),
    horizon: { zone: 33, bank: town ? townBank : bank },
  };
}
export function unnamedScene(base, area, ground, lib, entities = []) {
  return area?.id === 'appel.wild' ? buildUnnamed(base, area, ground, lib, entities, false) : base;
}
export function unnamedTownScene(base, area, ground, lib, entities = []) {
  return area?.id === 'appel.town' ? buildUnnamed(base, area, ground, lib, entities, true) : base;
}
