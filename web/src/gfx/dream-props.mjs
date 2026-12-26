// Secondary sculpted monuments for the four far countries (zones 19..22):
// mimic (nostairs, wrongmoon), lune (skyladder, starnet, skyslab, dancelamp),
// cache (cartons, sheetline, searchlamp, keytree, giftpile), and
// quai (bufferstop, awning, watertower, hankyline, luggage).
// All coordinates stay local to each monument and well inside Int16 bounds (quantum 1/6000).
import { CLS } from './materials.mjs';

const { sin, cos, PI } = Math, T = 2 * PI;
const W = CLS.WOOD, M = CLS.METAL, S = CLS.STONE, F = CLS.FLOWER, B = CLS.CLOTH,
  E = CLS.EMISSIVE, L = CLS.FOLIAGE, A = CLS.CRYSTAL, N = CLS.SNOW;

const ink = [34, 31, 48], iron = [56, 68, 82], oak = [126, 68, 40], walnut = [88, 52, 34],
  rim = [196, 128, 66], brass = [234, 174, 72], gold = [255, 212, 92], ivory = [252, 240, 208],
  lamp = [255, 194, 88], glow = [255, 232, 162], red = [204, 56, 64], wine = [132, 38, 54],
  teal = [44, 118, 126], glass = [166, 214, 232], sky = [104, 178, 252],
  indigo = [54, 68, 146], deepSky = [28, 36, 86], pink = [242, 124, 162],
  leaf = [88, 156, 74], moss = [110, 174, 92], card = [202, 156, 102],
  tape = [240, 218, 166], stone = [144, 140, 152],
  leathers = [[164, 96, 58], [116, 72, 58], [198, 142, 82], [86, 106, 144], [174, 66, 60], [104, 126, 94]],
  wraps = [[224, 78, 84], [78, 142, 224], [244, 194, 78], [96, 178, 112], [216, 126, 198]];

const shade = (c, k) => c.map(v => Math.max(0, Math.min(255, Math.round(v * k))));
function post(g, x, z, y, h, r, s, c, k = W, n = 10) {
  g.limb([x, y, z], [x, y + h, z], r, s, c, k, n);
}
function disc(g, x, y, z, r, d, c, k = M, n = 14) {
  g.limb([x, y, z], [x, y, z + d], r, r, c, k, n);
}
function curve(g, p, n, r, c, k = M) {
  for (let j = 0; j < n; j++) g.limb(p(j / n), p((j + 1) / n), r, r, c, k, 5);
}
function ball(g, x, y, z, rx, ry, rz, c, k = B, rings = 4, segs = 8) {
  const pt = (i, j) => {
    const phi = PI * i / rings - PI / 2, th = T * j / segs;
    return [x + rx * cos(phi) * cos(th), y + ry * sin(phi), z + rz * cos(phi) * sin(th)];
  };
  for (let i = 0; i < rings; i++) {
    const f = 0.8 + 0.26 * ((i + 0.5) / rings);
    for (let j = 0; j < segs; j++) {
      const a = pt(i, j), b = pt(i, j + 1), cc = pt(i + 1, j + 1), d = pt(i + 1, j);
      const col = shade(c, f * (0.92 + 0.1 * sin(j * 2.1)));
      if (i === 0) g.tri(a, cc, d, col, k);
      else if (i === rings - 1) g.tri(a, b, d, col, k);
      else g.quad(a, b, cc, d, col, k);
    }
  }
}
function miniStar(g, x, y, z, r, turn = 0) {
  const p = i => {
    const a = turn + i * PI / 5, rad = r * (i % 2 ? 0.44 : 1);
    return [x + rad * sin(a), y + rad * cos(a), z];
  };
  for (let i = 0; i < 10; i++) {
    g.tri(p(i), p(i + 1), [x, y, z + r * 0.28], i % 2 ? gold : glow, E);
    g.tri(p(i + 1), p(i), [x, y, z - r * 0.28], i % 2 ? gold : glow, E);
  }
}
function eyes(g, x, y, z, sep = 0.18, r = 0.09) {
  for (const s of [-1, 1]) {
    disc(g, x + s * sep, y, z, r, 0.04, glow, E, 8);
    disc(g, x + s * sep + 0.015, y, z + 0.04, r * 0.48, 0.035, ink, S, 6);
  }
}
function suitcase(g, x, y, z, w, h, d, col, tag = false) {
  g.box(x, y + h * 0.5, z, w, h, d, col, W);
  g.box(x, y + h * 0.5, z, w * 1.02, h * 0.09, d * 1.03, shade(col, 0.56), W);
  for (const s of [-1, 1]) {
    g.box(x + s * w * 0.28, y + h * 0.5, z, w * 0.08, h * 1.03, d * 1.05, shade(col, 1.32), B);
    g.box(x + s * w * 0.28, y + h * 0.5, z + d * 0.54, w * 0.1, h * 0.16, 0.04, brass, M);
    ball(g, x + s * w * 0.47, y + h * 0.96, z + d * 0.46, 0.06, 0.06, 0.06, brass, M, 2, 5);
  }
  // Curved brass & leather handle perched on top.
  g.limb([x - w * 0.14, y + h, z], [x - w * 0.14, y + h + 0.12, z], 0.032, 0.032, brass, M, 4);
  g.limb([x + w * 0.14, y + h, z], [x + w * 0.14, y + h + 0.12, z], 0.032, 0.032, brass, M, 4);
  g.limb([x - w * 0.16, y + h + 0.12, z], [x + w * 0.16, y + h + 0.12, z], 0.042, 0.042, shade(col, 0.65), W, 5);
  if (tag) g.box(x + w * 0.16, y + h * 0.34, z + d * 0.53, w * 0.22, h * 0.24, 0.035, ivory, N);
}

// --- MIMIC (Les A-Peu-Pres, zone 19) ---

// Steps that climb seriously into nothing. Lower treads rest on stone; upper treads float.
function nostairs(g) {
  const n = 7, w = 2.6, h = 3.6, d = 1.06;
  const sw = w / n;
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1) - 0.5) * (w - sw * 0.4);
    const top = h * (0.12 + i * 0.14);
    if (i < 4) {
      g.box(x, top * 0.5, 0, sw * 1.04, top, d * 0.88, shade(stone, 0.84 + i * 0.06), S);
    } else {
      g.box(x, top - 0.16, 0, sw * 1.02, 0.28, d * 0.86, oak, W);
    }
    // Tread overhang + worn woven runner strip.
    g.box(x, top + 0.05, 0, sw * 1.14, 0.09, d * 1.02, ivory, W);
    g.box(x, top + 0.105, 0, sw * 1.1, 0.032, d * 0.52, i % 2 ? wine : red, B);
    // Back balusters & tilted handrail.
    post(g, x, -d * 0.44, top + 0.06, 0.66, 0.035, 0.035, brass, M, 6);
    if (i < n - 1) {
      const nx = ((i + 1) / (n - 1) - 0.5) * (w - sw * 0.4);
      const nt = h * (0.12 + (i + 1) * 0.14);
      g.limb([x, top + 0.72, -d * 0.44], [nx, nt + 0.72, -d * 0.44], 0.055, 0.055, rim, W, 6);
    }
  }
  ball(g, -w * 0.56, 0.14, 0.26, 0.28, 0.14, 0.24, moss, L, 3, 6);
}

// A tilted mismatched moon stitched along its seam and hung from a timber gallows hook.
function wrongmoon(g) {
  ball(g, -0.78, 0.14, 0, 0.42, 0.18, 0.36, stone, S, 3, 8);
  post(g, -0.78, -0.06, 0.04, 4.56, 0.12, 0.095, oak, W, 8);
  g.box(-0.22, 4.52, -0.06, 1.38, 0.14, 0.16, rim, W);
  g.limb([-0.78, 3.84, -0.06], [-0.26, 4.52, -0.06], 0.075, 0.075, oak, W, 6);
  // Thin brass suspension rod + hoop.
  post(g, 0.22, -0.04, 3.68, 0.84, 0.028, 0.028, brass, M, 6);
  // Stitched mismatched crescent disc slightly turned toward the camera.
  const cx = 0.22, cy = 2.86, r = 0.92;
  for (let i = 0; i < 16; i++) {
    const t = i / 15, a = -PI * 0.74 + t * PI * 1.48;
    const rad = r * (0.28 + 0.44 * sin(t * PI));
    const px = cx + cos(a) * (r * 0.62 - rad * 0.32), py = cy + sin(a) * r * 0.78;
    disc(g, px, py, -0.08, rad * 0.56, 0.18, i % 3 === 0 ? glow : lamp, E, 10);
  }
  // Visible brass seam stitches where two halves were sewn together.
  for (const k of [-0.26, 0, 0.26]) g.box(cx + 0.36, cy + k, 0.14, 0.28, 0.048, 0.055, ink, M);
  miniStar(g, cx + 0.08, cy + 0.04, 0.18, 0.2, 0.3);
}

// --- LUNE (Le Ciel par terre, zone 20) ---

// A tall mended wooden ladder reaching into the fallen sky, with a perched star near the top.
function skyladder(g) {
  const w = 0.94, h = 4.9, rails = 2;
  for (const s of [-1, 1]) {
    ball(g, s * w * 0.5, 0.12, 0, 0.28, 0.14, 0.24, stone, S, 3, 6);
    g.limb([s * w * 0.5, 0.04, 0.12], [s * w * 0.46, h, -0.18], 0.082, 0.068, oak, W, 6);
    // Rope lashings where mended timber sections overlap.
    for (const f of [0.36, 0.7]) {
      const y = h * f, z = 0.12 - f * 0.3;
      g.box(s * w * 0.48, y, z, 0.22, 0.16, 0.22, ivory, B);
    }
  }
  for (let i = 0; i < 10; i++) {
    if (i === 5) continue; // Missing rung tells the story of forty years of repairs.
    const f = (i + 0.6) / 10.4, y = h * f, z = 0.12 - f * 0.3;
    const col = i === 2 || i === 7 ? teal : i === 4 ? pink : rim;
    g.limb([-w * 0.52, y, z], [w * 0.52, y, z], 0.048, 0.048, col, W, 6);
  }
  // Small glowing star resting on a high rung & forgotten satchel on a lower one.
  g.box(w * 0.16, h * 0.42 + 0.09, 0.08, 0.26, 0.22, 0.2, wine, B);
  miniStar(g, -w * 0.16, h * 0.8 + 0.16, -0.02, 0.28, 0.18);
  void rails;
}

// Timber drying poles strung with a fine indigo net that has snagged four golden stars.
function starnet(g) {
  const hw = 1.48, h = 2.48;
  for (const x of [-hw, 0, hw]) {
    ball(g, x, 0.12, -0.06, 0.26, 0.13, 0.22, stone, S, 3, 6);
    post(g, x, -0.06, 0, h * (x === 0 ? 0.9 : 1), 0.08, 0.068, oak, W, 8);
  }
  const sag = u => h * (0.92 - 0.18 * (1 - (u * 2 - 1) ** 2));
  // Sagging rope top & vertical / horizontal mesh cords.
  curve(g, u => [-hw + u * hw * 2, sag(u), 0.02], 14, 0.036, ivory, B);
  for (let i = 0; i <= 8; i++) {
    const u = i / 8, x = -hw + u * hw * 2;
    g.limb([x, 0.36, 0.02], [x, sag(u), 0.02], 0.018, 0.018, indigo, B, 4);
  }
  for (let j = 0; j < 5; j++) {
    const f = j / 4;
    curve(g, u => [-hw + u * hw * 2, 0.36 + (sag(u) - 0.36) * f, 0.04], 10, 0.018, sky, B);
  }
  // Wooden floats along the bottom edge.
  for (let i = 0; i < 5; i++) {
    const x = -hw + (i + 0.5) * hw * 2 / 5;
    ball(g, x, 0.3, 0.08, 0.12, 0.085, 0.1, i % 2 ? red : ivory, W, 3, 6);
  }
  // Caught glowing stars gleaming in the mesh.
  for (const [u, v, r] of [[0.18, 0.62, 0.22], [0.42, 0.38, 0.18], [0.68, 0.68, 0.24], [0.86, 0.44, 0.17]]) {
    miniStar(g, -hw + u * hw * 2, h * v, 0.14, r, u * 4);
  }
}

// A broken slab of painted night ceiling tilted on stone rubble, traced with bright constellations.
function skyslab(g) {
  const n = 7, w = 3.6, d = 2.1;
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1), x = (f - 0.5) * w * 0.86;
    const h = 0.65 + f * 1.95 + 0.14 * sin(i * 2.3);
    const sw = w / n * 1.06;
    // Rough plaster rubble underside.
    g.box(x, Math.max(0.18, h * 0.46), -0.1, sw * 0.96, Math.max(0.32, h * 0.82), d * 0.78, shade(stone, 0.82 + (i % 2) * 0.1), S);
    // Deep celestial indigo upper slab & gilded plaster edge trim.
    g.box(x, h - 0.08, 0, sw * 1.02, 0.28, d, deepSky, S);
    g.box(x, h + 0.08, 0, sw * 1.02, 0.07, d * 0.96, indigo, A);
    g.box(x, h - 0.1, d * 0.51, sw * 0.96, 0.22, 0.07, ivory, S);
    g.box(x, h - 0.12, d * 0.54, sw * 0.96, 0.06, 0.05, brass, M);
  }
  // Golden constellation lines and stars glowing across the tilted ceiling face.
  const pts = [[-1.15, 0.95, 0.1], [-0.45, 1.38, -0.25], [0.22, 1.72, 0.28], [0.85, 2.25, -0.12], [1.28, 2.52, 0.22]];
  for (let i = 0; i < pts.length; i++) {
    miniStar(g, pts[i][0], pts[i][1] + 0.08, pts[i][2], 0.16, i * 0.7);
    if (i > 0) g.limb(pts[i - 1], pts[i], 0.024, 0.024, gold, E, 4);
  }
  for (const [x, z, r] of [[-1.2, 1.05, 0.26], [0.35, 1.15, 0.22], [1.1, 0.95, 0.3]]) {
    ball(g, x, r * 0.55, z, r, r * 0.58, r * 0.9, ivory, S, 3, 6);
  }
}

// Twin lantern posts draped with a glowing festoon of pastel paper dance-hall lanterns.
function dancelamp(g) {
  const hw = 1.56, h = 2.9;
  for (const s of [-1, 1]) {
    ball(g, s * hw, 0.12, 0, 0.28, 0.14, 0.24, stone, S, 3, 6);
    post(g, s * hw, 0, 0, h, 0.09, 0.072, walnut, W, 8);
    ball(g, s * hw, h + 0.06, 0, 0.13, 0.12, 0.13, brass, M, 3, 6);
    // Tiny festival ribbon knot.
    g.box(s * hw, h * 0.72, 0.08, 0.24, 0.12, 0.05, pink, B);
  }
  const sag = u => h * (0.94 - 0.2 * (1 - (u * 2 - 1) ** 2));
  curve(g, u => [-hw + u * hw * 2, sag(u), 0], 14, 0.028, ink, B);
  const hues = [pink, lamp, sky, [158, 232, 152], [216, 154, 252], glow];
  for (let i = 0; i < 6; i++) {
    const u = (i + 0.75) / 6.5, x = -hw + u * hw * 2, y = sag(u);
    g.limb([x, y, 0], [x, y - 0.14, 0], 0.018, 0.018, ink, B, 4);
    ball(g, x, y - 0.34, 0, 0.18, 0.22, 0.18, hues[i], E, 3, 8);
    post(g, x, 0, y - 0.15, 0.045, 0.09, 0.09, walnut, W, 6);
    post(g, x, 0, y - 0.56, 0.045, 0.09, 0.09, walnut, W, 6);
  }
}

// --- CACHE (Le Grand Cache-cache, zone 21) ---

// Stacked cardboard parcel boxes with tape, flaps, red stamp, and two peeking eyes inside.
function cartons(g) {
  const crate = (x, y, z, w, h, d, k, peeking = false) => {
    g.box(x, y + h * 0.5, z, w, h, d, shade(card, k), W);
    g.box(x, y + h + 0.01, z, w * 0.18, 0.035, d * 1.02, tape, B);
    g.box(x, y + h * 0.78, z + d * 0.51, w * 0.18, h * 0.28, 0.035, tape, B);
    // Open side flaps folded slightly outwards.
    for (const s of [-1, 1]) {
      g.quad([x + s * w * 0.5, y + h, z - d * 0.48], [x + s * w * 0.5, y + h, z + d * 0.48],
        [x + s * (w * 0.5 + 0.34), y + h - 0.16, z + d * 0.48], [x + s * (w * 0.5 + 0.34), y + h - 0.16, z - d * 0.48],
        shade(card, k * 1.12), W);
    }
    if (peeking) {
      g.box(x, y + h * 0.46, z + d * 0.51, w * 0.62, h * 0.26, 0.04, ink, B);
      eyes(g, x, y + h * 0.46, z + d * 0.535, w * 0.17, 0.075);
    } else {
      g.box(x + w * 0.22, y + h * 0.24, z + d * 0.51, w * 0.24, h * 0.26, 0.035, red, B);
    }
  };
  crate(-0.42, 0, 0, 1.38, 1.24, 1.02, 1.0, true);
  crate(0.76, 0, 0.18, 0.88, 0.86, 0.84, 0.86, false);
  crate(-0.22, 1.24, -0.06, 0.96, 0.84, 0.78, 1.1, false);
}

// Laundry poles holding three sheets; the middle one mysteriously ends in a pair of red shoes.
function sheetline(g) {
  const hw = 1.66, h = 2.68;
  for (const s of [-1, 1]) {
    ball(g, s * hw, 0.12, 0, 0.26, 0.13, 0.22, stone, S, 3, 6);
    post(g, s * hw, 0, 0, h, 0.09, 0.075, oak, W, 8);
    g.box(s * hw, h - 0.16, 0, 0.14, 0.12, 0.76, rim, W);
  }
  curve(g, u => [-hw + u * hw * 2, h - 0.18 - 0.14 * sin(PI * u), 0], 14, 0.03, ivory, B);
  const cols = [ivory, [154, 194, 244], [250, 212, 168]];
  for (let i = 0; i < 3; i++) {
    const cx = (i - 1) * 1.04, topY = h - 0.26 - (i === 1 ? 0.08 : 0.02);
    const len = i === 1 ? 1.88 : 1.72 + (i === 0 ? 0.12 : 0);
    for (let k = 0; k < 4; k++) {
      const x = cx + (k - 1.5) * 0.22, dz = k % 2 ? 0.08 : -0.04;
      g.box(x, topY - len * 0.5, dz, 0.25, len, 0.08, shade(cols[i], 0.92 + (k % 2) * 0.1), B);
    }
    for (const s of [-0.34, 0.34]) g.box(cx + s, topY + 0.02, 0.07, 0.08, 0.2, 0.08, red, W);
  }
  // Two cheeky shoes peeking out underneath the center sheet.
  for (const s of [-0.2, 0.2]) {
    post(g, s, 0, 0.12, 0.52, 0.07, 0.065, [242, 196, 156], B, 6);
    ball(g, s, 0.09, 0.18, 0.14, 0.095, 0.22, red, B, 3, 6);
  }
}

// Iron & timber searchlight post left behind thirty-four winters ago, with a warm lantern hood.
function searchlamp(g) {
  ball(g, 0, 0.14, 0, 0.44, 0.18, 0.38, stone, S, 3, 8);
  post(g, 0, 0, 0.06, 2.86, 0.11, 0.085, oak, W, 8);
  g.box(0.28, 2.86, 0, 0.82, 0.14, 0.14, rim, W);
  g.limb([0.04, 2.28, 0], [0.5, 2.86, 0], 0.06, 0.06, oak, W, 5);
  post(g, 0.62, 0, 2.48, 0.36, 0.028, 0.028, iron, M, 5);
  // Brass-caged lantern glowing warmly.
  post(g, 0.62, 0, 1.98, 0.1, 0.28, 0.25, iron, M, 10);
  post(g, 0.62, 0, 2.06, 0.34, 0.21, 0.21, lamp, E, 10);
  for (let i = 0; i < 4; i++) {
    const a = i * PI / 2;
    g.limb([0.62 + cos(a) * 0.23, 2.04, sin(a) * 0.23],
      [0.62 + cos(a) * 0.23, 2.4, sin(a) * 0.23], 0.028, 0.028, iron, M, 4);
  }
  post(g, 0.62, 0, 2.38, 0.22, 0.34, 0.08, iron, M, 10);
  // Forgotten red scarf tied around the pole.
  g.box(0, 1.92, 0.04, 0.36, 0.14, 0.28, red, B);
  g.box(0.14, 1.56, 0.12, 0.16, 0.68, 0.07, shade(red, 0.88), B);
}

// A gnarled tree draped with oversized gleaming brass and silver keys on slender threads.
function keytree(g) {
  // Twisted trunk + spread roots.
  for (let i = 0; i < 5; i++) {
    const a = i * T / 5;
    g.limb([0, 0.35, 0], [cos(a) * 0.72, 0.02, sin(a) * 0.62], 0.16, 0.07, walnut, W, 5);
  }
  post(g, 0, 0, 0, 1.25, 0.36, 0.28, walnut, W, 8);
  g.limb([0, 1.15, 0], [0.1, 2.45, -0.04], 0.28, 0.21, oak, W, 8);
  const boughs = [
    [-1.12, 2.75, 0.1, 0.85], [1.08, 2.95, 0.12, 0.82],
    [-0.45, 3.45, -0.18, 0.94], [0.42, 3.6, 0.14, 0.9], [0, 3.1, 0.32, 0.88],
  ];
  for (const [i, [bx, by, bz, r]] of boughs.entries()) {
    g.limb([0.05, 2.28, 0], [bx, by, bz], 0.14, 0.08, oak, W, 6);
    ball(g, bx, by + 0.25, bz, r, r * 0.68, r * 0.84, i % 2 ? leaf : moss, L, 4, 8);
  }
  // Oversized brass and silver keys hanging from the boughs.
  for (let i = 0; i < 9; i++) {
    const [bx, by, bz] = boughs[i % boughs.length];
    const kx = bx + (i % 3 - 1) * 0.38, ky = by - 0.62 - (i % 2) * 0.24, kz = bz + 0.48;
    const metal = i % 3 === 0 ? glass : i % 4 === 0 ? gold : brass;
    const tag = i % 4 === 0 ? E : M;
    g.limb([kx, ky + 0.28, kz], [kx, by, kz], 0.02, 0.02, ivory, B, 4);
    disc(g, kx, ky + 0.16, kz - 0.03, 0.13, 0.07, metal, tag, 8);
    g.box(kx, ky - 0.14, kz, 0.065, 0.48, 0.06, metal, tag);
    g.box(kx + 0.09, ky - 0.28, kz, 0.16, 0.075, 0.055, metal, tag);
    g.box(kx + 0.07, ky - 0.14, kz, 0.13, 0.065, 0.055, metal, tag);
  }
}

// A cheerful heap of wrapped birthday parcels tied with satin ribbons & crisp bows.
function giftpile(g) {
  const gift = (x, y, z, w, h, d, col, rib) => {
    g.box(x, y + h * 0.5, z, w, h, d, col, B);
    g.box(x, y + h * 0.5, z, w * 1.03, h * 1.02, d * 0.18, rib, B);
    g.box(x, y + h * 0.5, z, w * 0.18, h * 1.02, d * 1.03, rib, B);
    // Satin bow loops perched on top.
    for (const s of [-1, 1]) ball(g, x + s * 0.13, y + h + 0.08, z, 0.14, 0.09, 0.09, rib, B, 3, 6);
  };
  gift(-0.46, 0, 0.08, 1.06, 0.86, 0.92, wraps[0], gold);
  gift(0.56, 0, 0.18, 0.86, 0.72, 0.82, wraps[1], ivory);
  gift(0.08, 0, -0.44, 0.92, 0.64, 0.76, wraps[3], pink);
  gift(-0.22, 0.86, 0.02, 0.78, 0.62, 0.74, wraps[2], red);
  gift(0.46, 0.72, 0.14, 0.62, 0.52, 0.62, wraps[4], gold);
}

// --- QUAI (Le Long Au revoir, zone 22) ---

// Heavy railway buffer stop with red painted beam, white stripes, and twin spring buffers.
function bufferstop(g) {
  for (const s of [-1, 1]) {
    const z = s * 0.68;
    g.box(-0.28, 0.62, z, 0.24, 1.24, 0.24, walnut, W);
    g.limb([-0.82, 0.04, z], [-0.26, 1.18, z], 0.13, 0.11, oak, W, 6);
    g.box(0.08, 0.74, z, 0.44, 0.18, 0.18, iron, M);
    g.limb([0.3, 0.74, z], [0.4, 0.74, z], 0.25, 0.25, iron, M, 12);
    g.limb([0.4, 0.74, z], [0.45, 0.74, z], 0.2, 0.2, shade(iron, 1.3), M, 10);
  }
  g.box(-0.08, 0.72, 0, 0.32, 0.52, 2.28, red, W);
  for (const z of [-0.78, 0, 0.78]) g.box(-0.06, 0.72, z, 0.34, 0.5, 0.26, ivory, W);
  // Red tail-lamp beacon sitting atop the beam.
  post(g, -0.08, 0, 0.98, 0.22, 0.14, 0.14, iron, M, 8);
  ball(g, -0.08, 1.34, 0, 0.2, 0.2, 0.2, [255, 92, 68], E, 3, 8);
}

// Ornate wrought-iron glass platform canopy with scalloped valance and warm hanging lamp.
function awning(g) {
  const hw = 2.15, h = 2.95;
  for (const x of [-hw + 0.35, hw - 0.35]) {
    ball(g, x, 0.14, 0, 0.26, 0.14, 0.24, stone, S, 3, 6);
    post(g, x, 0, 0, h * 0.88, 0.1, 0.085, teal, M, 10);
    post(g, x, 0, h * 0.34, 0.1, 0.15, 0.15, brass, M, 10);
    for (const s of [-1, 1]) {
      g.limb([x, h * 0.68, 0], [x + s * 0.42, h * 0.88, 0], 0.055, 0.055, teal, M, 5);
    }
  }
  // Sloped glass-and-iron skylight roof.
  for (let i = 0; i < 4; i++) {
    const z = (i - 1.5) * 0.46, y = h * 0.94 - i * 0.12;
    g.box(0, y, z, hw * 2.02, 0.08, 0.46, i % 2 ? glass : shade(glass, 1.1), A);
  }
  for (let i = 0; i <= 4; i++) {
    const x = (i / 4 - 0.5) * hw * 2;
    g.limb([x, h * 0.96, -0.92], [x, h * 0.58, 0.94], 0.05, 0.05, teal, M, 5);
  }
  // Scalloped cream-and-wine valance along the front eaves.
  g.box(0, h * 0.56, 0.96, hw * 2.04, 0.12, 0.09, teal, M);
  for (let i = 0; i < 9; i++) {
    const x = (i / 8 - 0.5) * hw * 1.9;
    g.tri([x - 0.2, h * 0.54, 0.98], [x + 0.2, h * 0.54, 0.98], [x, h * 0.34, 0.98],
      i % 2 ? ivory : wine, M);
  }
  // Station nameplate & warm hanging globe lantern.
  g.box(hw * 0.36, h * 0.44, 0.72, 1.18, 0.3, 0.08, deepSky, M);
  g.box(hw * 0.36, h * 0.44, 0.77, 0.92, 0.09, 0.04, ivory, B);
  post(g, -hw * 0.38, 0.55, h * 0.48, 0.32, 0.03, 0.03, iron, M, 5);
  ball(g, -hw * 0.38, h * 0.4, 0.55, 0.2, 0.22, 0.2, lamp, E, 3, 8);
}

// Riveted wooden-stave railway water tower on braced timber legs with conical wine roof and hose.
function watertower(g) {
  const base = 2.05;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = sx * 0.88, z = sz * 0.72;
    ball(g, x, 0.12, z, 0.28, 0.14, 0.26, stone, S, 3, 6);
    post(g, x, z, 0.06, base, 0.14, 0.13, oak, W, 6);
  }
  // Cross braces between legs.
  for (const z of [-0.72, 0.72]) {
    g.limb([-0.88, 0.2, z], [0.88, base - 0.1, z], 0.075, 0.075, walnut, W, 5);
    g.limb([0.88, 0.2, z], [-0.88, base - 0.1, z], 0.075, 0.075, walnut, W, 5);
  }
  g.box(0, base + 0.08, 0, 2.38, 0.18, 2.02, walnut, W);
  // Staved tank barrel with iron tension hoops.
  post(g, 0, 0, base + 0.14, 1.56, 1.06, 1.04, rim, W, 16);
  for (const h of [0.36, 0.88, 1.38]) post(g, 0, 0, base + h, 0.08, 1.1, 1.1, iron, M, 16);
  // Conical wine roof with brass finial.
  post(g, 0, 0, base + 1.68, 0.22, 1.24, 1.02, wine, CLS.ROOF, 16);
  post(g, 0, 0, base + 1.9, 0.36, 1.02, 0.42, shade(wine, 1.18), CLS.ROOF, 14);
  post(g, 0, 0, base + 2.26, 0.3, 0.42, 0.06, shade(wine, 1.3), CLS.ROOF, 12);
  ball(g, 0, base + 2.6, 0, 0.12, 0.14, 0.12, brass, M, 3, 6);
  // Brass outlet pipe, drooping canvas hose, and dripping puddle.
  g.limb([0.92, base + 0.28, 0.56], [1.46, base + 0.16, 0.68], 0.1, 0.09, brass, M, 8);
  post(g, 1.46, 0.68, 0.78, base - 0.56, 0.11, 0.11, ink, B, 8);
  ball(g, 1.46, 0.55, 0.68, 0.075, 0.11, 0.075, glass, E, 2, 6);
  post(g, 1.46, 0.68, 0.01, 0.04, 0.46, 0.46, glass, A, 10);
}

// Twin posts strung with six waving farewell handkerchiefs.
function hankyline(g) {
  const hw = 1.72, h = 2.48;
  for (const s of [-1, 1]) {
    ball(g, s * hw, 0.12, 0, 0.24, 0.12, 0.22, stone, S, 3, 6);
    post(g, s * hw, 0, 0, h, 0.08, 0.07, oak, W, 8);
    ball(g, s * hw, h + 0.06, 0, 0.12, 0.12, 0.12, red, W, 3, 6);
  }
  const sag = u => h * (0.94 - 0.1 * sin(PI * u));
  curve(g, u => [-hw + u * hw * 2, sag(u), 0], 14, 0.026, ivory, B);
  const cols = [ivory, [246, 224, 198], [186, 212, 248], [248, 206, 206]];
  for (let i = 0; i < 6; i++) {
    const u = (i + 0.5) / 6, x = -hw + u * hw * 2, y = sag(u);
    const col = cols[i % cols.length];
    g.quad([x - 0.2, y - 0.03, 0.02], [x + 0.2, y - 0.03, 0.02],
      [x + 0.28, y - 0.72, 0.24], [x - 0.1, y - 0.68, 0.2], col, B);
    g.box(x + 0.08, y - 0.56, 0.22, 0.34, 0.055, 0.035, i % 2 ? red : indigo, B);
    for (const s of [-0.14, 0.14]) g.box(x + s, y, 0.04, 0.06, 0.15, 0.06, rim, W);
  }
}

// A heap of strapped leather suitcases & a round hatbox waiting for somebody who left.
function luggage(g) {
  suitcase(g, -0.28, 0, 0.02, 1.56, 0.64, 0.88, leathers[0], true);
  suitcase(g, -0.22, 0.64, -0.02, 1.26, 0.54, 0.78, leathers[3], true);
  suitcase(g, -0.18, 1.18, 0.0, 0.96, 0.44, 0.68, leathers[4], false);
  // Leaning side valise.
  suitcase(g, 0.82, 0, 0.18, 0.62, 0.92, 0.68, leathers[2], true);
  // Round hatbox with red ribbon perched on top.
  post(g, -0.18, 0.02, 1.62, 0.34, 0.38, 0.38, ivory, B, 14);
  post(g, -0.18, 0.02, 1.9, 0.09, 0.42, 0.42, red, B, 14);
  ball(g, -0.18, 2.02, 0.02, 0.12, 0.08, 0.12, red, B, 3, 6);
}

// A pair of velvet railway seats under a brass luggage rack, curtains, window and dome lamp.
function compartment(g) {
  const w = 3.2, h = 2.68;
  // Wood panelled compartment bulkhead & ceiling overhang.
  g.box(0, h * 0.5, -0.34, w, h, 0.2, oak, W);
  g.box(0, h + 0.08, -0.1, w * 1.06, 0.18, 0.68, shade(oak, 1.15), W);
  // Central sky-blue window flanked by crimson curtains and brass sill.
  g.box(0, h * 0.58, -0.22, w * 0.36, h * 0.44, 0.08, glass, A);
  g.box(0, h * 0.58, -0.18, w * 0.36, 0.07, 0.05, leaf, B);
  for (const s of [-1, 1]) {
    g.box(s * w * 0.21, h * 0.58, -0.17, 0.24, h * 0.48, 0.1, red, B);
    // Plush wine bench seat, backrest, cream headrest and brass legs.
    g.box(s * w * 0.36, h * 0.22, 0.08, w * 0.26, h * 0.18, 0.66, wine, B);
    g.box(s * w * 0.36, h * 0.44, -0.19, w * 0.26, h * 0.32, 0.18, shade(wine, 1.15), B);
    g.box(s * w * 0.36, h * 0.54, -0.09, w * 0.2, h * 0.09, 0.09, ivory, N);
    for (const dx of [-0.1, 0.1]) {
      post(g, s * w * 0.36 + dx * w, 0.28, 0, h * 0.14, 0.05, 0.05, brass, M, 7);
    }
    // Brass luggage rack & strapped leather suitcase perched above.
    g.box(s * w * 0.35, h * 0.78, 0, w * 0.27, 0.06, 0.48, brass, M);
    suitcase(g, s * w * 0.35, h * 0.81, 0, w * 0.2, h * 0.16, 0.38, leathers[s < 0 ? 0 : 3], s < 0);
  }
  g.box(0, h * 0.36, -0.15, w * 0.42, 0.09, 0.18, brass, M);
  // Folded travelling coat left on the right bench seat.
  g.box(w * 0.35, h * 0.35, 0.12, w * 0.17, 0.14, 0.38, sky, B);
  // Warm ceiling dome lamp.
  ball(g, 0, h * 0.92, 0.02, 0.16, 0.14, 0.16, lamp, E, 3, 8);
}

export const DREAM_PROPS = {
  nostairs, wrongmoon,
  skyladder, starnet, skyslab, dancelamp,
  cartons, sheetline, searchlamp, keytree, giftpile,
  bufferstop, awning, watertower, hankyline, luggage, compartment,
};

export const DREAM_PROP_SCALES = {
  nostairs: ({ wide }) => wide / 2.8,
  wrongmoon: ({ tall }) => tall / 4.8,
  skyladder: ({ tall }) => Math.min(2.0, tall / 5.0),
  starnet: ({ tall }) => tall / 2.65,
  skyslab: ({ wide }) => wide / 3.85,
  dancelamp: ({ tall }) => tall / 3.05,
  cartons: ({ wide }) => wide / 2.45,
  sheetline: ({ wide }) => wide / 3.65,
  searchlamp: ({ tall }) => tall / 3.05,
  keytree: ({ tall }) => tall / 4.55,
  giftpile: ({ wide }) => wide / 2.25,
  bufferstop: ({ tall }) => tall / 1.6,
  awning: ({ wide }) => wide / 4.45,
  watertower: ({ tall }) => Math.min(1.55, tall / 4.85),
  hankyline: ({ wide }) => wide / 3.65,
  luggage: ({ wide }) => wide / 2.35,
  compartment: ({ wide }) => wide / 3.4,
};
