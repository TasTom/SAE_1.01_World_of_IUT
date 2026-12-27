// Stage pieces for Le Pays grand ouvert (zone 30):
// freestanding chalk doorframes swung wide open in empty meadows, clotheslines
// straining in a steady breeze, gaping travelling trunks, wall-less window frames
// with streaming curtains, leaning stacks of unhinged painted doors, and jam stalls
// with every lid floating in mid-air. Local coordinates fit Int16 bounds (1/6000).
import { sculpture } from './clairval.mjs';
import { CLS } from './materials.mjs';

const { sin, cos, PI } = Math, T = 2 * PI;
const W = CLS.WOOD, M = CLS.METAL, S = CLS.STONE, B = CLS.CLOTH,
  N = CLS.SNOW, C = CLS.CRYSTAL;

const shade = (c, k) => c.map(v => Math.max(0, Math.min(255, Math.round(v * k))));
const blue = [66, 128, 199], red = [204, 76, 61], ochre = [230, 163, 56],
  sage = [117, 168, 117], chalk = [247, 242, 224], oak = [163, 112, 66],
  walnut = [108, 72, 42], iron = [87, 76, 82], brass = [245, 199, 87],
  clay = [199, 117, 76], silver = [220, 226, 236],
  paint = [blue, red, ochre, sage],
  jams = [[158, 76, 143], [245, 168, 51], [209, 61, 71], [143, 179, 76], [84, 158, 214]];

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
function doorLeaf(g, x, y, z, w, h, d, c, yaw = 0) {
  const ca = cos(yaw), sa = sin(yaw);
  const box = (lx, ly, lz, bw, bh, bd, col, k = W) => {
    const px = x + lx * ca - lz * sa, pz = z + lx * sa + lz * ca;
    if (Math.abs(yaw) < 0.01) g.box(px, y + ly, pz, bw, bh, bd, col, k);
    else {
      const hw = bw * 0.5, hh = bh * 0.5, hd = bd * 0.5;
      const pt = (u, v, w2) => [px + u * ca - w2 * sa, y + ly + v, pz + u * sa + w2 * ca];
      g.quad(pt(-hw, -hh, hd), pt(hw, -hh, hd), pt(hw, hh, hd), pt(-hw, hh, hd), col, k);
      g.quad(pt(hw, -hh, -hd), pt(-hw, -hh, -hd), pt(-hw, hh, -hd), pt(hw, hh, -hd), shade(col, 0.8), k);
      g.quad(pt(-hw, hh, hd), pt(hw, hh, hd), pt(hw, hh, -hd), pt(-hw, hh, -hd), shade(col, 1.12), k);
      g.quad(pt(hw, -hh, hd), pt(hw, -hh, -hd), pt(hw, hh, -hd), pt(hw, hh, hd), shade(col, 0.9), k);
      g.quad(pt(-hw, -hh, -hd), pt(-hw, -hh, hd), pt(-hw, hh, hd), pt(-hw, hh, -hd), shade(col, 0.85), k);
    }
  };
  box(0, h * 0.5, 0, w, h, d, c, W);
  for (const vy of [0.27, 0.72]) {
    box(0, h * vy, d * 0.52, w * 0.68, h * 0.32, 0.04, shade(c, 0.74), W);
  }
  const kx = x + w * 0.32 * ca - d * 0.72 * sa;
  const kz = z + w * 0.32 * sa + d * 0.72 * ca;
  sphere(g, kx, y + h * 0.48, kz, w * 0.12, w * 0.12, w * 0.09, brass, M, 2, 6);
}

// 1. Standalone chalk-white doorframe standing wide open with nothing behind it.
function lonedoor(g) {
  const w = 1.72, h = 2.86;
  // Low stone-and-chalk threshold step sitting flush in the grass.
  g.box(0, 0.09, 0.12, w * 1.48, 0.18, 1.18, shade(chalk, 0.84), S);
  for (const s of [-1, 1]) {
    g.box(s * w * 0.56, h * 0.5 + 0.14, 0, 0.24, h, 0.28, chalk, W);
  }
  g.box(0, h + 0.22, 0, w * 1.38, 0.28, 0.36, chalk, W);
  g.box(0, h + 0.44, 0, w * 1.16, 0.16, 0.26, blue, W);
  // Wide-open painted blue leaf swung half round on brass hinges.
  doorLeaf(g, w * 0.78, 0.18, 0.58, w * 0.82, h * 0.94, 0.16, blue, 0.92);
  // Brass hinge knuckles gleaming along the open jamb.
  for (const y of [0.68, 2.28]) sphere(g, w * 0.45, y, 0.14, 0.08, 0.12, 0.07, brass, M, 2, 6);
}

// 2. Twin oak clothesline posts carrying a taut chalk rope and fluttering washing.
function washline(g) {
  const hw = 1.88, h = 2.82;
  for (const s of [-1, 1]) {
    sphere(g, s * hw, 0.14, 0, 0.3, 0.18, 0.28, shade(chalk, 0.78), S, 3, 7);
    post(g, s * hw, 0, 0.04, h, 0.095, 0.08, oak, W, 8);
    sphere(g, s * hw, h + 0.12, 0, 0.16, 0.16, 0.16, shade(oak, 1.15), W, 3, 7);
  }
  // Taut line + wicker chalk laundry basket resting underneath.
  g.limb([-hw, h * 0.86, 0], [hw, h * 0.86, 0], 0.032, 0.032, chalk, B, 5);
  post(g, hw * 0.58, 0.28, 0.02, 0.36, 0.38, 0.44, oak, W, 10);
  sphere(g, hw * 0.58, 0.38, 0.28, 0.34, 0.14, 0.32, chalk, N, 2, 7);
}
// Animated child mesh: four pieces of bright laundry straining briskly eastward in the wind.
function washcloth(g) {
  const cols = [chalk, red, blue, ochre];
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.86, len = i % 2 ? 1.18 : 1.02, c = cols[i];
    g.quad([x - 0.3, 0, 0], [x + 0.3, 0, 0],
      [x + 0.62, -len + 0.24, 0.42], [x + 0.02, -len + 0.16, 0.38], c, B);
    g.quad([x + 0.3, 0, 0.02], [x - 0.3, 0, 0.02],
      [x + 0.02, -len + 0.16, 0.4], [x + 0.62, -len + 0.24, 0.44], shade(c, 0.84), B);
    for (const s of [-0.2, 0.2]) g.box(x + s, 0.03, 0.04, 0.07, 0.18, 0.07, oak, W);
  }
}

// 3. Gaping wooden travelling trunk reinforced in iron with a summer dress spilling out.
function opentrunk(g) {
  const w = 2.86, h = 0.98, d = 1.32;
  g.box(0, h * 0.5, 0, w, h, d, oak, W);
  g.box(0, h + 0.04, 0, w * 0.94, 0.1, d * 0.9, shade(chalk, 0.9), B);
  for (const s of [-1, 1]) {
    g.box(s * w * 0.32, h * 0.5, 0, 0.2, h * 1.04, d * 1.04, iron, M);
    sphere(g, s * w * 0.51, h * 0.58, 0, 0.08, 0.14, 0.16, brass, M, 2, 6);
  }
  g.box(0, h * 0.72, d * 0.52, 0.34, 0.28, 0.08, brass, M);
  // Lid thrown wide back showing cream quilted cloth lining.
  g.box(0, h + 0.68, -d * 0.52, w, 1.32, 0.18, shade(oak, 1.08), W);
  g.box(0, h + 0.68, -d * 0.41, w * 0.9, 1.12, 0.06, chalk, N);
  for (const s of [-1, 1]) g.box(s * w * 0.32, h + 0.68, -d * 0.42, 0.18, 1.32, 0.08, iron, M);
  // Flowing sky-blue summer dress & bright folded clothes overflowing the edge.
  g.quad([-0.92, h + 0.06, 0.1], [-0.14, h + 0.06, 0.1],
    [-0.1, 0.24, d * 0.64], [-1.02, 0.2, d * 0.6], [156, 206, 248], B);
  for (const [x, c] of [[0.14, red], [0.58, ochre], [0.98, sage]]) {
    sphere(g, x, h + 0.18, 0.08, 0.32, 0.22, 0.28, c, B, 3, 7);
  }
}

// 4. Wall-less window frame standing upright with shutters flung back and streaming curtain.
function shutterframe(g) {
  const w = 1.62, y0 = 1.12, h = 1.72;
  for (const s of [-1, 1]) {
    g.box(s * w * 0.54, (y0 + h) * 0.5, 0, 0.22, y0 + h, 0.24, oak, W);
  }
  g.box(0, y0, 0, w * 1.28, 0.2, 0.42, chalk, W);
  g.box(0, y0 + h, 0, w * 1.24, 0.22, 0.36, chalk, W);
  g.box(0, y0 + h * 0.5, 0, w * 1.02, 0.09, 0.12, chalk, W);
  g.box(0, y0 + h * 0.5, 0, 0.09, h, 0.12, chalk, W);
  // Both painted sage shutters flung wide open.
  for (const s of [-1, 1]) {
    const sx = s * w * 0.96;
    g.box(sx, y0 + h * 0.5, 0.12, 0.82, h, 0.14, sage, W);
    for (let i = 0; i < 5; i++) {
      g.box(sx, y0 + 0.2 + i * 0.32, 0.2, 0.62, 0.11, 0.04, shade(sage, 0.72), W);
    }
  }
  // Golden brass trinket bar glinting on the windowsill.
  g.box(0, y0 + 0.14, 0.14, 0.82, 0.08, 0.18, ochre, C);
}
// Animated streaming chalk curtain blowing outward from the open window frame.
function curtainwind(g) {
  g.quad([-0.42, 0.72, 0.06], [0.42, 0.72, 0.06],
    [0.82, -0.58, 0.56], [0.06, -0.66, 0.5], chalk, N);
  g.quad([0.42, 0.72, 0.08], [-0.42, 0.72, 0.08],
    [0.06, -0.66, 0.52], [0.82, -0.58, 0.58], [255, 224, 156], N);
}

// 5. Four painted doors lifted off their hinges leaning together on an oak skid.
function doorpile(g) {
  g.box(0, 0.08, 0, 2.74, 0.16, 1.38, walnut, W);
  for (let i = 0; i < 4; i++) {
    doorLeaf(g, (i - 1.5) * 0.56, 0.16, -0.34 + i * 0.22, 0.96, 1.92 + (i % 2) * 0.22, 0.14, paint[i], 0.06 * (i - 1.5));
  }
  // Loose unbolted iron hinges stacked beside the doors.
  for (let i = 0; i < 3; i++) {
    g.box(1.38, 0.12 + i * 0.09, 0.36, 0.32, 0.07, 0.12, shade(iron, 1.35 + i * 0.12), M);
  }
}

// 6. Jam stall displaying five bright jars with every metal lid floating above its jar.
function lidstall(g) {
  const w = 2.78, y = 0.96;
  for (const s of [-1, 1]) for (const sz of [-0.42, 0.42]) {
    g.box(s * w * 0.46, y * 0.5, sz, 0.16, y, 0.16, walnut, W);
  }
  g.box(0, y, 0, w * 1.06, 0.16, 1.24, oak, W);
  g.box(0, y * 0.52, 0.56, w * 0.94, 0.52, 0.08, red, B);
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.52;
    const h = 0.48 + (i % 2) * 0.1;
    post(g, x, 0.08, y + 0.08, h, 0.2, 0.2, jams[i], C, 9);
    post(g, x, 0.08, y + 0.08 + h, 0.07, 0.22, 0.22, chalk, N, 9);
  }
}
// Animated hovering jar lids bobbing smoothly above the jam stall.
function floatinglids(g) {
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.52;
    const dy = (i % 3) * 0.22;
    post(g, x, 0.08, dy, 0.1, 0.21, 0.21, i % 2 ? clay : silver, M, 9);
    sphere(g, x, dy + 0.1, 0.08, 0.08, 0.05, 0.08, shade(chalk, 0.95), M, 2, 6);
  }
}

const meshes = {
  lonedoor, washline, washcloth, opentrunk, shutterframe,
  curtainwind, doorpile, lidstall, floatinglids,
};
// Bright drafty morning chalk-blue mist; softer inside Entrez-Donc.
const bank = [0.88, 0.91, 0.94, 0.09];
const townBank = [0.88, 0.91, 0.94, 0.045];
const sunbeam = [1.0, 0.88, 0.58];

function buildThreshold(base, area, ground, lib, entities, town = false) {
  if (!base || base.horizon || !lib?.models || !area.blocked) return base;
  const removed = new Set(), statics = [], lights = [];
  const occupied = new Set([...area.entities, ...entities, ...(area.doors || [])].map(e => e.y * area.width + e.x));
  for (const f of area.flora || []) {
    if (!Object.hasOwn(meshes, f.model) || f.model === 'washcloth' || f.model === 'curtainwind' || f.model === 'floatinglids') continue;
    if (!f.cells?.length || f.cells.some(([i, j]) => !area.blocked[j]?.[i] || occupied.has(j * area.width + i))) continue;
    const { x, z, tall, wide } = f, y = ground.heightAt(x, z);
    removed.add(f);
    const scale = ({
      lonedoor: tall / 3.55,
      washline: wide / 4.05,
      opentrunk: wide / 3.15,
      shutterframe: tall / 3.05,
      doorpile: wide / 2.95,
      lidstall: wide / 3.0,
    })[f.model] ?? 1;
    const put = (name, h = 0, d = 0, opts = {}, dx = 0) => {
      const model = 'threshold:' + name;
      if (!lib.models.has(model)) lib.models.set(model, sculpture(meshes[name]));
      const part = { model, x: x + dx * scale, y: y + h * scale, z: z + d * scale, scale, yaw: 0, radius: 6, ...opts };
      statics.push(part);
      return part;
    };
    const body = put(f.model);
    function glowAt(dx, h, d, r, color = sunbeam, power = 0.72) {
      const site = { x: x + dx * scale, y: y + h * scale, z: z + d * scale, r, color };
      (body.halos ??= []).push(site);
      if (power) lights.push({ x: site.x, y: site.y, z: site.z, radius: r, color: color.map(v => v * power) });
    }
    switch (f.model) {
      case 'lonedoor':
        glowAt(0, 1.55, 0.45, 4.55, sunbeam, 0.85);
        break;
      case 'washline':
        put('washcloth', 2.42, 0, { swayYaw: true, phase: x * 0.25 + z * 0.17 });
        break;
      case 'shutterframe':
        put('curtainwind', 1.98, 0.04, { swayYaw: true, phase: x * 0.31 + z * 0.19 });
        glowAt(0, 1.95, 0.36, 4.15, sunbeam, 0.8);
        break;
      case 'lidstall':
        put('floatinglids', 2.02, 0, { bob: true, bobAmp: 0.13 * scale, phase: x * 0.37 + z * 0.29 });
        if (town) glowAt(0, 1.9, 0.3, 3.8, sunbeam, 0.5);
        break;
      case 'opentrunk':
        if (town) glowAt(0, 1.1, 0.3, 3.3, sunbeam, 0.46);
        break;
    }
  }
  const retain = o => !removed.has(o.propOrigin);
  return {
    ...base,
    statics: base.statics.filter(retain).concat(statics),
    lights: (base.lights || []).filter(retain).concat(lights),
    horizon: { zone: 30, bank: town ? townBank : bank },
  };
}
export function thresholdScene(base, area, ground, lib, entities = []) {
  return area?.id === 'seuil.wild' ? buildThreshold(base, area, ground, lib, entities, false) : base;
}
export function thresholdTownScene(base, area, ground, lib, entities = []) {
  return area?.id === 'seuil.town' ? buildThreshold(base, area, ground, lib, entities, true) : base;
}
