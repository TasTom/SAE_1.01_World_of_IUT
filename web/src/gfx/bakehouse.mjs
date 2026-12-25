// The country that goes backwards: domed ovens, sacks and loaves, signposts that point to where
// one comes from, letterboxes that give everything back, half a house going down brick by brick,
// a waterfall that climbs. Same rules as THINGS in world-scene.mjs, which reads this table:
// `put(model, dx, y, dz, [wide, tall, deep], tint, extra)`, the front is +z.
import { CLS } from './materials.mjs';

const WOOD = { cls: CLS.WOOD }, METAL = { cls: CLS.METAL }, CLOTH = { cls: CLS.SOIL }, SOFT = { cls: CLS.SNOW }, STONE = { cls: CLS.STONE }, GLASS = { cls: CLS.CRYSTAL };
const LIT = { cls: CLS.EMISSIVE, flat: true };
const hue = (...c) => ({ tint: [...c, 1] }), times = (c, v) => hue(...c.map(n => Math.min(1, n * v)));
const BRICK = [0.86, 0.46, 0.34], CRUST = [0.86, 0.54, 0.26], CRUMB = [0.98, 0.88, 0.64], FLOUR = [0.98, 0.95, 0.88], SACK = [0.88, 0.74, 0.52], OAK = [0.68, 0.46, 0.3], SKY = [0.42, 0.66, 0.9], JAM = [0.84, 0.32, 0.4], BRASS = [0.96, 0.78, 0.4], INK = [0.24, 0.2, 0.28], CHINA = [0.98, 0.96, 0.92], FOAM = [0.9, 0.97, 1], DEEP = [0.36, 0.64, 0.86];
const TAU = Math.PI * 2;
// A long loaf, slashed; a round one, with its cross.
const loaf = (put, x, y, z, w, h, v = 1) => { for (const u of [-1, 0, 1]) put('rockC', x + u * w * 0.26, y, z, [w * 0.5, h * (u ? 0.88 : 1), h * 1.15], times(CRUST, v * (1 - Math.abs(u) * 0.08)), CLOTH); for (const u of [-1, 0, 1]) put('block', x + u * w * 0.24, y + h * (u ? 0.78 : 0.9), z, [w * 0.07, h * 0.12, h * 0.8], times(CRUMB, 1), { ...CLOTH, yaw: 0.5 }); };
const cob = (put, x, y, z, r, v = 1) => { put('rockC', x, y, z, [r * 2, r * 1.3, r * 2], times(CRUST, v), CLOTH); put('block', x, y + r * 1.12, z, [r * 1.3, r * 0.14, r * 0.2], times(CRUMB, 1), CLOTH); put('block', x, y + r * 1.12, z, [r * 0.2, r * 0.14, r * 1.3], times(CRUMB, 1), CLOTH); };
const BURLAP = [0.7, 0.5, 0.27];
// A sack stands on its own: straight sides, a band of burlap, a red string at the neck and two ears.
const sack = (put, x, z, w, h, c, v = 1, y = 0) => { put('rockC', x, y, z, [w * 1.04, h * 0.22, w * 0.94], times(c, 0.8 * v), CLOTH); put('pillar', x, y + h * 0.08, z, [w * 0.94, h * 0.66, w * 0.82], times(c, v), CLOTH); put('pillar', x, y + h * 0.4, z, [w * 0.98, h * 0.1, w * 0.86], times(c, 0.72 * v), CLOTH);
  put('pillar', x, y + h * 0.73, z, [w * 0.6, h * 0.08, w * 0.54], times(c, 1.12 * v), CLOTH); put('pillar', x, y + h * 0.8, z, [w * 0.36, h * 0.08, w * 0.34], times(JAM, 1), CLOTH); for (const s of [-1, 1]) put('crystal', x + s * w * 0.17, y + h * 0.86, z, [w * 0.24, h * 0.24, w * 0.2], times(c, 1.2 * v), CLOTH);
  put('block', x, y + h * 0.22, z + w * 0.42, [w * 0.34, h * 0.16, 0.05], times(SKY, 0.95), CLOTH); };

export const BAKEHOUSE = {
  // A domed oven, its mouth lit. Somebody gets up at three to feed it.
  breadoven: ({ wide, tall }, { put, light, roll }) => {
    const w = wide, d = wide * 0.74, base = tall * 0.24;
    // A plinth of courses, brick by brick; the wood is kept underneath.
    for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const x = ((i + 0.5 + (r % 2 ? 0.3 : -0.1)) / 7 - 0.5) * w * 0.96; if (Math.abs(x) < w * 0.13 && r < 2) continue; put('block', x, r * base / 3, 0, [w / 7 * 0.95, base / 3 * 0.92, d], times(BRICK, 0.72 + ((i + r) % 3) * 0.1), STONE); }
    put('block', 0, 0, d * 0.3, [w * 0.26, base * 0.66, d * 0.42], times(INK, 0.7), STONE); for (const [x, y] of [[-0.06, 0], [0.05, 0], [0, 0.12]]) put('rockC', x * w, y * tall * 0.4, d * 0.48, [w * 0.1, tall * 0.06, 0.4], times(OAK, 1.1), WOOD);
    put('block', 0, base, 0, [w * 1.06, tall * 0.05, d * 1.1], times(SACK, 1.02), STONE);
    // The dome: rings of brick, each a little narrower.
    for (let r = 0; r < 6; r++) { const u = r / 6, rx = w * 0.47 * Math.sqrt(1 - u * u * 0.92), rz = d * 0.48 * Math.sqrt(1 - u * u * 0.92); put('pillar', 0, base + tall * (0.05 + u * 0.44), -d * 0.04, [rx * 2, tall * 0.085, rz * 2], times(BRICK, 0.96 + (r % 2) * 0.12), STONE); }
    put('cap', 0, base + tall * 0.47, -d * 0.04, [w * 0.44, tall * 0.08, d * 0.44], times(BRICK, 1.18), STONE);
    // The mouth, its arch, its ledge, and what is glowing at the back of it.
    for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI; put('block', Math.cos(a) * w * 0.19, base + tall * 0.06 + Math.sin(a) * tall * 0.2, d * 0.5, [w * 0.075, tall * 0.07, 0.3], times(CRUMB, i % 2 ? 0.94 : 0.78), STONE); }
    put('rockC', 0, base + tall * 0.05, d * 0.42, [w * 0.33, tall * 0.21, 0.36], hue(0.3, 0.1, 0.08), STONE); put('rockC', 0, base + tall * 0.05, d * 0.5, [w * 0.24, tall * 0.12, 0.2], hue(1, 0.56, 0.22), LIT); put('rockC', 0, base + tall * 0.05, d * 0.54, [w * 0.13, tall * 0.07, 0.16], hue(1, 0.88, 0.5), LIT);
    put('block', 0, base + tall * 0.02, d * 0.62, [w * 0.46, tall * 0.035, 0.5], times(SACK, 1.14), STONE); if (roll(2) < 0.6) { loaf(put, -w * 0.12, base + tall * 0.055, d * 0.66, w * 0.16, tall * 0.05); cob(put, w * 0.12, base + tall * 0.055, d * 0.66, w * 0.045); }
    // A chimney, and its hat.
    for (let i = 0; i < 4; i++) put('block', w * 0.22, base + tall * (0.36 + i * 0.09), -d * 0.2, [w * 0.17, tall * 0.085, w * 0.17], times(BRICK, 0.86 + (i % 2) * 0.18), STONE); put('block', w * 0.22, base + tall * 0.71, -d * 0.2, [w * 0.23, tall * 0.04, w * 0.23], times(SACK, 1), STONE);
    put('block', -w * 0.56, 0, d * 0.44, [0.12, tall * 0.8, 0.12], times(OAK, 1.1), WOOD); put('rockC', -w * 0.56, tall * 0.78, d * 0.44, [w * 0.12, tall * 0.16, 0.1], times(OAK, 1.3), WOOD);
    light(tall * 0.4, [1.7, 0.95, 0.4], 5);
  },
  // Shelves of loaves, still warm. By midnight they are ears of wheat.
  loafrack: ({ wide, tall }, { put, roll }) => {
    const d = Math.min(0.9, wide * 0.3); for (const s of [-1, 1]) { put('block', s * wide * 0.47, 0, 0, [0.16, tall * 0.96, d], times(OAK, 0.9), WOOD); put('cap', s * wide * 0.47, tall * 0.96, 0, [0.28, 0.16, 0.28], times(OAK, 1.3), WOOD); } put('block', 0, 0, -d * 0.45, [wide * 0.94, tall * 0.92, 0.07], times(OAK, 0.62), WOOD);
    for (let r = 0; r < 4; r++) { const y = tall * (0.06 + r * 0.24); put('block', 0, y, 0, [wide * 0.95, 0.1, d], times(OAK, 1.12), WOOD); let x = -wide * 0.4, i = 0; while (x < wide * 0.36) { const kind = roll(r * 7 + i), size = tall * 0.13; if (kind < 0.42) { loaf(put, x + size * 0.8, y + 0.1, d * 0.12, size * 2, size * 0.82, 0.92 + kind * 0.4); x += size * 2.15; } else if (kind < 0.82) { cob(put, x + size * 0.5, y + 0.1, d * 0.12, size * 0.56, 0.9 + kind * 0.24); x += size * 1.3; } else { for (const q of [0, 1, 2]) put('rockC', x + size * 0.12 + q * size * 0.18, y + 0.1, d * (0.2 - q * 0.12), [size * 0.18, size * 1.5, size * 0.18], times(CRUST, 1 + q * 0.08), CLOTH); x += size * 0.8; } i++; } }
    put('block', 0, tall * 0.94, 0, [wide * 1.02, 0.12, d * 1.1], times(OAK, 1.24), WOOD);
  },
  // Sacks of flour, one of them open: it is thinking of being wheat again.
  floursacks: ({ wide, tall }, { put, roll }) => {
    const n = [BURLAP, [0.82, 0.66, 0.42], BURLAP]; sack(put, -wide * 0.29, -wide * 0.06, wide * 0.42, tall * 0.86, n[0], 1); sack(put, wide * 0.27, -wide * 0.1, wide * 0.4, tall * 0.74, n[1], 0.94); sack(put, -wide * 0.02, -wide * 0.14, wide * 0.38, tall * 0.62, BURLAP, 1.1, tall * 0.42);
    put('pillar', wide * 0.03, 0, wide * 0.17, [wide * 0.36, tall * 0.4, wide * 0.3], times(BURLAP, 1.06), CLOTH); put('pillar', wide * 0.03, tall * 0.36, wide * 0.17, [wide * 0.4, tall * 0.1, wide * 0.34], times(BURLAP, 1.3), CLOTH); put('rockC', wide * 0.03, tall * 0.36, wide * 0.17, [wide * 0.28, tall * 0.18, wide * 0.24], times(FLOUR, 1.04), SOFT);
    put('rockC', wide * 0.24, 0, wide * 0.26, [wide * 0.26, tall * 0.09, wide * 0.18], times(FLOUR, 1), SOFT); if (roll(1) < 0.6) { put('block', wide * 0.12, tall * 0.42, wide * 0.2, [0.07, tall * 0.34, 0.07], times(OAK, 1.2), { ...WOOD, yaw: 0.4 }); put('rockC', wide * 0.12, tall * 0.7, wide * 0.2, [wide * 0.09, tall * 0.1, wide * 0.06], times(OAK, 1.4), WOOD); }
    for (let i = 0; i < 5; i++) put('crystal', -wide * 0.42 + i * wide * 0.05, 0, wide * 0.24 + (i % 2) * 0.1, [0.09, tall * (0.3 + (i % 3) * 0.08), 0.09], times([0.98, 0.8, 0.36], 0.92 + (i % 2) * 0.16), CLOTH);
  },
  // Every arm of it points to where one comes from.
  turnsign: ({ wide, tall }, { put, roll }) => {
    put('rockC', 0, 0, 0, [wide * 0.44, 0.34, wide * 0.36], times([0.66, 0.56, 0.52], 1), STONE); put('block', 0, 0, 0, [0.22, tall * 0.94, 0.22], times(OAK, 0.9), WOOD); put('cap', 0, tall * 0.93, 0, [0.42, 0.26, 0.42], times(JAM, 1.05), WOOD);
    const turn = roll(1) < 0.5 ? 1 : -1; for (const [y, s, c, v] of [[0.74, turn, SKY, 1.05], [0.54, -turn, CRUMB, 1], [0.35, turn, JAM, 1.02]]) { const w = wide * 0.62, x = s * w * 0.34, h = tall * 0.135; put('block', x, tall * y, 0.1, [w, h, 0.12], times(c, v), WOOD); for (let i = 0; i < 3; i++) put('block', x + s * (w * 0.5 + i * h * 0.16), tall * y + h * (0.08 + i * 0.13), 0.1, [h * 0.18, h * (0.84 - i * 0.26), 0.12], times(c, v * 1.04), WOOD);
      // An arrow that turns round on itself.
      const p = c === SKY || c === JAM ? FLOUR : INK; put('block', x, tall * y + h * 0.62, 0.18, [w * 0.52, h * 0.13, 0.04], times(p, 1), SOFT); put('block', x - s * w * 0.24, tall * y + h * 0.26, 0.18, [w * 0.05, h * 0.46, 0.04], times(p, 1), SOFT); put('block', x - s * w * 0.06, tall * y + h * 0.24, 0.18, [w * 0.34, h * 0.13, 0.04], times(p, 1), SOFT); put('block', x + s * w * 0.09, tall * y + h * 0.14, 0.18, [w * 0.05, h * 0.34, 0.04], times(p, 1), SOFT); }
  },
  // A letterbox. What is slipped in by the front comes out by the top, a little out of breath.
  mailreturn: ({ wide, tall }, { put, roll }) => {
    const b = tall * 0.5, w = wide * 0.62; put('rockC', 0, 0, 0, [wide * 0.7, 0.26, wide * 0.6], times([0.66, 0.58, 0.54], 1), STONE); put('block', 0, 0, 0, [0.2, b, 0.2], times(OAK, 1), WOOD); put('block', 0, b, 0, [w, tall * 0.26, w * 0.8], times(SKY, 0.96), METAL); put('pillar', 0, b + tall * 0.24, 0, [w * 1.02, tall * 0.07, w * 0.84], times(SKY, 1.18), METAL); put('rockC', 0, b + tall * 0.27, 0, [w * 0.92, tall * 0.12, w * 0.76], times(SKY, 1.08), METAL);
    put('block', 0, b + tall * 0.16, w * 0.41, [w * 0.66, tall * 0.035, 0.05], times(INK, 0.8), METAL); put('block', 0, b + tall * 0.05, w * 0.41, [w * 0.44, tall * 0.07, 0.05], times(BRASS, 1), METAL); put('block', w * 0.56, b + tall * 0.05, 0, [0.07, tall * 0.2, 0.07], times(JAM, 1), METAL); put('block', w * 0.62, b + tall * 0.2, 0, [0.2, tall * 0.07, 0.06], times(JAM, 1.15), METAL);
    // The letters, on their way back.
    const c = [FLOUR, CRUMB, FLOUR, [0.8, 0.9, 1]]; for (let i = 0; i < 4; i++) { const a = i * 1.7 + roll(2) * 6, r = wide * (0.1 + i * 0.09); put('block', Math.cos(a) * r, tall * (0.86 + i * 0.05), Math.sin(a) * r * 0.5, [wide * 0.24, wide * 0.15, 0.045], times(c[i], 1), { ...SOFT, yaw: a }); put('block', Math.cos(a) * r, tall * (0.86 + i * 0.05) + wide * 0.05, Math.sin(a) * r * 0.5 + 0.04, [wide * 0.05, wide * 0.05, 0.03], times(JAM, 1), { ...CLOTH, yaw: a }); }
    put('block', wide * 0.36, 0, wide * 0.24, [wide * 0.22, 0.05, wide * 0.14], times(FLOUR, 1), { ...SOFT, yaw: 0.4 });
  },
  // Nine years of soles. All worn at the toe, none at the heel.
  bootheap: ({ wide, tall }, { put, roll }) => {
    const boot = (x, y, z, s, yaw, c) => { put('rockC', x, y, z, [s * 0.44, s * 0.32, s * 0.9], times(c, 0.95), { ...CLOTH, yaw }); put('block', x, y, z, [s * 0.42, s * 0.09, s * 0.88], times(INK, 1.2), { ...CLOTH, yaw }); put('pillar', x - Math.sin(yaw) * s * 0.26, y + s * 0.14, z - Math.cos(yaw) * s * 0.26, [s * 0.38, s * 0.54, s * 0.4], times(c, 1.1), CLOTH); put('pillar', x - Math.sin(yaw) * s * 0.26, y + s * 0.62, z - Math.cos(yaw) * s * 0.26, [s * 0.44, s * 0.09, s * 0.46], times(c, 0.7), CLOTH); };
    const tones = [[0.72, 0.42, 0.28], [0.5, 0.36, 0.34], [0.86, 0.6, 0.36], [0.42, 0.44, 0.58]], s = wide * 0.27; let n = 0;
    for (const [row, y] of [[5, 0], [4, 0.26], [2, 0.52]]) for (let i = 0; i < row; i++) boot(((i + 0.5) / row - 0.5) * wide * (0.96 - y), tall * y, ((n * 7) % 5 - 2) * wide * 0.055, s, roll(n) * 5, tones[n++ % 4]);
    boot(0, tall * 0.72, 0.05, s * 1.08, 0.5, tones[2]); put('block', wide * 0.46, 0, wide * 0.12, [wide * 0.2, 0.06, wide * 0.36], times([0.8, 0.62, 0.42], 1), { ...CLOTH, yaw: 0.3 }); put('block', wide * 0.46, 0.06, wide * 0.2, [wide * 0.09, 0.03, wide * 0.09], times(INK, 0.6), { ...CLOTH, yaw: 0.3 });
  },
  // The river goes home by the shortest way: straight up.
  upfall: ({ wide, tall }, { put, roll }) => {
    const rock = [0.62, 0.52, 0.5]; for (const [x, h, r] of [[-0.42, 0.84, 0.3], [0.42, 0.92, 0.32], [-0.2, 1, 0.3], [0.2, 0.96, 0.3]]) for (let i = 0; i < 4; i++) put(i % 2 ? 'rockA' : 'stoneA', x * wide + (roll(i + x * 9) - 0.5) * 0.3, h * tall * i * 0.23, -wide * 0.14, [wide * r * (1.1 - i * 0.12), tall * 0.3, wide * 0.36], times(rock, 0.84 + (i % 2) * 0.2), STONE);
    // Strands of water, thicker at the top: it gathers up there, instead of below.
    for (let i = 0; i < 7; i++) { const x = (i / 6 - 0.5) * wide * 0.52; for (let j = 0; j < 5; j++) put('block', x, tall * j * 0.19, wide * (0.1 + (i % 2) * 0.03), [wide * 0.082 * (0.7 + j * 0.09), tall * 0.2, 0.18], times((i + j) % 3 ? DEEP : FOAM, 0.95 + ((i + j) % 2) * 0.14), GLASS); }
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; put('rockC', Math.cos(a) * wide * 0.3, tall * (0.92 + (i % 2) * 0.05), wide * 0.06 + Math.sin(a) * wide * 0.12, [wide * 0.24, tall * 0.12, wide * 0.2], times(FOAM, 1), SOFT); } for (const [x, y] of [[-0.24, 1.08], [0.04, 1.14], [0.26, 1.06]]) put('rockC', x * wide, y * tall, 0.1, [wide * 0.09, wide * 0.09, wide * 0.09], times(FOAM, 1), GLASS);
    put('rockC', 0, 0, wide * 0.2, [wide * 0.72, 0.16, wide * 0.4], times(DEEP, 0.9), GLASS); for (let i = 0; i < 4; i++) put('rockC', (i - 1.5) * wide * 0.16, 0.1, wide * 0.26, [wide * 0.1, 0.1, 0.2], times(FOAM, 1), GLASS);
  },
  // Half a house. The bricks come down one by one, and line up to be put away.
  unhouse: ({ wide, tall }, { put, roll, light }) => {
    const w = wide, d = wide * 0.66, wall = [0.96, 0.84, 0.66], rows = 7, h = tall * 0.6 / rows, cut = roll(1) < 0.5 ? 1 : -1; put('block', 0, 0, 0, [w * 1.02, 0.2, d * 1.04], times([0.62, 0.52, 0.5], 1), STONE);
    const top = u => Math.max(2, Math.round(rows * (0.36 + 0.64 * (u * cut * 0.5 + 0.5)))), n = 9;
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1, x = u * w * 0.48, high = top(u); for (let r = 0; r < high; r++) { const door = Math.abs(i - 3) < 1 && r < 4, pane = i === 6 && r > 1 && r < 4; if (door || pane) continue; put('block', x, 0.2 + r * h, d * 0.46, [w / n * 0.96, h * 0.94, 0.3], (i + r) % 4 ? times(wall, 0.9 + ((i + r) % 3) * 0.06) : times(BRICK, 1), STONE); } put('block', x, 0.2, -d * 0.42, [w / n * 0.98, high * h, 0.26], times(wall, 0.74), STONE); }
    for (const s of [-1, 1]) for (let j = 0; j < 3; j++) put('block', s * w * 0.47, 0.2, (j - 1) * d * 0.28, [0.28, top(s) * h, d * 0.3], times(wall, 0.84 + j * 0.05), STONE);
    put('block', -w * 0.16, 0.2, d * 0.44, [w * 0.12, h * 3.9, 0.14], times(SKY, 0.9), WOOD); put('rockC', -w * 0.125, 0.2 + h * 1.8, d * 0.5, [0.13, 0.13, 0.1], times(BRASS, 1.1), METAL); put('block', w * 0.213, 0.2 + h * 2, d * 0.42, [w * 0.1, h * 1.9, 0.1], hue(1, 0.84, 0.5), LIT); for (const y of [2.9]) put('block', w * 0.213, 0.2 + h * y, d * 0.5, [w * 0.11, 0.06, 0.08], times(FLOUR, 1), WOOD);
    // The roof is only left on the high side: rafters, then tiles.
    for (let i = 0; i < 4; i++) put('block', cut * w * (0.46 - i * 0.1), 0.2 + rows * h + (i < 3 ? 0 : -h), 0, [0.16, 0.16, d * 1.02], times(OAK, 1), WOOD); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) put('block', cut * w * (0.44 - i * 0.1), 0.34 + rows * h + (j < 2 ? j : 3 - j) * tall * 0.07, (j - 1.5) * d * 0.27, [w * 0.105, tall * 0.055, d * 0.3], times(BRICK, 0.9 + ((i + j) % 2) * 0.22), STONE);
    // Bricks in the air, and those already in line.
    for (let i = 0; i < 6; i++) put('block', -cut * w * (0.1 + i * 0.075), 0.3 + tall * (0.66 - i * 0.085), d * (0.2 + (i % 2) * 0.24), [w / n * 0.8, h * 0.8, 0.28], times(i % 2 ? wall : BRICK, 1.04), { ...STONE, yaw: i * 0.7 }); for (let i = 0; i < 5; i++) for (let r = 0; r < 2 + (i % 2); r++) put('block', -cut * w * (0.12 + i * 0.09), r * 0.24, d * 0.68, [w * 0.082, 0.22, 0.32], times((i + r) % 2 ? BRICK : wall, 0.95), STONE);
    light(tall * 0.3, [1.4, 1, 0.5], 3);
  },
  // A brioche for a square: fluted, with its head on one side, and a pinch of something on top.
  bigbrioche: ({ wide, tall }, { put }) => {
    const w = wide, dough = [0.92, 0.6, 0.26]; put('pillar', 0, 0, 0, [w * 0.9, tall * 0.1, w * 0.74], times([0.7, 0.6, 0.56], 1), STONE); put('pillar', 0, tall * 0.1, 0, [w * 1.02, tall * 0.05, w * 0.84], times(CHINA, 1), SOFT); put('pillar', 0, tall * 0.13, 0, [w * 1.04, tall * 0.02, w * 0.86], times(SKY, 1), SOFT);
    // The mould left its folds all round.
    for (let i = 0; i < 12; i++) { const a = (i + 0.5) / 12 * TAU; for (let r = 0; r < 3; r++) put('rockC', Math.cos(a) * w * (0.27 + r * 0.055), tall * (0.15 + r * 0.1), Math.sin(a) * w * (0.22 + r * 0.045), [w * 0.2, tall * 0.17, w * 0.18], times(dough, (i % 2 ? 0.96 : 0.78) + r * 0.04), CLOTH); }
    put('rockC', 0, tall * 0.34, 0, [w * 0.82, tall * 0.26, w * 0.68], times(dough, 1.04), CLOTH); put('rockC', w * 0.03, tall * 0.5, 0, [w * 0.5, tall * 0.34, w * 0.44], times(dough, 1.12), CLOTH); put('rockC', w * 0.05, tall * 0.68, 0.04, [w * 0.34, tall * 0.2, w * 0.3], times(dough, 1.24), CLOTH);
    for (let i = 0; i < 9; i++) { const a = i * 2.4; put('rockC', w * 0.04 + Math.cos(a) * w * 0.05 * (i % 4), tall * (0.855 - (i % 4) * 0.016), Math.sin(a) * w * 0.045 * (i % 4) + 0.05, [0.1, 0.09, 0.1], times(i % 2 ? CHINA : [1, 0.9, 0.94], 1.04), SOFT); }
  },
  // The table of a Sunday: two bowls, one chair standing, the other on its back.
  kitchentable: ({ wide, tall }, { put, roll }) => {
    const w = wide * 0.66, d = wide * 0.36, h = tall * 0.46; for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put('block', i * w * 0.44, 0, j * d * 0.4, [0.16, h, 0.16], times(OAK, 0.8), WOOD); put('block', 0, h, 0, [w, 0.12, d], times(OAK, 1.1), WOOD);
    for (let i = 0; i < 6; i++) put('block', ((i + 0.5) / 6 - 0.5) * w * 0.86, h + 0.11, 0, [w * 0.142, 0.04, d * 0.82], times(i % 2 ? FLOUR : JAM, 1), CLOTH); for (const s of [-1, 1]) put('block', s * w * 0.43, h - tall * 0.05, d * 0.42, [w * 0.03, tall * 0.08, 0.04], times(JAM, 1), CLOTH);
    // The mixing bowl, in the middle of everything.
    put('pillar', 0, h + 0.14, 0, [w * 0.16, tall * 0.05, w * 0.16], times(CHINA, 0.9), SOFT); put('rockC', 0, h + 0.16, 0, [w * 0.34, tall * 0.22, w * 0.32], times(CHINA, 1), SOFT); put('pillar', 0, h + tall * 0.2, 0, [w * 0.35, tall * 0.03, w * 0.33], times(SKY, 1), SOFT); put('rockC', 0, h + tall * 0.18, 0, [w * 0.28, tall * 0.08, w * 0.26], times(CRUMB, 1.04), CLOTH); put('block', w * 0.07, h + tall * 0.2, 0, [0.07, tall * 0.26, 0.07], times(OAK, 1.35), { ...WOOD, yaw: 0.5 });
    for (const s of [-1, 1]) { put('rockC', s * w * 0.3, h + 0.13, d * 0.14, [w * 0.12, tall * 0.08, w * 0.12], times(s < 0 ? SKY : JAM, 1.1), SOFT); put('rockC', s * w * 0.3, h + 0.13, -d * 0.24, [w * 0.07, tall * 0.13, w * 0.07], times(CHINA, 1), SOFT); }
    const chair = (x, z, down) => { if (!down) { for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put('block', x + i * 0.2, 0, z + j * 0.2, [0.09, tall * 0.28, 0.09], times(OAK, 0.9), WOOD); put('block', x, tall * 0.28, z, [0.52, 0.09, 0.52], times(CRUMB, 0.95), CLOTH); for (const s of [-1, 1]) put('block', x - 0.23, tall * 0.28, z + s * 0.2, [0.08, tall * 0.36, 0.08], times(OAK, 0.95), WOOD); for (const y of [0.42, 0.56]) put('block', x - 0.23, tall * y, z, [0.07, tall * 0.06, 0.44], times(OAK, 1.2), WOOD); }
      else { put('block', x, 0.12, z, [0.1, 0.5, 0.52], times(CRUMB, 0.95), CLOTH); for (const s of [-1, 1]) { put('block', x + 0.32, 0.06, z + s * 0.2, [0.62, 0.09, 0.09], times(OAK, 0.95), WOOD); put('block', x + 0.26, 0.52, z + s * 0.2, [0.5, 0.09, 0.09], times(OAK, 0.9), WOOD); put('block', x - 0.34, 0.06, z + s * 0.2, [0.66, 0.09, 0.09], times(OAK, 1.05), WOOD); } put('block', x - 0.5, 0.06, z, [0.1, 0.1, 0.44], times(OAK, 1.25), WOOD); } };
    chair(-wide * 0.42, 0.1, false); chair(wide * 0.4, 0.2, true); if (roll(3) < 0.5) put('block', w * 0.5, 0, d * 0.8, [0.36, 0.05, 0.3], times(JAM, 1), { ...CLOTH, yaw: 0.6 });
  },
  // The trough where the dough sleeps under a cloth.
  doughtrough: ({ wide, tall }, { put }) => {
    const d = wide * 0.36, y = tall * 0.4; for (const s of [-1, 1]) for (const q of [-1, 1]) put('block', s * wide * 0.36, 0, q * d * 0.34, [0.14, y, 0.14], times(OAK, 0.8), WOOD); put('block', 0, y, 0, [wide * 0.86, 0.12, d * 0.8], times(OAK, 0.74), WOOD);
    for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) put('block', 0, y + i * tall * 0.13, s * d * (0.4 + i * 0.045), [wide * (0.88 + i * 0.03), tall * 0.13, 0.1], times(OAK, 0.98 + (i % 2) * 0.16), WOOD); put('block', s * wide * 0.44, y, 0, [0.12, tall * 0.4, d * 0.9], times(OAK, 1.18), WOOD); }
    for (let i = 0; i < 4; i++) put('rockC', ((i + 0.5) / 4 - 0.5) * wide * 0.8, y + tall * 0.18, 0, [wide * 0.29, tall * (0.42 + (i % 2) * 0.07), d * 0.86], times(CRUMB, 1.02), CLOTH); for (let i = 0; i < 4; i++) put('block', wide * (0.08 + i * 0.095), y + tall * 0.55, 0, [wide * 0.097, 0.06, d * 1.02], times(i % 2 ? FLOUR : SKY, 1), CLOTH); for (let i = 0; i < 4; i++) put('block', wide * (0.08 + i * 0.095), y + tall * 0.34, d * 0.53, [wide * 0.097, tall * 0.24, 0.05], times(i % 2 ? FLOUR : SKY, 0.92), CLOTH);
  },
  // The bed of a boy of seven. There are two of them, a hand apart.
  boybed: ({ wide, tall }, { put, roll }) => {
    const w = wide * 0.72, d = wide * 1.2, c = roll(1) < 0.5 ? SKY : JAM; for (const [z, h] of [[-d / 2, 0.86], [d / 2, 0.5]]) { put('block', 0, tall * 0.06, z, [w, tall * h, 0.14], times(OAK, 1), WOOD); put('block', 0, tall * h, z, [w * 1.06, 0.14, 0.2], times(OAK, 1.28), WOOD); for (const s of [-1, 1]) { put('block', s * w * 0.5, 0, z, [0.18, tall * h * 1.12, 0.18], times(OAK, 0.86), WOOD); put('rockC', s * w * 0.5, tall * h * 1.1, z, [0.26, 0.26, 0.26], times(OAK, 1.4), WOOD); } }
    put('block', 0, tall * 0.18, 0, [w * 0.94, tall * 0.16, d * 0.94], times(CHINA, 0.94), CLOTH); for (let j = 0; j < 5; j++) put('block', 0, tall * 0.3, d * (0.42 - j * 0.14), [w * 1, tall * (0.1 + (j === 2 ? 0.05 : 0)), d * 0.138], times(j % 2 ? FLOUR : c, 1), CLOTH); put('rockC', 0, tall * 0.32, -d * 0.34, [w * 0.7, tall * 0.18, d * 0.2], times(CHINA, 1.04), SOFT);
    put('rockC', w * 0.2, tall * 0.4, -d * 0.12, [w * 0.24, tall * 0.18, w * 0.22], times([0.76, 0.54, 0.34], 1), CLOTH); put('rockC', w * 0.2, tall * 0.53, -d * 0.12, [w * 0.2, tall * 0.14, w * 0.18], times([0.76, 0.54, 0.34], 1.12), CLOTH); for (const s of [-1, 1]) put('rockC', w * (0.2 + s * 0.08), tall * 0.62, -d * 0.12, [0.12, 0.12, 0.1], times([0.76, 0.54, 0.34], 0.9), CLOTH);
  },
  // Sheets on a line; somebody wrung them while talking too loud.
  laundry: ({ wide, tall }, { put, roll }) => {
    for (const s of [-1, 1]) { put('block', s * wide * 0.48, 0, 0, [0.15, tall * 0.94, 0.15], times(OAK, 0.95), WOOD); put('block', s * wide * 0.48, tall * 0.86, 0, [0.13, 0.13, 0.6], times(OAK, 1.2), WOOD); } put('block', 0, tall * 0.88, 0, [wide * 0.96, 0.05, 0.05], times(FLOUR, 0.9), CLOTH);
    const c = [CHINA, SKY, CRUMB, JAM, CHINA]; let x = -wide * 0.43; for (let i = 0; i < 5; i++) { const w = wide * (0.13 + roll(i) * 0.05), h = tall * (0.34 + roll(i + 5) * 0.28); for (let q = 0; q < 3; q++) put('block', x + w * (q + 0.5) / 3, tall * 0.88 - h, (q % 2) * 0.09 - 0.03, [w / 3 * 0.98, h, 0.08], times(c[i], 0.9 + (q % 2) * 0.14), CLOTH); for (const q of [0.15, 0.85]) put('block', x + w * q, tall * 0.85, 0.07, [0.07, 0.17, 0.07], times(OAK, 1.35), WOOD); x += w + wide * 0.03; }
    put('pillar', wide * 0.24, 0, 0.6, [wide * 0.2, tall * 0.14, wide * 0.16], times([0.86, 0.68, 0.42], 1), WOOD); put('rockC', wide * 0.24, tall * 0.1, 0.6, [wide * 0.17, tall * 0.13, wide * 0.13], times(CHINA, 1), CLOTH);
  },
};
