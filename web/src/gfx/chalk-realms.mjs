// Stage pieces for Le Pays où rien ne s'efface (zone 31):
// school blackboards covered in unerasable sums, four-winter snowmen wearing
// spectacles and red scarves, thick walls of overlapping posters, stained laundry
// lines gently swaying, outdoor checkered tables ringed with wine stains, and
// flagstones worn hollow by repeated footsteps. Local coordinates fit Int16 (1/6000).
import { sculpture } from './clairval.mjs';
import { CLS } from './materials.mjs';

const { sin, cos, PI } = Math, T = 2 * PI;
const W = CLS.WOOD, M = CLS.METAL, S = CLS.STONE, B = CLS.CLOTH,
  N = CLS.SNOW, C = CLS.CRYSTAL;

const shade = (c, k) => c.map(v => Math.max(0, Math.min(255, Math.round(v * k))));
const slate = [44, 70, 76], chalk = [247, 245, 236], oak = [176, 122, 72],
  walnut = [116, 78, 46], rose = [244, 168, 170], sky = [158, 204, 248],
  snow = [236, 242, 248], dusty = [196, 202, 212], stone = [168, 158, 152],
  wine = [142, 36, 74], ink = [52, 64, 142], mud = [140, 96, 56],
  iron = [78, 78, 88], red = [212, 62, 58], loaf = [210, 154, 86],
  papers = [[245, 235, 204], [219, 87, 76], [87, 143, 219], [245, 189, 66], [138, 184, 122], [250, 247, 240]];

function post(g, x, z, y, h, r, s, c, k = W, n = 10) {
  g.limb([x, y, z], [x, y + h, z], r, s, c, k, n);
}
function sphere(g, x, y, z, rx, ry, rz, c, k = B, rings = 5, segs = 8) {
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
function disc(g, x, y, z, r, h, c, k = S, n = 10) {
  post(g, x, z, y, h, r, r, c, k, n);
}

// 1. Standing school blackboard layered in chalk lines and rose-barred tallies.
function tallyslate(g) {
  const w = 2.08, y = 0.78, h = 2.12;
  for (const s of [-1, 1]) {
    g.box(s * w * 0.48, (y + h + 0.16) * 0.5, 0, 0.17, y + h + 0.16, 0.18, shade(oak, 0.9), W);
    g.box(s * w * 0.48, 0.08, 0.1, 0.24, 0.16, 0.82, walnut, W);
    g.limb([s * w * 0.48, 0.14, -0.34], [s * w * 0.48, y + h * 0.45, -0.06], 0.065, 0.06, walnut, W, 6);
  }
  // Thick slate board + oak surround frame.
  g.box(0, y + h * 0.5, 0, w, h, 0.16, slate, S);
  g.box(0, y + h * 0.5, 0.085, w * 0.94, h * 0.92, 0.025, shade(slate, 0.86), S);
  for (const fy of [y - 0.06, y + h + 0.05]) {
    g.box(0, fy, 0.02, w * 1.12, 0.14, 0.26, shade(oak, 1.08), W);
  }
  // Six crowded chalk rows that never wipe clean.
  const lineLens = [
    [0.34, 0.24, 0.36, 0.18],
    [0.2, 0.42, 0.28, 0.22],
    [0.38, 0.18, 0.26, 0.3],
    [0.26, 0.32, 0.38],
    [0.22, 0.28, 0.22],
    [0.3, 0.26],
  ];
  for (let r = 0; r < lineLens.length; r++) {
    let lx = -w * 0.41;
    const ly = y + h * (0.14 + r * 0.145);
    for (let i = 0; i < lineLens[r].length; i++) {
      const len = lineLens[r][i];
      const col = (r + i) % 5 === 0 ? rose : (r * 3 + i) % 7 === 0 ? sky : chalk;
      g.box(lx + len * 0.5, ly, 0.105, len, 0.065, 0.03, col, N);
      lx += len + 0.1;
    }
  }
  // Barred tally of fours scratched boldly in chalk and crossed in rose.
  for (let i = 0; i < 4; i++) {
    g.box(w * (0.16 + i * 0.068), y + h * 0.72, 0.115, 0.048, 0.42, 0.03, chalk, N);
  }
  g.box(w * 0.262, y + h * 0.72, 0.13, 0.62, 0.055, 0.03, rose, N);
  // Chalk ledge holding three worn chalk stubs (white, rose, sky).
  g.box(0, y - 0.01, 0.22, w * 0.92, 0.08, 0.22, shade(oak, 0.86), W);
  const stubs = [[-0.56, chalk], [-0.08, rose], [0.42, sky]];
  for (const [sx, col] of stubs) {
    g.box(sx, y + 0.055, 0.24, 0.24, 0.065, 0.065, col, N);
  }
}

// 2. Four-winter snowman dusted grey on the base, wearing spectacles, red scarf and holding a loaf.
function oldsnowman(g) {
  sphere(g, 0, 0.1, 0, 0.96, 0.16, 0.86, dusty, N, 3, 9);
  sphere(g, 0, 0.64, 0, 0.68, 0.58, 0.62, shade(snow, 0.94), N, 5, 10);
  sphere(g, 0, 1.38, 0, 0.5, 0.44, 0.46, snow, N, 5, 10);
  sphere(g, 0, 1.98, 0, 0.36, 0.34, 0.34, chalk, N, 5, 10);
  // Coal eyes & round iron spectacles.
  for (const s of [-1, 1]) {
    sphere(g, s * 0.13, 2.02, 0.28, 0.055, 0.055, 0.045, iron, S, 2, 6);
    g.box(s * 0.13, 2.09, 0.34, 0.18, 0.03, 0.03, iron, M);
    g.box(s * 0.13, 1.95, 0.34, 0.18, 0.03, 0.03, iron, M);
    g.box(s * 0.22, 2.02, 0.34, 0.03, 0.15, 0.03, iron, M);
    g.box(s * 0.04, 2.02, 0.34, 0.03, 0.15, 0.03, iron, M);
  }
  g.box(0, 2.03, 0.34, 0.07, 0.03, 0.03, iron, M);
  // Red wool scarf + hanging tail.
  post(g, 0, 0, 1.66, 0.14, 0.42, 0.38, red, B, 10);
  g.box(0.24, 1.32, 0.38, 0.18, 0.62, 0.09, shade(red, 0.9), B);
  // Twig arms cradling a golden scored loaf.
  for (const s of [-1, 1]) {
    g.limb([s * 0.4, 1.4, 0.04], [s * 0.78, 1.24, 0.34], 0.045, 0.032, walnut, W, 6);
  }
  sphere(g, -0.02, 1.2, 0.48, 0.36, 0.16, 0.22, loaf, B, 3, 8);
  for (let i = -1; i <= 1; i++) {
    g.box(i * 0.13, 1.33, 0.56, 0.04, 0.06, 0.04, shade(chalk, 0.92), N);
  }
  // Coal buttons down the snowy coat.
  for (const by of [0.95, 1.18, 1.44]) {
    sphere(g, 0, by, 0.58 - (by - 0.95) * 0.22, 0.055, 0.055, 0.045, iron, S, 2, 6);
  }
}

// 3. Stone wall crusted in overlapping layers of old posters and fallen scraps.
function posterwall(g) {
  const w = 2.52, h = 2.18;
  g.box(0, h * 0.5, -0.1, w, h, 0.32, shade(stone, 0.88), S);
  g.box(0, h + 0.08, -0.1, w * 1.07, 0.18, 0.44, shade(stone, 1.08), S);
  const layout = [
    [-0.84, 0.46, 0.62, 0.7, 0], [-0.28, 0.52, 0.64, 0.68, 2], [0.42, 0.44, 0.7, 0.66, 3], [0.88, 0.52, 0.54, 0.72, 1],
    [-0.78, 1.22, 0.66, 0.66, 4], [-0.14, 1.18, 0.74, 0.72, 5], [0.58, 1.28, 0.68, 0.64, 0],
    [-0.64, 1.72, 0.62, 0.58, 1], [0.02, 1.76, 0.64, 0.54, 3], [0.68, 1.74, 0.62, 0.56, 2],
    [-0.36, 0.96, 0.58, 0.54, 5], [0.3, 1.48, 0.58, 0.54, 4],
  ];
  layout.forEach(([px, py, pw, ph, ci], i) => {
    const pz = 0.07 + i * 0.012;
    const col = shade(papers[ci], 0.9 + (i % 4) * 0.03);
    g.box(px, py, pz, pw, ph, 0.035, col, N);
    g.box(px - pw * 0.06, py + ph * 0.22, pz + 0.022, pw * 0.68, ph * 0.1, 0.02, iron, B);
    g.box(px - pw * 0.08, py - ph * 0.06, pz + 0.022, pw * 0.52, ph * 0.08, 0.02, iron, B);
  });
  // Three crumpled fallen bills piled along the foot of the wall.
  for (let i = 0; i < 3; i++) {
    sphere(g, (i - 1) * 0.82, 0.08, 0.24 + (i % 2) * 0.08, 0.28, 0.09, 0.16, papers[i * 2], N, 2, 6);
  }
}

// 4. Twin oak posts and wicker basket; three stained hanging sheets sway gently.
function stainedsheets(g) {
  const hw = 1.88, h = 2.66;
  for (const s of [-1, 1]) {
    sphere(g, s * hw, 0.14, 0, 0.28, 0.18, 0.26, shade(stone, 0.82), S, 3, 7);
    post(g, s * hw, 0, 0.04, h, 0.095, 0.08, oak, W, 8);
    sphere(g, s * hw, h + 0.12, 0, 0.16, 0.16, 0.16, shade(oak, 1.14), W, 3, 7);
  }
  g.limb([-hw, h * 0.86, 0], [hw, h * 0.86, 0], 0.034, 0.034, chalk, B, 5);
  // Wicker laundry basket resting beneath the right sheet.
  post(g, hw * 0.58, 0.34, 0.02, 0.38, 0.34, 0.42, oak, W, 10);
  sphere(g, hw * 0.58, 0.42, 0.34, 0.31, 0.12, 0.29, chalk, N, 2, 7);
}
// Animated child mesh: three white sheets marked permanently with wine, ink and mud.
function stainedcloth(g) {
  const stains = [wine, ink, mud];
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 1.14, sw = 0.86, sh = i === 1 ? 1.24 : 1.1;
    // Double-sided sheet so it reads cleanly even as the breeze turns it.
    g.box(x, -sh * 0.5, 0.02, sw, sh, 0.06, shade(chalk, 1 - i * 0.02), N);
    g.box(x, -sh + 0.06, 0.05, sw * 1.01, 0.11, 0.04, sky, B);
    // Large stubborn stain on front & back + smaller drip underneath.
    const st = stains[i];
    sphere(g, x + (i - 1) * 0.09, -sh * 0.4, 0.06, sw * 0.27, sh * 0.19, 0.035, st, B, 3, 7);
    sphere(g, x - (i - 1) * 0.08, -sh * 0.68, 0.06, sw * 0.12, sh * 0.08, 0.035, shade(st, 1.14), B, 2, 6);
    sphere(g, x + (i - 1) * 0.09, -sh * 0.4, -0.02, sw * 0.25, sh * 0.17, 0.035, st, B, 3, 7);
    for (const s of [-1, 1]) {
      g.box(x + s * sw * 0.34, 0.02, 0.04, 0.075, 0.2, 0.075, shade(oak, 1.2), W);
    }
  }
}

// 5. Outdoor checkered table ringed with Sunday wine marks, three blue plates and a bottle.
function stainedtable(g) {
  const w = 2.86, y = 0.86, d = 1.48;
  for (const s of [-1, 1]) for (const sz of [-0.52, 0.52]) {
    g.box(s * w * 0.42, y * 0.5, sz, 0.16, y, 0.16, walnut, W);
  }
  g.box(0, y, 0, w, 0.15, d, chalk, N);
  // Red-and-chalk checkered cloth overhang on both long sides.
  for (const sz of [1, -1]) {
    const faceZ = sz * (d * 0.5 + 0.02);
    g.box(0, y - 0.18, faceZ, w, 0.32, 0.05, shade(chalk, 0.94), N);
    for (let i = -2; i <= 2; i++) {
      g.box(i * w * 0.2, y - 0.18, faceZ + sz * 0.028, w * 0.09, 0.32, 0.03, red, B);
    }
  }
  // Seven persistent Sunday wine rings stamped across the cloth top.
  const rings = [[-1.02, -0.34], [-0.58, 0.3], [-0.14, -0.08], [0.22, -0.38], [0.54, 0.24], [0.96, -0.18], [-0.84, 0.24]];
  rings.forEach(([rx, rz], i) => {
    const rr = 0.14 + (i % 3) * 0.025;
    disc(g, rx, y + 0.078, rz, rr, 0.014, shade(wine, 1.15), B, 9);
    disc(g, rx, y + 0.084, rz, rr * 0.64, 0.014, chalk, N, 9);
  });
  // Three sky-blue stoneware plates (one place conspicuously bare beside the others).
  for (const px of [-0.9, 0.18, 0.94]) {
    disc(g, px, y + 0.09, 0.22, 0.24, 0.045, sky, S, 10);
    disc(g, px, y + 0.125, 0.22, 0.15, 0.025, chalk, N, 10);
  }
  // Tall wine bottle catching a faint ruby sheen.
  post(g, -0.24, -0.26, y + 0.075, 0.44, 0.11, 0.1, [118, 38, 72], C, 9);
  post(g, -0.24, -0.26, y + 0.515, 0.18, 0.048, 0.045, [148, 48, 86], C, 8);
}

// 6. Flagstone worn deep by repeated footprints going and coming, plus a basket of hard loaves.
function footstone(g) {
  const w = 2.74, d = 1.38;
  g.box(0, 0.14, 0, w, 0.28, d, stone, S);
  g.box(0, 0.285, 0, w * 0.95, 0.04, d * 0.92, shade(stone, 1.1), S);
  // Five recessed worn pairs of sole-and-heel marks marching across the slab.
  for (let i = 0; i < 5; i++) {
    const fx = (i - 2) * 0.5, fz = (i % 2 ? 1 : -1) * 0.22;
    disc(g, fx, 0.305, fz, 0.18, 0.03, shade(stone, 0.42), S, 8);
    disc(g, fx + 0.2, 0.308, fz, 0.11, 0.03, shade(stone, 0.42), S, 8);
  }
  // Small woven basket set on the back right corner with two stubborn loaves.
  post(g, 0.96, -0.34, 0.28, 0.38, 0.26, 0.31, oak, W, 9);
  sphere(g, 0.86, 0.66, -0.34, 0.18, 0.14, 0.15, loaf, B, 3, 7);
  sphere(g, 1.07, 0.69, -0.32, 0.17, 0.15, 0.14, shade(loaf, 1.12), B, 3, 7);
}

const meshes = {
  tallyslate, oldsnowman, posterwall, stainedsheets, stainedcloth, stainedtable, footstone,
};
// Crisp chalk-ivory haze that never lifts; softer inside Toujours-Là.
const bank = [0.92, 0.91, 0.89, 0.09];
const townBank = [0.92, 0.91, 0.89, 0.045];
const chalkGlow = [0.88, 0.94, 1.0];
const wineGlow = [1.0, 0.72, 0.78];

function buildChalk(base, area, ground, lib, entities, town = false) {
  if (!base || base.horizon || !lib?.models || !area.blocked) return base;
  const removed = new Set(), statics = [], lights = [];
  const occupied = new Set([...area.entities, ...entities, ...(area.doors || [])].map(e => e.y * area.width + e.x));
  for (const f of area.flora || []) {
    if (!Object.hasOwn(meshes, f.model) || f.model === 'stainedcloth') continue;
    if (!f.cells?.length || f.cells.some(([i, j]) => !area.blocked[j]?.[i] || occupied.has(j * area.width + i))) continue;
    const { x, z, tall, wide } = f, y = ground.heightAt(x, z);
    removed.add(f);
    const scale = ({
      tallyslate: tall / 3.25,
      oldsnowman: tall / 2.65,
      posterwall: wide / 2.6,
      stainedsheets: wide / 3.95,
      stainedtable: wide / 3.05,
      footstone: wide / 2.85,
    })[f.model] ?? 1;
    const put = (name, h = 0, d = 0, opts = {}, dx = 0) => {
      const model = 'chalk:' + name;
      if (!lib.models.has(model)) lib.models.set(model, sculpture(meshes[name]));
      const part = { model, x: x + dx * scale, y: y + h * scale, z: z + d * scale, scale, yaw: 0, radius: 6, ...opts };
      statics.push(part);
      return part;
    };
    const body = put(f.model);
    function glowAt(dx, h, d, r, color = chalkGlow, power = 0.55) {
      const site = { x: x + dx * scale, y: y + h * scale, z: z + d * scale, r, color };
      (body.halos ??= []).push(site);
      if (power) lights.push({ x: site.x, y: site.y, z: site.z, radius: r, color: color.map(v => v * power) });
    }
    switch (f.model) {
      case 'tallyslate':
        glowAt(0, 1.85, 0.35, 4.35, chalkGlow, 0.62);
        break;
      case 'stainedsheets':
        put('stainedcloth', 2.26, 0, { swayYaw: true, phase: x * 0.27 + z * 0.19 });
        break;
      case 'stainedtable':
        glowAt(-0.24, 1.25, -0.22, 3.6, wineGlow, 0.45);
        break;
      case 'posterwall':
        if (town) glowAt(0, 1.6, 0.35, 3.5, chalkGlow, 0.42);
        break;
      case 'footstone':
        if (town) glowAt(0, 0.9, 0.25, 3.0, chalkGlow, 0.36);
        break;
    }
  }
  const retain = o => !removed.has(o.propOrigin);
  return {
    ...base,
    statics: base.statics.filter(retain).concat(statics),
    lights: (base.lights || []).filter(retain).concat(lights),
    horizon: { zone: 31, bank: town ? townBank : bank },
  };
}
export function chalkScene(base, area, ground, lib, entities = []) {
  return area?.id === 'craie.wild' ? buildChalk(base, area, ground, lib, entities, false) : base;
}
export function chalkTownScene(base, area, ground, lib, entities = []) {
  return area?.id === 'craie.town' ? buildChalk(base, area, ground, lib, entities, true) : base;
}
