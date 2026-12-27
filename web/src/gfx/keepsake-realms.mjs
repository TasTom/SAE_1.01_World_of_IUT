// Stage pieces for Le Pays pour plus tard (zone 25): armchairs under dust sheets,
// cakes beneath glass cloches, Victorine's yellow dress on its tripod stand,
// unlit paper lanterns, stepped china dressers and jam-jar racks, stacked gift boxes,
// unworn polished shoes, a draped bandstand and an untouched banquet table.
// Every local coordinate stays well inside Int16 packed bounds (quantum 1/6000).
import { sculpture } from './clairval.mjs';
import { CLS } from './materials.mjs';

const { sin, cos, PI } = Math, T = 2 * PI;
const W = CLS.WOOD, M = CLS.METAL, S = CLS.STONE, B = CLS.CLOTH,
  N = CLS.SNOW, C = CLS.CRYSTAL;

const shade = (c, k) => c.map(v => Math.max(0, Math.min(255, Math.round(v * k))));
const sheet = [242, 230, 202], sheetShade = [212, 198, 172],
  china = [250, 244, 234], oak = [160, 102, 68], walnut = [110, 68, 44],
  rose = [226, 112, 140], plum = [162, 104, 180], mustard = [242, 184, 72],
  sage = [114, 174, 128], yellow = [255, 208, 62], yellowDeep = [222, 166, 40],
  brass = [242, 194, 96], jam = [212, 62, 82], ink = [56, 42, 52],
  stone = [166, 142, 134], glass = [218, 238, 250], silver = [216, 224, 232],
  ribbons = [rose, sage, plum, mustard],
  jams = [jam, [142, 42, 92], [244, 162, 48], [108, 152, 58]];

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
function paperLantern(g, x, y, z, r, c) {
  sphere(g, x, y, z, r, r * 1.06, r, c, B, 4, 10);
  // Crisp paper ribs wrapping around the bulb.
  for (const dy of [-r * 0.42, 0, r * 0.42]) {
    const rr = r * Math.sqrt(Math.max(0.2, 1 - (dy / (r * 1.06)) ** 2)) * 1.03;
    post(g, x, z, y + dy - 0.02, 0.04, rr, rr, shade(c, 0.72), B, 10);
  }
  post(g, x, z, y + r * 0.96, 0.1, r * 0.42, r * 0.42, ink, W, 8);
  post(g, x, z, y - r * 1.06, 0.1, r * 0.42, r * 0.42, ink, W, 8);
  // Unlit hanging silk tassel underneath.
  g.limb([x, y - r * 1.06, z], [x, y - r * 1.56, z], r * 0.13, r * 0.08, mustard, B, 5);
}
function folds(g, x, y, z, w, d, h, c, n = 9) {
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1) - 0.5;
    const col = shade(c, i % 2 ? 0.87 : 1.03);
    g.box(x + u * w, y + h * 0.5, z + d * 0.5, w / n * 0.98, h * (i % 3 === 1 ? 1.06 : 0.95), 0.14, col, B);
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const uz = (i / 3 - 0.5) * d;
      g.box(x + s * w * 0.5, y + h * 0.5, z + uz, 0.14, h * (i % 2 ? 0.96 : 1.04), d / 4 * 0.98, shade(c, i % 2 ? 0.82 : 0.94), B);
    }
  }
}
function polishedShoe(g, x, y, z, s, tone) {
  const c = shade(ink, tone);
  sphere(g, x, y + s * 0.22, z, s * 0.28, s * 0.22, s * 0.52, c, M, 3, 8);
  sphere(g, x, y + s * 0.3, z - s * 0.24, s * 0.23, s * 0.2, s * 0.25, shade(c, 1.15), M, 3, 7);
  // Crisp mirror-wax highlight streak on the toe box so it reads unmistakably as unworn.
  g.box(x - s * 0.06, y + s * 0.4, z + s * 0.16, s * 0.09, s * 0.04, s * 0.32, china, N);
  g.limb([x, y + s * 0.05, z - s * 0.46], [x, y + s * 0.05, z + s * 0.46], s * 0.22, s * 0.22, walnut, W, 6);
}
function jamJar(g, x, y, z, r, c) {
  post(g, x, z, y, r * 1.9, r, r, c, C, 9);
  post(g, x, z, y + r * 1.85, r * 0.4, r * 0.82, r * 0.82, china, N, 9);
  // Pleated gingham bonnet lid tied over the jar.
  post(g, x, z, y + r * 2.15, r * 0.46, r * 1.14, r * 0.96, rose, B, 9);
  post(g, x, z, y + r * 2.04, r * 0.1, r * 0.96, r * 0.96, mustard, B, 9);
  // Crisp handwritten white paper label facing +z.
  g.box(x, y + r * 0.95, z + r * 0.96, r * 1.16, r * 0.82, 0.05, china, N);
}

// 1. Timber post carrying three unlit pastel paper lanterns (animated child mesh).
function lanternpost(g) {
  sphere(g, 0, 0.16, 0, 0.48, 0.22, 0.4, stone, S, 3, 8);
  post(g, 0, 0, 0.02, 3.68, 0.13, 0.11, oak, W, 8);
  post(g, 0, 0, 3.66, 0.28, 0.25, 0.06, jam, W, 8);
  g.box(0, 3.52, 0.06, 2.26, 0.16, 0.16, walnut, W);
  for (const s of [-0.95, 0, 0.95]) {
    g.limb([s, 3.46, 0.08], [s, s === 0 ? 2.74 : 3.04, 0.24], 0.025, 0.025, ink, W, 4);
  }
}
function paperlanterns(g) {
  paperLantern(g, -0.95, -0.18, 0.24, 0.34, rose);
  paperLantern(g, 0, -0.46, 0.24, 0.36, mustard);
  paperLantern(g, 0.95, -0.18, 0.24, 0.34, sage);
}

// 2. Pavilion bandstand of the ball: striped canopy, bunting, and instruments under dust sheets.
function bandstand(g) {
  const w = 4.2, d = 2.8, deck = 0.46;
  g.box(0, deck * 0.5, 0, w, deck, d, stone, S);
  g.box(0, deck + 0.06, 0, w * 1.04, 0.14, d * 1.06, oak, W);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    post(g, sx * w * 0.44, sz * d * 0.42, deck + 0.1, 2.08, 0.11, 0.1, china, W, 8);
  }
  // Sloped curved striped pavilion canopy rising to a brass spire finial.
  const hw = w * 0.56, hd = d * 0.58, eave = deck + 2.14, midY = deck + 2.74, apex = deck + 3.3;
  const ring = (s, y) => [[-hw * s, y, hd * s], [hw * s, y, hd * s], [hw * s, y, -hd * s], [-hw * s, y, -hd * s]];
  const low = ring(1, eave), mid = ring(0.56, midY), top = [0, apex, 0];
  for (let side = 0; side < 4; side++) {
    const nxt = (side + 1) % 4, n = side % 2 ? 4 : 6;
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n;
      const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
      const p0 = lerp(low[side], low[nxt], t0), p1 = lerp(low[side], low[nxt], t1);
      const q0 = lerp(mid[side], mid[nxt], t0), q1 = lerp(mid[side], mid[nxt], t1);
      const col = shade(i % 2 ? china : rose, side === 2 ? 0.82 : side === 0 ? 1 : 0.9);
      g.quad(p0, p1, q1, q0, col, B);
      g.tri(q0, q1, top, shade(col, 1.06), B);
    }
  }
  post(g, 0, 0, deck + 3.24, 0.48, 0.14, 0.03, brass, M, 8);
  sphere(g, 0, deck + 3.28, 0, 0.16, 0.16, 0.16, brass, M, 3, 7);
  // Pastel bunting garland drooping along the front eave.
  for (let i = 0; i < 9; i++) {
    const u = i / 8 - 0.5;
    const x = u * w * 0.88;
    const y = deck + 2.04 - (0.25 - u * u) * 0.52;
    g.tri([x - 0.18, y + 0.12, d * 0.47], [x + 0.18, y + 0.12, d * 0.47], [x, y - 0.16, d * 0.48], ribbons[i % 4], B);
  }
  // Covered drum, upright harp and horn case sitting untouched on the deck.
  sphere(g, -0.82, deck + 0.42, 0.12, 0.54, 0.44, 0.52, sheet, B, 3, 9);
  post(g, -0.82, 0.12, deck + 0.62, 0.14, 0.4, 0.4, brass, M, 10);
  sphere(g, 0.58, deck + 0.84, -0.18, 0.42, 0.78, 0.36, sheetShade, B, 4, 8);
  sphere(g, 1.24, deck + 0.36, 0.28, 0.32, 0.34, 0.32, sheet, B, 3, 8);
}

// 3. Parlor armchair draped under its pleated dust sheet, one oak leg peeking out.
function shroud(g) {
  const w = 3.2, d = 2.05;
  sphere(g, 0, 0.88, 0.08, w * 0.45, 0.72, d * 0.48, sheet, B, 4, 10);
  sphere(g, -0.12, 1.56, -0.34, w * 0.38, 0.78, d * 0.3, shade(sheet, 1.05), B, 4, 10);
  for (const s of [-1, 1]) {
    sphere(g, s * w * 0.36, 0.94, 0.18, w * 0.16, 0.46, d * 0.38, shade(sheet, 0.92), B, 3, 8);
  }
  folds(g, 0, 0, 0.04, w * 0.88, d * 0.84, 0.96, sheet, 9);
  // One polished oak front leg peeking out below the dust sheet.
  g.box(w * 0.36, 0.18, d * 0.5, 0.22, 0.36, 0.22, oak, W);
  // Dusty-rose silk pin bow tacked onto the sheet front.
  sphere(g, -0.58, 1.32, d * 0.45, 0.22, 0.14, 0.09, rose, B, 2, 6);
  g.box(-0.66, 1.1, d * 0.46, 0.12, 0.34, 0.07, shade(rose, 0.86), B);
}

// 4. Frosted celebration cake with unlit candles beneath a sparkling glass cloche dome.
function belljar(g) {
  post(g, 0, 0, -0.02, 0.82, 0.38, 0.34, oak, W, 10);
  post(g, 0, 0, 0.78, 0.16, 1.36, 1.36, walnut, W, 16);
  post(g, 0, 0, 0.94, 0.1, 1.18, 1.18, china, N, 16);
  // Two-tier frosted cake (rose & ivory) with unlit pastel candles.
  post(g, 0, 0, 1.04, 0.52, 0.88, 0.86, rose, B, 14);
  post(g, 0, 0, 1.5, 0.12, 0.92, 0.92, china, N, 14);
  post(g, 0, 0, 1.58, 0.48, 0.62, 0.6, china, N, 14);
  post(g, 0, 0, 2.0, 0.11, 0.66, 0.66, rose, B, 14);
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * T;
    const cx = cos(a) * 0.32, cz = sin(a) * 0.32;
    post(g, cx, cz, 2.08, 0.38, 0.045, 0.045, i % 2 ? mustard : sage, B, 6);
    // Unburnt white wick tip.
    post(g, cx, cz, 2.46, 0.07, 0.015, 0.015, ink, W, 4);
  }
  // Faceted glass dome ribs catching daylight without hiding the cake.
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * T;
    const ca = cos(a), sa = sin(a);
    g.limb([ca * 1.14, 1.04, sa * 1.14], [ca * 1.14, 2.28, sa * 1.14], 0.042, 0.042, glass, C, 5);
    g.limb([ca * 1.14, 2.28, sa * 1.14], [ca * 0.68, 2.86, sa * 0.68], 0.042, 0.042, glass, C, 5);
    g.limb([ca * 0.68, 2.86, sa * 0.68], [0, 3.12, 0], 0.042, 0.036, glass, C, 5);
  }
  for (const [y, r] of [[1.08, 1.16], [2.28, 1.15], [2.86, 0.7]]) {
    for (let i = 0; i < 12; i++) {
      const a0 = i * T / 12, a1 = (i + 1) * T / 12;
      g.limb([cos(a0) * r, y, sin(a0) * r], [cos(a1) * r, y, sin(a1) * r], 0.032, 0.032, glass, C, 4);
    }
  }
  sphere(g, 0, 3.24, 0, 0.22, 0.18, 0.22, china, C, 3, 8);
}

// 5. Stepped oak china dresser displaying pristine plates & cups clearly from 50-degree pitch.
function dresser(g) {
  const w = 3.2, d = 1.26, base = 1.24;
  g.box(0, base * 0.5, 0.08, w, base, d, oak, W);
  g.box(0, base + 0.06, 0.12, w * 1.04, 0.12, d * 1.1, shade(oak, 1.18), W);
  // Two panelled lower doors and upper drawer with gleaming brass knobs.
  for (const s of [-1, 1]) {
    g.box(s * w * 0.24, base * 0.36, d * 0.6, w * 0.42, base * 0.56, 0.08, walnut, W);
    sphere(g, s * w * 0.08, base * 0.4, d * 0.66, 0.075, 0.075, 0.07, brass, M, 2, 6);
  }
  g.box(0, base * 0.82, d * 0.6, w * 0.9, 0.24, 0.08, shade(oak, 1.12), W);
  sphere(g, 0, base * 0.82, d * 0.66, 0.08, 0.06, 0.07, brass, M, 2, 6);
  // Stepped rear china rack so both shelves of plates read cleanly from above.
  g.box(0, base + 1.16, -d * 0.46, w * 0.96, 2.28, 0.14, shade(walnut, 0.8), W);
  for (const s of [-1, 1]) g.box(s * w * 0.47, base + 1.12, -0.1, 0.14, 2.18, d * 0.72, oak, W);
  for (let r = 0; r < 2; r++) {
    const y = base + 0.28 + r * 0.92;
    const zShelf = r === 0 ? 0.14 : -0.18;
    g.box(0, y, zShelf, w * 0.94, 0.1, 0.58, shade(oak, 1.12), W);
    for (let i = 0; i < 4; i++) {
      const px = (i - 1.5) * 0.68;
      disc(g, px, y + 0.38, zShelf - 0.16, 0.28, 0.08, china, N, 10);
      disc(g, px, y + 0.38, zShelf - 0.08, 0.13, 0.04, r ? sage : rose, B, 8);
    }
    for (let i = 0; i < 3; i++) {
      post(g, (i - 1) * 0.74, zShelf + 0.16, y + 0.05, 0.2, 0.12, 0.14, i === 1 ? plum : china, C, 8);
    }
  }
  g.box(0, base + 2.32, -0.44, w * 1.06, 0.14, 0.44, shade(oak, 1.22), W);
}

// 6. Victorine's yellow ballgown on its tripod stand, a dust sheet slipping off one shoulder.
function dressform(g) {
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * T + 0.52;
    g.limb([0, 0.32, 0], [cos(a) * 0.56, 0.02, sin(a) * 0.56], 0.075, 0.06, oak, W, 6);
  }
  post(g, 0, 0, 0.12, 0.78, 0.085, 0.075, walnut, W, 8);
  // Four-tier flaring sunshine-yellow skirt.
  for (let i = 0; i < 4; i++) {
    const y = 0.76 + i * 0.28;
    const r0 = 0.92 - i * 0.14, r1 = Math.max(0.28, r0 - 0.12);
    post(g, 0, 0, y, 0.32, r0, r1, i % 2 ? yellowDeep : yellow, B, 14);
  }
  // Fitted bodice, plum waist ribbon & hanging sash bow.
  sphere(g, 0, 2.12, 0, 0.42, 0.46, 0.34, yellow, B, 4, 10);
  post(g, 0, 0, 1.84, 0.12, 0.4, 0.4, plum, B, 12);
  g.box(0.08, 1.72, 0.36, 0.14, 0.38, 0.08, plum, B);
  for (const s of [-1, 1]) sphere(g, s * 0.42, 2.38, 0, 0.2, 0.16, 0.22, shade(yellow, 1.06), B, 3, 7);
  // Linen neck form & wooden top knob.
  post(g, 0, 0, 2.52, 0.28, 0.14, 0.13, sheet, B, 8);
  sphere(g, 0, 2.86, 0, 0.14, 0.14, 0.14, oak, W, 3, 7);
  // Ivory dust sheet slipping diagonally off the left shoulder to the ground.
  sphere(g, -0.58, 1.48, -0.1, 0.34, 0.72, 0.32, sheet, B, 4, 8);
  folds(g, -0.58, 0, -0.1, 0.56, 0.54, 1.24, sheet, 5);
}

// 7. Grand-ball banquet table draped in crisp white linen with silver cloches & unlit lantern arch.
function longtable(g) {
  const w = 4.4, d = 1.66, top = 0.88;
  g.box(0, top * 0.5, 0, w * 0.94, top, d * 0.86, sheetShade, B);
  g.box(0, top + 0.05, 0, w, 0.14, d, china, N);
  g.box(0, top + 0.13, 0, w * 0.96, 0.04, d * 0.34, plum, B);
  folds(g, 0, 0, 0, w, d, top * 0.94, sheet, 11);
  // Six place settings of silver plates and covered cloches + unlit brass candlesticks.
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 0.68;
    for (const sz of [-0.46, 0.46]) {
      post(g, x, sz, top + 0.12, 0.05, 0.22, 0.22, silver, C, 9);
      if ((i + (sz > 0 ? 1 : 0)) % 3 === 0) sphere(g, x, top + 0.2, sz, 0.18, 0.14, 0.18, silver, M, 2, 7);
    }
    if (i % 2 === 0) {
      post(g, x, 0, top + 0.14, 0.22, 0.07, 0.05, brass, M, 7);
      post(g, x, 0, top + 0.34, 0.26, 0.038, 0.038, china, B, 6);
    }
  }
  // Wooden end posts supporting the arched line of unlit lanterns.
  for (const s of [-1, 1]) {
    post(g, s * (w * 0.49), 0, 0, 2.38, 0.09, 0.08, walnut, W, 7);
  }
}
function balllanterns(g) {
  for (let i = 0; i <= 12; i++) {
    const u = i / 12 * 2 - 1;
    const x = u * 2.15;
    const y = 2.3 - (1 - u * u) * 0.34;
    if (i < 12) {
      const u1 = (i + 1) / 12 * 2 - 1;
      g.limb([x, y, 0], [u1 * 2.15, 2.3 - (1 - u1 * u1) * 0.34, 0], 0.024, 0.024, ink, W, 4);
    }
    if (i % 2 === 1) paperLantern(g, x, y - 0.3, 0, 0.22, ribbons[(i >> 1) % 4]);
  }
}

// 8. Stepped three-tier oak pantry rack packed with ruby, plum, amber & green jam jars.
function jarwall(g) {
  const w = 3.2, d = 1.06, h = 2.36;
  for (const s of [-1, 1]) {
    g.box(s * w * 0.48, h * 0.44, -0.06, 0.14, h * 0.88, d * 0.88, walnut, W);
  }
  g.box(0, h * 0.48, -d * 0.46, w * 0.96, h * 0.94, 0.1, shade(walnut, 0.72), W);
  for (let r = 0; r < 3; r++) {
    const y = 0.2 + r * 0.72;
    const zShelf = (1 - r) * 0.26;
    g.box(0, y, zShelf, w * 0.96, 0.09, 0.56, oak, W);
    for (let i = 0; i < 5; i++) {
      jamJar(g, (i - 2) * 0.56, y + 0.05, zShelf + 0.04, 0.2, jams[(i + r) % 4]);
    }
  }
  g.box(0, h, -0.34, w * 1.02, 0.11, 0.4, shade(oak, 1.22), W);
}

// 9. Stacked unopened gift boxes wrapped in silk ribbons and overflowing tissue puffs.
function tissuebox(g) {
  const gift = (x, y, z, bw, bh, bd, c) => {
    g.box(x, y + bh * 0.5, z, bw, bh, bd, c, B);
    g.box(x, y + bh * 0.98, z, bw * 1.08, bh * 0.22, bd * 1.08, shade(c, 1.15), B);
    g.box(x, y + bh * 0.56, z, bw * 0.16, bh * 1.1, bd * 1.12, china, N);
    g.box(x, y + bh * 0.56, z, bw * 1.12, bh * 1.1, bd * 0.16, china, N);
    // Crisp tissue paper puff & ribbon rosette bursting on top.
    sphere(g, x, y + bh * 1.18, z, bw * 0.26, bh * 0.24, bd * 0.26, china, N, 3, 7);
    sphere(g, x + bw * 0.18, y + bh * 1.14, z - bd * 0.08, bw * 0.18, bh * 0.18, bd * 0.18, sheet, N, 2, 6);
  };
  gift(-0.62, 0, 0.02, 1.22, 0.72, 0.96, rose);
  gift(0.68, 0, 0.16, 1.06, 0.58, 0.86, sage);
  gift(-0.42, 0.78, -0.04, 0.92, 0.52, 0.76, plum);
  sphere(g, 0.66, 0.74, 0.18, 0.34, 0.22, 0.28, mustard, B, 3, 7);
}

// 10. Low oak stand lined with mirror-shined unworn shoes, polish tins & a mustard cloth.
function shoeshine(g) {
  const w = 2.6, d = 1.04;
  for (const s of [-1, 1]) g.box(s * w * 0.44, 0.34, 0, 0.16, 0.68, d * 0.86, walnut, W);
  g.box(0, 0.66, 0, w, 0.12, d, oak, W);
  g.box(0, 0.22, -0.08, w * 0.88, 0.09, d * 0.62, shade(oak, 0.9), W);
  // Four pairs of glistening unworn dark patent shoes.
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.58;
    const tone = i % 2 ? 1.0 : 1.32;
    polishedShoe(g, x - 0.12, 0.7, 0.04, 0.44, tone);
    polishedShoe(g, x + 0.12, 0.7, 0.04, 0.44, tone);
  }
  // Round brass and black polish tins lined on the lower shelf.
  for (let i = 0; i < 5; i++) {
    post(g, (i - 2) * 0.4, 0.08, 0.26, i % 2 ? 0.16 : 0.24, 0.14, 0.14, i % 2 ? brass : ink, M, 9);
  }
  // Folded mustard buffing cloth draped over the right front corner.
  g.box(0.92, 0.74, 0.42, 0.42, 0.08, 0.34, mustard, B);
  g.box(0.92, 0.58, 0.54, 0.42, 0.28, 0.08, shade(mustard, 0.9), B);
}

const meshes = {
  lanternpost, paperlanterns, bandstand, shroud, belljar,
  dresser, dressform, longtable, balllanterns, jarwall, tissuebox, shoeshine,
};
// Warm sunlit afternoon attic/linen mist: crisp cream-gold keeping the meadow airy.
const bank = [0.93, 0.87, 0.76, 0.14];
const townBank = [0.93, 0.87, 0.76, 0.07];
const gold = [1.0, 0.84, 0.46], sheen = [0.84, 0.92, 1.0];

function buildKeepsake(base, area, ground, lib, entities, town = false) {
  if (!base || base.horizon || !lib?.models || !area.blocked) return base;
  const removed = new Set(), statics = [], lights = [];
  const occupied = new Set([...area.entities, ...entities, ...(area.doors || [])].map(e => e.y * area.width + e.x));
  for (const f of area.flora || []) {
    if (!Object.hasOwn(meshes, f.model) || f.model === 'paperlanterns' || f.model === 'balllanterns') continue;
    if (!f.cells?.length || f.cells.some(([i, j]) => !area.blocked[j]?.[i] || occupied.has(j * area.width + i))) continue;
    const { x, z, tall, wide } = f, y = ground.heightAt(x, z);
    removed.add(f);
    const scale = ({
      lanternpost: tall / 3.9,
      bandstand: wide / 4.4,
      shroud: wide / 3.35,
      belljar: tall / 3.4,
      dresser: wide / 3.35,
      dressform: tall / 3.0,
      longtable: wide / 4.6,
      jarwall: wide / 3.35,
      tissuebox: wide / 2.65,
      shoeshine: wide / 2.75,
    })[f.model] ?? 1;
    const put = (name, h = 0, d = 0, opts = {}, dx = 0) => {
      const model = 'keepsake:' + name;
      if (!lib.models.has(model)) lib.models.set(model, sculpture(meshes[name]));
      const part = { model, x: x + dx * scale, y: y + h * scale, z: z + d * scale, scale, yaw: 0, radius: 6, ...opts };
      statics.push(part);
      return part;
    };
    const body = put(f.model);
    function glowAt(dx, h, d, r, color = gold, power = 0.85) {
      const site = { x: x + dx * scale, y: y + h * scale, z: z + d * scale, r, color };
      (body.halos ??= []).push(site);
      if (power) lights.push({ x: site.x, y: site.y, z: site.z, radius: r, color: color.map(v => v * power) });
    }
    switch (f.model) {
      case 'lanternpost':
        put('paperlanterns', 2.86, 0, { swayYaw: true, phase: x * 0.43 + z * 0.27 });
        glowAt(0, 2.55, 0.24, 3.95, gold, 0.62);
        break;
      case 'dressform':
        glowAt(0, 1.85, 0.2, 3.85, gold, 0.92);
        break;
      case 'belljar':
        glowAt(0, 2.0, 0.2, 3.55, sheen, 0.68);
        break;
      case 'longtable':
        put('balllanterns', 0, 0, { swayYaw: true, phase: x * 0.31 + z * 0.19 });
        glowAt(0, 1.75, 0.1, 4.55, gold, 0.72);
        break;
      case 'bandstand':
        if (town) glowAt(0, 2.05, 0.55, 5.2, gold, 0.65);
        break;
      case 'jarwall':
        if (town) glowAt(0, 1.65, 0.35, 3.6, gold, 0.44);
        break;
    }
  }
  const retain = o => !removed.has(o.propOrigin);
  return {
    ...base,
    statics: base.statics.filter(retain).concat(statics),
    lights: (base.lights || []).filter(retain).concat(lights),
    horizon: { zone: 25, bank: town ? townBank : bank },
  };
}
export function keepsakeScene(base, area, ground, lib, entities = []) {
  return area?.id === 'housse.wild' ? buildKeepsake(base, area, ground, lib, entities, false) : base;
}
export function keepsakeTownScene(base, area, ground, lib, entities = []) {
  return area?.id === 'housse.town' ? buildKeepsake(base, area, ground, lib, entities, true) : base;
}
