// Which body each creature has. A beast is drawn by fauna.mjs, a person is the figure of
// the game in clothes of its own. Appearance only: strength and habits stay in the engine.
import { CLS } from './materials.mjs';
import { TALE_LOOKS } from './tales/index.mjs';

// skin, hair, leather, shirt, trousers, cloak, lining, clasp (the clasp is what shines).
const person = (tall, colors, extras, more = {}) => {
  const { variant = 'guard', hood = false, cape = false, arm, armor, ...rest } = more;
  return { human: { variant, hood, cape, colors, extras, arm, armor }, tall, glow: colors[7], ...rest };
};
const beast = (body, tall, tint, glow, more = {}) => ({ body, tall, tint, glow, ...more });

export const SPECIES = {
  // Valombre & Le Sentier de l'Aube
  'prelude.wolf': beast('wolf', 1.32, '#96887c', '#ffd860', { briar: true }),
  'prelude.warden': beast('golem', 2.55, '#9e9280', '#ffd870'),
  wolf: beast('wolf', 1.5, '#857a84', '#ffd040', { briar: true }),
  shade: beast('shade', 2.1, '#7a62b0', '#ffe070', { hover: 0.12 }),
  watcher: person(2.15, ['#c8b8a0', '#5a5048', '#5a4030', '#9a8a70', '#4a4038', '#7a6a52', '#a89068', '#ffb040'], ['lit', 'mask', 'lantern'], { hood: true, cape: true, arm: 'rustblade' }),
  'last-king': beast('dragon', 4.2, '#c8502c', '#ffc040', { sail: '#7a2a24', pale: '#f0b060', crown: true }),
  // Peat, dikes and drowned things
  'fen.foe0': beast('leech', 1.85, '#7a8a48', '#ffd060'),
  'fen.foe1': person(2.1, ['#8ab8a0', '#2f6a4a', '#4a4a34', '#7a8a60', '#3a4a40', '#3a6a5a', '#6a9a50', '#c8ff90'], ['lit', 'weed', 'claws'], { cape: true }),
  // The iron mountains
  'peaks.foe0': beast('spider', 1.5, '#8a5c4c', '#ffc040'),
  'peaks.foe1': person(2.15, ['#b0aca8', '#7a7470', '#6a5a4c', '#9a9490', '#6a6460', '#5a5048', '#a09890', '#ffd070'], ['lit', 'pithelm', 'crust', 'pick']),
  // The coast
  'coast.foe0': beast('wreckcrab', 1.6, '#d85a3c', '#fff0b0', { back: 'wreck' }),
  'coast.foe1': person(2.15, ['#f4ece4', '#f4ece4', '#3a3a4a', '#5a8ac0', '#28324a', '#22406a', '#d8e0f0', '#f0d070'], ['faceless', 'lantern'], { arm: 'coast.weapon' }),
  // The dunes
  'dunes.foe0': beast('scorpion', 1.7, '#e8b060', '#ff7048'),
  'dunes.foe1': person(2.25, ['#c88a58', '#4a2a20', '#a8702c', '#f0d090', '#a8602c', '#d88a3a', '#f8e0a0', '#80f0ff'], ['lit', 'turban'], { cape: true, arm: 'dunes.weapon' }),
  // The cold
  'frost.foe0': beast('wolf', 1.7, '#c4daf0', '#60d8ff', { ice: true, dark: '#6a88b8', pale: '#f4faff', mane: '#e8f4ff' }),
  'frost.foe1': person(2.3, ['#b8d8f0', '#e8f8ff', '#5a7aa8', '#8ab0d8', '#4a6890', '#5a88c0', '#c0e0ff', '#a0f4ff'], ['lit', 'frozen'], { arm: 'frost.weapon', armor: 'mail' }),
  // The wild wood
  'wild.foe0': beast('bramble', 1.6, '#6aa040', '#ffe050'),
  'wild.loup': beast('wolf', 2.3, '#8a8490', '#ffd860', { dressed: true, dark: '#4a4452', pale: '#e8dcc8', mane: '#5a5464' }),
  'frost.quarrel': beast('scribble', 3, '#7ab0e8', '#ff6a40'),
  'wild.foe1': person(2.4, ['#8a6438', '#6a9a38', '#6a4826', '#7a5630', '#5a4022', '#5a8a34', '#8ac048', '#d8ff70'], ['lit', 'bark', 'claws']),
  // The ash
  'ash.foe0': beast('salamander', 1.5, '#e85a28', '#fff080'),
  'ash.foe1': person(2.35, ['#4a4048', '#3a3038', '#3a3036', '#5a4c50', '#3a3038', '#4a3034', '#8a3a24', '#ff8a30'], ['furnace'], { arm: 'cinderblade' }),
  // The Veil
  'veil.foe0': beast('shard', 1.7, '#b088f8', '#6a30d0', { hover: 0.25 }),
  'veil.foe1': beast('shade', 2, '#8a80c8', '#fff0a0', { hover: 0.12, holds: 'pages' }),
  // The moor
  'moor.foe0': beast('hound', 1.6, '#a8906a', '#ffe070'),
  'moor.foe1': beast('shade', 2.1, '#5e6a80', '#b0ff90', { hover: 0.1, holds: 'stones', nails: '#c8f0b0' }),
  // The plains of gold
  'gold.foe0': person(2.3, ['#d8b878', '#8a5a2c', '#7a5430', '#c06038', '#5a6a88', '#8a5a2c', '#f0d060', '#ffd050'], ['straws']),
  'gold.foe1': beast('crow', 1.5, '#443c5c', '#ffd850', { hover: 0.4 }),
  // The bones
  'bone.foe0': beast('vulture', 1.8, '#8a6a58', '#ffe880', { hover: 0.4 }),
  'bone.foe1': person(2.15, ['#e8dcc4', '#6a6058', '#5a4a3c', '#a89880', '#4a443c', '#6a5a48', '#8a7a60', '#c0f0ff'], ['mask', 'spade', 'lantern'], { hood: true, cape: true }),
  'bone.boss': beast('dragon', 5.4, '#e8a058', '#ffe080', { sail: '#a86a48', pale: '#fff0d0', ribs: true, spikes: '#fff4dc' }),
  // The spores
  'spore.foe0': person(2.1, ['#68c8b0', '#48b0a8', '#5a4a6a', '#58a898', '#3a5a6a', '#6a48a0', '#d070c8', '#a0fff0'], ['sprouted', 'claws']),
  'spore.foe1': beast('mole', 1.4, '#a08898', '#ffb0b8'),
  // The rust
  'rust.foe0': beast('boar', 1.6, '#8a4c34', '#ffd050'),
  'rust.foe1': person(2.25, ['#c8a080', '#5a3a28', '#5a3a28', '#b86830', '#5a4034', '#a84c28', '#f0b838', '#ffd060'], ['lit', 'windfall', 'rake', 'greatbeard']),
  // The dry reef
  'reef.foe0': beast('wreckcrab', 1.6, '#ec7a6a', '#fff8c0', { back: 'pearl' }),
  'reef.foe1': person(2.15, ['#90d0c8', '#4a8a8a', '#4a6a70', '#d8a088', '#3a6a70', '#3a8a90', '#f0b0a0', '#b0fff0'], ['lit', 'barnacles', 'net', 'claws']),
  // The hours
  'hour.foe0': beast('golem', 2.1, '#c89048', '#fff0a0', { brass: true }),
  'hour.foe1': beast('minute', 1.5, '#d8ccff', '#ffe070', { hover: 0.35 }),
  'quilt.foe0': beast('moth', 1.6, '#c8a070', '#ff6848', { hover: 0.4 }),
  // Under the hand-written regions, and their keepers
  'peaks.boss': beast('golem', 3.9, '#a08878', '#ffc060', { light: [1.8, 1.1, 0.4], emitter: 'spark' }),
  // The isles
  'isle.turtle.foe0': beast('wreckcrab', 1.6, '#8a9a50', '#ffe070', { back: 'shell' }),
  'isle.turtle.foe1': beast('mosquito', 1.5, '#7a9a60', '#f8f0b0', { hover: 0.4 }),
  'isle.atoll.foe0': beast('wreckcrab', 1.5, '#f08a78', '#fff8d0', { back: 'pearl' }),
  'isle.atoll.foe1': person(2.1, ['#90c8c0', '#3a6a6a', '#5a5a48', '#c8b880', '#4a5a50', '#4a7a78', '#e8d8a0', '#c0fff0'], ['lit', 'net', 'harpoon', 'straw']),
  'isle.ice.foe0': beast('wolf', 1.6, '#eef4fc', '#58c0ff', { dark: '#9ab0d0', pale: '#ffffff', mane: '#c8dcf4', wool: true }),
  'isle.wrecks.foe0': person(2.15, ['#a8c0d8', '#d8e4f0', '#4a5a78', '#7a98c0', '#3a4868', '#3a5a90', '#a0c0e0', '#70f0ff'], ['tomorrow'], { arm: 'ironblade' }),
  'isle.wrecks.foe1': beast('wreckcrab', 1.7, '#8a7a80', '#ffb050', { back: 'caulk' }),
  'isle.furnace.foe1': beast('wolf', 1.8, '#50404a', '#ffd040', { slag: true, dark: '#2a2028', pale: '#a84828', mane: '#2a2028', maneCls: CLS.STONE }),
  'isle.cursed.foe1': beast('shade', 2, '#a890f0', '#ffffff', { hover: 0.15, holds: 'frame' }),
  // Lost beasts
  'bete.tricot': beast('wolf', 3.3, '#f0f4ff', '#80c0ff', { wool: true, dark: '#a8b8e0', pale: '#ffffff', mane: '#ff9ab0' }),
  'bete.brioche': beast('wolf', 3.3, '#eca850', '#7a4a20', { wool: true, dark: '#b8682c', pale: '#ffe8b0', mane: '#ffd080' }),
  'bete.dernier': beast('dragon', 3.3, '#7ac08a', '#ffb050', { cub: true, sail: '#4a8a78', pale: '#f0f0b0', spikes: '#ffb050' }),
};

// The named ones of the dungeons: what their file says, on a body that fits.
Object.assign(SPECIES, {
  'wild.lair.warden': beast('wolf', 2.5, '#7a9a54', '#e8ff80', { briar: true, dark: '#3a4a24', pale: '#c8d8a0', mane: '#5a7a34' }),
  'fen.lair.warden': person(2.9, ['#98b8a0', '#c8d8b8', '#5a5a3a', '#7a9a80', '#3a4a40', '#2f5a5a', '#a8b870', '#a8ffd0'], ['lit', 'weed', 'greatbeard', 'harpoon', 'gown'], { cape: true, wears: ['wheel'] }),
  'peaks.lair.warden': person(3, ['#a8a09a', '#6a625c', '#6a4a34', '#a87048', '#5a4a44', '#5a4038', '#c08a50', '#ffb050'], ['lit', 'pithelm', 'crust', 'greatbeard', 'hammer', 'shackled']),
  'coast.lair.warden': person(2.9, ['#a8c8c8', '#e8e8e0', '#4a3a30', '#4a78a8', '#28324a', '#203a60', '#d8b050', '#ffe8a0'], ['lit', 'beard', 'cap', 'barnacles', 'belly'], { cape: true, arm: 'coast.weapon', wears: ['shells'] }),
  'ash.lair.warden': person(2.9, ['#c87850', '#3a2424', '#5a3028', '#7a3a2c', '#3a2a30', '#a83c28', '#e07838', '#ffd060'], ['lit', 'long', 'gown', 'shackled', 'lantern'], { wears: ['chains'] }),
  'ash.lair.boss': person(4.2, ['#5a4c50', '#3a3038', '#3a2a2c', '#6a4a48', '#3a2c30', '#7a2c20', '#c85028', '#ff9030'], ['furnace', 'shackled'], { cape: true, arm: 'peaks.weapon', wears: ['chains'] }),
  'moor.lair.boss': person(3.9, ['#e0d8c0', '#b0a890', '#6a5a48', '#8a8070', '#5a5248', '#6a4a78', '#b89ac8', '#ffd060'], ['mask', 'long', 'shawl'], { cape: true, arm: 'moor.weapon', armor: 'moor.armor', wears: ['crown'] }),
  'spore.lair.warden': person(2.9, ['#70c0f0', '#4a80c8', '#3a4a7a', '#4a88c8', '#2c3a68', '#3a5ab0', '#80d0ff', '#b0f8ff'], ['sprouted', 'shawl', 'gown']),
  'reef.lair.warden': person(2.9, ['#a8e8e0', '#e8fff8', '#4a8a90', '#70c0c0', '#3a7a88', '#48a0a8', '#f0b0b8', '#d8fff8'], ['lit', 'long', 'gown', 'barnacles'], { wears: ['shells', 'crown'] }),
  'dunes.lair.boss': beast('sphinx', 3.5, '#f0bc68', '#70f0ff'),
  'bone.lair.boss': beast('gnawer', 3.4, '#b89a7c', '#ff7050'),
  'hour.lair.warden': beast('golem', 2.8, '#d09848', '#ffc060', { brass: true }),
  'moor.lair.warden': beast('hound', 2.6, '#c8b890', '#fff0c0', { wears: ['chains'] }),
  'bone.lair.warden': beast('vulture', 2.8, '#c89a6c', '#fff0d0', { hover: 0.4 }),
});

// Furniture, ink and icing: the bodies of oddities.mjs, each with what makes it that one.
Object.assign(SPECIES, {
  'quilt.foe1': beast('scissors', 2, '#c8d0dc', '#ff8a70'),
  'quilt.foe2': beast('pincushion', 1.7, '#d84c5c', '#ffe890'),
  'quilt.foe3': beast('mannequin', 2.2, '#d0ac88', '#ff7a88'),
  'quilt.boss': beast('mannequin', 4.2, '#f0e2bc', '#ff5a5a', { dress: 'paper' }),
  'quilt.lair.warden': beast('mannequin', 2.8, '#b8506e', '#ffd070', { dress: 'seller' }),
  'quilt.lair2.warden': beast('mannequin', 2.8, '#5a5ab0', '#ffd880', { dress: 'fitter' }),
  'quilt.lair2.boss': beast('mannequin', 4, '#e4dcf4', '#a8b8ff', { dress: 'gown', hover: 0.1 }),
  'quilt.lair.boss': beast('machine', 3.7, '#566080', '#ffb040'),
  'ink.foe0': beast('blot', 1.6, '#3a3a78', '#a8b4ff'),
  'ink.foe1': beast('scribble', 2.1, '#4a4878', '#ff6a6a'),
  'ink.foe2': beast('quillbird', 1.8, '#f0eadc', '#ffb050', { hover: 0.3 }),
  'ink.foe3': beast('book', 1.8, '#a03c4a', '#ffd870'),
  'ink.boss': beast('octopus', 4.4, '#4a44a0', '#ffcf70'),
  'ink.lair.warden': person(3, ['#d8b8a0', '#e0dcd4', '#4a3430', '#e8e0d0', '#3a3444', '#5a2430', '#c04848', '#ffd070'], ['lit', 'hat', 'greatbeard', 'leatherapron', 'belly', 'satchel', 'hammer']),
  'ink.lair.boss': beast('book', 3.5, '#6a3454', '#ffcf60', { stack: true }),
  'ink.lair2.warden': beast('octopus', 2.8, '#3a6494', '#ffe0a0', { helmet: true }),
  'ink.lair2.boss': beast('blot', 3.6, '#2a2a50', '#f0f0ff', { dot: true, hover: 0.15 }),
  'feast.foe0': beast('ant', 1.6, '#a04c30', '#ffe060'),
  'feast.foe1': beast('cutlery', 2.2, '#c8ccd8', '#ff6a50'),
  'feast.foe2': beast('pudding', 1.7, '#f4cc70', '#fff4d0'),
  'feast.foe3': beast('teapot', 1.9, '#5c8cc8', '#ffd870'),
  'feast.lair2.boss': beast('cake', 3.9, '#f08098', '#ffd060'),
  'reef.boss': beast('wreckcrab', 3.3, '#e0606e', '#8affea', { back: 'chapel' }),
  'isle.turtle.boss': beast('wreckcrab', 3, '#c87a3e', '#ffe090', { back: 'moor' }),
  'isle.atoll.boss': beast('angler', 3, '#d8708e', '#7ae8ff', { gaze: true }),
  'reef.lair.boss': beast('angler', 3.7, '#7a62b0', '#a0fff0'),
  'isle.ice.foe1': beast('snowman', 2.2, '#e8f0fc', '#7ad0ff', { scarf: '#3a78c8', hat: '#4a5a80' }),
  'rust.lair.warden': beast('snowman', 2.9, '#f0ece4', '#5ad0ff', { lost: true, scarf: '#c8502c', hat: '#4a3a34' }),
  'isle.ice.boss': beast('worm', 3.1, '#a0689c', '#a0f0ff', { hold: true, belly: '#d8c0e0' }),
  'fen.lair.boss': beast('worm', 3.4, '#6c8c50', '#ff7050', { brood: true, belly: '#d8c890' }),
  'isle.tree.foe0': beast('stump', 2, '#7a7e68', '#a0ffd8'),
  'wild.lair.boss': beast('stump', 3.8, '#9a6c3c', '#d8ff70', { crown: true }),
  'isle.tree.foe1': beast('toadstool', 1.8, '#8a78c0', '#c0ffe0'),
  'spore.lair.boss': beast('toadstool', 3.8, '#c050dc', '#7af0ff', { elder: true }),
  'isle.furnace.foe0': beast('bellows', 2.1, '#b0745a', '#ffb060'),
  'veil.lair.boss': beast('index', 3.6, '#a0547c', '#b48cff', { hover: 0.3 }),
  'gold.lair.boss': beast('weevil', 2.9, '#a06c3c', '#ffd24a'),
  'hour.lair.boss': beast('clock', 3.7, '#d89c50', '#ffe6a0'),
  'isle.cursed.foe0': person(2.15, ['#8a78b8', '#5a4a88', '#4a3a6a', '#6a5a9a', '#3a2e58', '#4a3a78', '#a890e0', '#d0b0ff'], ['faceless', 'long', 'claws'], { cape: true, hover: 0.06 }),
  'wild.boss': beast('stag', 4, '#8a9a68', '#b8ff80', { horn: '#e8dcb8', back: '#6a9a40', beard: true }),
  'rust.boss': beast('stag', 4.2, '#b85a30', '#ffd060', { back: '#c8782c', mane: '#8a3c20', crown: ['#f0a030', '#e05a28', '#f8c848'] }),
  'isle.tree.boss': beast('stag', 3.6, '#6a5aa8', '#a0ffe0', { horn: '#8a7ac8', back: '#4a8a80', pale: '#a898e0', mane: '#4a3c80', crown: ['#a0ffe0', '#70e0c8'], lit: true, hover: 0.08 }),
  'bete.feuille': beast('stag', 3.3, '#d07a3c', '#ffd070', { doe: true, pale: '#ffe8c0' }),
  'bete.parenthese': beast('book', 3.3, '#5f8a50', '#ffe0a0', { dog: true }),
  'bete.asterisque': beast('worm', 3.3, '#d0b080', '#ff9ac0', { bookish: true, belly: '#fff0d0' }),
  'bete.pate': beast('blot', 3.3, '#4448a0', '#a8c0ff'),
});

/** The keepers of the depths under the hand-written regions wear the bodies of the country above. */
const DELVE = /^(?!isle\.)(.*)\.delve([123])$/;
for (const { species } of TALE_LOOKS) Object.assign(SPECIES, species);
export function speciesOf(key, drawn) {
  const known = SPECIES[key];
  // What the file of the region says stays, except the body.
  if (known) { const { model, body, human, wears, ...rest } = drawn || {}; return { ...rest, ...known }; }
  const deep = DELVE.exec(key); if (!deep) return null;
  const floor = +deep[2], own = SPECIES[`${deep[1]}.foe${floor % 2 ? 1 : 0}`]; if (!own) return null;
  // The jailer is a head taller, and drags the chains of the others.
  return floor === 3 ? { ...own, tall: own.tall * 1.22, wears: ['chains'] } : { ...own, tall: own.tall * (floor === 2 ? 1.1 : 1) };
}
