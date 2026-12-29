// Kavok World title backdrop: a painted dawn alpine valley converted to multi-scale colored ASCII.
//
// Every visual element — sky, Milky Way, cratered crescent moon, crepuscular rays, jagged
// Dolomites peaks, Gothic citadel with terraced hillside village & waterfall viaduct, mirror-
// reflected perspective lake, ancient oak, campfire, AND animated stag, fox, rabbit, skiff &
// eagle — is first painted with real lighting/rim-light and converted via directional edge
// detection + a pure symbolic engraving ramp (zero alphabet noise) across 6 distinct font sizes
// (5.5px sky -> 6px clouds/far peaks -> 6.5px spires/citadel/wildlife -> 6..9px perspective lake
// -> 8.5px meadow/oak -> 13px foreground framing & bokeh fireflies).
// Only printable ASCII (0x20..0x7E) reaches the screen. Zero external dependencies.

const { sin, cos, floor, ceil, max, min, abs, round, hypot, exp, PI } = Math;
const FONT = '"Cascadia Mono", "Cascadia Code", Consolas, "DejaVu Sans Mono", Menlo, monospace';
const CHAR_W = 0.6;
// Pure symbolic optical ramp (sorted light -> dark, zero English letters or '?')
export const RAMP = " .'`,-:~;^\"!+=*#%&$@";
const WATER_RAMP = ' .,-~=+:*#%';
const HORIZON = 0.645;
const SUN = { u: 0.79, v: 0.41 };
const MOON = { u: 0.505, v: 0.105 };
const CASTLE_U = 0.685;
const FALL_U = 0.585;
const PEAK_BASE = 0.605;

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
    f *= 2.05;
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
const rgbS = c => `rgb(${round(c[0])},${round(c[1])},${round(c[2])})`;

// 8-stop twilight-to-golden-dawn sky palette
const SKY_STOPS = [
  [0.0, [4, 7, 20]],
  [0.18, [9, 15, 38]],
  [0.36, [22, 24, 58]],
  [0.54, [52, 35, 70]],
  [0.70, [110, 52, 78]],
  [0.84, [182, 92, 78]],
  [0.94, [234, 146, 92]],
  [1.0, [254, 194, 124]],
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
// Per-pixel painted atmosphere & organic Dolomites/Matterhorn alpine skyline
// ---------------------------------------------------------------------------

export function skyPixel(x, y, W, H) {
  const hy = H * HORIZON;
  const v = y / hy;
  let c = skyArr(v);
  const sx = W * SUN.u, sy = H * SUN.v;
  const dx = (x - sx) / H, dy = (y - sy) / H;
  const d = hypot(dx, dy * 1.25);
  c = mixArr(c, [255, 188, 118], min(0.95, exp(-d * 4.9) * 0.85 + exp(-d * 14) * 0.62));
  if (d > 0.025) {
    const ang = Math.atan2(dy, dx);
    const ray = Math.pow(0.5 + 0.5 * sin(ang * 13 + sin(ang * 4.3) * 2.1), 5) * exp(-d * 2.3) * smoothstep(0.03, 0.09, d);
    c = mixArr(c, [255, 220, 158], ray * 0.34);
  }
  if (d < 0.062) c = mixArr(c, [255, 250, 228], smoothstep(0.058, 0.03, d));
  // Diagonal Milky Way band with dark rift dust lanes
  const nu = x / W, nv = y / H;
  const lx = 0.54, ly = 0.44, len = hypot(lx, ly);
  const bd = abs((nu - 0.1) * ly - (nv + 0.02) * lx) / len;
  if (bd < 0.18 && v < 0.88) {
    const neb = exp(-((bd / 0.072) ** 2)) * (0.3 + 0.7 * fbm(x * 0.011, y * 0.019)) * (1 - v * 0.9);
    const dust = smoothstep(0.52, 0.74, fbm(x * 0.024 + 9, y * 0.04 + 3)) * exp(-((bd / 0.032) ** 2));
    c = mixArr(c, [154, 168, 232], neb * 0.36);
    c = mixArr(c, [6, 8, 20], dust * 0.58);
  }
  // Waning crescent moon with maria craters and silver-blue corona
  const mx = W * MOON.u, my = H * MOON.v, mr = max(14, H * 0.035);
  const md = hypot(x - mx, y - my) / mr;
  if (md < 3.6) {
    const inner = hypot(x - (mx + mr * 0.45), y - (my - mr * 0.2)) / (mr * 0.9);
    const lit = smoothstep(1.02, 0.9, md) * smoothstep(0.94, 1.08, inner);
    if (lit > 0) c = mixArr(c, mixArr([186, 174, 152], [255, 248, 228], 0.42 + fbm(x * 0.14, y * 0.14) * 0.62), lit);
    else if (md < 1) c = mixArr(c, [28, 34, 62], 0.48);
    c = mixArr(c, [192, 204, 248], exp(-max(0, md - 1) * 1.45) * 0.22 * (1 - lit));
  }
  return mixArr(c, [242, 154, 112], smoothstep(0.78, 1.0, v) * 0.34 * exp(-abs(x - sx) / (W * 0.52)));
}

function farTop(x, W, H) {
  const u = x / W;
  return H * (0.50 - 0.095 * ridged1(u * 4.8 + 1.3) - 0.035 * fbm(u * 13, 3.3) + 0.035 * exp(-(((u - SUN.u) / 0.065) ** 2)));
}
export function farPixel(x, y, W, H) {
  const top = farTop(x, W, H);
  if (y < top - 1) return null;
  const hy = H * HORIZON;
  const depth = clamp((y - top) / max(1, hy - top), 0, 1);
  const r = ridged2(x * 0.017, y * 0.032);
  const nearSun = exp(-(((x / W - SUN.u) / 0.18) ** 2));
  let c = mixArr([62, 64, 112], [128, 110, 152], r * 0.78);
  c = mixArr(c, [228, 156, 140], nearSun * 0.44 * (1 - depth * 0.3));
  if (y - top < H * 0.024 * (0.35 + r)) c = mixArr(c, [212, 206, 234], 0.48 + nearSun * 0.35);
  c = mixArr(c, [154, 114, 140], depth * 0.6);
  return [c[0], c[1], c[2], clamp(y - top + 1, 0, 1)];
}

// Organic, asymmetrical alpine massifs with concave shoulders, jagged spurs & flanking gendarmes
// (no geometric pyramids!)
const PEAKS = [
  { u: 0.04, v: 0.32, wl: 0.15, wr: 0.19, sk: -0.04, s: 1.1, sub: -0.065, subH: 0.055 },
  { u: 0.22, v: 0.26, wl: 0.14, wr: 0.17, sk: 0.04, s: 2.3, sub: 0.055, subH: 0.06 },
  { u: 0.38, v: 0.31, wl: 0.12, wr: 0.15, sk: 0.035, s: 3.7, sub: -0.045, subH: 0.045 },
  // Grand West Cathedral Massif — sweeping Matterhorn horn leaning east + flanking crag shoulder
  { u: 0.548, v: 0.155, wl: 0.175, wr: 0.145, sk: 0.058, s: 5.2, sub: -0.058, subH: 0.085 },
  { u: 0.658, v: 0.375, wl: 0.09, wr: 0.08, sk: 0.022, s: 6.9, sub: 0.03, subH: 0.03 },
  // Grand East Sentinel Massif — hooked ridge & twin stepped buttresses framing the golden sun saddle
  { u: 0.922, v: 0.175, wl: 0.15, wr: 0.185, sk: -0.058, s: 8.4, sub: 0.06, subH: 0.09 },
  { u: 1.07, v: 0.27, wl: 0.14, wr: 0.14, sk: -0.03, s: 9.8, sub: -0.04, subH: 0.05 },
];
function peakOwner(x, W, H) {
  const u = x / W;
  let best = 2, owner = null;
  for (const p of PEAKS) {
    const du = u - p.u;
    const hw = du < 0 ? p.wl : p.wr;
    const t = abs(du) / hw;
    if (t > 1.35) continue;
    // Concave alpine sweep (steep needle pinnacle + sweeping curved glacial flanks + jagged arête!)
    const concave = Math.pow(t, 0.72) * 0.78 + Math.pow(t, 1.8) * 0.22;
    const crag = (ridged1(u * 24 + p.s * 3.7, p.s) - 0.45) * 0.048 * smoothstep(0.05, 0.35, t);
    const fine = (vnoise(u * 96 + p.s, p.s * 2) - 0.5) * 0.016;
    // Secondary flanking gendarme / shoulder horn
    const subD = abs(du - p.sub) / (hw * 0.28);
    const subLift = subD < 1 ? (1 - subD * subD) * p.subH : 0;
    const v = p.v + (PEAK_BASE - p.v) * concave - subLift + crag + fine;
    if (v < best) { best = v; owner = p; }
  }
  return { top: best * H, p: owner };
}
export function peakPixel(x, y, W, H) {
  const { top, p } = peakOwner(x, W, H);
  if (!p || y < top - 1) return null;
  const u = x / W;
  const dv = max(0.002, y / H - p.v);
  const hw = (u < p.u ? p.wl : p.wr) * min(1.35, dv / (PEAK_BASE - p.v));
  // Sinuous curved ridge spine dividing cold moonlit shadow face from blazing dawn-lit face
  const spine = p.u + p.sk * dv + sin(dv * 26 + p.s) * 0.011;
  const across = clamp((u - spine) / max(0.004, hw), -1.4, 1.4);
  const sgn = across < 0 ? -1 : 1;
  const R = (xx, yy) => ridged2(xx * 0.026 + yy * 0.012 * sgn, yy * 0.048);
  const r0 = R(x, y), gx = (R(x + 2, y) - r0) / 2, gy = (R(x, y + 2) - r0) / 2;
  let nx = sgn * 0.88 * (0.35 + 0.65 * min(1, abs(across) * 2.4)) - gx * 9.5;
  let ny = -0.36 - gy * 9.5;
  let nz = 1;
  const nl = hypot(nx, ny, nz);
  nx /= nl; ny /= nl; nz /= nl;
  const sx = W * SUN.u, sy = H * SUN.v;
  let lx = (sx - x) / H, ly = (sy - y) / H, lz = 0.22;
  const ll = hypot(lx, ly, lz);
  lx /= ll; ly /= ll; lz /= ll;
  const dSun = max(0, nx * lx + ny * ly + nz * lz);
  const sunProx = exp(-hypot((x - sx) / H, (y - sy) / H) * 2.1);
  const sunLit = Math.pow(dSun, 1.35) * (0.44 + 0.98 * sunProx);
  const dMoon = max(0, nx * -0.45 + ny * -0.62 + nz * 0.64);
  const below = (y - top) / H;
  // Snow clings naturally to upper faces & diagonal couloir ridges
  const snowLine = 0.055 + 0.11 * fbm(x * 0.013, 5.1) + max(0, -ny) * 0.055;
  const snow = clamp(smoothstep(snowLine + 0.032, snowLine - 0.012, below) + smoothstep(0.58, 0.78, r0) * smoothstep(0.36, 0.11, below) * 0.88, 0, 1);
  const rockBase = mixArr([16, 20, 40], [68, 82, 130], dMoon * 0.9);
  const rock = [rockBase[0] + 228 * sunLit, rockBase[1] + 130 * sunLit, rockBase[2] + 92 * sunLit];
  const snowBase = mixArr([56, 72, 126], [182, 198, 242], dMoon);
  const snowC = [snowBase[0] + 242 * sunLit, snowBase[1] + 178 * sunLit, snowBase[2] + 132 * sunLit];
  let c = mixArr(rock, snowC, snow);
  const grain = 0.84 + 0.3 * fbm(x * 0.09, y * 0.09);
  c = [c[0] * grain, c[1] * grain, c[2] * grain];
  c = mixArr(c, [255, 232, 188], smoothstep(3.2, 0, y - top) * (0.32 + 0.7 * sunProx) * (dSun > 0.05 ? 0.85 : 0.35));
  c = mixArr(c, mixArr([92, 82, 126], [234, 156, 120], sunProx * 1.45), smoothstep(H * 0.42, H * 0.62, y) * 0.64);
  return [c[0], c[1], c[2], clamp(y - top + 1, 0, 1)];
}

// ---------------------------------------------------------------------------
// Image -> Colored ASCII conversion (pure symbolic engraving + directional edges)
// ---------------------------------------------------------------------------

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
  const nSide = max(1, hl * SY), nTop = max(1, ht * SX);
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
          const pad = cur.charCodeAt(3) === 97 ? 0 : 0.5;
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
// Pure grid composer used by Node tests & non-canvas callers
// ---------------------------------------------------------------------------

const STARS = Array.from({ length: 320 }, (_, i) => ({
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
// High-detail painted canvas scenes (converted to crisp multi-scale ASCII!)
// ---------------------------------------------------------------------------

function midTop(x, W, H) {
  const u = x / W;
  const lift = Math.pow(max(0, 1 - abs(u - CASTLE_U) / 0.082), 1.55) * 0.075;
  const gorge = Math.exp(-(((u - FALL_U) / 0.028) ** 2)) * 0.022;
  return H * (0.602 - 0.02 * sin(u * 7.1 + 0.9) - 0.015 * abs(sin(u * 15.3)) - 0.022 * (fbm(u * 18, 4.1) - 0.5) - lift + gorge);
}
function foreTop(x, W, H) {
  const u = x / W;
  return H * (0.802 - 0.022 * sin(u * 6.2 + 0.5) - 0.011 * cos(u * 11.4 - 0.8) - 0.016 * (fbm(u * 15, 2.7) - 0.5));
}

function smallPine(ctx, x, y, h, litRight, haze) {
  const dark = mixArr([12, 32, 32], [70, 74, 104], haze);
  const lit = mixArr(litRight ? [66, 98, 76] : [52, 84, 78], [124, 108, 130], haze);
  ctx.fillStyle = rgbS(mixArr([40, 28, 22], [70, 70, 96], haze));
  ctx.fillRect(x - h * 0.03, y - h * 0.16, h * 0.06, h * 0.18);
  for (let k = 0; k < 4; k++) {
    const bot = y - h * (0.1 + k * 0.2), top = bot - h * (0.36 - k * 0.03), w = h * 0.31 * (1 - k * 0.21);
    ctx.fillStyle = rgbS(dark);
    ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x - w, bot); ctx.lineTo(x + w, bot); ctx.closePath(); ctx.fill();
    ctx.fillStyle = rgbS(lit);
    ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x + (litRight ? w : -w), bot); ctx.lineTo(x, bot); ctx.closePath(); ctx.fill();
  }
}

function paintMid(ctx, W, H, pad) {
  const rnd = rng32(7331);
  const s = H / 800 * 0.88;
  const cx = W * CASTLE_U, fx = W * FALL_U, sunX = W * SUN.u, bottom = H * 0.7;
  let g = ctx.createLinearGradient(0, H * 0.49, 0, bottom);
  g.addColorStop(0, 'rgb(34,62,62)');
  g.addColorStop(1, 'rgb(9,20,24)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-pad, bottom);
  for (let x = -pad; x <= W + pad; x += 2) ctx.lineTo(x, midTop(x, W, H));
  ctx.lineTo(W + pad, bottom);
  ctx.closePath();
  ctx.fill();

  // Dense multi-depth pine forest rows
  for (let row = 0; row < 5; row++) {
    for (let x = -pad + rnd() * 8; x < W + pad;) {
      x += (4 + rnd() * 5.8) * s * (1 + row * 0.16);
      if (abs(x - cx) < (116 - row * 6) * s || abs(x - fx) < 18 * s) continue;
      const y = midTop(x, W, H) + row * H * 0.01 + rnd() * H * 0.005 + 2;
      smallPine(ctx, x, y, (10 + rnd() * 14) * s * (1 + row * 0.2), x < sunX, max(0, 0.36 - row * 0.08));
    }
  }

  // Dark wet waterfall gorge cliff & plunging mountain cascade right beneath the viaduct!
  const fallTop = midTop(fx, W, H) - 4 * s;
  const fallBot = H * HORIZON + 4;
  ctx.fillStyle = 'rgb(20,26,42)';
  ctx.beginPath();
  ctx.moveTo(fx - 26 * s, fallBot);
  ctx.lineTo(fx - 18 * s, fallTop);
  ctx.lineTo(fx + 18 * s, fallTop);
  ctx.lineTo(fx + 28 * s, fallBot);
  ctx.closePath();
  ctx.fill();
  const wg = ctx.createLinearGradient(0, fallTop, 0, fallBot);
  wg.addColorStop(0, 'rgba(218,236,255,0.92)');
  wg.addColorStop(0.5, 'rgba(154,198,238,0.88)');
  wg.addColorStop(1, 'rgba(248,224,200,0.95)');
  ctx.fillStyle = wg;
  ctx.beginPath();
  ctx.moveTo(fx - 5.5 * s, fallTop);
  ctx.quadraticCurveTo(fx - 4 * s, (fallTop + fallBot) * 0.5, fx - 10 * s, fallBot);
  ctx.lineTo(fx + 10 * s, fallBot);
  ctx.quadraticCurveTo(fx + 4 * s, (fallTop + fallBot) * 0.5, fx + 5.5 * s, fallTop);
  ctx.closePath();
  ctx.fill();
  // Splash mist pillow at waterfall base
  const sp = ctx.createRadialGradient(fx, fallBot - 2, 2, fx, fallBot - 2, 28 * s);
  sp.addColorStop(0, 'rgba(244,234,228,0.9)');
  sp.addColorStop(0.55, 'rgba(182,196,226,0.45)');
  sp.addColorStop(1, 'rgba(182,196,226,0)');
  ctx.fillStyle = sp;
  ctx.fillRect(fx - 32 * s, fallBot - 24 * s, 64 * s, 28 * s);

  const T = H * 0.532;
  // 5-arch soaring stone viaduct spanning the waterfall gorge with glowing bridge lanterns!
  const xa = cx - 260 * s, xb = cx - 94 * s, deckY = T - 5 * s;
  const stoneGrad = (x0, x1) => {
    const gr = ctx.createLinearGradient(x0, 0, x1, 0);
    gr.addColorStop(0, 'rgb(38,44,74)');
    gr.addColorStop(0.55, 'rgb(88,86,114)');
    gr.addColorStop(1, 'rgb(206,154,128)');
    return gr;
  };
  const lamps = [];
  for (let pxp = xa; pxp <= xb; pxp += 33 * s) {
    const ground = midTop(pxp, W, H) + 22 * s;
    ctx.fillStyle = stoneGrad(pxp, pxp + 8 * s);
    ctx.fillRect(pxp, deckY + 6 * s, 8 * s, ground - deckY);
    lamps.push([pxp + 4 * s, deckY - 6 * s]);
    if (pxp + 33 * s <= xb + 1) {
      const l = pxp + 8 * s, r = pxp + 33 * s;
      ctx.beginPath();
      ctx.moveTo(l, deckY + 6 * s); ctx.lineTo(r, deckY + 6 * s); ctx.lineTo(r, deckY + 25 * s);
      ctx.quadraticCurveTo((l + r) / 2, deckY + 4 * s, l, deckY + 25 * s);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.fillStyle = stoneGrad(xa, xb);
  ctx.fillRect(xa, deckY, xb - xa, 7.5 * s);
  ctx.fillStyle = 'rgba(255,226,174,0.95)';
  ctx.fillRect(xa, deckY - 1 * s, xb - xa, 1.3 * s);
  for (let xx = xa; xx < xb; xx += 6 * s) ctx.fillRect(xx, deckY - 3.6 * s, 3.2 * s, 2.6 * s);
  // Tiny warm bridge braziers glowing along the viaduct
  for (const [lx, ly] of lamps) {
    const lg = ctx.createRadialGradient(lx, ly, 0, lx, ly, 9 * s);
    lg.addColorStop(0, 'rgba(255,226,144,0.95)');
    lg.addColorStop(0.5, 'rgba(255,160,70,0.35)');
    lg.addColorStop(1, 'rgba(255,150,60,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(lx - 9 * s, ly - 9 * s, 18 * s, 18 * s);
  }

  // Dramatic craggy rock promontory carrying the Citadel & terraced hillside village
  const crag = [
    [cx - 128 * s, midTop(cx - 128 * s, W, H) + 8], [cx - 102 * s, T + 18 * s], [cx - 84 * s, T + 4 * s], [cx - 64 * s, T],
    [cx + 68 * s, T], [cx + 88 * s, T + 6 * s], [cx + 110 * s, T + 22 * s], [cx + 140 * s, midTop(cx + 140 * s, W, H) + 8],
    [cx + 140 * s, bottom], [cx - 128 * s, bottom],
  ];
  g = ctx.createLinearGradient(cx - 128 * s, 0, cx + 140 * s, 0);
  g.addColorStop(0, 'rgb(26,30,52)');
  g.addColorStop(0.5, 'rgb(70,68,90)');
  g.addColorStop(1, 'rgb(184,130,110)');
  ctx.fillStyle = g;
  ctx.beginPath();
  crag.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 80; i++) {
    const x = cx + (rnd() - 0.45) * 240 * s, y = T + 6 * s + rnd() * (bottom - T);
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(10,12,24,0.58)' : 'rgba(234,186,154,0.36)';
    ctx.fillRect(x, y, (4 + rnd() * 11) * s, 1.1 * s);
  }

  // Tiny terraced village houses clinging below the citadel ramparts (adds colossal scale!)
  const houses = [
    [-76, 20, 14, 10], [-56, 24, 16, 11], [-36, 30, 15, 10],
    [42, 24, 16, 11], [62, 20, 15, 10], [82, 28, 14, 10], [18, 34, 16, 10],
  ];
  for (const [hx, hy, hw, hh] of houses) {
    const x0 = cx + hx * s, y0 = T + hy * s;
    ctx.fillStyle = hx > 0 ? 'rgb(112,96,104)' : 'rgb(52,54,78)';
    ctx.fillRect(x0, y0, hw * s, hh * s);
    ctx.fillStyle = hx > 0 ? 'rgb(154,94,86)' : 'rgb(44,44,72)';
    ctx.beginPath(); ctx.moveTo(x0 - 2 * s, y0); ctx.lineTo(x0 + hw * s * 0.5, y0 - 7 * s); ctx.lineTo(x0 + (hw + 2) * s, y0); ctx.closePath(); ctx.fill();
    // Glowing cozy cottage window
    const wx = x0 + hw * s * 0.5, wy = y0 + hh * s * 0.45;
    const wg2 = ctx.createRadialGradient(wx, wy, 0, wx, wy, 7 * s);
    wg2.addColorStop(0, 'rgba(255,212,118,0.92)');
    wg2.addColorStop(1, 'rgba(255,150,60,0)');
    ctx.fillStyle = wg2;
    ctx.fillRect(wx - 7 * s, wy - 7 * s, 14 * s, 14 * s);
    ctx.fillStyle = 'rgb(255,232,158)';
    ctx.fillRect(wx - 1.4 * s, wy - 1.8 * s, 2.8 * s, 3.6 * s);
  }

  // Grand Gothic Citadel of Clairval — spires, flying buttresses, rose window & beacon keep!
  const body = (x0, y0, w, h) => {
    const gr = ctx.createLinearGradient(x0, 0, x0 + w, 0);
    gr.addColorStop(0, 'rgb(34,40,72)');
    gr.addColorStop(0.5, 'rgb(74,76,106)');
    gr.addColorStop(0.82, 'rgb(160,120,114)');
    gr.addColorStop(1, 'rgb(240,174,128)');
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
    gr.addColorStop(0, 'rgb(28,34,66)');
    gr.addColorStop(0.55, 'rgb(62,62,102)');
    gr.addColorStop(1, 'rgb(198,116,100)');
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.moveTo(xc - w / 2, yb); ctx.lineTo(xc, yb - h); ctx.lineTo(xc + w / 2, yb); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,214,154,0.98)';
    ctx.lineWidth = 1.5 * s;
    ctx.beginPath(); ctx.moveTo(xc, yb - h); ctx.lineTo(xc + w / 2, yb); ctx.stroke();
    ctx.fillStyle = 'rgba(8,10,22,0.6)';
    ctx.fillRect(xc - w / 2 + 2 * s, yb, w - 4 * s, 2.4 * s);
    ctx.fillStyle = 'rgb(246,210,152)';
    ctx.fillRect(xc - 0.8 * s, yb - h - 7 * s, 1.6 * s, 7 * s);
  };
  const win = (x, y, w = 3, h = 6) => {
    const gl = ctx.createRadialGradient(x, y, 0, x, y, 10 * s);
    gl.addColorStop(0, 'rgba(255,194,96,0.62)');
    gl.addColorStop(1, 'rgba(255,150,60,0)');
    ctx.fillStyle = gl;
    ctx.fillRect(x - 10 * s, y - 10 * s, 20 * s, 20 * s);
    ctx.fillStyle = 'rgb(255,226,144)';
    ctx.fillRect(x - (w * s) / 2, y - (h * s) / 2, w * s, h * s);
  };

  // Flanking outer towers + soaring flying buttresses
  body(cx - 100 * s, T - 88 * s, 26 * s, 88 * s); roof(cx - 87 * s, T - 88 * s, 36 * s, 50 * s);
  body(cx + 74 * s, T - 82 * s, 26 * s, 82 * s); roof(cx + 87 * s, T - 82 * s, 36 * s, 48 * s);
  ctx.strokeStyle = 'rgb(144,116,120)'; ctx.lineWidth = 3.2 * s;
  ctx.beginPath();
  ctx.moveTo(cx - 24 * s, T - 122 * s); ctx.quadraticCurveTo(cx - 46 * s, T - 112 * s, cx - 54 * s, T - 82 * s);
  ctx.moveTo(cx + 24 * s, T - 118 * s); ctx.quadraticCurveTo(cx + 46 * s, T - 108 * s, cx + 54 * s, T - 78 * s);
  ctx.stroke();

  body(cx - 74 * s, T - 48 * s, 148 * s, 48 * s); crenels(cx - 74 * s, T - 48 * s, 148 * s);
  body(cx - 56 * s, T - 122 * s, 20 * s, 122 * s); roof(cx - 46 * s, T - 122 * s, 28 * s, 46 * s);
  body(cx + 32 * s, T - 112 * s, 20 * s, 112 * s); roof(cx + 42 * s, T - 112 * s, 28 * s, 44 * s);
  body(cx - 23 * s, T - 162 * s, 46 * s, 162 * s);
  body(cx - 27 * s, T - 168 * s, 54 * s, 7 * s); crenels(cx - 27 * s, T - 168 * s, 54 * s);
  body(cx + 17 * s, T - 190 * s, 10 * s, 24 * s); roof(cx + 22 * s, T - 190 * s, 16 * s, 20 * s);
  body(cx - 64 * s, T - 26 * s, 128 * s, 26 * s); crenels(cx - 64 * s, T - 26 * s, 128 * s);

  // Glowing Gothic Rose Window in central keep!
  const ry = T - 104 * s;
  const rg = ctx.createRadialGradient(cx, ry, 1, cx, ry, 18 * s);
  rg.addColorStop(0, 'rgba(255,228,140,0.95)');
  rg.addColorStop(0.5, 'rgba(255,154,72,0.5)');
  rg.addColorStop(1, 'rgba(255,140,60,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(cx - 18 * s, ry - 18 * s, 36 * s, 36 * s);
  ctx.fillStyle = 'rgb(255,236,168)';
  ctx.beginPath(); ctx.arc(cx, ry, 6.2 * s, 0, PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgb(64,52,66)'; ctx.lineWidth = 1.2 * s;
  ctx.beginPath(); ctx.arc(cx, ry, 6.2 * s, 0, PI * 2); ctx.moveTo(cx - 6 * s, ry); ctx.lineTo(cx + 6 * s, ry); ctx.moveTo(cx, ry - 6 * s); ctx.lineTo(cx, ry + 6 * s); ctx.stroke();

  // Warm hearthlit gatehouse arch
  ctx.fillStyle = 'rgb(16,12,14)';
  ctx.beginPath(); ctx.moveTo(cx - 10 * s, T); ctx.lineTo(cx - 10 * s, T - 14 * s); ctx.quadraticCurveTo(cx, T - 26 * s, cx + 10 * s, T - 14 * s); ctx.lineTo(cx + 10 * s, T); ctx.closePath(); ctx.fill();
  g = ctx.createLinearGradient(0, T - 19 * s, 0, T);
  g.addColorStop(0, 'rgba(255,176,82,0.2)');
  g.addColorStop(1, 'rgba(255,204,114,0.96)');
  ctx.fillStyle = g;
  ctx.fillRect(cx - 6.5 * s, T - 16 * s, 13 * s, 16 * s);

  const winPts = [
    [-9, 136], [9, 136], [-9, 76], [9, 76], [-46, 98], [42, 90],
    [-46, 62], [42, 58], [-87, 62], [87, 58], [-40, 34], [40, 34],
  ];
  for (const [ox, oy] of winPts) win(cx + ox * s, T - oy * s, 3.2, 6.5);

  // Soft rose-lavender valley mist pooling along the lake edge
  ctx.globalCompositeOperation = 'source-atop';
  g = ctx.createLinearGradient(0, H * 0.56, 0, H * 0.648);
  g.addColorStop(0, 'rgba(170,122,132,0)');
  g.addColorStop(1, 'rgba(176,126,134,0.58)');
  ctx.fillStyle = g;
  ctx.fillRect(-pad, H * 0.56, W + 2 * pad, H * 0.1);
  ctx.globalCompositeOperation = 'source-over';
  return { beaconX: cx, beaconY: T - 170 * s, bannerL: [cx - 87 * s, T - 144 * s], bannerR: [cx + 87 * s, T - 136 * s], fallX: fx, fallTop, fallBot, s };
}

function paintOak(ctx, x, yb, s, rnd) {
  const th = 158 * s, lean = -16 * s;
  const bark = ctx.createLinearGradient(x - 19 * s, 0, x + 19 * s, 0);
  bark.addColorStop(0, 'rgb(186,132,82)');
  bark.addColorStop(0.28, 'rgb(78,56,38)');
  bark.addColorStop(1, 'rgb(20,15,12)');
  ctx.fillStyle = bark;
  ctx.beginPath();
  ctx.moveTo(x - 24 * s, yb + 5 * s);
  ctx.quadraticCurveTo(x - 10 * s, yb - th * 0.5, x + lean - 7.5 * s, yb - th);
  ctx.lineTo(x + lean + 7.5 * s, yb - th);
  ctx.quadraticCurveTo(x + 12 * s, yb - th * 0.45, x + 26 * s, yb + 5 * s);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(12,8,6,0.58)';
  ctx.lineWidth = 1.2 * s;
  for (let i = 0; i < 6; i++) {
    const ox = (i - 2.5) * 5.2 * s;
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
    if (rnd() < 0.48) branch(ex, ey, ang + (rnd() - 0.5) * 0.3, len * 0.6, w * 0.5, depth - 1);
  };
  const tx = x + lean, ty = yb - th;
  branch(tx, ty, -PI / 2 - 0.55, 62 * s, 11.5 * s, 4);
  branch(tx, ty, -PI / 2 + 0.5, 54 * s, 10.5 * s, 4);
  branch(tx - 2 * s, ty + 24 * s, -PI / 2 - 1.15, 76 * s, 9.5 * s, 3);
  branch(tx + 2 * s, ty + 30 * s, -PI / 2 + 1.05, 52 * s, 7.5 * s, 3);
  const blobs = [];
  for (const [bx, by] of tips) {
    const n = 3 + floor(rnd() * 3);
    for (let i = 0; i < n; i++) blobs.push([bx + (rnd() - 0.5) * 32 * s, by + (rnd() - 0.6) * 24 * s, (9 + rnd() * 13) * s]);
  }
  for (let i = 0; i < 28; i++) blobs.push([tx + (rnd() - 0.5) * 158 * s, ty - 42 * s + (rnd() - 0.5) * 74 * s, (14 + rnd() * 12) * s]);
  // Dense inner crown bridge masses at the upper-left bough arch (~ty - 95..-120) so no hollow window opens
  for (const [ox, oy, r] of [[-52, -102, 34], [-22, -112, 32], [-76, -84, 30], [-38, -76, 32], [6, -96, 30]]) {
    blobs.push([tx + ox * s, ty + oy * s, r * s]);
  }
  // Hanging vine tendrils below sweeping left boughs
  ctx.strokeStyle = 'rgba(138,166,86,0.72)'; ctx.lineWidth = 1.6 * s;
  for (let i = 0; i < 7; i++) {
    const vx = tx - (30 + i * 16) * s, vy = ty + (6 + (i % 3) * 8) * s;
    ctx.beginPath(); ctx.moveTo(vx, vy); ctx.quadraticCurveTo(vx + 4 * s, vy + 18 * s, vx - 2 * s, vy + (24 + (i % 3) * 11) * s); ctx.stroke();
  }
  // Golden backlit dawn rim halo, then rich shaded foliage volumes
  ctx.fillStyle = 'rgb(252,212,122)';
  for (const [bx, by, r] of blobs) { ctx.beginPath(); ctx.arc(bx - 3.2 * s, by - 1.6 * s, r, 0, PI * 2); ctx.fill(); }
  for (const [bx, by, r] of blobs) {
    const gr = ctx.createRadialGradient(bx - r * 0.4, by - r * 0.45, r * 0.05, bx, by, r * 1.05);
    gr.addColorStop(0, 'rgb(112,148,68)');
    gr.addColorStop(0.45, 'rgb(40,76,44)');
    gr.addColorStop(1, 'rgb(12,28,20)');
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.arc(bx, by, r, 0, PI * 2); ctx.fill();
  }
  for (let i = 0; i < 300; i++) {
    const [bx, by, r] = blobs[floor(rnd() * blobs.length)];
    const a = rnd() * PI * 2, d = rnd() * r;
    const lx = bx + cos(a) * d, ly = by + sin(a) * d;
    const sunward = clamp((tx + 34 * s - lx) / (126 * s), 0, 1);
    ctx.fillStyle = sunward > 0.4 ? 'rgba(186,208,100,0.92)' : 'rgba(72,110,58,0.82)';
    ctx.fillRect(lx, ly, 2.1 * s, 1.7 * s);
  }
}

function bigPine(ctx, x, yb, h, sunSide, s, rnd) {
  ctx.fillStyle = 'rgb(48,34,24)';
  ctx.fillRect(x - 3 * s, yb - h * 0.2, 6 * s, h * 0.22);
  const tiers = [];
  for (let k = 0; k < 10; k++) {
    const f = k / 10;
    const bot = yb - h * 0.13 - f * h * 0.78, top = bot - h * 0.2, w = h * 0.34 * (1 - f * 0.86) + 3 * s;
    tiers.push([bot, top, w, (rnd() - 0.5) * 4 * s]);
  }
  for (const pass of [0, 1]) {
    for (const [bot, top, w, j] of tiers) {
      const ox = pass ? 0 : sunSide * 2.6 * s;
      if (pass) {
        const gr = ctx.createLinearGradient(x - w, 0, x + w, 0);
        gr.addColorStop(sunSide > 0 ? 0 : 1, 'rgb(10,26,20)');
        gr.addColorStop(sunSide > 0 ? 1 : 0, 'rgb(42,78,50)');
        ctx.fillStyle = gr;
      } else ctx.fillStyle = 'rgb(242,198,116)';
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
  g.addColorStop(0, 'rgb(46,84,48)');
  g.addColorStop(0.3, 'rgb(20,46,28)');
  g.addColorStop(1, 'rgb(6,14,10)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-pad, H + 2);
  for (let x = -pad; x <= W + pad; x += 2) ctx.lineTo(x, foreTop(x, W, H));
  ctx.lineTo(W + pad, H + 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(244,206,126,0.92)';
  ctx.lineWidth = 1.6 * s;
  ctx.beginPath();
  for (let x = -pad; x <= W + pad; x += 2) (x === -pad ? ctx.moveTo(x, foreTop(x, W, H)) : ctx.lineTo(x, foreTop(x, W, H)));
  ctx.stroke();

  // Winding footpath curving up to the traveler's camp & stone trail lantern
  const fireX = W * 0.495;
  const fireY = foreTop(fireX, W, H) + 52 * s;
  ctx.fillStyle = 'rgb(106,94,78)';
  ctx.beginPath();
  ctx.moveTo(fireX + 6 * s, fireY + 8 * s);
  ctx.quadraticCurveTo(fireX + 30 * s, H * 0.92, fireX - 10 * s, H + 2);
  ctx.lineTo(fireX + 98 * s, H + 2);
  ctx.quadraticCurveTo(fireX + 48 * s, H * 0.92, fireX + 22 * s, fireY + 8 * s);
  ctx.closePath();
  ctx.fill();

  for (let i = 0; i < 4200; i++) {
    const x = -pad + rnd() * (W + 2 * pad);
    const top = foreTop(x, W, H);
    const y = top + Math.pow(rnd(), 1.5) * (H - top);
    const depth = (y - top) / (H - top);
    const len = (4 + rnd() * 9.5) * s * (1 + depth * 1.8);
    const lean = (rnd() - 0.5) * len * 0.8;
    const sunNear = exp(-abs(x - sunX) / (W * 0.22)) * (1 - depth);
    let c = mixArr([26, 64, 34], [122, 172, 82], (1 - depth) * 0.75 * rnd() + 0.08);
    c = mixArr(c, [240, 200, 114], sunNear * 0.45 * rnd());
    ctx.strokeStyle = rgbS(c);
    ctx.lineWidth = (0.7 + depth * 1.3) * s;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + lean, y - len); ctx.stroke();
  }
  const petals = [[236, 94, 88], [252, 248, 234], [255, 220, 98], [194, 154, 244]];
  for (let i = 0; i < 340; i++) {
    const x = -pad + rnd() * (W + 2 * pad);
    const top = foreTop(x, W, H);
    const y = top + 4 * s + Math.pow(rnd(), 1.8) * (H - top) * 0.6;
    ctx.fillStyle = rgbS(petals[floor(rnd() * petals.length)]);
    ctx.beginPath(); ctx.arc(x, y, (1.2 + (y - top) / (H - top) * 2) * s, 0, PI * 2); ctx.fill();
  }

  // Stone lantern shrine beside the trail (warm glowing point!)
  const lanX = fireX + 46 * s, lanY = fireY + 26 * s;
  ctx.fillStyle = 'rgb(84,88,92)';
  ctx.fillRect(lanX - 4 * s, lanY - 22 * s, 8 * s, 22 * s);
  ctx.fillRect(lanX - 8 * s, lanY - 4 * s, 16 * s, 5 * s);
  ctx.fillStyle = 'rgb(112,116,118)';
  ctx.beginPath(); ctx.moveTo(lanX - 11 * s, lanY - 22 * s); ctx.lineTo(lanX, lanY - 31 * s); ctx.lineTo(lanX + 11 * s, lanY - 22 * s); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgb(255,228,144)';
  ctx.fillRect(lanX - 3 * s, lanY - 21 * s, 6 * s, 6 * s);

  // Campfire stone ring, crossed firewood & tripod kettle
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * PI * 2;
    ctx.fillStyle = i % 2 ? 'rgb(126,122,114)' : 'rgb(88,84,82)';
    ctx.beginPath(); ctx.ellipse(fireX + cos(a) * 16 * s, fireY + sin(a) * 5.2 * s, 4.8 * s, 3.2 * s, 0, 0, PI * 2); ctx.fill();
  }
  ctx.strokeStyle = 'rgb(76,48,30)'; ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.moveTo(fireX - 11 * s, fireY + 2 * s); ctx.lineTo(fireX + 10 * s, fireY - 3 * s);
  ctx.moveTo(fireX - 9 * s, fireY - 3 * s); ctx.lineTo(fireX + 11 * s, fireY + 2 * s);
  ctx.stroke();
  ctx.strokeStyle = 'rgb(66,64,70)'; ctx.lineWidth = 1.8 * s;
  ctx.beginPath();
  ctx.moveTo(fireX - 15 * s, fireY + 2 * s); ctx.lineTo(fireX, fireY - 26 * s); ctx.lineTo(fireX + 15 * s, fireY + 2 * s);
  ctx.stroke();
  ctx.fillStyle = 'rgb(38,38,44)';
  ctx.beginPath(); ctx.arc(fireX, fireY - 12 * s, 5.2 * s, 0, PI * 2); ctx.fill();
  ctx.globalCompositeOperation = 'lighter';
  g = ctx.createRadialGradient(fireX, fireY - 6 * s, 2, fireX, fireY - 6 * s, 124 * s);
  g.addColorStop(0, 'rgba(255,168,74,0.58)');
  g.addColorStop(0.4, 'rgba(208,94,32,0.22)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(fireX - 130 * s, fireY - 130 * s, 260 * s, 260 * s);
  g = ctx.createRadialGradient(lanX, lanY - 18 * s, 1, lanX, lanY - 18 * s, 42 * s);
  g.addColorStop(0, 'rgba(255,210,108,0.48)');
  g.addColorStop(1, 'rgba(255,160,60,0)');
  ctx.fillStyle = g;
  ctx.fillRect(lanX - 44 * s, lanY - 62 * s, 88 * s, 88 * s);
  ctx.globalCompositeOperation = 'source-over';

  // Mossy granite boulder shelf for the painted red fox
  const rockX = W * 0.742, rockY = foreTop(rockX, W, H) + 32 * s;
  const rockPts = [[-50, 7], [-44, -10], [-26, -24], [2, -29], [28, -21], [45, -7], [52, 9]].map(([a, b]) => [rockX + a * s, rockY + b * s]);
  const drawRock = (ox, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    rockPts.forEach(([a, b], i) => (i ? ctx.lineTo(a + ox, b) : ctx.moveTo(a + ox, b)));
    ctx.closePath();
    ctx.fill();
  };
  drawRock(3.2 * s, 'rgb(242,202,126)');
  g = ctx.createLinearGradient(0, rockY - 29 * s, 0, rockY + 9 * s);
  g.addColorStop(0, 'rgb(98,136,74)');
  g.addColorStop(0.3, 'rgb(84,94,98)');
  g.addColorStop(1, 'rgb(24,28,30)');
  drawRock(0, g);

  bigPine(ctx, W * 0.405, foreTop(W * 0.405, W, H) + 24 * s, 174 * s, 1, s, rnd);
  bigPine(ctx, W * 0.99, foreTop(W * 0.99, W, H) + 30 * s, 162 * s, -1, s, rnd);
  paintOak(ctx, W * 0.905, foreTop(W * 0.905, W, H) + 54 * s, s, rnd);
  return { fireX, fireY, rockX, rockY: rockY - 28 * s };
}

function paintFrame(ctx, W, H, pad) {
  const rnd = rng32(4242);
  const s = H / 800;
  const sunX = W * SUN.u;
  const blade = (x, h, lean, w) => {
    const sunSide = x < sunX ? 1 : -1;
    for (const pass of [0, 1]) {
      const ox = pass ? 0 : sunSide * 1.8 * s;
      ctx.fillStyle = pass ? 'rgb(8,20,13)' : 'rgb(124,158,78)';
      ctx.beginPath();
      ctx.moveTo(x - w + ox, H + 4);
      ctx.quadraticCurveTo(x + lean * 0.3 + ox, H - h * 0.6, x + lean + ox, H - h);
      ctx.quadraticCurveTo(x + lean * 0.35 + w * 0.6 + ox, H - h * 0.5, x + w + ox, H + 4);
      ctx.closePath();
      ctx.fill();
    }
  };
  for (let i = 0; i < 48; i++) blade(W * (0.65 + rnd() * 0.37), (38 + rnd() * 116) * s, (rnd() - 0.4) * 58 * s, (2.6 + rnd() * 3.6) * s);
  for (let i = 0; i < 24; i++) blade(-pad + rnd() * (W * 0.34 + pad), (28 + rnd() * 82) * s, (rnd() - 0.6) * 46 * s, (2.6 + rnd() * 3.4) * s);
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
    gr.addColorStop(0, 'rgba(164,144,184,0.95)');
    gr.addColorStop(0.7, 'rgba(98,88,136,0.9)');
    gr.addColorStop(1, 'rgba(70,64,108,0)');
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.arc(px, py, r, 0, PI * 2); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-atop';
  let g = ctx.createLinearGradient(0, h * 0.35, 0, h * 0.85);
  g.addColorStop(0, 'rgba(255,172,122,0)');
  g.addColorStop(1, `rgba(255,180,126,${0.94 * warm})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  g = ctx.createLinearGradient(0, 0, 0, h * 0.4);
  g.addColorStop(0, 'rgba(210,210,248,0.24)');
  g.addColorStop(1, 'rgba(210,210,248,0)');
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
// Painted wildlife & skiff sprites (rendered with organic Bezier anatomy & rim-light,
// then converted to fine 6.5px/7px ASCII so they belong seamlessly to the same painting!)
// ---------------------------------------------------------------------------

function paintStag(ctx, w, h, grazing) {
  const sx = w / 160, sy = h / 135;
  ctx.save();
  ctx.scale(sx, sy);
  // Subtle golden dawn rim pass shifted +2.5px toward the sun on the right, then body pass
  const drawBody = (ox, oy, rim) => {
    ctx.save();
    ctx.translate(ox, oy);
    const fill = rim ? 'rgb(255,222,146)' : (() => {
      const g = ctx.createLinearGradient(24, 30, 128, 125);
      g.addColorStop(0, 'rgb(88,60,42)');
      g.addColorStop(0.55, 'rgb(152,108,72)');
      g.addColorStop(1, 'rgb(228,176,118)');
      return g;
    })();
    ctx.fillStyle = fill;
    ctx.strokeStyle = fill;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Four sculpted tapered legs + hooves
    const legs = [
      [[42, 84], [38, 108], [34, 130]],
      [[54, 86], [56, 110], [58, 130]],
      [[94, 84], [90, 108], [88, 130]],
      [[104, 84], [108, 108], [112, 130]],
    ];
    for (const [a, b, c] of legs) {
      ctx.lineWidth = rim ? 6.5 : 5.5;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      ctx.lineWidth = rim ? 4.4 : 3.6;
      ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.stroke();
    }
    // Muscular torso, arched haunch & fluffy tail
    ctx.beginPath();
    ctx.moveTo(28, 72);
    ctx.quadraticCurveTo(22, 66, 26, 62); // tail tip
    ctx.quadraticCurveTo(44, 58, 86, 62); // noble curved back
    ctx.quadraticCurveTo(112, 60, 114, 78); // chest
    ctx.quadraticCurveTo(106, 94, 88, 92); // brisket
    ctx.quadraticCurveTo(64, 92, 42, 92); // belly
    ctx.quadraticCurveTo(30, 88, 28, 72);
    ctx.closePath();
    ctx.fill();

    // Neck & alert head (proud head-up vs lowered grazing pose)
    const hx = grazing ? 132 : 114;
    const hy = grazing ? 74 : 42;
    ctx.beginPath();
    ctx.moveTo(86, 66);
    ctx.quadraticCurveTo(grazing ? 108 : 102, grazing ? 62 : 52, hx - 8, hy - 4);
    ctx.lineTo(hx + 2, hy + 6);
    ctx.quadraticCurveTo(grazing ? 116 : 112, grazing ? 78 : 66, 108, 84);
    ctx.closePath();
    ctx.fill();
    // Head, pointed ear & muzzle
    ctx.beginPath();
    ctx.ellipse(hx + 4, hy + 2, 13, 7, grazing ? 0.45 : 0.14, 0, PI * 2);
    ctx.fill();
    // Upright alert ear
    ctx.beginPath();
    ctx.moveTo(hx - 4, hy - 2); ctx.lineTo(hx - 12, hy - 14); ctx.lineTo(hx + 1, hy - 6); ctx.closePath(); ctx.fill();

    // Royal 8-point branching antlers catching luminous golden dawn fire!
    ctx.strokeStyle = rim ? 'rgb(255,248,214)' : 'rgb(232,202,150)';
    ctx.lineWidth = rim ? 3.2 : 2.6;
    const ax = hx - 2, ay = hy - 5;
    const antler = (dir) => {
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.quadraticCurveTo(ax + dir * 10, ay - 16, ax + dir * 24, ay - 26);
      ctx.moveTo(ax + dir * 8, ay - 11); ctx.lineTo(ax + dir * 18, ay - 12);
      ctx.moveTo(ax + dir * 14, ay - 18); ctx.lineTo(ax + dir * 15, ay - 32);
      ctx.moveTo(ax + dir * 19, ay - 22); ctx.lineTo(ax + dir * 29, ay - 22);
      ctx.stroke();
    };
    antler(1);
    antler(-0.55);
    if (!rim) {
      // Bright eye spark & cream belly rim
      ctx.fillStyle = 'rgb(255,250,226)';
      ctx.beginPath(); ctx.arc(hx + 6, hy + 1, 2.1, 0, PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(246,216,164,0.65)';
      ctx.beginPath(); ctx.ellipse(72, 88, 22, 4, 0, 0, PI * 2); ctx.fill();
    }
    ctx.restore();
  };
  drawBody(2.6, -1.2, true);
  drawBody(0, 0, false);
  ctx.restore();
}

function paintFox(ctx, w, h, tailUp) {
  const sx = w / 120, sy = h / 78;
  ctx.save();
  ctx.scale(sx, sy);
  const drawFox = (ox, oy, rim) => {
    ctx.save();
    ctx.translate(ox, oy);
    const fur = rim ? 'rgb(255,210,136)' : (() => {
      const g = ctx.createLinearGradient(16, 16, 108, 70);
      g.addColorStop(0, 'rgb(246,128,48)');
      g.addColorStop(0.6, 'rgb(198,84,32)');
      g.addColorStop(1, 'rgb(122,48,22)');
      return g;
    })();
    ctx.fillStyle = fur;
    // Lush curved bushy tail sweeping right
    const ty = tailUp ? 20 : 28;
    ctx.beginPath();
    ctx.moveTo(74, 58);
    ctx.quadraticCurveTo(106, 62, 110, ty + 8);
    ctx.quadraticCurveTo(114, ty - 8, 96, ty + 2);
    ctx.quadraticCurveTo(84, 34, 68, 48);
    ctx.closePath();
    ctx.fill();
    if (!rim) {
      // Iconic snow-white brush tail tip
      ctx.fillStyle = 'rgb(255,248,236)';
      ctx.beginPath(); ctx.ellipse(104, ty + 3, 9, 6.5, -0.4, 0, PI * 2); ctx.fill();
      ctx.fillStyle = fur;
    }
    // Seated sculpted body + haunch
    ctx.beginPath();
    ctx.ellipse(58, 52, 24, 16, -0.15, 0, PI * 2);
    ctx.fill();
    // Slender dark front & back paws resting on boulder
    ctx.fillStyle = rim ? 'rgb(255,204,132)' : 'rgb(52,32,26)';
    ctx.fillRect(36, 56, 6, 18);
    ctx.fillRect(48, 58, 6, 16);
    ctx.fillRect(66, 58, 7, 16);
    // Pointed vulpine head facing left + upright ears
    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.moveTo(10, 36); // sharp snout
    ctx.lineTo(28, 22);
    ctx.lineTo(44, 28);
    ctx.lineTo(44, 44);
    ctx.quadraticCurveTo(28, 46, 10, 36);
    ctx.closePath();
    ctx.fill();
    // Two alert ears
    ctx.beginPath();
    ctx.moveTo(26, 24); ctx.lineTo(22, 6); ctx.lineTo(35, 20); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(34, 24); ctx.lineTo(39, 8); ctx.lineTo(44, 24); ctx.closePath(); ctx.fill();
    if (!rim) {
      // Snowy cream throat/chest & cheek ruff + dark ear tips & eye
      ctx.fillStyle = 'rgb(252,240,220)';
      ctx.beginPath(); ctx.ellipse(37, 48, 9, 11, 0.15, 0, PI * 2); ctx.fill();
      ctx.fillStyle = 'rgb(30,20,18)';
      ctx.beginPath(); ctx.arc(11, 36, 2.3, 0, PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(27, 30, 2.2, 0, PI * 2); ctx.fill();
    }
    ctx.restore();
  };
  drawFox(2.4, -1.2, true);
  drawFox(0, 0, false);
  ctx.restore();
}

function paintRabbit(ctx, w, h, hopping) {
  const sx = w / 72, sy = h / 60;
  ctx.save();
  ctx.scale(sx, sy);
  const lift = hopping ? -6 : 0;
  const drawR = (ox, oy, rim) => {
    ctx.save();
    ctx.translate(ox, oy + lift);
    const fill = rim ? 'rgb(255,212,138)' : (() => {
      const g = ctx.createLinearGradient(12, 16, 62, 54);
      g.addColorStop(0, 'rgb(190,174,154)');
      g.addColorStop(0.65, 'rgb(232,218,196)');
      g.addColorStop(1, 'rgb(255,224,174)'); // campfire glow on right flank!
      return g;
    })();
    ctx.fillStyle = fill;
    // Plump haunch & body
    ctx.beginPath();
    ctx.ellipse(32, 40, 17, 13, hopping ? -0.25 : 0.1, 0, PI * 2);
    ctx.fill();
    // Fluffy white cotton tail on left
    ctx.fillStyle = rim ? 'rgb(255,232,172)' : 'rgb(255,252,244)';
    ctx.beginPath(); ctx.arc(14, 42, 6.5, 0, PI * 2); ctx.fill();
    ctx.fillStyle = fill;
    // Rounded head facing right + tall curved ears
    ctx.beginPath(); ctx.ellipse(49, 32, 11, 9, 0.1, 0, PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(41, 14, 4.2, 13, -0.3, 0, PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(48, 13, 3.8, 12, -0.1, 0, PI * 2); ctx.fill();
    // Paws
    ctx.beginPath(); ctx.ellipse(26, 52, 9, 4, hopping ? 0.35 : 0, 0, PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(48, 49, 6, 3.6, hopping ? -0.4 : 0, 0, PI * 2); ctx.fill();
    if (!rim) {
      ctx.fillStyle = 'rgb(28,20,18)';
      ctx.beginPath(); ctx.arc(53, 30, 2.1, 0, PI * 2); ctx.fill();
    }
    ctx.restore();
  };
  drawR(2.2, -0.8, true);
  drawR(0, 0, false);
  ctx.restore();
}

function paintSkiff(ctx, w, h) {
  const sx = w / 150, sy = h / 72;
  ctx.save();
  ctx.scale(sx, sy);
  // Crooked lakeside timber pier on left
  ctx.fillStyle = 'rgb(96,68,48)';
  ctx.fillRect(4, 24, 62, 7);
  ctx.fillStyle = 'rgb(168,124,84)';
  ctx.fillRect(4, 23, 62, 2);
  ctx.fillStyle = 'rgb(64,46,34)';
  for (const px of [12, 34, 56]) ctx.fillRect(px, 24, 5, 24);
  // Curved wooden rowboat moored beside pier
  const hg = ctx.createLinearGradient(68, 36, 138, 62);
  hg.addColorStop(0, 'rgb(112,74,46)');
  hg.addColorStop(0.5, 'rgb(164,112,68)');
  hg.addColorStop(1, 'rgb(232,172,110)');
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.moveTo(68, 44);
  ctx.quadraticCurveTo(104, 46, 140, 42);
  ctx.lineTo(130, 58);
  ctx.quadraticCurveTo(102, 62, 76, 58);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgb(246,204,136)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(68, 44); ctx.quadraticCurveTo(104, 46, 140, 42); ctx.stroke();
  // Curved prow iron hook + glowing amber bow lantern!
  ctx.strokeStyle = 'rgb(60,54,58)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(132, 43); ctx.quadraticCurveTo(138, 24, 128, 20); ctx.stroke();
  const lg = ctx.createRadialGradient(126, 25, 1, 126, 25, 22);
  lg.addColorStop(0, 'rgba(255,244,174,1)');
  lg.addColorStop(0.4, 'rgba(255,180,76,0.65)');
  lg.addColorStop(1, 'rgba(255,140,40,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(102, 2, 48, 48);
  ctx.fillStyle = 'rgb(255,250,206)';
  ctx.beginPath(); ctx.arc(126, 25, 4.2, 0, PI * 2); ctx.fill();
  ctx.restore();
}

function paintEagle(ctx, w, h, phase) {
  const sx = w / 110, sy = h / 48;
  ctx.save();
  ctx.scale(sx, sy);
  // Graceful gull-wing arch in all 3 phases so the bird silhouette reads unmistakably
  const tipY = phase === 0 ? 6 : phase === 2 ? 40 : 15;
  const elbowY = phase === 0 ? 11 : phase === 2 ? 26 : 13;
  for (const rim of [true, false]) {
    ctx.save();
    if (rim) ctx.translate(2.0, -1.6);
    ctx.fillStyle = rim ? 'rgb(255,224,152)' : 'rgb(38,26,36)';
    ctx.beginPath();
    ctx.moveTo(55, 22);
    ctx.quadraticCurveTo(34, elbowY - 7, 4, tipY);
    ctx.quadraticCurveTo(28, elbowY + 8, 48, 28);
    ctx.lineTo(55, 36);
    ctx.lineTo(62, 28);
    ctx.quadraticCurveTo(82, elbowY + 8, 106, tipY);
    ctx.quadraticCurveTo(76, elbowY - 7, 55, 22);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Layer builders & offscreen ASCII sprite baking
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

function pixelLayer(fn, width, height, pad, fs, opts, weight, dpr, SX = 2, SY = 3) {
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

function paintLayer(painter, width, height, pad, fs, opts, weight, dpr, SX = 2, SY = 3) {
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
  { u0: 0.61, v: 0.145, w: 0.17, h: 0.068, speed: 0.0021, warm: 0.56, seed: 11 },
  { u0: 0.87, v: 0.195, w: 0.2, h: 0.082, speed: 0.0026, warm: 0.92, seed: 23 },
  { u0: 0.24, v: 0.245, w: 0.22, h: 0.072, speed: 0.0038, warm: 0.44, seed: 37 },
  { u0: 0.55, v: 0.265, w: 0.15, h: 0.058, speed: 0.0046, warm: 0.86, seed: 41 },
  { u0: 0.97, v: 0.285, w: 0.18, h: 0.068, speed: 0.0042, warm: 1.0, seed: 53 },
  { u0: 0.73, v: 0.085, w: 0.12, h: 0.034, speed: 0.0016, warm: 0.32, seed: 67 },
];
const WATER_BANDS = [
  { f0: 0, f1: 0.28, fs: 6.0, amp: 1.0 },
  { f0: 0.28, f1: 0.6, fs: 7.5, amp: 2.0 },
  { f0: 0.6, f1: 1, fs: 9.2, amp: 3.2 },
];
const CRANES = Array.from({ length: 11 }, (_, i) => ({ rank: i ? ceil(i / 2) : 0, side: i ? (i % 2 ? -1 : 1) : 0, phase: i * 0.58 }));
const FIREFLIES = Array.from({ length: 64 }, (_, i) => ({
  u0: 0.36 + hash(i * 7.13) * 0.62,
  v0: 0.67 + hash(i * 3.91) * 0.31,
  speed: 0.007 + hash(i * 2.57) * 0.015,
  sway: 0.009 + hash(i * 6.07) * 0.019,
  phase: hash(i * 8.43) * 6.28,
  size: i % 6 === 0 ? 13.5 : i % 2 ? 9.5 : 6.8,
  warm: i % 4 === 0,
}));
const POLLEN = Array.from({ length: 48 }, (_, i) => ({
  u0: 0.48 + hash(i * 5.21) * 0.5,
  v0: 0.22 + hash(i * 8.17) * 0.46,
  speed: 0.006 + hash(i * 3.41) * 0.008,
  phase: hash(i * 4.93) * 6.28,
}));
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
function smallSprite(ctx, batch, x0, y0, cw, ch, lines, colorFn) {
  for (let dy = 0; dy < lines.length; dy++) {
    for (let dx = 0; dx < lines[dy].length; dx++) {
      const c = lines[dy][dx];
      if (c === ' ') continue;
      batch.add(colorFn(dx, dy, c), x0 + (dx + 0.5) * cw, y0 + dy * ch, c);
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
    const s = H / 800;

    // 6 finely graded ASCII font scales (5.5px -> 6px -> 6.5px -> 8.5px -> 13px) — ALL pure symbolic RAMP!
    const sky = pixelLayer((x, y) => skyPixel(x, y, W, H), width, hy + 6, pad, 5.5, { edges: false, bg: 0.84, fg: 1.18, lift: 18, gamma: 0.82, gain: 1.24 }, '400', dpr);
    const far = pixelLayer((x, y) => farPixel(x, y, W, H), width, H * 0.66, pad, 6.0, { edge: 0.16, bg: 0.56 }, '400', dpr);
    const peaks = pixelLayer((x, y) => peakPixel(x, y, W, H), width, H * 0.66, pad, 6.5, { edge: 0.13, bg: 0.5, gain: 1.14 }, '500', dpr);
    const mid = paintLayer(c => paintMid(c, W, H, pad), width, H * 0.7, pad, 6.8, { edge: 0.14, bg: 0.48, gain: 1.18 }, '600', dpr);
    const fore = paintLayer(c => paintFore(c, W, H, pad), width, H, pad, 8.5, { edge: 0.14, bg: 0.44, gain: 1.16 }, '700', dpr);
    const frame = paintLayer(c => paintFrame(c, W, H, pad), width, H, pad, 13.0, { edge: 0.11, bg: 0.34, minAlpha: 0.12 }, '700', dpr);

    // Pre-converted painted->ASCII wildlife & skiff sprites (6.5px–7px fine detail!)
    const sprOpt = { edge: 0.13, bg: 0.52, bgAlpha: 0.92, fg: 1.35, lift: 16, minAlpha: 0.16, gain: 1.14 };
    const stagW = round(160 * s), stagH = round(135 * s);
    const stagFrames = [
      paintLayer(c => paintStag(c, stagW, stagH, false), stagW, stagH, 0, 6.5, sprOpt, '700', dpr, 2, 3),
      paintLayer(c => paintStag(c, stagW, stagH, true), stagW, stagH, 0, 6.5, sprOpt, '700', dpr, 2, 3),
    ];
    const foxW = round(120 * s), foxH = round(78 * s);
    const foxFrames = [
      paintLayer(c => paintFox(c, foxW, foxH, false), foxW, foxH, 0, 6.5, sprOpt, '700', dpr, 2, 3),
      paintLayer(c => paintFox(c, foxW, foxH, true), foxW, foxH, 0, 6.5, sprOpt, '700', dpr, 2, 3),
    ];
    const rabW = round(72 * s), rabH = round(60 * s);
    const rabFrames = [
      paintLayer(c => paintRabbit(c, rabW, rabH, false), rabW, rabH, 0, 6.5, sprOpt, '700', dpr, 2, 3),
      paintLayer(c => paintRabbit(c, rabW, rabH, true), rabW, rabH, 0, 6.5, sprOpt, '700', dpr, 2, 3),
    ];
    const skiffW = round(150 * s), skiffH = round(72 * s);
    const skiffSprite = paintLayer(c => paintSkiff(c, skiffW, skiffH), skiffW, skiffH, 0, 7.0, { ...sprOpt, bgAlpha: 0.8 }, '700', dpr, 2, 3);
    const eagleW = round(110 * s), eagleH = round(48 * s);
    const eagleFrames = [0, 1, 2].map(p => paintLayer(c => paintEagle(c, eagleW, eagleH, p), eagleW, eagleH, 0, 6.5, { ...sprOpt, bgAlpha: 0.55 }, '700', dpr, 2, 3));

    const mistFn = (cy, hgt, warm) => (x, y) => {
      const prof = exp(-(((y - cy) / (hgt * 0.32)) ** 2));
      const a = prof * smoothstep(0.35, 0.72, fbm(x * 0.006, y * 0.05 + cy)) * 0.82;
      if (a < 0.02) return null;
      const near = exp(-(((x / W - SUN.u) / 0.2) ** 2));
      const c = mixArr([128, 118, 158], [248, 190, 142], near * warm);
      return [c[0], c[1], c[2], a];
    };
    const mistA = pixelLayer(mistFn(H * 0.04, H * 0.08, 0.85), width, H * 0.08, pad, 6.5, { edges: false, bg: 0.5, bgAlpha: 0.68, minAlpha: 0.05 }, '400', dpr);
    const mistB = pixelLayer(mistFn(H * 0.035, H * 0.07, 0.62), width, H * 0.07, pad, 7.0, { edges: false, bg: 0.5, bgAlpha: 0.62, minAlpha: 0.05 }, '400', dpr);
    const clouds = CLOUDS.map(c => {
      const cwPx = c.w * W, chPx = c.h * H;
      return { ...c, layer: paintLayer(x => paintCloud(x, cwPx, chPx, c.warm, c.seed), cwPx, chPx, 0, 6.2, { edges: false, bg: 0.55, bgAlpha: 0.85, minAlpha: 0.06, gain: 1.15 }, '500', dpr) };
    });

    // Mirror source for the lake (pre-ASCII painted composite of sky + peaks + citadel + waterfall!)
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
    const stars = STARS.map(st => {
      const x = st.u * W, y = st.v * hy;
      const c = skyPixel(x, y, W, H);
      const lum = (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
      const moonD = hypot(x - W * MOON.u, y - H * MOON.v) / max(14, H * 0.035);
      return { ...st, x, y, vis: moonD < 1.65 ? 0 : 1 - smoothstep(0.12, 0.34, lum) };
    }).filter(st => st.vis > 0.05);

    L = { sky, far, peaks, mid, fore, frame, mistA, mistB, clouds, water, stars, stagFrames, foxFrames, rabFrames, skiffSprite, eagleFrames };
  };

  const blit = (layer, ox, oy) => {
    const x = round((ox - layer.pad) * dpr) / dpr, y = round(oy * dpr) / dpr;
    ctx.drawImage(layer.canvas, x, y, layer.w, layer.h);
  };

  const drawWater = (band, t, ox, oy) => {
    const { cols, rows, bw, data, out } = band;
    const sunX = W * SUN.u, beaconX = W * CASTLE_U, fallX = W * FALL_U;
    const step = floor(t * 7);
    const xStart = max(0, floor((cropX - ox + pad - 40) / band.cw)), xEnd = min(cols, ceil((cropX - ox + pad + viewW + 40) / band.cw));
    for (let r = 0; r < rows; r++) {
      const depth = band.f0 + ((r + 0.5) / rows) * (band.f1 - band.f0);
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
        const sd = abs(xw - sunX) / (W * (0.024 + depth * 0.052));
        if (sd < 1 && hash2(c * 1.7, r * 3.1 + step) > 0.36 + sd * 0.45) {
          const k = (1 - sd) * 0.92;
          cr = lerp(cr, 255, k); cg = lerp(cg, 230, k); cb = lerp(cb, 158, k);
        }
        const bd = abs(xw - beaconX) / (W * (0.008 + depth * 0.017));
        if (bd < 1 && hash2(c * 2.3, r * 1.9 + step) > 0.44 + bd * 0.4) {
          const k = (1 - bd) * 0.78;
          cr = lerp(cr, 255, k); cg = lerp(cg, 174, k); cb = lerp(cb, 88, k);
        }
        // Subtle foaming shimmer below the plunging waterfall
        const fd = abs(xw - fallX) / (W * (0.012 + depth * 0.016));
        if (fd < 1 && depth < 0.35 && hash2(c * 3.1, r * 2.7 + step) > 0.42 + fd * 0.4) {
          const k = (1 - fd) * (1 - depth / 0.35) * 0.72;
          cr = lerp(cr, 234, k); cg = lerp(cg, 240, k); cb = lerp(cb, 252, k);
        }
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
    const sc = H / 800;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, viewW, viewH);
    ctx.translate(-cropX, 0);
    const off = k => -px * k - drift * k / 40;

    // 1. Sky + twinkling stars + occasional shooting star
    blit(L.sky, off(4), -py * 2);
    const sb = glyphBatch();
    for (const s of L.stars) {
      const pulse = 0.5 + 0.5 * sin(t * s.speed + s.phase);
      if (pulse < 0.3) continue;
      sb.add(colorStr(s.tint[0], s.tint[1], s.tint[2], pulse * s.vis), s.x + off(4), s.y - py * 2, s.tier === 3 ? (pulse > 0.75 ? '*' : '+') : s.tier === 2 ? '+' : '.');
    }
    const shoot = t % 13;
    if (shoot < 1.3) {
      const p = shoot / 1.3;
      for (let i = 0; i < 14; i++) {
        const a = (1 - i / 14) * sin(p * PI);
        if (a > 0.06) sb.add(colorStr(255, 246, 210, a), W * (0.36 + p * 0.22) - i * 7, H * (0.03 + p * 0.12) - i * 3.8, i === 0 ? '*' : i < 5 ? '=' : '-');
      }
    }
    sb.flush(ctx, 6.0, '400');

    // 2. Back clouds -> far range -> front clouds -> sculpted Dolomites spires -> valley mist
    const cloudBack = L.clouds.filter(c => c.v < 0.19), cloudFront = L.clouds.filter(c => c.v >= 0.19);
    const drawClouds = list => {
      for (const c of list) {
        const span = W + c.layer.w + 2 * pad;
        const x = ((c.u0 * W + t * c.speed * W + pad) % span + span) % span - c.layer.w - pad + off(c.v < 0.19 ? 6 : 9);
        blit(c.layer, x, c.v * H - c.layer.h * 0.5 - py * 3);
      }
    };
    drawClouds(cloudBack);
    blit(L.far, off(10), -py * 4);
    drawClouds(cloudFront);
    blit(L.peaks, off(16), -py * 6);
    blit(L.mistA, off(20) + sin(t * 0.11) * 40, H * 0.5 - py * 7);

    // 3. Crane V-flock & painted->ASCII gliding Eagle!
    const bb = glyphBatch();
    const lead = ((0.36 + t * 0.011) % 1.3) - 0.15;
    for (const c of CRANES) {
      const bx = (lead - c.rank * 0.014) * W + off(18);
      const by = (0.24 + c.side * c.rank * 0.011 + sin(t * 1.2 + c.phase) * 0.004) * H - py * 5;
      const flap = sin(t * 4.4 + c.phase);
      bb.add('rgb(44,32,48)', bx, by, flap > 0.3 ? 'v' : flap < -0.3 ? '^' : '-');
      bb.add('rgb(44,32,48)', bx - 4.5, by - (flap > 0 ? 1.5 : 0), flap > 0 ? '\\' : '-');
      bb.add('rgb(44,32,48)', bx + 4.5, by - (flap > 0 ? 1.5 : 0), flap > 0 ? '/' : '-');
    }
    for (const m of POLLEN) {
      const mx = ((m.u0 + t * m.speed * 0.45) % 0.5 + 0.48) * W + off(14);
      const my = (m.v0 + sin(t * 0.6 + m.phase) * 0.014) * H - py * 4;
      if (sin(t * 1.8 + m.phase) > 0.28) bb.add(colorStr(255, 226, 156, 0.72), mx, my, '.');
    }
    bb.flush(ctx, 7.0);
    const ef = sin(t * 2.4);
    const eagleSpr = L.eagleFrames[ef > 0.35 ? 0 : ef < -0.35 ? 2 : 1];
    blit(eagleSpr, W * (0.62 + sin(t * 0.15) * 0.08) + off(22) - eagleSpr.w * 0.5, H * (0.295 + cos(t * 0.21) * 0.02) - py * 7 - eagleSpr.h * 0.5);

    // 4. Midground Citadel + Village + Viaduct + Live Waterfall Foam, Banners & Beacon Flame!
    const midOx = off(26), midOy = -py * 9;
    blit(L.mid, midOx, midOy);
    const info = L.mid.info, s = info.s;
    const fx = glyphBatch();
    // Animated plunging waterfall spray droplets & mist shimmer
    for (let i = 0; i < 24; i++) {
      const p = (t * 0.95 + hash(i * 5.7)) % 1;
      const wx = info.fallX + midOx + (hash(i * 9.3) - 0.5) * 10 * s;
      const wy = lerp(info.fallTop, info.fallBot, p) + midOy;
      fx.add(colorStr(236, 244, 255, 0.85 - p * 0.2), wx, wy, p > 0.82 ? '~' : i % 2 ? '|' : ':');
    }
    const wave = sin(t * 4.5);
    const flag = wave > 0.3 ? '~=~>' : wave < -0.3 ? '=~~>' : '==~>';
    for (const [[bx0, by0], col] of [[info.bannerL, 'rgb(238,112,88)'], [info.bannerR, 'rgb(248,204,106)']]) {
      fx.add('rgb(234,226,214)', bx0 + midOx, by0 + midOy, '|');
      for (let i = 0; i < flag.length; i++) fx.add(col, bx0 + midOx + (i + 1) * 4.5, by0 + midOy + 1, flag[i]);
    }
    const bx = info.beaconX + midOx, by = info.beaconY + midOy;
    const halo = ctx.createRadialGradient(bx, by, 1, bx, by, 50 * s + sin(t * 9) * 3.5);
    halo.addColorStop(0, 'rgba(255,218,124,0.74)');
    halo.addColorStop(0.45, 'rgba(255,132,46,0.24)');
    halo.addColorStop(1, 'rgba(255,100,40,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(bx - 64, by - 64, 128, 128);
    smallSprite(ctx, fx, bx - 6.8, by - 24, 4.5, 8.0, FLAME[floor(t * 9) % 3], (dx, dy) => (dy === 2 ? 'rgb(255,252,218)' : dy === 1 ? 'rgb(255,186,76)' : 'rgb(255,128,48)'));
    for (let i = 1; i <= 12; i++) {
      const sx = bx + sin(t * 1.1 + i * 0.7) * (3 + i * 2.2) + i * 4.2;
      fx.add(colorStr(lerp(238, 94, i / 12), lerp(180, 86, i / 12), lerp(122, 124, i / 12), 0.85 - i * 0.05), sx, by - 24 - i * 7.8, i < 4 ? ')' : i % 2 ? '~' : '.');
    }
    fx.flush(ctx, 7.8);
    blit(L.mistB, off(30) - sin(t * 0.09) * 50, H * 0.575 - py * 10);

    // 5. Perspective Mirror-Reflected Alpine Lake + Painted Lantern Skiff & Ripples!
    const lakeOx = off(30), lakeOy = -py * 10;
    for (const band of L.water) drawWater(band, t, lakeOx, lakeOy);
    const boatX = W * 0.505 + lakeOx, boatY = H * HORIZON + H * 0.014 + sin(t * 1.7) * 2.2 + lakeOy;
    blit(L.skiffSprite, boatX - L.skiffSprite.w * 0.5, boatY - L.skiffSprite.h * 0.3);
    const kb = glyphBatch();
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.3 + i * 0.37) % 1;
      const rx = W * (0.47 + i * 0.14) + lakeOx, ry = H * HORIZON + H * (0.032 + i * 0.036) + lakeOy;
      if (p < 0.85) { kb.add(colorStr(192, 228, 248, 1 - p), rx - p * 36, ry, '('); kb.add(colorStr(192, 228, 248, 1 - p), rx + p * 36, ry, ')'); }
    }
    kb.flush(ctx, 8.5);

    // 6. Lush 8.5px Foreground Meadow, Oak, Campfire + Painted->ASCII Stag, Fox & Rabbit!
    const foreOx = off(48), foreOy = -py * 14;
    blit(L.fore, foreOx, foreOy);
    const fi = L.fore.info;
    const fX = fi.fireX + foreOx, fY = fi.fireY + foreOy;
    const glow = ctx.createRadialGradient(fX, fY - 8, 2, fX, fY - 8, 76 + sin(t * 9) * 6);
    glow.addColorStop(0, 'rgba(255,194,92,0.44)');
    glow.addColorStop(1, 'rgba(255,120,40,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(fX - 84, fY - 92, 168, 168);
    const ab = glyphBatch();
    smallSprite(ctx, ab, fX - 9, fY - 26, 5.8, 9.5, FLAME[floor(t * 10) % 3], (dx, dy) => (dy === 2 ? 'rgb(255,252,218)' : dy === 1 ? 'rgb(255,180,72)' : 'rgb(255,124,44)'));
    for (let i = 0; i < 8; i++) {
      const ep = (t * 0.7 + i * 0.14) % 1;
      ab.add(colorStr(255, lerp(228, 96, ep), lerp(130, 40, ep), 1 - ep * 0.8), fX + sin(t * 3.1 + i * 2) * 13, fY - 26 - ep * 74, ep > 0.6 ? '.' : '*');
    }
    ab.flush(ctx, 9.5);

    // Painted-to-ASCII Hero Wildlife (6.5px fine engraving detail, gently animated!)
    const stagSpr = L.stagFrames[sin(t * 0.42) > -0.35 ? 0 : 1];
    const stagX = W * (0.605 + sin(t * 0.07) * 0.01) + foreOx;
    const stagY = foreTop(W * 0.605, W, H) + foreOy + 6 * sc;
    blit(stagSpr, stagX - stagSpr.w * 0.5, stagY - stagSpr.h + 4 * sc);

    const foxSpr = L.foxFrames[sin(t * 2.1) > 0.3 ? 1 : 0];
    blit(foxSpr, fi.rockX + foreOx - foxSpr.w * 0.52, fi.rockY + foreOy - foxSpr.h + 9 * sc);

    const hopWave = Math.pow(max(0, sin(t * 3.6)), 4);
    const rabSpr = L.rabFrames[hopWave > 0.28 ? 1 : 0];
    const rabX = W * (0.44 + (sin(t * 0.26) * 0.5 + 0.5) * 0.018) + foreOx;
    const rabY = foreTop(W * 0.445, W, H) + 56 * sc + foreOy - hopWave * 12 * sc;
    blit(rabSpr, rabX - rabSpr.w * 0.5, rabY - rabSpr.h + 5 * sc);

    // 7. Bold 13px Foreground Framing Blades & Multi-Scale Glowing Fireflies
    blit(L.frame, off(80), -py * 22);

    const p1 = glyphBatch(), p2 = glyphBatch(), p3 = glyphBatch();
    for (const f of FIREFLIES) {
      const glowA = 0.5 + 0.5 * sin(t * 2.8 + f.phase * 2);
      if (glowA < 0.34) continue;
      const x = (f.u0 + sin(t * 1.1 + f.phase) * f.sway) * W + off(f.size * 4.2);
      const y = (f.v0 - ((t * f.speed + f.phase * 0.04) % 0.36)) * H - py * f.size;
      const col = f.warm ? colorStr(255, 172, 82, glowA) : colorStr(248, 246, 150, glowA);
      const ch = glowA > 0.78 ? '*' : '.';
      if (f.size > 11) {
        const g = ctx.createRadialGradient(x, y + 6, 1, x, y + 6, 15);
        g.addColorStop(0, f.warm ? 'rgba(255,172,82,0.32)' : 'rgba(248,246,150,0.32)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - 15, y - 9, 30, 30);
        p3.add(col, x, y, ch);
      } else (f.size > 8 ? p2 : p1).add(col, x, y, ch);
    }
    p1.flush(ctx, 6.8);
    p2.flush(ctx, 9.5);
    p3.flush(ctx, 13.5);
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
