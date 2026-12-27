// Stage pieces for Le Pays a reculons (zone 24): domed brick bread ovens,
// giant fluted brioches, oak loaf racks, flour sacks, backwards signposts,
// letterboxes exhaling returned mail, piles of worn boots, an upward waterfall,
// half-houses un-building brick by brick, and Sunday kitchen tables with a tipped chair.
// Every local coordinate stays well inside Int16 packed bounds (quantum 1/6000).
import { sculpture } from './clairval.mjs';
import { CLS } from './materials.mjs';

const { sin, cos, PI } = Math, T = 2 * PI;
const W = CLS.WOOD, M = CLS.METAL, S = CLS.STONE, B = CLS.CLOTH,
  E = CLS.EMISSIVE, N = CLS.SNOW, C = CLS.CRYSTAL;

const shade = (c, k) => c.map(v => Math.max(0, Math.min(255, Math.round(v * k))));
const brick = [206, 98, 68], brickDark = [152, 68, 48], mortar = [228, 206, 174],
  crust = [214, 134, 62], crustDark = [166, 94, 42], crumb = [248, 224, 162],
  flour = [250, 242, 226], china = [250, 246, 236], sack = [184, 138, 86],
  burlap = [162, 118, 68], oak = [148, 98, 62], walnut = [102, 66, 42],
  sky = [92, 158, 226], jam = [208, 68, 88], brass = [238, 190, 94],
  ink = [52, 44, 58], foam = [228, 246, 255], deep = [74, 146, 204],
  aqua = [132, 202, 242], stone = [146, 130, 124], slate = [112, 102, 104],
  plaster = [238, 212, 174], wheat = [242, 202, 92], ember = [255, 134, 44],
  glow = [255, 224, 132], leather = [152, 92, 58],
  boots = [[164, 96, 62], [116, 78, 72], [198, 136, 78], [86, 94, 128]];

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
function loaf(g, x, y, z, w, h, d, v = 1) {
  sphere(g, x, y + h * 0.48, z, w * 0.52, h * 0.5, d * 0.54, shade(crust, v), B, 3, 9);
  for (const u of [-0.26, 0, 0.26]) {
    g.limb([x + u * w - w * 0.06, y + h * 0.84, z - d * 0.24],
      [x + u * w + w * 0.06, y + h * 0.84, z + d * 0.24], h * 0.12, h * 0.12, crumb, B, 4);
  }
}
function cob(g, x, y, z, r, v = 1) {
  sphere(g, x, y + r * 0.62, z, r, r * 0.68, r, shade(crust, v), B, 3, 9);
  g.box(x, y + r * 1.24, z, r * 1.18, r * 0.12, r * 0.16, crumb, B);
  g.box(x, y + r * 1.24, z, r * 0.16, r * 0.12, r * 1.18, crumb, B);
}
function envelope(g, x, y, z, w, h, yaw = 0, c = flour) {
  const ca = cos(yaw), sa = sin(yaw);
  const pt = (lx, ly, lz) => [x + lx * ca - lz * sa, y + ly, z + lx * sa + lz * ca];
  const hw = w * 0.5, hh = h * 0.5, d = 0.03;
  g.quad(pt(-hw, -hh, d), pt(hw, -hh, d), pt(hw, hh, d), pt(-hw, hh, d), c, N);
  g.quad(pt(hw, -hh, -d), pt(-hw, -hh, -d), pt(-hw, hh, -d), pt(hw, hh, -d), shade(c, 0.88), N);
  // Crisp flap triangle lines and red wax seal on the front face.
  g.limb(pt(-hw, hh, d + 0.01), pt(0, -hh * 0.05, d + 0.01), 0.022, 0.022, ink, B, 4);
  g.limb(pt(hw, hh, d + 0.01), pt(0, -hh * 0.05, d + 0.01), 0.022, 0.022, ink, B, 4);
  sphere(g, x + sa * (d + 0.025), y - hh * 0.08, z + ca * (d + 0.025), w * 0.14, w * 0.14, 0.035, jam, B, 2, 6);
}
function burlapSack(g, x, y, z, rx, h, rz, c, v = 1) {
  sphere(g, x, y + h * 0.2, z, rx * 1.06, h * 0.24, rz * 1.04, shade(c, 0.86 * v), B, 3, 9);
  post(g, x, z, y + h * 0.16, h * 0.56, rx * 0.94, rx * 0.72, shade(c, v), B, 10);
  // Cinched band, jam-red twine tie, and two flared cloth ears.
  post(g, x, z, y + h * 0.42, h * 0.08, rx * 0.96, rx * 0.92, shade(c, 0.72 * v), B, 10);
  post(g, x, z, y + h * 0.7, h * 0.1, rx * 0.42, rx * 0.42, jam, B, 8);
  for (const s of [-1, 1]) {
    g.limb([x + s * rx * 0.12, y + h * 0.78, z],
      [x + s * rx * 0.36, y + h * 1.02, z + s * 0.04], rx * 0.22, rx * 0.08, shade(c, 1.15 * v), B, 6);
  }
  // Stitched sky-blue flour stamp on the front belly.
  g.box(x, y + h * 0.3, z + rz * 0.88, rx * 0.62, h * 0.18, 0.06, sky, B);
}

// 1. Domed brick bread oven with glowing ember mouth, ledge loaves, chimney & baker's peel.
function breadoven(g) {
  const w = 3.8, d = 2.8, base = 0.94;
  // Coursed brick plinth leaving a dark firewood arch underneath.
  for (let r = 0; r < 3; r++) {
    for (let i = 0; i < 7; i++) {
      const x = ((i + 0.5 + (r % 2 ? 0.22 : -0.14)) / 7 - 0.5) * w * 0.94;
      if (Math.abs(x) < w * 0.16 && r < 2) continue;
      g.box(x, (r + 0.5) * base / 3, 0, w / 7 * 0.94, base / 3 * 0.88, d,
        shade(brick, 0.74 + ((i + r) % 3) * 0.11), S);
    }
  }
  // Recessed dark wood store filled with split oak logs.
  g.box(0, base * 0.35, d * 0.18, w * 0.34, base * 0.66, d * 0.56, ink, S);
  for (const [lx, ly] of [[-0.22, 0.14], [0.2, 0.14], [0, 0.34]]) {
    disc(g, lx, ly, d * 0.2, 0.13, d * 0.42, oak, W, 7);
    disc(g, lx, ly, d * 0.61, 0.11, 0.04, crumb, W, 7);
  }
  // Thick sandstone hearth slab & projecting front apron ledge pushed forward to read from above.
  g.box(0, base + 0.08, 0.14, w * 1.06, 0.18, d * 1.12, mortar, S);
  g.box(0, base + 0.06, d * 0.72, w * 0.62, 0.16, 0.78, shade(mortar, 1.08), S);
  // Baked goods resting cleanly on the exposed front ledge.
  loaf(g, -0.46, base + 0.14, d * 0.82, 0.68, 0.25, 0.34);
  cob(g, 0.42, base + 0.14, d * 0.82, 0.21);
  // Rounded brick dome built from stepped tapering courses.
  for (let r = 0; r < 7; r++) {
    const u = r / 7;
    const rx = 1.72 * Math.sqrt(1 - u * u * 0.86);
    const ry = base + 0.16 + u * 1.56;
    post(g, 0, -0.18, ry, 0.25, rx, rx * 0.93, r % 2 ? brick : brickDark, S, 16);
    if (r === 2 || r === 5) post(g, 0, -0.18, ry + 0.22, 0.04, rx * 0.96, rx * 0.94, mortar, S, 16);
  }
  sphere(g, 0, base + 1.66, -0.18, 0.66, 0.32, 0.62, shade(brick, 1.12), S, 3, 12);
  // Pale voussoir arch framing the glowing oven mouth (pushed out clear of dome overhang).
  for (let i = 0; i < 9; i++) {
    const a = i / 8 * PI;
    g.box(cos(a) * 0.78, base + 0.22 + sin(a) * 0.78, d * 0.6, 0.26, 0.26, 0.32,
      i % 2 ? crumb : mortar, S);
  }
  // Glowing embers clearly visible from high pitch.
  sphere(g, 0, base + 0.38, d * 0.46, 0.68, 0.58, 0.32, [68, 24, 18], S, 3, 10);
  sphere(g, 0, base + 0.36, d * 0.58, 0.56, 0.34, 0.22, ember, E, 3, 8);
  sphere(g, 0, base + 0.3, d * 0.67, 0.34, 0.22, 0.16, glow, E, 2, 8);
  // Rear-right brick chimney with sandstone cap.
  for (let i = 0; i < 5; i++) {
    g.box(0.92, base + 1.18 + i * 0.32, -0.62, 0.64, 0.3, 0.64,
      i % 2 ? brick : brickDark, S);
  }
  g.box(0.92, base + 2.74, -0.62, 0.86, 0.14, 0.86, mortar, S);
  // Long wooden baker's peel leaning beside the oven mouth.
  g.limb([-w * 0.54, 0, d * 0.42], [-w * 0.46, 2.78, d * 0.32], 0.055, 0.048, oak, W, 6);
  g.box(-w * 0.46, 2.86, d * 0.32, 0.44, 0.52, 0.07, crumb, W);
}

// 2. Giant fluted golden brioche on a china platter with sugar pearls.
function bigbrioche(g) {
  post(g, 0, 0, -0.05, 0.38, 1.72, 1.56, stone, S, 16);
  post(g, 0, 0, 0.32, 0.16, 2.02, 2.02, china, N, 18);
  post(g, 0, 0, 0.44, 0.06, 2.06, 2.06, sky, N, 18);
  // Twelve crisp scalloped mould folds with deeper alternating shading so they pop from above.
  for (let i = 0; i < 12; i++) {
    const a = (i + 0.5) / 12 * T;
    const ca = cos(a), sa = sin(a);
    for (let r = 0; r < 3; r++) {
      const rad = 1.08 + r * 0.21;
      sphere(g, ca * rad, 0.68 + r * 0.36, sa * rad * 0.9,
        0.41, 0.34, 0.38, i % 2 ? shade(crust, 1.14) : shade(crustDark, 0.74), B, 3, 7);
    }
  }
  sphere(g, 0, 1.38, 0, 1.62, 0.72, 1.44, crust, B, 4, 12);
  // Slightly jaunty brioche head (tête) perched askew on top.
  sphere(g, 0.12, 2.2, 0.04, 0.96, 0.74, 0.88, shade(crust, 1.1), B, 4, 12);
  sphere(g, 0.18, 2.78, 0.06, 0.64, 0.4, 0.58, shade(crust, 1.22), B, 3, 10);
  // Prominent white & blush sugar pearls sparkling over the crown at 50-degree pitch.
  for (let i = 0; i < 11; i++) {
    const a = i * 2.38, r = 0.2 + (i % 3) * 0.2;
    sphere(g, 0.16 + cos(a) * r, 3.09 - (i % 3) * 0.13, 0.06 + sin(a) * r,
      0.12, 0.11, 0.12, i % 2 ? flour : [255, 224, 228], N, 2, 6);
  }
}

// 3. Stepped four-tier oak display rack so every shelf of loaves reads cleanly from 50-degree pitch.
function loafrack(g) {
  const w = 3.2, d = 1.18, h = 2.68;
  for (const s of [-1, 1]) {
    g.box(s * w * 0.48, h * 0.42, -0.1, 0.16, h * 0.86, d * 0.96, walnut, W);
    sphere(g, s * w * 0.48, h * 0.9, -0.34, 0.14, 0.12, 0.14, oak, W, 3, 6);
  }
  g.box(0, h * 0.48, -d * 0.48, w * 0.96, h * 0.92, 0.1, shade(walnut, 0.74), W);
  for (let r = 0; r < 4; r++) {
    const y = 0.24 + r * 0.62;
    const zShelf = (1.5 - r) * 0.28;
    const depth = 0.62;
    g.box(0, y, zShelf, w * 0.96, 0.1, depth, oak, W);
    if (r % 2 === 0) {
      loaf(g, -0.96, y + 0.05, zShelf + 0.08, 0.96, 0.36, 0.46, 1.04);
      cob(g, 0.04, y + 0.05, zShelf + 0.08, 0.3, 1.08);
      loaf(g, 0.94, y + 0.05, zShelf + 0.08, 0.9, 0.34, 0.44, 0.98);
    } else {
      cob(g, -1.02, y + 0.05, zShelf + 0.08, 0.3, 0.98);
      loaf(g, -0.08, y + 0.05, zShelf + 0.08, 1.04, 0.36, 0.46, 1.1);
      for (const q of [-1, 0, 1]) {
        g.limb([0.88 + q * 0.19, y + 0.05, zShelf + 0.1 - q * 0.04],
          [0.98 + q * 0.24, y + 0.56, zShelf + 0.04 - q * 0.04], 0.09, 0.08, shade(crust, 0.98 + q * 0.08), B, 6);
      }
    }
  }
  // Narrow rear flour-dusted oak canopy so upper loaves stay completely uncovered.
  g.box(0, h, -0.44, w * 1.04, 0.12, 0.42, oak, W);
  g.box(0, h + 0.07, -0.44, w * 0.84, 0.03, 0.28, flour, N);
}

// 4. Rocky cleft with an upward-flowing cerulean waterfall thicker at the top.
function upfall(g) {
  // Tighter carved stone basin gathering water before it climbs straight up.
  post(g, 0, 0.36, -0.02, 0.16, 1.24, 1.18, deep, C, 14);
  for (const [x, z, r] of [[-1.08, 0.72, 0.32], [1.08, 0.7, 0.34], [-0.52, 1.08, 0.28], [0.5, 1.08, 0.28]]) {
    sphere(g, x, 0.16, z, r, 0.22, r * 0.86, stone, S, 3, 7);
  }
  for (const [x, z, r] of [[-0.58, 0.76, 0.2], [0.54, 0.74, 0.18], [0.0, 0.88, 0.22]]) {
    sphere(g, x, 0.15, z, r, 0.1, r * 0.72, foam, C, 2, 6);
  }
  // Warmer terracotta-slate flanking crags for crisp warm-vs-cool contrast against the waterfall.
  const pillars = [[-1.22, -0.28, 3.65, 0.56], [1.24, -0.24, 3.9, 0.58],
    [-0.68, -0.66, 4.18, 0.6], [0.68, -0.62, 4.1, 0.6], [0, -0.8, 4.02, 0.58]];
  for (let pIdx = 0; pIdx < pillars.length; pIdx++) {
    const [px, pz, h, r] = pillars[pIdx];
    for (let i = 0; i < 4; i++) {
      const y0 = i * h / 4, y1 = (i + 1) * h / 4;
      post(g, px, pz, y0, y1 - y0 + 0.08, r * (1.12 - i * 0.1), r * (1.02 - i * 0.1),
        shade(i % 2 ? stone : [126, 98, 86], 0.9 + (pIdx % 3) * 0.09), S, 7);
    }
  }
  // Upward-widening cascade ribbons (narrow near the pool, thicker near the top!).
  for (let i = 0; i < 7; i++) {
    const x0 = (i / 6 - 0.5) * 1.48;
    const x1 = (i / 6 - 0.5) * 2.08;
    for (let j = 0; j < 5; j++) {
      const u = j / 4;
      const x = x0 + (x1 - x0) * u;
      const y = 0.42 + j * 0.78;
      const w = 0.18 + u * 0.14;
      g.box(x, y, 0.24 + (i % 2) * 0.08, w, 0.84, 0.22,
        (i + j) % 3 === 0 ? foam : (i + j) % 2 ? aqua : deep, C);
    }
  }
  // Billowing top splash crown where the river arrives up in the air.
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * T;
    sphere(g, cos(a) * 0.94, 4.16 + (i % 2) * 0.16, 0.2 + sin(a) * 0.34,
      0.42, 0.28, 0.34, i % 2 ? foam : aqua, N, 3, 7);
  }
  for (const [bx, by, r] of [[-0.7, 4.52, 0.18], [0.12, 4.62, 0.22], [0.76, 4.44, 0.17]]) {
    sphere(g, bx, by, 0.28, r, r * 0.9, r, foam, C, 2, 6);
  }
}
// Animated rising foam cluster climbing visibly in front of the upfall cascade.
function upfallfoam(g) {
  for (const [x, z, r] of [[-0.6, 0.46, 0.22], [0, 0.54, 0.26], [0.58, 0.46, 0.21]]) {
    sphere(g, x, 0, z, r, r * 1.15, r * 0.8, [248, 252, 255], N, 2, 6);
  }
}

// 5. Half a house un-building itself brick by brick toward neat stacks on the ground.
function unhouse(g) {
  const w = 4.2, d = 2.7, h = 0.38, rows = 7;
  g.box(0, 0.08, 0, w * 1.04, 0.18, d * 1.06, stone, S);
  const top = i => Math.max(2, Math.round(rows * (0.34 + 0.66 * (i / 8))));
  // Front stepped facade with sky-blue door and glowing hearth window.
  for (let i = 0; i < 9; i++) {
    const x = ((i + 0.5) / 9 - 0.5) * w * 0.96;
    const high = top(i);
    for (let r = 0; r < high; r++) {
      if (i === 2 && r < 4) continue;
      if (i === 6 && r >= 2 && r <= 3) continue;
      g.box(x, 0.2 + (r + 0.5) * h, d * 0.46, w / 9 * 0.94, h * 0.92, 0.26,
        (i + r) % 4 === 0 ? brick : shade(plaster, 0.9 + ((i + r) % 3) * 0.05), S);
    }
    // Rear stepped wall.
    g.box(x, 0.2 + high * h * 0.5, -d * 0.44, w / 9 * 0.96, high * h, 0.22,
      shade(plaster, 0.76), S);
  }
  // Side walls matching left low edge and right high edge.
  g.box(-w * 0.47, 0.2 + top(0) * h * 0.5, 0, 0.24, top(0) * h, d * 0.92, shade(plaster, 0.85), S);
  g.box(w * 0.47, 0.2 + top(8) * h * 0.5, 0, 0.24, top(8) * h, d * 0.92, shade(plaster, 0.88), S);
  // Sky-blue door with brass knob & glowing warm amber window with dark mullions.
  g.box(-w * 0.22, 0.2 + h * 1.95, d * 0.44, w * 0.13, h * 3.8, 0.14, sky, W);
  disc(g, -w * 0.18, 0.2 + h * 1.8, d * 0.52, 0.06, 0.06, brass, M, 6);
  g.box(w * 0.22, 0.2 + h * 3, d * 0.44, w * 0.12, h * 1.85, 0.12, ember, E);
  g.box(w * 0.22, 0.2 + h * 3, d * 0.51, 0.045, h * 1.85, 0.04, walnut, W);
  g.box(w * 0.22, 0.2 + h * 3, d * 0.51, w * 0.12, 0.06, 0.04, walnut, W);
  g.box(w * 0.22, 0.2 + h * 2.05, d * 0.52, w * 0.14, 0.08, 0.14, flour, W);
  // Partial terracotta pitched roof surviving on the high right half only.
  for (let i = 0; i < 4; i++) {
    const rx = w * (0.45 - i * 0.11);
    g.box(rx, 0.2 + rows * h + (i < 3 ? 0.04 : -0.18), 0, 0.15, 0.16, d * 1.04, oak, W);
  }
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 4; j++) {
      const pitch = (j < 2 ? j : 3 - j) * 0.34;
      g.box(w * (0.44 - i * 0.11), 0.36 + rows * h + pitch, (j - 1.5) * d * 0.27,
        w * 0.115, 0.16, d * 0.3, (i + j) % 2 ? brick : brickDark, S);
    }
  }
  // Neat rows of bricks already stacked on the front paving.
  for (let i = 0; i < 5; i++) {
    for (let r = 0; r < 2 + (i % 2); r++) {
      g.box(-w * (0.04 + i * 0.09), 0.12 + r * 0.21, d * 0.72, 0.32, 0.19, 0.24,
        (i + r) % 2 ? brick : plaster, S);
    }
  }
}
// Animated bricks hovering mid-air between the un-building edge and the neat stacks.
function unbricks(g) {
  const spots = [[-0.55, 2.38, 0.92, 0.35, brick], [-0.95, 1.98, 1.24, -0.4, plaster],
    [-1.32, 1.58, 1.06, 0.65, brick], [-1.62, 1.22, 1.38, -0.25, plaster],
    [-1.14, 2.28, 0.62, 0.5, brick]];
  for (const [x, y, z, yaw, c] of spots) {
    const ca = cos(yaw), sa = sin(yaw);
    const pt = (lx, ly, lz) => [x + lx * ca - lz * sa, y + ly, z + lx * sa + lz * ca];
    const hw = 0.19, hh = 0.11, hd = 0.12;
    g.quad(pt(-hw, -hh, hd), pt(hw, -hh, hd), pt(hw, hh, hd), pt(-hw, hh, hd), c, S);
    g.quad(pt(hw, -hh, -hd), pt(-hw, -hh, -hd), pt(-hw, hh, -hd), pt(hw, hh, -hd), shade(c, 0.8), S);
    g.quad(pt(-hw, hh, hd), pt(hw, hh, hd), pt(hw, hh, -hd), pt(-hw, hh, -hd), shade(c, 1.15), S);
    g.quad(pt(-hw, -hh, -hd), pt(hw, -hh, -hd), pt(hw, -hh, hd), pt(-hw, -hh, hd), shade(c, 0.7), S);
    g.quad(pt(hw, -hh, hd), pt(hw, -hh, -hd), pt(hw, hh, -hd), pt(hw, hh, hd), shade(c, 0.9), S);
    g.quad(pt(-hw, -hh, -hd), pt(-hw, -hh, hd), pt(-hw, hh, hd), pt(-hw, hh, -hd), shade(c, 0.85), S);
  }
}

// 6. Sunday oak kitchen table, checkered runner, china mixing bowl, one standing & one tipped chair.
function kitchentable(g) {
  const w = 2.48, d = 1.42, h = 0.96;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    g.box(sx * w * 0.44, h * 0.5, sz * d * 0.4, 0.14, h, 0.14, walnut, W);
  }
  g.box(0, h, 0, w, 0.12, d, oak, W);
  // Jam-red & cream checkered runner draped across the table and edges.
  for (let i = 0; i < 6; i++) {
    const cx = ((i + 0.5) / 6 - 0.5) * w * 0.86;
    const c = i % 2 ? flour : jam;
    g.box(cx, h + 0.075, 0, w * 0.145, 0.04, d * 0.88, c, B);
    for (const s of [-1, 1]) g.box(cx, h - 0.08, s * d * 0.47, w * 0.145, 0.24, 0.04, c, B);
  }
  // White china mixing bowl with sky rim, golden batter & tilted wooden spoon.
  post(g, 0, 0, h + 0.09, 0.08, 0.24, 0.34, china, N, 12);
  post(g, 0, 0, h + 0.17, 0.26, 0.34, 0.44, china, N, 12);
  post(g, 0, 0, h + 0.41, 0.05, 0.46, 0.46, sky, N, 12);
  sphere(g, 0, h + 0.39, 0, 0.36, 0.11, 0.36, crumb, B, 2, 10);
  g.limb([0.08, h + 0.4, 0], [0.28, h + 0.86, 0.06], 0.04, 0.036, oak, W, 5);
  sphere(g, 0.06, h + 0.42, 0, 0.08, 0.06, 0.06, crumb, W, 2, 6);
  // Side bowls & cream cups.
  for (const s of [-1, 1]) {
    post(g, s * 0.78, 0.22, h + 0.09, 0.14, 0.16, 0.2, s < 0 ? sky : jam, N, 9);
    post(g, s * 0.78, -0.34, h + 0.09, 0.2, 0.09, 0.1, china, N, 8);
  }
  // Standing chair on the left.
  const cx = -1.62;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    g.box(cx + sx * 0.2, 0.28, sz * 0.2, 0.08, 0.56, 0.08, walnut, W);
  }
  g.box(cx, 0.56, 0, 0.54, 0.09, 0.54, crumb, B);
  for (const sz of [-0.2, 0.2]) g.box(cx - 0.22, 0.94, sz, 0.08, 0.76, 0.08, walnut, W);
  for (const y of [0.88, 1.18]) g.box(cx - 0.22, y, 0, 0.07, 0.1, 0.44, oak, W);
  // Tipped chair resting on its back on the right.
  const tx = 1.62;
  g.box(tx, 0.34, 0.14, 0.09, 0.52, 0.54, crumb, B);
  for (const sz of [-0.2, 0.2]) {
    g.box(tx + 0.28, 0.14, 0.14 + sz, 0.56, 0.08, 0.08, walnut, W);
    g.box(tx + 0.28, 0.56, 0.14 + sz, 0.56, 0.08, 0.08, walnut, W);
    g.box(tx - 0.36, 0.08, 0.14 + sz, 0.68, 0.08, 0.08, oak, W);
  }
  g.box(tx - 0.56, 0.08, 0.14, 0.08, 0.08, 0.46, oak, W);
  // Fallen jam-red napkin on the floor beside the table.
  g.box(0.84, 0.03, 1.02, 0.42, 0.05, 0.32, jam, B);
}

// 7. Backwards-pointing signpost where every arm points back where you came from.
function turnsign(g) {
  sphere(g, 0, 0.16, 0, 0.48, 0.22, 0.4, stone, S, 3, 8);
  post(g, 0, 0, 0.02, 3.12, 0.13, 0.11, oak, W, 8);
  post(g, 0, 0, 3.1, 0.28, 0.24, 0.06, jam, W, 8);
  // Three painted directional planks with bright U-turn arrows etched on their faces.
  const arms = [[2.54, 1, sky, flour], [1.86, -1, crumb, ink], [1.22, 1, jam, flour]];
  for (const [y, dir, col, p] of arms) {
    const x = dir * 0.46;
    g.box(x, y, 0.12, 1.32, 0.4, 0.12, col, W);
    g.tri([x + dir * 0.66, y + 0.22, 0.18], [x + dir * 0.66, y - 0.22, 0.18],
      [x + dir * 0.94, y, 0.18], shade(col, 1.08), W);
    g.tri([x + dir * 0.66, y - 0.22, 0.06], [x + dir * 0.66, y + 0.22, 0.06],
      [x + dir * 0.94, y, 0.06], shade(col, 0.9), W);
    // U-turn painted bar curving back on itself.
    g.box(x, y + 0.09, 0.19, 0.72, 0.06, 0.03, p, N);
    g.box(x + dir * 0.33, y, 0.19, 0.06, 0.22, 0.03, p, N);
    g.box(x + dir * 0.08, y - 0.09, 0.19, 0.56, 0.06, 0.03, p, N);
    g.tri([x - dir * 0.28, y - 0.09, 0.2], [x - dir * 0.14, y, 0.2], [x - dir * 0.14, y - 0.18, 0.2], p, N);
  }
}

// 8. Sky-blue riveted mailbox exhaling returned cream envelopes out of its roof.
function mailreturn(g) {
  sphere(g, 0, 0.14, 0, 0.58, 0.18, 0.48, stone, S, 3, 8);
  post(g, 0, 0, 0.04, 1.32, 0.11, 0.1, oak, W, 8);
  // Riveted sky-blue box & curved top barrel.
  g.box(0, 1.66, 0, 1.04, 0.66, 0.84, sky, M);
  g.limb([0, 1.98, -0.42], [0, 1.98, 0.42], 0.52, 0.52, shade(sky, 1.1), M, 10);
  // Front dark mail slot & gleaming brass nameplate.
  g.box(0, 1.76, 0.44, 0.68, 0.1, 0.06, ink, M);
  g.box(0, 1.5, 0.44, 0.46, 0.16, 0.05, brass, M);
  // Raised jam-red side flag.
  g.box(0.56, 1.82, 0.04, 0.07, 0.48, 0.07, jam, M);
  g.box(0.66, 2.0, 0.04, 0.22, 0.16, 0.05, shade(jam, 1.14), M);
  // Stray envelope dropped by the base.
  envelope(g, 0.56, 0.06, 0.38, 0.42, 0.26, 0.45, flour);
}
// Animated bundle of returned letters rising gently above the mailbox top slot.
function mailletters(g) {
  envelope(g, -0.2, 0.08, 0.12, 0.46, 0.28, -0.28, flour);
  envelope(g, 0.26, 0.36, -0.06, 0.44, 0.26, 0.32, crumb);
  envelope(g, -0.08, 0.64, 0.08, 0.42, 0.26, -0.14, [216, 232, 255]);
}

// 9. Plump burlap flour sacks, one open and overflowing with white flour, wooden scoop & wheat sheaf.
function floursacks(g) {
  burlapSack(g, -0.78, 0, -0.16, 0.58, 1.66, 0.5, burlap, 1.0);
  burlapSack(g, 0.72, 0, -0.22, 0.54, 1.46, 0.48, sack, 0.96);
  burlapSack(g, -0.04, 0.68, -0.32, 0.5, 1.12, 0.44, burlap, 1.08);
  // Open front sack heaped with soft snow-white flour & spilled dusting.
  post(g, 0.06, 0.46, 0, 0.78, 0.52, 0.48, burlap, B, 10);
  post(g, 0.06, 0.46, 0.72, 0.18, 0.56, 0.58, shade(burlap, 1.18), B, 10);
  sphere(g, 0.06, 0.84, 0.46, 0.44, 0.28, 0.4, flour, N, 3, 9);
  sphere(g, 0.56, 0.04, 0.66, 0.4, 0.09, 0.28, flour, N, 2, 7);
  // Wooden scoop tucked diagonally into the open flour sack.
  g.limb([0.16, 0.84, 0.48], [0.46, 1.38, 0.52], 0.048, 0.042, oak, W, 5);
  sphere(g, 0.12, 0.82, 0.48, 0.14, 0.09, 0.12, crumb, W, 2, 6);
  // Golden ears of wheat leaning against the left sack.
  for (let i = 0; i < 5; i++) {
    const x = -1.2 + i * 0.12;
    g.limb([x, 0, 0.48 + (i % 2) * 0.08], [x - 0.12, 0.86 + (i % 3) * 0.14, 0.42],
      0.036, 0.02, shade(wheat, 0.92 + (i % 2) * 0.12), B, 5);
  }
}

// 10. Mound of worn leather boots (all worn at the toe) and one flat sole.
function bootheap(g) {
  const boot = (x, y, z, s, yaw, c) => {
    const ca = cos(yaw), sa = sin(yaw);
    const fx = x + sa * s * 0.24, fz = z + ca * s * 0.24;
    const bx = x - sa * s * 0.24, bz = z - ca * s * 0.24;
    sphere(g, x, y + s * 0.22, z, s * 0.25, s * 0.18, s * 0.44, c, B, 3, 7);
    g.limb([bx, y + s * 0.08, bz], [fx, y + s * 0.08, fz], s * 0.22, s * 0.2, ink, B, 6);
    post(g, bx, bz, y + s * 0.16, s * 0.58, s * 0.19, s * 0.22, shade(c, 1.08), B, 8);
    post(g, bx, bz, y + s * 0.68, s * 0.1, s * 0.24, s * 0.24, shade(c, 0.72), B, 8);
  };
  let n = 0;
  for (const [row, y, spread] of [[5, 0, 2.24], [4, 0.44, 1.56], [2, 0.86, 0.78]]) {
    for (let i = 0; i < row; i++) {
      const x = ((i + 0.5) / row - 0.5) * spread;
      const z = ((n * 7) % 5 - 2) * 0.16;
      boot(x, y, z, 0.72, n * 1.15 + 0.4, boots[n % boots.length]);
      n++;
    }
  }
  boot(0.02, 1.24, 0.04, 0.78, 0.55, boots[2]);
  // Discarded spare leather sole worn straight through at the toe.
  g.box(1.18, 0.05, 0.56, 0.34, 0.07, 0.66, leather, B);
  sphere(g, 1.18, 0.09, 0.72, 0.1, 0.03, 0.1, ink, S, 2, 6);
}

const meshes = {
  breadoven, bigbrioche, loafrack, upfall, upfallfoam,
  unhouse, unbricks, kitchentable, turnsign, mailreturn, mailletters,
  floursacks, bootheap,
};
// Warm sunlit dawn-bakery mist: soft cream-apricot hovering gently above the meadows.
const bank = [0.89, 0.81, 0.7, 0.15];
const townBank = [0.89, 0.81, 0.7, 0.08];
const hearth = [1.0, 0.62, 0.28], spray = [0.58, 0.84, 1.0];

function buildReverse(base, area, ground, lib, entities, town = false) {
  if (!base || base.horizon || !lib?.models || !area.blocked) return base;
  const removed = new Set(), statics = [], lights = [];
  const occupied = new Set([...area.entities, ...entities, ...(area.doors || [])].map(e => e.y * area.width + e.x));
  for (const f of area.flora || []) {
    if (!Object.hasOwn(meshes, f.model) || f.model === 'upfallfoam' || f.model === 'unbricks' || f.model === 'mailletters') continue;
    if (!f.cells?.length || f.cells.some(([i, j]) => !area.blocked[j]?.[i] || occupied.has(j * area.width + i))) continue;
    const { x, z, tall, wide } = f, y = ground.heightAt(x, z);
    removed.add(f);
    const scale = ({
      breadoven: wide / 3.9,
      bigbrioche: wide / 4.15,
      loafrack: wide / 3.35,
      upfall: tall / 4.65,
      unhouse: wide / 4.5,
      kitchentable: wide / 3.7,
      turnsign: tall / 3.38,
      mailreturn: tall / 2.25,
      floursacks: wide / 2.85,
      bootheap: wide / 2.95,
    })[f.model] ?? 1;
    const put = (name, h = 0, d = 0, opts = {}, dx = 0) => {
      const model = 'reverse:' + name;
      if (!lib.models.has(model)) lib.models.set(model, sculpture(meshes[name]));
      const part = { model, x: x + dx * scale, y: y + h * scale, z: z + d * scale, scale, yaw: 0, radius: 6, ...opts };
      statics.push(part);
      return part;
    };
    const body = put(f.model);
    function glowAt(dx, h, d, r, color = hearth, power = 1.65) {
      const site = { x: x + dx * scale, y: y + h * scale, z: z + d * scale, r, color };
      (body.halos ??= []).push(site);
      if (power) lights.push({ x: site.x, y: site.y, z: site.z, radius: r, color: color.map(v => v * power) });
    }
    switch (f.model) {
      case 'breadoven':
        glowAt(0, 1.3, 1.48, 5.45, hearth, 1.85);
        break;
      case 'unhouse':
        put('unbricks', 0, 0, { bob: true, bobAmp: 0.22 * scale, phase: x * 0.4 + z * 0.25 });
        glowAt(0.92, 1.35, 1.15, 4.35, hearth, 1.45);
        break;
      case 'upfall':
        for (let k = 0; k < 3; k++) {
          put('upfallfoam', 0.25, 0, { riseLoop: true, riseSpan: 3.5 * scale, phase: k / 3 + x * 0.17 });
        }
        glowAt(0, 1.9, 0.72, 4.15, spray, 0.92);
        break;
      case 'mailreturn':
        put('mailletters', 2.48, 0.04, { bob: true, bobAmp: 0.11 * scale, phase: x * 0.61 + z * 0.37 });
        if (town) glowAt(0, 1.55, 0.35, 3.5, hearth, 0.5);
        break;
      case 'turnsign':
        if (town) glowAt(0, 2.2, 0.25, 3.6, hearth, 0.54);
        break;
    }
  }
  const retain = o => !removed.has(o.propOrigin);
  return {
    ...base,
    statics: base.statics.filter(retain).concat(statics),
    lights: (base.lights || []).filter(retain).concat(lights),
    horizon: { zone: 24, bank: town ? townBank : bank },
  };
}
export function reverseScene(base, area, ground, lib, entities = []) {
  return area?.id === 'rebours.wild' ? buildReverse(base, area, ground, lib, entities, false) : base;
}
export function reverseTownScene(base, area, ground, lib, entities = []) {
  return area?.id === 'rebours.town' ? buildReverse(base, area, ground, lib, entities, true) : base;
}
