// The country where nothing comes off: school slates standing about with four years of sums on
// them, a snowman of four winters in somebody's spectacles, a wall of posters pasted over posters,
// washing that was hung out stained and came in stained, a table with its wine rings, and a flagstone
// worn hollow by the same steps.
// Same rules as THINGS in world-scene.mjs, which reads this table:
// `put(model, dx, y, dz, [wide, tall, deep], tint, extra)`, the front is +z.
import { CLS } from './materials.mjs';

const WOOD = { cls: CLS.WOOD }, METAL = { cls: CLS.METAL }, CLOTH = { cls: CLS.SOIL }, SOFT = { cls: CLS.SNOW }, ROCK = { cls: CLS.STONE };
const hue = (...c) => ({ tint: [...c, 1] }), times = (c, v) => hue(...c.map(n => Math.min(1, n * v)));
const SLATE = [0.17, 0.28, 0.3], CHALK = [0.97, 0.96, 0.92], OAK = [0.7, 0.48, 0.28], ROSE = [0.96, 0.66, 0.66], SKY = [0.62, 0.8, 0.98], SNOW = [0.93, 0.95, 0.98], DUSTY = [0.78, 0.8, 0.84], STONE = [0.66, 0.62, 0.6], WINE = [0.55, 0.14, 0.3], INK = [0.2, 0.24, 0.55], MUD = [0.55, 0.38, 0.22], IRON = [0.3, 0.3, 0.34];
const PAPER = [[0.96, 0.92, 0.8], [0.86, 0.34, 0.3], [0.34, 0.56, 0.86], [0.96, 0.74, 0.26], [0.54, 0.72, 0.48], [0.98, 0.97, 0.94]];

export const CHALKLAND = {
  // A school board on two legs, full of lines, then full of lines over the lines.
  tallyslate: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.78, tall * 0.86), y = tall * 0.24, h = tall * 0.66;
    for (const s of [-1, 1]) { put('block', s * w * 0.46, 0, 0, [w * 0.09, y + h + tall * 0.06, w * 0.09], times(OAK, 0.92), WOOD); put('block', s * w * 0.46, 0, w * 0.12, [w * 0.11, tall * 0.035, w * 0.34], times(OAK, 0.8), WOOD); }
    put('block', 0, y, 0, [w, h, w * 0.08], times(SLATE, 0.9 + roll(2) * 0.3), ROCK);
    for (const at of [y - tall * 0.035, y + h]) put('block', 0, at, 0, [w * 1.08, tall * 0.055, w * 0.13], times(OAK, 1.08), WOOD);
    const rows = 6;
    for (let r = 0; r < rows; r++) { let x = -w * 0.41; for (let i = 0; i < 5 && x < w * 0.34; i++) { const long = w * (0.07 + roll(5 + r * 5 + i) * 0.13); put('block', x + long / 2, y + h * (0.1 + r * 0.15), w * 0.05, [long, h * 0.035, 0.03], times(roll(40 + r + i) < 0.16 ? ROSE : roll(50 + r + i) < 0.14 ? SKY : CHALK, 1), SOFT); x += long + w * 0.045; } }
    // Fours, barred.
    if (roll(3) < 0.6) { for (let i = 0; i < 4; i++) put('block', w * (0.14 + i * 0.06), y + h * 0.7, w * 0.06, [w * 0.022, h * 0.2, 0.03], times(CHALK, 1), SOFT); put('block', w * 0.23, y + h * 0.78, w * 0.075, [w * 0.3, h * 0.028, 0.03], times(ROSE, 1.05), SOFT); }
    put('block', 0, y - tall * 0.015, w * 0.1, [w * 0.9, tall * 0.022, w * 0.1], times(OAK, 0.8), WOOD);
    for (let i = 0; i < 3; i++) put('block', w * (-0.28 + i * 0.2 + roll(8 + i) * 0.06), y + tall * 0.007, w * 0.12, [w * 0.11, tall * 0.022, w * 0.03], times([CHALK, ROSE, SKY][i], 1.02), SOFT);
  },
  // Four winters old, grey on the windy side, in round spectacles and a red scarf, holding a loaf.
  oldsnowman: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.66, tall * 0.56), grey = 0.9 + roll(2) * 0.1;
    put('rockC', 0, 0, 0, [w * 1.2, tall * 0.1, w * 1.0], times(DUSTY, grey), SOFT);
    put('ball', 0, tall * 0.03, 0, [w, tall * 0.4, w * 0.86], times(SNOW, grey), SOFT);
    put('ball', 0, tall * 0.35, 0, [w * 0.74, tall * 0.32, w * 0.66], times(SNOW, grey * 1.02), SOFT);
    put('ball', 0, tall * 0.62, 0, [w * 0.56, tall * 0.26, w * 0.52], times(SNOW, 1), SOFT);
    for (const s of [-1, 1]) { put('ball', s * w * 0.12, tall * 0.76, w * 0.26, [w * 0.08, w * 0.08, w * 0.06], times(IRON, 0.8), ROCK);
      for (const [dx, dy, a, b] of [[0, 0.05, 0.2, 0.025], [0, -0.035, 0.2, 0.025], [-0.095, 0.0, 0.025, 0.09], [0.095, 0.0, 0.025, 0.09]]) put('block', s * w * 0.12 + w * dx, tall * 0.768 + w * dy, w * 0.3, [w * a, w * b, 0.025], times(IRON, 1.3), METAL); }
    put('block', 0, tall * 0.775, w * 0.3, [w * 0.05, w * 0.02, 0.02], times(IRON, 1.3), METAL);
    put('pillar', 0, tall * 0.61, 0, [w * 0.6, tall * 0.06, w * 0.56], times([0.82, 0.24, 0.22], 1), CLOTH);
    put('block', w * 0.2, tall * 0.4, w * 0.34, [w * 0.14, tall * 0.23, w * 0.05], times([0.82, 0.24, 0.22], 0.9), CLOTH);
    for (const s of [-1, 1]) put('block', s * w * 0.42, tall * 0.44, w * 0.14, [w * 0.4, tall * 0.028, w * 0.05], times(OAK, 0.7), WOOD);
    put('rockC', -w * 0.04, tall * 0.4, w * 0.42, [w * 0.52, tall * 0.1, w * 0.2], times([0.82, 0.6, 0.34], 1), CLOTH);
    for (let i = -1; i <= 1; i++) put('block', -w * 0.04 + i * w * 0.13, tall * 0.485, w * 0.52, [w * 0.03, tall * 0.035, 0.02], times([0.96, 0.82, 0.56], 1), CLOTH);
  },
  // Posters pasted over posters until the wall is thicker than it is wide.
  posterwall: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.86, tall * 1.3), h = tall * 0.76;
    put('block', 0, 0, -w * 0.05, [w, h, w * 0.14], times(STONE, 0.9), ROCK);
    put('block', 0, h, -w * 0.05, [w * 1.07, tall * 0.06, w * 0.2], times(STONE, 1.1), ROCK);
    for (let i = 0; i < 12; i++) { const pw = w * (0.2 + roll(4 + i) * 0.16), ph = h * (0.18 + roll(18 + i) * 0.2), x = (roll(32 + i) - 0.5) * (w - pw), y = roll(46 + i) * (h - ph), z = w * 0.025 + i * 0.006, c = PAPER[Math.floor(roll(60 + i) * 5.99)];
      put('block', x, y, z, [pw, ph, 0.02], times(c, 0.9 + i * 0.012), SOFT);
      for (let k = 0; k < 2; k++) put('block', x - pw * 0.04, y + ph * (0.32 + k * 0.3), z + 0.014, [pw * (0.68 - k * 0.2), ph * 0.09, 0.01], times(IRON, 1.1), CLOTH); }
    for (let i = 0; i < 3; i++) put('rockC', (roll(70 + i) - 0.5) * w * 0.9, 0, w * (0.1 + i * 0.03), [w * 0.24, h * 0.07, w * 0.12], times(PAPER[i * 2], 0.9), SOFT);
  },
  // A line of washing, every piece with its stain.
  stainedsheets: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.88, tall * 1.9), y = tall * 0.76;
    for (const s of [-1, 1]) { put('block', s * w * 0.48, 0, 0, [w * 0.035, tall * 0.86, w * 0.035], times(OAK, 0.9), WOOD); put('ball', s * w * 0.48, tall * 0.84, 0, [w * 0.07, tall * 0.08, w * 0.06], times(OAK, 1.15), WOOD); }
    put('block', 0, y, 0, [w * 0.98, tall * 0.02, w * 0.015], times(CHALK, 0.9), CLOTH);
    for (let i = 0; i < 3; i++) { const x = (i - 1) * w * 0.3, h = tall * (0.38 + roll(4 + i) * 0.14), sheet = w * (0.2 + roll(8 + i) * 0.05), stain = [WINE, INK, MUD][(i + Math.floor(roll(2) * 3)) % 3];
      put('block', x, y - h, w * 0.015, [sheet, h, 0.05], times(CHALK, 1 - i * 0.02), SOFT);
      put('block', x, y - h, w * 0.03, [sheet * 1.02, h * 0.06, 0.04], times(SKY, 0.9), CLOTH);
      put('rockC', x + sheet * (roll(12 + i) - 0.5) * 0.3, y - h * (0.66 + roll(16 + i) * 0.14), w * 0.045, [sheet * 0.5, h * 0.32, 0.04], times(stain, 1), CLOTH);
      put('rockC', x + sheet * (0.24 - roll(20 + i) * 0.4), y - h * 0.34, w * 0.045, [sheet * 0.2, h * 0.12, 0.04], times(stain, 1.15), CLOTH);
      for (const s of [-1, 1]) put('block', x + s * sheet * 0.36, y - tall * 0.02, w * 0.03, [w * 0.016, tall * 0.07, w * 0.016], times(OAK, 1.25), WOOD);
    }
    put('rockC', w * 0.34, 0, w * 0.14, [w * 0.2, tall * 0.14, w * 0.15], times([0.74, 0.56, 0.34], 1), WOOD);
  },
  // A table out of doors with a red checked cloth, a ring for every Sunday, and one place without.
  stainedtable: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.8, tall * 2.1), y = tall * 0.44;
    for (const s of [-1, 1]) for (const z of [-0.18, 0.18]) put('block', s * w * 0.42, 0, z * w, [w * 0.05, y, w * 0.05], times(OAK, 0.82), WOOD);
    put('block', 0, y, 0, [w, tall * 0.07, w * 0.52], times(CHALK, 0.98), SOFT);
    put('block', 0, y - tall * 0.14, w * 0.262, [w, tall * 0.15, 0.03], times(CHALK, 0.94), SOFT);
    for (let i = 0; i < 5; i++) put('block', (i - 2) * w * 0.2, y - tall * 0.14, w * 0.272, [w * 0.07, tall * 0.15, 0.02], times([0.84, 0.3, 0.3], 1), CLOTH);
    for (let i = 0; i < 7; i++) { const x = (roll(4 + i) - 0.5) * w * 0.8, z = (roll(12 + i) - 0.5) * w * 0.34, d = w * (0.07 + roll(20 + i) * 0.04);
      put('disc', x, y + tall * 0.072 + i * 0.001, z, [d, tall * 0.004, d], times(WINE, 1.2), CLOTH); put('disc', x, y + tall * 0.073 + i * 0.001, z, [d * 0.66, tall * 0.004, d * 0.66], times(CHALK, 0.98), SOFT); }
    for (const x of [-0.3, 0.06, 0.32]) { put('disc', x * w, y + tall * 0.085, w * 0.08, [w * 0.17, tall * 0.02, w * 0.15], times(SKY, 1.05), ROCK); put('disc', x * w, y + tall * 0.1, w * 0.08, [w * 0.11, tall * 0.012, w * 0.1], times(CHALK, 1), SOFT); }
    put('pillar', -w * 0.08, y + tall * 0.07, -w * 0.12, [w * 0.09, tall * 0.24, w * 0.09], times([0.42, 0.14, 0.26], 1.3), { cls: CLS.CRYSTAL });
  },
  // A flagstone worn into the shape of two feet, over and over, going and coming back.
  footstone: ({ wide, tall }, { put, roll }) => {
    const w = Math.min(wide * 0.82, tall * 3.2);
    put('block', 0, 0, 0, [w, tall * 0.14, w * 0.5], times(STONE, 0.92 + roll(2) * 0.14), ROCK);
    for (let i = 0; i < 5; i++) { const x = (i - 2) * w * 0.18, z = (i % 2 ? 1 : -1) * w * 0.09;
      put('disc', x, tall * 0.142, z, [w * 0.14, tall * 0.02, w * 0.09], times(STONE, 0.45), ROCK); put('disc', x + w * 0.085, tall * 0.143, z, [w * 0.07, tall * 0.02, w * 0.07], times(STONE, 0.45), ROCK); }
    // A basket set down, and the loaf that has not gone stale, only hard.
    put('pillar', w * 0.38, tall * 0.14, -w * 0.14, [w * 0.2, tall * 0.34, w * 0.18], times([0.74, 0.54, 0.3], 1), WOOD);
    for (let i = 0; i < 2; i++) put('rockC', w * (0.35 + i * 0.08), tall * 0.44, -w * 0.14, [w * 0.11, tall * 0.2, w * 0.09], times([0.86, 0.62, 0.32], 1 + i * 0.1), CLOTH);
  },
};
