// Animated multi-layer parallax colored-ASCII landscape for the Kavok World title screen.
// Strict painter's-algorithm layering: sky -> celestial -> clouds -> far mountains ->
// mist -> birds -> midground hills + beacon tower -> far shoreline pines -> calm lake ->
// lush foreground meadow + oaks/pines + stag/rabbit/fox + fireflies.
// Pure printable ASCII (0x20..0x7E), deterministic, zero external dependencies.

const { sin, cos, floor, max, min, abs, round, hypot } = Math;
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const lerp = (a, b, t) => a + (b - a) * t;
const mix = (c0, c1, t) => {
  const k = clamp(t, 0, 1);
  return `rgb(${round(lerp(c0[0], c1[0], k))},${round(lerp(c0[1], c1[1], k))},${round(lerp(c0[2], c1[2], k))})`;
};
const hash = n => {
  const x = sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - floor(x);
};

// Twilight-to-dawn sky stops (deep calm navy -> violet -> muted rose -> warm apricot)
const SKY_STOPS = [
  [0.0, [7, 11, 24]],
  [0.32, [17, 23, 49]],
  [0.58, [40, 32, 62]],
  [0.78, [82, 46, 62]],
  [0.92, [136, 74, 58]],
  [1.0, [176, 102, 64]],
];
export function skyColor(u) {
  const t = clamp(u, 0, 1);
  for (let i = 1; i < SKY_STOPS.length; i++) {
    const [u1, c1] = SKY_STOPS[i];
    if (t <= u1) {
      const [u0, c0] = SKY_STOPS[i - 1];
      return mix(c0, c1, (t - u0) / (u1 - u0 || 1));
    }
  }
  return mix(SKY_STOPS.at(-1)[1], SKY_STOPS.at(-1)[1], 0);
}

const STARS = Array.from({ length: 84 }, (_, i) => ({
  u: hash(i * 1.37 + 3.1),
  v: hash(i * 2.19 + 9.4) * 0.42,
  phase: hash(i * 3.71) * 6.28,
  speed: 0.9 + hash(i * 4.13) * 1.5,
  big: i % 8 === 0,
}));

const CLOUDS = [
  { y: 0.21, w: 20, h: 3, speed: 0.0068, u0: 0.42, layer: 0 },
  { y: 0.26, w: 26, h: 4, speed: 0.0052, u0: 0.72, layer: 0 },
  { y: 0.30, w: 18, h: 3, speed: 0.0096, u0: 0.16, layer: 1 },
  { y: 0.33, w: 22, h: 3, speed: 0.0082, u0: 0.56, layer: 1 },
  { y: 0.19, w: 15, h: 2, speed: 0.0046, u0: 0.86, layer: 0 },
];

const BIRDS = Array.from({ length: 7 }, (_, i) => ({
  u0: 0.36 + i * 0.028 + hash(i * 5.1) * 0.015,
  v0: 0.21 + sin(i * 1.3) * 0.03 + (i % 2) * 0.01,
  speed: 0.022 + (i % 3) * 0.004,
  phase: i * 1.15,
}));

const FIREFLIES = Array.from({ length: 26 }, (_, i) => ({
  u0: 0.38 + hash(i * 7.13) * 0.6,
  v0: 0.66 + hash(i * 3.91) * 0.32,
  speed: 0.012 + hash(i * 2.57) * 0.016,
  sway: 0.012 + hash(i * 6.07) * 0.016,
  phase: hash(i * 8.43) * 6.28,
  ember: i % 3 === 0,
}));

// Continuous mountain & hill ridge profiles
function farPeak(x) {
  const s = x * 0.044;
  return 0.515
    - abs(sin(s + 0.35)) * 0.155
    - abs(sin(s * 2.08 - 0.9)) * 0.072
    - abs(cos(s * 3.45 + 0.5)) * 0.024;
}
function midPeak(x) {
  const s = x * 0.056;
  return 0.61
    - sin(s * 0.88 + 0.8) * 0.042
    - abs(sin(s * 1.68 + 1.9)) * 0.036
    - cos(s * 2.9 - 0.6) * 0.012;
}
function foreHill(x) {
  const s = x * 0.038;
  return 0.795
    - sin(s * 1.1 + 0.4) * 0.03
    - cos(s * 2.2 - 1.1) * 0.014;
}

export function composeBackdrop(cols, rows, t = 0, pointerX = 0, pointerY = 0) {
  const total = cols * rows;
  const chars = new Array(total).fill(' ');
  const colors = new Array(total).fill('');
  const bgs = new Array(total).fill('');

  const drift = sin(t * 0.07) * 1.6;
  const px = clamp(pointerX, -1, 1);
  const py = clamp(pointerY, -1, 1);

  const put = (x, y, ch, color, bg) => {
    const ix = round(x), iy = round(y);
    if (ix < 0 || ix >= cols || iy < 0 || iy >= rows) return;
    const k = iy * cols + ix;
    chars[k] = ch;
    colors[k] = color;
    if (bg) bgs[k] = bg;
  };
  const putStr = (x, y, s, color) => {
    const iy = round(y);
    if (iy < 0 || iy >= rows) return;
    for (let i = 0; i < s.length; i++) {
      if (s[i] !== ' ') put(round(x) + i, iy, s[i], color);
    }
  };
  const drawPine = (tx, baseY, h, sway, darkCol, litCol, trunkCol = '#3f2e22') => {
    put(tx, baseY, '|', trunkCol);
    for (let dy = 1; dy <= h; dy++) {
      const w = max(0, floor((h - dy) * 0.58));
      const sx = tx + (dy >= h - 1 ? sway : 0);
      if (w === 0) put(sx, baseY - dy, '^', mix(litCol, [226, 212, 152], 0.28));
      else {
        for (let dx = -w; dx <= w; dx++) {
          const edge = abs(dx) === w;
          const ch = edge ? (dx < 0 ? '/' : '\\') : (dx + dy) % 2 ? '#' : '*';
          put(sx + dx, baseY - dy, ch, mix(darkCol, litCol, dx > 0 ? 0.72 : dx === 0 ? 0.35 : 0.08));
        }
      }
    }
  };
  const drawOak = (tx, baseY, h, sway, darkCol, litCol) => {
    put(tx, baseY, '|', '#4e3828');
    put(tx, baseY - 1, '|', '#5c4230');
    put(tx - 1, baseY, '/', '#3f2d20');
    put(tx + 1, baseY, '\\', '#3f2d20');
    for (let dy = 2; dy <= h + 1; dy++) {
      const w = dy === h + 1 ? 2 : dy === 2 ? 3 : 4;
      for (let dx = -w; dx <= w; dx++) {
        if (abs(dx) === w && (dy === 2 || dy === h + 1)) continue;
        const sunSide = dx > 0 || dy >= h;
        const ch = dy === h + 1 ? '~' : (dx + dy) % 3 === 0 ? '@' : (dx + dy) % 2 ? 'O' : 'o';
        put(tx + dx + (dy > 3 ? sway : 0), baseY - dy, ch, mix(darkCol, litCol, sunSide ? 0.85 : 0.16));
      }
    }
  };

  // 1. Sky vertical gradient
  const skyEnd = floor(rows * 0.62);
  for (let y = 0; y < rows; y++) {
    const bg = y <= skyEnd ? skyColor(y / max(1, skyEnd)) : 'rgb(12,20,24)';
    for (let x = 0; x < cols; x++) bgs[y * cols + x] = bg;
  }

  // 2. Twinkling stars in upper sky
  const starShift = (drift + px * 1.1) * 0.25;
  for (const s of STARS) {
    const x = ((s.u * cols - starShift) % cols + cols) % cols;
    const y = floor(s.v * rows + py * 0.35);
    const pulse = 0.5 + 0.5 * sin(t * s.speed + s.phase);
    if (pulse < 0.28) continue;
    const ch = s.big ? (pulse > 0.78 ? '*' : '+') : (pulse > 0.68 ? '.' : '\'');
    put(x, y, ch, s.big ? '#fff2cc' : mix([138, 154, 204], [238, 244, 255], pulse));
  }

  // 3. Clear crescent moon high in starfield (kept free of clouds, opening toward dawn sun)
  const moonX = round(cols * 0.53 - px * 0.7);
  const moonY = round(rows * 0.08 - py * 0.4);
  [
    "   _.-'",
    " .'#`  ",
    '(##(   ',
    ' `.#.  ',
    "   `'-. ",
  ].forEach((line, dy) => putStr(moonX, moonY + dy, line, dy >= 1 && dy <= 3 ? '#fff4d4' : '#dfd0ac'));

  // 4. Radiant rising dawn sun halo above the right mountain saddle
  const sunX = cols * 0.74 - px * 1.3;
  const sunY = rows * 0.365 - py * 0.6;
  for (let y = max(0, floor(sunY - 10)); y <= min(skyEnd, floor(sunY + 9)); y++) {
    for (let x = max(0, floor(sunX - 21)); x <= min(cols - 1, floor(sunX + 21)); x++) {
      const d = hypot((x - sunX) * 0.52, y - sunY);
      if (d < 1.8) put(x, y, '@', '#fff8d0');
      else if (d < 3.1) put(x, y, (x + y) % 2 ? '#' : 'O', '#ffda7e');
      else if (d < 5.8) put(x, y, (x + y) % 2 ? ':' : '*', '#ffca6c');
      else if (d < 9.6 && (x + y) % 2 === 0) put(x, y, '.', '#df8852');
    }
  }

  // 5. Soft multi-layered drifting clouds (cool slate-lavender tops, peach sunlit rims)
  for (const c of CLOUDS) {
    const shift = c.layer === 0 ? 0.5 : 1.0;
    const cx = ((c.u0 + t * c.speed) % 1.34 - 0.17) * cols - px * shift * 2.0;
    const cy = c.y * rows - py * shift * 0.5;
    for (let dy = 0; dy < c.h; dy++) {
      const inset = dy === 0 ? 3 : dy === c.h - 1 ? 2 : 0;
      const w = max(4, c.w - inset * 2);
      const top = dy === 0, bot = dy === c.h - 1;
      for (let dx = 0; dx < w; dx++) {
        const edge = dx === 0 || dx === w - 1;
        const ch = top ? (edge ? '.' : dx % 3 === 0 ? '-' : '~')
          : bot ? (edge ? '\'' : dx % 2 === 0 ? '_' : '=')
            : (edge ? (dx === 0 ? '(' : ')') : (dx + dy) % 4 === 0 ? '~' : '#');
        const col = top ? (c.layer ? '#9c92b6' : '#6c688f')
          : bot ? (c.layer ? '#f0a672' : '#d2806a')
            : (c.layer ? '#c6a2b0' : '#90789c');
        put(cx + inset + dx, cy + dy, ch, col);
      }
    }
  }

  // 6. Far snow-capped mountain range (parallax 0.08, SOLID dark rock background!)
  const farOff = drift * 0.9 + px * 2.2;
  for (let x = 0; x < cols; x++) {
    const wy = farPeak(x + farOff);
    const slope = farPeak(x + 1 + farOff) - farPeak(x - 1 + farOff);
    const top = clamp(round((wy + py * 0.01) * rows), 5, skyEnd - 2);
    const sunlit = slope > 0.001;
    const snowEnd = top + 3 + floor(abs(sin((x + farOff) * 0.27)) * 3);
    for (let y = top; y < rows; y++) {
      if (y === top) {
        put(x, y, slope < -0.004 ? '/' : slope > 0.004 ? '\\' : '^', '#eaf0fc', sunlit ? 'rgb(88,78,96)' : 'rgb(34,44,68)');
      } else if (y <= snowEnd) {
        const bg = sunlit ? 'rgb(96,84,104)' : 'rgb(42,54,84)';
        const col = sunlit ? ((x + y) % 2 ? '#f4f8ff' : '#ffdcb0') : ((x + y) % 2 ? '#a2b4d6' : '#c0d0e8');
        put(x, y, (x + y) % 3 === 0 ? 'A' : sunlit ? '#' : '%', col, bg);
      } else {
        const d = clamp((y - snowEnd) / 10, 0, 1);
        const bg = sunlit ? mix([62, 54, 72], [20, 26, 38], d) : mix([32, 42, 66], [14, 22, 32], d);
        const col = sunlit ? mix([126, 98, 108], [46, 52, 72], d) : mix([66, 80, 114], [28, 38, 56], d);
        put(x, y, (x * 3 + y) % 5 === 0 ? '/' : (x + y) % 2 ? '#' : ':', col, bg);
      }
    }
  }

  // Rolling mist ribbon softly hugging the mountain base
  for (let x = 0; x < cols; x++) {
    const my = round(rows * 0.54 + sin(x * 0.14 + t * 0.42) * 0.9 + py * 0.4);
    for (let dy = 0; dy < 2; dy++) {
      if ((x + dy + floor(t * 1.4)) % 3 !== 0) {
        put(x, my + dy, dy === 0 ? '~' : '-', dy === 0 ? '#a89aaa' : '#6c6f8c');
      }
    }
  }

  // 7. Flocks of birds gliding smoothly across the dawn sky
  for (const b of BIRDS) {
    const bx = ((b.u0 + t * b.speed) % 1.25 - 0.1) * cols - px * 1.8;
    const by = (b.v0 + sin(t * 1.1 + b.phase) * 0.012) * rows - py * 0.7;
    const flap = sin(t * 5.2 + b.phase);
    put(bx, by, flap > 0.32 ? '^' : flap < -0.32 ? 'v' : '~', '#f4d2a6');
    if (flap > 0.1) { put(bx - 1, by, '.', '#d89b6e'); put(bx + 1, by, '.', '#d89b6e'); }
  }

  // 8. Midground forested hills (parallax 0.22, SOLID teal-pine fills!)
  const midOff = drift * 2.0 + px * 5.0;
  const midRows = new Int16Array(cols);
  for (let x = 0; x < cols; x++) {
    const top = clamp(round((midPeak(x + midOff) + py * 0.015) * rows), 12, rows - 6);
    midRows[x] = top;
    for (let y = top; y < rows; y++) {
      const d = clamp((y - top) / max(1, rows - top), 0, 1);
      const bg = mix([22, 42, 42], [11, 20, 24], d * 1.4);
      const col = mix([48, 88, 78], [22, 38, 38], d * 1.3);
      const ch = y === top ? ((x + floor(midOff)) % 2 ? '^' : '~') : (x + y * 2) % 4 === 0 ? ':' : (x + y) % 2 ? '%' : '=';
      put(x, y, ch, col, bg);
    }
  }

  // Clairval stone watchtower & flickering beacon flame perched cleanly above the lake!
  const towerX = round(cols * 0.72 - px * 5.0);
  const towerBase = (midRows[clamp(towerX, 0, cols - 1)] || floor(rows * 0.56)) + 1;
  const towerArt = [
    '[|_|_|]',
    ' |###| ',
    ' |   | ',
    '[=====]',
    ' |:::| ',
    '/|###|\\',
  ];
  towerArt.forEach((line, i) => {
    const ty = towerBase - towerArt.length + 1 + i;
    putStr(towerX - 3, ty, line, i === 0 ? '#e6c89c' : i === 1 ? '#b8a8b4' : '#7b758a');
  });
  const flameY = towerBase - towerArt.length;
  const flick = sin(t * 7.4) > 0.2 ? '@' : sin(t * 5.1) > -0.2 ? '*' : '^';
  // Warm dark-framed amber halo around the watchtower beacon so it pops clearly
  for (let dy = -2; dy <= 1; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      const dist = hypot(dx * 0.55, dy);
      if (dist > 0.7 && dist < 2.8 && (dx + dy + floor(t * 3)) % 2 === 0) {
        put(towerX + dx, flameY + dy, '*', '#ffb34d');
      }
    }
  }
  put(towerX, flameY - 1, '^', '#ff9838');
  put(towerX, flameY, flick, '#fff8c4', 'rgb(168,84,26)');
  put(towerX - 1, flameY, '(', '#ff8c30', 'rgb(96,46,20)');
  put(towerX + 1, flameY, ')', '#ff8c30', 'rgb(96,46,20)');
  for (let i = 1; i <= 5; i++) {
    const sx = towerX + sin(t * 1.15 + i * 0.9) * (0.5 + i * 0.35) + i * 0.35;
    put(sx, flameY - 1 - i, i % 2 ? ')' : '.', mix([238, 174, 118], [108, 96, 128], i / 5));
  }

  // 9. Calm shimmering alpine lake (completely unobstructed!)
  const lakeTop = floor(rows * 0.65 + py * 0.8);
  const lakeBot = floor(rows * 0.77 + py * 0.8);
  // North shoreline pines lining the far edge of the lake
  const shoreOff = drift * 2.8 + px * 6.8;
  for (let i = 0; i < 24; i++) {
    const u = (i * 0.056 + hash(i * 6.1) * 0.025) % 1.25 - 0.1;
    const tx = ((u * cols - shoreOff) % (cols + 10) + (cols + 10)) % (cols + 10) - 5;
    if (abs(tx - towerX) < 5) continue;
    drawPine(tx, lakeTop - 1, 3 + (i % 3), round(sin(t * 1.0 + i) * 0.4), [24, 54, 48], [56, 98, 76], '#3a2b20');
  }
  for (let y = lakeTop; y <= lakeBot; y++) {
    const u = (y - lakeTop) / max(1, lakeBot - lakeTop);
    for (let x = 0; x < cols; x++) {
      const wave = sin(x * 0.24 + t * 2.0 + y * 1.6);
      const nearSun = abs(x - sunX) < 4 + u * 8;
      const nearBeacon = abs(x - towerX) < 2 + u * 3;
      const isGlint = (nearSun || nearBeacon) && wave > 0.05;
      const bg = mix([16, 31, 48], [22, 42, 60], u * 0.85);
      const ch = isGlint ? (wave > 0.56 ? '=' : '~') : (wave > 0.45 ? '-' : (x + y) % 3 === 0 ? '~' : '.');
      const col = isGlint ? (nearSun ? '#ffd98c' : '#ffab5e') : mix([58, 96, 128], [88, 128, 158], u);
      put(x, y, ch, col, bg);
    }
  }

  // 10. Solid lush foreground meadow (parallax 0.72) + flowers + boulders
  const foreOff = drift * 5.8 + px * 14.0;
  const foreRows = new Int16Array(cols);
  for (let x = 0; x < cols; x++) {
    const top = clamp(round((foreHill(x + foreOff) + py * 0.022) * rows), lakeBot - 1, rows - 3);
    foreRows[x] = top;
    for (let y = top; y < rows; y++) {
      const depth = (y - top) / max(1, rows - top);
      const bg = mix([20, 42, 28], [8, 16, 13], depth);
      const wave = sin(x * 0.2 + t * 1.9 + y * 0.35);
      let ch = y === top ? (wave > 0.32 ? '/' : wave < -0.32 ? '\\' : ',')
        : y === top + 1 ? (wave > 0.2 ? '|' : ';')
          : (x + y * 3) % 4 === 0 ? ';' : (x * 5 + y) % 3 === 0 ? '\'' : (x + y) % 2 ? ',' : '.';
      let col = y <= top + 1 ? mix([86, 146, 78], [138, 182, 98], wave * 0.5 + 0.5)
        : mix([44, 86, 52], [20, 40, 26], depth);
      const seed = hash(floor(x + foreOff) * 1.73 + y * 9.17);
      if (y >= top + 1 && y <= top + 3 && seed > 0.89) {
        ch = seed > 0.96 ? '*' : seed > 0.93 ? '+' : 'o';
        col = seed > 0.96 ? '#ffdc70' : seed > 0.93 ? '#f4f0e4' : '#e07a7a';
      } else if (y >= top + 3 && seed > 0.97) {
        ch = 'W';
        col = '#527858';
      }
      put(x, y, ch, col, bg);
    }
  }

  // Grouped mossy boulders on the foreground right bank
  const rockX = round(cols * 0.78 - px * 14);
  const rockY = foreRows[clamp(rockX, 0, cols - 1)] + 2;
  putStr(rockX, rockY, '.---.', '#7e9184');
  putStr(rockX - 1, rockY + 1, '(#####)', '#586862');
  putStr(rockX - 1, rockY + 2, ' `===\' ', '#3b4844');

  // 11. Foreground hero trees solidly rooted on the grassy meadow (fully unclipped!)
  const treeRightA = round(cols * 0.89 - px * 14);
  drawOak(treeRightA, foreRows[clamp(treeRightA, 0, cols - 1)] + 1, 8, round(sin(t * 1.05) * 0.45), [28, 68, 44], [104, 162, 86]);
  const treeRightB = round(cols * 0.81 - px * 14);
  drawPine(treeRightB, foreRows[clamp(treeRightB, 0, cols - 1)] + 1, 10, round(sin(t * 1.2 + 1) * 0.45), [24, 60, 42], [84, 140, 78]);
  const treeMidL = round(cols * 0.46 - px * 14);
  drawPine(treeMidL, foreRows[clamp(treeMidL, 0, cols - 1)] + 1, 7, round(sin(t * 1.15 + 2.1) * 0.45), [24, 60, 42], [82, 138, 78]);

  // 12. Proud standing stag silhouetted clearly against the calm lake (right-center!)
  const stagX = round((0.62 + sin(t * 0.11) * 0.04) * cols - px * 14);
  const stagBase = foreRows[clamp(stagX, 0, cols - 1)];
  const stride = sin(t * 2.1) > 0;
  const headUp = sin(t * 0.55) > -0.25;
  if (headUp) {
    putStr(stagX, stagBase - 3, '  \\_|_/', '#fff0c8');
    putStr(stagX, stagBase - 2, '  ==o>', '#f0cf98');
  } else {
    putStr(stagX, stagBase - 2, '  \\_|_/', '#fff0c8');
    putStr(stagX, stagBase - 1, '    o>', '#f0cf98');
  }
  putStr(stagX - 2, stagBase - 1, ',===| ', '#d2ad78');
  putStr(stagX - 2, stagBase, stride ? '/\\  /\\' : '||  ||', '#aa8a62');

  // Hopping meadow rabbit in open wildflowers between left pine and stag
  const rabU = ((0.52 + t * 0.015) % 0.15) + 0.50;
  const rabX = round(rabU * cols - px * 14);
  const hop = max(0, sin(t * 4.2)) ** 3;
  const rabBase = foreRows[clamp(rabX, 0, cols - 1)] + 2 - round(hop * 1.1);
  putStr(rabX, rabBase - 1, '(\\/', '#f6f0e4');
  putStr(rabX - 1, rabBase, '*o=)', '#e6dac4');

  // Sleek trotting fox with white-tipped tail beside the mossy boulders
  const foxX = round((0.73 + sin(t * 0.18) * 0.025) * cols - px * 14);
  const foxBase = foreRows[clamp(foxX, 0, cols - 1)] + 2;
  putStr(foxX - 1, foxBase - 1, '  />', '#f49048');
  putStr(foxX - 3, foxBase, '*==/\\', '#d86c2f');
  put(foxX - 3, foxBase, '*', '#fff6e8'); // crisp white tail tip

  // 13. Drifting golden fireflies & warm valley embers
  for (const f of FIREFLIES) {
    const fy = (f.v0 - ((t * f.speed + f.phase * 0.05) % 0.44)) * rows;
    const fx = (f.u0 + sin(t * 1.2 + f.phase) * f.sway) * cols - px * 11;
    const glow = 0.5 + 0.5 * sin(t * 3.0 + f.phase * 2.1);
    if (glow < 0.38) continue;
    put(fx, fy, glow > 0.78 ? '*' : '.', f.ember ? '#ff9c48' : '#ffe88a');
  }

  return { cols, rows, chars, colors, bgs };
}

export function createTitleBackdrop({ motion = () => true } = {}) {
  const canvas = document.createElement('canvas');
  canvas.className = 'title-backdrop';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  let raf = 0, alive = true, pointerX = 0, pointerY = 0, targetX = 0, targetY = 0;
  let cellW = 8.5, cellH = 14.5, cols = 120, rows = 48, lastTime = 0, start = 0;

  const resize = () => {
    const w = window.innerWidth || 1280;
    const h = window.innerHeight || 800;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = round(w * dpr);
    canvas.height = round(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cellW = w < 640 ? 6.5 : 8.5;
    cellH = w < 640 ? 11.5 : 14.5;
    cols = max(56, Math.ceil(w / cellW));
    rows = max(36, Math.ceil(h / cellH));
    ctx.font = `bold ${Math.round(cellH * 0.92)}px "Cascadia Mono", Consolas, "DejaVu Sans Mono", Menlo, monospace`;
    ctx.textBaseline = 'top';
    ctx.textAlign = 'center';
  };

  const paint = (t) => {
    const frame = composeBackdrop(cols, rows, t, pointerX, pointerY);
    const w = window.innerWidth || 1280, h = window.innerHeight || 800;
    ctx.clearRect(0, 0, w, h);
    for (let y = 0; y < rows; y++) {
      const py = y * cellH;
      let runBg = frame.bgs[y * cols], runStart = 0;
      for (let x = 1; x <= cols; x++) {
        const nextBg = x < cols ? frame.bgs[y * cols + x] : null;
        if (nextBg !== runBg) {
          ctx.fillStyle = runBg;
          ctx.fillRect(runStart * cellW, py, (x - runStart) * cellW + 0.6, cellH + 0.6);
          runBg = nextBg;
          runStart = x;
        }
      }
    }
    for (let y = 0; y < rows; y++) {
      const py = y * cellH;
      for (let x = 0; x < cols; x++) {
        const k = y * cols + x;
        const ch = frame.chars[k];
        if (ch === ' ') continue;
        ctx.fillStyle = frame.colors[k];
        ctx.fillText(ch, (x + 0.5) * cellW, py);
      }
    }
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

  resize();
  paint(12.4);
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', onMove, { passive: true });
  if (motion()) raf = requestAnimationFrame(tick);

  return {
    element: canvas,
    destroy() {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
    },
  };
}
