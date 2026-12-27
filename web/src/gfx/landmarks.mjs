// The landmarks of the older regions: one large thing by place, each drawn from
// simple solids. Same rules as THINGS in world-scene.mjs, which reads this table:
// `put(model, dx, y, dz, [wide, tall, deep], tint, extra)`, the front is +z.
import { CLS } from './materials.mjs';

const STONE = { cls: CLS.STONE }, WOOD = { cls: CLS.WOOD }, METAL = { cls: CLS.METAL }, CLOTH = { cls: CLS.SOIL }, GLASS = { cls: CLS.CRYSTAL }, SNOW = { cls: CLS.SNOW };
const LIT = { cls: CLS.EMISSIVE, flat: true }, DARK = { tint: [0.05, 0.04, 0.05, 1] }, WARM = { tint: [1, 0.76, 0.36, 1] };

// Solids only turn around the vertical: slopes and wheels are strings of blocks.
const beam = (put, [ax, ay, az], [bx, by, bz], thick, paint, extra) => {
  const long = Math.hypot(bx - ax, by - ay, bz - az), n = Math.max(2, Math.ceil(long / (thick * 0.8)));
  const flat = Math.abs(by - ay) < 0.01, up = Math.abs(bx - ax) + Math.abs(bz - az) < 0.01;
  if (flat && Math.abs(bz - az) < 0.01) return put('block', (ax + bx) / 2, ay - thick / 2, az, [Math.abs(bx - ax), thick, thick], paint, extra);
  if (up) return put('block', ax, Math.min(ay, by), az, [thick, Math.abs(by - ay), thick], paint, extra);
  for (let i = 0; i <= n; i++) { const t = i / n; put('block', ax + (bx - ax) * t, ay + (by - ay) * t - thick / 2, az + (bz - az) * t, [thick, thick * 1.05, thick], paint, extra); }
};
// A wheel or an arc standing up, seen from the front.
const wheel = (put, x, y, z, r, thick, deep, paint, extra, { from = 0, to = Math.PI * 2, spokes = 0, spokePaint = paint } = {}) => {
  const n = Math.max(6, Math.ceil(r * (to - from) / (thick * 0.85)));
  for (let i = 0; i < n + (to - from < 6.2 ? 1 : 0); i++) { const a = from + (to - from) * i / n; put('block', x + Math.cos(a) * r, y + Math.sin(a) * r - thick / 2, z, [thick, thick, deep], paint, extra); }
  for (let i = 0; i < spokes; i++) { const a = i / spokes * Math.PI * 2 + 0.2; beam(put, [x, y, z], [x + Math.cos(a) * r, y + Math.sin(a) * r, z], thick * 0.6, spokePaint, extra); }
};
// A turned shape: rings of [height share, width share] piled up.
const turned = (put, wide, tall, profile, paintOf, extra, x = 0, z = 0) => profile.slice(1).forEach(([top, share], i) => {
  const [low] = profile[i]; put('pillar', x, low * tall, z, [wide * share, (top - low) * tall * 1.02, wide * share], paintOf(i), extra);
});
// A bell standing on its lip: a flared rim, a tall body, a round shoulder.
const bell = (put, x, z, w, h, tint) => {
  put('pillar', x, 0, z, [w * 1.04, h * 0.09, w * 1.04], tint('metal', 0.85), METAL); put('cap', x, h * 0.07, z, [w * 0.99, h * 0.4, w * 0.99], tint('metal', 1.15), METAL);
  put('pillar', x, h * 0.16, z, [w * 0.78, h * 0.4, w * 0.78], tint('metal', 1), METAL); put('pillar', x, h * 0.45, z, [w * 0.81, h * 0.05, w * 0.81], tint('metal', 1.45), METAL);
  put('cap', x, h * 0.5, z, [w * 0.79, h * 0.42, w * 0.79], tint('metal', 1.25), METAL); put('rockC', x, h * 0.86, z, [w * 0.2, h * 0.14, w * 0.2], tint('metal', 1.5), METAL);
};
const lantern = (put, x, y, z, size, tint, colour = WARM) => {
  put('pillar', x, y - size * 0.14, z, [size * 1.12, size * 0.16, size * 1.12], tint('metal', 0.58), METAL);
  put('pillar', x, y, z, [size * 0.94, size * 1.06, size * 0.94], colour, LIT);
  put('cap', x, y + size * 1.02, z, [size * 1.42, size * 0.44, size * 1.42], tint('metal', 0.62), METAL);
  put('rockC', x, y + size * 1.38, z, [size * 0.34, size * 0.24, size * 0.34], tint('brass', 1.4), METAL);
};

export const LANDMARKS = {
  // --- Valombre
  // The treadwheel crane of the quarrymen, its last block still on the rope.
  crane: ({ wide, tall }, { put, tint }) => {
    const wood = tint('wood', 0.95), pale = tint('wood', 1.25), base = tall * 0.12;
    put('block', -wide * 0.1, 0, 0, [wide * 0.62, base, 2.4], tint('rock', 0.85), STONE);
    for (const z of [-0.7, 0.7]) { beam(put, [-wide * 0.3, base, z], [-wide * 0.06, tall * 0.78, 0], 0.3, wood, WOOD); beam(put, [wide * 0.14, base, z], [-wide * 0.02, tall * 0.78, 0], 0.3, wood, WOOD); }
    beam(put, [-wide * 0.2, tall * 0.62, 0], [wide * 0.42, tall, 0], 0.34, pale, WOOD);
    wheel(put, -wide * 0.24, tall * 0.4, 0.95, tall * 0.25, 0.26, 0.6, pale, WOOD, { spokes: 6, spokePaint: wood });
    beam(put, [wide * 0.4, tall * 0.95, 0], [wide * 0.4, tall * 0.36, 0], 0.09, tint('linen', 0.8), CLOTH);
    put('block', wide * 0.4, tall * 0.16, 0, [1.5, tall * 0.2, 1.2], tint('rock', 1.35), { ...STONE, yaw: 0.35 });
    for (const [x, z, s] of [[0.24, 1.3, 0.9], [0.44, 1.2, 1.1], [0.36, 1.7, 0.7]]) put('block', x * wide, 0, z, [s, s * 0.7, s * 0.8], tint('rock', 1.15), { ...STONE, yaw: x * 3 });
  },
  // A tree so old that somebody put a door in it.
  hollowtree: ({ wide, tall }, { put, tint, roll, light }) => {
    put('ancient', 0, 0, -0.4, [wide * 1.1, tall, wide], {}, { cls: CLS.FOLIAGE, sway: 0.02, fitted: true });
    turned(put, wide * 0.5, tall * 0.62, [[0, 0], [0.12, 1.15], [0.35, 0.95], [0.7, 0.84], [1, 0.74]], i => tint('wood', 0.62 + (i % 2) * 0.1), WOOD);
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, r = wide * 0.3; put('rockC', Math.cos(a) * r, -0.1, Math.sin(a) * r * 0.8, [wide * 0.2, tall * (0.08 + roll(i) * 0.08), wide * 0.2], tint('wood', 0.6 + roll(i + 9) * 0.2), WOOD); }
    const front = wide * 0.29;
    put('block', 0, 0, front, [1.25, 2.1, 0.12], tint('wood', 1.3), WOOD); put('block', 0, 0, front + 0.06, [0.95, 1.8, 0.1], DARK);
    put('block', 0.12, 0.1, front + 0.1, [0.55, 1.5, 0.05], { tint: [0.72, 0.42, 0.16, 1] }, LIT); put('block', wide * 0.1, tall * 0.36, front * 0.9, [0.5, 0.55, 0.3], WARM, LIT);
    light(1.3, [2, 1.2, 0.5], 5);
  },
  // Reeds, four legs, and a ladder nobody takes in at night.
  stilthut: ({ wide, tall }, { put, tint, light }) => {
    const wood = tint('wood', 0.8), floor = tall * 0.32, w = wide * 0.72;
    for (const x of [-1, 0, 1]) for (const z of [-1, 1]) put('pillar', x * w * 0.46, -0.2, z * 1.1, [0.24, floor + 0.3, 0.24], wood, WOOD);
    put('block', 0, floor, 0.15, [w * 1.12, 0.18, 3], tint('wood', 1.2), WOOD); put('block', 0, floor + 0.18, -0.2, [w * 0.86, tall * 0.3, 2], tint('wheat', 0.75), WOOD);
    for (let i = 0; i < 5; i++) put('cap', 0, floor + tall * (0.28 + i * 0.068), -0.2, [w * (1.16 - i * 0.16), tall * 0.13, 2.9 - i * 0.44], tint('wheat', i % 2 ? 1.02 : 0.86), CLOTH);
    put('block', -w * 0.14, floor + 0.18, 0.82, [0.8, tall * 0.23, 0.08], DARK); put('block', w * 0.22, floor + tall * 0.13, 0.82, [0.55, 0.5, 0.08], WARM, LIT);
    for (const side of [-0.28, 0.28]) beam(put, [-w * 0.14 + side, 0, 2.3], [-w * 0.14 + side, floor + 0.1, 1.6], 0.12, wood, WOOD);
    for (let i = 1; i < 5; i++) put('block', -w * 0.14, floor * i / 5, 2.3 - i * 0.14, [0.62, 0.1, 0.12], tint('wood', 1.3), WOOD);
    for (let i = 0; i < 4; i++) put('block', w * (0.12 + i * 0.12), floor - 0.62, 1.62, [0.14, 0.62, 0.08], tint('metal', 1.5), METAL);
    lantern(put, w * 0.5, floor + tall * 0.22, 1.4, 0.34, tint); light(floor + 0.8, [1.9, 1.2, 0.5], 5);
  },
  // Half a tower. The other half, and the bell, are at its foot.
  belltower: ({ wide, tall }, { put, tint, roll }) => {
    const w = wide * 0.5, x = -wide * 0.18, wall = v => tint('wall', v);
    put('block', x, 0, 0, [w * 1.2, tall * 0.08, w * 1.1], wall(0.7), STONE); put('block', x, 0, 0, [w, tall * 0.46, w], wall(0.92), STONE);
    for (let i = 0; i < 7; i++) { const u = (i % 4) / 3 - 0.5, z = i < 4 ? -0.42 : 0.42; put('block', x + u * w * 0.86, tall * 0.45, z * w, [w * 0.3, tall * (i < 4 ? 0.52 - Math.abs(u - 0.2) * 0.42 : 0.12 + roll(i) * 0.14), w * 0.17], wall(0.8 + roll(i + 9) * 0.25), STONE); }
    put('block', x, tall * 0.02, w * 0.51, [w * 0.34, tall * 0.2, 0.1], DARK); put('block', x, tall * 0.3, w * 0.51, [w * 0.14, tall * 0.12, 0.1], DARK);
    for (const y of [0.24, 0.43]) put('block', x, tall * y, 0, [w * 1.07, tall * 0.025, w * 1.07], wall(1.15), STONE);
    bell(put, wide * 0.32, 0.7, wide * 0.36, tall * 0.3, tint);
    for (let i = 0; i < 8; i++) put('block', wide * (0.12 + roll(i) * 0.4), 0, (roll(i + 20) - 0.4) * 2.6, [0.5 + roll(i + 3) * 0.5, 0.3 + roll(i + 5) * 0.4, 0.5], wall(0.75 + roll(i + 7) * 0.3), { ...STONE, yaw: roll(i + 11) * 3 });
  },
  // --- The Drowned Marches
  // The wheel that lifted the gates, green to the axle.
  waterwheel: ({ wide, tall }, { put, tint, roll }) => {
    const r = tall * 0.42, y = tall * 0.47;
    for (const side of [-1, 1]) { put('block', side * wide * 0.4, 0, -0.2, [wide * 0.17, tall * 0.74, 1.7], tint('wall', 0.8), STONE); put('block', side * wide * 0.4, tall * 0.74, -0.2, [wide * 0.21, tall * 0.07, 2], tint('wall', 1.1), STONE); put('block', side * wide * 0.4, 0, 0.68, [wide * 0.15, tall * (0.2 + roll(side + 2) * 0.2), 0.1], tint('moss', 0.9), STONE); }
    wheel(put, 0, y, 0.1, r, 0.3, 0.9, tint('wood', 0.85), WOOD, { spokes: 8, spokePaint: tint('wood', 1.15) }); wheel(put, 0, y, 0.1, r * 0.62, 0.2, 0.5, tint('moss', 0.95), WOOD);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; put('block', Math.cos(a) * r * 1.1, y + Math.sin(a) * r * 1.1 - 0.2, 0.1, [0.42, 0.42, 1.3], tint(i % 3 ? 'wood' : 'moss', 1.05), WOOD); }
    put('block', 0, y - 0.25, 0.1, [wide * 0.8, 0.5, 0.5], tint('metal', 0.8), METAL); put('rockC', 0, y - 0.45, 0.55, [0.9, 0.9, 0.5], tint('metal', 1.2), METAL);
  },
  // A king of stone. `show` is what he holds; a drowned one only keeps his bust above ground.
  statue: ({ wide, tall, show = 'sword', paint = 'wall' }, { put, tint }) => {
    const sunk = show === 'sunk', low = sunk ? -tall * 0.5 : tall * 0.16, h = sunk ? tall * 1.3 : tall * 0.84, w = Math.min(wide, h * 0.42), s = v => tint(paint, v), at = y => low + h * y;
    if (!sunk) { put('block', 0, 0, 0, [w * 1.4, tall * 0.07, w * 1.2], s(0.7), STONE); put('block', 0, tall * 0.06, 0, [w * 1.15, tall * 0.11, w], s(0.85), STONE); put('block', 0, tall * 0.085, w * 0.51, [w * 0.6, tall * 0.055, 0.06], tint('metal', 1), METAL); }
    turned(put, w, h * 0.6, [[0, 0], [0.4, 0.86], [0.75, 0.72], [1, 0.62]], i => s(0.85 + i * 0.07), STONE, 0, 0); if (!sunk) put('block', 0, at(0), w * 0.3, [w * 0.18, h * 0.55, w * 0.3], s(1.15), STONE);
    for (const [y, u, d] of [[0.56, 0.95, 0.5], [0.64, 0.78, 0.44]]) put('block', 0, at(y), 0, [w * u, h * 0.1, w * d], s(1), STONE);
    put('pillar', 0, at(0.72), 0, [w * 0.2, h * 0.06, w * 0.2], s(0.85), STONE); put('rockC', 0, at(0.75), 0.02, [w * 0.4, h * 0.16, w * 0.4], s(1.12), STONE); put('block', 0, at(0.75), w * 0.14, [w * 0.24, h * 0.07, w * 0.14], s(0.95), STONE);
    put('pillar', 0, at(0.87), 0, [w * 0.42, h * 0.045, w * 0.42], tint('metal', 1.3), METAL); for (const u of [-0.16, -0.08, 0, 0.08, 0.16]) put('crystal', u * w, at(0.9), 0.08, [w * 0.1, h * 0.09, w * 0.1], tint('metal', 1.55), METAL);
    if (sunk) for (const side of [-1, 1]) { beam(put, [side * w * 0.46, at(0.62), 0], [side * w * 0.72, at(0.86), 0.2], w * 0.17, s(0.98), STONE); put('rockC', side * w * 0.74, at(0.86), 0.2, [w * 0.24, h * 0.1, w * 0.22], s(1.1), STONE); put('block', side * w * 0.3, at(0.42), w * 0.3, [w * 0.2, h * 0.2, 0.1], tint('moss', 1), STONE); }
    else {
      for (const side of [-1, 1]) beam(put, [side * w * 0.44, at(0.6), 0.05], [side * w * 0.2, at(0.4), w * 0.42], w * 0.17, s(1.02), STONE);
      if (show === 'sword') { put('block', 0, at(0.02), w * 0.52, [w * 0.13, h * 0.4, 0.1], tint('metal', 1.35), METAL); put('block', 0, at(0.4), w * 0.52, [w * 0.44, h * 0.035, 0.14], tint('metal', 1), METAL); put('block', 0, at(0.42), w * 0.52, [w * 0.1, h * 0.1, 0.12], tint('metal', 0.8), METAL); }
      if (show === 'key') { put('block', 0, at(0.14), w * 0.52, [w * 0.09, h * 0.3, 0.1], tint('metal', 1.3), METAL); wheel(put, 0, at(0.48), w * 0.52, w * 0.14, w * 0.08, 0.1, tint('metal', 1.4), METAL); for (const y of [0.16, 0.22]) put('block', w * 0.1, at(y), w * 0.52, [w * 0.16, h * 0.03, 0.1], tint('metal', 1.3), METAL); }
      if (show === 'bowl') { turned(put, w * 0.62, h * 0.14, [[0, 0], [0.35, 0.4], [0.7, 0.8], [1, 1]], () => tint('metal', 1.3), METAL, 0, w * 0.5); }
      if (show === 'mirror') { put('block', 0, at(0.34), w * 0.5, [w * 0.52, h * 0.28, 0.1], tint('metal', 1.2), METAL); put('block', 0, at(0.36), w * 0.56, [w * 0.4, h * 0.24, 0.06], { tint: [0.6, 0.72, 0.95, 1] }, LIT); }
    }
  },
  // The storehouse the king would not open. It is still locked, and still full.
  granary: ({ wide, tall }, { put, tint, roll }) => {
    const w = wide * 0.8;
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; put('pillar', Math.cos(a) * w * 0.38, 0, Math.sin(a) * w * 0.38, [0.5, tall * 0.13, 0.5], tint('rock', 0.8), STONE); }
    for (let i = 0; i < 5; i++) put('pillar', 0, tall * (0.12 + i * 0.1), 0, [w * (0.96 + (i % 2) * 0.03), tall * 0.102, w * (0.96 + (i % 2) * 0.03)], tint('wall', 0.8 + (i % 2) * 0.18), STONE);
    for (let i = 0; i < 6; i++) put('pillar', 0, tall * (0.62 + i * 0.062), 0, [w * (1.2 - i * 0.2), tall * 0.066, w * (1.2 - i * 0.2)], tint('wood', i % 2 ? 0.75 : 0.95), WOOD);
    const z = w * 0.5; put('block', 0, tall * 0.13, z, [w * 0.36, tall * 0.32, 0.16], tint('wood', 0.55), WOOD);
    for (const side of [-1, 1]) beam(put, [side * w * 0.28, tall * 0.2, z + 0.12], [-side * w * 0.28, tall * 0.42, z + 0.12], 0.17, tint('metal', 1.1), METAL);
    put('block', 0, tall * 0.26, z + 0.2, [0.7, 0.62, 0.2], tint('metal', 1.45), METAL); put('block', 0, tall * 0.29, z + 0.31, [0.14, 0.26, 0.04], DARK);
    for (let i = 0; i < 5; i++) put('rockC', (roll(i) - 0.5) * wide * 1.1, 0, z + 0.4 + roll(i + 5) * 0.7, [0.7, 0.5, 0.6], tint('linen', 0.6 + roll(i + 8) * 0.2), CLOTH);
  },
  // How high the water came, year after year.
  floodpost: ({ wide, tall }, { put, tint, light }) => {
    for (let i = 0; i < 3; i++) put('block', 0, i * 0.24, 0, [wide * (0.95 - i * 0.2), 0.26, 2.7 - i * 0.6], tint('wall', 0.75 + i * 0.14), STONE);
    for (let i = 0; i < 9; i++) put('pillar', 0, 0.7 + i * (tall - 0.9) / 9, 0, [0.9 - i * 0.04, (tall - 0.9) / 8.9, 0.9 - i * 0.04], tint(i % 2 ? 'linen' : 'cloth2', i % 2 ? 1 : 0.9), WOOD);
    [[0.24, -1], [0.36, 1], [0.47, -1], [0.56, 1], [0.71, -1]].forEach(([y, side], i) => { put('block', side * 1.05, y * tall, 0.3, [1.5, 0.42, 0.14], tint('wood', 1.1 + (i % 2) * 0.2), WOOD); put('block', side * 1.05, y * tall + 0.15, 0.39, [1, 0.09, 0.04], DARK); });
    lantern(put, 0, tall * 0.95, 0, 0.62, tint, { tint: [0.6, 1, 0.8, 1] }); light(tall * 0.7, [0.8, 1.6, 1.1], 6);
  },
  // --- The Iron Mountains
  greatbell: ({ wide, tall }, { put, tint }) => {
    const w = wide * 0.76;
    bell(put, 0, 0, w, tall * 0.96, tint); wheel(put, 0, tall * 0.93, 0, tall * 0.07, 0.24, 0.3, tint('metal', 0.8), METAL);
    // The crack, from lip to shoulder. One can put an arm in it.
    [[0.22, 0, 0.5], [0.13, 0.12, 0.47], [0.2, 0.24, 0.4], [0.1, 0.36, 0.39], [0.15, 0.48, 0.39], [0.08, 0.6, 0.33]].forEach(([u, y, z], i) => put('block', u * w, y * tall, z * w * 0.95, [w * (0.1 - i * 0.012), tall * 0.13, 0.4], DARK));
    for (const side of [-1, 1]) { beam(put, [side * wide * 0.52, 0, 0.8 * side], [side * wide * 0.4, tall * 0.42, -0.9], 0.34, tint('wood', 0.8), WOOD); }
    beam(put, [-wide * 0.5, 0.2, 1.9], [wide * 0.12, 0.2, 1.9], 0.4, tint('wood', 1.05), WOOD);
  },
  // The wheel over the shaft. The rope goes down; nobody has found how far.
  headframe: ({ wide, tall }, { put, tint, light }) => {
    const wood = tint('wood', 0.85), half = wide * 0.36, top = tall * 0.76;
    for (const x of [-1, 1]) for (const z of [-1, 1]) beam(put, [x * half, 0, z * 1.35], [x * half * 0.42, top, z * 0.5], 0.32, wood, WOOD);
    for (const y of [0.26, 0.52]) { const w = half * (1 - y * 0.7) * 2; for (const z of [-1, 1]) put('block', 0, y * tall, z * (1.35 - y * 1.1), [w, 0.24, 0.24], tint('wood', 1.2), WOOD); }
    beam(put, [-half * 0.86, tall * 0.26, 1.1], [half * 0.66, tall * 0.52, 0.8], 0.2, tint('wood', 1.05), WOOD);
    put('block', 0, top, 0, [half * 1.3, 0.24, 1.6], tint('wood', 1.25), WOOD);
    wheel(put, 0, tall * 0.86, 0.5, tall * 0.13, 0.2, 0.3, tint('metal', 1.25), METAL, { spokes: 6 }); put('block', 0, 0.1, 0.3, [0.1, tall * 0.76, 0.1], tint('linen', 0.7), CLOTH);
    put('block', 0, 0, 0.1, [2.3, 0.3, 1.9], tint('rock', 0.9), STONE); put('disc', 0, 0.32, 0.1, [1.8, 1, 1.4], DARK);
    put('block', wide * 0.42, 0, -0.4, [wide * 0.22, tall * 0.26, 1.7], tint('wood', 0.7), WOOD); put('block', wide * 0.42, tall * 0.26, -0.4, [wide * 0.28, 0.2, 2.1], tint('metal', 0.9), METAL);
    put('block', wide * 0.42, tall * 0.08, 0.48, [0.6, 0.6, 0.06], WARM, LIT); light(1.4, [1.9, 1.1, 0.45], 5);
  },
  // Too large for any smith one has heard of. The hammer is his too.
  giantanvil: ({ wide, tall }, { put, tint }) => {
    const iron = v => tint('metal', v);
    put('block', 0, 0, 0, [wide * 0.62, tall * 0.13, 2.7], iron(0.55), METAL); put('block', 0, tall * 0.12, 0, [wide * 0.48, tall * 0.09, 2.2], iron(0.7), METAL); put('block', 0, tall * 0.2, 0, [wide * 0.28, tall * 0.2, 1.4], iron(0.62), METAL); put('block', 0, tall * 0.38, 0, [wide * 0.48, tall * 0.08, 2], iron(0.8), METAL);
    put('block', wide * 0.06, tall * 0.45, 0, [wide * 0.64, tall * 0.19, 2.2], iron(1.05), METAL); put('block', wide * 0.06, tall * 0.635, 0, [wide * 0.62, 0.08, 2.1], iron(1.6), METAL);
    for (let i = 0; i < 5; i++) put('block', -wide * (0.29 + i * 0.045), tall * (0.48 + i * 0.022), 0, [wide * 0.06, tall * (0.155 - i * 0.026), 1.8 - i * 0.34], iron(1.15 + i * 0.05), METAL);
    beam(put, [wide * 0.5, 0, 1.35], [wide * 0.16, tall * 0.84, 0.4], 0.36, tint('wood', 1.05), WOOD); put('block', wide * 0.14, tall * 0.72, 0.4, [wide * 0.27, tall * 0.24, 1.3], iron(0.9), METAL); put('block', wide * 0.005, tall * 0.7, 0.4, [wide * 0.05, tall * 0.28, 1.45], iron(1.35), METAL);
  },
  // Three wagons, still in line, still loaded.
  wagons: ({ wide, tall }, { put, tint, roll }) => {
    for (let i = 0; i < Math.round(wide / 0.7); i++) put('block', -wide / 2 + 0.35 + i * 0.7, 0, 0, [0.26, 0.1, 2.1], tint('wood', 0.6), WOOD);
    for (const z of [-0.6, 0.6]) put('block', 0, 0.09, z, [wide, 0.12, 0.13], tint('metal', 1.2), METAL);
    const n = 3, w = wide / n * 0.78;
    for (let i = 0; i < n; i++) {
      const x = (i - 1) * wide / n;
      for (const u of [-0.3, 0.3]) { put('rockC', x + u * w, 0.12, 0.72, [0.6, 0.6, 0.18], tint('metal', 0.55), METAL); put('rockC', x + u * w, 0.33, 0.82, [0.18, 0.18, 0.08], tint('metal', 1.5), METAL); }
      put('block', x, 0.42, 0, [w * 0.8, tall * 0.2, 1.25], tint('metal', 0.72), METAL); put('block', x, 0.42 + tall * 0.18, 0, [w, tall * 0.3, 1.5], tint('wood', 0.8 + i * 0.12), WOOD); put('block', x, 0.42 + tall * 0.44, 0, [w * 1.05, tall * 0.07, 1.6], tint('metal', 1), METAL);
      for (let k = 0; k < 5; k++) put(k % 2 ? 'rockC' : 'crystal', x + (roll(i * 5 + k) - 0.5) * w * 0.7, 0.42 + tall * 0.42, (roll(i * 5 + k + 30) - 0.5) * 0.8, [0.6, tall * (0.16 + roll(k + i) * 0.2), 0.6], tint(k % 2 ? 'rock' : 'metal', k % 2 ? 0.8 : 1.7), k % 2 ? STONE : METAL);
      if (i) put('block', x - wide / n / 2, 0.62, 0, [wide / n * 0.24, 0.13, 0.13], tint('metal', 0.9), METAL);
    }
  },
  // Palm up. The rest of him is under the square.
  stonehand: ({ wide, tall, paint = 'wall' }, { put, tint }) => {
    const s = v => tint(paint, v), w = wide * 0.5;
    put('rockA', 0, -0.2, 0, [wide * 0.8, tall * 0.2, 2.8], tint('rock', 0.7), STONE); put('pillar', 0, 0, -0.1, [w * 0.62, tall * 0.26, 1.5], s(0.78), STONE); put('block', 0, tall * 0.2, -0.1, [w, tall * 0.32, 1.35], s(0.95), STONE); put('rockC', 0, tall * 0.26, 0.5, [w * 0.7, tall * 0.22, 0.5], s(1.06), STONE);
    [[-0.37, 0.27], [-0.12, 0.38], [0.13, 0.34], [0.37, 0.22]].forEach(([u, high], i) => {
      for (let k = 0; k < 3; k++) put('block', u * w * (1 + k * 0.08), tall * (0.5 + high * k * 0.4), k * k * 0.16, [w * 0.2, tall * high * 0.4, 0.62 - k * 0.06], s(1.02 + ((k + i) % 2) * 0.12), STONE);
    });
    for (let k = 0; k < 3; k++) put('block', -w * (0.56 + k * 0.15), tall * (0.28 + k * 0.1), 0.3 + k * 0.1, [w * 0.22, tall * 0.14, 0.62], s(1 + k * 0.08), STONE);
    for (const y of [0.24, 0.6]) put('block', w * 0.2, tall * y, 0.6, [w * 0.34, 0.09, 0.1], tint('moss', 1), STONE);
    for (const side of [-1, 1]) put('block', side * w * 0.33, tall * 0.1, 0.78, [0.5, 0.14, 0.14], tint('metal', 1.2), METAL);
  },
  // --- The Lantern Coast
  // She was made to see land first.
  figurehead: ({ wide, tall }, { put, tint, light, roll }) => {
    const wood = v => tint('wood', v), paintwork = tint('cloth2', 1.05);
    for (let i = 0; i < 6; i++) put('block', -wide * (0.44 - i * 0.06), 0, -0.5 + (i % 2) * 0.12, [wide * 0.075, tall * (0.34 + i * 0.09 + roll(i) * 0.05), 1.3 - i * 0.1], wood(0.7 + (i % 2) * 0.16), WOOD);
    beam(put, [-wide * 0.34, tall * 0.55, -0.4], [wide * 0.02, tall * 0.4, 0], 0.4, wood(1.1), WOOD);
    turned(put, wide * 0.34, tall * 0.62, [[0, 0], [0.2, 0.9], [0.5, 1], [0.72, 0.78], [0.86, 0.58], [1, 0.7]], i => (i < 3 ? paintwork : wood(1.35)), WOOD, wide * 0.08, 0.1);
    put('block', wide * 0.08, tall * 0.6, 0.1, [wide * 0.32, tall * 0.07, 1], wood(1.45), WOOD); put('rockC', wide * 0.09, tall * 0.7, 0.18, [wide * 0.17, tall * 0.18, 0.95], wood(1.6), WOOD);
    for (let i = 0; i < 5; i++) put('rockC', wide * (0.05 - i * 0.045), tall * (0.78 - i * 0.075), -0.25, [wide * 0.2, tall * 0.14, 1], tint('cloth4', 0.95 + (i % 2) * 0.15), CLOTH);
    beam(put, [wide * 0.2, tall * 0.62, 0.3], [wide * 0.42, tall * 0.76, 0.7], 0.3, wood(1.45), WOOD); lantern(put, wide * 0.44, tall * 0.6, 0.75, 0.6, tint); light(tall * 0.6, [2.2, 1.4, 0.6], 6);
  },
  // One lantern for each family that waits.
  lanternarch: ({ wide, tall }, { put, tint, light }) => {
    const half = wide * 0.44;
    for (const side of [-1, 1]) { put('block', side * half, 0, 0, [1, 0.4, 1.1], tint('wall', 0.9), STONE); put('pillar', side * half, 0.3, 0, [0.42, tall * 0.62, 0.42], tint('wood', 0.9), WOOD); }
    const curve = t => tall * (0.64 + 0.3 * Math.sin(t * Math.PI));
    for (let i = 0; i <= 24; i++) { const t = i / 24; put('block', (t - 0.5) * 2 * half, curve(t), 0, [half / 10, 0.3, 0.42], tint('wood', 1.05 + (i % 2) * 0.12), WOOD); }
    const glass = [[1, 0.74, 0.34, 1], [1, 0.5, 0.3, 1], [0.6, 0.9, 0.85, 1], [1, 0.88, 0.55, 1]];
    for (let i = 0; i < 11; i++) { const t = (i + 0.7) / 11.4, drop = 0.4 + (i * 7 % 5) * 0.32, x = (t - 0.5) * 2 * half, y = curve(t) - drop; put('block', x, y, 0.05, [0.06, drop, 0.06], tint('metal', 0.7), METAL); if (i !== 6) lantern(put, x, y - 0.42, 0.05, 0.42, tint, { tint: glass[i % 4] }); else put('block', x, y - 0.42, 0.05, [0.42, 0.46, 0.42], tint('metal', 0.4), METAL); }
    light(tall * 0.55, [2.3, 1.4, 0.6], 8);
  },
  // --- The Sands of Glass
  sundial: ({ wide, tall }, { put, tint }) => {
    const r = wide * 0.44;
    put('pillar', 0, 0, 0, [wide, tall * 0.1, wide * 0.72], tint('wall', 0.75), STONE); put('pillar', 0, tall * 0.09, 0, [wide * 0.9, tall * 0.07, wide * 0.64], tint('sand', 1.25), STONE);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; put('block', Math.cos(a) * r * 0.9, tall * 0.15, Math.sin(a) * r * 0.62, [i % 3 ? 0.36 : 0.66, tall * (i % 3 ? 0.06 : 0.17), 0.36], tint('metal', i % 3 ? 0.8 : 1.3), METAL); }
    for (let i = 0; i < 9; i++) put('block', -wide * 0.2 + i * wide * 0.052, tall * 0.15, -0.1, [wide * 0.056, tall * (0.09 + (i + 1) * 0.085), 0.4], tint('metal', 1.05 + (i % 2) * 0.15), METAL);
    put('block', wide * 0.32, tall * 0.16, 0.25, [wide * 0.2, 0.04, 0.6], { tint: [0.16, 0.11, 0.1, 1] });
  },
  // Taller than the house it was made for.
  waterjar: ({ wide, tall }, { put, tint }) => {
    const w = wide * 0.62;
    turned(put, w, tall, [[0, 0], [0.06, 0.5], [0.2, 0.74], [0.34, 0.94], [0.5, 1], [0.64, 0.94], [0.75, 0.74], [0.84, 0.46], [0.94, 0.4], [1, 0.54]], i => tint(i === 4 || i === 6 ? 'cloth2' : i === 3 || i === 5 ? 'linen' : 'cloth4', i === 4 ? 1.1 : 0.95 + (i % 2) * 0.1), { cls: CLS.PAVING });
    for (let i = 0; i < 9; i++) { const u = (i - 4) / 4.6; put('block', u * w * 0.5, tall * (0.4 + (i % 2) * 0.05), Math.sqrt(1 - u * u) * w * 0.49, [w * 0.07, tall * 0.055, 0.12], tint('cloth1', 1.15), { cls: CLS.PAVING }); }
    for (const side of [-1, 1]) wheel(put, side * w * 0.36, tall * 0.8, 0, tall * 0.1, 0.24, 0.34, tint('cloth4', 1.1), { cls: CLS.PAVING }, { from: side > 0 ? -1.6 : 1.55, to: side > 0 ? 1.6 : 4.75 });
    put('disc', 0, tall * 1.01, 0, [w * 0.42, 1, w * 0.42], { tint: [0.12, 0.3, 0.42, 1] });
    for (const side of [-0.3, 0.3]) beam(put, [wide * 0.42 + side, 0, 1.5], [wide * 0.2 + side, tall * 0.86, 0.6], 0.13, tint('wood', 0.9), WOOD);
    for (let i = 1; i < 9; i++) put('block', wide * (0.42 - i * 0.022), tall * 0.086 * i, 1.5 - i * 0.09, [0.66, 0.1, 0.12], tint('wood', 1.25), WOOD);
  },
  // --- The White Kingdoms
  // The last flower of the last spring, and the ice that keeps it.
  iceflower: ({ wide, tall }, { put, tint, roll, light }) => {
    put('cap', 0, 0, 0, [wide, tall * 0.1, wide * 0.72], tint('snow', 1), SNOW);
    for (let i = 0; i < 11; i++) { const a = Math.PI + (i / 10) * Math.PI, back = -Math.sin(a); put('crystal', Math.cos(a) * wide * 0.42, 0, -back * wide * 0.27, [wide * 0.14, tall * (0.4 + back * 0.55 + roll(i) * 0.12), wide * 0.13], tint(i % 2 ? 'ice' : 'snow', 0.85 + roll(i + 4) * 0.2), { ...SNOW, yaw: roll(i) * 3 }); }
    put('pillar', 0, 0, 0.2, [0.2, tall * 0.55, 0.2], { tint: [0.28, 0.62, 0.34, 1] }, CLOTH); for (const [side, y] of [[-1, 0.2], [1, 0.32]]) beam(put, [0, tall * y, 0.2], [side * wide * 0.13, tall * (y + 0.09), 0.3], 0.24, { tint: [0.32, 0.7, 0.36, 1] }, CLOTH);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; put('rockC', Math.cos(a) * wide * 0.13, tall * (0.6 + Math.sin(a) * 0.12) - 0.2, 0.3, [wide * 0.13, tall * 0.12, 0.4], { tint: [0.98, 0.42 + (i % 2) * 0.12, 0.56, 1] }, LIT); }
    put('rockC', 0, tall * 0.55, 0.45, [wide * 0.12, tall * 0.1, 0.4], { tint: [1, 0.88, 0.4, 1] }, LIT); light(tall * 0.55, [1.9, 0.9, 1.1], 6);
  },
  // A family. Someone gives them back their hats after each storm.
  snowfolk: ({ wide, tall }, { put, tint }) => {
    for (const [u, h, paint, hat] of [[-0.32, 0.82, 'cloth1', 'cloth3'], [0.02, 1, 'cloth2', 'metal'], [0.29, 0.52, 'cloth4', 'cloth1'], [0.45, 0.36, 'cloth3', 'cloth2']]) {
      const x = u * wide, t = tall * h, w = t * 0.46, snow = v => tint('snow', v);
      put('rockC', x, -0.05, 0, [w, t * 0.42, w * 0.9], snow(0.92), SNOW); put('rockC', x, t * 0.32, 0, [w * 0.74, t * 0.34, w * 0.7], snow(1.02), SNOW); put('rockC', x, t * 0.6, 0, [w * 0.54, t * 0.25, w * 0.52], snow(1.1), SNOW);
      put('pillar', x, t * 0.57, 0, [w * 0.6, t * 0.07, w * 0.56], tint(paint, 1.15), CLOTH); put('block', x + w * 0.16, t * 0.38, w * 0.33, [w * 0.13, t * 0.2, 0.1], tint(paint, 1.25), CLOTH);
      for (const s of [-1, 1]) { put('block', x + s * w * 0.1, t * 0.73, w * 0.24, [w * 0.07, w * 0.07, 0.08], DARK); beam(put, [x + s * w * 0.32, t * 0.48, 0], [x + s * w * 0.66, t * 0.6, 0.05], 0.09, tint('wood', 0.6), WOOD); }
      put('block', x, t * 0.67, w * 0.32, [w * 0.08, w * 0.08, w * 0.24], { tint: [1, 0.5, 0.14, 1] }); put('pillar', x, t * 0.81, 0, [w * 0.62, t * 0.035, w * 0.6], tint(hat, 0.7), CLOTH); put('pillar', x, t * 0.83, 0, [w * 0.38, t * 0.15, w * 0.36], tint(hat, 0.85), CLOTH);
    }
  },
  // --- The Wild Forest
  // Every child of the region hangs a name here, usually somebody else's.
  nametree: ({ wide, tall }, { put, tint, roll, light }) => {
    put('ancient', 0, 0, -0.3, [wide, tall, wide * 0.9], {}, { cls: CLS.FOLIAGE, sway: 0.02, fitted: true });
    for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, r = wide * (0.26 + roll(i) * 0.18), y = tall * (0.3 + roll(i + 30) * 0.22), x = Math.cos(a) * r, z = Math.abs(Math.sin(a)) * r * 0.8 + 0.3; put('block', x, y, z, [0.05, tall * 0.13, 0.05], tint('linen', 0.7), CLOTH); put('block', x, y - 0.4, z, [0.44, 0.42, 0.08], tint(['wheat', 'linen', 'cloth4', 'cloth1'][i % 4], 1.15), WOOD); put('block', x, y - 0.24, z + 0.05, [0.26, 0.07, 0.03], DARK); }
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; put('rockC', Math.cos(a) * wide * 0.17, -0.1, Math.sin(a) * wide * 0.14, [wide * 0.17, tall * 0.09, wide * 0.16], tint('wood', 0.7 + roll(i) * 0.2), WOOD); }
    light(tall * 0.32, [1, 1.5, 0.7], 6);
  },
  treehouse: ({ wide, tall }, { put, tint, light }) => {
    const floor = tall * 0.4;
    put('ancient', 0, 0, -0.8, [wide * 1.1, tall * 1.1, wide], {}, { cls: CLS.FOLIAGE, sway: 0.015, fitted: true }); put('pillar', 0, 0, -0.2, [1.7, floor, 1.6], tint('wood', 0.62), WOOD);
    for (const side of [-1, 1]) beam(put, [0, floor * 0.45, 0], [side * wide * 0.3, floor, 0.4], 0.26, tint('wood', 0.8), WOOD);
    put('block', 0, floor, 0.3, [wide * 0.74, 0.2, 2.7], tint('wood', 1.2), WOOD); put('block', -wide * 0.06, floor + 0.2, 0, [wide * 0.44, tall * 0.24, 1.7], tint('wood', 0.95), WOOD);
    for (let i = 0; i < 4; i++) put('block', -wide * 0.06, floor + tall * (0.27 + i * 0.05), 0, [wide * (0.54 - i * 0.12), tall * 0.055, 2.3 - i * 0.5], tint('cloth1', 0.95 + (i % 2) * 0.16), WOOD);
    put('block', -wide * 0.14, floor + 0.2, 0.87, [0.62, tall * 0.18, 0.06], DARK); put('block', wide * 0.06, floor + tall * 0.1, 0.87, [0.55, 0.5, 0.06], WARM, LIT);
    for (let i = 0; i < 8; i++) put('block', (i - 3.5) * wide * 0.1, floor + 0.2, 1.6, [0.1, 0.5, 0.1], tint('wood', 1.05), WOOD); put('block', 0, floor + 0.66, 1.6, [wide * 0.74, 0.1, 0.12], tint('wood', 1.3), WOOD);
    for (let i = 0; i < 7; i++) put('block', wide * 0.27, floor * i / 7, 1.72, [0.6, 0.1, 0.1], tint('wood', 1.3), WOOD); for (const s of [-0.28, 0.28]) put('block', wide * 0.27 + s, 0, 1.72, [0.07, floor, 0.07], tint('linen', 0.75), CLOTH);
    lantern(put, -wide * 0.34, floor + 0.5, 1.5, 0.36, tint); light(floor + 0.7, [1.9, 1.3, 0.55], 6);
  },
  // --- The Cinder Lands
  // The masters of locks made one for the mountain.
  padlock: ({ wide, tall }, { put, tint, light }) => {
    const w = wide * 0.6, body = tall * 0.56, iron = v => tint('metal', v);
    wheel(put, 0, body, 0, w * 0.34, 0.5, 0.7, iron(1.35), METAL, { from: 0, to: Math.PI });
    put('block', 0, 0, 0, [w, body, 1.5], iron(0.85), METAL); put('block', 0, body * 0.06, 0.76, [w * 0.88, body * 0.88, 0.12], iron(1.12), METAL);
    for (const x of [-1, 1]) for (const y of [0.1, 0.82]) put('rockC', x * w * 0.37, body * y, 0.8, [0.36, 0.36, 0.2], iron(1.6), METAL);
    put('rockC', 0, body * 0.46, 0.8, [w * 0.24, body * 0.24, 0.14], { tint: [1, 0.45, 0.12, 1] }, LIT); put('block', 0, body * 0.22, 0.84, [w * 0.11, body * 0.32, 0.08], { tint: [1, 0.4, 0.1, 1] }, LIT);
    for (const side of [-1, 1]) for (let i = 0; i < 4; i++) put(i % 2 ? 'block' : 'rockC', side * (w * 0.55 + i * 0.52), 0, 0.3 + i * 0.2, [0.62, i % 2 ? 0.2 : 0.5, i % 2 ? 0.5 : 0.24], iron(0.75 + (i % 2) * 0.3), METAL);
    light(body * 0.5, [2.2, 0.9, 0.3], 5);
  },
  crucible: ({ wide, tall }, { put, tint, light }) => {
    const hot = { tint: [1, 0.52, 0.14, 1] }, white = { tint: [1, 0.86, 0.45, 1] };
    for (const side of [-1, 1]) { put('block', side * wide * 0.36, 0, 0, [0.8, tall * 0.94, 1.1], tint('wall', 0.85), STONE); put('block', side * wide * 0.36, 0, 0, [1.2, tall * 0.1, 1.6], tint('wall', 0.65), STONE); }
    put('block', 0, tall * 0.88, 0, [wide * 0.86, tall * 0.09, 0.9], tint('metal', 0.85), METAL); for (const side of [-1, 1]) put('block', side * wide * 0.2, tall * 0.72, 0, [0.16, tall * 0.18, 0.16], tint('metal', 1.2), METAL);
    turned(put, wide * 0.5, tall * 0.34, [[0, 0], [0.2, 0.6], [0.55, 0.86], [0.88, 0.94], [1, 1.06]], i => tint('metal', 0.55 + i * 0.14), METAL, 0, 0);
    // The vessel hangs: the same turned shape, lifted under the beam.
    [[0.4, 0.3], [0.46, 0.42], [0.53, 0.47], [0.62, 0.5], [0.7, 0.54]].forEach(([y, s], i) => put('pillar', 0, tall * y, 0, [wide * s, tall * 0.09, wide * s * 0.8], tint('metal', 0.7 + i * 0.12), METAL));
    put('disc', 0, tall * 0.795, 0, [wide * 0.46, 1, wide * 0.36], white, LIT); put('block', wide * 0.2, tall * 0.34, wide * 0.18, [0.26, tall * 0.42, 0.22], hot, LIT); put('disc', 0, tall * 0.35, 0, [wide * 0.46, 1, wide * 0.42], hot, LIT);
    light(tall * 0.5, [2.8, 1.2, 0.4], 7);
  },
  // --- The Star Veil
  openbook: ({ wide, tall }, { put, tint, roll, light }) => {
    put('block', 0, 0, -0.1, [wide * 0.36, tall * 0.2, 1.5], tint('wall', 0.75), STONE); put('block', 0, tall * 0.18, 0.05, [wide * 0.8, tall * 0.06, 1.4], tint('wall', 1.1), STONE);
    const low = tall * 0.25, high = tall * 0.68;
    put('block', 0, low - 0.1, -0.32, [wide * 0.98, high + 0.24, 0.24], tint('cloth3', 0.8), WOOD);
    for (const side of [-1, 1]) for (let i = 0; i < 5; i++) put('block', side * wide * (0.045 + i * 0.094), low + Math.sin(i / 4 * 2.4) * 0.12, -0.12 + Math.sin(i / 4 * 2.6) * 0.26, [wide * 0.098, high, 0.2], tint('page', 1.02 + (i % 2) * 0.08), SNOW);
    for (const side of [-1, 1]) for (let row = 0; row < 7; row++) { if (side > 0 && row > 3) break; const w = wide * (0.26 + roll(row + side * 9 + 10) * 0.1); put('block', side * wide * 0.24 - (wide * 0.36 - w) / 2, low + high * (0.84 - row * 0.115), 0.22, [w, 0.12, 0.05], { tint: [0.22, 0.2, 0.42, 1] }); }
    put('block', wide * 0.02, low - tall * 0.16, 0.3, [0.24, tall * 0.4, 0.07], tint('cloth1', 1.3), CLOTH); put('crystal', wide * 0.36, low + high * 0.22, 0.3, [0.4, 0.8, 0.3], tint('glow', 1.2), LIT); light(tall * 0.6, [0.9, 1.1, 1.9], 6);
  },
  // Rings in rings. The small light in the middle is not the sun; they asked.
  armillary: ({ wide, tall }, { put, tint, light }) => {
    const r = Math.min(wide * 0.36, tall * 0.36), y = tall * 0.6, brass = v => tint('brass', v);
    for (let i = 0; i < 3; i++) put('pillar', 0, i * 0.22, 0, [wide * (0.6 - i * 0.13), 0.24, 2.6 - i * 0.6], tint('wall', 0.8 + i * 0.12), STONE);
    put('pillar', 0, 0.6, 0, [0.4, y - r - 0.6, 0.4], brass(1.6), METAL); wheel(put, 0, y, 0, r, 0.26, 0.3, brass(2.1), METAL);
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; put('block', Math.cos(a) * r * 0.94, y - 0.1 + Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.5, [0.26, 0.2, 0.26], brass(1.75), METAL); put('block', Math.cos(a) * r * 0.42, y + Math.sin(a) * r * 0.82 - 0.1, Math.sin(a) * r * 0.36, [0.2, 0.24, 0.2], tint('crystal', 1.35), GLASS); }
    put('rockC', 0, y - 0.42, 0, [0.85, 0.85, 0.85], { tint: [1, 0.92, 0.66, 1] }, LIT); for (const [x, h, s, p] of [[0.62, 0.34, 0.36, 'cloth1'], [-0.7, -0.24, 0.42, 'cloth2'], [0.1, 0.72, 0.28, 'cloth3']]) put('rockC', x * r, y + h * r, 0.3, [s, s, s], tint(p, 1.4), GLASS);
    light(y, [1.7, 1.4, 1.9], 6);
  },
  // --- The High Moors
  // The wind plays it. Shepherds tune it with stones.
  windharp: ({ wide, tall }, { put, tint, roll }) => {
    const half = wide * 0.4;
    for (const side of [-1, 1]) { put('rockB', side * half, 0, 0, [1.7, tall * 0.12, 1.5], tint('rock', 0.9), STONE); for (let i = 0; i < 8; i++) put('block', side * half * (1 - (i / 8) ** 2 * 0.28), tall * (0.06 + i * 0.106), 0, [0.44, tall * 0.115, 0.5], tint('wood', 0.8 + (i % 2) * 0.12), WOOD); }
    const top = u => tall * (0.86 + 0.08 * Math.cos(u * 2.4)); for (let i = 0; i <= 14; i++) { const u = i / 7 - 1; put('block', u * half * 0.76, top(u), 0, [half * 0.13, 0.36, 0.5], tint('wood', 1.15 + (i % 2) * 0.1), WOOD); }
    put('block', 0, tall * 0.14, 0, [half * 1.95, 0.3, 0.5], tint('wood', 1), WOOD);
    for (let i = 0; i < 11; i++) { if (i === 7) continue; const u = i / 5 - 1; put('block', u * half * 0.7, tall * 0.16, 0.05, [0.07, top(u) - tall * 0.16, 0.07], tint('linen', 1.15), METAL); put('rockC', u * half * 0.7, tall * (0.2 + roll(i) * 0.12), 0.1, [0.28, 0.32, 0.26], tint('rock', 1.2), STONE); }
    for (const side of [-1, 1]) for (let i = 0; i < 3; i++) put('block', side * (half * 0.86 + i * 0.3), tall * (0.86 - i * 0.05), 0.1, [0.34, 0.26 - i * 0.03, 0.07], tint(side < 0 ? 'cloth1' : 'cloth4', 1.15), CLOTH);
  },
  // The hearth that follows the flock.
  hearthwagon: ({ wide, tall }, { put, tint, light }) => {
    const r = tall * 0.22, bed = tall * 0.34, L = wide * 0.62;
    for (const x of [-0.3, 0.3]) { wheel(put, x * L * 1.2, r + 0.1, 1.05, r, 0.2, 0.26, tint('wood', 0.95), WOOD, { spokes: 6, spokePaint: tint('wood', 1.25) }); put('rockC', x * L * 1.2, r - 0.1, 1.2, [0.4, 0.4, 0.2], tint('metal', 1.2), METAL); }
    put('block', 0, bed, 0, [L * 1.15, 0.24, 2], tint('wood', 0.8), WOOD); for (const z of [-0.95, 0.95]) put('block', 0, bed + 0.24, z, [L * 1.15, tall * 0.11, 0.14], tint('cloth1', 1.05), WOOD);
    turned(put, L * 0.5, tall * 0.16, [[0, 0], [0.3, 0.6], [1, 0.95]], i => tint('metal', 0.7 + i * 0.2), METAL, 0, 0); put('pillar', 0, bed + 0.2, 0, [L * 0.46, tall * 0.2, 1.5], tint('metal', 0.75), METAL);
    for (let i = 0; i < 6; i++) put('block', (i - 2.5) * L * 0.085, bed + tall * 0.22, 0.72, [0.1, tall * 0.13, 0.1], tint('metal', 1.2), METAL);
    put('flame', 0, bed + tall * 0.2, 0, [1.5, tall * 0.34, 1.3], { tint: [1, 0.56, 0.16, 1] }, { ...LIT, sway: 0.14 }); put('flame', 0.1, bed + tall * 0.22, 0.2, [0.8, tall * 0.22, 0.8], { tint: [1, 0.9, 0.5, 1] }, { ...LIT, sway: 0.18 });
    for (const side of [-1, 1]) { put('block', side * L * 0.55, bed, 0, [0.16, tall * 0.62, 0.16], tint('wood', 1), WOOD); lantern(put, side * L * 0.55, bed + tall * 0.4, 0.4, 0.32, tint); }
    for (const z of [-0.4, 0.4]) beam(put, [L * 0.6, bed, z], [wide * 0.62, 0.35, z], 0.17, tint('wood', 1.15), WOOD); light(tall * 0.6, [2.8, 1.4, 0.5], 8);
  },
  // --- The roads
  // Everyone who left for the Outlands nailed up where they were going.
  signpile: ({ wide, tall }, { put, tint, roll, light }) => {
    put('rockB', 0, 0, 0, [2, tall * 0.1, 1.6], tint('rock', 0.9), STONE); put('pillar', 0, 0, 0, [0.44, tall, 0.44], tint('wood', 0.75), WOOD);
    for (let i = 0; i < 15; i++) {
      const y = tall * (0.16 + i * 0.053), side = i % 2 ? 1 : -1, w = wide * (0.26 + roll(i) * 0.16), paint = ['wood', 'wheat', 'cloth1', 'wood', 'cloth2', 'linen', 'cloth3'][i % 7], v = paint === 'wood' ? 1.25 : 1.05, z = 0.24 + (i % 3) * 0.05;
      put('block', side * w * 0.42, y, z, [w, tall * 0.045, 0.12], tint(paint, v), WOOD); put('block', side * w * 0.96, y + tall * 0.008, z, [w * 0.14, tall * 0.029, 0.12], tint(paint, v), WOOD); put('block', side * w * 0.42, y + tall * 0.016, z + 0.07, [w * 0.6, tall * 0.012, 0.04], DARK);
    }
    lantern(put, 0, tall, 0, 0.5, tint); light(tall * 0.8, [2, 1.3, 0.55], 6);
  },

  // --- The Crossroads
  // Twelve places on a white cloth, under two strings of paper lanterns.
  longtable: ({ wide, tall }, { put, tint, roll }) => {
    const top = 0.82, cloth = tint('linen', 1.15);
    for (const x of [-0.46, -0.16, 0.16, 0.46]) for (const z of [-0.36, 0.36]) put('block', x * wide, 0, z, [0.16, top, 0.16], tint('wood', 0.7), WOOD);
    put('block', 0, top - 0.08, 0, [wide + 0.3, 0.12, 1.2], tint('wood', 1), WOOD); put('block', 0, top + 0.03, 0, [wide + 0.1, 0.05, 1.12], cloth, CLOTH); put('block', 0, top - 0.32, 0.57, [wide + 0.1, 0.34, 0.05], tint('linen', 0.95), CLOTH);
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const x = (i - 2.5) * 2; put('pillar', x, top + 0.08, s * 0.34, [0.5, 0.05, 0.38], tint('crystal', 1.5), GLASS); put('pillar', x + 0.4, top + 0.08, s * 0.24, [0.14, 0.22, 0.14], tint('crystal', 1.1), GLASS); }
    for (const [i, x] of [-4, -2, 0, 2, 4].entries()) {
      if (i % 2) { put('pillar', x, top + 0.08, 0, [0.6, 0.12, 0.44], tint('wood', 1.3), WOOD); for (let k = 0; k < 3; k++) put('rockC', x + (k - 1) * 0.18, top + 0.18, (k % 2) * 0.1 - 0.05, [0.22, 0.2, 0.22], tint(['cloth1', 'wheat', 'leaf'][(i + k) % 3], 1.3), CLOTH); }
      else { put('rockA', x, top + 0.08, 0, [0.7, 0.24, 0.36], tint('wheat', 0.95), CLOTH); put('pillar', x + 0.55, top + 0.08, -0.05, [0.24, 0.42, 0.24], tint('cloth2', 1), CLOTH); }
    }
    for (const s of [-1, 1]) {
      for (const x of [-0.5, 0.5]) put('block', x * wide + x * 0.9, 0, s * 1.5, [0.14, tall, 0.14], tint('wood', 0.8), WOOD);
      for (let i = 0; i <= 16; i++) { const u = i / 16 * 2 - 1, y = tall - 0.1 - (1 - u * u) * 0.7; put('block', u * (wide / 2 + 0.45), y, s * 1.5, [0.42, 0.05, 0.05], tint('linen', 0.7), CLOTH); if (i % 2) put('rockC', u * (wide / 2 + 0.45), y - 0.3, s * 1.5, [0.32, 0.34, 0.32], tint(['cloth1', 'wheat', 'cloth2', 'cloth3'][(i >> 1) % 4], 1.15 + roll(i) * 0.2), CLOTH); }
    }
  },
  // Seen from the back, unhitched, half unloaded: somebody means to stay for supper.
  supplywagon: ({ wide, tall, key = 0 }, { put, tint, roll, light }) => {
    const bow = key % 2 ? 'cloth2' : 'cloth1', r = wide * 0.33, floor = 0.95, high = tall - floor;
    for (const s of [-1, 1]) for (const z of [-0.8, 0.7]) wheel(put, s * r * 1.12, 0.66, z, 0.6, 0.18, 0.24, tint('wood', 0.8), WOOD, { spokes: 6 });
    put('block', 0, floor - 0.2, 0, [r * 2, 0.2, 2.1], tint('wood', 0.9), WOOD); put('block', 0, floor, 1.02, [r * 2, 0.4, 0.1], tint('wood', 1.3), WOOD);
    // Hoops of cloth from the back to the front, the last one open on the dark inside.
    for (const [n, z] of [-0.8, -0.3, 0.2, 0.7].entries()) for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI; put('block', Math.cos(a) * r, floor + Math.sin(a) * high * 0.92 - 0.1, z, [r * 0.3, high * 0.17, 0.54], tint(n % 2 ? 'linen' : bow, 0.95 + Math.sin(a) * 0.3), CLOTH); }
    for (let i = 0; i < 6; i++) { const y = i / 6, w = Math.sqrt(1 - y * y); put('block', 0, floor + y * high * 0.86, 0.55, [r * 1.8 * w, high * 0.16, 0.1], DARK); }
    for (const [x, w, h, p] of [[-0.45, 0.6, 0.55, 'wood'], [0.1, 0.5, 0.8, 'wheat'], [0.55, 0.45, 0.45, 'cloth3']]) put('block', x * r * 1.1, floor, 0.66, [w, h, 0.4], tint(p, 0.85), WOOD);
    for (const [x, z, s, p] of [[-1.55, 1.2, 0.75, 'wood'], [-1.35, 1.7, 0.5, 'wheat'], [1.5, 1.3, 0.6, 'cloth3'], [1.75, 0.8, 0.55, 'wood']]) put(p === 'wood' ? 'block' : 'rockC', x * r, 0, z, [s, s * 0.9, s], tint(p, 0.95 + roll(x * 9 + 5) * 0.4), p === 'wood' ? WOOD : CLOTH);
    lantern(put, 0, floor + high * 0.5, 0.75, 0.3, tint); light(2, [1.9, 1.15, 0.5], 4.5);
  },
  // Ten arms, one by road, and none of them points at you.
  waypost: ({ wide, tall }, { put, tint, light }) => {
    for (let i = 0; i < 3; i++) put('pillar', 0, i * 0.22, 0, [2.2 - i * 0.55, 0.24, 1.7 - i * 0.42], tint('rock', 0.95 + i * 0.14), STONE);
    put('pillar', 0, 0.6, 0, [0.34, tall - 0.6, 0.34], tint('wood', 0.85), WOOD);
    [['leaf', 1.1], ['metal', 1], ['cloth2', 1.2], ['wheat', 1.15], ['crystal', 1.5], ['leaf', 0.8], ['cloth1', 1.1], ['cloth3', 1.2], ['rock', 1.2], ['linen', 1.1]].forEach(([paint, v], i) => {
      const side = i % 2 ? 1 : -1, y = tall * (0.3 + i * 0.062), w = wide * (0.36 + (i % 3) * 0.05);
      put('block', side * w * 0.5, y, 0.2, [w, 0.27, 0.12], tint(paint, v), WOOD); put('block', side * (w + 0.08), y + 0.06, 0.2, [0.2, 0.15, 0.12], tint(paint, v), WOOD); put('block', side * w * 0.5, y + 0.1, 0.28, [w * 0.6, 0.05, 0.03], DARK);
    });
    lantern(put, 0, tall, 0, 0.42, tint); light(tall * 0.85, [1.9, 1.25, 0.55], 6);
  },
};
