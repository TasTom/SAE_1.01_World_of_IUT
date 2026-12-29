// Kavok World title backdrop: a painted dawn valley converted to colored ASCII.
//
// Each depth layer is first painted as a small colour image (per-pixel shading for the
// sky and the mountains, canvas paths for the citadel, the forest and the meadow), then
// converted cell by cell into printable ASCII: average colour, coverage, a luminance ramp
// and directional glyphs (/ \ | - _) where the cell holds an edge. Every layer uses its
// own font size, from 6px for the distant sky to 16px for the foreground framing, which
// gives aerial perspective. Converted layers are cached as glyph canvases and slid at
// different speeds for parallax; water, stars, clouds, mist, fire, birds and animals are
// drawn live. Only printable ASCII (0x20..0x7E) reaches the screen.

const { sin, cos, floor, ceil, max, min, abs, round, hypot, exp, PI } = Math;
const FONT = '"Cascadia Mono", "Cascadia Code", Consolas, "DejaVu Sans Mono", Menlo, monospace';
const CHAR_W = 0.6;
export const RAMP = " .'`,:;-~^\"!+=?icvxznuoaeYXZ*#%&8@";
const SYMBOL_RAMP = " .'`,-:~;^\"!+=?*#%&$@";
const WATER_RAMP = ' .,-~=+:*#%';
const HORIZON = 0.645;
const SUN = { u: 0.79, v: 0.415 };
const MOON = { u: 0.505, v: 0.11 };
const CASTLE_U = 0.68;
const PEAK_BASE = 0.6;

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0 || 1e-6), 0, 1);
  return t * t * (3 - 2 * t);
};
const mixArr = (a, b, t) => {
  const k = clamp(t, 0, 1);
  return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
};
const hash = n => {
  const x = sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - floor(x);
};
const hash2 = (x, y) => hash(x * 1.37 + y * 13.73);
function vnoise(x, y) {
  const ix = floor(x), iy = floor(y);
  const fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy), b = hash2(ix + 1, iy), c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1);
  return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
}
const fbm = (x, y) => vnoise(x, y) * 0.55 + vnoise(x * 2.03 + 11.4, y * 2.01 + 7.2) * 0.3 + vnoise(x * 4.1 + 23.1, y * 3.9 + 19.7) * 0.15;
function ridged1(u, seed = 7.7) {
  let s = 0, a = 0.5, f = 1;
  for (let o = 0; o < 4; o++) {
    const n = 1 - abs(2 * vnoise(u * f, seed + o * 3.1) - 1);
    s += a * n * n;
    f *= 2.03;
    a *= 0.5;
  }
  return s / 0.9375;
}
function ridged2(x, y) {
  let s = 0, a = 0.5, f = 1;
  for (let o = 0; o < 3; o++) {
    const n = 1 - abs(2 * vnoise(x * f + o * 17.3, y * f + o * 5.9) - 1);
    s += a * n * n;
    f *= 2.07;
    a *= 0.5;
  }
  return s / 0.875;
}
function rng32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const q8 = v => clamp(round(v), 0, 255) & 248;
function colorStr(r, g, b, a = 1) {
  return a >= 0.97 ? `rgb(${q8(r)},${q8(g)},${q8(b)})` : `rgba(${q8(r)},${q8(g)},${q8(b)},${(round(a * 16) / 16).toFixed(3)})`;
}

const SKY_STOPS = [
  [0.0, [4, 7, 20]],
  [0.2, [9, 15, 38]],
  [0.4, [22, 24, 58]],
  [0.58, [52, 36, 70]],
  [0.74, [108, 54, 78]],
  [0.86, [178, 92, 78]],
  [0.95, [230, 142, 92]],
  [1.0, [252, 190, 122]],
];
function skyArr(v) {
  const t = clamp(v, 0, 1);
  for (let i = 1; i < SKY_STOPS.length; i++) {
    const [v1, c1] = SKY_STOPS[i];
    if (t <= v1) {
      const [v0, c0] = SKY_STOPS[i - 1];
      return mixArr(c0, c1, (t - v0) / (v1 - v0));
    }
  }
  return SKY_STOPS.at(-1)[1].slice();
}
export function skyColor(v) {
  const c = skyArr(v);
  return colorStr(c[0], c[1], c[2]);
}

// ---------------------------------------------------------------------------
// Pure per-pixel scene functions (shared by the browser renderer and Node tests)
// ---------------------------------------------------------------------------

export function skyPixel(x, y, W, H) {
  const hy = H * HORIZON;
  const v = y / hy;
  let c = skyArr(v);
  const sx = W * SUN.u, sy = H * SUN.v;
  const dx = (x - sx) / H, dy = (y - sy) / H;
  const d = hypot(dx, dy * 1.25);
  c = mixArr(c, [255, 186, 118], min(0.93, exp(-d * 5.2) * 0.82 + exp(-d * 15) * 0.6));
  if (d > 0.025) {
    const ang = Math.atan2(dy, dx);
    const ray = Math.pow(0.5 + 0.5 * sin(ang * 13 + sin(ang * 4.3) * 2.1), 5) * exp(-d * 2.5) * smoothstep(0.03, 0.1, d);
    c = mixArr(c, [255, 214, 152], ray * 0.3);
  }
  if (d < 0.06) c = mixArr(c, [255, 249, 226], smoothstep(0.056, 0.03, d));
  // Milky Way: a soft diagonal band with dark dust lanes.
  const nu = x / W, nv = y / H;
  const lx = 0.54, ly = 0.44, len = hypot(lx, ly);
  const bd = abs((nu - 0.1) * ly - (nv + 0.02) * lx) / len;
  if (bd < 0.18 && v < 0.88) {
    const neb = exp(-((bd / 0.07) ** 2)) * (0.3 + 0.7 * fbm(x * 0.011, y * 0.019)) * (1 - v * 0.9);
    const dust = smoothstep(0.52, 0.74, fbm(x * 0.024 + 9, y * 0.04 + 3)) * exp(-((bd / 0.032) ** 2));
    c = mixArr(c, [150, 162, 226], neb * 0.34);
    c = mixArr(c, [6, 8, 20], dust * 0.55);
  }
  // Waning crescent moon with craters and a cold halo.
  const mx = W * MOON.u, my = H * MOON.v, mr = max(13, H * 0.034);
  const md = hypot(x - mx, y - my) / mr;
  if (md < 3.4) {
    const inner = hypot(x - (mx + mr * 0.46), y - (my - mr * 0.2)) / (mr * 0.9);
    const lit = smoothstep(1.02, 0.9, md) * smoothstep(0.94, 1.08, inner);
    if (lit > 0) c = mixArr(c, mixArr([186, 172, 148], [255, 247, 226], 0.4 + fbm(x * 0.13, y * 0.13) * 0.65), lit);
    else if (md < 1) c = mixArr(c, [30, 34, 62], 0.5);
    c = mixArr(c, [188, 200, 246], exp(-max(0, md - 1) * 1.5) * 0.2 * (1 - lit));
  }
  return mixArr(c, [238, 150, 110], smoothstep(0.8, 1.0, v) * 0.3 * exp(-abs(x - sx) / (W * 0.5)));
}

function farTop(x, W, H) {
  const u = x / W;
  return H * (0.505 - 0.085 * ridged1(u * 4.6 + 1.3) - 0.03 * fbm(u * 12, 3.3) + 0.025 * exp(-(((u - SUN.u) / 0.05) ** 2)));
}
export function farPixel(x, y, W, H) {
  const top = farTop(x, W, H);
  if (y < top - 1) return null;
  const hy = H * HORIZON;
  const depth = clamp((y - top) / max(1, hy - top), 0, 1);
  const r = ridged2(x * 0.016, y * 0.03);
  const nearSun = exp(-(((x / W - SUN.u) / 0.17) ** 2));
  let c = mixArr([64, 66, 112], [124, 108, 150], r * 0.75);
  c = mixArr(c, [222, 152, 140], nearSun * 0.4 * (1 - depth * 0.3));
  if (y - top < H * 0.022 * (0.35 + r)) c = mixArr(c, [206, 200, 230], 0.45 + nearSun * 0.35);
  c = mixArr(c, [150, 112, 138], depth * 0.58);
  return [c[0], c[1], c[2], clamp(y - top + 1, 0, 1)];
}

const PEAKS = [
  { u: 0.04, v: 0.31, hw: 0.14, sk: -0.03, s: 1.1 },
  { u: 0.21, v: 0.25, hw: 0.13, sk: 0.04, s: 2.3 },
  { u: 0.37, v: 0.31, hw: 0.11, sk: 0.03, s: 3.7 },
  { u: 0.555, v: 0.15, hw: 0.15, sk: 0.05, s: 5.2 },
  { u: 0.655, v: 0.37, hw: 0.075, sk: 0.02, s: 6.9 },
  { u: 0.925, v: 0.17, hw: 0.15, sk: -0.05, s: 8.4 },
  { u: 1.07, v: 0.27, hw: 0.12, sk: -0.03, s: 9.8 },
];
function peakOwner(x, W, H) {
  const u = x / W;
  let best = 2, owner = null;
  for (const p of PEAKS) {
    const t = abs(u - p.u) / p.hw;
    if (t > 1.25) continue;
    const jag = (vnoise(u * 38 + p.s * 7, p.s) - 0.5) * 0.045 + (vnoise(u * 110 + p.s, p.s * 2) - 0.5) * 0.016;
    const v = p.v + (PEAK_BASE - p.v) * Math.pow(t, 0.95) + jag * min(1, t * 4);
    if (v < best) { best = v; owner = p; }
  }
  return { top: best * H, p: owner };
}
export function peakPixel(x, y, W, H) {
  const { top, p } = peakOwner(x, W, H);
  if (!p || y < top - 1) return null;
  const u = x / W;
  const dv = max(0.002, y / H - p.v);
  const w = p.hw * min(1.3, dv / (PEAK_BASE - p.v));
  const across = clamp((u - (p.u + p.sk * dv)) / max(0.004, w), -1.4, 1.4);
  const sgn = across < 0 ? -1 : 1;
  const R = (xx, yy) => ridged2(xx * 0.028 + yy * 0.011 * sgn, yy * 0.05);
  const r0 = R(x, y), gx = (R(x + 2, y) - r0) / 2, gy = (R(x, y + 2) - r0) / 2;
  let nx = sgn * 0.85 * (0.35 + 0.65 * min(1, abs(across) * 2.5)) - gx * 9;
  let ny = -0.38 - gy * 9;
  let nz = 1;
  const nl = hypot(nx, ny, nz);
  nx /= nl; ny /= nl; nz /= nl;
  const sx = W * SUN.u, sy = H * SUN.v;
  let lx = (sx - x) / H, ly = (sy - y) / H, lz = 0.22;
  const ll = hypot(lx, ly, lz);
  lx /= ll; ly /= ll; lz /= ll;
  const dSun = max(0, nx * lx + ny * ly + nz * lz);
  const sunProx = exp(-hypot((x - sx) / H, (y - sy) / H) * 2.2);
  const sunLit = Math.pow(dSun, 1.4) * (0.42 + 0.95 * sunProx);
  const dMoon = max(0, nx * -0.45 + ny * -0.62 + nz * 0.64);
  const below = (y - top) / H;
  const snowLine = 0.05 + 0.1 * fbm(x * 0.012, 5.1) + max(0, -ny) * 0.05;
  const snow = clamp(smoothstep(snowLine + 0.03, snowLine - 0.01, below) + smoothstep(0.6, 0.8, r0) * smoothstep(0.34, 0.12, below) * 0.85, 0, 1);
  const rockBase = mixArr([18, 22, 42], [70, 82, 128], dMoon * 0.9);
  const rock = [rockBase[0] + 224 * sunLit, rockBase[1] + 128 * sunLit, rockBase[2] + 90 * sunLit];
  const snowBase = mixArr([58, 74, 126], [178, 194, 240], dMoon);
  const snowC = [snowBase[0] + 240 * sunLit, snowBase[1] + 176 * sunLit, snowBase[2] + 130 * sunLit];
  let c = mixArr(rock, snowC, snow);
  const grain = 0.84 + 0.3 * fbm(x * 0.09, y * 0.09);
  c = [c[0] * grain, c[1] * grain, c[2] * grain];
  c = mixArr(c, [255, 228, 184], smoothstep(3, 0, y - top) * (0.3 + 0.7 * sunProx) * (dSun > 0.05 ? 0.8 : 0.3));
  c = mixArr(c, mixArr([94, 82, 124], [228, 152, 118], sunProx * 1.4), smoothstep(H * 0.42, H * 0.62, y) * 0.62);
  return [c[0], c[1], c[2], clamp(y - top + 1, 0, 1)];
}

// ---------------------------------------------------------------------------
// Image -> ASCII conversion
// ---------------------------------------------------------------------------

/**
 * Converts an RGBA sample buffer (cols*SX by rows*SY) into ASCII cells.
 * Returns parallel arrays: chars (one printable character each), fg and bg colour strings.
 */
export function asciiFromSamples(data, cols, rows, SX, SY, opt = {}) {
  const ramp = opt.ramp || RAMP;
  const last = ramp.length - 1;
  const minA = opt.minAlpha ?? 0.08;
  const edgeK = opt.edges === false ? Infinity : (opt.edge ?? 0.14);
  const gamma = opt.gamma ?? 0.9, gain = opt.gain ?? 1.08;
  const fgK = opt.fg ?? 1.3, lift = opt.lift ?? 14;
  const bgK = opt.bg ?? 0.5, bgA = opt.bgAlpha ?? 1;
  const out = opt.out || { chars: new Array(cols * rows), fg: new Array(cols * rows), bg: new Array(cols * rows) };
  const { chars, fg, bg } = out;
  const sw = cols * SX;
  const hl = SX >> 1, ht = SY >> 1;
  const nSide = hl * SY, nTop = ht * SX;
  for (let cy = 0; cy < rows; cy++) {
    for (let cx = 0; cx < cols; cx++) {
      let sr = 0, sg = 0, sb = 0, sa = 0, lL = 0, lR = 0, lT = 0, lB = 0;
      for (let j = 0; j < SY; j++) {
        let k = ((cy * SY + j) * sw + cx * SX) * 4;
        for (let i = 0; i < SX; i++, k += 4) {
          const a = data[k + 3] / 255;
          if (!a) continue;
          const r = data[k] * a, g = data[k + 1] * a, b = data[k + 2] * a;
          sr += r; sg += g; sb += b; sa += a;
          const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
          if (i < hl) lL += lum; else if (i >= SX - hl) lR += lum;
          if (j < ht) lT += lum; else if (j >= SY - ht) lB += lum;
        }
      }
      const idx = cy * cols + cx;
      const cov = sa / (SX * SY);
      if (cov < minA) { chars[idx] = ' '; fg[idx] = ''; bg[idx] = ''; continue; }
      const r = sr / sa, g = sg / sa, b = sb / sa;
      const L = clamp(Math.pow((0.2126 * r + 0.7152 * g + 0.0722 * b) / 255, gamma) * gain, 0, 1);
      const gx = (lR - lL) / nSide, gy = (lB - lT) / nTop;
      let ch;
      if (hypot(gx, gy) > edgeK) {
        const ax = abs(gx), ay = abs(gy);
        ch = ay > ax * 2.4 ? (gy > 0 ? '-' : '_') : ax > ay * 2.4 ? '|' : gx * gy > 0 ? '/' : '\\';
      } else ch = ramp[min(last, round(L * last))];
      chars[idx] = ch;
      fg[idx] = ch === ' ' ? '' : colorStr(r * fgK + lift, g * fgK + lift, b * fgK + lift, cov);
      bg[idx] = bgK > 0 ? colorStr(r * bgK, g * bgK, b * bgK, cov * bgA) : '';
    }
  }
  return out;
}

function drawAscii(ctx, asc, cols, rows, cw, ch, fs, weight, ox, oy) {
  for (let r = 0; r < rows; r++) {
    const y = oy + r * ch;
    let start = 0, cur = asc.bg[r * cols];
    for (let c = 1; c <= cols; c++) {
      const nb = c < cols ? asc.bg[r * cols + c] : null;
      if (nb !== cur) {
        if (cur) {
          ctx.fillStyle = cur;
          const pad = cur.charCodeAt(3) === 97 ? 0 : 0.5; // no overlap for translucent runs
          ctx.fillRect(ox + start * cw, y, (c - start) * cw + pad, ch + pad);
        }
        cur = nb;
        start = c;
      }
    }
  }
  ctx.font = `${weight} ${fs}px ${FONT}`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'center';
  const buckets = new Map();
  const n = cols * rows;
  for (let k = 0; k < n; k++) {
    const col = asc.fg[k];
    if (!col || asc.chars[k] === ' ') continue;
    let list = buckets.get(col);
    if (!list) { list = []; buckets.set(col, list); }
    list.push(k);
  }
  const dy = fs * 0.04;
  for (const [col, list] of buckets) {
    ctx.fillStyle = col;
    for (const k of list) {
      const r = (k / cols) | 0, c = k - r * cols;
      ctx.fillText(asc.chars[k], ox + (c + 0.5) * cw, oy + r * ch + dy);
    }
  }
}

// ---------------------------------------------------------------------------
// Pure grid composer used by tests and non-canvas callers
// ---------------------------------------------------------------------------

const STARS = Array.from({ length: 300 }, (_, i) => ({
  u: hash(i * 1.37 + 3.1),
  v: hash(i * 2.19 + 9.4) * 0.4,
  phase: hash(i * 3.71) * 6.28,
  speed: 0.7 + hash(i * 4.13) * 1.9,
  tier: i % 17 === 0 ? 3 : i % 5 === 0 ? 2 : 1,
  tint: i % 9 === 0 ? [184, 214, 255] : i % 7 === 0 ? [255, 226, 172] : [244, 246, 255],
}));

function sceneAbove(x, y, W, H, px, py) {
  let c = skyPixel(x + px * 4, y + py * 2, W, H);
  const f = farPixel(x + px * 10, y + py * 4, W, H);
  if (f) c = mixArr(c, f, f[3]);
  const p = peakPixel(x + px * 16, y + py * 6, W, H);
  if (p) c = mixArr(c, p, p[3]);
  return c;
}

export function composeBackdrop(cols, rows, t = 0, pointerX = 0, pointerY = 0) {
  const SX = 2, SY = 2, W = cols * 6, H = rows * 10;
  const px = clamp(pointerX, -1, 1), py = clamp(pointerY, -1, 1);
  const sw = cols * SX, sh = rows * SY;
  const data = new Uint8ClampedArray(sw * sh * 4);
  const hy = H * HORIZON;
  for (let j = 0; j < sh; j++) {
    const y = (j + 0.5) * H / sh;
    for (let i = 0; i < sw; i++) {
      const x = (i + 0.5) * W / sw;
      let c;
      if (y < hy) c = sceneAbove(x, y, W, H, px, py);
      else {
        const d = y - hy;
        const xs = x + sin(y * 0.35 + t * 2.2) * (2 + d * 0.08);
        const m = sceneAbove(xs, max(0, hy - 1 - d / 0.62), W, H, px, py);
        c = [m[0] * 0.58 + 4, m[1] * 0.58 + 12, m[2] * 0.58 + 26];
      }
      const k = (j * sw + i) * 4;
      data[k] = c[0]; data[k + 1] = c[1]; data[k + 2] = c[2]; data[k + 3] = 255;
    }
  }
  const asc = asciiFromSamples(data, cols, rows, SX, SY, { edge: 0.18 });
  for (const s of STARS) {
    const pulse = 0.5 + 0.5 * sin(t * s.speed + s.phase);
    const x = round(s.u * (cols - 1) - px * 0.6), y = round(s.v * rows * 0.9 + py * 0.3);
    if (x < 0 || x >= cols || y < 0 || y >= rows) continue;
    const k = y * cols + x;
    if (asc.chars[k] !== ' ' && asc.chars[k] !== '.' && asc.chars[k] !== "'") continue;
    if (pulse > 0.55) { asc.chars[k] = s.tier === 3 ? '*' : s.tier === 2 ? '+' : '.'; asc.fg[k] = colorStr(s.tint[0], s.tint[1], s.tint[2]); }
  }
  return { cols, rows, chars: asc.chars, colors: asc.fg, bgs: asc.bg };
}

// ---------------------------------------------------------------------------
// Browser painters (canvas paths, world coordinates)
// ---------------------------------------------------------------------------

function midTop(x, W, H) {
  const u = x / W;
  const lift = Math.pow(max(0, 1 - abs(u - CASTLE_U) / 0.075), 1.5) * 0.072;
  return H * (0.6 - 0.02 * sin(u * 7.1 + 0.9) - 0.016 * abs(sin(u * 15.3)) - 0.022 * (fbm(u * 18, 4.1) - 0.5) - lift);
}
function foreTop(x, W, H) {
  const u = x / W;
  return H * (0.8 - 0.022 * sin(u * 6.2 + 0.5) - 0.011 * cos(u * 11.4 - 0.8) - 0.016 * (fbm(u * 15, 2.7) - 0.5));
}
const rgbS = c => `rgb(${round(c[0])},${round(c[1])},${round(c[2])})`;

function smallPine(ctx, x, y, h, litRight, haze) {
  const dark = mixArr([12, 32, 32], [70, 74, 104], haze);
  const lit = mixArr(litRight ? [64, 96, 76] : [52, 84, 78], [120, 104, 128], haze);
  ctx.fillStyle = rgbS(mixArr([40, 28, 22], [70, 70, 96], haze));
  ctx.fillRect(x - h * 0.03, y - h * 0.16, h * 0.06, h * 0.18);
  for (let k = 0; k < 3; k++) {
    const bot = y - h * (0.12 + k * 0.25), top = bot - h * (0.42 - k * 0.04), w = h * 0.3 * (1 - k * 0.24);
    ctx.fillStyle = rgbS(dark);
    ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x - w, bot); ctx.lineTo(x + w, bot); ctx.closePath(); ctx.fill();
    ctx.fillStyle = rgbS(lit);
    ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x + (litRight ? w : -w), bot); ctx.lineTo(x, bot); ctx.closePath(); ctx.fill();
  }
}

function paintMid(ctx, W, H, pad) {
  const rnd = rng32(7331);
  const s = H / 800 * 0.86;
  const cx = W * CASTLE_U, sunX = W * SUN.u, bottom = H * 0.7;
  let g = ctx.createLinearGradient(0, H * 0.5, 0, bottom);
  g.addColorStop(0, 'rgb(36,64,64)');
  g.addColorStop(1, 'rgb(10,22,26)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-pad, bottom);
  for (let x = -pad; x <= W + pad; x += 2) ctx.lineTo(x, midTop(x, W, H));
  ctx.lineTo(W + pad, bottom);
  ctx.closePath();
  ctx.fill();

  // Forest rows, far rows hazier.
  for (let row = 0; row < 5; row++) {
    for (let x = -pad + rnd() * 8; x < W + pad;) {
      x += (4 + rnd() * 6) * s * (1 + row * 0.18);
      if (abs(x - cx) < (110 - row * 6) * s) continue;
      const y = midTop(x, W, H) + row * H * 0.01 + rnd() * H * 0.005 + 2;
      smallPine(ctx, x, y, (10 + rnd() * 14) * s * (1 + row * 0.2), x < sunX, max(0, 0.38 - row * 0.09));
    }
  }

  const T = H * 0.535;
  // Viaduct across the gorge to the west (raised slightly above the valley mist so arches read clearly).
  const xa = cx - 252 * s, xb = cx - 92 * s, deckY = T - 4 * s;
  const stoneGrad = (x0, x1) => {
    const gr = ctx.createLinearGradient(x0, 0, x1, 0);
    gr.addColorStop(0, 'rgb(40,44,72)');
    gr.addColorStop(0.55, 'rgb(84,82,108)');
    gr.addColorStop(1, 'rgb(196,146,124)');
    return gr;
  };
  for (let pxp = xa; pxp <= xb; pxp += 32 * s) {
    const ground = midTop(pxp, W, H) + 10 * s;
    ctx.fillStyle = stoneGrad(pxp, pxp + 8 * s);
    ctx.fillRect(pxp, deckY + 6 * s, 8 * s, ground - deckY);
    if (pxp + 32 * s <= xb + 1) {
      const l = pxp + 8 * s, r = pxp + 32 * s;
      ctx.beginPath();
      ctx.moveTo(l, deckY + 6 * s); ctx.lineTo(r, deckY + 6 * s); ctx.lineTo(r, deckY + 22 * s);
      ctx.quadraticCurveTo((l + r) / 2, deckY + 5 * s, l, deckY + 22 * s);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.fillStyle = stoneGrad(xa, xb);
  ctx.fillRect(xa, deckY, xb - xa, 7 * s);
  ctx.fillStyle = 'rgba(255,222,170,0.9)';
  ctx.fillRect(xa, deckY - 1 * s, xb - xa, 1.2 * s);
  for (let xx = xa; xx < xb; xx += 6 * s) ctx.fillRect(xx, deckY - 3.5 * s, 3 * s, 2.5 * s);

  // Rock crag carrying the citadel.
  const crag = [
    [cx - 122 * s, midTop(cx - 122 * s, W, H) + 8], [cx - 98 * s, T + 18 * s], [cx - 82 * s, T + 5 * s], [cx - 62 * s, T],
    [cx + 66 * s, T], [cx + 86 * s, T + 7 * s], [cx + 106 * s, T + 22 * s], [cx + 132 * s, midTop(cx + 132 * s, W, H) + 8],
    [cx + 132 * s, bottom], [cx - 122 * s, bottom],
  ];
  g = ctx.createLinearGradient(cx - 122 * s, 0, cx + 132 * s, 0);
  g.addColorStop(0, 'rgb(28,32,52)');
  g.addColorStop(0.5, 'rgb(70,68,88)');
  g.addColorStop(1, 'rgb(176,124,108)');
  ctx.fillStyle = g;
  ctx.beginPath();
  crag.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 70; i++) {
    const x = cx + (rnd() - 0.45) * 230 * s, y = T + 6 * s + rnd() * (bottom - T);
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(12,14,26,0.55)' : 'rgba(230,180,150,0.35)';
    ctx.fillRect(x, y, (4 + rnd() * 10) * s, 1.1 * s);
  }

  const body = (x0, y0, w, h) => {
    const gr = ctx.createLinearGradient(x0, 0, x0 + w, 0);
    gr.addColorStop(0, 'rgb(34,40,70)');
    gr.addColorStop(0.5, 'rgb(70,72,102)');
    gr.addColorStop(0.82, 'rgb(152,114,110)');
    gr.addColorStop(1, 'rgb(232,166,124)');
    ctx.fillStyle = gr;
    ctx.fillRect(x0, y0, w, h);
    ctx.fillStyle = 'rgba(12,14,30,0.4)';
    for (let yy = y0 + 7 * s; yy < y0 + h; yy += 7 * s) ctx.fillRect(x0, yy, w, 0.9 * s);
    return gr;
  };
  const crenels = (x0, y, w) => {
    ctx.fillStyle = body(x0, y - 1, w, 1.2);
    for (let xx = x0; xx < x0 + w - 2 * s; xx += 6 * s) ctx.fillRect(xx, y - 5 * s, 3.4 * s, 5 * s);
  };
  const roof = (xc, yb, w, h) => {
    const gr = ctx.createLinearGradient(xc - w / 2, 0, xc + w / 2, 0);
    gr.addColorStop(0, 'rgb(28,34,64)');
    gr.addColorStop(0.55, 'rgb(60,60,98)');
    gr.addColorStop(1, 'rgb(190,110,98)');
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.moveTo(xc - w / 2, yb); ctx.lineTo(xc, yb - h); ctx.lineTo(xc + w / 2, yb); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,208,150,0.95)';
    ctx.lineWidth = 1.4 * s;
    ctx.beginPath(); ctx.moveTo(xc, yb - h); ctx.lineTo(xc + w / 2, yb); ctx.stroke();
    ctx.fillStyle = 'rgba(8,10,22,0.6)';
    ctx.fillRect(xc - w / 2 + 2 * s, yb, w - 4 * s, 2.4 * s);
    ctx.fillStyle = 'rgb(242,204,146)';
    ctx.fillRect(xc - 0.7 * s, yb - h - 6 * s, 1.4 * s, 6 * s);
  };
  const win = (x, y, w = 3, h = 6) => {
    const gl = ctx.createRadialGradient(x, y, 0, x, y, 10 * s);
    gl.addColorStop(0, 'rgba(255,186,90,0.55)');
    gl.addColorStop(1, 'rgba(255,150,60,0)');
    ctx.fillStyle = gl;
    ctx.fillRect(x - 10 * s, y - 10 * s, 20 * s, 20 * s);
    ctx.fillStyle = 'rgb(255,218,136)';
    ctx.fillRect(x - (w * s) / 2, y - (h * s) / 2, w * s, h * s);
  };

  body(cx - 96 * s, T - 86 * s, 26 * s, 86 * s); roof(cx - 83 * s, T - 86 * s, 36 * s, 48 * s);
  body(cx + 70 * s, T - 80 * s, 26 * s, 80 * s); roof(cx + 83 * s, T - 80 * s, 36 * s, 46 * s);
  body(cx - 72 * s, T - 46 * s, 144 * s, 46 * s); crenels(cx - 72 * s, T - 46 * s, 144 * s);
  body(cx - 54 * s, T - 118 * s, 20 * s, 118 * s); roof(cx - 44 * s, T - 118 * s, 28 * s, 42 * s);
  body(cx + 30 * s, T - 108 * s, 20 * s, 108 * s); roof(cx + 40 * s, T - 108 * s, 28 * s, 40 * s);
  body(cx - 22 * s, T - 156 * s, 44 * s, 156 * s);
  body(cx - 26 * s, T - 162 * s, 52 * s, 7 * s); crenels(cx - 26 * s, T - 162 * s, 52 * s);
  body(cx + 16 * s, T - 184 * s, 10 * s, 24 * s); roof(cx + 21 * s, T - 184 * s, 15 * s, 18 * s);
  body(cx - 62 * s, T - 26 * s, 124 * s, 26 * s); crenels(cx - 62 * s, T - 26 * s, 124 * s);
  // Gate with warm hearth light.
  ctx.fillStyle = 'rgb(16,12,14)';
  ctx.beginPath(); ctx.moveTo(cx - 9 * s, T); ctx.lineTo(cx - 9 * s, T - 13 * s); ctx.quadraticCurveTo(cx, T - 24 * s, cx + 9 * s, T - 13 * s); ctx.lineTo(cx + 9 * s, T); ctx.closePath(); ctx.fill();
  g = ctx.createLinearGradient(0, T - 18 * s, 0, T);
  g.addColorStop(0, 'rgba(255,170,80,0.15)');
  g.addColorStop(1, 'rgba(255,190,100,0.9)');
  ctx.fillStyle = g;
  ctx.fillRect(cx - 6 * s, T - 15 * s, 12 * s, 15 * s);
  [[cx - 9, T / s - 132], [cx + 9, T / s - 132], [cx, T / s - 104], [cx - 9, T / s - 74], [cx + 9, T / s - 74], [cx - 44, T / s - 96], [cx + 40, T / s - 88], [cx - 44, T / s - 62], [cx - 83, T / s - 60], [cx + 83, T / s - 56], [cx - 40, T / s - 34], [cx + 40, T / s - 34]]
    .forEach(([x, y], i) => win(i < 9 ? (x === cx ? cx : cx + (x - cx) * s) : cx + (x - cx) * s, y * s, i === 2 ? 4 : 3, i === 2 ? 8 : 6));

  // Valley haze pooling at the foot of the hills.
  ctx.globalCompositeOperation = 'source-atop';
  g = ctx.createLinearGradient(0, H * 0.56, 0, H * 0.648);
  g.addColorStop(0, 'rgba(170,122,132,0)');
  g.addColorStop(1, 'rgba(176,126,134,0.62)');
  ctx.fillStyle = g;
  ctx.fillRect(-pad, H * 0.56, W + 2 * pad, H * 0.1);
  ctx.globalCompositeOperation = 'source-over';
  return { beaconX: cx, beaconY: T - 164 * s, bannerL: [cx - 83 * s, T - 140 * s], bannerR: [cx + 83 * s, T - 132 * s], s };
}

function paintOak(ctx, x, yb, s, rnd) {
  const th = 150 * s, lean = -14 * s;
  const bark = ctx.createLinearGradient(x - 18 * s, 0, x + 18 * s, 0);
  bark.addColorStop(0, 'rgb(176,124,78)');
  bark.addColorStop(0.28, 'rgb(76,54,36)');
  bark.addColorStop(1, 'rgb(20,15,12)');
  ctx.fillStyle = bark;
  ctx.beginPath();
  ctx.moveTo(x - 22 * s, yb + 4 * s);
  ctx.quadraticCurveTo(x - 10 * s, yb - th * 0.5, x + lean - 7 * s, yb - th);
  ctx.lineTo(x + lean + 7 * s, yb - th);
  ctx.quadraticCurveTo(x + 12 * s, yb - th * 0.45, x + 24 * s, yb + 4 * s);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(12,8,6,0.55)';
  ctx.lineWidth = 1.2 * s;
  for (let i = 0; i < 6; i++) {
    const ox = (i - 2.5) * 5 * s;
    ctx.beginPath(); ctx.moveTo(x + ox, yb); ctx.quadraticCurveTo(x + ox * 0.6, yb - th * 0.5, x + lean + ox * 0.3, yb - th + 6 * s); ctx.stroke();
  }
  const tips = [];
  const branch = (bx, by, ang, len, w, depth) => {
    const ex = bx + cos(ang) * len, ey = by + sin(ang) * len;
    ctx.strokeStyle = bark;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo((bx + ex) / 2 + (rnd() - 0.5) * len * 0.3, (by + ey) / 2, ex, ey); ctx.stroke();
    if (depth === 0) { tips.push([ex, ey]); return; }
    branch(ex, ey, ang - 0.32 - rnd() * 0.32, len * 0.74, w * 0.66, depth - 1);
    branch(ex, ey, ang + 0.28 + rnd() * 0.3, len * 0.7, w * 0.64, depth - 1);
    if (rnd() < 0.45) branch(ex, ey, ang + (rnd() - 0.5) * 0.3, len * 0.6, w * 0.5, depth - 1);
  };
  const tx = x + lean, ty = yb - th;
  branch(tx, ty, -PI / 2 - 0.55, 58 * s, 11 * s, 4);
  branch(tx, ty, -PI / 2 + 0.5, 52 * s, 10 * s, 4);
  branch(tx - 2 * s, ty + 24 * s, -PI / 2 - 1.15, 72 * s, 9 * s, 3);
  branch(tx + 2 * s, ty + 30 * s, -PI / 2 + 1.05, 50 * s, 7 * s, 3);
  const blobs = [];
  for (const [bx, by] of tips) {
    const n = 3 + floor(rnd() * 3);
    for (let i = 0; i < n; i++) blobs.push([bx + (rnd() - 0.5) * 30 * s, by + (rnd() - 0.6) * 22 * s, (9 + rnd() * 12) * s]);
  }
  for (let i = 0; i < 26; i++) blobs.push([tx + (rnd() - 0.5) * 150 * s, ty - 40 * s + (rnd() - 0.5) * 70 * s, (14 + rnd() * 12) * s]);
  // Backlit rim: gold copies shifted toward the sun, then the dark masses on top.
  ctx.fillStyle = 'rgb(246,204,118)';
  for (const [bx, by, r] of blobs) { ctx.beginPath(); ctx.arc(bx - 3 * s, by - 1.5 * s, r, 0, PI * 2); ctx.fill(); }
  for (const [bx, by, r] of blobs) {
    const gr = ctx.createRadialGradient(bx - r * 0.4, by - r * 0.45, r * 0.05, bx, by, r * 1.05);
    gr.addColorStop(0, 'rgb(104,138,64)');
    gr.addColorStop(0.45, 'rgb(40,74,42)');
    gr.addColorStop(1, 'rgb(12,28,20)');
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.arc(bx, by, r, 0, PI * 2); ctx.fill();
  }
  for (let i = 0; i < 260; i++) {
    const [bx, by, r] = blobs[floor(rnd() * blobs.length)];
    const a = rnd() * PI * 2, d = rnd() * r;
    const lx = bx + cos(a) * d, ly = by + sin(a) * d;
    const sunward = clamp((tx + 30 * s - lx) / (120 * s), 0, 1);
    ctx.fillStyle = sunward > 0.4 ? 'rgba(178,198,96,0.9)' : 'rgba(70,108,56,0.8)';
    ctx.fillRect(lx, ly, 2 * s, 1.6 * s);
  }
}

function bigPine(ctx, x, yb, h, sunSide, s, rnd) {
  ctx.fillStyle = 'rgb(48,34,24)';
  ctx.fillRect(x - 3 * s, yb - h * 0.2, 6 * s, h * 0.22);
  const tiers = [];
  for (let k = 0; k < 9; k++) {
    const f = k / 9;
    const bot = yb - h * 0.13 - f * h * 0.78, top = bot - h * 0.2, w = h * 0.33 * (1 - f * 0.86) + 3 * s;
    tiers.push([bot, top, w, (rnd() - 0.5) * 4 * s]);
  }
  for (const pass of [0, 1]) {
    for (const [bot, top, w, j] of tiers) {
      const ox = pass ? 0 : sunSide * 2.6 * s;
      if (pass) {
        const gr = ctx.createLinearGradient(x - w, 0, x + w, 0);
        gr.addColorStop(sunSide > 0 ? 0 : 1, 'rgb(10,26,20)');
        gr.addColorStop(sunSide > 0 ? 1 : 0, 'rgb(40,74,48)');
        ctx.fillStyle = gr;
      } else ctx.fillStyle = 'rgb(236,192,112)';
      ctx.beginPath();
      ctx.moveTo(x + ox, top);
      ctx.quadraticCurveTo(x + ox - w * 0.45, bot - h * 0.06, x + ox - w + j, bot + 3 * s);
      ctx.lineTo(x + ox - w * 0.35, bot - 1 * s);
      ctx.lineTo(x + ox, bot + 2 * s);
      ctx.lineTo(x + ox + w * 0.35, bot - 1 * s);
      ctx.lineTo(x + ox + w - j, bot + 3 * s);
      ctx.quadraticCurveTo(x + ox + w * 0.45, bot - h * 0.06, x + ox, top);
      ctx.fill();
    }
  }
}

function paintFore(ctx, W, H, pad) {
  const rnd = rng32(9001);
  const s = H / 800;
  const sunX = W * SUN.u;
  let g = ctx.createLinearGradient(0, H * 0.76, 0, H);
  g.addColorStop(0, 'rgb(44,82,46)');
  g.addColorStop(0.3, 'rgb(20,46,28)');
  g.addColorStop(1, 'rgb(6,14,10)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-pad, H + 2);
  for (let x = -pad; x <= W + pad; x += 2) ctx.lineTo(x, foreTop(x, W, H));
  ctx.lineTo(W + pad, H + 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(240,200,122,0.9)';
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  for (let x = -pad; x <= W + pad; x += 2) (x === -pad ? ctx.moveTo(x, foreTop(x, W, H)) : ctx.lineTo(x, foreTop(x, W, H)));
  ctx.stroke();

  // Path toward the camp.
  const fireX = W * 0.495;
  const fireY = foreTop(fireX, W, H) + 50 * s;
  ctx.fillStyle = 'rgb(104,92,76)';
  ctx.beginPath();
  ctx.moveTo(fireX + 6 * s, fireY + 8 * s);
  ctx.quadraticCurveTo(fireX + 30 * s, H * 0.92, fireX - 10 * s, H + 2);
  ctx.lineTo(fireX + 100 * s, H + 2);
  ctx.quadraticCurveTo(fireX + 50 * s, H * 0.92, fireX + 22 * s, fireY + 8 * s);
  ctx.closePath();
  ctx.fill();

  for (let i = 0; i < 3800; i++) {
    const x = -pad + rnd() * (W + 2 * pad);
    const top = foreTop(x, W, H);
    const y = top + Math.pow(rnd(), 1.5) * (H - top);
    const depth = (y - top) / (H - top);
    const len = (4 + rnd() * 9) * s * (1 + depth * 1.8);
    const lean = (rnd() - 0.5) * len * 0.8;
    const sunNear = exp(-abs(x - sunX) / (W * 0.22)) * (1 - depth);
    let c = mixArr([26, 62, 34], [118, 168, 80], (1 - depth) * 0.75 * rnd() + 0.08);
    c = mixArr(c, [236, 196, 110], sunNear * 0.45 * rnd());
    ctx.strokeStyle = rgbS(c);
    ctx.lineWidth = (0.7 + depth * 1.3) * s;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + lean, y - len); ctx.stroke();
  }
  const petals = [[232, 92, 86], [250, 246, 232], [255, 216, 96], [190, 150, 240]];
  for (let i = 0; i < 300; i++) {
    const x = -pad + rnd() * (W + 2 * pad);
    const top = foreTop(x, W, H);
    const y = top + 4 * s + Math.pow(rnd(), 1.8) * (H - top) * 0.6;
    ctx.fillStyle = rgbS(petals[floor(rnd() * petals.length)]);
    ctx.beginPath(); ctx.arc(x, y, (1.2 + (y - top) / (H - top) * 2) * s, 0, PI * 2); ctx.fill();
  }

  // Campfire ring.
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * PI * 2;
    ctx.fillStyle = i % 2 ? 'rgb(120,116,110)' : 'rgb(86,82,80)';
    ctx.beginPath(); ctx.ellipse(fireX + cos(a) * 15 * s, fireY + sin(a) * 5 * s, 4.5 * s, 3 * s, 0, 0, PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgb(70,44,28)';
  ctx.lineWidth = 3 * s;
  ctx.beginPath(); ctx.moveTo(fireX - 10 * s, fireY + 2 * s); ctx.lineTo(fireX + 9 * s, fireY - 3 * s); ctx.moveTo(fireX - 8 * s, fireY - 3 * s); ctx.lineTo(fireX + 10 * s, fireY + 2 * s); ctx.stroke();
  ctx.globalCompositeOperation = 'lighter';
  g = ctx.createRadialGradient(fireX, fireY - 4 * s, 2, fireX, fireY - 4 * s, 110 * s);
  g.addColorStop(0, 'rgba(255,160,70,0.55)');
  g.addColorStop(0.4, 'rgba(200,90,30,0.2)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(fireX - 120 * s, fireY - 120 * s, 240 * s, 240 * s);
  ctx.globalCompositeOperation = 'source-over';

  // Mossy boulder for the fox, rim-lit from the sun side.
  const rockX = W * 0.742, rockY = foreTop(rockX, W, H) + 30 * s;
  const rockPts = [[-46, 6], [-40, -10], [-24, -22], [2, -27], [26, -20], [42, -6], [48, 8]].map(([a, b]) => [rockX + a * s, rockY + b * s]);
  const drawRock = (ox, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    rockPts.forEach(([a, b], i) => (i ? ctx.lineTo(a + ox, b) : ctx.moveTo(a + ox, b)));
    ctx.closePath();
    ctx.fill();
  };
  drawRock(3 * s, 'rgb(236,196,124)');
  g = ctx.createLinearGradient(0, rockY - 27 * s, 0, rockY + 8 * s);
  g.addColorStop(0, 'rgb(96,132,74)');
  g.addColorStop(0.3, 'rgb(84,92,96)');
  g.addColorStop(1, 'rgb(24,28,30)');
  drawRock(0, g);

  bigPine(ctx, W * 0.405, foreTop(W * 0.405, W, H) + 24 * s, 170 * s, 1, s, rnd);
  bigPine(ctx, W * 0.99, foreTop(W * 0.99, W, H) + 30 * s, 160 * s, -1, s, rnd);
  paintOak(ctx, W * 0.905, foreTop(W * 0.905, W, H) + 52 * s, s, rnd);
  return { fireX, fireY, rockX, rockY: rockY - 27 * s };
}

function paintFrame(ctx, W, H, pad) {
  const rnd = rng32(4242);
  const s = H / 800;
  const sunX = W * SUN.u;
  const blade = (x, h, lean, w) => {
    const sunSide = x < sunX ? 1 : -1;
    for (const pass of [0, 1]) {
      const ox = pass ? 0 : sunSide * 1.8 * s;
      ctx.fillStyle = pass ? 'rgb(8,20,13)' : 'rgb(120,150,76)';
      ctx.beginPath();
      ctx.moveTo(x - w + ox, H + 4);
      ctx.quadraticCurveTo(x + lean * 0.3 + ox, H - h * 0.6, x + lean + ox, H - h);
      ctx.quadraticCurveTo(x + lean * 0.35 + w * 0.6 + ox, H - h * 0.5, x + w + ox, H + 4);
      ctx.closePath();
      ctx.fill();
    }
  };
  for (let i = 0; i < 46; i++) blade(W * (0.66 + rnd() * 0.36), (40 + rnd() * 120) * s, (rnd() - 0.4) * 60 * s, (3 + rnd() * 4) * s);
  for (let i = 0; i < 26; i++) blade(-pad + rnd() * (W * 0.34 + pad), (30 + rnd() * 90) * s, (rnd() - 0.6) * 50 * s, (3 + rnd() * 4) * s);
}

function paintCloud(ctx, w, h, warm, seed) {
  const rnd = rng32(seed);
  const n = 8 + floor(rnd() * 4);
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1), arch = 1 - (2 * f - 1) ** 2;
    const px = w * (0.12 + 0.76 * f) + (rnd() - 0.5) * w * 0.05;
    const py = h * (0.66 - arch * 0.3) + (rnd() - 0.5) * h * 0.08;
    const r = h * (0.22 + 0.2 * arch) * (0.8 + rnd() * 0.4);
    const gr = ctx.createRadialGradient(px, py - r * 0.35, r * 0.1, px, py, r);
    gr.addColorStop(0, 'rgba(160,140,180,0.95)');
    gr.addColorStop(0.7, 'rgba(96,86,132,0.9)');
    gr.addColorStop(1, 'rgba(70,64,108,0)');
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.arc(px, py, r, 0, PI * 2); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-atop';
  let g = ctx.createLinearGradient(0, h * 0.35, 0, h * 0.85);
  g.addColorStop(0, 'rgba(255,170,120,0)');
  g.addColorStop(1, `rgba(255,176,124,${0.92 * warm})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  g = ctx.createLinearGradient(0, 0, 0, h * 0.4);
  g.addColorStop(0, 'rgba(206,206,244,0.22)');
  g.addColorStop(1, 'rgba(206,206,244,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'destination-in';
  g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, 'rgba(0,0,0,1)');
  g.addColorStop(0.72, 'rgba(0,0,0,1)');
  g.addColorStop(0.94, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'source-over';
}

// ---------------------------------------------------------------------------
// Layer building (browser)
// ---------------------------------------------------------------------------

function cellOf(fs) { return { cw: fs * CHAR_W, ch: fs }; }

function renderAscii(asc, cols, rows, cw, ch, fs, weight, dpr) {
  const w = cols * cw, h = rows * ch;
  const canvas = document.createElement('canvas');
  canvas.width = max(1, ceil(w * dpr));
  canvas.height = max(1, ceil(h * dpr));
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawAscii(ctx, asc, cols, rows, cw, ch, fs, weight, 0, 0);
  return { canvas, w, h };
}

function pixelLayer(fn, width, height, pad, fs, opts, weight, dpr, SX = 3, SY = 4) {
  const { cw, ch } = cellOf(fs);
  const cols = ceil(width / cw), rows = ceil(height / ch);
  const sw = cols * SX, sh = rows * SY;
  const img = new ImageData(sw, sh);
  const d = img.data;
  for (let j = 0; j < sh; j++) {
    const y = (j + 0.5) * ch / SY;
    for (let i = 0; i < sw; i++) {
      const c = fn((i + 0.5) * cw / SX - pad, y);
      if (!c) continue;
      const k = (j * sw + i) * 4;
      d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = (c[3] ?? 1) * 255;
    }
  }
  const sample = document.createElement('canvas');
  sample.width = sw; sample.height = sh;
  sample.getContext('2d').putImageData(img, 0, 0);
  const asc = asciiFromSamples(d, cols, rows, SX, SY, opts);
  return { ...renderAscii(asc, cols, rows, cw, ch, fs, weight, dpr), sample, cols, rows, cw, ch, pad };
}

function paintLayer(painter, width, height, pad, fs, opts, weight, dpr, SX = 3, SY = 4) {
  const { cw, ch } = cellOf(fs);
  const cols = ceil(width / cw), rows = ceil(height / ch);
  const sample = document.createElement('canvas');
  sample.width = cols * SX; sample.height = rows * SY;
  const ctx = sample.getContext('2d', { willReadFrequently: true });
  ctx.setTransform(SX / cw, 0, 0, SY / ch, pad * SX / cw, 0);
  const info = painter(ctx);
  const data = ctx.getImageData(0, 0, sample.width, sample.height).data;
  const asc = asciiFromSamples(data, cols, rows, SX, SY, opts);
  return { ...renderAscii(asc, cols, rows, cw, ch, fs, weight, dpr), sample, cols, rows, cw, ch, pad, info };
}

const CLOUDS = [
  { u0: 0.6, v: 0.15, w: 0.17, h: 0.07, speed: 0.0021, warm: 0.55, seed: 11 },
  { u0: 0.86, v: 0.2, w: 0.2, h: 0.085, speed: 0.0026, warm: 0.9, seed: 23 },
  { u0: 0.24, v: 0.25, w: 0.22, h: 0.075, speed: 0.0038, warm: 0.42, seed: 37 },
  { u0: 0.55, v: 0.27, w: 0.15, h: 0.06, speed: 0.0046, warm: 0.85, seed: 41 },
  { u0: 0.97, v: 0.29, w: 0.18, h: 0.07, speed: 0.0042, warm: 1, seed: 53 },
  { u0: 0.73, v: 0.09, w: 0.12, h: 0.035, speed: 0.0016, warm: 0.3, seed: 67 },
];
const WATER_BANDS = [
  { f0: 0, f1: 0.28, fs: 6.5, amp: 1 },
  { f0: 0.28, f1: 0.6, fs: 8, amp: 2 },
  { f0: 0.6, f1: 1, fs: 10, amp: 3.2 },
];
const CRANES = Array.from({ length: 11 }, (_, i) => ({ rank: i ? ceil(i / 2) : 0, side: i ? (i % 2 ? -1 : 1) : 0, phase: i * 0.58 }));
const FIREFLIES = Array.from({ length: 60 }, (_, i) => ({
  u0: 0.36 + hash(i * 7.13) * 0.62,
  v0: 0.68 + hash(i * 3.91) * 0.3,
  speed: 0.007 + hash(i * 2.57) * 0.015,
  sway: 0.009 + hash(i * 6.07) * 0.019,
  phase: hash(i * 8.43) * 6.28,
  size: i % 6 === 0 ? 16 : i % 2 ? 11 : 7.5,
  warm: i % 4 === 0,
}));

const STAG_UP = [
  '        \\_\\  \\|/  /_/ ',
  '         \\_\\__|__/_/  ',
  '          \\__\\|/__/   ',
  '            /`o\'`\\    ',
  '          ./##`---\'>  ',
  ' .-------\'######/     ',
  '~(################)   ',
  ' `\\####/-----\\###/    ',
  '   ||\\\\       //||    ',
  '   || \\\\     // ||    ',
];
const STAG_GRAZE = [
  '          \\_\\ / _/    ',
  '           \\_\\|/_/    ',
  ' .-------.\'###o___>   ',
  '~(################)/  ',
  ' `\\####/-----\\###/    ',
  '   ||\\\\       //||    ',
  '   || \\\\     // ||    ',
];
const FOX = [
  ['   /\\_/\\           ', '  /     \\     .~~~*', ' <=o   ` \\  ./####*', '   `---\'##\\_/#####/', '      |##########/ ', '      |##/---\\##|  ', '      //\\\\   //\\\\  '],
  ['   /\\_/\\           ', '  /     \\    .~~~* ', ' <=o   ` \\ ./####* ', '   `---\'##\\_/####/ ', '      |##########/ ', '      |##/---\\##|  ', '      //\\\\   //\\\\  '],
];
const RABBIT = ['   (\\(\\    ', '   (  \\`-. ', '   (   o  >', '  *(######)', '   `==`\'==`'];
const EAGLE = [
  ['\\                 /', ' `\\.           ./\' ', '    `\\_ .-. _/\'    ', '        `v\'        '],
  ['                   ', '---.__       __.---', '      `-._.-`      ', '        `v\'        '],
  ['     .--.-.--.     ', '   /\'   `v\'   `\\   ', ' /\'             `\\ ', '/                 \\'],
];
const SKIFF = ['  [|]====[|]====[|]===. ', '   :      :      :    ) ', '                  *  /  ', '                __|_/|  ', '              \\__===__/ '];
const FLAME = [[' ( ', ')^(', '(@)'], [' ) ', '(^)', '(*)'], ['  (', '(^)', '(@)']];

function glyphBatch() {
  const map = new Map();
  return {
    add(col, x, y, ch) {
      let list = map.get(col);
      if (!list) { list = []; map.set(col, list); }
      list.push(x, y, ch);
    },
    flush(ctx, fs, weight = 'bold') {
      ctx.font = `${weight} ${fs}px ${FONT}`;
      ctx.textBaseline = 'top';
      ctx.textAlign = 'center';
      for (const [col, list] of map) {
        ctx.fillStyle = col;
        for (let i = 0; i < list.length; i += 3) ctx.fillText(list[i + 2], list[i], list[i + 1]);
      }
      map.clear();
    },
  };
}
function sprite(ctx, batch, x0, y0, cw, ch, lines, colorFn, bgFn) {
  for (let dy = 0; dy < lines.length; dy++) {
    for (let dx = 0; dx < lines[dy].length; dx++) {
      const c = lines[dy][dx];
      if (c === ' ') continue;
      const x = x0 + dx * cw, y = y0 + dy * ch;
      const bg = bgFn && bgFn(dx, dy, c);
      if (bg) { ctx.fillStyle = bg; ctx.fillRect(x, y, cw + 0.5, ch + 0.5); }
      batch.add(colorFn(dx, dy, c), x + cw / 2, y, c);
    }
  }
}

export function createTitleBackdrop({ motion = () => true } = {}) {
  const canvas = document.createElement('canvas');
  canvas.className = 'title-backdrop';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  let viewW = 1280, viewH = 800, W = 1280, H = 800, cropX = 0, dpr = 1, pad = 120;
  let L = null;
  let raf = 0, alive = true, lastTime = 0, start = 0, resizeTimer = 0;
  let pointerX = 0, pointerY = 0, targetX = 0, targetY = 0;

  const build = () => {
    viewW = window.innerWidth || 1280;
    viewH = window.innerHeight || 800;
    dpr = min(2, window.devicePixelRatio || 1);
    canvas.width = round(viewW * dpr);
    canvas.height = round(viewH * dpr);
    canvas.style.width = viewW + 'px';
    canvas.style.height = viewH + 'px';
    const narrow = viewW < 700;
    W = narrow ? max(940, round(viewW * 2.4)) : viewW;
    H = viewH;
    cropX = narrow ? clamp(round(W * CASTLE_U - viewW * 0.55), 0, W - viewW) : 0;
    pad = 120;
    const width = W + pad * 2;
    const hy = H * HORIZON;

    const sky = pixelLayer((x, y) => skyPixel(x, y, W, H), width, hy + 6, pad, 6, { edges: false, bg: 0.82, fg: 1.18, lift: 18, gamma: 0.82, gain: 1.25 }, '400', dpr);
    const far = pixelLayer((x, y) => farPixel(x, y, W, H), width, H * 0.66, pad, 6.5, { edge: 0.16, bg: 0.55 }, '400', dpr);
    const peaks = pixelLayer((x, y) => peakPixel(x, y, W, H), width, H * 0.66, pad, 7.5, { edge: 0.12, bg: 0.5, gain: 1.12 }, '500', dpr);
    const mid = paintLayer(c => paintMid(c, W, H, pad), width, H * 0.7, pad, 8, { edge: 0.14, bg: 0.46, gain: 1.15 }, '600', dpr);
    const fore = paintLayer(c => paintFore(c, W, H, pad), width, H, pad, 11, { ramp: SYMBOL_RAMP, edge: 0.13, bg: 0.42, gain: 1.15 }, '700', dpr);
    const frame = paintLayer(c => paintFrame(c, W, H, pad), width, H, pad, 16, { ramp: SYMBOL_RAMP, edge: 0.1, bg: 0.34, minAlpha: 0.12 }, '700', dpr);
    const mistFn = (cy, hgt, warm) => (x, y) => {
      const prof = exp(-(((y - cy) / (hgt * 0.32)) ** 2));
      const a = prof * smoothstep(0.34, 0.72, fbm(x * 0.006, y * 0.05 + cy)) * 0.85;
      if (a < 0.02) return null;
      const near = exp(-(((x / W - SUN.u) / 0.2) ** 2));
      const c = mixArr([128, 118, 158], [248, 188, 140], near * warm);
      return [c[0], c[1], c[2], a];
    };
    const mistA = pixelLayer(mistFn(H * 0.04, H * 0.08, 0.85), width, H * 0.08, pad, 7, { ramp: SYMBOL_RAMP, edges: false, bg: 0.5, bgAlpha: 0.7, minAlpha: 0.05 }, '400', dpr);
    const mistB = pixelLayer(mistFn(H * 0.035, H * 0.07, 0.6), width, H * 0.07, pad, 7.5, { ramp: SYMBOL_RAMP, edges: false, bg: 0.5, bgAlpha: 0.65, minAlpha: 0.05 }, '400', dpr);
    const clouds = CLOUDS.map(c => {
      const cwPx = c.w * W, chPx = c.h * H;
      return { ...c, layer: paintLayer(x => paintCloud(x, cwPx, chPx, c.warm, c.seed), cwPx, chPx, 0, 7, { ramp: SYMBOL_RAMP, edges: false, bg: 0.55, bgAlpha: 0.85, minAlpha: 0.06, gain: 1.15 }, '500', dpr) };
    });

    // Mirror source for the lake: everything above the horizon, painted (not yet ASCII).
    const above = document.createElement('canvas');
    above.width = ceil(width);
    above.height = ceil(hy);
    const actx = above.getContext('2d');
    for (const layer of [sky, far, peaks, mid]) actx.drawImage(layer.sample, 0, 0, layer.cols * layer.cw, layer.rows * layer.ch);
    const lakeH = H * (0.84 - HORIZON);
    const water = WATER_BANDS.map((b, bi) => {
      const { cw, ch } = cellOf(b.fs);
      const y0 = hy + b.f0 * lakeH;
      const cols = ceil(width / cw), rows = max(1, ceil(((b.f1 - b.f0) * lakeH) / ch));
      const bw = cols * 2, bh = rows * 2;
      const buf = document.createElement('canvas');
      buf.width = bw; buf.height = bh;
      const bctx = buf.getContext('2d', { willReadFrequently: true });
      for (let j = 0; j < bh; j++) {
        const yw = y0 + (j + 0.5) * ch / 2;
        const ys = clamp(hy - 1 - (yw - hy) / 0.62, 0, hy - 1);
        bctx.drawImage(above, 0, ys, above.width, 1, 0, j, bw, 1);
      }
      const n = cols * rows;
      return { ...b, bi, cw, ch, y0, cols, rows, bw, data: bctx.getImageData(0, 0, bw, bh).data, out: { chars: new Array(n), fg: new Array(n), bg: new Array(n) } };
    });
    const stars = STARS.map(s => {
      const x = s.u * W, y = s.v * hy;
      const c = skyPixel(x, y, W, H);
      const lum = (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
      const moonD = hypot(x - W * MOON.u, y - H * MOON.v) / max(13, H * 0.034);
      return { ...s, x, y, vis: moonD < 1.6 ? 0 : 1 - smoothstep(0.12, 0.34, lum) };
    }).filter(s => s.vis > 0.05);
    L = { sky, far, peaks, mid, fore, frame, mistA, mistB, clouds, water, stars };
  };

  const blit = (layer, ox, oy) => {
    const x = round((ox - layer.pad) * dpr) / dpr, y = round(oy * dpr) / dpr;
    ctx.drawImage(layer.canvas, x, y, layer.w, layer.h);
  };

  const drawWater = (band, t, ox, oy) => {
    const { cols, rows, bw, data, out } = band;
    const sunX = W * SUN.u, beaconX = W * CASTLE_U;
    const step = floor(t * 7);
    const xStart = max(0, floor((cropX - ox + pad - 40) / band.cw)), xEnd = min(cols, ceil((cropX - ox + pad + viewW + 40) / band.cw));
    for (let r = 0; r < rows; r++) {
      const depth = (band.f0 + (r + 0.5) / rows * (band.f1 - band.f0));
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        if (c < xStart || c >= xEnd) { out.chars[idx] = ' '; out.fg[idx] = ''; out.bg[idx] = ''; continue; }
        let sr = 0, sg = 0, sb = 0;
        for (let j = 0; j < 2; j++) {
          const sj = r * 2 + j;
          const off = round(sin(sj * 0.83 + t * 2.1 + band.bi) * band.amp + sin(sj * 0.31 - t * 1.3 + c * 0.05) * band.amp * 0.8);
          for (let i = 0; i < 2; i++) {
            const k = (sj * bw + clamp(c * 2 + i + off, 0, bw - 1)) * 4;
            sr += data[k]; sg += data[k + 1]; sb += data[k + 2];
          }
        }
        let cr = sr / 4 * 0.58 + 4, cg = sg / 4 * 0.6 + 12, cb = sb / 4 * 0.62 + 26;
        const xw = (c + 0.5) * band.cw - pad;
        const sd = abs(xw - sunX) / (W * (0.022 + depth * 0.05));
        if (sd < 1) {
          const sp = hash2(c * 1.7, r * 3.1 + step);
          if (sp > 0.38 + sd * 0.45) { const k = (1 - sd) * 0.9; cr = lerp(cr, 255, k); cg = lerp(cg, 228, k); cb = lerp(cb, 156, k); }
        }
        const bd = abs(xw - beaconX) / (W * (0.008 + depth * 0.016));
        if (bd < 1 && hash2(c * 2.3, r * 1.9 + step) > 0.45 + bd * 0.4) { const k = (1 - bd) * 0.75; cr = lerp(cr, 255, k); cg = lerp(cg, 172, k); cb = lerp(cb, 86, k); }
        const Lm = clamp(Math.pow((0.2126 * cr + 0.7152 * cg + 0.0722 * cb) / 255, 0.85) * 1.2, 0, 1);
        const ch = WATER_RAMP[min(WATER_RAMP.length - 1, round(Lm * (WATER_RAMP.length - 1)))];
        out.chars[idx] = ch;
        out.fg[idx] = ch === ' ' ? '' : colorStr(cr * 1.3 + 12, cg * 1.3 + 12, cb * 1.3 + 12);
        out.bg[idx] = colorStr(cr * 0.6, cg * 0.6, cb * 0.6);
      }
    }
    drawAscii(ctx, out, cols, rows, band.cw, band.ch, band.fs, '500', ox - pad, band.y0 + oy);
  };

  const paint = (t) => {
    if (!L) return;
    const px = clamp(pointerX, -1, 1), py = clamp(pointerY, -1, 1);
    const drift = sin(t * 0.05) * 10;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, viewW, viewH);
    ctx.translate(-cropX, 0);
    const off = k => -px * k - drift * k / 40;

    blit(L.sky, off(4), -py * 2);
    const sb = glyphBatch();
    for (const s of L.stars) {
      const pulse = 0.5 + 0.5 * sin(t * s.speed + s.phase);
      if (pulse < 0.3) continue;
      const a = pulse * s.vis;
      sb.add(colorStr(s.tint[0], s.tint[1], s.tint[2], a), s.x + off(4), s.y - py * 2, s.tier === 3 ? (pulse > 0.75 ? '*' : '+') : s.tier === 2 ? '+' : '.');
    }
    const shoot = t % 13;
    if (shoot < 1.3) {
      const p = shoot / 1.3;
      for (let i = 0; i < 14; i++) {
        const a = (1 - i / 14) * sin(p * PI);
        if (a > 0.06) sb.add(colorStr(255, 246, 210, a), W * (0.36 + p * 0.22) - i * 7, H * (0.03 + p * 0.12) - i * 3.8, i === 0 ? '*' : i < 5 ? '=' : '-');
      }
    }
    sb.flush(ctx, 6.5, '400');

    const cloudBack = L.clouds.filter(c => c.v < 0.2), cloudFront = L.clouds.filter(c => c.v >= 0.2);
    const drawClouds = list => {
      for (const c of list) {
        const span = W + c.layer.w + 2 * pad;
        const x = ((c.u0 * W + t * c.speed * W + pad) % span + span) % span - c.layer.w - pad + off(c.v < 0.2 ? 6 : 9);
        blit(c.layer, x, c.v * H - c.layer.h * 0.5 - py * 3);
      }
    };
    drawClouds(cloudBack);
    blit(L.far, off(10), -py * 4);
    drawClouds(cloudFront);
    blit(L.peaks, off(16), -py * 6);
    blit(L.mistA, off(20) + sin(t * 0.11) * 40, H * 0.5 - py * 7);

    const bb = glyphBatch();
    const lead = ((0.36 + t * 0.011) % 1.3) - 0.15;
    for (const c of CRANES) {
      const bx = (lead - c.rank * 0.014) * W + off(18);
      const by = (0.24 + c.side * c.rank * 0.011 + sin(t * 1.2 + c.phase) * 0.004) * H - py * 5;
      const flap = sin(t * 4.4 + c.phase);
      bb.add('rgb(40,30,44)', bx, by, flap > 0.3 ? 'v' : flap < -0.3 ? '^' : '-');
      bb.add('rgb(40,30,44)', bx - 4.5, by - (flap > 0 ? 1.5 : 0), flap > 0 ? '\\' : '-');
      bb.add('rgb(40,30,44)', bx + 4.5, by - (flap > 0 ? 1.5 : 0), flap > 0 ? '/' : '-');
    }
    bb.flush(ctx, 7.5);
    const ef = sin(t * 2.5);
    const eArt = EAGLE[ef > 0.35 ? 0 : ef < -0.35 ? 2 : 1];
    const eb = glyphBatch();
    sprite(ctx, eb, W * (0.62 + sin(t * 0.16) * 0.08) + off(22) - 50, H * (0.3 + cos(t * 0.22) * 0.02) - py * 7, 5.4, 9, eArt, (dx, dy, c) => (c === 'v' ? 'rgb(255,222,170)' : 'rgb(36,26,36)'));
    eb.flush(ctx, 9);

    const midOx = off(26), midOy = -py * 9;
    blit(L.mid, midOx, midOy);
    const info = L.mid.info, s = info.s;
    const fx = glyphBatch();
    const wave = sin(t * 4.5);
    const flag = wave > 0.3 ? '~=~>' : wave < -0.3 ? '=~~>' : '==~>';
    for (const [[bx, by], col] of [[info.bannerL, 'rgb(236,110,88)'], [info.bannerR, 'rgb(246,202,104)']]) {
      fx.add('rgb(230,222,210)', bx + midOx, by + midOy, '|');
      for (let i = 0; i < flag.length; i++) fx.add(col, bx + midOx + (i + 1) * 4.8, by + midOy + 1, flag[i]);
    }
    const bx = info.beaconX + midOx, by = info.beaconY + midOy;
    const halo = ctx.createRadialGradient(bx, by, 1, bx, by, 46 * s + sin(t * 9) * 3);
    halo.addColorStop(0, 'rgba(255,214,120,0.7)');
    halo.addColorStop(0.45, 'rgba(255,130,46,0.22)');
    halo.addColorStop(1, 'rgba(255,100,40,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(bx - 60, by - 60, 120, 120);
    const fl = FLAME[floor(t * 9) % 3];
    sprite(ctx, fx, bx - 7.2, by - 26, 4.8, 8.5, fl, (dx, dy, c) => (dy === 2 ? 'rgb(255,250,214)' : dy === 1 ? 'rgb(255,184,74)' : 'rgb(255,128,48)'));
    for (let i = 1; i <= 12; i++) {
      const sx = bx + sin(t * 1.1 + i * 0.7) * (3 + i * 2.2) + i * 4.2;
      fx.add(colorStr(lerp(236, 92, i / 12), lerp(178, 84, i / 12), lerp(120, 122, i / 12), 0.85 - i * 0.05), sx, by - 26 - i * 8, i < 4 ? ')' : i % 2 ? '~' : '.');
    }
    fx.flush(ctx, 8.5);
    blit(L.mistB, off(30) - sin(t * 0.09) * 50, H * 0.575 - py * 10);

    const lakeOx = off(30), lakeOy = -py * 10;
    for (const band of L.water) drawWater(band, t, lakeOx, lakeOy);
    const kb = glyphBatch();
    const boatX = W * 0.535 + lakeOx, boatY = H * HORIZON + H * 0.03 + sin(t * 1.8) * 2.5 + lakeOy;
    sprite(ctx, kb, boatX - 70, boatY - 14, 5.8, 9.6, SKIFF, (dx, dy, c) => (c === '*' ? 'rgb(255,248,184)' : dy <= 1 ? 'rgb(150,108,74)' : 'rgb(206,146,92)'), (dx, dy) => (dy >= 3 ? 'rgba(14,18,26,0.7)' : null));
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.3 + i * 0.37) % 1;
      const rx = W * (0.47 + i * 0.13) + lakeOx, ry = H * HORIZON + H * (0.03 + i * 0.035) + lakeOy;
      if (p < 0.85) { kb.add(colorStr(186, 224, 244, 1 - p), rx - p * 36, ry, '('); kb.add(colorStr(186, 224, 244, 1 - p), rx + p * 36, ry, ')'); }
    }
    kb.flush(ctx, 9.6);

    const foreOx = off(48), foreOy = -py * 14;
    blit(L.fore, foreOx, foreOy);
    const fi = L.fore.info;
    const fX = fi.fireX + foreOx, fY = fi.fireY + foreOy;
    const glow = ctx.createRadialGradient(fX, fY - 8, 2, fX, fY - 8, 70 + sin(t * 9) * 6);
    glow.addColorStop(0, 'rgba(255,190,90,0.42)');
    glow.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(fX - 80, fY - 88, 160, 160);
    const ab = glyphBatch();
    sprite(ctx, ab, fX - 10, fY - 30, 6.6, 11, FLAME[floor(t * 10) % 3], (dx, dy) => (dy === 2 ? 'rgb(255,250,214)' : dy === 1 ? 'rgb(255,178,70)' : 'rgb(255,122,44)'));
    for (let i = 0; i < 7; i++) {
      const ep = (t * 0.7 + i * 0.15) % 1;
      ab.add(colorStr(255, lerp(226, 96, ep), lerp(128, 40, ep), 1 - ep * 0.8), fX + sin(t * 3.1 + i * 2) * 12, fY - 30 - ep * 70, ep > 0.6 ? '.' : '*');
    }
    const stagX = W * (0.6 + sin(t * 0.07) * 0.012) + foreOx;
    const stagY = foreTop(W * 0.6, W, H) + foreOy + 4;
    const headUp = sin(t * 0.4) > -0.35;
    const stag = headUp ? STAG_UP : STAG_GRAZE;
    sprite(ctx, ab, stagX - 70, stagY - stag.length * 11, 6.6, 11, stag, (dx, dy, c) => {
      if ((headUp && dy <= 2) || (!headUp && dy <= 1)) return 'rgb(255,232,180)';
      if (c === 'o') return 'rgb(255,250,230)';
      if (c === '~' || c === '.' || c === '\'' || c === '`') return 'rgb(255,214,140)';
      return dx > 12 ? 'rgb(214,160,104)' : 'rgb(150,108,72)';
    }, (dx, dy) => ((headUp ? dy >= 4 : dy >= 2) ? 'rgba(14,20,18,0.74)' : null));
    const fox = FOX[sin(t * 2.2) > 0.3 ? 1 : 0];
    sprite(ctx, ab, fi.rockX + foreOx - 62, fi.rockY + foreOy - fox.length * 11 + 6, 6.6, 11, fox, (dx, dy, c) => {
      if (c === '*' || (dy <= 2 && dx >= 13)) return 'rgb(255,248,236)';
      if (c === 'o') return 'rgb(24,16,14)';
      if (dy === 6) return 'rgb(110,70,44)';
      return dx < 8 ? 'rgb(244,140,64)' : 'rgb(222,110,46)';
    }, (dx, dy) => (dy >= 2 ? 'rgba(24,18,16,0.76)' : null));
    const rabX = W * (0.44 + (sin(t * 0.28) * 0.5 + 0.5) * 0.02) + foreOx;
    const hop = Math.pow(max(0, sin(t * 3.8)), 4) * 14;
    sprite(ctx, ab, rabX - 32, foreTop(W * 0.45, W, H) + 56 + foreOy - hop - RABBIT.length * 11, 6.6, 11, RABBIT, (dx, dy, c) => (c === '*' ? 'rgb(255,252,242)' : c === 'o' ? 'rgb(28,20,18)' : dx > 6 ? 'rgb(255,222,168)' : dy <= 1 ? 'rgb(244,232,210)' : 'rgb(226,214,188)'), (dx, dy) => (dy >= 2 ? 'rgba(20,28,20,0.74)' : null));
    ab.flush(ctx, 11);

    blit(L.frame, off(80), -py * 22);

    const p1 = glyphBatch(), p2 = glyphBatch(), p3 = glyphBatch();
    for (const f of FIREFLIES) {
      const glowA = 0.5 + 0.5 * sin(t * 2.8 + f.phase * 2);
      if (glowA < 0.34) continue;
      const x = (f.u0 + sin(t * 1.1 + f.phase) * f.sway) * W + off(f.size * 4);
      const y = (f.v0 - ((t * f.speed + f.phase * 0.04) % 0.36)) * H - py * f.size;
      const col = f.warm ? colorStr(255, 170, 80, glowA) : colorStr(246, 244, 146, glowA);
      const ch = glowA > 0.78 ? '*' : '.';
      if (f.size > 12) {
        const g = ctx.createRadialGradient(x, y + 8, 1, x, y + 8, 16);
        g.addColorStop(0, f.warm ? 'rgba(255,170,80,0.3)' : 'rgba(246,244,146,0.3)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - 16, y - 8, 32, 32);
        p3.add(col, x, y, ch);
      } else (f.size > 9 ? p2 : p1).add(col, x, y, ch);
    }
    p1.flush(ctx, 7.5);
    p2.flush(ctx, 11);
    p3.flush(ctx, 16);
    ctx.restore();
  };

  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { if (alive) { build(); paint(lastT); } }, 160);
  };
  const onMove = e => {
    targetX = (e.clientX / (window.innerWidth || 1) - 0.5) * 2;
    targetY = (e.clientY / (window.innerHeight || 1) - 0.5) * 2;
  };
  let lastT = 12.4;
  const tick = now => {
    if (!alive) return;
    if (!start) start = now;
    if (now - lastTime >= 33) {
      lastTime = now;
      pointerX += (targetX - pointerX) * 0.07;
      pointerY += (targetY - pointerY) * 0.07;
      lastT = motion() ? 12.4 + (now - start) / 1000 : 12.4;
      paint(lastT);
    }
    if (motion()) raf = requestAnimationFrame(tick);
  };

  build();
  paint(lastT);
  window.addEventListener('resize', onResize);
  window.addEventListener('pointermove', onMove, { passive: true });
  if (motion()) raf = requestAnimationFrame(tick);

  return {
    element: canvas,
    destroy() {
      alive = false;
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
    },
  };
}
