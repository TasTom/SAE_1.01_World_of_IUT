// How each game entity looks: model, colours, size, light. Appearance only; the
// rules stay entirely in the engine.
import { FACED } from './oddities.mjs';
import { ISLES_PLAYED } from '../isles/index.mjs';
import { townQuestFor, townQuestStatus } from '../town-quests.mjs';
import { CLS } from './materials.mjs';
import { FAR_REGIONS, ZONE_REGIONS } from '../regions/index.mjs';
import { lairId, lairsOf } from '../lair-builder.mjs';
import { bodyParts, wornParts, grown } from './beasts.mjs';
import { speciesOf } from './species.mjs';
import { homeLook, OWN as SMALL } from './home-looks.mjs';
import { biome } from './biomes.mjs';
import { ARMOUR_LOOKS, outfitModel } from './outfits.mjs';
import { EVENING_OF, eveningDone } from '../evenings.mjs';
import { EXHIBITS } from './world-scene.mjs';
import { GUEST_BY_ID } from '../home.mjs';
import { STRAYS, STRAY_OF } from '../strays.mjs';
import { cropLook } from './crop-looks.mjs';
import { extraModel, drawnBy } from './people.mjs';
import { GUEST_OF, GUESTS, backHome, caseOpen, fireReady } from '../table.mjs';

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);

// Palette slots of the human model: skin, hair, leather, shirt, trousers, cloak, lining, clasp.
export function palette(colors) {
  const data = new Float32Array(32);
  colors.forEach((color, slot) => { if (color) data.set([...rgb(color), 1], slot * 4); });
  return data;
}

const HUMAN_HEIGHT = 2.55;

export function humanParts(library, { variant = 'original', colors, hood = true, cape = true, scale = 1, extras = [] } = {}) {
  const size = (HUMAN_HEIGHT / (library.get('human')?.meta.height || 5.24)) * scale;
  const parts = [{ model: 'human', palette: colors, scale: size }];
  if (hood) parts.push({ model: `hood-${variant}`, palette: colors, scale: size });
  if (cape) parts.push({ model: `cape-${variant}`, palette: colors, scale: size });
  // `far`: only worth drawing when the figure is small.
  for (const id of ['eyes', ...extras]) { const model = extraModel(library, id); if (model) parts.push({ model, palette: colors, scale: size, ...(id === 'eyes' ? { far: true } : {}) }); }
  return parts;
}

const HERO_VARIANT = { traveler: 'original', scout: 'scout', guard: 'guard', mystic: 'mystic' };
// Each part has its own value and hue so head, torso, legs and cloak stay apart
// at a dozen character cells tall.
const HERO_COLORS = {
  traveler: ['#c98a62', '#3a2416', '#5a3820', '#d8c49a', '#34302c', '#1c5c86', '#3f8ab4', '#d9a045'],
  scout: ['#c98a62', '#7a4520', '#4a2e18', '#c8b888', '#3a3226', '#3c6a2c', '#7a9a44', '#d9a75c'],
  guard: ['#c98a62', '#20160e', '#4a2e18', '#b8b4ac', '#2e2a30', '#9c2e24', '#d06a44', '#e0bc70'],
  mystic: ['#c98a62', '#e4ded0', '#3e2a30', '#b8a8d8', '#2a2440', '#5a3288', '#9a72c8', '#e8d490'],
};

// The body keeps the traits that were chosen; what is worn decides the rest.
const SLOTS = ['skin', 'hair', 'leather', 'shirt', 'trousers', 'cloak', 'lining', 'clasp'];
export function heroLook(library, appearance, outfit = null) {
  const id = Object.hasOwn(HERO_VARIANT, appearance) ? appearance : 'traveler';
  const armour = ARMOUR_LOOKS[outfit?.armor] || {}, colors = HERO_COLORS[id].map((color, i) => armour.body?.[SLOTS[i]] || color);
  const parts = humanParts(library, { variant: HERO_VARIANT[id], colors: palette(colors), hood: !!armour.hood, cape: armour.cloak !== false });
  const gear = outfit && outfitModel(library, outfit);
  if (gear) parts.push({ model: gear, scale: parts[0].scale });
  return { parts, rim: true, tall: HUMAN_HEIGHT };
}

const NPC = {
  mira: { colors: ['#e2ac8a', '#cfc8c0', '#6b4a34', '#c9b79a', '#4a3a3a', '#6a3f74', '#b98fc4', '#e0b060'], variant: 'mystic', light: true, hood: false, extras: ['long', 'gown', 'staff'] },
  orren: { colors: ['#d69a74', '#a8481e', '#5a3a22', '#9a5a32', '#3a3030', '#7a4a30', '#c8a070', '#d8b060'], hood: false, cape: false, scale: 1.08, extras: ['greatbeard', 'leatherapron', 'hammer'] },
  lys: { colors: ['#ebbd98', '#7a4a24', '#8a6a40', '#cbd3a0', '#4a5a3a', '#4f7a44', '#98b870', '#d8c060'], variant: 'scout', hood: false, extras: ['plaits', 'gown', 'satchel'] },
  marin: { colors: ['#c89070', '#b8b4b0', '#5a4634', '#5a86a8', '#2c3648', '#2f4a68', '#d8c060', '#ffd880'], variant: 'scout', scale: 1.02, hood: false, extras: ['cap', 'beard', 'belly'] },
  tine: { colors: ['#e8b893', '#c85a2c', '#5a4030', '#d8c9a0', '#3f4a5a', '#3f6f6a', '#d8a040', '#f0d890'], variant: 'mystic', hood: false, cape: false, scale: 0.86, extras: ['tail', 'skirt', 'satchel'] },
  kovak: { colors: ['#e8e4ff', '#ffffff', '#1a1430', '#d8d0ff', '#120e22', '#4a3f7a', '#8a78d0', '#f4f0ff'], variant: 'mystic', hood: false, scale: 0.94, light: true },
  bard: { colors: ['#e8b893', '#d8b060', '#7a4030', '#c04a48', '#2f3a5a', '#8a2f34', '#d27a5a', '#f0c860'], hood: false, variant: 'guard', extras: ['hat', 'beard'] },
};

const CLOTHS = ['#8c3a32', '#2f5d70', '#56702f', '#6d4a86', '#97672c', '#3d4f7e', '#7a3654', '#4c6a58', '#85582f', '#4a4a56'];
const SKINS = ['#e8b896', '#e2ac8a', '#c98a62', '#a86a48', '#7a4a34', '#f0c8a8'];
const HAIRS = ['#2a2018', '#6a4020', '#b07a38', '#d8cfc0', '#8a3a1c', '#40302a'];

const seedOf = text => [...text].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 17);
const pick = (list, seed) => list[seed % list.length];

function villager(library, id) {
  const seed = seedOf(id);
  const cloth = pick(CLOTHS, seed >>> 3);
  const colors = palette([pick(SKINS, seed >>> 17), pick(HAIRS, seed >>> 7), '#6f4a30', pick(CLOTHS, seed >>> 11), '#3a3440', cloth, pick(CLOTHS, seed >>> 5), '#d8b060']);
  return {
    parts: humanParts(library, {
      variant: pick(['original', 'scout', 'guard'], seed >>> 13), colors, hood: (seed & 3) === 0, cape: (seed & 1) === 0, extras: drawnBy(seed, (seed & 3) === 0),
      scale: 0.92 + (seed % 9) / 60,
    }),
    rim: true,
  };
}

// Creature families: model, height in tiles and a tint.
const FOES = [
  [/dernier roi/i, 'dragon', 3.8, '#e8704c'],
  [/sangsue/i, 'bat', 1.3, '#7a9a4a'],
  [/araign/i, 'bat', 1.2, '#8a6a58'],
  [/scorpion/i, 'wolf', 1.3, '#d0a050'],
  [/crabe/i, 'wolf', 1.2, '#c05a40'],
  [/salamandre/i, 'wolf', 1.3, '#ff7a30'],
  [/givre/i, 'wolf', 1.5, '#cfe4ff'],
  [/chien/i, 'wolf', 1.4, '#9a8a60'],
  [/loup/i, 'wolf', 1.3, '#6a6068'],
  [/ronce/i, 'wolf', 1.4, '#6a9a44'],
  [/ombre|éclat|eclat/i, 'bat', 1.6, '#b48cff'],
  [/noy/i, 'skeleton', 2, '#5a9a8a'],
  [/marin/i, 'skeleton', 2, '#5a80b0'],
  [/mirage|garde du/i, 'skeleton', 2, '#e0b870'],
  [/glace/i, 'skeleton', 2.1, '#a8d0f8'],
  [/ecorce|écorce/i, 'skeleton', 2.1, '#8a6a3a'],
  [/fusion/i, 'skeleton', 2.1, '#ff8a3a'],
  [/copiste/i, 'skeleton', 2, '#a088d8'],
  [/mineur/i, 'skeleton', 2, '#9a9a9a'],
];

// How strongly each grey coat takes the creature's colour.
const COAT_GAIN = { wolf: 0.98, skeleton: 0.74, bat: 0.84, dragon: 0.7 };

const BOSS_TINT = { sentinel: '#e8805a', fen: '#5a8a6a', peaks: '#b08a70', coast: '#6a90b8', dunes: '#f0c878', frost: '#c0dcff', wild: '#90b060', ash: '#ff8040', veil: '#b090f0', moor: '#b0a080' };

// Creatures described by a region file: { model, tall, tint }, by enemy id.
const DRAWN = Object.fromEntries(FAR_REGIONS.flatMap(({ story, look }) => [
  ...look.foes.map((foe, i) => [story.id + '.foe' + i, foe]), [story.id + '.boss', look.boss],
  ...[1, 2, 3].map(floor => [story.id + '.delve' + floor, look.foes[floor % 2]]),
]));
for (const { id, look } of ISLES_PLAYED) { look.foes.forEach((foe, i) => { DRAWN[`isle.${id}.foe${i}`] = foe; }); if (look.boss) DRAWN[`isle.${id}.boss`] = look.boss; }
// The keepers of the first regions: the machine and the stag are bodies of their own, the others people with what they could not put down.
const person = (variant, hood, colors, tall, wears, glow, light, emitter = 'spark') => ({ human: { variant, hood, cape: true, colors }, tall, wears, glow, light, emitter });
Object.assign(DRAWN, {
  sentinel: person('guard', true, ['#6a4a44', '#2a2024', '#4a3230', '#8a3a28', '#2a2228', '#5a2420', '#d06030', '#ffb050'], 4.1, ['blaze', 'chains'], '#ff8038', [2.2, 0.8, 0.25], 'ember'),
  'fen.boss': person('mystic', true, ['#a8b088', '#7a8060', '#6a6a48', '#c0b890', '#5a6048', '#4a7058', '#b8a860', '#d8e0a0'], 3.5, ['crown', 'wheel'], '#9af0b0', [0.6, 1.6, 0.9]),
  'peaks.boss': { body: 'golem', tall: 3.9, tint: '#a87c50', glow: '#ffc060', light: [1.8, 1.1, 0.4], emitter: 'spark' },
  'coast.boss': person('guard', false, ['#8ab0b8', '#c8d8e0', '#4a5a70', '#e0e4e8', '#2a3a58', '#2f5a90', '#d8b860', '#f0d890'], 3.5, ['admiral'], '#ffd880', [0.6, 1.1, 1.9]),
  'dunes.boss': person('scout', false, ['#d89a68', '#4a2a20', '#a8702c', '#f4dca0', '#8a5a34', '#c8702c', '#ffd870', '#fff0b0'], 3.4, ['mirrors', 'crown'], '#c8f0ff', [1.9, 1.4, 0.6]),
  'frost.boss': person('mystic', false, ['#dcecff', '#ffffff', '#7a98c0', '#e8f4ff', '#6a88b8', '#88b4e8', '#d0e8ff', '#ffffff'], 3.7, ['tines'], '#c0f0ff', [0.7, 1.3, 2]),
  'moor.boss': person('guard', false, ['#a8a498', '#c8c4b8', '#7a766c', '#b4b0a4', '#6a6860', '#8a7a90', '#a89ab0', '#d0f0a0'], 3.7, ['crook'], '#c8ff90', [1.1, 1.5, 0.7]),
  'wild.boss': { body: 'stag', tall: 4, tint: '#7c9460', glow: '#b8ff80', light: [0.8, 1.6, 0.6], emitter: 'spark' },
  'ash.boss': person('guard', false, ['#b86a4a', '#3a2420', '#6a3a28', '#7a4a38', '#3a2a2c', '#8a3420', '#ff9a40', '#ffd070'], 3.7, ['hammer'], '#ff9a40', [2.2, 0.9, 0.3], 'ember'),
  'veil.boss': person('mystic', true, ['#c8b8d8', '#e8e0f0', '#5a4870', '#a890c8', '#3a3050', '#6a4a98', '#d0b0f0', '#f0e0ff'], 3.5, ['books'], '#d8b8ff', [1.3, 0.9, 2]),
});
// The keeper of the Court, and its master: the traveller's own outline, in the colours of deep water.
DRAWN['court.warden'] = { human: { variant: 'guard', hood: false, cape: true, colors: ['#d8c8f0', '#f0e8ff', '#4a3a6a', '#c0b0e0', '#2a2040', '#6a58a0', '#a890d8', '#f0e0ff'] }, tall: 2.6, light: [1, 0.8, 1.5], emitter: 'spark' };
DRAWN.kovak = { human: { variant: 'mystic', hood: false, cape: true, colors: ['#e8e4ff', '#ffffff', '#1a1430', '#d8d0ff', '#120e22', '#4a3f7a', '#8a78d0', '#f4f0ff'] }, tall: 3.4, hover: 0.18, light: [1.4, 1.1, 2.4], emitter: 'spark', glow: '#d8c0ff', wears: ['tines'] };

// The lost beasts: a hill in the wild, a lapful at home.
const LAPFUL = { cat: 0.95, frog: 0.75, goat: 1.2, goose: 1.15, turtle: 0.95, hedgehog: 0.75, hen: 0.9, owl: 0.95, donkey: 1.5, pig: 0.95, snail: 0.9, fish: 0.75, mouse: 0.8, bear: 1.05, rabbit: 1, stag: 1.5, blot: 0.8, book: 0.95, worm: 0.95, wolf: 1.05, dragon: 1.2 };
for (const { id, look } of STRAYS) DRAWN[id] = { tall: 3.3, light: rgb(look.glow).map(v => v * 0.9), emitter: 'spark', ...look };
export function strayLook(library, id, small) {
  const drawn = STRAY_OF[id].look, look = speciesOf(id, drawn) || drawn;
  return keeperLook(library, small ? { ...look, tall: LAPFUL[look.body || look.model] * 1.2, hover: (look.hover || 0) * 1.6 } : DRAWN[id]);
}

// The two named creatures of each hand-written dungeon.
const KEEPERS = Object.fromEntries(ZONE_REGIONS.filter(region => region.lair).flatMap(lairsOf).flatMap(place => [
  [lairId(place) + '.warden', place.lair.warden.look], [lairId(place) + '.boss', place.lair.boss.look],
]));

function keeperLook(library, look) {
  const { tall } = look, extra = look.light ? { light: { color: look.light, radius: 6, height: 1.6, flicker: true }, emitter: look.emitter || 'ember' } : {};
  if (look.body) {
    // Beside a beast, the links hang where its shoulders are.
    const links = look.wears?.includes('chains') ? wornParts({ ...look, wears: ['chains'] }).map(part => ({ ...part, y: part.y * 0.8 })) : [], live = pose => grown([...bodyParts(look, pose), ...links], tall);
    // How far it reaches before and behind its own feet: a fight leaves it that room.
    const parts = live(), reach = way => Math.max(0, ...parts.map(part => (part.dz + (part.turn ? part.turn[5] * part.scale[1] : 0)) * way + Math.min(part.scale[0], part.scale[2]) / 2));
    const around = Math.max(...parts.map(part => { const up = part.turn ? part.scale[1] : 0; return Math.max(Math.hypot(part.dx, part.dz), Math.hypot(part.dx + (up && part.turn[3] * up), part.dz + (up && part.turn[5] * up))); }));
    return { parts, live, built: true, faced: FACED.has(look.body), around, ahead: reach(1), behind: reach(-1), hover: look.hover || 0, tall: tall + (look.hover || 0), rim: true, ...extra };
  }
  const worn = grown(wornParts(look), tall);
  if (look.human) {
    const { variant = 'mystic', hood = true, cape = true, colors, extras = [], arm, armor } = look.human;
    const gear = (arm || armor) && outfitModel(library, { way: null, weapon: arm || '', armor: armor || '', rings: [], charm: null }), size = (HUMAN_HEIGHT / (library.get('human')?.meta.height || 5.24)) * tall / HUMAN_HEIGHT;
    return { parts: [...humanParts(library, { variant, colors: palette(colors), hood, cape, scale: tall / HUMAN_HEIGHT, extras }), ...(gear ? [{ model: gear, scale: size }] : []), ...worn], built: true, figure: tall, hover: look.hover || 0, tall: Math.max(tall, ...worn.map(part => part.y + part.scale[1])) + (look.hover || 0), rim: true, ...extra };
  }
  const gain = COAT_GAIN[look.model] || 1;
  return {
    parts: [{ model: look.model, scale: tall / (library.size(look.model)[1] || 1), tint: [...rgb(look.tint).map(v => v * gain), 1] }, ...worn], built: worn.length > 0,
    hover: look.model === 'bat' ? 0.55 : 0, tall: tall + (look.model === 'bat' ? 0.55 : 0), rim: true, ...extra,
  };
}

// In a company, each part is seen before it is read: a size, and a sign over the head.
const PART_SIZE = { guard: 1.08, healer: 0.86, brute: 1.2 };
// Its own shade as well, or three of a kind side by side melt into one.
const PART_SHADE = { guard: [0.74, 0.84, 1.04], healer: [1.12, 1.16, 1.06], brute: [1.04, 0.76, 0.7] };
const sizedPart = (part, k) => ({ ...part, scale: Array.isArray(part.scale) ? part.scale.map(v => v * k) : part.scale * k, ...(part.y ? { y: part.y * k } : {}), ...(part.dx ? { dx: part.dx * k } : {}), ...(part.dz ? { dz: part.dz * k } : {}) });
// Something done to every part of a figure, now and in every pose to come.
const remade = (look, change) => ({ ...look, parts: change(look.parts), ...(look.live ? { live: pose => change(look.live(pose)) } : {}) });
export function partLook(library, look, role) {
  const k = PART_SIZE[role]; if (!k) return look;
  const top = look.tall * k + 0.22, sign = (scale, tint, extra = {}) => prop(library, 'block', scale, { tint, cls: CLS.EMISSIVE, flat: true, ...extra, y: top + (extra.y || 0) });
  const signs = role === 'guard' ? [sign([0.34, 0.3, 0.08], [0.45, 0.75, 1, 1], { y: 0.08 }), sign([0.2, 0.12, 0.08], [0.45, 0.75, 1, 1])]
    : role === 'healer' ? [sign([0.12, 0.38, 0.08], [0.45, 1, 0.55, 1]), sign([0.38, 0.12, 0.08], [0.45, 1, 0.55, 1], { y: 0.13 })]
      : [sign([0.12, 0.24, 0.08], [1, 0.4, 0.25, 1], { y: 0.17 }), sign([0.12, 0.1, 0.08], [1, 0.4, 0.25, 1])];
  return { ...remade(look, parts => [...parts.map(part => ({ ...sizedPart(part, k), ...(part.tint && part.cls !== CLS.EMISSIVE ? { tint: part.tint.map((v, i) => (i < 3 ? Math.min(1, v * PART_SHADE[role][i]) : v)) } : {}) })), ...signs.map(part => ({ ...part, y: part.y - (look.hover || 0) * k, sign: true }))]), tall: look.tall * k, hover: (look.hover || 0) * k, ahead: (look.ahead || 0) * k, behind: (look.behind || 0) * k };
}

// A keeper of the Court stands in a showcase: four edges, a lid, and a crack across for each
// great blow it stopped. Broken, there is nothing left of it.
// Half its width and its height, for those that a plain one would not hold.
const CASES = { 1: [1.45], 2: [1.15], 3: [1.95], 4: [1.3], 5: [1.6], 7: [1.3], 8: [1.25], 9: [1.6], 10: [1.5], 11: [1.25], 13: [2.1, 6.2], 14: [1.2], 15: [1.35], 16: [2.6], 17: [1.25], 18: [1.15], 19: [2.5], 20: [1.1, 5.5], 21: [1.1, 5.5], 22: [1.45], 23: [1.6], 24: [1.45] };
// The strong ones of a kind: a head taller, steeped in the colour of what they became, with
// five small things that circle them slowly. Told from afar, whatever the body.
const ELITES = {
  cuirasse: { hue: '#a8b8cc', shape: 'block', size: [0.26, 0.34, 0.06], cls: CLS.METAL, light: [0.6, 0.8, 1.1] },
  ardent: { hue: '#ff7a2c', shape: 'flame', size: [0.2, 0.42, 0.2], cls: CLS.EMISSIVE, light: [1.8, 0.8, 0.25] },
  vorace: { hue: '#d8324a', shape: 'cone', size: [0.15, 0.36, 0.15], cls: CLS.EMISSIVE, light: [1.4, 0.35, 0.4] },
  ancien: { hue: '#e8c050', shape: 'crystal', size: [0.17, 0.36, 0.17], cls: CLS.EMISSIVE, light: [1.3, 1, 0.4] },
  spectral: { hue: '#70b8ff', shape: 'ball', size: [0.2, 0.2, 0.2], cls: CLS.EMISSIVE, light: [0.5, 0.9, 1.7] },
};
export const ELITE_IDS = Object.keys(ELITES);
/** One that is only a rumour: its shape, and nothing of its colours. */
const DUSK = [0.17, 0.21, 0.3, 1];
export const shadowLook = look => {
  const { light, emitter, ...rest } = remade(look, parts => parts.map(part => {
    const { flat, ...solid } = part, dark = part.palette?.map((v, i) => (i % 4 < 3 ? DUSK[i % 4] * 1.5 : v));
    return { ...solid, tint: DUSK, glow: 0.12, ...(dark ? { palette: dark } : {}), ...(part.cls === CLS.EMISSIVE ? { cls: CLS.CLOTH } : {}) };
  }));
  return rest;
};
export function eliteLook(look, id) {
  const kind = ELITES[id]; if (!kind) return look;
  const k = 1.14, hue = rgb(kind.hue), tall = look.tall * k, long = ((look.ahead || 0) + (look.behind || 0)) / 2 * k, far = Math.min(1.6, Math.max(0.62, tall * 0.42, long * 0.9));
  const steep = (v, i) => (i % 4 < 3 ? v * 0.68 + hue[i % 4] * 0.32 : v);
  const change = (parts, t = 0) => [...parts.map(part => ({ ...sizedPart(part, k), ...(part.cls === CLS.EMISSIVE ? {} : part.palette ? { palette: part.palette.map(steep) } : part.tint ? { tint: part.tint.map(steep) } : {}) })),
    ...[0, 1, 2, 3, 4].map(i => { const a = i * 1.257 + t * 0.55; return { model: kind.shape, dx: Math.cos(a) * far, dz: Math.sin(a) * far, y: tall * (long ? 0.78 : 0.42) + Math.sin(t * 1.3 + i * 2) * 0.09, yaw: Math.PI / 2 - a, scale: kind.size, tint: [...hue, 1], cls: kind.cls, ...(kind.cls === CLS.EMISSIVE ? { flat: true } : {}) }; })];
  return { ...look, parts: change(look.parts), live: pose => change(look.live ? look.live(pose) : look.parts, pose.t), tall, hover: (look.hover || 0) * k, ahead: (look.ahead || 0) * k, behind: (look.behind || 0) * k, light: { color: kind.light, radius: 4, height: 1.2 } };
}
export function glassLook(library, look, { left, of }, key = '') {
  const [w = 0.92, tall = Math.min(look.tall, 4.4) + 0.3] = CASES[/^court\.h(\d+)\.boss$/.exec(key)?.[1]] || [], d = Math.min(0.9, w * 0.67), high = tall, tint = [0.62, 0.86, 1, 1], bar = (scale, at) => prop(library, 'block', scale, { tint, cls: CLS.EMISSIVE, flat: true, ...at });
  const edges = [-w, w].flatMap(dx => [-d, d].map(dz => bar([0.05, high, 0.05], { dx, dz })));
  const lid = [...[-d, d].map(dz => bar([w * 2, 0.05, 0.05], { dz, y: high })), ...[-w, w].map(dx => bar([0.05, 0.05, d * 2], { dx, y: high }))];
  const cracks = Array.from({ length: of - left }, (_, n) => Array.from({ length: 6 }, (_, i) => bar([0.13, 0.05, 0.03], { dx: (n % 2 ? 1 : -1) * (w - 0.17 - i * 0.14 - n * 0.08), dz: d, y: high * (0.86 - n * 0.2) - i * 0.13 + (i % 2) * 0.09 }))).flat();
  return remade(look, parts => [...parts, ...edges, ...lid, ...cracks]);
}

export function foeLook(library, enemy, key = '') {
  // A reflection of the Court: the creature it was taken from, seen in violet water.
  if (enemy.like) {
    const { like, ...plain } = enemy, look = foeLook(library, plain, like), wash = [0.72, 0.62, 1.12];
    return { ...remade(look, parts => parts.map(part => ({ ...part, tint: part.tint ? part.tint.map((v, i) => (i < 3 ? Math.min(1, v * 0.78 * wash[i] + [0.1, 0.07, 0.2][i]) : v)) : [0.6, 0.5, 0.95, 0.6] }))), light: { color: [0.8, 0.6, 1.5], radius: enemy.boss ? 6 : 3.4, height: 1.4 }, emitter: enemy.boss ? 'spark' : undefined };
  }
  const kind = speciesOf(key, KEEPERS[key] || DRAWN[key]);
  if (kind) return keeperLook(library, kind);
  if (KEEPERS[key]) return keeperLook(library, KEEPERS[key]);
  const boss = !!enemy.boss;
  const drawn = DRAWN[key];
  if (drawn?.body || drawn?.human || drawn?.wears) return keeperLook(library, drawn);
  const match = drawn ? [null, drawn.model, drawn.tall, drawn.tint] : FOES.find(([pattern]) => pattern.test(enemy.name));
  let [, model, tall, tint] = match || [null, enemy.art === 'shade' ? 'bat' : enemy.art === 'wolf' ? 'wolf' : 'skeleton', enemy.art === 'wolf' ? 1.4 : enemy.art === 'shade' ? 1.3 : 2.1, null];
  if (boss && !drawn && model !== 'dragon') {
    model = 'skeleton';
    // The keeper of the abbey towers over the others.
    tall = key === 'sentinel' ? 4.1 : 3.1;
    tint = BOSS_TINT[String(key).split('.')[0]] || tint;
  }
  const height = library.size(model)[1] || 1;
  const color = tint ? rgb(tint) : model === 'skeleton' ? rgb('#e8e0c8') : model === 'wolf' ? rgb('#6e6670') : model === 'bat' ? rgb('#9a80c8') : model === 'dragon' ? rgb('#c0603c') : null;
  // Creatures carry a painted coat in grey: multiply it, keep its pattern.
  const painted = model in COAT_GAIN;
  const gain = COAT_GAIN[model];
  const paint = color && (painted ? [...color.map(v => v * gain), 1] : [...color, tint ? 0.75 : 0.5]);
  return {
    parts: [{ model, scale: tall / height, ...(paint ? { tint: paint } : {}) }],
    hover: model === 'bat' ? 0.55 : model === 'dragon' ? 0.2 : 0,
    tall: tall + (model === 'bat' ? 0.55 : 0),
    rim: true,
  };
}

const prop = (library, model, scale, extra = {}) => ({ model, scale, ...extra });

const solid = (model, dx, y, dz, scale, tint, cls = CLS.STONE) => ({ model, dx, y, dz, scale, tint: [...tint, 1], cls });
const shining = (model, dx, y, dz, scale, tint) => ({ ...solid(model, dx, y, dz, scale, tint, CLS.EMISSIVE), flat: true });

// What bars a passage, besides an iron grille. One piece for each cell.
const jag = (entity, salt) => ((entity.x * 7 + entity.y * 13 + salt * 5) % 10) / 10;
const GATE_SKINS = {
  ice: (library, e) => ({ parts: [0, 1, 2].map(i => solid('crystal', i * 0.3 - 0.3, 0, jag(e, i) * 0.4 - 0.2, [0.55, 1.3 + jag(e, i + 3), 0.55], [0.66, 0.86, 1], CLS.CRYSTAL)), tall: 2, light: { color: [0.4, 0.7, 1.1], radius: 2.4, height: 1.2 } }),
  roots: (library, e) => ({ parts: [0, 1, 2, 3].map(i => ({ ...solid('pillar', i * 0.26 - 0.4, 0, jag(e, i) * 0.4 - 0.2, [0.2, 1.2 + jag(e, i + 2) * 0.9, 0.2], [0.42 + jag(e, i) * 0.12, 0.28, 0.16], CLS.WOOD), yaw: jag(e, i) })), tall: 2 }),
  water: (library, e) => ({ parts: [solid('block', 0, 0, 0, [1, 0.42, 1], [0.1, 0.3 + jag(e, 1) * 0.06, 0.42], CLS.WATER), solid('block', jag(e, 2) * 0.5 - 0.25, 0.42, jag(e, 3) * 0.6 - 0.3, [0.5, 0.03, 0.1], [0.6, 0.85, 0.9])], tall: 0.8 }),
  fire: (library, e) => ({ parts: [[-0.25, 0.1, 1.5], [0.22, -0.12, 1.9], [0, 0.2, 1.2]].map(([dx, dz, high], i) => ({ ...shining('flame', dx, 0, dz, [0.5, high * (0.8 + jag(e, i) * 0.4), 0.5], i === 1 ? [1, 0.45, 0.1] : [1, 0.75, 0.25]), sway: 0.16 })), tall: 1.8, light: { color: [2.2, 0.9, 0.25], radius: 4, height: 1.2, flicker: true }, emitter: 'ember' }),
  raft: (library, e) => ({ parts: [0, 1, 2].map(i => ({ ...solid('block', 0, jag(e, i) * 0.5, i * 0.32 - 0.32, [1.1, 0.12, 0.26], [0.5, 0.34 + jag(e, i) * 0.06, 0.2], CLS.WOOD), yaw: jag(e, i + 1) - 0.5 })).concat([solid('pillar', 0.3, 0, 0, [0.14, 1.1, 0.14], [0.4, 0.28, 0.18], CLS.WOOD)]), tall: 1.1 }),
  slab: (library, e) => ({ parts: [solid('stoneA', 0, 0, 0, [1.06, 1.9, 0.9], [0.46 + jag(e, 1) * 0.08, 0.44, 0.48]), shining('block', 0, 0.9, 0.46, [0.3, 0.08, 0.04], [0.6, 0.85, 1])], tall: 2 }),
  coral: (library, e) => ({ parts: [0, 1].map(i => ({ ...solid('coral', i * 0.4 - 0.2, 0, jag(e, i) * 0.4 - 0.2, [1.1, 1.5 + jag(e, i + 3) * 0.5, 1.1], [[0.92, 0.42, 0.46], [0.95, 0.6, 0.32], [0.62, 0.4, 0.8]][Math.floor(jag(e, i + 1) * 2.99)], CLS.SOIL), yaw: jag(e, i) * 6 })), tall: 1.8 }),
  leaves: (library, e) => ({ parts: [0, 1, 2].map(i => ({ ...solid('rockB', i * 0.3 - 0.3, 0, jag(e, i) * 0.5 - 0.25, [0.9, 0.7 + jag(e, i + 2) * 0.7, 0.8], [[0.78, 0.24, 0.14], [0.9, 0.48, 0.16], [0.88, 0.68, 0.24]][Math.floor(jag(e, i) * 2.99)], CLS.GRASS), yaw: jag(e, i) * 6 })), tall: 1.4 }),
  // Threads stretched from one side to the other, ink that stands up, caramel gone hard.
  thread: (library, e) => ({ parts: [0, 1, 2, 3, 4].map(i => ({ ...solid('block', 0, 0.2 + i * 0.36, jag(e, i) * 0.3 - 0.15, [1.1, 0.08, 0.08], [[0.86, 0.3, 0.36], [0.95, 0.82, 0.5], [0.4, 0.6, 0.86]][(e.x + e.y + i) % 3], CLS.SOIL), yaw: (jag(e, i + 2) - 0.5) * 0.7 })), tall: 1.9 }),
  ink: (library, e) => ({ parts: [0, 1, 2].map(i => solid('rockB', i * 0.32 - 0.32, 0, jag(e, i) * 0.4 - 0.2, [0.7, 1.1 + jag(e, i + 2) * 0.9, 0.7], [0.07, 0.08, 0.17 + jag(e, i) * 0.08], CLS.CRYSTAL)), tall: 1.9 }),
  sugar: (library, e) => ({ parts: [0, 1, 2].map(i => solid('crystal', i * 0.3 - 0.3, 0, jag(e, i) * 0.4 - 0.2, [0.6, 1.2 + jag(e, i + 3) * 0.7, 0.6], [0.9, 0.52 + jag(e, i) * 0.14, 0.18], CLS.CRYSTAL)), tall: 1.9, light: { color: [1.1, 0.6, 0.2], radius: 2.4, height: 1 } }),
  // Two toothed wheels, one behind the other: spokes on a hub.
  gears: (library, e) => ({ parts: [[-0.12, 0.62, 0.05, 0.62, [0.8, 0.6, 0.3]], [0.2, 1.35, -0.12, 0.48, [0.56, 0.46, 0.44]]].flatMap(([dx, y, dz, r, tint]) => [
    ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * 0.785 + jag(e, 1); return solid('block', dx + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8 - 0.09, dz, [0.24, 0.2, 0.2], tint, CLS.METAL); }),
    solid('block', dx, y - 0.08, dz, [r * 1.6, 0.15, 0.12], tint, CLS.METAL), solid('block', dx, y - r * 0.8, dz, [0.15, r * 1.6, 0.12], tint, CLS.METAL), solid('rockC', dx, y - 0.16, dz + 0.04, [0.32, 0.32, 0.2], tint.map(v => v * 1.2), CLS.METAL)]), tall: 1.9 }),
  veil: (library, e) => ({ parts: [0, 1, 2].map(i => shining('block', i * 0.33 - 0.33, 0, jag(e, i) * 0.24 - 0.12, [0.1, 1.9, 0.05], e.tint || [0.68, 0.5, 1])), tall: 1.9, light: { color: (e.tint || [0.68, 0.5, 1]).map(v => v * 1.6), radius: 2.6, height: 1.1 } }),
};

function mirrorLook(library, entity) {
  const glass = entity.tint || [0.75, 0.9, 1];
  return {
    parts: [solid('block', 0, 0, -0.1, [1.25, 2.1, 0.16], [0.72, 0.52, 0.26], CLS.METAL), shining('block', 0, 0.18, 0.02, [0.95, 1.76, 0.06], glass.map(v => v * 0.75)),
      shining('block', -0.2, 0.7, 0.07, [0.12, 0.9, 0.03], [1, 1, 1]), solid('stoneA', 0, 0, -0.1, [1.5, 0.22, 0.5], [0.5, 0.46, 0.44])],
    tall: 2.1, mark: '>', light: { color: glass.map(v => v * 1.4), radius: 3.2, height: 1.2 },
  };
}

// A bubble as tall as a man: one steps in, it drifts to its twin.
const bubbleLook = entity => {
  const film = entity.tint || [0.55, 0.9, 1];
  return {
    parts: [...Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return shining('rockC', Math.cos(a) * 0.72, 0.92 + Math.sin(a) * 0.8, 0, [0.17, 0.17, 0.12], film.map(v => v * (0.75 + 0.25 * Math.sin(a)))); }),
      ...Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2 + 0.3; return shining('rockC', Math.cos(a) * 0.3, 0.92 + Math.sin(a) * 0.34, 0.1, [0.09, 0.09, 0.08], film.map(v => v * 0.6)); }),
      shining('rockC', -0.3, 1.35, 0.14, [0.22, 0.16, 0.08], [1, 1, 1])],
    tall: 1.9, mark: '>', light: { color: film.map(v => v * 1.5), radius: 3.6, height: 1 }, emitter: 'spark',
  };
};

// A crack in the floor: one goes down it, never up.
const pitLook = () => ({
  parts: [{ ...shining('disc', 0, 0.03, 0, [2, 1, 1.7], [0.02, 0.02, 0.03]) }, ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => solid('rockA', Math.cos(i * 0.785) * 1.05, 0, Math.sin(i * 0.785) * 0.9, [0.5, 0.24, 0.42], [0.62, 0.56, 0.46]))],
  tall: 0.7, mark: 'v', light: { color: [0.9, 0.7, 0.4], radius: 2.4, height: 1 },
});

// The mechanisms of the lairs. `on` is what the traveller has already done.
const DEVICES = {
  wheel: (on, tint) => ({ tall: 1.5, parts: [solid('pillar', 0, 0, 0, [0.5, 0.8, 0.5], [0.42, 0.4, 0.44]), solid('block', 0, 0.95, 0.1, [1.1, 0.13, 0.13], tint, CLS.METAL), solid('block', 0, 0.46, 0.1, [0.13, 1.1, 0.13], tint, CLS.METAL),
    ...[[-0.45, 0.6], [0.45, 0.6], [-0.45, 1.25], [0.45, 1.25]].map(([x, y]) => solid('block', x * (on ? 0.7 : 1), y, 0.1, [0.16, 0.16, 0.13], tint, CLS.METAL)), shining('block', 0, 0.9, 0.2, [0.2, 0.2, 0.06], on ? [0.45, 1, 0.6] : [1, 0.62, 0.25])] }),
  bell: (on, tint) => ({ tall: 1.9, parts: [...[-0.55, 0.55].map(x => solid('pillar', x, 0, 0, [0.18, 1.75, 0.18], [0.46, 0.3, 0.18], CLS.WOOD)), solid('block', 0, 1.7, 0, [1.4, 0.16, 0.2], [0.46, 0.3, 0.18], CLS.WOOD),
    solid('cap', on ? 0.1 : 0, 0.72, 0, [0.72, 0.95, 0.72], on ? tint.map(v => Math.min(1, v * 1.5)) : tint, CLS.METAL), shining('block', on ? -0.12 : 0, 0.62, 0, [0.14, 0.2, 0.14], on ? [1, 0.95, 0.6] : [0.5, 0.35, 0.2])] }),
  hearth: (on, tint) => ({ tall: 1.5, parts: [...[0, 1, 2, 3, 4, 5].map(i => solid('rockA', Math.cos(i * 1.05) * 0.45, 0, Math.sin(i * 1.05) * 0.4, [0.36, 0.34, 0.34], [0.44, 0.42, 0.44])), solid('block', 0, 0, 0, [0.6, 0.1, 0.5], [0.12, 0.1, 0.1]),
    ...(on ? [{ ...shining('flame', 0, 0.08, 0, [0.6, 1.4, 0.6], tint), sway: 0.16 }, { ...shining('flame', 0, 0.14, 0.04, [0.32, 0.8, 0.32], [1, 0.95, 0.6]), sway: 0.2 }] : [])] }),
  book: (on, tint) => ({ tall: 1.4, parts: [solid('pillar', 0, 0, 0, [0.4, 0.8, 0.4], [0.4, 0.3, 0.24], CLS.WOOD), solid('block', 0, 0.8, 0.02, [0.95, 0.09, 0.6], tint), ...[-0.23, 0.23].map(x => (on ? shining : solid)('block', x, 0.89, 0.02, [0.42, 0.06, 0.52], [1, 0.92, 0.72])),
    ...(on ? [shining('block', 0, 0.96, 0, [0.08, 0.5, 0.05], tint)] : [])] }),
  sprout: (on, tint) => ({ tall: 1.4, parts: [solid('rockB', 0, 0, 0, [1, 0.3, 0.9], [0.4, 0.3, 0.22], CLS.SOIL), ...(on ? [solid('pillar', 0, 0.2, 0, [0.1, 0.8, 0.1], [0.35, 0.7, 0.3], CLS.GRASS), shining('rockC', 0, 0.9, 0, [0.5, 0.34, 0.5], tint)] : [solid('crystal', 0, 0.2, 0, [0.16, 0.3, 0.16], [0.6, 0.55, 0.45])])] }),
  weight: (on, tint) => ({ tall: 1.9, parts: [...[-0.5, 0.5].map(x => solid('pillar', x, 0, -0.1, [0.16, 1.9, 0.16], [0.5, 0.36, 0.22], CLS.WOOD)), solid('block', 0, 1.8, -0.1, [1.25, 0.16, 0.2], [0.5, 0.36, 0.22], CLS.WOOD),
    solid('block', 0, on ? 0.6 : 1.4, -0.1, [0.06, on ? 1.2 : 0.4, 0.06], [0.7, 0.66, 0.6], CLS.METAL), solid('stoneA', 0, on ? 0 : 0.8, -0.05, [0.72, 0.62, 0.6], tint), shining('block', 0, on ? 0.24 : 1.04, 0.27, [0.26, 0.12, 0.04], on ? [0.45, 1, 0.6] : [1, 0.62, 0.25])] }),
  glowcap: (on, tint) => ({ tall: 1.5, parts: [solid('pillar', 0, 0, 0, [0.24, on ? 1 : 0.6, 0.24], [0.85, 0.8, 0.75], CLS.CRYSTAL), (on ? shining : solid)('cap', 0, on ? 0.75 : 0.42, 0, on ? [1.2, 0.6, 1.2] : [0.6, 0.5, 0.6], on ? tint : tint.map(v => v * 0.45), CLS.CRYSTAL)] }),
  conch: (on, tint) => ({ tall: 1.5, parts: [solid('rockA', 0, 0, 0, [1.1, 0.5, 0.9], [0.5, 0.42, 0.44]), { ...solid('conch', 0, 0.36, 0, [1.15, 0.95, 0.9], on ? tint.map(v => Math.min(1, v * 1.35)) : tint.map(v => v * 0.8), CLS.CRYSTAL), yaw: 0.5 }, ...(on ? [shining('rockC', -0.5, 0.62, 0.34, [0.3, 0.26, 0.2], [1, 0.95, 0.75])] : [])] }),
  // A season on its plinth: a small tree, bare, in bud, green or red.
  season: (on, tint) => ({ tall: 1.9, parts: [solid('stoneA', 0, 0, 0, [0.95, 0.5, 0.8], [0.52, 0.48, 0.46]), solid('pillar', 0, 0.45, 0, [0.14, 0.7, 0.14], [0.4, 0.28, 0.2], CLS.WOOD),
    ...[[0, 1.25, 0.5], [-0.3, 1, 0.42], [0.3, 1.04, 0.42]].map(([x, y, w]) => (on ? shining : solid)('rockB', x, y, 0, [w, w * 0.8, w], on ? tint : tint.map(v => v * 0.42), CLS.GRASS))] }),
  // One figure of a dial, on a lectern.
  dial: (on, tint) => ({ tall: 1.6, parts: [solid('pillar', 0, 0, 0, [0.4, 0.75, 0.4], [0.36, 0.3, 0.36], CLS.METAL), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => solid('block', Math.cos(i * 0.785) * 0.44, 1.05 + Math.sin(i * 0.785) * 0.42, 0.04, [0.2, 0.2, 0.12], [0.76, 0.58, 0.32], CLS.METAL)),
    (on ? shining : solid)('block', 0, 0.82, 0.04, [0.66, 0.6, 0.06], on ? tint : tint.map(v => v * 0.35)), solid('block', 0, 1.1, 0.1, [0.08, on ? 0.34 : 0.08, 0.04], [0.14, 0.1, 0.12]), solid('block', on ? 0.1 : 0, 1.08, 0.1, [on ? 0.26 : 0.4, 0.08, 0.04], [0.14, 0.1, 0.12])] }),
  shard: (on, tint) => ({ tall: 1.7, parts: [solid('rockA', 0, 0, 0, [0.9, 0.4, 0.8], [0.44, 0.42, 0.48]), (on ? shining : solid)('crystal', 0, 0.25, 0, [0.5, 1.4, 0.5], on ? tint : tint.map(v => v * 0.5), CLS.CRYSTAL)] }),
};
// The things of an evening: a shape from the glass cases on a low stand, or a piece of scenery.
const TINTS = biome('meadow'), tintOf = (paint, v = 1) => ({ tint: [...(paint === 'leaf' ? [96, 150, 80] : TINTS[paint] || TINTS.wall).map(n => Math.min(1, n * v / 255)), 1] });
function keepParts(library, show, paint, tint, wide = 1.5, tall = 2.2, foot = 0.5) {
  if (show[0] === '@') { const model = show.slice(1), size = library.size(model), scale = paint / (size[1] || 1); return { tall: paint, parts: [{ model, scale: model === 'block' ? [1, paint, 0.7] : scale, ...(tint ? { tint: [...tint, 1], cls: CLS.STONE } : {}) }] }; }
  return { tall: foot + tall * 0.55, parts: [solid('stoneA', 0, 0, 0, [wide * 0.86, foot, wide * 0.7], [0.5, 0.46, 0.46]),
    ...(EXHIBITS[show] || SMALL[show])(tintOf, paint).map(([model, x, y, z, size, colour, extra = {}]) => ({ model, dx: x * wide, y: foot + y * tall, dz: z * wide, scale: size.map((v, i) => v * (i === 1 ? tall : wide)), cls: CLS.WOOD, ...colour, ...extra }))] };
}
function deviceLook(library, entity, game) {
  if (entity.skin === 'keep') {
    const on = game?.looted.includes(entity.id), { parts, tall } = keepParts(library, entity.show, entity.paint, entity.tint), out = on && entity.kind === 'toggle';
    return { tall, mark: on && entity.kind !== 'toggle' ? null : '&', light: { color: on ? [1.7, 1.2, 0.5] : [1, 0.7, 0.4], radius: on ? 4 : 2.6, height: 1.2 }, parts: out ? parts.map(part => ({ ...part, flat: false, cls: part.cls === CLS.EMISSIVE ? CLS.STONE : part.cls, tint: part.tint.map((v, i) => (i < 3 ? v * 0.45 : v)) })) : parts };
  }
  const on = !!game?.looted.includes(entity.drives || entity.id), tint = entity.tint || [0.8, 0.55, 0.26];
  if (entity.skin === 'lever' || entity.skin === 'brazier') return entityLook(library, { ...entity, type: entity.skin }, { game });
  const settled = on && entity.kind !== 'toggle';
  // A stone that asks a question is an ordinary standing stone.
  if (!DEVICES[entity.skin]) return { ...entityLook(library, { ...entity, type: 'stele' }), mark: on ? null : '?' };
  const lit = on || ['toggle', 'order'].includes(entity.kind);
  return { ...DEVICES[entity.skin](on, tint), mark: settled ? null : '&',
    light: lit ? { color: (on ? tint : [1, 0.6, 0.3]).map(v => v * (on ? 1.9 : 0.8)), radius: on ? 5 : 2.6, height: 1.3, flicker: entity.skin === 'hearth' } : null, ...(on && entity.skin === 'hearth' ? { emitter: 'ember' } : {}) };
}
export const DEVICE_SKINS = ['keep', ...Object.keys(DEVICES), 'lever', 'brazier', 'stele'];
export const GATE_LOOKS = [...Object.keys(GATE_SKINS), 'bars'];

// The ferryman's boat, moored `dx` cells away: a hull that rises at both ends, a bench, a lantern.
const boatParts = (library, dx) => {
  const plank = (x, y, z, scale, tint, extra = {}) => prop(library, 'block', scale, { dx: dx + x, y, dz: z, tint: [...tint, 1], cls: CLS.WOOD, ...extra });
  return [...[-1.6, -0.8, 0, 0.8, 1.6].flatMap(x => [plank(x, 0.05 + x * x * 0.12, 0.55, [0.82, 0.5, 0.14], [0.62, 0.36, 0.2]), plank(x, 0.05 + x * x * 0.12, -0.55, [0.82, 0.5, 0.14], [0.46, 0.27, 0.16])]),
    plank(0, 0.02, 0, [3.4, 0.12, 1], [0.34, 0.2, 0.13]), plank(-0.5, 0.36, 0, [0.4, 0.1, 1.1], [0.72, 0.46, 0.26]), plank(2.05, 0.4, 0, [0.2, 0.9, 0.24], [0.76, 0.48, 0.26]),
    plank(2.05, 1.3, 0, [0.3, 0.3, 0.3], [1, 0.78, 0.36], { cls: CLS.EMISSIVE, flat: true })];
};
// Someone on a chair: the legs are where the seat hides them.
const chairParts = (library, back) => { const wood = v => ({ tint: [0.56 * v, 0.38 * v, 0.24 * v, 1], cls: CLS.WOOD });
  return [prop(library, 'block', [0.78, 0.1, 0.7], { dx: 0.001, y: 0.5, ...wood(1.1) }), prop(library, 'block', [0.78, 1.25, 0.1], { dx: 0.001, dz: back, ...wood(0.85) }), ...[-0.32, 0.32].flatMap(x => [-0.28, 0.28].map(z => prop(library, 'block', [0.1, 0.5, 0.1], { dx: x, dz: z, ...wood(0.7) })))]; };
function seated(library, one, turned = false) {
  if (one.key === 'chien') return { parts: [{ model: 'wolf', scale: 1.25 / (library.size('wolf')[1] || 1), tint: [0.86, 0.72, 0.52, 1], dx: 0.001, yaw: turned ? Math.PI : 0.5 }], rim: true, tall: 1.4 };
  if (one.key === 'vous') return { parts: [], tall: 1.3 };
  const small = one.key === 'mahaut' ? 0.68 : one.key === 'grandpierre' ? 1.3 : 1, { parts } = villager(library, one.id + one.key);
  return { parts: parts.map(part => ({ ...part, scale: part.scale * small, dx: 0.001, y: small < 1 ? 0.12 : -0.55, dz: small < 1 ? 0.12 : 0, yaw: turned ? Math.PI : 0.25 })), rim: true, tall: 1.95 * (small > 1 ? 1.25 : small < 1 ? 0.85 : 1) };
}
function seatLook(library, entity, game) {
  const one = GUEST_OF[entity.guest], here = backHome(game || {}, one.id), side = entity.north ? 1 : -1, chair = chairParts(library, -0.36 * side);
  const card = prop(library, 'block', [0.3, 0.17, 0.04], { dx: -0.36, y: 0.92, dz: 0.62 * side, tint: [0.98, 0.95, 0.86, 1], cls: CLS.SNOW });
  if (!here) return { parts: [...chair, card], tall: 1.3 };
  const candle = [prop(library, 'pillar', [0.12, 0.3, 0.12], { dx: -0.4, y: 0.9, dz: 0.75 * side, tint: [0.95, 0.9, 0.8, 1], cls: CLS.SNOW }), prop(library, 'flame', [0.17, 0.34, 0.17], { dx: -0.4, y: 1.18, dz: 0.75 * side, tint: [1, 0.8, 0.36, 1], flat: true, sway: 0.08 })];
  // Two of them are never in their place.
  const body = one.key === 'mahaut' ? { parts: [], tall: 1.3 } : seated(library, one, !entity.north);
  return { ...body, parts: [...chair, card, ...candle, ...body.parts], mark: one.key === 'vous' ? '★' : null, ...(GUESTS.indexOf(one) % 3 === 0 ? { light: { color: [1.6, 1, 0.45], radius: 3.4, height: 1.5, flicker: true } } : {}) };
}
const PEOPLE = new Set(['elder', 'smith', 'healer', 'bard', 'questgiver', 'workshop', 'market', 'innkeeper', 'keeper', 'townsfolk', 'worldguide', 'farguide', 'delve-peddler', 'storychoice', 'ferry', 'mirrorsmith', 'lostkeeper', 'tablekeeper']);

/**
 * Returns { parts, tall, label, mark, light, emitter, hover, facesHero, npc } for an entity.
 */
export function entityLook(library, entity, { enemy, game } = {}) {
  const type = entity.type;
  if (PEOPLE.has(type)) {
    const known = NPC[entity.id] || (entity.id === 'village-bard' ? NPC.bard : type === 'ferry' ? NPC.marin : type === 'lostkeeper' ? NPC.tine : null);
    const base = known
      ? { parts: humanParts(library, { variant: known.variant, colors: palette(known.colors), hood: known.hood ?? true, cape: known.cape ?? true, scale: known.scale, extras: known.extras }), rim: true }
      : villager(library, entity.id);
    const service = ['questgiver', 'elder', 'healer', 'smith', 'workshop', 'market', 'innkeeper', 'keeper', 'worldguide', 'farguide', 'delve-peddler', 'storychoice', 'ferry', 'mirrorsmith', 'lostkeeper'].includes(type);
    // A resident with work to give shows '!', and '?' once it can be handed in.
    const quest = type === 'townsfolk' && game ? townQuestFor(entity.id, game) : null;
    const status = quest ? townQuestStatus(game, quest) : null;
    const errand = !status || status.completed ? null : !status.accepted ? '!' : status.ready ? '?' : null;
    // Moored beside him, the boat must not turn when he does.
    return {
      ...base, ...(entity.boat ? { parts: [...base.parts, ...boatParts(library, entity.boat)] } : {}), tall: 2.45, npc: true, facesHero: !entity.boat, mark: service ? '!' : errand,
      light: known?.light ? { color: [1.6, 1, 0.45], radius: 3.6, height: 1.2 } : null,
    };
  }
  if (type === 'homeguest' && entity.guest !== 'nobody') {
    // Someone at the table: known faces keep their clothes, the others get their own.
    const known = NPC[entity.guest], { tall = 1 } = GUEST_BY_ID[entity.guest], base = known
      ? { parts: humanParts(library, { variant: known.variant, colors: palette(known.colors), hood: false, cape: false, scale: known.scale, extras: known.extras }), rim: true } : villager(library, entity.id);
    return { ...base, parts: base.parts.map(part => ({ ...part, scale: part.scale * tall })), tall: 2.45 * tall, npc: true, facesHero: true, mark: game && !game.home.seen.includes(entity.guest) ? '!' : null, light: known?.light ? { color: [1.4, 1, 0.7], radius: 3.6, height: 1.2 } : null };
  }
  if (['homepiece', 'souvenir', 'homecat', 'homeguest'].includes(type)) return homeLook(entity, game, EXHIBITS);
  switch (type) {
    // What only stands in the way: the thing itself is drawn with the land.
    case 'solid': return { parts: [], tall: 0.1 };
    case 'stray': return { ...strayLook(library, entity.stray), whole: true, npc: true, facesHero: true, mark: '!' };
    case 'giver': { const one = EVENING_OF[entity.evening]; return { ...keeperLook(library, one.look.model ? { ...one.look } : one.look), npc: true, facesHero: true, whole: !!one.look.body, mark: game && !eveningDone(game, one) ? '!' : null, light: { color: [1.6, 1.05, 0.5], radius: 4.5, height: 1.6 } }; }
    case 'leftthing': { const one = EVENING_OF[entity.evening], { parts, tall } = keepParts(library, one.kept[1], 'linen'); return { parts, tall, mark: '*', light: { color: [2.2, 1.7, 0.8], radius: 5, height: 1.3 }, emitter: 'spark' }; }
    case 'straypet': return { ...strayLook(library, entity.stray, true), whole: true, npc: true, facesHero: true };
    case 'straynotice': return { parts: [prop(library, 'signpost', 1.5), prop(library, 'block', [0.62, 0.7, 0.05], { y: 0.75, dz: 0.16, tint: [0.96, 0.9, 0.74, 1], yaw: 0.06 }), prop(library, 'block', [0.3, 0.26, 0.03], { y: 1.08, dz: 0.2, tint: [0.3, 0.24, 0.3, 1] }),
      ...[0.98, 0.89].map(y => prop(library, 'block', [0.42, 0.035, 0.03], { y, dz: 0.2, tint: [0.45, 0.38, 0.4, 1] }))], tall: 1.7, mark: '?' };
    case 'seat': return seatLook(library, entity, game);
    case 'sitter': {
      const one = GUEST_OF[entity.guest], open = game?.defeated && caseOpen(game, one), chair = chairParts(library, -0.34), tea = [
        prop(library, 'pillar', [0.12, 0.55, 0.12], { dx: 0.8, dz: 0.35, tint: [0.4, 0.3, 0.4, 1], cls: CLS.WOOD }), prop(library, 'pillar', [0.6, 0.07, 0.6], { dx: 0.8, dz: 0.35, y: 0.55, tint: [0.66, 0.52, 0.62, 1], cls: CLS.WOOD }),
        prop(library, 'pillar', [0.22, 0.17, 0.22], { dx: 0.8, dz: 0.35, y: 0.62, tint: [0.96, 0.94, 1, 1], cls: CLS.CRYSTAL })];
      return { ...seated(library, one), parts: [...chair, ...tea, ...seated(library, one).parts], mark: open ? '!' : '…', light: { color: [1.3, 0.95, 0.7], radius: 3.2, height: 1.4 } };
    }
    case 'laststool': return game?.saga?.ending === 'give'
      ? { parts: humanParts(library, { variant: 'mystic', colors: palette(NPC.kovak.colors), hood: false, scale: NPC.kovak.scale }).map(part => ({ ...part, dz: 0, y: 0 })), rim: true, tall: 2.4, npc: true, yaw: -1.2, light: { color: [1.5, 1.1, 0.6], radius: 3, height: 1.2 } }
      : { parts: [prop(library, 'pillar', [0.62, 0.55, 0.62], { tint: [0.52, 0.36, 0.24, 1], cls: CLS.WOOD }), prop(library, 'disc', [0.5, 1, 0.5], { y: 0.56, tint: [0.62, 0.84, 1, 1], flat: true, cls: CLS.EMISSIVE }), prop(library, 'block', [0.5, 0.08, 0.3], { dx: 0.65, tint: [0.95, 0.92, 0.88, 1], cls: CLS.SNOW })], tall: 1, light: { color: [0.7, 1, 1.5], radius: 2.6, height: 1 } };
    // A stone bowl on three steps; cold until the road's country is put right.
    case 'roadfire': {
      const lit = !!game?.table?.fires.includes(entity.region), ready = !!game?.table && fireReady(game, entity.region), stone = v => [0.56 * v, 0.53 * v, 0.6 * v, 1];
      return { tall: lit ? 2.3 : 1.5, mark: ready ? '!' : null, ...(lit ? { light: { color: [2.1, 1.1, 0.4], radius: 6, height: 1.9, flicker: true }, emitter: 'ember' } : {}), parts: [
        prop(library, 'pillar', [1, 0.2, 1], { tint: stone(0.8), cls: CLS.STONE }), prop(library, 'pillar', [0.42, 0.85, 0.42], { y: 0.16, tint: stone(1), cls: CLS.STONE }), prop(library, 'pillar', [0.72, 0.16, 0.72], { y: 0.86, tint: stone(1.15), cls: CLS.STONE }),
        prop(library, 'pillar', [0.98, 0.26, 0.98], { y: 1, tint: stone(0.95), cls: CLS.STONE }), prop(library, 'pillar', [0.76, 0.04, 0.76], { y: 1.25, tint: [0.1, 0.08, 0.1, 1], cls: CLS.STONE }),
        ...(lit ? [prop(library, 'flame', [0.62, 1.15, 0.62], { y: 1.18, tint: [1, 0.55, 0.14, 1], flat: true, sway: 0.16 }), prop(library, 'flame', [0.34, 0.7, 0.34], { y: 1.22, dz: 0.04, tint: [1, 0.93, 0.5, 1], flat: true, sway: 0.2 })]
          : [-0.15, 0.12].map((x, i) => prop(library, 'block', [0.6, 0.12, 0.14], { y: 1.26 + i * 0.08, dx: x, tint: [0.42, 0.29, 0.2, 1], cls: CLS.WOOD, yaw: i ? 0.7 : -0.4 })))] };
    }
    case 'enemy': return { ...eliteLook(foeLook(library, enemy || { name: entity.name, art: 'wolf' }, entity.enemy || entity.id), entity.elite), facesHero: true, hostile: true,
      // It stands in its own glow and sheds cinders.
      ...(entity.id === 'sentinel' ? { light: { color: [2.2, 0.8, 0.25], radius: 6, height: 1.6, flicker: true }, emitter: 'ember' } : {}) };
    case 'well': return { parts: [prop(library, 'well', 1.15, { cls: CLS.STONE, tint: [0.85, 0.88, 1, 1] })], tall: 2.6 };
    case 'worldending': case 'camp': return {
      parts: [
        prop(library, 'rubble', 0.8, { tint: [0.45, 0.4, 0.4, 1], cls: CLS.STONE }),
        prop(library, 'flame', [0.55, 1.05, 0.55], { tint: [1, 0.55, 0.12, 1], flat: true, sway: 0.16, y: 0.05 }),
        prop(library, 'flame', [0.3, 0.6, 0.3], { tint: [1, 0.92, 0.45, 1], flat: true, sway: 0.2, y: 0.12 }),
      ], tall: 1.3, light: { color: [2, 1.05, 0.36], radius: 6.5, height: 1.2, flicker: true }, emitter: 'ember',
    };
    // Bars across a passage running east to west. The keyed door is brass with a
    // lit lock, the choir grille rusty iron: each says what it waits for.
    case 'gate': {
      if (GATE_SKINS[entity.skin]) return { ...GATE_SKINS[entity.skin](library, entity), mark: entity.id.endsWith('-2') || entity.count === 1 ? '#' : null };
      const keyed = !!entity.needs;
      // In a passage running north to south the same bars are turned a quarter.
      const turned = ({ scale: [x, y, z], dz, ...rest }) => ({ ...rest, scale: entity.across ? [z, y, x] : [x, y, z], ...(entity.across ? { dx: dz || 0.001 } : dz === undefined ? {} : { dz }) });
      const metal = { tint: keyed ? [0.95, 0.72, 0.3, 1] : [0.78, 0.5, 0.36, 1], cls: CLS.METAL };
      return {
        parts: [-0.36, -0.12, 0.12, 0.36].map(dz => prop(library, 'block', [0.42, 1.7, 0.13], { dz, ...metal }))
          .concat([0.5, 1.7].map(y => prop(library, 'block', [0.6, 0.18, 1.02], { y, ...metal })))
          .concat(keyed ? [prop(library, 'block', [0.66, 0.3, 0.3], { y: 0.95, tint: [1, 0.9, 0.45, 1], cls: CLS.EMISSIVE, flat: true })] : []).map(turned),
        tall: 1.9, mark: entity.id.endsWith('-2') || entity.count === 1 ? '#' : null, light: { color: keyed ? [1.1, 0.75, 0.3] : [0.7, 0.42, 0.3], radius: 2.2, height: 1.2 },
      };
    }
    case 'device': return deviceLook(library, entity, game);
    case 'lever': {
      const down = game?.looted.includes(entity.id);
      return {
        parts: [
          prop(library, 'block', [0.7, 0.35, 0.7], { tint: [0.4, 0.38, 0.46, 1], cls: CLS.STONE }),
          prop(library, 'block', [0.14, down ? 0.4 : 1.1, 0.14], { y: 0.3, dx: down ? 0.25 : -0.2, tint: down ? [0.45, 1, 0.6, 1] : [1, 0.62, 0.25, 1], cls: CLS.METAL }),
          prop(library, 'block', [0.28, 0.22, 0.28], { y: down ? 0.68 : 1.38, dx: down ? 0.25 : -0.2, tint: down ? [0.45, 1, 0.6, 1] : [1, 0.62, 0.25, 1], cls: CLS.EMISSIVE, flat: true }),
        ], tall: 1.6, mark: down ? null : '&', light: { color: down ? [0.4, 1.2, 0.6] : [1.2, 0.7, 0.3], radius: 3, height: 1.2 },
      };
    }
    case 'brazier': {
      const lit = game?.looted.includes(entity.id);
      return {
        parts: [
          prop(library, 'pillar', [0.55, 0.75, 0.55], { tint: [0.34, 0.3, 0.36, 1], cls: CLS.METAL }),
          ...(lit ? [
            prop(library, 'flame', [0.55, 1.1, 0.55], { y: 0.72, tint: [1, 0.6, 0.15, 1], flat: true, sway: 0.16 }),
            prop(library, 'flame', [0.3, 0.65, 0.3], { y: 0.8, tint: [1, 0.93, 0.5, 1], flat: true, sway: 0.2 }),
          ] : []),
        ], tall: 1.8, mark: lit ? null : '&', light: lit ? { color: [2.2, 1.15, 0.4], radius: 6, height: 1.6, flicker: true } : null,
        ...(lit ? { emitter: 'ember' } : {}),
      };
    }
    // Something left behind by somebody: small, lit, and waiting to be carried home.
    case 'chest': if (entity.keepsake) return { parts: [
      prop(library, 'block', [0.62, 0.3, 0.5], { tint: [0.46, 0.4, 0.44, 1], cls: CLS.STONE }),
      prop(library, 'block', [0.3, 0.34, 0.24], { y: 0.42, tint: [1, 0.86, 0.62, 1], cls: CLS.EMISSIVE, flat: true, bob: true }),
    ], tall: 1.2, mark: '*', light: { color: [1.5, 1.05, 0.6], radius: 3, height: 1 } };
      return { parts: [prop(library, 'chest', 0.75, { tint: [1, 0.8, 0.45, 0.35] })], tall: 0.9, mark: '$' };
    case 'herb': return { parts: [prop(library, 'flowers', 1.7, { glow: 1.3, sway: 0.08 })], tall: 1, mark: '*', light: { color: [0.5, 1.2, 0.9], radius: 2.4, height: 0.8 } };
    case 'crop': return cropLook(entity);
    case 'resource': return { parts: [prop(library, 'crystal', [0.5, 1, 0.5], { tint: [0.55, 0.85, 0.75, 1] }), prop(library, 'rockB', [0.9, 0.5, 0.9], { tint: [0.45, 0.45, 0.5, 1], cls: CLS.STONE })], tall: 1.1, mark: '*', light: { color: [0.4, 1, 0.85], radius: 2.4, height: 0.9 } };
    case 'portal': if (entity.skin === 'mirror') return mirrorLook(library, entity); if (entity.skin === 'pit') return pitLook(); if (entity.skin === 'bubble') return bubbleLook(entity); return { parts: [prop(library, 'marker', [0.45, 0.55, 0.45], { tint: [1, 0.82, 0.42, 1], y: 0.9, flat: true, spin: true, bob: true })], tall: 1.5, mark: '>', light: { color: [1.4, 1, 0.45], radius: 2.6, height: 1 } };
    case 'door': return { parts: [prop(library, 'disc', [1.1, 1, 0.8], { tint: [1, 0.76, 0.36, 1], flat: true })], tall: 0.5, mark: null };
    case 'rift': case 'rift-exit': case 'rift-stairs': return {
      parts: [
        prop(library, 'disc', [1.35, 1, 1.35], { tint: [0.4, 0.26, 0.82, 1], flat: true }),
        prop(library, 'marker', [0.6, 1.1, 0.6], { tint: [0.68, 0.5, 1, 1], y: 0.35, flat: true, spin: true, bob: true }),
      ], tall: 1.6, mark: '@', light: { color: [1, 0.6, 2], radius: 4.5, height: 1.2, flicker: true }, emitter: 'spark',
    };
    case 'runes': {
      const awake = game?.bag.key ? 3 : game?.flags.runeStep || 0;
      return {
        parts: [-0.9, 0, 0.9].map((dx, i) => prop(library, 'pillar', [0.5, 1.3 + (i === 1 ? 0.5 : 0), 0.4], {
          dx, tint: i < awake ? [0.5, 1, 0.8, 1] : [0.42, 0.44, 0.52, 1], cls: i < awake ? CLS.EMISSIVE : CLS.STONE,
        })), tall: 2.1, mark: '&', light: { color: [0.5, 1.4, 1.1], radius: 2 + awake, height: 1.6 },
      };
    }
    // The thing itself is drawn with the land: this only says there is something to read.
    case 'wonder': return { parts: [prop(library, 'disc', [0.9, 1, 0.7], { tint: [1, 0.86, 0.5, 1], flat: true })], tall: 1.1, mark: game?.wonders?.includes(entity.id) ? null : '?' };
    case 'notice': return { parts: [prop(library, 'signpost', 1.3)], tall: 1.3, mark: '?' };
    case 'delve-altar': return { parts: [prop(library, 'block', [1.2, 0.7, 0.8], { tint: [0.55, 0.52, 0.6, 1], cls: CLS.STONE }), prop(library, 'flame', [0.4, 0.7, 0.4], { y: 0.7, tint: [0.6, 0.85, 1, 1], flat: true, sway: 0.1 })], tall: 1.5, mark: '&', light: { color: [0.6, 1, 2], radius: 4, height: 1.3 } };
    case 'delve-trap': return { parts: [prop(library, 'disc', [1, 1, 1], { tint: [0.85, 0.25, 0.2, 1], flat: true })], tall: 0.4, mark: '^' };
    // A standing stone: heaped base, tapered slab, worn cap and a few lit runes.
    default: return {
      parts: [
        prop(library, 'rockB', [1.25, 0.42, 0.95], { tint: [0.4, 0.4, 0.46, 1], cls: CLS.STONE }),
        prop(library, 'pillar', [0.7, 1.25, 0.34], { y: 0.12, tint: [0.54, 0.54, 0.62, 1], cls: CLS.STONE }),
        prop(library, 'rockA', [0.68, 0.34, 0.4], { y: 1.26, tint: [0.5, 0.5, 0.58, 1], cls: CLS.STONE }),
        ...[[0.99, 0.2, -0.1], [0.74, 0.3, 0.02], [0.49, 0.14, 0.1]].map(([y, wide, dx]) =>
          prop(library, 'block', [wide, 0.07, 0.06], { y, dx, dz: 0.19, tint: [0.45, 0.82, 1, 1], cls: CLS.EMISSIVE, flat: true })),
      ], tall: 1.7, mark: '?', light: { color: [0.45, 0.7, 1.3], radius: 2.6, height: 1.2 },
    };
  }
}
