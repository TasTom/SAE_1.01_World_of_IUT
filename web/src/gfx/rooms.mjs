// What stands inside: the walls of a room and what hangs on them, its furniture, its
// rugs; the dressing of a dungeon hall. The maps only say where one cannot walk and
// with which colour; here each shape becomes the thing its author had in mind.
// Nothing in this file changes where one may walk.
import { CLS } from './materials.mjs';

const PLASTER = [204, 194, 174];
const BRASS = [232, 182, 82];
const mix = (a, b, k) => a.map((v, i) => v * (1 - k) + b[i] * k);
// What the walls of a land are made of, by the colour its rooms are drawn with.
const WALLS = {
  stone: [CLS.PAVING, null, 0], slate: [CLS.STONE, 'rock', 0.65], sand: [CLS.PAVING, 'sand', 0.72], ash: [CLS.STONE, 'rock', 0.62],
  moss: [CLS.WOOD, 'wood', 0.48], shore: [CLS.WOOD, 'wall', 0.34], wood: [CLS.WOOD, 'wood', 0.68], snow: [CLS.WOOD, 'snow', 0.52], wheat: [CLS.PAVING, 'wheat', 0.52],
  cloth1: [CLS.SOIL, 'cloth1', 0.66], cloth2: [CLS.SOIL, 'cloth2', 0.66], cloth3: [CLS.SOIL, 'cloth3', 0.66], page: [CLS.PAVING, 'page', 0.72],
};

/** The floor a room is laid with: whatever most of it is drawn with. */
export function floorOf(area) {
  if (area.id === 'in-village-forge') return 'flagstone';
  const count = {};
  area.colors.forEach((row, y) => row.forEach((color, x) => { if (!area.blocked[y][x]) count[color] = (count[color] || 0) + 1; }));
  return Object.keys(count).sort((a, b) => count[b] - count[a])[0];
}

/** The colours of a room: warm Dofus-style contrast between luminous walls, darker timber and stone. */
export function roomColours(area, palette) {
  const [matter, tone, share] = WALLS[area.colors[1][1]] || WALLS.stone;
  palette.wood = mix([138, 86, 48], palette.wood, 0.38);
  // The timber takes something of the land too: silvered by frost, greened by the fens.
  if (tone && palette[tone]) palette.wood = mix(palette.wood, palette[tone], 0.22);
  palette.paving = mix([126, 118, 112], palette.paving, 0.42);
  palette.wall = tone ? mix(PLASTER, palette[tone] || PLASTER, share) : PLASTER;
  return matter;
}

/** The cells that are walls: the ring, and every partition that holds to it. */
export function wallsOf(area) {
  const { blocked, colors } = area, height = blocked.length, width = blocked[0].length, ring = colors[1][1], walls = new Set();
  const key = (x, y) => `${x},${y}`, edge = (x, y) => x <= 1 || y <= 1 || x >= width - 2 || y >= height - 2;
  const wooden = color => color === 'wood' || color === 'plank';
  const stack = [];
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (blocked[y][x] && edge(x, y)) { walls.add(key(x, y)); stack.push([x, y]); }
  while (stack.length) {
    const [x, y] = stack.pop();
    for (const [i, j] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
      if (!blocked[j]?.[i] || walls.has(key(i, j)) || wooden(colors[j][i]) || ['lava', 'water'].includes(colors[j][i])) continue;
      walls.add(key(i, j)); stack.push([i, j]);
    }
  }
  // Where the walls are of wood like the furniture, only a long straight run is a wall.
  for (let y = 2; y < height - 2; y++) for (let x = 2; x < width - 2;) {
    let end = x; while (end < width - 2 && blocked[y][end] && colors[y][end] === ring) end++;
    if (end - x >= 24) for (let i = x; i < end; i++) walls.add(key(i, y));
    x = Math.max(end, x + 1);
  }
  return walls;
}

const GLASS = [[96, 150, 104], [150, 96, 60], [92, 124, 160], [168, 140, 72], [132, 84, 110]];
const SPINES = [[150, 66, 60], [70, 98, 146], [92, 122, 74], [186, 150, 84], [120, 84, 150], [196, 184, 156]];

/** Crumbs, straw, shavings: which colour lies at this spot of a floor, if any. */
const CRUMBS = { moss: 'moss', marshfloor: 'soil', rockfloor: 'rock', shore: 'sand', sand: 'sand', snow: 'snow', ash: 'rock', crystal: 'crystal', grass: 'wheat', wheat: 'wheat', page: 'page', forestfloor: 'moss' };
export const crumbOf = (area, x, y, floor) => { const color = area.colors[y]?.[x]; return color === floor || area.blocked[y]?.[x] !== false ? null : CRUMBS[color] || null; };

export function furnishRoom({ area, palette, matter, walls, place, runs, lights, emitters, salt, hash, open, covered, entities = [] }) {
  const { blocked, colors } = area, height = blocked.length, width = blocked[0].length, slug = area.id.split('-').at(-1);
  const paint = (color, v = 1) => [...(typeof color === 'string' ? palette[color] || PLASTER : color).map(c => Math.min(1, c * v / 255)), 1];
  const box = (x, y, z, scale, color, v = 1, cls = CLS.WOOD, more = {}) => place('block', x, z, { y, scale, tint: paint(color, v), cls, ...more });
  const thing = (model, x, y, z, scale, color, v = 1, cls = CLS.WOOD, more = {}) => place(model, x, z, { y, scale, tint: paint(color, v), cls, ...more });
  const roll = (x, y, n = 0) => hash(x, y, salt + 200 + n);
  const candle = (x, y, z, glow = 0) => {
    thing('pillar', x, y, z, [0.13, 0.16, 0.13], [226, 214, 186], 1, CLS.CRYSTAL);
    place('flame', x, z, { y: y + 0.15, scale: [0.15, 0.3, 0.15], tint: [1, 0.8, 0.36, 1], flat: true, sway: 0.06 });
    if (glow) lights.push({ x, y: y + 0.7, z: z + 0.3, color: [1.25 * glow, 0.76 * glow, 0.3 * glow], radius: 3.4, flicker: true });
  };
  const bottle = (x, y, z, n) => { const c = GLASS[Math.floor(n * 5) % 5]; thing('pillar', x, y, z, [0.2, 0.3, 0.2], c, 1.1, CLS.CRYSTAL); thing('pillar', x, y + 0.3, z, [0.09, 0.14, 0.09], c, 1.3, CLS.CRYSTAL); };
  const mug = (x, y, z) => { thing('pillar', x, y, z, [0.24, 0.26, 0.24], 'wood', 1.25); thing('pillar', x, y + 0.26, z, [0.2, 0.05, 0.2], [236, 226, 200], 1, CLS.CRYSTAL); };
  const plate = (x, y, z) => { thing('pillar', x, y, z, [0.42, 0.05, 0.36], [206, 196, 176], 1, CLS.CRYSTAL); thing('rockA', x, y + 0.04, z, [0.24, 0.14, 0.2], [190, 128, 70], 1, CLS.SOIL); };
  const barrel = (x, z, big = 1, y = 0) => place('barrel', x, z, { y, scale: 1.75 * big, yaw: roll(x * 3, z * 3, 5) * 6 });
  const crate = (x, z, y = 0, big = 1) => place('crate', x, z, { y, scale: 1.45 * big, yaw: (roll(x * 5, z * 5, 6) - 0.5) * 0.5 });
  const sack = (x, z, y = 0, big = 1) => { thing('rockB', x, y, z, [0.85 * big, 0.75 * big, 0.75 * big], 'linen', 0.62, CLS.SOIL, { yaw: x * 7 }); thing('pillar', x, y + 0.66 * big, z, [0.2, 0.18, 0.2], 'linen', 0.5, CLS.SOIL); };
  const rug = (x, z, w, d, one = 'cloth1', two = 'cloth4') => {
    const flat = { radius: Math.max(w, d) };
    box(x, 0, z, [w, 0.03, d], one, 0.72, CLS.CLOTH, flat); box(x, 0.03, z, [w - 0.44, 0.015, d - 0.4], BRASS, 0.96, CLS.CLOTH, flat); box(x, 0.045, z, [w - 0.78, 0.015, d - 0.72], two, 0.92, CLS.CLOTH, flat); box(x, 0.055, z, [w - 1.15, 0.012, d - 1.05], one, 0.98, CLS.CLOTH, flat);
    // Beveled diamond corner rosettes soften the rectangular carpet corners.
    for (const s of [-1, 1]) for (const t of [-1, 1]) box(x + s * (w / 2 - 0.48), 0.048, z + t * (d / 2 - 0.46), [0.42, 0.016, 0.42], BRASS, 1.04, CLS.CLOTH, { yaw: Math.PI / 4 });
    const along = w >= d, long = (along ? w : d) - 1.4, n = Math.max(1, Math.round(long / 1.5));
    for (let i = 0; i < n; i++) { const t = n === 1 ? 0 : (i / (n - 1) - 0.5) * (long - 0.7); for (const [s, c, v] of [[0.86, BRASS, 1.02], [0.44, one, 1.32]]) box(x + (along ? t : 0), s > 0.5 ? 0.068 : 0.078, z + (along ? 0 : t), [Math.min(s, (along ? d : w) * 0.5), 0.015, Math.min(s, (along ? d : w) * 0.5)], c, v, CLS.CLOTH, { yaw: Math.PI / 4 }); }
    for (let t = -0.5; t <= 0.5; t += 0.45 / (along ? d : w)) for (const s of [-1, 1]) along ? box(x + s * (w / 2 + 0.1), 0, z + t * d, [0.2, 0.025, 0.09], two, 1.08, CLS.CLOTH) : box(x + t * w, 0, z + s * (d / 2 + 0.1), [0.09, 0.025, 0.2], two, 1.08, CLS.CLOTH);
  };

  // ---- walls -------------------------------------------------------------------------
  const furnished = new Set((area.flora || []).flatMap(plant => plant.cells.map(String)));
  const isWall = (x, y) => walls.has(`${x},${y}`), seen = (x, y) => [-1, 0, 1].some(dy => [-1, 0, 1].some(dx => open(x + dx, y + dy) || furnished.has(`${x + dx},${y + dy}`) || (blocked[y + dy]?.[x + dx] && !isWall(x + dx, y + dy))));
  const cells = [...walls].map(k => k.split(',').map(Number)).filter(([x, y]) => seen(x, y));
  const back = (x, y) => y <= 1, side = (x, y) => x <= 1 || x >= width - 2, front = (x, y) => y >= height - 2;
  // An inner partition is thinner than its cell and stands on its near edge.
  const partition = (x, y) => !back(x, y) && !side(x, y) && !front(x, y) && (isWall(x - 1, y) || isWall(x + 1, y)) && !isWall(x, y - 1) && !isWall(x, y + 1);
  const tall = (x, y) => (back(x, y) ? 2.45 : front(x, y) ? 0.25 : side(x, y) ? 1.1 : partition(x, y) ? 1.25 : 1);
  const skin = { tint: paint('wall'), cls: matter, id: 1 };
  runs(cells.filter(([x, y]) => !partition(x, y)), tall, skin);
  for (const [x, y] of cells) {
    const thin = partition(x, y), z = thin ? y + 0.78 : y + 0.5, high = tall(x, y), faced = open(x, y + 1) || (blocked[y + 1] && !isWall(x, y + 1)), bare = y + 1.02;
    if (thin) box(x + 0.5, 0, z, [1, high, 0.44], 'wall', 1, matter, { id: 1 });
    box(x + 0.5, high, z, [1, 0.12, thin ? 0.56 : 1.04], 'wood', 0.5, CLS.WOOD, { id: 62 });
    if (!faced || front(x, y)) continue;
    // Boards at the foot of the wall, a rail above them.
    box(x + 0.5, 0, bare, [0.94, thin ? 0.42 : 0.72, 0.1], 'wood', 0.5 + (x % 2) * 0.09, CLS.WOOD, { id: 64 });
    box(x + 0.5, thin ? 0.42 : 0.72, bare + 0.02, [1, 0.09, 0.14], 'wood', 0.8, CLS.WOOD, { id: 65 });
    if (thin) {
      if (x % 9 === 4) candle(x + 0.5, high + 0.12, z, 1);
      if (x % 9 === 0) { box(x + 0.5, 0, bare + 0.04, [0.3, high + 0.1, 0.16], 'wood', 0.66, CLS.WOOD, { id: 63 }); }
      if (x % 9 === 7) hang(x + 0.5, 0.5, bare + 0.06, 0.62, x);
      continue;
    }
    if (!back(x, y)) continue;
    if (x % 7 === 3) {
      // Half-timber post with warm wrought-iron sconce, brass rim and soft flickering glow.
      box(x + 0.5, 0, y + 1.06, [0.36, 2.52, 0.22], 'wood', 0.56, CLS.WOOD, { id: 63 });
      box(x + 0.5, 1.28, y + 1.18, [0.28, 0.10, 0.24], [64, 60, 72], 1, CLS.METAL);
      box(x + 0.5, 1.38, y + 1.24, [0.26, 0.08, 0.26], BRASS, 1, CLS.METAL);
      place('flame', x + 0.5, y + 1.26, { y: 1.48, scale: [0.22, 0.44, 0.22], tint: [1, 0.78, 0.34, 1], flat: true, sway: 0.05 });
      lights.push({ x: x + 0.5, y: 1.75, z: y + 1.9, color: [1.85, 1.04, 0.42], radius: 5.8, flicker: true });
    } else if (x % 14 === 7) windowAt(x, y);
    else if (x % 14 === 0) hang(x, 1.0, y + 1.1, 1.15, x);
  }

  function windowAt(x, y) {
    // Deep warm-framed panes with brass curtain rod, rich drapes and bright morning spill.
    const z = y + 1.05;
    box(x, 0.84, z, [2.04, 1.38, 0.14], 'wood', 0.38, CLS.WOOD, { id: 66 });
    for (const i of [-1, 0, 1]) for (const j of [0, 1]) place('block', x + i * 0.52, z + 0.06, { y: 0.96 + j * 0.58, scale: [0.46, 0.52, 0.06], tint: [0.54, 0.74, 0.96, 1], cls: CLS.EMISSIVE, flat: true, glow: 0.95 });
    for (const s of [-1, 1]) box(x + s * 1.14, 0.78, z + 0.11, [0.44, 1.54, 0.14], 'cloth1', 1.02 + s * 0.08, CLS.CLOTH);
    box(x, 2.26, z + 0.13, [2.98, 0.09, 0.12], BRASS, 0.96, CLS.METAL);
    box(x, 0.78, z + 0.14, [2.22, 0.10, 0.34], 'wood', 1.08);
    if (roll(x, y, 1) < 0.6) { thing('pillar', x + 0.5, 0.88, z + 0.18, [0.26, 0.22, 0.24], [190, 96, 62], 1, CLS.SOIL); place('flowers', x + 0.5, z + 0.18, { y: 1.02, scale: 0.68 }); }
    lights.push({ x, y: 1.65, z: y + 2.7, color: [0.68, 0.88, 1.28], radius: 4.6 });
  }

  // What hangs there tells the trade of the house.
  function hang(x, y, z, size, n) {
    const which = Math.floor(roll(n, 3, 2) * 3), deep = CLS.CLOTH;
    if (slug === 'atelier' || slug === 'forge') {
      for (const [i, dx] of [-0.75, -0.25, 0.25, 0.75].entries()) {
        const long = size * (0.62 + roll(n + i, 4) * 0.3), px = x + dx * size * 1.3;
        box(px, y + size - long, z, [0.09, long, 0.07], 'wood', 1.15);
        if (slug === 'forge' && i % 2) { box(px, y + size - long, z + 0.02, [0.15, long * 0.72, 0.05], [196, 200, 214], 1, CLS.METAL); box(px, y + size - long * 0.3, z + 0.03, [0.34, 0.07, 0.08], 'metal', 1.1, CLS.METAL); }
        else box(px, y + size - long, z + 0.03, [[0.36, 0.16, 0.1], [0.12, 0.3, 0.08], [0.3, 0.09, 0.16], [0.2, 0.2, 0.08]][(i + which) % 4], [168, 172, 186], 1, CLS.METAL);
      }
      box(x, y + size, z, [size * 2.5, 0.08, 0.1], 'wood', 0.8);
    } else if (slug === 'herbes' || slug === 'logis' && which === 0) {
      box(x, y + size, z, [size * 2.6, 0.05, 0.05], 'linen', 0.8, CLS.SOIL);
      for (let i = 0; i < 5; i++) { const px = x + (i - 2) * 0.5 * size, long = size * (0.45 + roll(n + i, 5) * 0.3); place('bush', px, z + 0.08, { y: y + size - long, scale: [0.42 * size, long * 0.9, 0.3], tint: paint(['moss', 'flower', 'wheat', 'grass'][Math.floor(roll(n + i, 6) * 4)] || 'moss', 1.25), yaw: i }); box(px, y + size - 0.14, z + 0.08, [0.08, 0.16, 0.08], 'linen', 0.9, CLS.SOIL); }
    } else if (slug === 'archives') {
      // A chart, its two rods.
      box(x, y, z, [size * 1.7, size, 0.05], 'page', 0.95, CLS.PAVING);
      for (const j of [0, 1]) box(x, y + j * size - 0.05, z + 0.03, [size * 1.9, 0.1, 0.12], 'wood', 0.6);
      for (let i = 0; i < 5; i++) box(x + (roll(n + i, 7) - 0.5) * size * 1.2, y + size * (0.2 + roll(n + i, 8) * 0.6), z + 0.04, [0.3, 0.07, 0.03], i % 2 ? 'cloth1' : 'script', 1, deep);
    } else {
      // A tapestry with the sign of the house, or a round shield between two plates.
      const [one, two] = [['cloth1', 'cloth4'], ['cloth2', 'cloth4'], ['cloth3', 'linen']][which];
      box(x, y, z, [size * 1.35, size * 1.15, 0.05], one, 0.85, deep); box(x, y + 0.08, z + 0.03, [size * 1.1, size, 0.04], one, 1.15, deep);
      box(x, y + size * 0.36, z + 0.06, [size * 0.46, size * 0.46, 0.04], two, 1.1, deep); box(x, y + size * 0.48, z + 0.08, [size * 0.2, size * 0.22, 0.04], one, 0.8, deep);
      box(x, y + size * 1.15, z + 0.03, [size * 1.6, 0.08, 0.1], 'wood', 0.75);
      for (let i = -2; i <= 2; i++) box(x + i * size * 0.27, y - 0.12, z, [0.1, 0.14, 0.05], two, 1, deep);
    }
  }

  // ---- furniture ---------------------------------------------------------------------
  // Fire and water were carved out of the ground already; their stones are still to come.
  const gone = (x, y) => covered.has(`${x},${y}`) && !['lava', 'water'].includes(colors[y][x]);
  const inside = [], taken = new Set();
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const id = `${x},${y}`; if (!blocked[y][x] || walls.has(id) || taken.has(id) || gone(x, y)) continue;
    const stack = [[x, y]], group = []; taken.add(id);
    while (stack.length) { const [i, j] = stack.pop(); group.push([i, j]); for (const [p, q] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) { const k = `${p},${q}`; if (blocked[q]?.[p] && !walls.has(k) && !taken.has(k) && !gone(p, q)) { taken.add(k); stack.push([p, q]); } } }
    const xs = group.map(c => c[0]), ys = group.map(c => c[1]), tones = group.map(([i, j]) => colors[j][i]);
    const at = { cells: group, x: Math.min(...xs), y: Math.min(...ys), has: color => tones.includes(color) };
    at.w = Math.max(...xs) - at.x + 1; at.h = Math.max(...ys) - at.y + 1; at.cx = at.x + at.w / 2; at.cz = at.y + at.h / 2; inside.push(at);
  }
  const legs = (g, deep, high) => { for (const s of [-1, 1]) for (const t of [-1, 1]) box(g.cx + s * (g.w / 2 - 0.55), 0, g.cz + t * (deep / 2 - 0.16), [0.2, high, 0.2], 'wood', 0.55); };
  const board = (g, w, deep, high, v = 1) => { box(g.cx, high, g.cz, [w, 0.13, deep], 'wood', v); box(g.cx, high - 0.12, g.cz, [w - 0.3, 0.12, deep - 0.2], 'wood', 0.5); };

  const make = {
    hearth(g) {
      const mouth = 3, face = g.y + g.h - 0.7, pier = (g.w - mouth) / 2 - 0.1, stone = matter === CLS.STONE ? 'wall' : 'paving', bricks = CLS.STONE;
      for (const s of [-1, 1]) box(g.cx + s * (mouth / 2 + pier / 2), 0, g.y + (g.h - 0.7) / 2, [pier, 1.35, g.h - 0.7], stone, 0.92, bricks);
      box(g.cx, 0, g.y + 0.6, [mouth, 1.35, 1.2], [26, 18, 18], 1, bricks);
      box(g.cx, 0.08, g.y + 0.82, [mouth - 0.3, 0.22, 0.65], [255, 112, 26], 1, CLS.EMISSIVE);
      box(g.cx, 1.2, face - 0.75, [mouth + 0.5, 0.2, 0.6], stone, 1.24, bricks); box(g.cx, 1.38, face - 0.75, [g.w * 0.96, 0.16, 0.84], 'wood', 0.82);
      // Curved arched chimney breast & sculpted stone corbels softening the fireplace box.
      for (const s of [-1, 1]) { thing('pillar', g.cx + s * (mouth / 2 + 0.24), 0.12, face - 0.46, [0.34, 1.18, 0.34], stone, 1.05, bricks); box(g.cx + s * (g.w * 0.48), 1.42, face - 0.75, [0.16, 0.18, 0.88], BRASS, 0.96, CLS.METAL); }
      thing('pillar', g.cx, 1.4, g.y + g.h * 0.36, [g.w * 0.56, 0.86, g.h * 0.48], stone, 0.82, bricks); thing('pillar', g.cx, 2.24, g.y + g.h * 0.32, [g.w * 0.34, 0.76, g.h * 0.34], stone, 0.7, bricks);
      box(g.cx, 0, face + 0.3, [mouth + 1.6, 0.1, 0.75], stone, 0.7, bricks);
      box(g.cx, 0.10, face + 0.62, [mouth + 0.8, 0.16, 0.08], [64, 60, 72], 1, CLS.METAL);
      for (const [i, dx] of [-0.8, 0, 0.8].entries()) { thing('pillar', g.cx + dx * 0.7, 0.1, face + 0.02, [1, 0.24, 0.26], [70, 44, 30], 1, CLS.WOOD, { yaw: (i - 1) * 0.4 }); place('flame', g.cx + dx * 0.75, face - 0.02, { y: 0.2, scale: [0.85, 0.95 + (i % 2) * 0.55, 0.4], tint: [1, 0.5, 0.13, 1], flat: true, sway: 0.14 }); place('flame', g.cx + dx * 0.6, face + 0.08, { y: 0.2, scale: [0.42, 0.65, 0.25], tint: [1, 0.88, 0.42, 1], flat: true, sway: 0.2 }); }
      for (const [i, t] of [-0.4, -0.27, 0.27, 0.4].entries()) i % 2 ? bottle(g.cx + t * g.w, 1.52, face - 0.7, roll(g.x, i, 9)) : candle(g.cx + t * g.w, 1.52, face - 0.7);
      lights.push({ x: g.cx, y: 0.9, z: face + 1.2, color: [2.6, 1.25, 0.42], radius: 8.5, flicker: true });
      emitters.push({ type: 'ember', x: g.cx, y: 0.7, z: face - 0.2 });
      if (slug === 'forge') { for (const s of [-1, 1]) { box(g.cx + s * 3.6, 0, face + 0.2, [0.9, 0.7, 0.7], 'wood', 0.7); thing('rockA', g.cx + s * 3.6, 0.6, face + 0.2, [0.9, 0.5, 0.7], [44, 40, 46], 1, CLS.STONE); } }
      else { for (let i = 0; i < 6; i++) thing('pillar', g.x + 0.5 + (i % 3) * 0.32, Math.floor(i / 3) * 0.24, face + 0.2, [0.28, 0.24, 0.6], [124, 84, 52], 0.9 + (i % 2) * 0.25); }
    },
    trough(g) {
      for (const s of [-1, 1]) { box(g.cx, 0, g.cz + s * (g.h / 2 - 0.1), [g.w + 0.3, 0.36, 0.3], 'paving', 0.9, CLS.STONE); box(g.cx + s * (g.w / 2), 0, g.cz, [0.3, 0.36, g.h - 0.2], 'paving', 0.8, CLS.STONE); }
      box(g.x + 2, 0.1, g.y + g.h - 0.4, [0.14, 0.9, 0.1], [170, 174, 188], 1, CLS.METAL, { yaw: 0.4 }); barrel(g.x + g.w + 0.1, g.y + 0.6, 0.5);
    },
    ingots(g) {
      for (let y = g.y; y < g.y + g.h; y += 2) for (let x = g.x; x < g.x + g.w; x += 4) {
        box(x + 2, 0, y + 1, [3.4, 0.14, 1.5], 'wood', 0.6);
        for (let k = 0; k < 2; k++) for (let i = 0; i < 6 - k * 2; i++) box(x + 0.9 + k * 0.45 + i * 0.44, 0.14 + k * 0.24, y + 1, [0.36, 0.22, 1.25], [198, 116, 70], 0.8 + roll(x + i, y + k, 10) * 0.5, CLS.METAL);
      }
    },
    coal(g) {
      for (let i = 0; i < 16; i++) { const a = i * 2.4, r = Math.sqrt(i / 16); thing(['rockA', 'rockB', 'rockC'][i % 3], g.cx + Math.cos(a) * r * g.w * 0.36, 0, g.cz + Math.sin(a) * r * g.h * 0.34, [1.1, 0.95 - r * 0.6, 1], [52, 48, 56], 0.8 + roll(i, 3, 11) * 0.7, CLS.STONE, { yaw: a }); }
      box(g.cx + 1.2, 0.2, g.cz + 0.7, [0.1, 1.5, 0.1], 'wood', 1.1); box(g.cx + 1.2, 0.2, g.cz + 0.78, [0.42, 0.4, 0.08], [170, 174, 188], 0.9, CLS.METAL);
    },
    seal(g) {
      // Rotated octagonal-feel stone altar tiers softening the arcane seal silhouette.
      for (const [k, v] of [[1, 0.7], [0.8, 0.9], [0.56, 1.1]].entries()) {
        box(g.cx, k * 0.22, g.cz, [g.w * v[0], 0.22, g.h * v[0]], 'rock', v[1], CLS.STONE, k === 1 ? { yaw: Math.PI / 4 } : {});
      }
      thing('pillar', g.cx, 0.64, g.cz, [g.w * 0.42, 0.08, g.h * 0.42], BRASS, 0.98, CLS.METAL);
      place('crystal', g.cx, g.cz, { y: 0.72, scale: [1, 1.72, 1], tint: paint('crystal', 1.3), cls: CLS.CRYSTAL });
      for (const s of [-1, 1]) for (const t of [-1, 1]) candle(g.cx + s * g.w * 0.4, 0.22, g.cz + t * g.h * 0.38);
      lights.push({ x: g.cx, y: 1.8, z: g.cz + 1, color: [0.85, 0.7, 1.7], radius: 6 });
    },
    planter(g) {
      box(g.cx, 0, g.cz, [g.w, 0.42, 0.9], 'wood', 0.7); box(g.cx, 0.4, g.cz, [g.w - 0.16, 0.05, 0.72], [70, 54, 42], 1, CLS.SOIL);
      for (let i = 0; i < g.w * 1.4; i++) {
        const px = g.x + 0.4 + i / 1.4, n = roll(g.x + i, g.y, 12), model = n < 0.34 ? 'tuft' : n < 0.66 ? 'flowers' : n < 0.86 ? 'bush' : 'mushrooms';
        place(model, px, g.cz + (roll(i, g.y, 13) - 0.5) * 0.3, { y: 0.42, scale: { tuft: 0.8, flowers: 1.05, bush: 0.62, mushrooms: 0.85 }[model], yaw: n * 9, sway: 0.02 });
      }
    },
    anvil(g) {
      box(g.cx, 0, g.cz, [g.w * 0.86, 0.12, g.h * 0.8], 'paving', 0.72, CLS.STONE);
      const steel = [150, 156, 176], z = g.cz + 0.2;
      place('stump', g.cx, z, { y: 0.1, scale: [1.35, 1.2, 1] }); box(g.cx, 0.6, z, [0.9, 0.16, 0.6], steel, 0.8, CLS.METAL); box(g.cx, 0.74, z, [0.5, 0.24, 0.4], steel, 0.7, CLS.METAL);
      box(g.cx + 0.1, 0.96, z, [1.5, 0.3, 0.62], steel, 1.15, CLS.METAL); box(g.cx - 0.9, 1.04, z, [0.5, 0.18, 0.36], steel, 1.1, CLS.METAL); box(g.cx - 1.2, 1.08, z, [0.3, 0.1, 0.2], steel, 1.2, CLS.METAL);
      place('block', g.cx + 0.25, z, { y: 1.27, scale: [1.3, 0.07, 0.15], yaw: 0.25, tint: [1, 0.46, 0.14, 1], cls: CLS.EMISSIVE, flat: true });
      lights.push({ x: g.cx, y: 1.7, z: z + 0.6, color: [1.3, 0.55, 0.2], radius: 3 });
      barrel(g.x + 0.8, g.cz - 0.6, 0.6); box(g.x + g.w - 0.8, 0.1, g.cz - 0.3, [0.12, 0.85, 0.12], 'wood', 1.1); box(g.x + g.w - 0.8, 0.85, g.cz - 0.3, [0.5, 0.24, 0.26], steel, 0.9, CLS.METAL);
    },
    larder(g) {
      box(g.cx, 0, g.cz - 0.3, [g.w - 0.2, 1.9, g.h - 0.9], 'wood', 0.6); for (const s of [-1, 1]) { box(g.cx + s * g.w * 0.23, 0.12, g.cz + g.h / 2 - 0.72, [g.w * 0.42, 1.6, 0.1], 'wood', 0.95); thing('pillar', g.cx + s * 0.2, 0.84, g.cz + g.h / 2 - 0.64, [0.12, 0.16, 0.1], BRASS, 1.05, CLS.METAL); }
      box(g.cx, 1.9, g.cz - 0.3, [g.w + 0.08, 0.12, g.h - 0.62], 'wood', 0.82); box(g.cx, 2.02, g.cz - 0.3, [g.w * 0.72, 0.12, g.h - 0.8], BRASS, 0.9, CLS.METAL);
    },
    books(g) {
      box(g.cx, 0, g.cz - 0.1, [g.w, 1.7, 0.6], 'wood', 0.36); box(g.cx, 1.7, g.cz - 0.06, [g.w + 0.16, 0.12, 0.8], 'wood', 0.62); box(g.cx, 1.81, g.cz + 0.28, [g.w + 0.12, 0.05, 0.08], BRASS, 0.96, CLS.METAL);
      for (const [r, y] of [0.1, 0.92].entries()) {
        box(g.cx, y - 0.05, g.cz + 0.24, [g.w, 0.06, 0.24], 'wood', 0.8);
        for (let x = g.x + 0.2; x < g.x + g.w - 0.2;) { const n = roll(Math.round(x * 10), g.y * 3 + r, 14), wide = 0.2 + n * 0.22; if (n > 0.08) box(x + wide / 2, y, g.cz + 0.24, [wide * 0.92, 0.46 + n * 0.24, 0.2], SPINES[Math.floor(n * 97) % 6], 0.75 + (n * 13 % 1) * 0.5, CLS.PAVING); x += wide; }
      }
      for (let i = g.x + 3; i < g.x + g.w; i += 7) i % 2 ? candle(i, 1.82, g.cz, 0.8) : box(i, 1.82, g.cz, [0.7, 0.16, 0.5], SPINES[i % 6], 1, CLS.PAVING, { yaw: 0.4 });
    },
    bottles(g) {
      box(g.cx, 0, g.cz - 0.2, [g.w, 1.5, 0.4], 'wood', 0.4);
      for (const y of [0.55, 1.12]) { box(g.cx, y, g.cz, [g.w, 0.08, 0.7], 'wood', 0.95); for (let i = 0; i < g.w * 1.8; i++) if (roll(g.x + i, y * 10, 15) > 0.15) bottle(g.x + 0.35 + i / 1.8, y + 0.08, g.cz + 0.1, roll(g.x + i, y * 10, 16)); }
      for (let i = 0; i < g.w - 1; i += 2) barrel(g.x + 0.9 + i, g.cz + 0.1, 0.52);
    },
    bar(g) {
      box(g.cx, 0, g.cz, [g.w - 0.1, 0.85, 0.62], 'wood', 0.5);
      for (let i = 0; i < g.w * 1.5; i++) box(g.x + 0.4 + i / 1.5, 0.06, g.cz + 0.32, [0.56, 0.72, 0.06], 'wood', i % 2 ? 0.72 : 0.86);
      box(g.cx, 0.85, g.cz, [g.w + 0.24, 0.15, 1.04], 'wood', 1.28);
      // Warm brass footrail & cushioned round velvet barstools.
      box(g.cx, 0.16, g.cz + 0.48, [g.w - 0.3, 0.06, 0.08], BRASS, 0.96, CLS.METAL);
      for (let i = 0; i < g.w - 1; i++) { const n = roll(g.x + i, g.y, 17), px = g.x + 0.8 + i, z = g.cz + (n - 0.5) * 0.3; n < 0.4 ? mug(px, 1.0, z) : n < 0.55 ? bottle(px, 1.0, z, n * 7 % 1) : n < 0.68 ? plate(px, 1.0, z) : n > 0.9 ? candle(px, 1.0, z, 1) : 0; }
      barrel(g.x + g.w - 1.1, g.cz - 0.05, 0.62, 1.0); box(g.x + g.w - 1.1, 1.3, g.cz + 0.42, [0.12, 0.12, 0.32], BRASS, 1.05, CLS.METAL);
      for (let i = 1; i < g.w; i += 3) { thing('pillar', g.x + i + 0.4, 0, g.y + 1.15, [0.14, 0.42, 0.14], 'wood', 0.5); thing('pillar', g.x + i + 0.4, 0.42, g.y + 1.15, [0.52, 0.08, 0.46], 'wood', 1.05); thing('pillar', g.x + i + 0.4, 0.48, g.y + 1.15, [0.44, 0.08, 0.38], 'cloth1', 0.96, CLS.CLOTH); }
    },
    table(g) {
      const deep = g.h - 1.35, wide = g.w - 0.9, top = 0.82;
      legs(g, deep, 0.7); board(g, wide, deep, 0.69, 1.05);
      // Brass corner clasps & rounded ceramic pitcher centerpiece.
      for (const s of [-1, 1]) for (const t of [-1, 1]) box(g.cx + s * (wide / 2 - 0.06), 0.7, g.cz + t * (deep / 2 - 0.06), [0.14, 0.14, 0.14], BRASS, 0.98, CLS.METAL);
      if (roll(g.x, g.y, 18) < 0.6) box(g.cx, top, g.cz, [wide * 0.4, 0.02, deep + 0.05], roll(g.x, g.y, 19) < 0.5 ? 'cloth1' : 'cloth2', 0.95, CLS.CLOTH);
      for (const s of [-1, 1]) { box(g.cx, 0.34, g.cz + s * (g.h / 2 - 0.26), [wide - 0.3, 0.1, 0.4], 'wood', 0.86); for (const t of [-1, 1]) thing('pillar', g.cx + t * (wide / 2 - 0.5), 0, g.cz + s * (g.h / 2 - 0.26), [0.16, 0.34, 0.26], 'wood', 0.52); }
      candle(g.cx, top + 0.02, g.cz, 1);
      thing('pillar', g.cx + 0.46, top, g.cz - 0.08, [0.24, 0.28, 0.24], [190, 108, 66], 1, CLS.SOIL);
      const n = Math.floor(wide);
      for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const r = roll(g.x + i, g.y + s, 20), px = g.cx - wide / 2 + (i + 0.5) * wide / n, z = g.cz + s * deep * 0.27; if (Math.abs(px - g.cx) < 0.35) continue; r < 0.34 ? plate(px, top, z) : r < 0.66 ? mug(px, top, z) : r < 0.78 ? bottle(px, top, z, r * 9 % 1) : 0; }
    },
    herbs(g) {
      const deep = g.h - 1, top = 0.82; legs(g, deep, 0.7); board(g, g.w - 0.4, deep, 0.69, 1.05); candle(g.x + 0.8, top, g.cz - 0.4, 1);
      thing('pillar', g.cx + 0.2, top, g.cz, [0.7, 0.34, 0.6], 'rock', 0.95, CLS.STONE); box(g.cx + 0.4, top + 0.3, g.cz, [0.1, 0.5, 0.1], 'wood', 1.2, CLS.WOOD, { yaw: 0.4 });
      for (let i = 0; i < g.w - 1; i++) { const r = roll(g.x + i, g.y, 21), z = g.cz + (r - 0.5) * deep * 0.6; if (Math.abs(g.x + 1 + i - g.cx) < 0.8) continue; r < 0.4 ? place('bush', g.x + 1 + i, z, { y: top, scale: [0.5, 0.26, 0.36], tint: paint('moss', 1.4), yaw: r * 9 }) : r < 0.75 ? bottle(g.x + 1 + i, top, z, r * 7 % 1) : box(g.x + 1 + i, top, z, [0.5, 0.05, 0.4], 'page', 1, CLS.PAVING, { yaw: 0.3 }); }
    },
    bench(g) {
      const deep = Math.min(1, g.h - 0.1), top = 0.95, big = g.h > 1; const d = big ? g.h - 1 : deep;
      box(g.cx, 0.3, g.cz, [g.w - 0.6, 0.08, d * 0.8], 'wood', 0.6); for (let x = g.x + 0.4; x <= g.x + g.w - 0.3; x += (g.w - 0.8) / Math.max(1, Math.round(g.w / 4))) box(x, 0, g.cz, [0.26, 0.82, d * 0.86], 'wood', 0.52);
      box(g.cx, 0.82, g.cz, [g.w - 0.1, 0.14, d], 'wood', 1.08);
      for (let i = 0; i < g.w - 1; i++) {
        const r = roll(g.x + i, g.y, 22), px = g.x + 0.8 + i, z = g.cz + (roll(i, g.y, 23) - 0.5) * d * 0.5;
        if (r < 0.2) { box(px, top, z, [0.09, 0.09, 0.55], 'wood', 1.3, CLS.WOOD, { yaw: r * 9 }); box(px + 0.05, top, z - 0.24, [0.34, 0.16, 0.16], [168, 172, 186], 1, CLS.METAL, { yaw: r * 9 }); }
        else if (r < 0.4) box(px, top, z, [0.95, 0.09, 0.26], 'wood', 1.4, CLS.WOOD, { yaw: (r - 0.3) * 4 });
        else if (r < 0.54) thing('rockC', px, top, z, [0.4, 0.2, 0.34], 'wheat', 1.2, CLS.SOIL);
        else if (r < 0.66) bottle(px, top, z, r * 11 % 1);
        else if (r > 0.88) candle(px, top, z, 1);
        if (i % 3 === 1) crate(px, g.cz + 0.1, 0.02, 0.44);
      }
    },
    kegs(g) { for (let i = 0; i < g.w - 1; i += 1.15) barrel(g.x + 0.8 + i, g.cz, 0.98); },
    trestle(g) { box(g.cx, 0, g.cz, [0.2, 0.55, 0.7], 'wood', 0.6); box(g.cx, 0.55, g.cz, [g.w - 0.1, 0.12, 0.34], 'wood', 0.9); if (g.x < 16) box(g.cx, 0.67, g.cz, [2.3, 0.14, 0.62], 'wood', 1.35); },
    stairs(g) {
      for (let i = 0; i < g.h; i++) { const rise = (g.h - i) * 0.24, z = g.y + i + 0.5; box(g.cx, 0, z, [g.w - 0.5, rise, 1], 'wood', i % 2 ? 0.52 : 0.6); box(g.cx, rise, z + 0.04, [g.w - 0.4, 0.09, 1.02], 'wood', i % 2 ? 1 : 1.12); box(g.cx, rise + 0.09, z, [g.w * 0.42, 0.03, 0.96], 'cloth1', 0.95, CLS.CLOTH); }
      for (const s of [-1, 1]) for (let i = 0; i < g.h; i++) box(g.cx + s * (g.w / 2 - 0.18), 0, g.y + i + 0.5, [0.16, (g.h - i) * 0.24 + 0.5, i % 2 ? 0.16 : 0.24], 'wood', 0.7);
    },
    bin(g) {
      for (const s of [-1, 1]) { box(g.cx, 0, g.cz + s * (g.h / 2 - 0.2), [g.w - 0.2, 0.6, 0.16], 'wood', 0.85); box(g.cx + s * (g.w / 2 - 0.2), 0, g.cz, [0.16, 0.6, g.h - 0.4], 'wood', 0.7); }
      for (let i = 0; i < 12; i++) thing('rockA', g.x + 0.7 + (i % 4) * (g.w - 1.4) / 3, 0.2, g.y + 0.6 + Math.floor(i / 4) * (g.h - 1.2) / 2, [1.1, 0.3 + roll(i, g.x, 24) * 0.3, 0.9], 'wheat', 0.8 + roll(i, g.x, 25) * 0.5, CLS.SOIL, { yaw: i });
    },
    cart(g) {
      box(g.cx, 0.45, g.cz, [g.w - 0.6, 0.14, g.h - 1], 'wood', 0.95); for (const s of [-1, 1]) { box(g.cx, 0.55, g.cz + s * (g.h / 2 - 0.55), [g.w - 0.6, 0.36, 0.1], 'wood', 0.75); for (const t of [-1, 1]) thing('pillar', g.cx + t * (g.w / 2 - 0.8), 0, g.cz + s * (g.h / 2 - 0.35), [0.8, 0.8, 0.16], 'wood', 0.5); }
      sack(g.cx - 0.8, g.cz, 0.55); crate(g.cx + 0.6, g.cz, 0.58, 0.9); box(g.x + g.w, 0.4, g.cz, [1.4, 0.1, 0.12], 'wood', 0.8);
    },
    rack(g) {
      box(g.cx, 0, g.cz, [0.6, 1.1, g.h], 'wood', 0.45); box(g.cx, 1.1, g.cz, [0.9, 0.1, g.h + 0.1], 'wood', 0.95);
      for (let i = 0; i < g.h * 1.6; i++) { const z = g.y + 0.3 + i / 1.6, r = roll(g.x, i, 26); slug === 'forge' ? (box(g.cx + 0.1, 1.2, z, [0.7, 0.1, 0.12], i % 2 ? [186, 190, 204] : 'wood', 1.1, CLS.METAL, { yaw: (r - 0.5) * 0.4 })) : r < 0.7 ? bottle(g.cx, 1.2, z, r * 8 % 1) : thing('pillar', g.cx, 1.2, z, [0.36, 0.3, 0.32], [176, 96, 66], 1, CLS.SOIL); }
    },
    pile(g) {
      const has = new Set(g.cells.map(String)), soft = slug === 'herbes' || slug === 'logis';
      for (let y = g.y; y < g.y + g.h; y++) for (let x = g.x; x < g.x + g.w; x++) {
        if (!has.has(`${x},${y}`)) continue; const r = roll(x, y, 27), px = x + 0.5 + (r - 0.5) * 0.2, z = y + 0.5;
        if (soft) { sack(px, z, 0, 1 + r * 0.2); continue; }
        r < 0.2 ? barrel(px, z, 0.85) : r < 0.32 ? sack(px, z) : crate(px, z, 0, 0.95 + r * 0.12);
        if (r > 0.62 && y === g.y) crate(px, z, 0.74, 0.8);
      }
    },
  };
  const which = g => {
    if (g.has('lava')) return 'hearth'; if (g.has('water')) return 'trough'; if (g.has('copper')) return 'ingots'; if (g.has('ash')) return 'coal'; if (g.has('slate')) return 'seal'; if (g.has('moss')) return 'planter';
    if (g.has('stone')) return slug === 'forge' ? 'anvil' : 'larder';
    if (g.w === 1) return 'rack';
    if (g.h === 1) return g.w >= 20 ? 'books' : g.w === 2 ? 'trestle' : g.w === 3 ? 'kegs' : slug === 'auberge' ? (g.y < 6 ? 'bottles' : 'bar') : 'bench';
    if (g.h >= 6 && g.w === 5) return 'stairs';
    if (g.h === 3 && slug === 'auberge' || slug === 'archives') return 'table';
    if (g.h === 3 && g.w === 7) return slug === 'atelier' ? 'bench' : 'herbs';
    if (g.h === 3 && g.w === 5 && slug === 'atelier') return g.y === 20 ? 'cart' : 'bin';
    return 'pile';
  };
  for (const g of inside) { make[which(g)](g); g.cells.forEach(([x, y]) => covered.add(`${x},${y}`)); }
  walls.forEach(k => covered.add(k));
  if (area.flora) {
    // The home is furnished by its owner; its rug lies where the map wove it.
    const woven = []; colors.forEach((row, y) => row.forEach((color, x) => { if (/^cloth/.test(color) && open(x, y)) woven.push([x, y]); }));
    if (woven.length) { const xs = woven.map(c => c[0]), ys = woven.map(c => c[1]), left = Math.min(...xs), top = Math.min(...ys), w = Math.max(...xs) - left + 1, d = Math.max(...ys) - top + 1; rug(left + w / 2, top + d / 2, w, d, ...(area.cloths || [])); }
    return inside.map(which);
  }

  // ---- floor -------------------------------------------------------------------------
  const cloths = [['cloth1', 'cloth4'], ['cloth2', 'cloth4'], ['cloth3', 'linen']][Math.floor(hash(area.id.length, 7, salt) * 3)];
  if (slug !== 'archives') rug(32.5, height - 3.4, 3.2, 1.7, ...cloths);
  if (slug === 'archives') rug(32.5, 12, 5, 16, ...cloths);
  else if (slug === 'auberge') { rug(32.5, 13, 8.4, 4.6, ...cloths); rug(48.5, 14.5, 5, 3, 'cloth2', 'linen'); }
  else if (slug !== 'forge') { rug(slug === 'atelier' ? 30.5 : 27.5, 13.7, 11, 5.4, ...cloths); rug(32, 5, 5, 2.6, 'cloth3', 'cloth4'); }
  // Along the walls, what is put down and forgotten: small, and close to the boards.
  for (const [x, y] of cells) {
    const r = roll(x, y, 30), px = x + 0.5, z = y + 1.24;
    if (r > 0.2 || !open(x, y + 1) || front(x, y) || entities.some(e => Math.abs(e.x - x) < 2 && Math.abs(e.y - y - 1) < 2)) continue;
    if (r < 0.05) barrel(px, z, 0.5); else if (r < 0.09) crate(px, z, 0, 0.5); else if (r < 0.13) sack(px, z, 0, 0.55);
    else if (r < 0.17) { thing('pillar', px, 0, z, [0.42, 0.42, 0.38], [176, 96, 66], 0.9, CLS.SOIL); thing('pillar', px, 0.42, z, [0.28, 0.1, 0.26], [176, 96, 66], 1.15, CLS.SOIL); }
    else { box(px, 0, y + 1.16, [0.08, 1.1, 0.08], 'wood', 1.2); box(px, 0, y + 1.2, [0.34, 0.24, 0.12], 'wheat', 0.9, CLS.SOIL); }
  }
  if (slug === 'herbes' || slug === 'logis') for (let i = 0; i < 4; i++) thing('pillar', 35.22, 0, 4.5 + i * 0.95, [0.42, 0.44, 0.4], [176, 96, 66], 0.85 + (i % 2) * 0.25, CLS.SOIL);
  return inside.map(which);
}

/** The inlays of a paved hall: a thin line two paces from the walls, a rose where the
    room is widest. Returns how strongly the pattern shows at a point, from 0 to 1. */
export function inlaysOf(area, paved) {
  const { blocked } = area, height = blocked.length, width = blocked[0].length;
  const far = Array.from({ length: height }, () => new Int16Array(width).fill(99)), queue = [];
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (blocked[y][x] || !paved(x, y)) { far[y][x] = 0; queue.push([x, y]); }
  for (let at = 0; at < queue.length; at++) {
    const [x, y] = queue[at];
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (far[y + j]?.[x + i] > far[y][x] + 1) { far[y + j][x + i] = far[y][x] + 1; queue.push([x + i, y + j]); }
  }
  const roses = [];
  for (let d = 9; d >= 4; d--) for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (Math.min(9, far[y][x]) === d && roses.every(([i, j]) => Math.hypot(i - x, j - y) > 13)) roses.push([x + 0.5, y + 0.5]);
  return (x, z) => {
    const i = Math.floor(x), j = Math.floor(z), d = far[j]?.[i] ?? 0;
    if (d === 3) { const u = x - i, v = z - j; if ((u < 0.22 && far[j][i - 1] === 2) || (u > 0.78 && far[j][i + 1] === 2) || (v < 0.26 && far[j - 1][i] === 2) || (v > 0.74 && far[j + 1][i] === 2)) return 0.8; }
    if (d < 3) return 0;
    for (const [cx, cz] of roses) {
      const r = Math.hypot(x - cx, z - cz); if (r > 2.5) continue;
      if ((r > 2.2 && r < 2.45) || (r > 1.62 && r < 1.8)) return 1;
      if (r < 1.5 * (0.52 + 0.48 * Math.cos(Math.atan2(z - cz, x - cx) * 8))) return r < 0.45 ? 0.4 : 0.9;
    }
    return 0;
  };
}

/** Halls of stone: what hangs on their walls and what has fallen at their feet. */
export function dressHall({ area, palette, name, wallCells, tall, planks, place, lights, emitters, salt, hash, open, taken }) {
  const paint = (color, v = 1) => [...(typeof color === 'string' ? palette[color] || palette.wall : color).map(c => Math.min(1, c * v / 255)), 1];
  const box = (x, y, z, scale, color, v = 1, cls = CLS.STONE, more = {}) => place('block', x, z, { y, scale, tint: paint(color, v), cls, ...more });
  const skin = planks ? 'wood' : 'wall', matter = planks ? CLS.WOOD : CLS.STONE, court = /^court\./.test(area.id);
  const green = ['marsh', 'wild', 'meadow', 'darkwood'].includes(name) || (palette.scatter || []).some(([m]) => m === 'mushrooms'), cold = name === 'snow';
  const lit = [...(area.lightPoints || []).map(l => [l.x, l.y])];
  // A kerb of worn stones around every basin.
  for (let y = 1; y < area.colors.length - 1; y++) for (let x = 1; x < area.colors[0].length - 1; x++) {
    if (area.colors[y][x] !== 'water' || !area.blocked[y][x]) continue;
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (open(x + i, y + j)) for (const k of [-0.25, 0.25]) {
      const v = hash(x * 2 + k * 4, y * 2 + i, salt + 304); if (v < 0.08) continue;
      box(x + 0.5 + i * 0.42 + (j ? k : 0), -0.2, y + 0.5 + j * 0.42 + (i ? k : 0), [i ? 0.36 : 0.47, 0.36 + v * 0.12, j ? 0.36 : 0.47], skin, 0.66 + v * 0.4, matter, { id: 2 + ((x + y * 3) % 50) });
    }
  }
  const cloth = ['cloth1', 'cloth2', 'cloth3'][Math.floor(hash(area.id.length, area.id.charCodeAt(area.id.length - 1), salt) * 3)];
  for (const [x, y] of wallCells) {
    if (tall(x, y) < 1.5 || !open(x, y + 1)) continue;
    const z = y + 1.04, r = hash(x, y, salt + 301);
    // A heavier course at the foot, a moulding under the coping.
    box(x + 0.5, 0, z + 0.02, [1, 0.3, 0.2], skin, 0.55, matter, { id: 67 }); box(x + 0.5, 1.86, z, [1, 0.12, 0.14], skin, 1.2, matter, { id: 68 });
    if (x % 6 === 0 && open(x - 1, y + 1) && open(x + 1, y + 1)) {
      const dark = lit.every(([i, j]) => Math.hypot(i - x, j - y) > 7);
      if (dark) {
        // An iron cresset where the hall would be lost in the dark.
        lit.push([x, y]); box(x + 0.5, 0.95, z + 0.16, [0.3, 0.14, 0.3], [84, 76, 90], 1, CLS.METAL); box(x + 0.5, 0.6, z + 0.06, [0.1, 0.4, 0.1], [84, 76, 90], 1, CLS.METAL);
        place('flame', x + 0.5, z + 0.18, { y: 1.05, scale: [0.42, 0.75, 0.36], tint: [1, 0.6, 0.2, 1], cls: CLS.EMISSIVE, flat: true, sway: 0.08 });
        lights.push({ x: x + 0.5, y: 1.6, z: z + 0.9, color: [1.6, 0.85, 0.34], radius: 5.2, flicker: true }); emitters.push({ type: 'ember', x: x + 0.5, y: 1.3, z: z + 0.2 });
      } else if (r < 0.42) {
        // A banner: the cloth of the place, its sign, a torn hem.
        const c = court ? 'cloth1' : cloth;
        box(x + 0.5, 1.72, z + 0.1, [1.7, 0.09, 0.12], [96, 84, 92], 1, CLS.METAL); box(x + 0.5, 0.55, z + 0.07, [1.35, 1.18, 0.06], c, 0.85, CLS.CLOTH); box(x + 0.5, 0.6, z + 0.11, [0.9, 1.1, 0.03], c, 1.2, CLS.CLOTH);
        box(x + 0.5, 1.0, z + 0.14, [0.42, 0.42, 0.03], 'cloth4', 1.15, CLS.CLOTH); box(x + 0.5, 1.12, z + 0.16, [0.16, 0.18, 0.03], c, 0.7, CLS.CLOTH);
        for (const [i, long] of [0.3, 0.16, 0.36, 0.2].entries()) box(x + 0.02 + i * 0.32, 0.55 - long, z + 0.07, [0.26, long, 0.05], c, 0.8, CLS.CLOTH);
      } else if (r < 0.68) {
        // A niche, with what was left in it.
        box(x + 0.5, 0.62, z + 0.03, [1.1, 1, 0.08], [18, 16, 24], 1, matter); box(x + 0.5, 0.54, z + 0.12, [1.3, 0.1, 0.3], skin, 1.25, matter); for (const s of [-1, 1]) box(x + 0.5 + s * 0.6, 0.62, z + 0.08, [0.14, 1, 0.16], skin, 1.1, matter); box(x + 0.5, 1.6, z + 0.08, [1.4, 0.14, 0.18], skin, 1.25, matter);
        if (r < 0.55) for (const [i, s] of [-0.3, 0, 0.3].entries()) { box(x + 0.5 + s, 0.64, z + 0.16, [0.12, 0.14 + i % 2 * 0.12, 0.12], [214, 204, 178], 1, CLS.CRYSTAL); place('flame', x + 0.5 + s, z + 0.16, { y: 0.78 + i % 2 * 0.12, scale: [0.13, 0.26, 0.13], tint: [1, 0.78, 0.34, 1], flat: true, sway: 0.05 }); }
        else { place('rockC', x + 0.5, z + 0.16, { y: 0.64, scale: [0.44, 0.4, 0.36], tint: paint('bone'), cls: CLS.CRYSTAL }); for (const s of [-1, 1]) box(x + 0.5 + s * 0.09, 0.8, z + 0.33, [0.09, 0.1, 0.04], [20, 16, 22], 1, CLS.METAL); }
      } else if (r < 0.84) {
        // Bars over a hole in the wall.
        box(x + 0.5, 0.8, z + 0.03, [1.1, 0.8, 0.08], [10, 10, 16], 1, matter); for (let i = 0; i < 4; i++) box(x + 0.14 + i * 0.24, 0.8, z + 0.1, [0.09, 0.8, 0.08], [112, 106, 118], 1, CLS.METAL); box(x + 0.5, 0.72, z + 0.08, [1.3, 0.1, 0.2], skin, 1.1, matter); box(x + 0.5, 1.58, z + 0.08, [1.3, 0.12, 0.2], skin, 1.1, matter);
      } else for (const s of [-0.45, 0.45]) { for (let i = 0; i < 5; i++) box(x + 0.5 + s, 1.6 - i * 0.24, z + 0.08, [i % 2 ? 0.1 : 0.2, 0.2, 0.08], [126, 118, 128], 1, CLS.METAL); }
    } else if (green && r < 0.3) {
      // Ivy and roots find the joints.
      for (let i = 0; i < 3; i++) place('bush', x + 0.2 + i * 0.3, z + 0.06, { y: 1.65 - i % 2 * 0.3 - r, scale: [0.5, 0.55 + r, 0.24], tint: paint('moss', 0.95 + i * 0.12), yaw: i });
    } else if (cold && r < 0.4) place('rockB', x + 0.5, y + 0.6, { y: 2.16, scale: [1.3, 0.3, 1], tint: paint('snow', 1.05), cls: CLS.SNOW });
    // At the foot of the wall: stones, bones, a pot nobody took.
    const n = hash(x, y, salt + 302), px = x + 0.3 + hash(x, y, 303) * 0.4, pz = y + 1.36;
    if (taken.has(`${x},${y + 1}`) || n > 0.24) continue;
    if (n < 0.12) for (let i = 0; i < 3; i++) place(['rockA', 'rockB', 'rockC'][i], px + (i - 1) * 0.3, pz + (i % 2) * 0.14, { scale: [0.42 - i * 0.08, 0.3 - i * 0.07, 0.38 - i * 0.06], yaw: n * 90 + i, tint: paint(planks ? 'wood' : 'rock', 0.75 + i * 0.12), cls: matter });
    else if (n < 0.165) { place('rockC', px, pz, { scale: [0.3, 0.26, 0.28], tint: paint('bone'), cls: CLS.CRYSTAL }); for (let i = 0; i < 3; i++) box(px + 0.3 + i * 0.12, 0, pz + 0.05 * i, [0.42, 0.07, 0.08], 'bone', 0.85, CLS.CRYSTAL, { yaw: i * 0.9 }); }
    else if (n < 0.205) place('barrel', px, pz + 0.05, { scale: 1.1, yaw: n * 50 });
    else if (green) place('mushrooms', px, pz, { scale: 0.75, yaw: n * 60 });
    else { place('pillar', px, pz, { scale: [0.36, 0.4, 0.34], tint: paint([164, 96, 70], 0.85), cls: CLS.SOIL }); place('pillar', px, pz, { y: 0.4, scale: [0.24, 0.1, 0.22], tint: paint([164, 96, 70], 1.1), cls: CLS.SOIL }); }
  }
}
