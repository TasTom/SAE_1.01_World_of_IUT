// Stage pieces for Le Pays a voix basse (zone 23): a giant bed under a patchwork quilt,
// a windmill wearing a jumper, a muffled bell in a woollen sock, glowing mushroom nightlamps,
// a rotating crib mobile, Madeleine's cradle, quilted screens, stacked pillows and yarn balls.
// Coordinates stay local to each monument and well inside Int16 packed bounds (quantum 1/6000).
import { sculpture } from './clairval.mjs';
import { CLS } from './materials.mjs';

const { sin, cos, PI } = Math, T = 2 * PI;
const W = CLS.WOOD, M = CLS.METAL, S = CLS.STONE, B = CLS.CLOTH,
  E = CLS.EMISSIVE, N = CLS.SNOW, F = CLS.FLOWER;

const shade = (c, k) => c.map(v => Math.max(0, Math.min(255, Math.round(v * k))));
const brass = [232, 182, 92], gold = [255, 214, 118], ink = [46, 40, 56],
  oak = [132, 86, 58], walnut = [94, 58, 42], ivory = [248, 238, 218],
  cream = [252, 245, 232], rose = [226, 138, 152], blush = [244, 178, 184],
  wine = [154, 78, 96], blue = [118, 142, 210], sky = [156, 184, 236],
  sage = [142, 178, 138], honey = [236, 188, 112], lilac = [176, 154, 216],
  lamp = [255, 206, 118], glow = [255, 232, 168], stone = [148, 142, 156],
  bear = [178, 126, 86], bearDark = [128, 86, 56],
  wools = [rose, blue, honey, sage, lilac, cream];

function post(g, x, z, y, h, r, s, c, k = W, n = 10) {
  g.limb([x, y, z], [x, y + h, z], r, s, c, k, n);
}
function disc(g, x, y, z, r, d, c, k = M, n = 14) {
  g.limb([x, y, z], [x, y, z + d], r, r, c, k, n);
}
function sphere(g, x, y, z, rx, ry, rz, c, k = B, rings = 5, segs = 8) {
  const pt = (i, j) => {
    const phi = PI * i / rings - PI / 2;
    const th = T * j / segs;
    return [x + rx * cos(phi) * cos(th), y + ry * sin(phi), z + rz * cos(phi) * sin(th)];
  };
  for (let i = 0; i < rings; i++) {
    const f = 0.78 + 0.28 * ((i + 0.5) / rings);
    for (let j = 0; j < segs; j++) {
      const a = pt(i, j), b = pt(i, j + 1), cc = pt(i + 1, j + 1), d = pt(i + 1, j);
      const col = shade(c, f * (0.9 + 0.14 * sin(j * 1.9)));
      if (i === 0) g.tri(a, cc, d, col, k);
      else if (i === rings - 1) g.tri(a, b, d, col, k);
      else g.quad(a, b, cc, d, col, k);
    }
  }
}
function pillow(g, x, y, z, w, h, d, c, trim, roll = 0) {
  const cx = x, cy = y + h * 0.5;
  sphere(g, cx, cy, z, w * 0.52, h * 0.48, d * 0.52, c, B, 4, 10);
  // Piping ridge around front edge and four plump corners.
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px = cx + sx * w * 0.41, pz = z + sz * d * 0.36;
      sphere(g, px, cy + sx * roll * 0.18, pz, w * 0.11, h * 0.18, d * 0.11, trim, B, 3, 6);
    }
    g.limb([cx + sx * w * 0.46, cy - h * 0.02, z - d * 0.32],
      [cx + sx * w * 0.46, cy - h * 0.02, z + d * 0.32], 0.032, 0.032, trim, B, 4);
  }
  g.limb([cx - w * 0.44, cy, z + d * 0.42], [cx + w * 0.44, cy, z + d * 0.42], 0.035, 0.035, trim, B, 4);
}
function yarnBall(g, x, y, z, r, c) {
  sphere(g, x, y + r * 0.92, z, r, r * 0.93, r, c, B, 5, 10);
  // Crisscrossing wool bands so the sphere unmistakably reads as wound yarn.
  for (let i = 0; i < 4; i++) {
    const a = i * PI / 4, ca = cos(a), sa = sin(a);
    for (let j = 0; j < 10; j++) {
      const t0 = T * j / 10, t1 = T * (j + 1) / 10;
      const p = t => [
        x + r * 1.03 * (cos(t) * ca - sin(t) * 0.34 * sa),
        y + r * 0.92 + r * 0.96 * sin(t),
        z + r * 1.03 * (cos(t) * sa + sin(t) * 0.34 * ca),
      ];
      g.limb(p(t0), p(t1), r * 0.085, r * 0.085, shade(c, i % 2 ? 1.18 : 0.78), B, 4);
    }
  }
}
function teddy(g, x, y, z, s = 1) {
  sphere(g, x, y + 0.24 * s, z, 0.22 * s, 0.24 * s, 0.19 * s, bear, B, 4, 8);
  sphere(g, x, y + 0.56 * s, z + 0.02 * s, 0.19 * s, 0.18 * s, 0.17 * s, bear, B, 4, 8);
  sphere(g, x, y + 0.52 * s, z + 0.17 * s, 0.08 * s, 0.065 * s, 0.06 * s, cream, B, 3, 6);
  sphere(g, x, y + 0.54 * s, z + 0.225 * s, 0.026 * s, 0.022 * s, 0.02 * s, ink, S, 2, 5);
  for (const side of [-1, 1]) {
    sphere(g, x + side * 0.15 * s, y + 0.7 * s, z + 0.01 * s, 0.068 * s, 0.068 * s, 0.045 * s, bearDark, B, 3, 6);
    sphere(g, x + side * 0.065 * s, y + 0.59 * s, z + 0.165 * s, 0.02 * s, 0.02 * s, 0.015 * s, ink, S, 2, 4);
    sphere(g, x + side * 0.2 * s, y + 0.28 * s, z + 0.06 * s, 0.075 * s, 0.12 * s, 0.08 * s, bear, B, 3, 6);
    sphere(g, x + side * 0.11 * s, y + 0.08 * s, z + 0.14 * s, 0.08 * s, 0.07 * s, 0.11 * s, bearDark, B, 3, 6);
  }
}
function quiltPatch(g, point, n, m, c0, c1) {
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const p = (u, v, h = 0) => point((i + u) / n, (j + v) / m, h);
    const c = (i + j) % 2 ? c0 : (i * 3 + j) % 5 === 0 ? honey : c1;
    for (const [a, b, u, v] of [[0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 0, 1], [0, 1, 0, 0]])
      g.tri(p(a, b), p(u, v), p(0.5, 0.5, 0.07), shade(c, 0.88 + 0.16 * (u + v) * 0.5), B);
    if ((i + j) % 3 === 1)
      g.quad(p(0.5, 0.22, 0.075), p(0.76, 0.5, 0.075), p(0.5, 0.78, 0.075), p(0.24, 0.5, 0.075), cream, B);
  }
}

// 1. A windmill wearing a knitted jumper and a woollen bobble hat.
// Coordinates scaled down to stay well inside [-5.46, 5.46]; instance scale restores full height.
function wrappedmill(g) {
  post(g, 0, 0, -0.06, 0.34, 1.44, 1.32, stone, S, 16);
  // Knitted jumper bands alternating rose, wine, and cream cable stripes.
  const bands = 10, h0 = 0.28, bodyH = 2.52;
  for (let i = 0; i < bands; i++) {
    const t0 = i / bands, t1 = (i + 1) / bands;
    const r0 = 1.24 - t0 * 0.34, r1 = 1.24 - t1 * 0.34;
    const y0 = h0 + t0 * bodyH, y1 = h0 + t1 * bodyH;
    const col = i === 2 || i === 7 ? cream : i % 2 ? blush : wine;
    const bump = i === 2 || i === 7 ? 0.045 : 0;
    post(g, 0, 0, y0, y1 - y0 + 0.018, r0 + bump, r1 + bump, col, B, 16);
    if (i === 2 || i === 7) {
      for (let j = 0; j < 10; j++) {
        const a = j * T / 10;
        g.limb([cos(a) * (r0 + 0.055), y0 + 0.02, sin(a) * (r0 + 0.055)],
          [cos(a + 0.14) * (r1 + 0.055), y1 - 0.02, sin(a + 0.14) * (r1 + 0.055)],
          0.038, 0.038, blue, B, 4);
      }
    }
  }
  // Arched wooden door and warm lit window above it.
  g.box(0, 0.72, 1.09, 0.62, 0.9, 0.16, oak, W);
  disc(g, 0, 1.15, 1.01, 0.31, 0.16, oak, W, 12);
  disc(g, 0.16, 0.72, 1.19, 0.055, 0.06, gold, M, 8);
  g.box(0, 1.88, 0.92, 0.44, 0.48, 0.14, oak, W);
  g.box(0, 1.88, 0.99, 0.32, 0.36, 0.04, lamp, E);
  g.box(0, 1.88, 1.02, 0.045, 0.36, 0.03, oak, W);
  g.box(0, 1.88, 1.02, 0.32, 0.045, 0.03, oak, W);
  // Woollen hat roof with folded cuff, stripes, bobble, and brass weathervane.
  post(g, 0, 0, 2.74, 0.24, 1.02, 1.0, cream, B, 16);
  for (let i = 0; i < 6; i++) {
    const y = 2.98 + i * 0.19;
    const r0 = 0.96 - i * 0.14, r1 = Math.max(0.11, 0.96 - (i + 1) * 0.14);
    post(g, 0, 0, y, 0.2, r0, r1, i % 2 ? blue : sky, B, 14);
  }
  sphere(g, 0, 4.22, 0, 0.24, 0.22, 0.24, cream, N, 4, 10);
  // Squeaking brass weathervane perched on the bobble.
  post(g, 0, 0, 4.38, 0.36, 0.035, 0.025, brass, M, 6);
  g.box(0.08, 4.71, 0, 0.56, 0.09, 0.04, gold, M);
  g.tri([0.36, 4.71, 0], [0.22, 4.82, 0], [0.22, 4.6, 0], gold, M);
  disc(g, 0, 2.52, 0.86, 0.2, 0.34, walnut, W, 12);
}
function millarms(g) {
  disc(g, 0, 0, -0.08, 0.22, 0.24, oak, W, 12);
  disc(g, 0, 0, 0.16, 0.13, 0.1, brass, M, 10);
  for (let q = 0; q < 4; q++) {
    const a = 0.4 + q * PI / 2;
    const ca = cos(a), sa = sin(a);
    const p = (r, w, z = 0) => [ca * r - sa * w, sa * r + ca * w, z];
    // Timber spar tucked inside a striped knitted sleeve.
    g.limb(p(0.1, 0, 0.02), p(2.02, 0, 0.04), 0.068, 0.048, oak, W, 6);
    for (let i = 0; i < 6; i++) {
      const r0 = 0.42 + i * 0.26, r1 = r0 + 0.27;
      const w0 = 0.19 + i * 0.028, w1 = w0 + 0.026;
      const col = i % 2 ? cream : q % 2 ? sage : blush;
      g.quad(p(r0, -w0, 0.05), p(r1, -w1, 0.05), p(r1, w1, 0.05), p(r0, w0, 0.05), col, B);
      g.quad(p(r0, -w0, 0.13), p(r0, w0, 0.13), p(r1, w1, 0.13), p(r1, -w1, 0.13), shade(col, 0.85), B);
      g.quad(p(r0, w0, 0.05), p(r1, w1, 0.05), p(r1, w1, 0.13), p(r0, w0, 0.13), shade(col, 0.92), B);
      g.quad(p(r0, -w0, 0.05), p(r0, -w0, 0.13), p(r1, -w1, 0.13), p(r1, -w1, 0.05), shade(col, 0.78), B);
    }
    // Folded woollen cuff at the tip of each sleeve.
    g.limb(p(1.98, -0.31, 0.09), p(1.98, 0.31, 0.09), 0.075, 0.075, rose, B, 6);
  }
}

// 2. Giant four-poster brass bed with patchwork quilt, pillows and a plush bear.
function giantbed(g) {
  const w = 4.6, d = 2.6, top = 1.24;
  for (const sx of [-1, 1]) {
    for (const [z, h] of [[-d / 2, 3.05], [d / 2, 1.98]]) {
      const px = sx * w / 2;
      post(g, px, z, -0.05, h, 0.14, 0.11, brass, M, 10);
      for (const y of [0.12, 0.92, h * 0.62, h - 0.12])
        post(g, px, z, y, 0.1, 0.18, 0.17, gold, M, 10);
      sphere(g, px, h + 0.14, z, 0.19, 0.21, 0.19, gold, M, 4, 8);
    }
    // Side rails.
    g.box(sx * w / 2, 0.68, 0, 0.14, 0.22, d, oak, W);
  }
  // Headboard and footboard brass rails and vertical spindles.
  for (const [z, hTop, hBot] of [[-d / 2, 2.48, 0.9], [d / 2, 1.54, 0.68]]) {
    g.box(0, hTop, z, w, 0.11, 0.11, brass, M);
    g.box(0, hBot, z, w, 0.09, 0.09, shade(brass, 0.9), M);
    for (let i = 1; i < 10; i++) {
      const x = (i / 10 - 0.5) * w;
      post(g, x, z, hBot, hTop - hBot, 0.042, 0.042, brass, M, 6);
    }
  }
  // Graceful arched crown on headboard.
  for (let i = 0; i < 12; i++) {
    const a = -1 + 2 * i / 12, b = -1 + 2 * (i + 1) / 12;
    g.limb([a * w * 0.34, 2.48 + (1 - a * a) * 0.42, -d / 2],
      [b * w * 0.34, 2.48 + (1 - b * b) * 0.42, -d / 2], 0.055, 0.055, gold, M, 6);
  }
  // Soft ivory mattress.
  g.box(0, 0.88, 0, w * 0.96, 0.68, d * 0.94, cream, B);
  // Patchwork quilt draped across the bed with a gentle sleeper mound underneath.
  quiltPatch(g, (u, v, h) => {
    const x = -w * 0.48 + u * w * 0.96;
    const z = -d * 0.16 + v * d * 0.66;
    const mound = 0.24 * sin(PI * u) * sin(PI * Math.min(1, v * 1.15));
    return [x, top + mound + h, z];
  }, 8, 4, rose, blue);
  // Draped front skirt of the quilt.
  quiltPatch(g, (u, v, h) => {
    const x = -w * 0.48 + u * w * 0.96;
    return [x, top - 0.02 - v * 0.72, d * 0.5 + 0.04 + h];
  }, 8, 2, blue, sage);
  // Turned-down crisp sheet fold.
  g.box(0.0, top + 0.08, -d * 0.15, w * 0.94, 0.14, 0.36, ivory, B);
  // Two plump pillows and a tiny sleeping bear.
  pillow(g, -w * 0.22, top - 0.06, -d * 0.33, 1.48, 0.46, 0.82, ivory, rose, -0.04);
  pillow(g, w * 0.22, top - 0.06, -d * 0.33, 1.48, 0.46, 0.82, ivory, blue, 0.04);
  teddy(g, -w * 0.2, top + 0.06, -d * 0.05, 0.86);
  // Cozy glow lantern under the corner nightstand spot.
  post(g, -w * 0.42, d * 0.54, 0, 0.44, 0.16, 0.14, oak, W, 8);
  post(g, -w * 0.42, d * 0.54, 0.44, 0.3, 0.14, 0.11, lamp, E, 8);
}

// 3. Crib mobile with an orbiting wheel carrying a star, moon, sheep, boat and yarn ball.
function cribmobile(g) {
  post(g, -1.05, 0, -0.05, 0.24, 0.54, 0.46, stone, S, 10);
  post(g, -1.05, 0, 0.18, 3.88, 0.12, 0.095, ivory, W, 10);
  for (const y of [0.82, 1.86, 2.94]) post(g, -1.05, 0, y, 0.11, 0.17, 0.17, rose, W, 10);
  // Curved wooden gooseneck arm reaching out over the center.
  for (let i = 0; i < 10; i++) {
    const t0 = i / 10, t1 = (i + 1) / 10;
    const p = t => [-1.05 + t * 1.15, 4.02 + sin(t * PI * 0.92) * 0.56 - t * 0.2, 0];
    g.limb(p(t0), p(t1), 0.075, 0.068, cream, W, 6);
  }
  sphere(g, 0.1, 3.82, 0, 0.12, 0.12, 0.12, brass, M, 3, 6);
  g.limb([0.1, 3.82, 0], [0.1, 3.38, 0], 0.025, 0.025, ivory, B, 4);
}
function mobilewheel(g) {
  // Cross arms and central wooden finial.
  sphere(g, 0, 0, 0, 0.19, 0.15, 0.19, honey, W, 3, 8);
  g.box(0, 0, 0, 2.24, 0.085, 0.085, cream, W);
  g.box(0, 0, 0, 0.085, 0.085, 2.24, cream, W);
  // Circular brass hoop.
  for (let i = 0; i < 18; i++) {
    const a0 = i * T / 18, a1 = (i + 1) * T / 18;
    g.limb([cos(a0) * 1.08, 0, sin(a0) * 1.08], [cos(a1) * 1.08, 0, sin(a1) * 1.08],
      0.044, 0.044, gold, M, 5);
  }
  const hang = (x, z, drop, draw) => {
    g.limb([x, 0, z], [x, -drop, z], 0.024, 0.024, ivory, B, 4);
    draw(x, -drop, z);
  };
  // Golden glowing star.
  hang(1.06, 0, 0.56, (x, y, z) => {
    const p = i => {
      const a = i * PI / 5, r = i % 2 ? 0.16 : 0.36;
      return [x + r * sin(a), y + r * cos(a), z];
    };
    for (let i = 0; i < 10; i++) g.tri(p(i), p(i + 1), [x, y, z + 0.1], i % 2 ? gold : glow, E);
    for (let i = 0; i < 10; i++) g.tri(p(i + 1), p(i), [x, y, z - 0.1], i % 2 ? gold : glow, E);
  });
  // Crescent moon.
  hang(-1.06, 0, 0.78, (x, y, z) => {
    for (let i = 0; i < 8; i++) {
      const a0 = -1.25 + i * 0.36, a1 = a0 + 0.36;
      const r0 = 0.28 - Math.abs(a0) * 0.06;
      g.limb([x + cos(a0) * 0.24, y + sin(a0) * 0.28, z],
        [x + cos(a1) * 0.24, y + sin(a1) * 0.28, z], r0 * 0.38, r0 * 0.38, glow, E, 5);
    }
  });
  // Woolly sheep.
  hang(0, 1.06, 0.66, (x, y, z) => {
    sphere(g, x, y, z, 0.29, 0.2, 0.22, cream, N, 3, 7);
    sphere(g, x + 0.25, y + 0.06, z, 0.11, 0.095, 0.09, ink, B, 2, 5);
    for (const s of [-0.11, 0.11]) g.box(x + s, y - 0.19, z, 0.05, 0.14, 0.05, ink, B);
  });
  // Paper rose boat.
  hang(0, -1.06, 0.52, (x, y, z) => {
    g.box(x, y, z, 0.54, 0.13, 0.22, rose, B);
    g.limb([x, y + 0.05, z], [x, y + 0.44, z], 0.028, 0.028, oak, W, 4);
    g.tri([x, y + 0.11, z + 0.03], [x, y + 0.44, z + 0.03], [x + 0.26, y + 0.12, z + 0.03], cream, B);
  });
}

// 4. Madeleine's wooden rocking cradle in La Chambre.
function cradle(g) {
  const w = 2.9, d = 1.65, y0 = 0.48;
  // Curved wooden rockers.
  for (const sx of [-1, 1]) {
    const rx = sx * w * 0.42;
    for (let i = 0; i < 8; i++) {
      const u0 = -1 + 2 * i / 8, u1 = -1 + 2 * (i + 1) / 8;
      g.limb([rx, 0.08 + u0 * u0 * 0.24, u0 * d * 0.62],
        [rx, 0.08 + u1 * u1 * 0.24, u1 * d * 0.62], 0.09, 0.09, oak, W, 6);
    }
    post(g, rx, 0, 0.08, y0 + 0.1, 0.1, 0.1, walnut, W, 6);
  }
  // Base deck and slatted cream rails.
  g.box(0, y0, 0, w, 0.14, d * 0.88, ivory, W);
  for (const sz of [-1, 1]) {
    const z = sz * d * 0.42;
    g.box(0, y0 + 0.68, z, w, 0.09, 0.09, cream, W);
    for (let i = -4; i <= 4; i++)
      post(g, i * 0.3, z, y0 + 0.06, 0.62, 0.036, 0.036, cream, W, 6);
  }
  // Solid headboard & footboard.
  g.box(-w * 0.48, y0 + 0.56, 0, 0.12, 1.02, d * 0.9, ivory, W);
  g.box(w * 0.48, y0 + 0.42, 0, 0.12, 0.72, d * 0.9, ivory, W);
  // Dusty-rose pleated canopy hood arching over the head of the cradle.
  for (let i = 0; i < 7; i++) {
    const a0 = i / 7 * PI * 0.54, a1 = (i + 1) / 7 * PI * 0.54;
    const p = (a, z) => [-w * 0.48 + sin(a) * 1.18, y0 + 1.02 + cos(a) * 0.86, z];
    const col = i % 2 ? rose : blush;
    g.quad(p(a0, -d * 0.44), p(a0, d * 0.44), p(a1, d * 0.44), p(a1, -d * 0.44), col, B);
  }
  // Back canopy arch & tiny brass finial.
  g.quad([-w * 0.48, y0 + 1.02, -d * 0.44], [-w * 0.48, y0 + 1.02, d * 0.44],
    [-w * 0.48, y0 + 1.88, 0], [-w * 0.48, y0 + 1.88, 0], wine, B);
  // Bedding: pillow, pastel blue quilt with turned-down cuff, and a plush bear.
  pillow(g, -w * 0.25, y0 + 0.08, 0, 0.84, 0.26, 1.08, cream, rose);
  g.box(w * 0.14, y0 + 0.26, 0, w * 0.62, 0.3, d * 0.78, blue, B);
  g.box(-w * 0.14, y0 + 0.32, 0, 0.28, 0.28, d * 0.82, cream, B);
  teddy(g, w * 0.16, y0 + 0.4, 0.08, 0.68);
  // Tiny glowing star perched on the hood rim.
  sphere(g, -w * 0.48 + 0.94, y0 + 1.62, 0, 0.1, 0.1, 0.1, glow, E, 3, 6);
}

// 5. Three-panel quilted folding screen.
function softscreen(g) {
  const pw = 1.18, ph = 2.52;
  const cols = [rose, blue, lilac];
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * pw, z = i === 1 ? -0.14 : 0.12;
    const h = i === 1 ? ph : ph * 0.89;
    const c = cols[i];
    g.box(x, h * 0.5 + 0.14, z, pw * 0.96, h, 0.12, shade(c, 0.86), B);
    // Puffy quilted squares & brass tufting buttons.
    for (let r = 0; r < 4; r++) for (let q = 0; q < 2; q++) {
      const qx = x + (q - 0.5) * pw * 0.44;
      const qy = 0.42 + r * (h - 0.2) / 4;
      sphere(g, qx, qy, z + 0.06, pw * 0.22, h * 0.11, 0.09, (r + q) % 2 ? c : shade(c, 1.16), B, 3, 6);
    }
    for (let r = 1; r < 4; r++)
      disc(g, x, 0.2 + r * h / 4, z + 0.12, 0.06, 0.04, brass, M, 8);
    g.box(x, h + 0.16, z, pw, 0.1, 0.18, oak, W);
  }
  for (const sx of [-1.5, -0.5, 0.5, 1.5]) {
    const px = sx * pw;
    post(g, px, 0, -0.02, ph * 0.98, 0.075, 0.075, walnut, W, 8);
    sphere(g, px, ph * 0.98 + 0.09, 0, 0.11, 0.12, 0.11, cream, W, 3, 7);
  }
}

// 6. Glowing mushroom nightlamp with a tiny door for moths.
function nightlamp(g) {
  post(g, 0, 0, -0.03, 0.16, 0.52, 0.46, oak, W, 12);
  post(g, 0, 0, 0.12, 1.38, 0.3, 0.25, cream, B, 12);
  // Tiny arched moth door & brass knob.
  g.box(0, 0.42, 0.27, 0.28, 0.44, 0.06, walnut, W);
  disc(g, 0, 0.62, 0.24, 0.14, 0.06, walnut, W, 10);
  disc(g, 0.08, 0.42, 0.31, 0.04, 0.04, gold, M, 6);
  // Glowing golden gill collar underneath the cap.
  post(g, 0, 0, 1.44, 0.22, 0.5, 0.66, lamp, E, 14);
  // Scalloped dusty-rose cap with richer contrast so glowing spots read cleanly from above.
  const tiers = [[0.84, 0.24, 0.78], [0.76, 0.22, 0.88], [0.58, 0.2, 0.96], [0.34, 0.16, 1.05]];
  let y = 1.62;
  for (let i = 0; i < tiers.length; i++) {
    const [r, h, f] = tiers[i];
    const nextR = i + 1 < tiers.length ? tiers[i + 1][0] : 0.1;
    post(g, 0, 0, y, h, r, nextR, shade(rose, f), B, 14);
    y += h * 0.94;
  }
  sphere(g, 0, y, 0, 0.18, 0.09, 0.18, rose, B, 3, 8);
  // Proudly raised glowing ivory spots scattered over the cap so they sparkle at high pitch.
  for (const [a, ry, r] of [[0.4, 1.88, 0.69], [1.65, 1.97, 0.62], [2.9, 1.86, 0.7],
    [4.1, 1.94, 0.64], [5.3, 1.88, 0.69], [1.0, 2.2, 0.4], [3.5, 2.22, 0.39], [2.2, 2.38, 0.18]]) {
    sphere(g, cos(a) * r, ry, sin(a) * r, 0.13, 0.11, 0.13, glow, E, 3, 7);
  }
}

// 7. Muffled bell on its timber post, wearing a striped knitted wool sock.
function sockbell(g) {
  sphere(g, 0, 0.16, 0, 0.48, 0.2, 0.4, stone, S, 3, 8);
  post(g, -0.34, 0, 0.04, 3.24, 0.13, 0.11, oak, W, 8);
  // Knit cap sitting on the post.
  post(g, -0.34, 0, 3.24, 0.26, 0.15, 0.06, blue, B, 8);
  sphere(g, -0.34, 3.52, 0, 0.09, 0.09, 0.09, cream, N, 2, 6);
  // Horizontal crossbar and angled brace.
  g.box(0.18, 3.04, 0, 1.24, 0.16, 0.16, oak, W);
  g.limb([-0.34, 2.38, 0], [0.22, 3.04, 0], 0.065, 0.065, walnut, W, 6);
  // Cord & brass bell crown.
  const bx = 0.44;
  post(g, bx, 0, 2.48, 0.52, 0.036, 0.036, ivory, B, 6);
  post(g, bx, 0, 2.38, 0.16, 0.16, 0.11, brass, M, 10);
  // Bell body dressed in a striped woollen sock.
  for (let i = 0; i < 6; i++) {
    const yy = 1.62 + i * 0.13;
    const r0 = 0.44 - i * 0.036, r1 = Math.max(0.18, r0 - 0.036);
    post(g, bx, 0, yy, 0.145, r0, r1, i % 2 ? cream : rose, B, 12);
  }
  // Sock cuff, heel, and protruding toe tucked underneath the bell.
  post(g, bx, 0, 1.54, 0.12, 0.47, 0.46, blue, B, 12);
  sphere(g, bx + 0.1, 1.4, 0.02, 0.36, 0.22, 0.32, cream, B, 3, 8);
  sphere(g, bx + 0.38, 1.38, 0.04, 0.22, 0.16, 0.22, rose, B, 3, 7);
}

// 8. A plump pyramid of pastel cushions with scattered soft feathers.
function pillowpile(g) {
  const layout = [
    [-0.78, 0.0, 0.1, 1.18, 0.62, 0.96, rose, cream, -0.14],
    [0.12, 0.0, -0.14, 1.24, 0.64, 0.98, blue, honey, 0.04],
    [0.9, 0.0, 0.12, 1.06, 0.56, 0.92, sage, cream, 0.16],
    [-0.42, 0.52, -0.06, 1.12, 0.58, 0.9, lilac, blush, -0.08],
    [0.46, 0.54, 0.08, 1.08, 0.56, 0.88, cream, rose, 0.12],
    [0.02, 1.02, -0.02, 1.04, 0.54, 0.84, honey, wine, -0.04],
  ];
  for (const [x, y, z, w, h, d, c, t, r] of layout) pillow(g, x, y, z, w, h, d, c, t, r);
  // A few fallen white feathers at the base.
  for (const [x, z, a] of [[-1.12, 0.72, 0.4], [0.28, 0.84, -0.5], [1.14, 0.66, 0.25]]) {
    g.limb([x, 0.05, z], [x + cos(a) * 0.28, 0.08, z + sin(a) * 0.28], 0.045, 0.015, cream, N, 5);
  }
}

// 9. Three giant balls of wound yarn with wooden knitting needles & a small swatch.
function yarnballs(g) {
  yarnBall(g, -0.68, -0.02, 0.12, 0.66, rose);
  yarnBall(g, 0.62, -0.02, 0.2, 0.58, blue);
  yarnBall(g, 0.02, 0.72, -0.1, 0.5, honey);
  // Pair of wooden knitting needles stuck diagonally into the top ball.
  for (const s of [-1, 1]) {
    const a = [0.02 + s * 0.1, 1.1, -0.1], b = [0.02 + s * 0.68, 2.22, -0.12];
    g.limb(a, b, 0.042, 0.036, oak, W, 6);
    sphere(g, b[0], b[1], b[2], 0.1, 0.1, 0.1, s > 0 ? rose : lilac, W, 3, 6);
  }
  // Trailing loose wool thread & small finished swatch lying on the grass.
  for (let i = 0; i < 6; i++) {
    const p = k => [-0.2 + k * 0.22, 0.04 + 0.025 * sin(k * 2.1), 0.74 + sin(k * 1.4) * 0.18];
    g.limb(p(i), p(i + 1), 0.036, 0.036, rose, B, 4);
  }
  g.box(-0.78, 0.04, 0.84, 0.68, 0.06, 0.44, sage, B);
  g.box(-0.78, 0.075, 0.84, 0.56, 0.03, 0.06, cream, B);
  g.box(-0.78, 0.075, 0.96, 0.56, 0.03, 0.06, cream, B);
}

const meshes = {
  wrappedmill, millarms, giantbed, cribmobile, mobilewheel,
  cradle, softscreen, nightlamp, sockbell, pillowpile, yarnballs,
};
const bank = [0.77, 0.74, 0.89, 0.19];
const townBank = [0.77, 0.74, 0.89, 0.1];
const warm = [1.0, 0.74, 0.36], softMoon = [0.72, 0.82, 1.0];

function buildWhisper(base, area, ground, lib, entities, town = false) {
  if (!base || base.horizon || !lib?.models || !area.blocked) return base;
  const removed = new Set(), statics = [], lights = [];
  const occupied = new Set([...area.entities, ...entities, ...(area.doors || [])].map(e => e.y * area.width + e.x));
  for (const f of area.flora || []) {
    if (!Object.hasOwn(meshes, f.model) || f.model === 'millarms' || f.model === 'mobilewheel') continue;
    if (!f.cells?.length || f.cells.some(([i, j]) => !area.blocked[j]?.[i] || occupied.has(j * area.width + i))) continue;
    const { x, z, tall, wide } = f, y = ground.heightAt(x, z);
    removed.add(f);
    const scale = ({
      wrappedmill: Math.min(1.68, tall / 4.76),
      giantbed: wide / 4.75,
      cribmobile: tall / 4.45,
      cradle: tall / 2.25,
      softscreen: tall / 2.68,
      nightlamp: tall / 2.22,
      sockbell: tall / 3.55,
      pillowpile: wide / 2.9,
      yarnballs: wide / 2.75,
    })[f.model] ?? 1;
    const put = (name, h = 0, d = 0, opts = {}, dx = 0) => {
      const model = 'whisper:' + name;
      if (!lib.models.has(model)) lib.models.set(model, sculpture(meshes[name]));
      const part = { model, x: x + dx * scale, y: y + h * scale, z: z + d * scale, scale, yaw: 0, radius: 6, ...opts };
      statics.push(part);
      return part;
    };
    const body = put(f.model);
    function glow(dx, h, d, r, color = warm, power = 1.65) {
      const site = { x: x + dx * scale, y: y + h * scale, z: z + d * scale, r, color };
      (body.halos ??= []).push(site);
      if (power) lights.push({ x: site.x, y: site.y, z: site.z, radius: r, color: color.map(v => v * power) });
    }
    switch (f.model) {
      case 'wrappedmill':
        put('millarms', 2.52, 1.06, { turning: true });
        glow(0, 1.88, 1.12, 4.4, warm, 1.72);
        break;
      case 'giantbed':
        glow(-1.93, 0.72, 1.4, 3.6, warm, 1.38);
        break;
      case 'cribmobile':
        put('mobilewheel', 3.38, 0, { orbit: true, yaw: x * 0.7 + z * 0.3 }, 0.1);
        glow(0.1, 2.72, 0.35, 4.45, softMoon, 1.45);
        break;
      case 'cradle':
        glow(-0.4, 1.82, 0.15, 5.15, warm, 1.88);
        break;
      case 'nightlamp':
        glow(0, 1.56, 0.2, 3.85, warm, 1.92);
        break;
      case 'sockbell':
        if (town) glow(0, 1.65, 0.35, 3.8, warm, 0.62);
        break;
      case 'softscreen':
        if (town) glow(0, 1.35, 0.35, 3.4, warm, 0.48);
        break;
    }
  }
  const retain = o => !removed.has(o.propOrigin);
  return {
    ...base,
    statics: base.statics.filter(retain).concat(statics),
    lights: (base.lights || []).filter(retain).concat(lights),
    horizon: { zone: 23, bank: town ? townBank : bank },
  };
}
export function whisperScene(base, area, ground, lib, entities = []) {
  return area?.id === 'murmure.wild' ? buildWhisper(base, area, ground, lib, entities, false) : base;
}
export function whisperTownScene(base, area, ground, lib, entities = []) {
  return area?.id === 'murmure.town' ? buildWhisper(base, area, ground, lib, entities, true) : base;
}
