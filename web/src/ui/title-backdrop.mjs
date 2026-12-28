// Multi-scale parallax colored-ASCII landscape for the Kavok World title screen.
// Uses 6 distinct ASCII font scales (6px sky -> 7.5px peaks -> 8.5/9px citadel -> 7.5..11px lake ->
// 10.5px meadow/oak/animals -> 14.5px foreground framing & bokeh fireflies) with offscreen cached
// static layers for silky animation and crisp aerial perspective.
// Pure printable ASCII (0x20..0x7E), deterministic, zero external dependencies.

const { sin, cos, floor, ceil, max, min, abs, round, hypot, PI } = Math;
const FONT_FAMILY = '"Cascadia Mono", Consolas, "DejaVu Sans Mono", Menlo, monospace';
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const lerp = (a, b, t) => a + (b - a) * t;
const powPos = (v, e) => (v > 0 ? v ** e : 0);
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0 || 1), 0, 1);
  return t * t * (3 - 2 * t);
};
const hash = n => {
  const x = sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - floor(x);
};
const hash2 = (x, y) => hash(x * 1.37 + y * 13.73);
const vnoise = (x, y) => {
  const ix = floor(x), iy = floor(y);
  const fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy), b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1);
  return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
};
const fbm = (x, y) => vnoise(x, y) * 0.55 + vnoise(x * 2.03 + 11.4, y * 2.01 + 7.2) * 0.30 + vnoise(x * 4.1 + 23.1, y * 3.9 + 19.7) * 0.15;

// Quantized RGB helper so Canvas batching merges tight color runs
const rgb = (r, g, b, a = 1) => {
  const qr = (clamp(round(r), 0, 255) & 248);
  const qg = (clamp(round(g), 0, 255) & 248);
  const qb = (clamp(round(b), 0, 255) & 248);
  return a < 0.99 ? `rgba(${qr},${qg},${qb},${a.toFixed(2)})` : `rgb(${qr},${qg},${qb})`;
};
const mixArr = (c0, c1, t) => {
  const k = clamp(t, 0, 1);
  return [lerp(c0[0], c1[0], k), lerp(c0[1], c1[1], k), lerp(c0[2], c1[2], k)];
};
const mix = (c0, c1, t, a = 1) => {
  const k = clamp(t, 0, 1);
  return rgb(lerp(c0[0], c1[0], k), lerp(c0[1], c1[1], k), lerp(c0[2], c1[2], k), a);
};
const hexToArr = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

// 8-stop twilight-to-golden-dawn sky palette
const SKY_STOPS = [
  [0.00, [4, 8, 20]],
  [0.18, [10, 16, 40]],
  [0.36, [24, 24, 58]],
  [0.54, [56, 36, 68]],
  [0.70, [108, 52, 74]],
  [0.83, [172, 86, 72]],
  [0.93, [224, 136, 82]],
  [1.00, [252, 188, 114]],
];
function skyArr(u) {
  const t = clamp(u, 0, 1);
  for (let i = 1; i < SKY_STOPS.length; i++) {
    const [u1, c1] = SKY_STOPS[i];
    if (t <= u1) {
      const [u0, c0] = SKY_STOPS[i - 1];
      return mixArr(c0, c1, (t - u0) / (u1 - u0 || 1));
    }
  }
  return SKY_STOPS.at(-1)[1];
}
export function skyColor(u) {
  const c = skyArr(u);
  return rgb(c[0], c[1], c[2]);
}

// Hero alpine skyline — asymmetrical Dolomites/Matterhorn spires framing the Golden Dawn Saddle (u=0.79)
const PEAKS = [
  { u: 0.08, h: 0.25, w: 0.17, ridgeSkew: -0.025, seed: 1.1 },
  { u: 0.26, h: 0.30, w: 0.16, ridgeSkew: 0.032, seed: 2.3 },
  { u: 0.40, h: 0.26, w: 0.14, ridgeSkew: 0.030, seed: 3.7 },
  { u: 0.545, h: 0.40, w: 0.175, ridgeSkew: 0.048, seed: 5.2 }, // Grand West Cathedral Spire
  { u: 0.655, h: 0.23, w: 0.105, ridgeSkew: 0.022, seed: 6.9 }, // Castle saddle crag
  { u: 0.905, h: 0.38, w: 0.17, ridgeSkew: -0.046, seed: 8.4 }, // Grand East Sentinel Spire
  { u: 1.03, h: 0.29, w: 0.15, ridgeSkew: -0.024, seed: 9.8 },
];
const DISTANT_PEAKS = [
  { u: 0.18, h: 0.21, w: 0.22, ridgeSkew: 0.02, seed: 12.1 },
  { u: 0.46, h: 0.29, w: 0.22, ridgeSkew: 0.03, seed: 14.3 },
  { u: 0.78, h: 0.16, w: 0.16, ridgeSkew: -0.01, seed: 16.7 },
  { u: 0.97, h: 0.27, w: 0.20, ridgeSkew: -0.02, seed: 19.2 },
];

// Twinkling stars, billowing cumulus clouds, V-flock cranes, particles
const STARS = Array.from({ length: 260 }, (_, i) => ({
  u: hash(i * 1.37 + 3.1),
  v: hash(i * 2.19 + 9.4) * 0.42,
  phase: hash(i * 3.71) * 6.28,
  speed: 0.7 + hash(i * 4.13) * 1.9,
  tier: i % 18 === 0 ? 3 : i % 6 === 0 ? 2 : 1,
  tint: i % 9 === 0 ? [182, 214, 255] : i % 7 === 0 ? [255, 224, 170] : [242, 246, 255],
}));
const CLOUDS = [
  { u0: 0.61, v: 0.165, rx: 0.088, ry: 0.042, puffs: 6, speed: 0.0020, layer: 0, warm: 0.62 },
  { u0: 0.87, v: 0.205, rx: 0.092, ry: 0.046, puffs: 6, speed: 0.0025, layer: 0, warm: 0.90 },
  { u0: 0.25, v: 0.265, rx: 0.115, ry: 0.044, puffs: 7, speed: 0.0038, layer: 1, warm: 0.46 },
  { u0: 0.56, v: 0.285, rx: 0.080, ry: 0.036, puffs: 5, speed: 0.0046, layer: 1, warm: 0.84 },
  { u0: 0.95, v: 0.295, rx: 0.092, ry: 0.040, puffs: 6, speed: 0.0042, layer: 1, warm: 0.96 },
  { u0: 0.74, v: 0.105, rx: 0.068, ry: 0.020, puffs: 5, speed: 0.0016, layer: 0, warm: 0.36 },
];
const CRANES = Array.from({ length: 11 }, (_, i) => {
  const rank = i === 0 ? 0 : ceil(i / 2);
  const side = i === 0 ? 0 : (i % 2 === 0 ? 1 : -1);
  return { rank, side, phase: i * 0.58 };
});
const FIREFLIES = Array.from({ length: 56 }, (_, i) => ({
  u0: 0.34 + hash(i * 7.13) * 0.64,
  v0: 0.66 + hash(i * 3.91) * 0.32,
  speed: 0.007 + hash(i * 2.57) * 0.015,
  sway: 0.009 + hash(i * 6.07) * 0.019,
  phase: hash(i * 8.43) * 6.28,
  scale: i % 5 === 0 ? 14.5 : i % 2 === 0 ? 10.5 : 7.5,
  warm: i % 4 === 0,
}));
const MOTES = Array.from({ length: 64 }, (_, i) => ({
  u0: 0.52 + hash(i * 5.29) * 0.45,
  v0: 0.18 + hash(i * 6.41) * 0.44,
  speed: 0.004 + hash(i * 1.91) * 0.009,
  phase: hash(i * 4.77) * 6.28,
  big: i % 7 === 0,
}));

// --- HIGH-RESOLUTION PURE PRINTABLE ASCII ART ASSETS ---
const CASTLE_CITADEL = [
  '                 _|_|_|_                 ',
  '                /#######\\                ',
  '               /##/===\\##\\               ',
  '              | [|     |] |              ',
  '        /^\\   |  | [:] |  |   /^\\        ',
  '       /###\\  |  [=====]  |  /###\\       ',
  '      /#####\\_|  |  |  |  |_/#####\\      ',
  '     [_|_|_|]###|_______|###[_|_|_|]     ',
  '     |:::::|==|:::[^^]:::|==|:::::|      ',
  '     | [:] |  |   [::]   |  | [:] |      ',
  '     |:::::|__|::::::::::|__|:::::|      ',
  '   ._|::::::||::::::::::::||::::::|_.    ',
  '  [_|_|_|_|_|_|_|_|_|_|_|_|_|_|_|_|_|]   ',
  '   |###|::|###|::|####|::|###|::|###|    ',
  '   |::[:]:|:::|==|::::|==|:::|:[:]::|    ',
  '   |######|:::|  .====.  |:::|######|    ',
  '   |::::::|:::| /||||||\\ |:::|::::::|    ',
  '  /|######|:::|_|######|_|:::|######|\\   ',
  ' //|::::::|###|#|::::::|#|###|::::::|\\\\  ',
  '///|######|:::|#|######|#|:::|######|\\\\\\ ',
];
const VIADUCT_ARCHES = [
  '_______________________________',
  '  ____   ____   ____   ____    ',
  ' /    \\ /    \\ /    \\ /    \\   ',
  '|      |      |      |      |  ',
  '|      |      |      |      |  ',
  '|      |      |      |      |  ',
];
const STAG_UP = [
  '           \\_\\  \\|/  /_/ ',
  '            \\_\\__|__/_/  ',
  '             \\__\\|/__/   ',
  '               /`o\'`\\    ',
  '             ./##`---\'>  ',
  '    .-------\'######/     ',
  '  ~(################)    ',
  '    `\\####/-----\\###/    ',
  '      ||\\\\       //||    ',
  '      || \\\\     // ||    ',
];
const STAG_GRAZE = [
  '             \\_\\ / _/    ',
  '              \\_\\|/_/    ',
  '    .-------.\'###o___>   ',
  '  ~(################)/   ',
  '    `\\####/-----\\###/    ',
  '      ||\\\\       //||    ',
  '      || \\\\     // ||    ',
];
const FOX_REST = [
  '   /\\_/\\           ',
  '  /     \\     .~~~*',
  ' <=o   ` \\  ./####*',
  '   `---\'##\\_/#####/',
  '      |##########/ ',
  '      |##/---\\##|  ',
  '      //\\\\   //\\\\  ',
];
const FOX_FLICK = [
  '   /\\_/\\           ',
  '  /     \\    .~~~* ',
  ' <=o   ` \\ ./####* ',
  '   `---\'##\\_/####/ ',
  '      |##########/ ',
  '      |##/---\\##|  ',
  '      //\\\\   //\\\\  ',
];
const RABBIT_ART = [
  '   (\\(\\    ',
  '   (  \\`-. ',
  '   (   o  >',
  '  *(######)',
  '   `==`\'==`',
];
const EAGLE_UP = [
  '\\                 /',
  ' `\\.           ./\' ',
  '    `\\_ .-. _/\'    ',
  '        `v\'        ',
];
const EAGLE_MID = [
  '                   ',
  '---.__       __.---',
  '      `-._.-`      ',
  '        `v\'        ',
];
const EAGLE_DN = [
  '     .--.-.--.     ',
  '   /\'   `v\'   `\\   ',
  ' /\'             `\\ ',
  '/                 \\',
];
const SKIFF_ART = [
  '  [|]====[|]====[|]===. ',
  '   :      :      :    ) ',
  '                  *  /  ',
  '                __|_/|  ',
  '              \\__===__/ ',
];
const FERN_RIGHT = [
  '        \\  |  / ',
  '      --\\`\\|/\'--',
  '     ---\\\\\\|///-',
  '      ---\\\\|//--',
  '       --\\\\|/-- ',
  '         \\\\|//  ',
  '          \\|/   ',
  '           |    ',
];

function peakSample(u, list, base = 0.57) {
  let best = base, ridgeX = 0, bestP = null;
  for (const p of list) {
    const du = u - p.u;
    if (abs(du) > p.w) continue;
    const norm = abs(du) / p.w;
    const jag = (vnoise(u * 28 + p.seed, p.seed * 3.1) - 0.5) * 0.036
      + (vnoise(u * 74 + p.seed * 2, p.seed) - 0.5) * 0.015;
    const profile = (1 - norm ** 1.15) * p.h + jag * (1 - norm * 0.45);
    const y = base - max(0, profile);
    if (y < best) {
      best = y;
      bestP = p;
      ridgeX = du;
    }
  }
  return { y: best, peak: bestP, du: ridgeX };
}

function foreHeightAt(u) {
  return 0.785
    - sin(u * 6.2 + 0.5) * 0.022
    - cos(u * 11.4 - 0.8) * 0.011
    - (fbm(u * 15, 2.7) - 0.5) * 0.016;
}
function midHeightAt(u, baseU, castleU) {
  const baseRidge = 0.618
    - sin(u * 6.4 + 0.9) * 0.025
    - abs(sin(u * 13.2 - 0.5)) * 0.019
    - (fbm(u * 20, 4.1) - 0.5) * 0.022;
  const cragDist = abs(baseU - castleU);
  const cragLift = max(0, 1 - cragDist / 0.095) ** 1.65 * 0.068;
  return baseRidge - cragLift;
}

// Color-bucketed fast glyph drawer onto any Canvas 2D context
function createGlyphBatch() {
  const map = new Map();
  return {
    add(col, x, y, ch) {
      let arr = map.get(col);
      if (!arr) { arr = []; map.set(col, arr); }
      arr.push(x, y, ch);
    },
    flush(ctx, fontSize, align = 'center') {
      ctx.font = `bold ${fontSize}px ${FONT_FAMILY}`;
      ctx.textBaseline = 'top';
      ctx.textAlign = align;
      for (const [col, list] of map) {
        ctx.fillStyle = col;
        for (let i = 0; i < list.length; i += 3) {
          ctx.fillText(list[i + 2], list[i], list[i + 1]);
        }
      }
      map.clear();
    },
  };
}

function drawSprite(ctx, batch, x0, y0, cw, chH, lines, colorFn, bgFn) {
  for (let dy = 0; dy < lines.length; dy++) {
    const line = lines[dy];
    const py = y0 + dy * chH;
    for (let dx = 0; dx < line.length; dx++) {
      const ch = line[dx];
      if (ch === ' ') continue;
      const px = x0 + dx * cw;
      if (bgFn) {
        const bg = bgFn(dx, dy, ch, line);
        if (bg) { ctx.fillStyle = bg; ctx.fillRect(px, py, cw + 0.6, chH + 0.6); }
      }
      batch.add(typeof colorFn === 'function' ? colorFn(dx, dy, ch, line) : colorFn, px + cw * 0.5, py, ch);
    }
  }
}

function drawSpruce(ctx, batch, tx, baseY, hCells, cw, chH, swayPx, darkCol, midCol, litCol, trunkCol = '#3b291e', mistAmt = 0) {
  const trunkH = max(1, floor(hCells * 0.19));
  for (let dy = 0; dy < trunkH; dy++) {
    batch.add(mistAmt ? mix(hexToArr(trunkCol), [42, 54, 72], mistAmt) : trunkCol, tx, baseY - dy * chH, dy === 0 ? '|' : ':');
  }
  const tiers = max(3, floor(hCells * 0.42));
  for (let dy = trunkH; dy <= hCells; dy++) {
    const u = (dy - trunkH) / max(1, hCells - trunkH);
    const tierWave = abs(sin(u * tiers * PI));
    const maxW = max(0, floor((1 - u) * hCells * 0.36 + tierWave * (1 - u * 0.65) * 1.45));
    const sx = tx + swayPx * u * u;
    if (u > 0.94 || maxW === 0) {
      batch.add(mix(litCol, [242, 224, 168], 0.35 * (1 - mistAmt)), sx, baseY - dy * chH, '^');
      continue;
    }
    for (let dx = -maxW; dx <= maxW; dx++) {
      const edge = abs(dx) === maxW;
      const droop = abs(dx) > 1 && dy > trunkH && tierWave > 0.68 ? 1 : 0;
      const sun = clamp((dx / max(1, maxW)) * 0.5 + 0.5, 0, 1);
      const shade = sun * 0.72 + u * 0.28;
      let ch;
      if (dx === 0 && dy % 3 === 0 && u < 0.75) ch = '|';
      else if (edge) ch = dx < 0 ? (droop ? '/' : ',') : (droop ? '\\' : '.');
      else {
        const n = hash2(round(tx) + dx * 3, dy);
        ch = n > 0.70 ? '#' : n > 0.44 ? '%' : n > 0.22 ? '^' : '*';
      }
      let col = mixArr(darkCol, midCol, shade * 1.2);
      if (sun > 0.68 && edge) col = mixArr(col, litCol, 0.75);
      else if (sun > 0.58) col = mixArr(col, litCol, 0.38);
      if (mistAmt) col = mixArr(col, [48, 66, 82], mistAmt);
      const py = baseY - dy * chH + (droop && edge ? chH * 0.6 : 0);
      if (!mistAmt) {
        ctx.fillStyle = rgb(col[0] * 0.26, col[1] * 0.30, col[2] * 0.24, 0.9);
        ctx.fillRect(sx + (dx - 0.5) * cw, py, cw + 0.5, chH + 0.5);
      }
      batch.add(rgb(col[0], col[1], col[2]), sx + dx * cw, py, ch);
    }
  }
}

// --- MULTI-SCALE OFFSCREEN LAYER BUILDERS ---
function makeOffscreen(w, h, dpr) {
  const c = document.createElement('canvas');
  c.width = max(1, round(w * dpr));
  c.height = max(1, round(h * dpr));
  const ctx = c.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { canvas: c, ctx, w, h };
}

// Layer 0: Ultra-fine 6.5px Sky, Milky Way nebula/dust, sculpted crescent moon, radiant dawn sun & god-rays
function buildSkyLayer(worldW, worldH, padX, dpr) {
  const lw = worldW + padX * 2;
  const layer = makeOffscreen(lw, worldH, dpr);
  const { ctx } = layer;
  const horizonY = worldH * 0.58;
  const sunU = 0.79;
  const sunX = padX + worldW * sunU;
  const sunY = worldH * 0.37;
  const moonX = padX + worldW * 0.475;
  const moonY = worldH * 0.105;

  // Smooth vertical gradient + warm dawn radial atmosphere
  const grad = ctx.createLinearGradient(0, 0, 0, horizonY);
  for (const [stop, c] of SKY_STOPS) grad.addColorStop(stop, rgb(c[0], c[1], c[2]));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, lw, horizonY + 12);
  ctx.fillStyle = 'rgb(8,16,24)';
  ctx.fillRect(0, horizonY + 12, lw, worldH - horizonY);

  const sunGlow = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, worldW * 0.28);
  sunGlow.addColorStop(0.0, 'rgba(255,222,148,0.62)');
  sunGlow.addColorStop(0.32, 'rgba(244,148,84,0.34)');
  sunGlow.addColorStop(0.7, 'rgba(138,68,78,0.08)');
  sunGlow.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, lw, horizonY + 40);

  // Subtle Milky Way soft diagonal haze band
  ctx.save();
  ctx.translate(padX + worldW * 0.38, worldH * 0.16);
  ctx.rotate(0.58);
  const nebGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, worldW * 0.24);
  nebGrad.addColorStop(0, 'rgba(110,126,188,0.20)');
  nebGrad.addColorStop(0.6, 'rgba(84,92,148,0.07)');
  nebGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.scale(1.8, 0.45);
  ctx.fillStyle = nebGrad;
  ctx.beginPath(); ctx.arc(0, 0, worldW * 0.24, 0, PI * 2); ctx.fill();
  ctx.restore();

  // Ultra-fine 6.5px micro-ASCII stars, Milky Way dust, sculpted crescent moon, radiant sun & god-rays
  const cw = 3.9, chH = 6.5;
  const cols = ceil(lw / cw), rows = ceil(horizonY / chH);
  const batch = createGlyphBatch();
  const moonR = max(24, worldW * 0.025);
  const sunR = max(36, worldW * 0.036);

  for (let y = 0; y < rows; y++) {
    const py = y * chH;
    const v = py / horizonY;
    for (let x = 0; x < cols; x++) {
      const px = x * cw;
      const u = (px - padX) / worldW;

      // Delicate Milky Way micro-dust
      if (v < 0.65) {
        const band = abs((u - 0.31) - v * 0.56);
        if (band < 0.15) {
          const n = hash2(x * 1.9, y * 4.3);
          if (n > 0.945 - (1 - band / 0.15) * 0.07) {
            batch.add(mix([112, 128, 188], [228, 232, 255], v * 0.7 + n * 0.3), px, py, n > 0.975 ? ':' : '.');
          }
        }
      }

      // High-res sculpted crescent moon (razor-smooth lit arc + craters + feather halo)
      const mdOut = hypot(px - moonX, py - moonY) / moonR;
      if (mdOut < 1.55) {
        const mdIn = hypot(px - (moonX + moonR * 0.44), py - (moonY - moonR * 0.06)) / (moonR * 0.86);
        if (mdOut <= 1.0 && mdIn >= 0.96) {
          const edge = mdOut > 0.87 || mdIn < 1.06;
          const crater = fbm(px * 0.14, py * 0.14);
          const ch = edge ? ((px < moonX - moonR * 0.4) ? '(' : (py < moonY - moonR * 0.35) ? '\'' : (py > moonY + moonR * 0.35) ? '.' : ',')
            : crater > 0.62 ? '@' : crater > 0.40 ? '#' : '*';
          batch.add(edge ? '#fffce8' : crater > 0.5 ? '#f8ecc8' : '#dccba2', px, py, ch);
        } else if (mdOut > 1.0 && mdIn > 0.75 && hash2(x * 2, y * 3) > 0.78) {
          batch.add(mix([24, 30, 58], [242, 228, 186], (1.55 - mdOut) * 1.15), px, py, '.');
        }
        continue;
      }

      // Dazzling dawn sun orb & wide sweeping diagonal crepuscular god-rays
      const sd = hypot(px - sunX, py - sunY) / sunR;
      if (sd < 0.55) batch.add('#fffde8', px, py, '@');
      else if (sd < 0.88) batch.add('#ffe894', px, py, (x + y) % 2 ? '#' : '*');
      else if (sd < 1.32) batch.add('#ffc268', px, py, (x + y) % 2 ? '*' : ':');
      else if (sd < 4.8) {
        const ang = Math.atan2(py - sunY, px - sunX);
        const ray = powPos(sin(ang * 9 + 0.4), 5);
        if (ray > 0.38 && (x + y) % 2 === 0) {
          batch.add(mix([146, 76, 68], [255, 224, 146], clamp((1 - sd / 4.8) * 1.3 * ray, 0, 1)), px, py, sd < 2.2 ? ':' : '.');
        } else if (sd < 2.1 && hash2(x, y) > 0.62) {
          batch.add('#e28856', px, py, '.');
        }
      }
    }
  }
  batch.flush(ctx, 6.5);
  return layer;
}

// Layer 1: Fine 7.5px jagged snow-capped alpine spires (two overlapping atmospheric ranges!)
function buildFarPeaksLayer(worldW, worldH, padX, dpr) {
  const lw = worldW + padX * 2;
  const layer = makeOffscreen(lw, worldH, dpr);
  const { ctx } = layer;
  const cw = 4.5, chH = 7.5;
  const cols = ceil(lw / cw), rows = ceil((worldH * 0.68) / chH);
  const horizonY = worldH * 0.57;
  const sunU = 0.79;
  const batch = createGlyphBatch();

  // Back hazy mountain range
  for (let x = 0; x < cols; x++) {
    const px = x * cw;
    const u = (px - padX) / worldW;
    const s = peakSample(u, DISTANT_PEAKS, 0.565);
    const topY = s.y * worldH;
    for (let y = max(0, floor(topY / chH)); y < rows; y++) {
      const py = y * chH;
      const depth = clamp((py - topY) / (worldH * 0.16), 0, 1);
      const bg = mixArr([44, 46, 78], [76, 58, 78], depth * 0.55);
      const col = mixArr([102, 102, 144], [142, 108, 124], depth * 0.6);
      ctx.fillStyle = rgb(bg[0], bg[1], bg[2]);
      ctx.fillRect(px, py, cw + 0.5, chH + 0.5);
      const ch = py - topY < chH ? '^' : (x + y * 2) % 3 === 0 ? ':' : (x + y) % 2 ? ',' : '.';
      batch.add(rgb(col[0], col[1], col[2]), px + cw * 0.5, py, ch);
    }
  }

  // Hero snow-capped jagged alpine cathedral spires
  for (let x = 0; x < cols; x++) {
    const px = x * cw;
    const u = (px - padX) / worldW;
    const s = peakSample(u, PEAKS, 0.575);
    const slope = peakSample(u + 0.004, PEAKS, 0.575).y - peakSample(u - 0.004, PEAKS, 0.575).y;
    const topY = s.y * worldH;
    const peakCenterU = s.peak ? s.peak.u : u;
    const skew = s.peak ? s.peak.ridgeSkew : 0;
    const peakTopY = s.peak ? (0.575 - s.peak.h) * worldH : topY;
    const nearSun = clamp(1 - abs(u - sunU) / 0.26, 0, 1);

    for (let y = max(0, floor(topY / chH)); y < rows; y++) {
      const py = y * chH;
      const below = py - topY;
      const hr = clamp((py - peakTopY) / (worldH * 0.34), 0, 1);
      const spineU = peakCenterU + sin((py - peakTopY) * 0.032) * 0.009 + skew * hr;
      const faceRight = u > spineU;
      const sunlit = faceRight ? (u < sunU + 0.06 ? 1 : 0.72) : (u > sunU ? 0.55 : 0.0);
      const tex = fbm(u * 52, py * 0.048);
      const snowLine = 0.25 + (tex - 0.5) * 0.25 + (faceRight ? 0.07 : 0);
      const isSnow = hr < snowLine || below < chH * (1.2 + tex * 2.2);
      const mistFade = smoothstep(horizonY - worldH * 0.14, horizonY + worldH * 0.04, py);

      let bg, col, ch;
      if (below < chH) {
        ch = slope < -0.002 ? '/' : slope > 0.002 ? '\\' : '^';
        bg = sunlit > 0.5 ? [124, 92, 106] : [36, 48, 76];
        col = sunlit > 0.5 ? [255, 238, 198] : [192, 214, 244];
      } else if (isSnow) {
        bg = sunlit > 0.5 ? mixArr([122, 94, 110], [182, 128, 104], nearSun * 0.75) : [48, 64, 102];
        col = sunlit > 0.5 ? mixArr([238, 234, 244], [255, 238, 192], 0.45 + nearSun * 0.5) : mixArr([142, 172, 214], [226, 238, 252], 1 - hr * 1.4);
        ch = tex > 0.68 ? '#' : tex > 0.46 ? '*' : tex > 0.26 ? '%' : ':';
      } else {
        const couloir = sin((u - spineU) * 155 + py * (faceRight ? -0.055 : 0.055));
        const crag = couloir > 0.56;
        bg = sunlit > 0.5 ? mixArr([72, 54, 72], [38, 36, 52], hr) : mixArr([26, 38, 64], [14, 24, 38], hr);
        col = sunlit > 0.5 ? mixArr([182, 124, 104], [82, 66, 86], hr) : mixArr([86, 106, 144], [40, 54, 80], hr);
        ch = crag ? (faceRight ? '\\' : '/') : tex > 0.68 ? '#' : tex > 0.48 ? '%' : tex > 0.28 ? ':' : ';';
      }
      if (mistFade > 0) {
        const haze = mixArr([54, 52, 84], [206, 138, 108], nearSun * 0.66);
        bg = mixArr(bg, haze, mistFade * 0.58);
        col = mixArr(col, haze, mistFade * 0.46);
      }
      ctx.fillStyle = rgb(bg[0], bg[1], bg[2]);
      ctx.fillRect(px, py, cw + 0.5, chH + 0.5);
      batch.add(rgb(col[0], col[1], col[2]), px + cw * 0.5, py, ch);
    }
  }
  batch.flush(ctx, 7.5);
  return layer;
}

// Layer 2: Crisp 8.5px midground forested hills, drooping spruce ridge & 9px Castle Citadel + 4-arch Viaduct!
function buildMidCitadelLayer(worldW, worldH, padX, dpr) {
  const lw = worldW + padX * 2;
  const layer = makeOffscreen(lw, worldH, dpr);
  const { ctx } = layer;
  const castleU = 0.675;
  const cw = 5.1, chH = 8.8;
  const cols = ceil(lw / cw), rows = ceil((worldH * 0.68) / chH);
  const batch = createGlyphBatch();
  const ridgePxY = new Float32Array(cols);

  for (let x = 0; x < cols; x++) {
    const px = x * cw;
    const baseU = (px - padX) / worldW;
    const topNorm = midHeightAt(baseU, baseU, castleU);
    const topY = topNorm * worldH;
    ridgePxY[x] = topY;
    const cragLift = max(0, 1 - abs(baseU - castleU) / 0.095);
    for (let y = max(0, floor(topY / chH)); y < rows; y++) {
      const py = y * chH;
      const d = clamp((py - topY) / (worldH * 0.14), 0, 1);
      const isCrag = cragLift > 0.25 && d < 0.72;
      const bg = isCrag ? mixArr([42, 44, 58], [18, 24, 34], d) : mixArr([18, 40, 40], [10, 22, 26], d);
      const col = isCrag ? mixArr([112, 104, 120], [48, 54, 68], d) : mixArr([52, 96, 78], [22, 44, 40], d);
      ctx.fillStyle = rgb(bg[0], bg[1], bg[2]);
      ctx.fillRect(px, py, cw + 0.5, chH + 0.5);
      const ch = py - topY < chH ? (x % 2 ? '^' : '~') : isCrag ? ((x + y * 2) % 3 ? '#' : '/') : ((x + y * 3) % 4 ? '%' : ':');
      batch.add(rgb(col[0], col[1], col[2]), px + cw * 0.5, py, ch);
    }
  }
  // Fine micro-spruce ridge treeline
  for (let i = 0; i < 64; i++) {
    const u = i * 0.017 + hash(i * 4.3) * 0.012;
    const tx = padX + u * worldW;
    if (abs(u - castleU) < 0.088) continue;
    const idx = clamp(round(tx / cw), 0, cols - 1);
    drawSpruce(ctx, batch, tx, ridgePxY[idx] + chH * 0.6, 3 + (i % 5), cw, chH, 0, [16, 40, 38], [32, 70, 58], [94, 138, 96], '#2a201a', 0.34);
  }
  batch.flush(ctx, 8.5);

  // Grand Cliffside Castle Citadel of Clairval + 4-arch soaring stone viaduct (razor-crisp 9px!)
  const ccw = 5.4, cch = 9.4;
  const cBatch = createGlyphBatch();
  const castleX = padX + castleU * worldW;
  const castleIdx = clamp(round(castleX / cw), 0, cols - 1);
  const castleBaseY = ridgePxY[castleIdx] + 18;
  const castleTopY = castleBaseY - CASTLE_CITADEL.length * cch;

  // Solid buttressed granite cliff foundation beneath the Citadel (eliminates any floating gap!)
  const cliffTopY = castleBaseY - cch * 0.3;
  const cliffBotY = min(worldH * 0.66, castleBaseY + 72);
  for (let pyC = cliffTopY; pyC < cliffBotY; pyC += chH) {
    const tC = clamp((pyC - cliffTopY) / max(1, cliffBotY - cliffTopY), 0, 1);
    const halfW = (20.5 + tC * 9.5) * ccw;
    for (let pxC = castleX - halfW; pxC <= castleX + halfW; pxC += cw) {
      const edge = abs(pxC - castleX) > halfW - cw * 1.4;
      const rightLit = pxC > castleX + halfW * 0.35;
      const bg = rightLit ? mixArr([62, 52, 62], [24, 28, 38], tC) : mixArr([36, 40, 56], [14, 22, 30], tC);
      ctx.fillStyle = rgb(bg[0], bg[1], bg[2]);
      ctx.fillRect(pxC - cw * 0.5, pyC, cw + 0.6, chH + 0.6);
      const col = edge ? (rightLit ? '#d4a684' : '#7884a2') : rightLit ? '#8a7276' : '#505a74';
      const n = hash2(round(pxC / cw), round(pyC / chH));
      cBatch.add(col, pxC, pyC, edge ? (pxC < castleX ? '/' : '\\') : n > 0.62 ? '#' : n > 0.32 ? ':' : '/');
    }
  }
  // Slender viaduct stone piers descending cleanly down into the valley mist/forest
  const viaductBaseY = castleBaseY - 9.5 * cch;
  for (const pierCol of [0, 7, 14, 21, 28]) {
    const pxP = castleX - 50 * ccw + pierCol * ccw;
    for (let pyP = viaductBaseY + 6 * cch; pyP < min(worldH * 0.65, castleBaseY + 46); pyP += cch) {
      ctx.fillStyle = 'rgb(20,24,38)';
      ctx.fillRect(pxP, pyP, ccw + 0.6, cch + 0.6);
      cBatch.add('#646278', pxP + ccw * 0.5, pyP, '|');
    }
  }
  // 4-arch stone viaduct spanning left across misty gorge
  drawSprite(ctx, cBatch, castleX - 50 * ccw, viaductBaseY, ccw, cch, VIADUCT_ARCHES,
    (dx, dy) => (dy === 0 ? '#ccc2d6' : '#827e96'), () => 'rgb(20,24,38)');
  // Ruined west watch-pillar anchoring the viaduct down to the valley slope
  drawSprite(ctx, cBatch, castleX - 53 * ccw, castleBaseY - 12 * cch, ccw, cch,
    ['[_|_]', '|:::|', '|###|', '|:::|', '|###|', '|:::|', '|###|', '|:::|', '|###|', '|:::|'],
    (dx, dy) => (dy === 0 ? '#dcd2c6' : '#767488'), () => 'rgb(22,26,40)');

  // Citadel masonry with moonlight west rim, dawn gold east rim & glowing amber windows
  drawSprite(ctx, cBatch, castleX - 20 * ccw, castleTopY, ccw, cch, CASTLE_CITADEL, (dx, dy, ch) => {
    if (dy === 4 && dx === 20 && ch === ':') return '#ffe896';
    if (dy === 9 && (dx === 7 || dx === 20 || dx === 33) && ch === ':') return '#ffe896';
    if (dy === 14 && (dx === 7 || dx === 33) && ch === ':') return '#ffc66e';
    if (dy === 16 && dx >= 17 && dx <= 23) return '#f2a44c'; // warm portcullis hearth!
    if (dy <= 1) return '#f4cc9a';
    if (dy <= 6 && ch === '#') return dx > 20 ? '#a46b64' : '#585272';
    if (dx <= 6) return '#b0bed8'; // moonlit west stone edge
    if (dx >= 34) return '#f6ca90'; // golden dawn east edge
    const rightLit = dx > 22 ? 0.65 : dx < 12 ? 0.0 : 0.28;
    const beaconWash = max(0, 1 - dy / 11) * (1 - abs(dx - 20) / 18) * 0.52;
    const col = mixArr([88, 92, 120], [242, 190, 136], clamp(rightLit * 0.58 + beaconWash, 0, 1));
    return rgb(col[0], col[1], col[2]);
  }, (dx, dy, ch) => {
    if ((dy === 9 && (dx === 7 || dx === 20 || dx === 33)) && ch === ':') return 'rgb(138,68,26)';
    if (dy === 16 && dx >= 17 && dx <= 23) return 'rgb(80,40,20)';
    return 'rgb(24,26,42)';
  });
  cBatch.flush(ctx, 9.2);

  return { ...layer, castleU, castleBaseY, castleTopY, ccw, cch };
}

// Monumental ancient oak painted with 10px foliage core + 12.5px sunlit outer leaf highlights!
function drawHeroOakMulti(ctx, tx, baseY, scale, sway) {
  const cw = 6.0 * scale, chH = 10.2 * scale;
  const trunkH = round(16 * scale);
  const coreBatch = createGlyphBatch();
  const rimBatch = createGlyphBatch();

  // Flaring gnarled roots gripping the cliff edge
  const roots = [[-8, 1, '\\'], [-7, 1, '_'], [-6, 0, '/'], [-5, 0, '/'], [-4, 0, '|'], [-3, 0, ':'], [2, 0, ':'], [3, 0, '|'], [4, 0, '\\'], [5, 1, '\\'], [6, 1, '_'], [7, 1, '_']];
  for (const [rx, ry, rc] of roots) {
    ctx.fillStyle = 'rgba(16,16,14,0.92)';
    ctx.fillRect(tx + (rx - 0.5) * cw, baseY + ry * chH, cw + 0.6, chH + 0.6);
    coreBatch.add(rx < 0 ? '#9c7450' : '#6c4e36', tx + rx * cw, baseY + ry * chH, rc);
  }
  for (let dy = -1; dy < trunkH; dy++) {
    const flare = dy < 5 ? (5 - dy) * 0.65 : 0;
    const lean = sin(dy * 0.22) * 5 - dy * 0.55;
    const half = max(2, round(2.2 * scale + flare));
    for (let dx = -half; dx <= half; dx++) {
      const edge = abs(dx) === half;
      const ch = edge ? (dx < 0 ? '(' : ')') : (dx + dy) % 3 === 0 ? '|' : (dx * 2 + dy) % 4 === 0 ? ':' : '#';
      const litFromLeft = clamp((-dx + half) / (half * 2), 0, 1);
      const col = litFromLeft > 0.72 ? [158, 114, 76] : litFromLeft > 0.36 ? [90, 64, 44] : [38, 28, 20];
      const py = baseY - dy * chH;
      ctx.fillStyle = 'rgb(20,16,14)';
      ctx.fillRect(tx + lean + (dx - 0.5) * cw, py, cw + 0.6, chH + 0.6);
      coreBatch.add(rgb(col[0], col[1], col[2]), tx + lean + dx * cw, py, ch);
    }
  }
  // Sweeping gnarled boughs reaching left across the dawn sky
  for (let i = 0; i < round(15 * scale); i++) {
    const bx = tx - 8 - i * cw;
    const by = baseY - (trunkH - 2) * chH - (i * 0.55 + sin(i * 0.35)) * chH;
    ctx.fillStyle = 'rgb(22,20,18)'; ctx.fillRect(bx - cw * 0.5, by, cw + 0.6, chH + 0.6);
    coreBatch.add('#926a46', bx, by, i % 3 === 0 ? '=' : '/');
    coreBatch.add('#3c2b1e', bx, by + chH * 0.85, '_');
  }
  // Multi-lobe organic foliage clusters (dense 10px core + bold 12.5px sunlit outer rim!)
  const lobes = [
    { ox: -15, oy: -4, rx: 7.4, ry: 3.8 },
    { ox: -9, oy: -9, rx: 8.6, ry: 4.5 },
    { ox: -1, oy: -13, rx: 9.8, ry: 5.2 },
    { ox: 7, oy: -10, rx: 8.2, ry: 4.4 },
    { ox: 12, oy: -4, rx: 7.2, ry: 3.8 },
    { ox: -3, oy: -5, rx: 8.6, ry: 4.3 },
    { ox: 4, oy: -3, rx: 7.4, ry: 3.6 },
    { ox: -18, oy: -1, rx: 5.8, ry: 3.1 },
    { ox: -9, oy: -14, rx: 6.4, ry: 3.4 },
  ];
  const minX = floor(-25 * scale), maxX = ceil(19 * scale);
  const minY = floor(-20 * scale), maxY = ceil(4 * scale);
  const canopyBaseY = baseY - trunkH * chH;
  for (let ly = minY; ly <= maxY; ly++) {
    for (let lx = minX; lx <= maxX; lx++) {
      let best = 99;
      for (const l of lobes) {
        const d = hypot((lx - (l.ox + sway)) / l.rx, (ly - l.oy) / l.ry);
        if (d < best) best = d;
      }
      const n = fbm((tx + lx * cw) * 0.032, (canopyBaseY + ly * chH) * 0.035);
      const eff = best + (n - 0.5) * 0.52;
      if (eff > 1.04) continue;
      const litFromLeft = clamp((6 - lx) / 24, 0, 1);
      const rim = eff > 0.78 ? 1 : 0;
      const topRim = clamp(-ly / 15, 0, 0.45);
      const light = clamp(litFromLeft * 0.66 + rim * 0.30 + topRim * 0.34 + (n - 0.42) * 0.28, 0, 1);
      const px = tx + lx * cw, py = canopyBaseY + ly * chH;
      const ch = rim ? (n > 0.56 ? '"' : n > 0.34 ? '~' : '\'')
        : eff < 0.42 ? (n > 0.52 ? '@' : '#')
          : n > 0.64 ? '&' : n > 0.42 ? '%' : n > 0.22 ? '*' : '#';
      let col, bg;
      if (light > 0.80) {
        col = mixArr([152, 198, 90], [252, 222, 130], (light - 0.80) / 0.20);
        bg = eff < 0.74 ? rgb(34, 58, 30, 0.92) : null;
      } else if (light > 0.48) {
        col = mixArr([46, 98, 54], [142, 186, 90], (light - 0.48) / 0.32);
        bg = eff < 0.80 ? rgb(18, 42, 26, 0.94) : null;
      } else {
        col = mixArr([16, 38, 26], [46, 98, 54], light / 0.48);
        bg = eff < 0.84 ? rgb(10, 24, 18, 0.96) : null;
      }
      if (bg) { ctx.fillStyle = bg; ctx.fillRect(px - cw * 0.5, py, cw + 0.6, chH + 0.6); }
      if (rim && light > 0.74 && hash2(lx * 3, ly * 5) > 0.55) {
        rimBatch.add(rgb(col[0], col[1], col[2]), px, py - 1, n > 0.5 ? '*' : '"');
      } else {
        coreBatch.add(rgb(col[0], col[1], col[2]), px, py, ch);
      }
    }
  }
  // Swaying hanging moss tendrils
  for (let i = 0; i < 8; i++) {
    const mx = tx - (7 + i * 2.2) * cw + sway * 2.5;
    const my = canopyBaseY - (1 + (i % 3)) * chH;
    const len = 2 + (i % 3);
    for (let dy = 0; dy < len; dy++) {
      coreBatch.add(mix([58, 98, 58], [156, 186, 102], 1 - dy / len), mx + (dy === len - 1 ? sway * 2.2 : 0), my + dy * chH, dy % 2 ? ':' : ';');
    }
  }
  coreBatch.flush(ctx, round(10.2 * scale));
  rimBatch.flush(ctx, round(12.8 * scale));
}

// --- LIVE MULTI-SCALE RENDERER ---
export function createTitleBackdrop({ motion = () => true } = {}) {
  const canvas = document.createElement('canvas');
  canvas.className = 'title-backdrop';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');

  let viewW = 1280, viewH = 800, worldW = 1280, cropX = 0, dpr = 1;
  let padX = 56;
  let skyCache, peaksCache, midCache, reflectionSrc;
  let raf = 0, alive = true, lastTime = 0, start = 0;
  let pointerX = 0, pointerY = 0, targetX = 0, targetY = 0;

  const rebuildCaches = () => {
    viewW = window.innerWidth || 1280;
    viewH = window.innerHeight || 800;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = round(viewW * dpr);
    canvas.height = round(viewH * dpr);
    canvas.style.width = viewW + 'px';
    canvas.style.height = viewH + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Narrow portrait mobile viewports render panoramic width and frame cleanly around peaks/castle/moon
    const isNarrow = viewW < 700;
    worldW = isNarrow ? max(920, round(viewW * 2.2)) : viewW;
    cropX = isNarrow ? round((worldW - viewW) * 0.56) : 0;
    padX = 64;

    skyCache = buildSkyLayer(worldW, viewH, padX, dpr);
    peaksCache = buildFarPeaksLayer(worldW, viewH, padX, dpr);
    midCache = buildMidCitadelLayer(worldW, viewH, padX, dpr);

    // Pre-composite static reflection source (sky + peaks + citadel) for crisp blazing lake reflections!
    reflectionSrc = makeOffscreen(worldW + padX * 2, viewH, 1);
    const rctx = reflectionSrc.ctx;
    rctx.drawImage(skyCache.canvas, 0, 0, skyCache.w, skyCache.h);
    rctx.drawImage(peaksCache.canvas, 0, 0, peaksCache.w, peaksCache.h);
    rctx.drawImage(midCache.canvas, 0, 0, midCache.w, midCache.h);
  };

  const paint = (t) => {
    const H = viewH;
    const W = worldW;
    const drift = sin(t * 0.055) * 14;
    const px = clamp(pointerX, -1, 1);
    const py = clamp(pointerY, -1, 1);

    ctx.save();
    ctx.translate(-cropX, 0);

    // 1. Cached ultra-fine 6.5px Sky, Milky Way, Crescent Moon & Radiant Dawn Sun
    const skyOx = -padX - px * 6 - drift * 0.25;
    ctx.drawImage(skyCache.canvas, skyOx, -py * 3, skyCache.w, skyCache.h);

    // Live twinkling stars + occasional shooting star (6.5px!)
    const starBatch = createGlyphBatch();
    for (const s of STARS) {
      const pulse = 0.5 + 0.5 * sin(t * s.speed + s.phase);
      if (pulse < 0.28) continue;
      const sx = ((s.u * W - drift * 0.35 - px * 8) % W + W) % W;
      const sy = s.v * H - py * 3;
      const fade = 1 - smoothstep(0.28, 0.42, s.v);
      if (fade < 0.2) continue;
      const ch = s.tier === 3 ? (pulse > 0.7 ? '*' : '+') : s.tier === 2 ? '+' : '.';
      starBatch.add(rgb(s.tint[0], s.tint[1], s.tint[2], pulse * fade), sx, sy, ch);
    }
    const shootCycle = t % 11.0;
    if (shootCycle < 1.35) {
      const p = shootCycle / 1.35;
      const hx = W * (0.40 + p * 0.24), hy = H * (0.04 + p * 0.14);
      for (let i = 0; i < 12; i++) {
        const a = (1 - i / 12) * sin(p * PI);
        if (a > 0.08) starBatch.add(rgb(255, 246, 206, a), hx - i * 8, hy - i * 4.5, i === 0 ? '*' : i < 4 ? '=' : '-');
      }
    }
    starBatch.flush(ctx, 7.0);

    // 2. Live volumetric painterly drifting cumulus clouds (7px — zero letter-soup, clear of moon!)
    const cloudBatch = createGlyphBatch();
    const sunX = W * 0.79 - px * 6;
    for (const c of CLOUDS) {
      const shift = c.layer === 0 ? 0.45 : 1.0;
      const cx = ((c.u0 + t * c.speed) % 1.38 - 0.19) * W - px * 18 * shift;
      const cy = c.v * H - py * 5 * shift;
      const rx = c.rx * W, ry = max(18, c.ry * H);
      const cw = 4.5, chH = 7.2;
      for (let pyC = floor((cy - ry * 1.45) / chH) * chH; pyC <= cy + ry * 1.15; pyC += chH) {
        if (pyC < 0 || pyC > H * 0.54) continue;
        for (let pxC = floor((cx - rx * 1.25) / cw) * cw; pxC <= cx + rx * 1.25; pxC += cw) {
          let dMin = 99;
          for (let i = 0; i < c.puffs; i++) {
            const fu = (i / max(1, c.puffs - 1) - 0.5) * 1.35;
            const arch = 1 - fu * fu * 1.25;
            const puffX = cx + fu * rx;
            const puffY = cy - arch * ry * 0.58 + sin(i * 2.3 + c.u0 * 10) * ry * 0.18;
            const d = hypot((pxC - puffX) / (rx * (0.34 + 0.14 * arch)), (pyC - puffY) / (ry * (0.58 + 0.34 * arch)));
            if (d < dMin) dMin = d;
          }
          const n = fbm(pxC * 0.038 + c.u0 * 17, pyC * 0.048 + c.v * 9);
          const density = 1.04 - (dMin + (n - 0.5) * 0.48);
          if (density <= 0.06) continue;
          const botNorm = clamp((pyC - (cy - ry)) / (ry * 2.0), 0, 1);
          const sunSide = clamp(1 - abs(pxC - sunX) / (W * 0.44), 0, 1);
          const glow = clamp((botNorm * 0.72 + sunSide * 0.46) * c.warm, 0, 1);
          const coolTop = c.layer ? [66, 62, 102] : [48, 50, 86];
          const midRose = c.layer ? [158, 114, 134] : [120, 92, 126];
          const warmRim = [254, 190, 120];
          const col = glow > 0.5 ? mixArr(midRose, warmRim, (glow - 0.5) / 0.5) : mixArr(coolTop, midRose, glow / 0.5);
          ctx.fillStyle = rgb(col[0], col[1], col[2], density * 0.34);
          ctx.fillRect(pxC - cw * 0.5, pyC, cw + 0.5, chH + 0.5);
          const ch = density < 0.24 ? '.' : density < 0.44 ? (botNorm > 0.65 ? '_' : '~') : density < 0.68 ? ':' : (n > 0.5 ? '*' : '#');
          cloudBatch.add(rgb(col[0], col[1], col[2], clamp(density * 1.15, 0.25, 0.96)), pxC, pyC, ch);
        }
      }
    }
    cloudBatch.flush(ctx, 7.2);

    // 3. Cached fine 7.5px snow-capped alpine spires
    const peakOx = -padX - px * 16 - drift * 0.7;
    ctx.drawImage(peaksCache.canvas, peakOx, -py * 7, peaksCache.w, peaksCache.h);

    // 4. Rolling valley mist (8px) + Crane V-flock (7.5px) + Articulated Hero Eagle (8.8px)
    const mistBatch = createGlyphBatch();
    for (let pxM = 0; pxM < W; pxM += 8) {
      const u = pxM / W;
      const nearSun = clamp(1 - abs(u - 0.79) / 0.28, 0, 1);
      const my = H * 0.545 + sin(pxM * 0.014 + t * 0.35) * 14 + sin(pxM * 0.032 - t * 0.22) * 7 - py * 6;
      for (let dy = -1; dy <= 2; dy++) {
        const m = fbm(pxM * 0.015 + t * 0.12, dy * 0.6 + 3.1);
        if (m < 0.42 + abs(dy) * 0.08) continue;
        mistBatch.add(mix([118, 114, 148], [244, 186, 134], nearSun * 0.78, 0.72), pxM, my + dy * 8, dy === 0 ? '~' : m > 0.62 ? '=' : '-');
      }
    }
    const flockLeadU = ((0.38 + t * 0.011) % 1.24 - 0.12);
    const flockLeadV = 0.245 + sin(t * 0.45) * 0.01;
    for (const c of CRANES) {
      const bx = (flockLeadU - c.rank * 0.016) * W - px * 16;
      const by = (flockLeadV + c.side * c.rank * 0.011 + sin(t * 1.2 + c.phase) * 0.005) * H - py * 5;
      const flap = sin(t * 4.4 + c.phase);
      mistBatch.add(flap > 0 ? '#f8d8aa' : '#dca682', bx, by, flap > 0.3 ? '^' : flap < -0.3 ? 'v' : '~');
      mistBatch.add('#c69276', bx - 5, by + (flap > 0 ? 1 : 0), '-');
      mistBatch.add('#c69276', bx + 5, by + (flap > 0 ? 1 : 0), '-');
    }
    mistBatch.flush(ctx, 8.0);

    const eagleBatch = createGlyphBatch();
    const eagleX = W * (0.62 + sin(t * 0.16) * 0.09) - px * 22;
    const eagleY = H * (0.28 + cos(t * 0.22) * 0.024) - py * 7;
    const eFlap = sin(t * 2.5);
    const eArt = eFlap > 0.35 ? EAGLE_UP : eFlap < -0.35 ? EAGLE_DN : EAGLE_MID;
    drawSprite(ctx, eagleBatch, eagleX - 48, eagleY - 16, 5.2, 8.8, eArt, (dx, dy, ch) => (ch === 'v' ? '#ffe0a8' : '#322230'));
    eagleBatch.flush(ctx, 8.8);

    // 5. Cached crisp 8.5/9.2px Midground Ridges + Castle Citadel + 4-arch Viaduct!
    const midOx = -padX - px * 28 - drift * 1.4;
    ctx.drawImage(midCache.canvas, midOx, -py * 10, midCache.w, midCache.h);

    // Live castle animation: fluttering crimson/gold banners, blazing keep beacon & curling smoke!
    const castleX = midOx + padX + midCache.castleU * W;
    const castleTopY = midCache.castleTopY - py * 10;
    const ccw = midCache.ccw, cch = midCache.cch;
    const fxBatch = createGlyphBatch();
    const bStr = sin(t * 4.5) > 0.2 ? '~=~>' : sin(t * 4.5) < -0.2 ? '=~~>' : '==~>';
    for (let i = 0; i < bStr.length; i++) {
      fxBatch.add('#ea6c56', castleX - 11 * ccw + i * ccw, castleTopY + 3.2 * cch, bStr[i]);
      fxBatch.add('#f4c868', castleX + 11 * ccw + i * ccw, castleTopY + 3.2 * cch, bStr[i]);
    }
    fxBatch.add('#e8e0d4', castleX - 12 * ccw, castleTopY + 3.2 * cch, '|');
    fxBatch.add('#e8e0d4', castleX + 10 * ccw, castleTopY + 3.2 * cch, '|');
    const bx = castleX, by = castleTopY - cch * 0.9;
    const halo = ctx.createRadialGradient(bx, by, 2, bx, by, 44);
    halo.addColorStop(0, 'rgba(255,212,110,0.65)');
    halo.addColorStop(0.5, 'rgba(255,134,46,0.22)');
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo; ctx.fillRect(bx - 48, by - 48, 96, 96);
    const flick = sin(t * 8.2) > 0.25 ? '@' : sin(t * 5.7) > -0.25 ? '*' : '^';
    fxBatch.add('#ff9836', bx, by - cch, '^');
    fxBatch.add('#fffbe0', bx, by, flick);
    fxBatch.add('#ff8c30', bx - ccw, by, '(');
    fxBatch.add('#ff8c30', bx + ccw, by, ')');
    for (let i = 1; i <= 10; i++) {
      const sx = bx + sin(t * 1.1 + i * 0.72) * (4 + i * 2.5) + i * 4.5;
      const sy = by - cch - i * 8.5;
      fxBatch.add(mix([234, 174, 118], [96, 86, 124], i / 10, 0.85), sx, sy, i < 3 ? ')' : i % 2 ? '~' : '.');
    }
    fxBatch.flush(ctx, 9.5);

    // 6. TRUE MIRROR-REFLECTED ALPINE LAKE (perspective foreshortening: 7.5px far -> 9.5px mid -> 11px near!)
    const lakeTop = floor(H * 0.635 - py * 10);
    const lakeBot = floor(H * 0.795 - py * 10);
    const lakeH = max(1, lakeBot - lakeTop);

    // Draw dark reflective base + vertically flipped scanline-rippled mirror of peaks, sun & castle!
    ctx.fillStyle = 'rgb(10,22,36)';
    ctx.fillRect(0, lakeTop, W, lakeH + 8);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, lakeTop, W, lakeH);
    ctx.clip();
    const stripH = 3;
    for (let dy = 0; dy < lakeH; dy += stripH) {
      const u = dy / lakeH;
      const waveDx = sin(dy * 0.19 + t * 2.5) * (1.2 + u * 6.5) + sin(dy * 0.07 - t * 1.6) * 2.2;
      const srcY = clamp(lakeTop - 2 - dy * 1.48, 0, H - 1);
      ctx.globalAlpha = 0.44 * (1 - u * 0.38);
      ctx.drawImage(reflectionSrc.canvas, padX + px * 20, srcY, W, stripH * 1.48, waveDx, lakeTop + dy, W, stripH + 0.5);
    }
    ctx.restore();
    // Deep teal-indigo atmospheric tint over reflection
    const wGrad = ctx.createLinearGradient(0, lakeTop, 0, lakeBot);
    wGrad.addColorStop(0, 'rgba(12,26,44,0.34)');
    wGrad.addColorStop(1, 'rgba(6,16,28,0.68)');
    ctx.fillStyle = wGrad;
    ctx.fillRect(0, lakeTop, W, lakeH);

    // Perspective multi-scale ASCII lake ripples (3 distinct sizes: 7.5px / 9.5px / 11px!)
    const lakeBands = [
      { u0: 0.0, u1: 0.34, fs: 7.5, cw: 6.2, ch: 7.5 },
      { u0: 0.34, u1: 0.68, fs: 9.2, cw: 7.8, ch: 9.2 },
      { u0: 0.68, u1: 1.0, fs: 11.2, cw: 9.6, ch: 11.2 },
    ];
    for (const band of lakeBands) {
      const lb = createGlyphBatch();
      const yStart = lakeTop + band.u0 * lakeH, yEnd = lakeTop + band.u1 * lakeH;
      for (let pyL = yStart; pyL < yEnd; pyL += band.ch) {
        const u = (pyL - lakeTop) / lakeH;
        for (let pxL = 0; pxL < W; pxL += band.cw) {
          const sunStreak = max(0, 1 - abs(pxL - sunX) / (36 + u * 110));
          const beaconStreak = max(0, 1 - abs(pxL - bx) / (16 + u * 34));
          const wave = sin(pxL * 0.045 + pyL * 0.18 + t * 2.5);
          if (sunStreak > 0.18 && wave > -0.2) {
            lb.add(mix([228, 162, 88], [255, 240, 168], sunStreak, 0.88), pxL, pyL, wave > 0.42 ? '=' : '~');
          } else if (beaconStreak > 0.25 && wave > 0.05) {
            lb.add(rgb(255, 174, 86, beaconStreak * 0.88), pxL, pyL, '~');
          } else if (wave > 0.25) {
            lb.add(rgb(88, 142, 176, 0.46), pxL, pyL, wave > 0.62 ? '-' : '.');
          }
        }
      }
      lb.flush(ctx, band.fs);
    }

    // Concentric expanding fish/drop ripples + North-shore drooping spruces + pier & bobbing lantern skiff
    const shoreBatch = createGlyphBatch();
    for (let i = 0; i < 48; i++) {
      const u = ((i * 0.023 + hash(i * 6.9) * 0.013) - drift * 0.001 + 2) % 1.16 - 0.08;
      const tx = u * W - px * 36;
      drawSpruce(ctx, shoreBatch, tx, lakeTop + 3, 4 + (i % 5), 5.0, 8.2, sin(t * 0.9 + i) * 2.0, [16, 40, 36], [38, 80, 62], [122, 154, 96], '#2d221b', 0.15);
    }
    for (let i = 0; i < 3; i++) {
      const p = ((t * 0.32 + i * 0.37) % 1);
      const rx0 = W * (0.50 + i * 0.14) - px * 38;
      const ry0 = lakeTop + 18 + i * 24;
      const rad = p * 38;
      if (p < 0.85 && ry0 < lakeBot - 6) {
        shoreBatch.add(rgb(186, 224, 244, 1 - p), rx0 - rad, ry0, '(');
        shoreBatch.add(rgb(186, 224, 244, 1 - p), rx0 + rad, ry0, ')');
      }
    }
    shoreBatch.flush(ctx, 8.4);

    const boatBatch = createGlyphBatch();
    const boatX = W * 0.525 - px * 42;
    const boatY = lakeTop + 20 + sin(t * 1.8) * 3.5;
    drawSprite(ctx, boatBatch, boatX - 66, boatY - 12, 5.8, 9.6, SKIFF_ART, (dx, dy, ch) => {
      if (ch === '*') return '#fff8b8';
      if (dy <= 1) return '#906848';
      return '#c88c58';
    }, (dx, dy) => (dy >= 3 ? 'rgba(18,22,30,0.75)' : null));
    const bGlow = ctx.createRadialGradient(boatX + 36, boatY + 6, 2, boatX + 36, boatY + 6, 28);
    bGlow.addColorStop(0, 'rgba(255,212,110,0.45)');
    bGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bGlow; ctx.fillRect(boatX + 6, boatY - 24, 62, 62);
    boatBatch.add('#ffc46e', boatX + 36, boatY + 34, '~');
    boatBatch.flush(ctx, 9.6);

    // 7. LUSH 10.5px FOREGROUND MEADOW, CAMPFIRE, BOULDERS, HERO OAK & UNMISTAKABLE ANIMALS!
    const foreCw = 6.2, foreCh = 10.6;
    const foreOffPx = drift * 2.4 + px * 58;
    const foreYAt = screenX => foreHeightAt((screenX + foreOffPx) / W) * H - py * 14;
    const mGrad = ctx.createLinearGradient(0, H * 0.76, 0, H);
    mGrad.addColorStop(0, 'rgb(18,44,26)');
    mGrad.addColorStop(0.55, 'rgb(10,24,16)');
    mGrad.addColorStop(1, 'rgb(5,12,9)');
    ctx.fillStyle = mGrad;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 10) ctx.lineTo(x, foreYAt(x));
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    const meadowBatch = createGlyphBatch();
    for (let pxG = 0; pxG < W; pxG += foreCw) {
      const topY = foreYAt(pxG);
      const u = (pxG + foreOffPx) / W;
      for (let pyG = topY; pyG < H; pyG += foreCh) {
        const depth = clamp((pyG - topY) / (H * 0.24), 0, 1);
        const sway = sin(pxG * 0.025 - t * 2.2 + pyG * 0.02);
        const n = fbm(u * 26, pyG * 0.042);
        let ch, col;
        if (pyG - topY < foreCh) {
          ch = sway > 0.3 ? '/' : sway < -0.3 ? '\\' : '"';
          col = mixArr([74, 138, 68], [176, 206, 108], sway * 0.45 + 0.5);
        } else if (pyG - topY < foreCh * 2) {
          ch = sway > 0.25 ? '/' : '|';
          col = mixArr([48, 100, 52], [128, 174, 88], n);
        } else {
          ch = n > 0.68 ? 'W' : n > 0.50 ? ';' : ',';
          col = mixArr([36, 78, 44], [14, 30, 20], depth);
        }
        const fSeed = hash2(floor(u * 220), floor(pyG / foreCh));
        if (depth < 0.48 && fSeed > 0.945) {
          if (fSeed > 0.985) { ch = '*'; col = [255, 226, 112]; }
          else if (fSeed > 0.968) { ch = '+'; col = [250, 246, 234]; }
          else { ch = 'o'; col = [234, 108, 100]; }
        }
        const pathCenter = W * 0.52 + sin(depth * 2.6) * 52 - px * 58;
        if (abs(pxG - pathCenter) < 22 + depth * 36 && n > 0.36) {
          ch = n > 0.66 ? '=' : n > 0.52 ? '-' : n > 0.42 ? ':' : '.';
          col = mixArr([112, 102, 88], [58, 54, 52], depth);
        }
        meadowBatch.add(rgb(col[0], col[1], col[2]), pxG, pyG, ch);
      }
    }
    meadowBatch.flush(ctx, 10.6);

    // Cozy traveler's campfire with tripod kettle + warm flickering radial light!
    const fireX = W * 0.495 - px * 58;
    const fireY = foreYAt(fireX) + 52;
    const fGlow = ctx.createRadialGradient(fireX, fireY - 6, 4, fireX, fireY - 6, 86 + sin(t * 9) * 8);
    fGlow.addColorStop(0, 'rgba(255,192,84,0.46)');
    fGlow.addColorStop(0.45, 'rgba(214,96,34,0.18)');
    fGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fGlow; ctx.fillRect(fireX - 96, fireY - 102, 192, 192);
    const campBatch = createGlyphBatch();
    drawSprite(ctx, campBatch, fireX - 24, fireY - 38, 6.2, 10.4, [
      '   ~  . ',
      '  /|\\ ^ ',
      ' / o \\@ ',
      '/(===)\\ ',
      '(o=o=o) ',
    ], (dx, dy, ch) => {
      if (ch === '@' || ch === '*') return '#fff8c4';
      if (ch === '^') return '#ff9c38';
      if (ch === 'o' && dy === 2) return '#4e4c52';
      if (dy === 4) return '#78726a';
      if (ch === '~' || ch === '.') return '#e8d8b8';
      return '#98663e';
    });
    for (let i = 0; i < 6; i++) {
      const ep = (t * 0.72 + i * 0.17) % 1;
      campBatch.add(mix([255, 228, 134], [218, 92, 40], ep), fireX + 12 + sin(t * 3.1 + i * 2) * 14, fireY - 22 - ep * 64, ep > 0.6 ? '.' : '*');
    }
    campBatch.flush(ctx, 10.8);

    // Mossy granite boulder shelf for the alert perched red fox
    const rockX = W * 0.742 - px * 58;
    const rockBaseY = foreYAt(rockX) + 38;
    const propBatch = createGlyphBatch();
    drawSprite(ctx, propBatch, rockX - 58, rockBaseY - 26, 6.2, 10.4, [
      '    .----------.    ',
      '  ./############\\.  ',
      ' (###%#%%#%#%%###)  ',
      '/###::#######::###\\ ',
      '`===\'========= `===\' ',
    ], (dx, dy, ch) => (dy === 0 && dx % 2 === 0 ? '#84b070' : dy <= 1 ? '#96a096' : dy === 4 ? '#3a4442' : ch === ':' ? '#4a5656' : '#6c7876'),
      () => 'rgb(20,24,26)');

    // Monumental ancient sprawling oak lifted into the dawn sky + flanking tiered spruces!
    const oakScale = clamp(H / 790, 0.78, 1.15);
    const oakX = W * 0.905 - px * 64;
    drawHeroOakMulti(ctx, oakX, foreYAt(oakX) + 56, oakScale, sin(t * 0.95) * 0.7);
    drawSpruce(ctx, propBatch, W * 0.405 - px * 60, foreYAt(W * 0.405) + 22, round(15 * oakScale), 6.0, 10.2, sin(t * 1.05 + 2.3) * 3, [14, 42, 32], [38, 86, 56], [122, 166, 88]);
    drawSpruce(ctx, propBatch, W * 0.985 - px * 60, foreYAt(W * 0.985) + 34, round(14 * oakScale), 6.0, 10.2, sin(t * 1.1 + 1.4) * 3, [14, 42, 32], [42, 94, 58], [138, 182, 94]);
    propBatch.flush(ctx, 10.4);

    // --- UNMISTAKABLE HERO ANIMALS (10.8px, solid dark ambient backing so silhouettes POP!) ---
    const animalBatch = createGlyphBatch();
    // 1. Majestic Royal Antlered Stag silhouetted cleanly over the reflective alpine lake
    const stagX = W * (0.605 + sin(t * 0.09) * 0.016) - px * 58;
    const stagBaseY = foreYAt(stagX) + 2;
    const headUp = sin(t * 0.42) > -0.35;
    const stagArt = headUp ? STAG_UP : STAG_GRAZE;
    drawSprite(ctx, animalBatch, stagX - 68, stagBaseY - (stagArt.length - 1) * 10.8, 6.2, 10.8, stagArt, (dx, dy, ch) => {
      if (dy <= 2 && headUp) return '#fff6d2';
      if (dy <= 1 && !headUp) return '#fff6d2';
      if (ch === 'o') return '#fffce8';
      if (ch === '>') return '#3a2a1e';
      if (ch === '~' || ch === '_' || ch === '.') return '#fbe4aa';
      if (dy >= stagArt.length - 2) return '#d8b480';
      return ch === '#' ? '#c49662' : '#e6c692';
    }, (dx, dy) => (dy >= 4 ? 'rgb(18,24,20)' : undefined));

    // 2. Alert Red Fox perched on the mossy boulder shelf, tail swaying
    const foxLines = sin(t * 2.2) > 0.3 ? FOX_FLICK : FOX_REST;
    drawSprite(ctx, animalBatch, rockX - 54, rockBaseY - 22 - (foxLines.length - 1) * 10.6, 6.2, 10.6, foxLines, (dx, dy, ch) => {
      if (ch === '*' || (dy <= 1 && dx >= 14)) return '#fffaf0';
      if (ch === 'o') return '#1c1412';
      if (dy === 0 && dx <= 7) return '#c05022';
      if (dy === 2 && dx <= 6) return '#f29446';
      if (dy === 6) return '#6e442c';
      return '#e47230';
    }, (dx, dy) => (dy >= 2 && dy <= 6 ? 'rgb(26,20,18)' : undefined));

    // 3. Cute Fluffy Meadow Rabbit hopping near wildflowers & campfire
    const rabX = W * (0.436 + (sin(t * 0.28) * 0.5 + 0.5) * 0.020) - px * 58;
    const hop = powPos(sin(t * 3.8), 4) * 14;
    const rabBaseY = foreYAt(rabX) + 52 - hop;
    drawSprite(ctx, animalBatch, rabX - 30, rabBaseY - (RABBIT_ART.length - 1) * 10.5, 6.2, 10.5, RABBIT_ART, (dx, dy, ch) => {
      if (ch === '*') return '#fffcf2';
      if (ch === 'o') return '#1c1614';
      return dy <= 1 ? '#f4e8d2' : '#e2d6bc';
    }, (dx, dy) => (dy >= 2 ? 'rgb(22,30,22)' : undefined));
    animalBatch.flush(ctx, 10.8);

    // 8. BOLD MACRO FOREGROUND FRAMING (14.5px — 2.2× larger than the 6.5px sky for CINEMATIC DEPTH!)
    const macroBatch = createGlyphBatch();
    const swayBig = sin(t * 1.9);
    // Sweeping fern fronds & tall reeds along bottom edge & lower-right corner (kept clear of title text!)
    for (let i = 0; i < 15; i++) {
      const rx = W * (0.42 + i * 0.041 + hash(i * 3.1) * 0.015) - px * 86;
      if (rx > W * 0.56 && rx < W * 0.66) continue;
      const ry = H - 8 - (i % 3) * 12;
      const lean = sin(t * 1.8 + i * 0.7) * 5;
      macroBatch.add(rgb(42, 82, 48, 0.9), rx + lean, ry - 26, i % 3 === 0 ? 'I' : '/');
      macroBatch.add(rgb(26, 54, 34, 0.95), rx + lean * 0.5, ry - 13, '|');
      macroBatch.add(rgb(18, 40, 26, 0.96), rx, ry, '|');
    }
    drawSprite(ctx, macroBatch, W - 118 - px * 92 + swayBig * 3, H - 108, 8.6, 14.5, FERN_RIGHT,
      (dx, dy) => (dy <= 2 ? '#6da058' : dy <= 4 ? '#2f5e36' : '#163020'));
    drawSprite(ctx, macroBatch, W * 0.44 - px * 92 - swayBig * 2.5, H - 96, 8.4, 14.0, FERN_RIGHT,
      (dx, dy) => (dy <= 2 ? '#58864c' : '#1b3b25'));
    macroBatch.flush(ctx, 14.5);

    // Multi-scale atmospheric particles (7.5px sunbeam motes, 10.5px sparks, 14.5px foreground bokeh fireflies!)
    const pSmall = createGlyphBatch();
    const pMed = createGlyphBatch();
    const pBig = createGlyphBatch();
    for (const m of MOTES) {
      const mx = ((m.u0 + t * m.speed * 0.5) % 0.46 + 0.53) * W - px * 16;
      const my = (m.v0 + sin(t * 0.5 + m.phase) * 0.015) * H - py * 4;
      if (sin(t * 1.6 + m.phase) > 0.32) pSmall.add('#ffe2a8', mx, my, m.big ? '*' : '.');
    }
    for (const f of FIREFLIES) {
      const fy = (f.v0 - ((t * f.speed + f.phase * 0.04) % 0.36)) * H;
      const fx = (f.u0 + sin(t * 1.1 + f.phase) * f.sway) * W - px * (f.scale * 4.5);
      const glow = 0.5 + 0.5 * sin(t * 2.8 + f.phase * 2.0);
      if (glow < 0.34) continue;
      const col = f.warm ? rgb(255, 168, 78, glow) : rgb(246, 244, 144, glow);
      const ch = glow > 0.78 ? '*' : '.';
      if (f.scale > 12) {
        const bg = ctx.createRadialGradient(fx, fy + 7, 1, fx, fy + 7, 14);
        bg.addColorStop(0, f.warm ? 'rgba(255,168,78,0.28)' : 'rgba(246,244,144,0.28)');
        bg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = bg; ctx.fillRect(fx - 14, fy - 7, 28, 28);
        pBig.add(col, fx, fy, ch);
      } else if (f.scale > 9) pMed.add(col, fx, fy, ch);
      else pSmall.add(col, fx, fy, ch);
    }
    pSmall.flush(ctx, 7.5);
    pMed.flush(ctx, 10.5);
    pBig.flush(ctx, 14.5);

    ctx.restore();
  };

  const onResize = () => {
    rebuildCaches();
    paint(12.4);
  };
  const onMove = e => {
    const w = window.innerWidth || 1, h = window.innerHeight || 1;
    targetX = (e.clientX / w - 0.5) * 2;
    targetY = (e.clientY / h - 0.5) * 2;
  };
  const tick = (now) => {
    if (!alive) return;
    if (!start) start = now;
    if (now - lastTime >= 33) {
      lastTime = now;
      pointerX += (targetX - pointerX) * 0.08;
      pointerY += (targetY - pointerY) * 0.08;
      paint(motion() ? 12.4 + (now - start) / 1000 : 12.4);
    }
    if (motion()) raf = requestAnimationFrame(tick);
  };

  rebuildCaches();
  paint(12.4);
  window.addEventListener('resize', onResize);
  window.addEventListener('pointermove', onMove, { passive: true });
  if (motion()) raf = requestAnimationFrame(tick);

  return {
    element: canvas,
    destroy() {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
    },
  };
}

// Pure deterministic ASCII grid composer (used by Node unit tests & non-canvas callers)
export function composeBackdrop(cols, rows, t = 0, pointerX = 0, pointerY = 0) {
  const total = cols * rows;
  const chars = new Array(total).fill(' ');
  const colors = new Array(total).fill('');
  const bgs = new Array(total).fill('');
  const px = clamp(pointerX, -1, 1);
  const py = clamp(pointerY, -1, 1);
  const drift = sin(t * 0.055) * 0.012;
  const put = (x, y, ch, col, bg) => {
    const ix = round(x), iy = round(y);
    if (ix < 0 || ix >= cols || iy < 0 || iy >= rows) return;
    const k = iy * cols + ix;
    chars[k] = ch; colors[k] = col;
    if (bg) bgs[k] = bg;
  };
  for (let y = 0; y < rows; y++) {
    const bg = y < rows * 0.6 ? skyColor(y / max(1, rows * 0.6)) : 'rgb(10,18,24)';
    for (let x = 0; x < cols; x++) bgs[y * cols + x] = bg;
  }
  for (let x = 0; x < cols; x++) {
    const u = x / max(1, cols - 1) + drift + px * 0.02;
    const top = clamp(round((peakSample(u, PEAKS, 0.575).y + py * 0.015) * rows), 2, rows - 4);
    for (let y = top; y < rows; y++) put(x, y, y === top ? '^' : y < top + 3 ? '*' : '#', y < top + 3 ? '#e8eef8' : '#586890', 'rgb(28,38,62)');
  }
  for (const c of CLOUDS) {
    const cx = ((c.u0 + t * c.speed) % 1.3 - 0.15) * cols - px * 2.5;
    const cy = c.v * rows - py * 0.6;
    for (let dx = -4; dx <= 4; dx++) put(cx + dx, cy, dx % 2 ? '~' : '-', '#c8a8c0');
  }
  for (const f of FIREFLIES) {
    const fx = (f.u0 + sin(t * 1.1 + f.phase) * f.sway) * cols - px * 6;
    const fy = (f.v0 - ((t * f.speed + f.phase * 0.04) % 0.36)) * rows;
    put(fx, fy, '*', f.warm ? '#ffa44e' : '#f4f08e');
  }
  return { cols, rows, chars, colors, bgs };
}
