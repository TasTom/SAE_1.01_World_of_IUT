// The keepers of the hand-written dungeons. Some are a painted model with
// something added, others are built from plain solids. Every body is written for
// a height of one, facing south, then scaled; game-view turns the whole.
import { CLS } from './materials.mjs';
import { ODDITIES } from './oddities.mjs';
import { PETS } from './pets.mjs';
import { FAUNA } from './fauna.mjs';

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
const shade = (hex, amount) => [...rgb(hex).map(v => Math.min(1, v * amount)), 1];
const piece = (model, [dx, y, dz], scale, tint, extra = {}) => ({ model, dx, y, dz, scale, tint, cls: CLS.STONE, ...extra });
const glowing = { cls: CLS.EMISSIVE, flat: true };
const eyes = (y, dz, apart, size, color) => [-1, 1].map(side => piece('block', [side * apart, y, dz], [size, size * 0.8, 0.04], shade(color, 1), glowing));

// Things worn over a painted model, in the same units.
const WORN = {
  crown: glow => [
    piece('pillar', [0, 0.94, 0], [0.23, 0.045, 0.23], shade(glow, 0.85), { cls: CLS.METAL }),
    ...[-0.1, -0.05, 0, 0.05, 0.1].map((x, i) => piece('crystal', [x, 0.97, 0.08 - Math.abs(x) * 0.45], [0.045, 0.15 - Math.abs(i - 2) * 0.025, 0.045], shade(glow, 1), glowing)),
  ],
  shards: glow => [[0, 0.72, -0.1, 0.5], [0.12, 0.66, -0.3, 0.38], [-0.12, 0.66, -0.34, 0.42], [0, 0.6, -0.55, 0.3], [0.1, 0.64, 0.1, 0.26], [-0.1, 0.62, 0.12, 0.3]]
    .map(([x, y, z, tall]) => piece('crystal', [x, y, z], [0.12, tall, 0.12], shade(glow, 1), { cls: CLS.CRYSTAL })),
  chains: glow => [
    ...[-1, 1].flatMap(side => [0, 1, 2, 3].map(i => piece('block', [side * (0.24 + i * 0.03), 0.52 - i * 0.14, 0.12], [i % 2 ? 0.05 : 0.09, 0.1, i % 2 ? 0.09 : 0.05], shade('#a8a0a0', 1), { cls: CLS.METAL }))),
    ...[-1, 1].map(side => piece('pillar', [side * 0.36, 0, 0.14], [0.18, 0.12, 0.18], shade('#5d5560', 1), { cls: CLS.METAL })),
    piece('pillar', [0, 0.6, 0.12], [0.22, 0.15, 0.08], shade('#b89254', 1), { cls: CLS.METAL }),
    piece('block', [0, 0.62, 0.15], [0.14, 0.11, 0.04], shade(glow, 1), glowing),
  ],
  shears: glow => [
    piece('block', [0.3, 0.18, 0.2], [0.05, 0.66, 0.05], shade('#7a5a3a', 1), { cls: CLS.WOOD }),
    piece('crystal', [0.3, 0.72, 0.2], [0.1, 0.34, 0.05], shade(glow, 1), { cls: CLS.CRYSTAL }),
    piece('crystal', [0.42, 0.7, 0.2], [0.26, 0.12, 0.05], shade(glow, 0.8), { cls: CLS.CRYSTAL }),
  ],
  shells: glow => [[0.16, 0.7, 0.08], [-0.17, 0.66, 0.06], [0.05, 0.4, 0.14], [-0.1, 0.26, 0.15], [0.14, 0.18, 0.13]]
    .map(([x, y, z], i) => piece('rockC', [x, y, z], [0.1, 0.08, 0.08], shade(glow, 0.7 + (i % 3) * 0.2), { cls: CLS.CRYSTAL })),
  // A ring of tall black tines that reads from every side.
  tines: glow => [
    piece('disc', [0, 0.95, 0], [0.24, 1, 0.24], shade(glow, 0.7), glowing),
    ...[0, 1, 2, 3, 4, 5, 6].map(i => { const a = i * 0.898; return piece('crystal', [Math.cos(a) * 0.11, 0.93, Math.sin(a) * 0.11], [0.06, 0.2 + (i % 2) * 0.1, 0.06], shade(glow, 0.75 + (i % 2) * 0.35), { cls: CLS.CRYSTAL }); }),
  ],
  // Shoulders that never went out.
  blaze: glow => [[-0.2, 0.7, 0, 0.26], [0.2, 0.7, 0, 0.3], [0, 0.9, -0.04, 0.3], [-0.1, 0.8, -0.1, 0.22], [0.1, 0.8, -0.1, 0.24]]
    .map(([x, y, z, high], i) => piece('flame', [x, y, z], [0.15, high, 0.15], shade(glow, 0.8 + (i % 2) * 0.3), { ...glowing, sway: 0.14 })),
  // The wheel that shuts the great gates, held like a shield.
  wheel: glow => [
    ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * 0.785; return piece('block', [0.02 + Math.cos(a) * 0.23, 0.36 + Math.sin(a) * 0.23, 0.24], [0.13, 0.13, 0.07], shade('#b8763a', 0.8 + (i % 2) * 0.3), { cls: CLS.METAL }); }),
    piece('block', [0.02, 0.4, 0.24], [0.42, 0.05, 0.05], shade('#8a5a30', 1), { cls: CLS.METAL }), piece('pillar', [0.02, 0.2, 0.24], [0.05, 0.42, 0.05], shade('#8a5a30', 1), { cls: CLS.METAL }),
    piece('rockC', [0.02, 0.37, 0.28], [0.12, 0.1, 0.08], shade(glow, 1), glowing),
  ],
  // A hat with three corners, and the anchor it never raised.
  admiral: glow => [
    piece('block', [0, 0.93, 0], [0.4, 0.05, 0.3], shade('#1e3350', 1.2)), piece('block', [0, 0.96, 0], [0.24, 0.11, 0.2], shade('#1e3350', 1.6)), piece('block', [0, 0.95, 0.15], [0.3, 0.03, 0.03], shade(glow, 1), glowing),
    piece('pillar', [0.36, 0.06, 0.1], [0.06, 0.74, 0.06], shade('#8aa0b0', 1), { cls: CLS.METAL }), piece('block', [0.36, 0.68, 0.1], [0.26, 0.05, 0.06], shade('#8aa0b0', 0.9), { cls: CLS.METAL }),
    piece('block', [0.36, 0.06, 0.1], [0.36, 0.07, 0.08], shade('#8aa0b0', 1.1), { cls: CLS.METAL }), ...[-1, 1].map(side => piece('crystal', [0.36 + side * 0.19, 0.08, 0.1], [0.1, 0.2, 0.08], shade('#8aa0b0', 1.3), { cls: CLS.METAL })),
  ],
  // Seven panes that walk around their owner.
  mirrors: glow => [0, 1, 2, 3, 4, 5, 6].flatMap(i => { const a = i * 0.898 + 0.45, x = Math.cos(a) * 0.46, z = Math.sin(a) * 0.4, y = 0.24 + (i % 3) * 0.14; return [
    piece('block', [x, y, z], [0.19, 0.36, 0.04], shade('#c89a48', 1), { cls: CLS.METAL, yaw: Math.PI / 2 - a }), piece('block', [x * 1.03, y + 0.03, z * 1.03], [0.13, 0.29, 0.05], shade(glow, 0.75 + (i % 2) * 0.3), { ...glowing, yaw: Math.PI / 2 - a })]; }),
  hammer: glow => [
    piece('pillar', [0.34, 0.12, 0.14], [0.06, 0.62, 0.06], shade('#7a5230', 1), { cls: CLS.WOOD }),
    piece('rockC', [0.34, 0.08, 0.14], [0.09, 0.08, 0.09], shade('#c89a48', 1), { cls: CLS.METAL }),
    piece('stoneA', [0.34, 0.68, 0.14], [0.34, 0.22, 0.22], shade('#8a8088', 1), { cls: CLS.METAL }),
    piece('block', [0.34, 0.69, 0.14], [0.38, 0.06, 0.24], shade('#c89a48', 0.95), { cls: CLS.METAL }),
    piece('block', [0.34, 0.74, 0.26], [0.26, 0.08, 0.03], shade(glow, 1), glowing),
  ],
  books: glow => [0, 1, 2, 3, 4, 5].flatMap(i => { const a = i * 1.047 + 0.3, x = Math.cos(a) * 0.42, z = Math.sin(a) * 0.36, y = 0.36 + Math.sin(i * 2.1) * 0.2; return [
    piece('block', [x, y, z], [0.24, 0.05, 0.18], shade(['#8a3a4a', '#3a5a8a', '#6a4a8a'][i % 3], 1), { cls: CLS.WOOD, yaw: -a }), piece('block', [x, y + 0.05, z], [0.2, 0.04, 0.15], shade('#f0e4c4', 1), { yaw: -a })]; }).concat([piece('block', [0, 0.87, 0.1], [0.2, 0.05, 0.05], shade(glow, 1), glowing)]),
  crook: glow => [
    piece('pillar', [0.32, 0, 0.14], [0.06, 0.96, 0.06], shade('#8a7a60', 1), { cls: CLS.WOOD }), ...[[0.36, 1.0], [0.44, 1.02], [0.5, 0.95], [0.47, 0.86]].map(([x, y]) => piece('block', [x, y, 0.14], [0.09, 0.07, 0.06], shade('#8a7a60', 1.2), { cls: CLS.WOOD })),
    piece('rockC', [0.41, 0.86, 0.14], [0.08, 0.1, 0.08], shade(glow, 1), glowing), ...[-1, 1].map(side => piece('stoneB', [side * 0.2, 0.68, 0], [0.24, 0.18, 0.24], shade('#8f8c84', 1))),
  ],
  // A mushroom cap for a crown, with a skirt of smaller ones.
  mycelium: glow => [
    piece('cap', [0, 0.86, 0], [0.72, 0.32, 0.68], shade('#a060e0', 1), { cls: CLS.CRYSTAL }), ...[0, 1, 2, 3, 4].map(i => piece('rockC', [Math.cos(i * 1.26) * 0.2, 1.05, Math.sin(i * 1.26) * 0.18], [0.1, 0.06, 0.1], shade(glow, 1), glowing)),
    ...[0, 1, 2, 3, 4, 5].map(i => piece('cap', [Math.cos(i * 1.047 + 0.4) * 0.3, 0.04 + (i % 2) * 0.1, Math.sin(i * 1.047 + 0.4) * 0.26], [0.22, 0.16, 0.22], shade('#a060e0', 0.8 + (i % 2) * 0.4), { cls: CLS.CRYSTAL })),
  ],
  spines: glow => [0.16, 0.02, -0.12, -0.26, -0.4].map((z, i) => piece('crystal', [0, 0.66 - Math.abs(i - 1) * 0.03, z], [0.08, 0.34 - i * 0.03, 0.12], shade(glow, 1), { cls: CLS.STONE })),
};

/** Every body, each drawn from its pose. */
export const LIVING = { ...FAUNA, ...ODDITIES, ...PETS };
export const BUILT = Object.keys(LIVING), WEARABLE = Object.keys(WORN);

/** The parts of a creature described by { body } or { model, wears }, one tall. */
/** At rest, or in the middle of a gesture when a pose is given (see fauna.mjs). */
export function bodyParts(look, pose = REST) {
  const glow = look.glow || '#ffd060';
  return LIVING[look.body](look.tint, glow, pose, look);
}
export const REST = { t: 0, hit: 0, hurt: 0 };
/** What a creature looks like right now. */
export const alive = (look, pose) => (look.live ? look.live(pose) : look.parts);
export function wornParts(look) { return (look.wears || []).flatMap(name => WORN[name](look.glow || '#ffd060')); }

// Stretches a body written for a height of one to `tall`.
export const grown = (parts, tall) => parts.map(part => ({ ...part, dx: part.dx * tall, dz: part.dz * tall, y: part.y * tall, scale: part.scale.map(v => v * tall) }));

// Where a piece stands once the whole creature has turned.
export function turnedBy(part, yaw) {
  const dx = part.dx || 0, dz = part.dz || 0;
  return [dx * Math.cos(yaw) + dz * Math.sin(yaw), dz * Math.cos(yaw) - dx * Math.sin(yaw)];
}
