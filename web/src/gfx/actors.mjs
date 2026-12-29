// How each game entity looks: model, colours, size, light. Appearance only; the
// rules stay entirely in the engine.
import { FACED } from './oddities.mjs';
import { ISLES_PLAYED } from '../isles/index.mjs';
import { townQuestFor, townQuestStatus } from '../town-quests.mjs';
import { ENEMIES } from '../world.mjs';
import { CLS } from './materials.mjs';
import { FAR_REGIONS, ZONE_REGIONS } from '../regions/index.mjs';
import { lairId, lairsOf } from '../lair-builder.mjs';
import { bodyParts, wornParts, grown } from './beasts.mjs';
import { speciesOf } from './species.mjs';
import { homeLook, OWN as SMALL } from './home-looks.mjs';
import { biome } from './biomes.mjs';
import { ARMOUR_LOOKS, outfitModel } from './outfits.mjs';
import { weaponCarry } from './sword-arm.mjs';
import { heroModels, mantle } from './hero-d.mjs';
import { clothingSockets } from './hero-anchors.mjs';
import { mannequin } from './hero-anatomy.mjs';
import {heroView,fittedHood} from './hero-balance.mjs';
import {addAccessories} from './hero-accessories.mjs';
import { EVENING_OF, eveningDone } from '../evenings.mjs';
import { EXHIBITS } from './world-scene.mjs';
import { GUEST_BY_ID } from '../home.mjs';
import { STRAYS, STRAY_OF } from '../strays.mjs';
import { cropLook } from './crop-looks.mjs';
import { noticeLook } from './notice-looks.mjs';
import { TALE_LOOKS } from './tales/index.mjs';
import { festoonLook } from './tales/feasts.mjs';
import { almanacMark } from '../almanac/rules.mjs';
import { houseMark } from '../orders/rules.mjs';
import { extraModel, drawnBy } from './people.mjs';
import { travellingCape } from './hero-motion.mjs';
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
  const has=(...keys)=>keys.some(k=>extras.includes(k));
  const eyes=has('forgeKit','atelier-smith','hero-guard')?'eyes-slate':
    has('herbalist','hero-scout','atelier-orchard')?'eyes-leaf':
    has('hat','atelier-weaver','hero-traveler')?'eyes-honey':
    has('atelier-scribe','hero-mystic','long','plaits')?'eyes-dusk':'eyes';
  for (const id of [eyes, ...extras]) { const model = extraModel(library, id); if (model) parts.push({ model, palette: colors, scale: size, ...(id === eyes ? { far: true } : {}) }); }
  for(const part of parts)part.sharedRig=true;
  return parts;
}

const HERO_VARIANT = { traveler: 'original', scout: 'scout', guard: 'guard', mystic: 'mystic' };
// Each part has its own value and hue so head, torso, legs and cloak stay apart
// at a dozen character cells tall.
const HERO_COLORS = {
  traveler: ['#da9768', '#64351f', '#6c3923', '#e5c498', '#273343', '#125579', '#42b5c6', '#f3b64e'],
  scout: ['#c98a62', '#7a4520', '#4a2e18', '#c8b888', '#3a3226', '#3c6a2c', '#7a9a44', '#d9a75c'],
  guard: ['#c98a62', '#20160e', '#4a2e18', '#b8b4ac', '#2e2a30', '#9c2e24', '#d06a44', '#e0bc70'],
  mystic: ['#c98a62', '#e4ded0', '#3e2a30', '#b8a8d8', '#2a2440', '#5a3288', '#9a72c8', '#e8d490'],
};

// The body keeps the traits that were chosen; what is worn decides the rest.
const SLOTS = ['skin', 'hair', 'leather', 'shirt', 'trousers', 'cloak', 'lining', 'clasp'];
// Whom the land last looked at: its own version of the traveller wears the same things.
let seen = ['traveler', null, {}];
export const lookedAt = (appearance, outfit, style) => { seen = [appearance, outfit, style]; };
const coversHead=new WeakMap();
function headpiece(armour){
  if(!coversHead.has(armour))coversHead.set(armour,!!armour.hood||armour.make().some(p=>p.on==='head'));
  return coversHead.get(armour);
}
function nearlyHero(library, tall) {
  const look = heroLook(library, ...seen), k = tall / look.tall, clay = [0.98, 0.78, 0.66];
  return { ...look, tall, figure: tall, built: true, parts: look.parts.map(({ traveller, ...part }) => ({ ...part, scale: Array.isArray(part.scale) ? part.scale.map(v => v * k) : part.scale * k, tint: part.tint ? part.tint.map((v, i) => (i < 3 ? Math.min(1, v * 0.55 + clay[i] * 0.45) : v)) : [...clay, 0.42] })), light: { color: [1.8, 1.4, 1], radius: 6, height: 1.6, flicker: true }, emitter: 'spark' };
}
export function heroLook(library, appearance, outfit = null, style = {}) {
  library=heroView(library);
  const id = Object.hasOwn(HERO_VARIANT, appearance) ? appearance : 'traveler';
  const armour = ARMOUR_LOOKS[outfit?.armor] || {}, colors = HERO_COLORS[id].map((color, i) => armour.body?.[SLOTS[i]] || color);
  // The starting coat has no helmet. Never push hair through a later headpiece.
  const bare = !outfit?.armor || outfit.armor === 'coat';
  const uncovered=bare||!armour.make||!headpiece(armour);
  const extras = uncovered && ['long','plaits','bun','curls'].includes(style.hair) ? [style.hair] : [];
  if (uncovered && ['beard','greatbeard'].includes(style.face)) extras.push(style.face);
  const dyes = { pine: ['#215343','#8ece93'], garnet: ['#8e2e36','#e79e6b'], dusk: ['#473c84','#ba9fe3'] };
  if (Object.hasOwn(dyes, style.cape)) [colors[5], colors[6]] = dyes[style.cape];
  if (style.trim === 'copper') [colors[2],colors[7]] = ['#84482e','#ffc071'];
  if (style.trim === 'steel') [colors[2],colors[7]] = ['#424962','#d8edff'];
  const carry = weaponCarry(library, outfit?.weapon);
  const dyesForHero=palette(colors),variant=HERO_VARIANT[id];
  const body=style.body==='feminine'||(style.body!=='masculine'&&(id==='scout'||id==='mystic'))?'feminine':'masculine';
  const anatomy=library.anatomy?.[body];
  const scale=HUMAN_HEIGHT/(library.get('human')?.meta.height||5.24);
  if(style.baseOnly&&anatomy)return {anatomy,parts:[{model:mannequin(library,anatomy),scale,sharedRig:true}],tall:HUMAN_HEIGHT};
  const sockets=clothingSockets(body,style,bare,outfit?.weapon);
  const models=library.rig ? heroModels(library,id,style,carry,bare,uncovered,outfit?.armor==='mail',sockets) : ['human'];
  if(library.rig)addAccessories(library,models,sockets,body,carry);
  if(armour.hood || (uncovered && style.hair==='hood'))models.push(fittedHood(library,'hood-'+variant));
  if(armour.cloak!==false && style.cape!=='none')models.push(travellingCape(library,mantle(library,models[0],variant)));
  for(const cut of extras){
    const model=extraModel(library,cut,!!anatomy);
    if(model)models.push(model);
  }
  const parts=models.map(model=>({model,scale,palette:dyesForHero,sharedRig:true}));
  // The D tunic replaces the old rigid coat only. Leave class insignia,
  // rings, weapons, charms and all other armours with the outfit system.
  const worn=outfit?.armor==='coat'?{...outfit,armor:null}:outfit;
  const gear = worn && outfitModel(library, worn, carry?.rig,sockets);
  if (gear) parts.push({ model: gear, scale: parts[0].scale, sharedRig:true });
  // The same meshes are also worn by townsfolk. Only the player gets the
  // wider stance and travelling posture, including their clothes and shadow.
  for (const part of parts) part.traveller = true;
  return { parts, rim: true, tall: HUMAN_HEIGHT, anatomy, sockets };
}

// Authored silhouettes: work clothes and headwear belong to the person,
// not to a random palette derived from the room identifier.
const WORKWEAR={
  fours:['#c98155','#542b23','#8e4231','#e4b17b',1.01,'atelier-baker','bun','apron'],
  halles:['#b06d49','#49342e','#425749','#e0ad60',1.09,'atelier-orchard','belly','beard','satchel'],
  relais:['#d69c70','#6f3925','#294c74','#ca7236',.98,'atelier-scribe','satchel','tail'],
  cierges:['#d69874','#483146','#7a3650','#fcce77',.96,'atelier-baker','plaits','gown'],
  tisserands:['#c98968','#492232','#176076','#da513a',.98,'atelier-weaver','bun','gown','apron'],
  teintures:['#8f5744','#261c2b','#77345f','#63baba',1.01,'atelier-weaver','curls','leatherapron'],
  moulin:['#b57756','#d6b795','#426475','#d4c194',1.07,'atelier-baker','greatbeard','belly','leatherapron'],
  cloches:['#a25e3a','#39252a','#395361','#be662c',1.11,'atelier-smith','greatbeard','leatherapron','hammer'],
  arpenteurs:['#d3946e','#2d222d','#3e427b','#bd824a',1.03,'atelier-scribe','long','skirt','satchel'],
  refuge:['#b57753','#6f412a','#305242','#bca271',1.08,'atelier-smith','hat','beard','staff'],
  verger:['#bc7859','#66341f','#447035','#d4674b',.96,'atelier-orchard','plaits','skirt','basket'],
  ruches:['#955f4a','#d6bc9d','#a7532e','#da9338',1.02,'atelier-orchard','greatbeard','apron'],
};
function tailor([skin,hair,cloak,shirt,scale,...extras]){
  return {colors:[skin,hair,'#623629',shirt,'#393246',cloak,'#f1d6a4','#edb34e'],scale,hood:false,cape:false,extras};
}
const NPC = {
  ...Object.fromEntries(Object.entries(WORKWEAR).map(([slug,pattern])=>['in-village-'+slug+'-keeper',tailor(pattern)])),
  'village.quai-pomme':tailor(WORKWEAR.verger),
  'village.quai-guide':tailor(WORKWEAR.fours),
  'village.quai-fil':tailor(WORKWEAR.tisserands),
  'village.quai-greffe':tailor(['#b67853','#b99376','#547446','#d28c4e',.99,'atelier-orchard','bun','gown','shawl']),
  'village.quai-balance':tailor(WORKWEAR.halles),
  'village.quai-pont':tailor(WORKWEAR.relais),
  'village.quai-garde':tailor(WORKWEAR.refuge),
  mira: { colors: ['#e2ac8a', '#cfc8c0', '#6b4a34', '#c9b79a', '#4a3a3a', '#6a3f74', '#b98fc4', '#e0b060'], variant: 'mystic', light: true, hood: false, extras: ['long', 'gown', 'watchfire'] },
  orren: { colors: ['#d69a74', '#a8481e', '#5a3a22', '#9a5a32', '#3a3030', '#3a525b', '#c8a070', '#d8b060'], hood: false, cape: false, scale: 1.08, extras: ['greatbeard', 'leatherapron', 'forgeKit','atelier-smith'] },
  lys: { colors: ['#ebbd98', '#7a4a24', '#8a6a40', '#cbd3a0', '#4a5a3a', '#4f7a44', '#98b870', '#d8c060'], variant: 'scout', hood: false, extras: ['plaits', 'gown', 'satchel', 'herbalist'] },
  marin: { colors: ['#c89070', '#b8b4b0', '#5a4634', '#5a86a8', '#2c3648', '#2f4a68', '#d8c060', '#ffd880'], variant: 'scout', scale: 1.02, hood: false, extras: ['cap', 'beard', 'belly'] },
  tine: { colors: ['#e8b893', '#c85a2c', '#5a4030', '#d8c9a0', '#3f4a5a', '#3f6f6a', '#d8a040', '#f0d890'], variant: 'mystic', hood: false, cape: false, scale: 0.86, extras: ['tail', 'skirt', 'satchel'] },
  kovak: { colors: ['#e8e4ff', '#ffffff', '#1a1430', '#d8d0ff', '#120e22', '#4a3f7a', '#8a78d0', '#f4f0ff'], variant: 'mystic', hood: false, scale: 0.94, light: true },
  clerk: { colors: ['#e8c4a4', '#4a3c34', '#2a2430', '#e8e0cc', '#2c2c3a', '#3a4258', '#8a94b0', '#e0d4a8'], variant: 'scout', hood: false, cape: false, extras: ['cap', 'satchel'] },
  alban: { colors: ['#d8b090', '#f0ece4', '#5a4030', '#8a94ac', '#3a3a4a', '#4a5a8a', '#d8a050', '#ffd890'], variant: 'mystic', hood: false, cape: true, light: true, extras: ['greatbeard', 'long'] },
  bard: { colors: ['#e8b893', '#d8b060', '#7a4030', '#c04a48', '#2f3a5a', '#8a2f34', '#d27a5a', '#f0c860'], hood: false, variant: 'guard', extras: ['hat', 'beard'] },
};

// Those who travel in a great quest, the same wherever they are met: `like` names them.
const TRAVELLERS = Object.assign({}, ...TALE_LOOKS.map(one => one.people));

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
const LAPFUL = { sheep: 1.15, bat: 1.2, magpie: 0.9, cow: 1.3, cat: 0.95, dog: 1.1, frog: 0.75, goat: 1.2, goose: 1.15, turtle: 0.95, hedgehog: 0.75, hen: 0.9, owl: 0.95, donkey: 1.5, pig: 0.95, snail: 0.9, fish: 0.75, mouse: 0.8, bear: 1.05, rabbit: 1, stag: 1.5, blot: 0.8, book: 0.95, worm: 0.95, wolf: 1.05, dragon: 1.2 };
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
    return { body: look.body, parts, live, built: true, faced: FACED.has(look.body), around, ahead: reach(1), behind: reach(-1), hover: look.hover || 0, tall: tall + (look.hover || 0), rim: true, ...extra };
  }
  const worn = grown(wornParts(look), tall);
  if (look.human) {
    const { variant = 'mystic', hood = true, cape = true, colors, extras = [], arm, armor } = look.human;
    const gear = (arm || armor) && outfitModel(library, { way: null, weapon: arm || '', armor: armor || '', rings: [], charm: null }), size = (HUMAN_HEIGHT / (library.get('human')?.meta.height || 5.24)) * tall / HUMAN_HEIGHT;
    return { parts: [...humanParts(library, { variant, colors: palette(colors), hood, cape, scale: tall / HUMAN_HEIGHT, extras }), ...(gear ? [{ model: gear, scale: size, sharedRig:true }] : []), ...worn], built: true, figure: tall, hover: look.hover || 0, tall: Math.max(tall, ...worn.map(part => part.y + part.scale[1])) + (look.hover || 0), rim: true, ...extra };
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

// Slipped under a dust sheet: a bell of cloth as tall as the foe, deep folds down to the floor.
export function sheetLook(library, look) {
  const tall = Math.min(look.tall, 4.4), w = Math.max(0.5, tall * 0.4), cloth = [0.96, 0.9, 0.78];
  const folds = Array.from({ length: 9 }, (_, i) => solid('block', (i - 4) * w * 0.2, 0, w * 0.5 + (i % 2) * 0.08, [w * 0.19, tall * (0.36 - (i % 3) * 0.05), 0.12], cloth.map(v => v * (i % 2 ? 0.7 : 1)), CLS.SOIL));
  return { ...look, live: undefined, hover: 0, parts: [solid('rockC', 0, tall * 0.62, 0, [w * 1.1, tall * 0.4, w * 0.8], cloth, CLS.SOIL), solid('rockC', 0, tall * 0.22, 0, [w * 1.7, tall * 0.56, w * 1.2], cloth, CLS.SOIL), ...[-1, 1].map(k => solid('rockC', k * w * 0.7, tall * 0.2, 0, [w * 0.6, tall * 0.36, w * 0.6], cloth.map(v => v * 0.86), CLS.SOIL)), ...folds] };
}

// An open door standing behind a foe: two posts, the lintel, the light, and the leaf swung back.
export function doorLook(library, look) {
  const tall = Math.min(look.tall, 4.4), w = Math.max(0.85, tall * 0.62), h = Math.max(1.6, tall * 1.3), back = -w * 0.7;
  const post = [0.97, 0.95, 0.88], paint = [0.3, 0.5, 0.82];
  const frame = [...[-1, 1].map(s => solid('block', s * w * 0.62, 0, back, [w * 0.16, h, w * 0.2], post, CLS.WOOD)), solid('block', 0, h, back, [w * 1.46, h * 0.09, w * 0.24], post, CLS.WOOD),
    solid('block', 0, 0, back - w * 0.1, [w * 1.08, h, 0.05], [1, 0.9, 0.62], CLS.EMISSIVE), solid('block', w * 1.02, 0, back + w * 0.24, [w * 0.6, h * 0.95, w * 0.12], paint, CLS.WOOD), solid('ball', w * 0.82, h * 0.46, back + w * 0.34, [w * 0.14, w * 0.14, w * 0.1], [1, 0.8, 0.34], CLS.METAL)];
  return remade(look, parts => [...parts, ...frame]);
}

// A chalk board standing behind a foe that has not forgotten: the strokes counted in fours, barred in
// red, with two posts down to the floor. It is taller than the foe, so it shows.
export function tallyLook(library, look) {
  const tall = Math.min(look.tall, 4.4), w = Math.max(1.5, tall * 0.92), h = Math.max(0.8, tall * 0.5), back = -Math.max(0.6, tall * 0.34), y = Math.max(0.9, tall * 0.78);
  const wood = [0.72, 0.5, 0.3], chalk = [0.98, 0.98, 0.94], red = [0.96, 0.34, 0.28];
  const strokes = [-1, 1].flatMap(side => [...Array.from({ length: 4 }, (_, i) => solid('block', side * w * 0.24 + (i - 1.5) * w * 0.085, y + h * 0.22, back + 0.09, [w * 0.03, h * 0.56, 0.03], chalk, CLS.EMISSIVE)),
    ...Array.from({ length: 7 }, (_, i) => solid('block', side * w * 0.24 + (i - 3) * w * 0.06, y + h * (0.28 + i * 0.066), back + 0.11, [w * 0.07, h * 0.08, 0.03], red, CLS.EMISSIVE))]);
  const frame = [...[-1, 1].map(s => solid('block', s * w * 0.52, 0, back, [w * 0.07, y + h, w * 0.07], wood, CLS.WOOD)), solid('block', 0, y - h * 0.06, back, [w * 1.1, h * 0.09, w * 0.1], wood, CLS.WOOD),
    solid('block', 0, y + h, back, [w * 1.14, h * 0.1, w * 0.1], wood, CLS.WOOD), solid('block', 0, y, back, [w, h, 0.07], [0.16, 0.26, 0.28], CLS.STONE)];
  return remade(look, parts => [...parts, ...frame, ...strokes]);
}

export function foeLook(library, enemy, key = '') {
  const look = assembleFoe(library, enemy, key);
  // Keep the identity of the original even when the Court reflects a boss.
  return enemy.boss || look.body === 'dragon'
    ? { ...look, bossKey: enemy.like || key, mirror: !!enemy.like } : look;
}

function assembleFoe(library, enemy, key) {
  // A reflection of the Court: the creature it was taken from, seen in violet water.
  if (enemy.like) {
    const { like, ...plain } = enemy, look = foeLook(library, plain, like), wash = [0.72, 0.62, 1.12];
    return { ...remade(look, parts => parts.map(part => ({ ...part, tint: part.tint ? part.tint.map((v, i) => (i < 3 ? Math.min(1, v * 0.78 * wash[i] + [0.1, 0.07, 0.2][i]) : v)) : [0.6, 0.5, 0.95, 0.6] }))), light: { color: [0.8, 0.6, 1.5], radius: enemy.boss ? 6 : 3.4, height: 1.4 }, emitter: enemy.boss ? 'spark' : undefined };
  }
  if (key === 'mimic.boss') return nearlyHero(library, 4);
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
  // Old mirrors nailed edge to edge: whoever comes up sees how muddy they are.
  mirrorwall: (library, e) => ({ parts: [solid('block', 0, 0, 0, [1.02, 0.14, 0.34], [0.5, 0.34, 0.22], CLS.WOOD), solid('block', 0, 0.14, -0.04, [0.98, 1.56 + jag(e, 2) * 0.26, 0.1], [0.62, 0.8 + jag(e, 1) * 0.08, 0.96], CLS.CRYSTAL),
    ...[-0.49, 0.49].map(x => solid('block', x, 0.1, 0.02, [0.09, 1.66 + jag(e, 3) * 0.2, 0.14], [0.86, 0.68, 0.32], CLS.METAL)), solid('block', 0, 1.7 + jag(e, 2) * 0.26, -0.02, [1.02, 0.12, 0.18], [0.86, 0.68, 0.32], CLS.METAL),
    { ...shining('block', -0.18 + jag(e, 4) * 0.3, 0.6, 0.03, [0.07, 0.8, 0.02], [0.95, 0.98, 1]), yaw: 0 }], tall: 2 }),
  // Sheets stretched edge to edge, each with a white name tag that nobody has written on.
  sheetwall: (library, e) => ({ parts: [solid('block', 0, 1.66, 0, [1.06, 0.08, 0.1], [0.5, 0.34, 0.22], CLS.WOOD), solid('block', 0, 0.1 + jag(e, 1) * 0.1, -0.02, [0.98, 1.56 - jag(e, 1) * 0.1, 0.08], [[0.95, 0.94, 0.98], [0.8, 0.72, 0.92], [0.96, 0.86, 0.8]][(e.x + e.y) % 3], CLS.SNOW),
    solid('block', 0, 0.12 + jag(e, 1) * 0.1, 0.03, [0.92, 0.1, 0.02], [0.62, 0.58, 0.72], CLS.SOIL), solid('block', 0.14 - jag(e, 2) * 0.28, 0.86, 0.04, [0.34, 0.2, 0.02], [1, 0.98, 0.92], CLS.SNOW),
    ...[-0.34, 0.34].map(x => solid('block', x, 1.6, 0.04, [0.07, 0.18, 0.06], [0.86, 0.68, 0.42], CLS.WOOD))], tall: 2 }),
  // Threads stretched from one side to the other, ink that stands up, caramel gone hard.
  thread: (library, e) => ({ parts: [0, 1, 2, 3, 4].map(i => ({ ...solid('block', 0, 0.2 + i * 0.36, jag(e, i) * 0.3 - 0.15, [1.1, 0.08, 0.08], [[0.86, 0.3, 0.36], [0.95, 0.82, 0.5], [0.4, 0.6, 0.86]][(e.x + e.y + i) % 3], CLS.SOIL), yaw: (jag(e, i + 2) - 0.5) * 0.7 })), tall: 1.9 }),
  ink: (library, e) => ({ parts: [0, 1, 2].map(i => solid('rockB', i * 0.32 - 0.32, 0, jag(e, i) * 0.4 - 0.2, [0.7, 1.1 + jag(e, i + 2) * 0.9, 0.7], [0.07, 0.08, 0.17 + jag(e, i) * 0.08], CLS.CRYSTAL)), tall: 1.9 }),
  // A great slate from wall to wall, in its oak frame, covered in answers.
  ribbon: (library, e) => { const red = [0.9, 0.24, 0.22], cream = [0.98, 0.94, 0.8], post = (e.x + e.y) % 2 === 0;
    return { parts: [...[0, 1, 2, 3].map(i => solid('block', -0.375 + i * 0.25, 0.86 - (i === 1 || i === 2 ? 0.04 : 0), 0, [0.26, 0.3, 0.07], i % 2 ? red : cream, CLS.SOIL)), ...[0, 1].map(i => solid('block', -0.25 + i * 0.5, 0.34, 0, [0.5, 0.09, 0.05], i ? red : [0.98, 0.78, 0.3], CLS.SOIL)),
      ...(post ? [solid('block', 0, 0, -0.08, [0.15, 1.45, 0.15], [0.7, 0.46, 0.26], CLS.WOOD), solid('ball', 0, 1.45, -0.08, [0.3, 0.3, 0.3], [1, 0.8, 0.3], CLS.METAL), ...[0, 1, 2, 3, 4, 5].map(i => solid('ball', Math.cos(i * 1.047) * 0.17, 1.02 + Math.sin(i * 1.047) * 0.17, 0.06, [0.17, 0.17, 0.08], i % 2 ? red : [0.3, 0.55, 0.82], CLS.SOIL)), solid('ball', 0, 1.02, 0.11, [0.17, 0.17, 0.07], cream, CLS.SNOW)] : [])], tall: 1.9 }; },
  slate: (library, e) => ({ parts: [solid('block', 0, 0, 0, [1.04, 1.75, 0.24], [0.16, 0.36, 0.27], CLS.SOIL), solid('block', 0, 1.75, 0, [1.06, 0.15, 0.34], [0.72, 0.46, 0.26], CLS.WOOD), solid('block', 0, 0.04, 0.14, [1.06, 0.13, 0.22], [0.72, 0.46, 0.26], CLS.WOOD),
    ...[0, 1, 2, 3].map(i => solid('block', (jag(e, i) - 0.5) * 0.3, 0.44 + i * 0.32, 0.15, [0.3 + jag(e, i + 3) * 0.5, 0.07, 0.04], i === 1 && jag(e, 4) < 0.4 ? [0.98, 0.82, 0.4] : [0.97, 0.96, 0.9], CLS.SNOW))], tall: 2 }),
  sugar: (library, e) => ({ parts: [0, 1, 2].map(i => solid('crystal', i * 0.3 - 0.3, 0, jag(e, i) * 0.4 - 0.2, [0.6, 1.2 + jag(e, i + 3) * 0.7, 0.6], [0.9, 0.52 + jag(e, i) * 0.14, 0.18], CLS.CRYSTAL)), tall: 1.9, light: { color: [1.1, 0.6, 0.2], radius: 2.4, height: 1 } }),
  // Two toothed wheels, one behind the other: spokes on a hub.
  gears: (library, e) => ({ parts: [[-0.12, 0.62, 0.05, 0.62, [0.8, 0.6, 0.3]], [0.2, 1.35, -0.12, 0.48, [0.56, 0.46, 0.44]]].flatMap(([dx, y, dz, r, tint]) => [
    ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * 0.785 + jag(e, 1); return solid('block', dx + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8 - 0.09, dz, [0.24, 0.2, 0.2], tint, CLS.METAL); }),
    solid('block', dx, y - 0.08, dz, [r * 1.6, 0.15, 0.12], tint, CLS.METAL), solid('block', dx, y - r * 0.8, dz, [0.15, r * 1.6, 0.12], tint, CLS.METAL), solid('rockC', dx, y - 0.16, dz + 0.04, [0.32, 0.32, 0.2], tint.map(v => v * 1.2), CLS.METAL)]), tall: 1.9 }),
  // A door that leads nowhere, one for each cell, of whatever colour was left.
  doors: (library, e) => { const c = [[0.88, 0.5, 0.44], [0.36, 0.55, 0.8], [0.93, 0.76, 0.42], [0.46, 0.74, 0.6]][Math.floor(jag(e, 1) * 3.99)], high = 1.7 + jag(e, 2) * 0.5; return { parts: [solid('block', 0, 0, 0, [0.98, high + 0.14, 0.2], [0.93, 0.86, 0.78], CLS.WOOD), solid('block', 0, 0.06, 0.06, [0.78, high - 0.04, 0.16], c, CLS.WOOD), ...[0.14, 0.56].map(y => solid('block', 0, y * high, 0.15, [0.52, high * 0.32, 0.03], c.map(v => v * 0.76), CLS.WOOD)), solid('rockC', 0.27, high * 0.46, 0.17, [0.13, 0.13, 0.1], [1, 0.84, 0.44], CLS.METAL)], tall: high + 0.2 }; },
  // The strings the sky hung from, each with the small thing it still holds.
  strings: (library, e) => ({ parts: [0, 1, 2, 3].flatMap(i => { const x = i * 0.27 - 0.4, z = jag(e, i) * 0.34 - 0.17, y = 0.5 + jag(e, i + 2) * 1.1; return [solid('block', x, 0, z, [0.045, 2.3, 0.045], [0.9, 0.88, 0.78], CLS.SOIL), shining('rockC', x, y, z + 0.04, [0.2, 0.2, 0.16], i % 2 ? [1, 0.84, 0.42] : [0.72, 0.84, 1])]; }), tall: 2.3, light: { color: [1.1, 0.95, 0.6], radius: 2.2, height: 1.1 } }),
  // A sheet across the way, held by pegs. It breathes.
  sheet: (library, e) => ({ parts: [solid('block', 0, 1.94, 0, [1.06, 0.05, 0.05], [0.86, 0.78, 0.6], CLS.SOIL), ...[0, 1, 2].map(i => solid('block', i * 0.34 - 0.34, 0.12 + jag(e, i) * 0.12, (i + e.x + e.y) % 2 * 0.12 - 0.04, [0.38, 1.8 - jag(e, i) * 0.1, 0.12], [0.9, 0.9, 0.98].map(v => v * (0.84 + (i + e.x + e.y) % 2 * 0.16)), CLS.SNOW)), solid('block', 0.2, 1.84, 0.12, [0.1, 0.24, 0.1], [0.86, 0.4, 0.34], CLS.WOOD)], tall: 2, light: { color: [0.7, 0.72, 0.9], radius: 2, height: 1.1 } }),
  // The shadow of a coat, with very large hands, for as long as nobody puts a light on.
  shade: (library, e) => ({ parts: [solid('rockB', 0, 0, 0, [1.1, 1.3 + jag(e, 1) * 0.8, 0.8], [0.12, 0.1, 0.2], CLS.SOIL), ...[0, 1, 2].map(i => ({ ...solid('crystal', i * 0.34 - 0.34, 0.9 + jag(e, i) * 0.5, 0.1, [0.2, 0.9, 0.2], [0.17, 0.14, 0.28], CLS.SOIL), yaw: jag(e, i) * 5 })), ...((e.x + e.y) % 2 ? [-1, 1].map(s => shining('rockC', s * 0.15, 1.05, 0.42, [0.13, 0.1, 0.05], [1, 0.86, 0.5])) : [])], tall: 2 }),
  // A flock of dust sheep, lying down, all facing the same way.
  fluff: (library, e) => ({ parts: [...[[-0.22, 0, 0.1, 0.74], [0.26, 0, -0.14, 0.7], [0.02, 0.4, 0, 0.62]].map(([dx, y, dz, w], i) => ({ ...solid('rockB', dx, y, dz, [w, w * 0.82, w], [0.66, 0.64, 0.74].map(v => v * (0.8 + jag(e, i) * 0.34)), CLS.SNOW), yaw: jag(e, i) * 6 })), solid('rockC', -0.3, 0.3, 0.46, [0.26, 0.24, 0.22], [0.42, 0.4, 0.5], CLS.SNOW), ...[-1, 1].map(s => shining('rockC', -0.3 + s * 0.07, 0.42, 0.57, [0.06, 0.06, 0.04], [1, 0.92, 0.66]))], tall: 1.3 }),
  // The boom of a level crossing, one cell of it: red, white, and in no hurry.
  posters: (library, e) => { const [w, d] = e.across ? [1.04, 0.42] : [0.42, 1.04], paper = [[0.96, 0.92, 0.8], [0.84, 0.34, 0.3], [0.36, 0.56, 0.84], [0.94, 0.72, 0.28], [0.56, 0.72, 0.5], [0.98, 0.97, 0.94]], n = e.x * 3 + e.y;
    const sheets = Array.from({ length: 10 }, (_, i) => { const o = ((i * 37 + n * 11) % 9) / 9 - 0.5, y = 0.05 + (i % 5) * 0.34 + jag(e, i) * 0.12, side = i % 2 ? 1 : -1, size = 0.36 + jag(e, i + 4) * 0.22;
      return solid('block', e.across ? o * 0.7 : side * (w / 2 + 0.02 + i * 0.004), y, e.across ? side * (d / 2 + 0.02 + i * 0.004) : o * 0.7, e.across ? [size, 0.34, 0.03] : [0.03, 0.34, size], paper[(i + n) % 6], CLS.SNOW); });
    return { parts: [solid('block', 0, 0, 0, [w, 1.9, d], [0.62, 0.55, 0.46], CLS.SOIL), solid('rockC', 0, 1.76, 0, [w, 0.38, d * 1.1], paper[(n + 2) % 6].map(v => v * 0.9), CLS.SOIL), ...sheets], tall: 2.1 }; },
  crossing: (library, e) => ({ parts: [...[0, 1].map(i => solid('block', 0, 0.98, i * 0.52 - 0.25 + (e.across ? 0 : 0), e.across ? [0.52, 0.2, 0.16] : [0.18, 0.2, 0.52], (e.x + e.y + i) % 2 ? [0.94, 0.26, 0.22] : [0.98, 0.95, 0.9], CLS.WOOD)), ...[0, 1, 2].map(i => solid('block', 0, 0.3, i * 0.34 - 0.34, [0.05, 0.7, 0.05], [0.86, 0.84, 0.82], CLS.METAL)), solid('block', 0, 0.28, 0, [0.07, 0.07, 1.02], [0.9, 0.3, 0.26], CLS.WOOD),
    ...((e.x + e.y) % 4 ? [] : [shining('rockC', 0.02, 1.14, 0, [0.28, 0.28, 0.28], [1, 0.4, 0.3])]), ...((e.x + e.y) % 7 ? [] : [solid('pillar', 0.1, 0, 0, [0.24, 1.7, 0.24], [0.9, 0.88, 0.84], CLS.METAL), solid('cap', 0.1, 1.66, 0, [0.44, 0.34, 0.44], [0.94, 0.74, 0.38], CLS.METAL)])], tall: 1.4 }),
  // Breath held for twenty-six years, coming out by the door and going back in.
  steam: (library, e) => ({ parts: [[-0.2, 0, 0.12, 0.9], [0.24, 0.3, -0.12, 0.86], [-0.08, 0.76, 0.06, 0.92], [0.2, 1.2, 0, 0.74], [-0.16, 1.62, -0.06, 0.56]].map(([dx, y, dz, w], i) => ({ ...solid('rockC', dx, y, dz, [w * 1.24, w * 0.84, w], [0.93, 0.92, 0.95].map(v => v * (0.84 + jag(e, i) * 0.18)), CLS.SNOW), yaw: jag(e, i) * 6 })), tall: 2.1, light: { color: [1.1, 0.95, 0.8], radius: 2.6, height: 1.2 } }),
  // Slats of iron, let down for lunch. It was a long lunch.
  shutter: (library, e) => { const [w, d] = e.across ? [1.02, 0.14] : [0.14, 1.02]; return { parts: [...[0, 1, 2, 3, 4, 5, 6].map(i => solid('block', 0, 0.06 + i * 0.27, 0, [w, 0.23, d], [0.56, 0.62, 0.7].map(v => v * (0.82 + (i % 2) * 0.24)), CLS.METAL)), solid('block', 0, 0, 0, [w, 0.08, d * 1.3], [0.94, 0.74, 0.38], CLS.METAL), solid('pillar', 0, 1.94, 0, [w * 1.02, 0.26, d * 1.02], [0.44, 0.5, 0.6], CLS.METAL), ...((e.x + e.y) % 3 ? [] : [solid('block', e.across ? 0 : 0.1, 0.9, e.across ? 0.1 : 0, e.across ? [0.6, 0.34, 0.05] : [0.05, 0.34, 0.6], [0.97, 0.92, 0.8], CLS.SNOW), solid('block', e.across ? 0 : 0.13, 1.02, e.across ? 0.13 : 0, e.across ? [0.4, 0.09, 0.04] : [0.04, 0.09, 0.4], [0.8, 0.26, 0.22], CLS.SNOW)])], tall: 2.1 }; },
  // Leather, horsehair and buttons, thick as an arm. Nothing squeaks but the hinge.
  softdoor: (library, e) => { const [w, d] = e.across ? [1.02, 0.36] : [0.36, 1.02], hide = [[0.72, 0.42, 0.48], [0.66, 0.38, 0.46]][(e.x + e.y) % 2]; return { parts: [solid('block', 0, 0, 0, [w, 1.9, d], hide.map(v => v * 0.8), CLS.SOIL), ...[0, 1, 2, 3].flatMap(r => [-1, 1].map(s => { const o = s * 0.25; return solid('rockC', e.across ? o : 0, 0.08 + r * 0.46, e.across ? 0 : o, e.across ? [0.52, 0.46, 0.56] : [0.56, 0.46, 0.52], hide.map(v => v * (1 + ((r + (s > 0)) % 2) * 0.16)), CLS.SOIL); })),
    ...[1, 2, 3].map(r => solid('rockC', e.across ? 0 : 0.27, r * 0.46, e.across ? 0.27 : 0, [0.12, 0.12, 0.12], [0.96, 0.78, 0.42], CLS.METAL)), solid('block', 0, 1.88, 0, [w, 0.14, d * 1.3], [0.66, 0.48, 0.38], CLS.WOOD), ...((e.x + e.y) % 6 ? [] : [solid('block', e.across ? 0.1 : 0.3, 0.92, e.across ? 0.3 : 0.1, e.across ? [0.34, 0.2, 0.05] : [0.05, 0.2, 0.34], [0.98, 0.94, 0.86], CLS.SNOW)])], tall: 2.1 }; },
  // What is left of a night twelve years old, tucked in on every side, with its stars.
  nightfall: (library, e) => { const deep = [0.2, 0.24, 0.46], n = 4; return { parts: [...[...Array(n).keys()].map(i => { const o = (i - (n - 1) / 2) * 0.26, z = (i % 2 ? 1 : -1) * 0.07; return solid('block', e.across ? o : z, 0, e.across ? z : o, e.across ? [0.28, 2.2 - (i % 2) * 0.06, 0.16] : [0.16, 2.2 - (i % 2) * 0.06, 0.28], deep.map(v => v * (i % 2 ? 1.32 : 0.95)), CLS.SOIL); }), solid('block', 0, 2.16, 0, e.across ? [1.04, 0.12, 0.34] : [0.34, 0.12, 1.04], [0.94, 0.78, 0.46], CLS.METAL),
    ...[0, 1, 2].map(i => { const o = (jag(e, i) - 0.45) * 0.8; return shining('crystal', e.across ? o : 0.18, 0.4 + jag(e, i + 4) * 1.5, e.across ? 0.18 : o, [0.12, 0.14, 0.12], i ? [0.9, 0.94, 1] : [1, 0.9, 0.6]); })], tall: 2.3, light: (e.x + e.y) % 3 ? null : { color: [0.6, 0.7, 1.4], radius: 2.6, height: 1.2 } }; },
  // A floor that is being taken back: board after board rises, turns over, and goes off to
  // be stacked somewhere tidy. One or two have not quite decided.
  takenback: (library, e) => { const [w, d] = e.across ? [0.92, 0.3] : [0.3, 0.92], wood = [[0.82, 0.54, 0.32], [0.68, 0.42, 0.26], [0.9, 0.66, 0.4]]; return { parts: [...[0, 1, 2, 3, 4].map(i => { const o = (i - 2) * 0.19 + (jag(e, i) - 0.5) * 0.12, y = 0.06 + i * 0.4 + jag(e, i + 2) * 0.16; return { ...solid('block', e.across ? 0 : o, y, e.across ? o : 0, [w * (0.96 - i * 0.07), 0.1, d * (0.96 - i * 0.07)], wood[(e.x + e.y + i) % 3], CLS.WOOD), yaw: (jag(e, i + 4) - 0.5) * (0.3 + i * 0.3) }; }),
    ...((e.x + e.y) % 3 ? [] : [shining('rockC', 0, 2.1, 0, [0.14, 0.14, 0.14], [1, 0.86, 0.5]), shining('block', e.across ? 0.16 : 0, 2.16, e.across ? 0 : 0.16, e.across ? [0.3, 0.05, 0.05] : [0.05, 0.05, 0.3], [1, 0.86, 0.5])])], tall: 2.2 }; },
  // A goods basket on its rope: wicker, a rim, and a handle one can hold.
  basket: (library, e) => ({ parts: [solid('pillar', 0, 0.06, 0, [0.96, 0.16, 0.9], [0.5, 0.34, 0.2], CLS.WOOD), ...[0, 1, 2].map(i => solid('pillar', 0, 0.2 + i * 0.17, 0, [1.02 + (i % 2) * 0.06, 0.16, 0.96], [0.72 - (i % 2) * 0.12, 0.5 - (i % 2) * 0.08, 0.3], CLS.WOOD)), solid('pillar', 0, 0.7, 0, [1.12, 0.09, 1.04], [0.86, 0.62, 0.38], CLS.WOOD), ...[-1, 1].map(s => solid('block', s * 0.42, 0.7, 0, [0.06, 1.5, 0.06], [0.88, 0.82, 0.66], CLS.SOIL)), solid('block', jag(e, 1) * 0.3 - 0.15, 0.62, 0.1, [0.4, 0.3, 0.34], [0.84, 0.4, 0.42], CLS.SOIL)], tall: 2.1 }),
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

// A cupboard whose back is another room: two leaves open on coats, and a light behind.
const closetLook = entity => {
  const paint = entity.tint || [0.9, 0.6, 0.5], wood = [0.94, 0.86, 0.78];
  return {
    parts: [solid('block', 0, 0, -0.22, [1.5, 2.2, 0.12], wood.map(v => v * 0.7), CLS.WOOD), ...[-1, 1].flatMap(s => [solid('block', s * 0.72, 0, 0, [0.12, 2.2, 0.55], wood, CLS.WOOD), { ...solid('block', s * 0.98, 0.1, 0.34, [0.6, 1.95, 0.08], paint, CLS.WOOD), yaw: s * 0.7 }, solid('rockC', s * 0.86, 1, 0.5, [0.1, 0.1, 0.1], [1, 0.84, 0.44], CLS.METAL)]),
      solid('block', 0, 2.15, 0, [1.66, 0.16, 0.7], wood, CLS.WOOD), solid('block', 0, 0, 0.05, [1.56, 0.12, 0.66], wood.map(v => v * 0.85), CLS.WOOD), shining('block', 0, 0.12, -0.12, [0.5, 1.9, 0.05], [1, 0.88, 0.6]), ...[[-0.46, 0.4, 0.62], [0.44, 0.62, 0.46], [-0.24, 0.5, 0.86]].map(([dx, g, b], i) => solid('block', dx, 0.62, -0.04, [0.24, 1.2, 0.26], [0.4 + i * 0.16, g, b], CLS.SOIL)), solid('block', 0, 1.88, 0, [1.4, 0.06, 0.06], [1, 0.84, 0.44], CLS.METAL)],
    tall: 2.3, mark: '>', light: { color: [1.5, 1.2, 0.7], radius: 3, height: 1.2 },
  };
};

// A pneumatic tube, wide enough for a file, or for somebody in a hurry.
const tubeLook = entity => {
  const glass = entity.tint || [0.7, 0.86, 1], brass = [0.92, 0.7, 0.34];
  return {
    parts: [solid('pillar', 0, 0, 0, [1.36, 0.22, 1.1], [0.36, 0.3, 0.44], CLS.STONE), solid('pillar', 0, 0.2, 0, [1.14, 0.18, 0.94], brass, CLS.METAL), ...[-1, 1].map(s => solid('pillar', s * 0.46, 0.36, 0, [0.12, 1.84, 0.12], glass, CLS.CRYSTAL)), solid('block', 0, 0.36, -0.34, [0.94, 1.84, 0.06], glass.map(v => v * 0.45), CLS.CRYSTAL), shining('block', -0.28, 0.6, 0.06, [0.07, 1.3, 0.04], [1, 1, 1]),
      solid('pillar', 0, 2.1, 0, [1.18, 0.22, 0.98], brass, CLS.METAL), solid('pillar', 0, 2.3, 0, [0.84, 0.5, 0.7], brass.map(v => v * 0.8), CLS.METAL), ...[0, 1, 2].map(i => ({ ...shining('block', 0.02, 0.56 + i * 0.46, -0.1, [0.36, 0.26, 0.12], i % 2 ? [1, 0.94, 0.78] : [1, 0.8, 0.44]), bob: true })), solid('rockC', 0.5, 1.05, 0.32, [0.2, 0.2, 0.16], [0.86, 0.3, 0.3], CLS.METAL)],
    tall: 2.4, mark: '>', light: { color: glass.map(v => v * 1.5), radius: 3.2, height: 1.2 },
  };
};

// A dumb waiter, padded: a hatch, a rope, and a cushion where the soup used to go.
const dumbwaiterLook = entity => {
  const lamp = entity.tint || [1, 0.82, 0.5], wood = [0.64, 0.44, 0.34], pad = [0.76, 0.46, 0.52];
  return {
    parts: [solid('block', 0, 0, -0.5, [1.7, 2.1, 0.16], wood, CLS.WOOD), ...[-1, 1].map(s => solid('block', s * 0.78, 0, -0.1, [0.18, 2.1, 0.8], wood.map(v => v * 1.2), CLS.WOOD)), solid('block', 0, 2.02, -0.1, [1.8, 0.2, 0.92], wood.map(v => v * 1.4), CLS.WOOD), solid('block', 0, 0, -0.1, [1.5, 0.22, 0.8], wood.map(v => v * 0.8), CLS.WOOD),
      ...[0, 1, 2].flatMap(r => [-0.4, 0, 0.4].map((x, i) => solid('rockC', x, 0.5 + r * 0.44, -0.38, [0.46, 0.44, 0.2], pad.map(v => v * (0.9 + ((r + i) % 2) * 0.2)), CLS.SOIL))), solid('rockC', 0, 0.22, -0.06, [1.2, 0.36, 0.66], [0.62, 0.72, 0.92], CLS.SOIL), ...[-0.52, 0.52].map(x => solid('rockC', x, 0.3, 0.16, [0.16, 0.16, 0.16], [0.96, 0.78, 0.42], CLS.SOIL)),
      solid('pillar', 0.52, 0.24, 0.26, [0.07, 1.8, 0.07], [0.94, 0.88, 0.74], CLS.SOIL), solid('rockC', 0.52, 0.8, 0.26, [0.2, 0.26, 0.2], [0.8, 0.36, 0.36], CLS.SOIL), shining('rockC', 0, 1.72, 0.2, [0.26, 0.26, 0.26], lamp), solid('block', -0.3, 2.2, 0.1, [0.5, 0.3, 0.06], [0.98, 0.94, 0.86], CLS.SNOW)],
    tall: 2.3, mark: '>', light: { color: lamp.map(v => v * 1.6), radius: 3.2, height: 1.3 },
  };
};

// A slide made of sheets, held by two pegs and by common consent.
const pillowslideLook = entity => {
  const lamp = entity.tint || [1, 0.86, 0.7], cloth = [0.96, 0.93, 0.9], trim = [0.62, 0.7, 0.92];
  return {
    parts: [...[0, 1, 2, 3, 4, 5].map(i => solid('block', 0, 0.06 + i * i * 0.052, 0.62 - i * 0.26, [1.2, 0.14, 0.34], (i % 2 ? cloth : trim).map(v => v * 0.98), CLS.SOIL)), ...[-1, 1].flatMap(s => [0, 1, 2, 3, 4].map(i => solid('rockC', s * 0.66, 0.06 + i * i * 0.06, 0.56 - i * 0.28, [0.34, 0.4, 0.42], cloth.map(v => v * (0.9 + (i % 2) * 0.1)), CLS.SOIL))),
      ...[-1, 1].flatMap(s => [solid('pillar', s * 0.72, 0, -0.8, [0.14, 2.1, 0.14], [0.74, 0.54, 0.42], CLS.WOOD), solid('rockC', s * 0.72, 2.04, -0.8, [0.28, 0.28, 0.28], [0.92, 0.6, 0.62], CLS.WOOD)]), ...[-2, -1, 0, 1, 2].map(i => solid('block', i * 0.28, 1.9 - (4 - i * i) * 0.05, -0.8, [0.27, 0.3, 0.1], (i % 2 ? trim : cloth), CLS.SOIL)), solid('rockC', 0, 0, 1, [1.3, 0.4, 0.6], cloth, CLS.SNOW),
      ...[0, 1, 2].map(i => ({ ...shining('crystal', (i - 1) * 0.42, 1.2 + (i % 2) * 0.24, -0.5, [0.18, 0.2, 0.14], lamp), bob: true }))],
    tall: 2.3, mark: '>', light: { color: lamp.map(v => v * 1.6), radius: 3.6, height: 1.2 },
  };
};

// A slide for luggage: two rails, polished planks, and nobody at the bottom to say stop.
const chuteLook = entity => {
  const lamp = entity.tint || [1, 0.78, 0.4], iron = [0.4, 0.44, 0.52], plank = [0.7, 0.48, 0.3];
  return {
    parts: [solid('block', 0, 0, 0, [1.7, 0.2, 1.5], iron, CLS.METAL), solid('block', 0, 0.18, -0.05, [1.3, 0.06, 1.2], [0.1, 0.08, 0.12], CLS.SOIL), ...[0, 1, 2, 3].map(i => solid('block', 0, 0.2 + i * 0.26, -0.1 - i * 0.24, [1.3, 0.1, 0.4], plank.map(v => v * (0.9 + (i % 2) * 0.24)), CLS.WOOD)),
      ...[-1, 1].flatMap(s => [0, 1, 2, 3].map(i => solid('block', s * 0.72, 0.18 + i * 0.26, -0.1 - i * 0.24, [0.14, 0.42, 0.42], iron.map(v => v * (1.1 + (i % 2) * 0.2)), CLS.METAL))), ...[-1, 1].map(s => solid('pillar', s * 0.72, 0, -0.86, [0.16, 2, 0.16], iron, CLS.METAL)), solid('block', 0, 1.8, -0.86, [1.7, 0.4, 0.14], [0.24, 0.36, 0.56], CLS.METAL), ...[-0.36, 0, 0.36].map(x => solid('block', x, 1.9, -0.77, [0.2, 0.2, 0.04], [0.98, 0.94, 0.82], CLS.SNOW)),
      ...[0, 1, 2].map(i => ({ ...shining('crystal', 0, 0.42 + i * 0.27, 0.12 - i * 0.24, [0.36, 0.14, 0.24], lamp), bob: true })), solid('block', 0.94, 0, 0.3, [0.5, 0.42, 0.36], [0.62, 0.32, 0.24], CLS.WOOD), solid('block', 0.94, 0.42, 0.3, [0.2, 0.07, 0.07], [0.94, 0.74, 0.38], CLS.METAL)],
    tall: 2.2, mark: '>', light: { color: lamp.map(v => v * 1.6), radius: 3.2, height: 1.2 },
  };
};

// The handcar: a platform, four wheels, and a beam that two people push down in turn.
const handcarLook = entity => {
  const lamp = entity.tint || [1, 0.8, 0.44], iron = [0.42, 0.46, 0.54], red = [0.82, 0.28, 0.24], plank = [0.72, 0.5, 0.32];
  return {
    parts: [...[-1, 1].flatMap(s => [solid('block', 0, 0.04, s * 0.5, [2.4, 0.08, 0.14], [0.76, 0.8, 0.88], CLS.METAL), ...[-0.55, 0.55].map(x => solid('rockC', x, 0.06, s * 0.56, [0.52, 0.52, 0.16], red, CLS.METAL))]), solid('block', 0, 0.42, 0, [1.8, 0.14, 1.16], plank, CLS.WOOD), ...[-0.6, -0.2, 0.2, 0.6].map((x, i) => solid('block', x, 0.55, 0, [0.36, 0.04, 1.12], plank.map(v => v * (1.05 + (i % 2) * 0.16)), CLS.WOOD)),
      ...[-1, 1].map(s => solid('block', s * 0.12, 0.56, 0, [0.12, 0.76, 0.2], iron, CLS.METAL)), ...[-3, -2, -1, 0, 1, 2, 3].map(i => solid('block', i * 0.22, 1.28 + i * 0.05, 0, [0.24, 0.12, 0.14], iron.map(v => v * 1.4), CLS.METAL)), ...[-1, 1].flatMap(s => [solid('pillar', s * 0.72, 1.26 + s * 0.16, 0, [0.1, 0.26, 0.1], [0.94, 0.74, 0.38], CLS.METAL), solid('block', s * 0.72, 1.46 + s * 0.16, 0, [0.12, 0.12, 0.76], plank.map(v => v * 1.3), CLS.WOOD)]),
      solid('block', 0.72, 0.58, 0.42, [0.26, 0.3, 0.24], [0.94, 0.74, 0.38], CLS.METAL), shining('rockC', 0.86, 0.6, 0.44, [0.24, 0.26, 0.24], lamp), solid('block', -0.56, 0.58, 0.3, [0.5, 0.3, 0.34], [0.36, 0.46, 0.62], CLS.WOOD)],
    tall: 1.9, mark: '>', light: { color: lamp.map(v => v * 1.6), radius: 3.6, height: 1.1 },
  };
};

// A travelling trunk set on end, its lid open: one goes in with the linen.
const trunkLook = entity => {
  const leather = entity.tint || [0.62, 0.38, 0.26], brass = [0.92, 0.72, 0.36], own = v => leather.map(c => Math.min(1, c * v));
  return {
    parts: [solid('block', 0, 0, -0.16, [1.7, 0.86, 1], own(0.9), CLS.WOOD), solid('block', 0, 0.8, -0.16, [1.52, 0.08, 0.84], [0.16, 0.09, 0.12], CLS.SOIL), shining('block', 0, 0.86, -0.14, [1.2, 0.05, 0.56], [1, 0.86, 0.54]),
      ...[0, 1, 2, 3].map(i => solid('pillar', 0, 0.86 + i * 0.3, -0.72 - (i % 3 ? 0.1 : 0), [1.7, 0.34, 0.24], own(1 + (i % 2) * 0.16), CLS.WOOD)), ...[-0.62, 0.62].flatMap(x => [solid('block', x, 0, 0.36, [0.14, 0.88, 0.06], brass, CLS.METAL), solid('block', x, 0.86, -0.56, [0.14, 1.2, 0.06], brass, CLS.METAL)]), solid('block', 0, 0.42, 0.38, [0.32, 0.34, 0.06], brass, CLS.METAL), solid('block', 0, 0.48, 0.42, [0.07, 0.16, 0.03], [0.16, 0.09, 0.1], CLS.METAL),
      solid('block', -0.36, 0.66, 0.38, [0.3, 0.3, 0.07], [0.95, 0.92, 0.86], CLS.SNOW), solid('block', 0.34, 0.6, 0.38, [0.24, 0.36, 0.07], own(1.5), CLS.SOIL), ...[0, 1, 2].map(i => ({ ...shining('rockC', i * 0.36 - 0.36, 1.1 + i % 2 * 0.3, -0.1, [0.12, 0.12, 0.1], i % 2 ? [1, 0.96, 0.8] : own(1.6)), bob: true }))],
    tall: 2.1, mark: '>', light: { color: [1.6, 1.2, 0.66], radius: 3.2, height: 1.2 },
  };
};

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
  // The country that keeps everything: preserves with their cloth hats, a sheet over something,
  // parcels in ribbons, the dressmaker's shears, a nailed skylight, place cards and chairs,
  // chalk marks on the floor, an old phonograph, and the knife still in its case.
  jampot: (on, tint) => ({ tall: 1.5, parts: [solid('block', 0, 0, 0, [0.9, 0.1, 0.7], [0.66, 0.44, 0.3], CLS.WOOD), solid('pillar', 0, 0.1, 0, [0.68, 0.72, 0.62], tint, CLS.CRYSTAL), solid('block', 0, 0.3, 0.32, [0.42, 0.3, 0.05], [0.98, 0.95, 0.86], CLS.SNOW), solid('block', 0, 0.42, 0.36, [0.28, 0.04, 0.02], [0.42, 0.3, 0.36], CLS.SOIL),
    ...(on ? [solid('pillar', 0, 0.82, 0, [0.5, 0.05, 0.46], tint.map(v => v * 0.55), CLS.SOIL), solid('block', 0.16, 0.8, 0.06, [0.06, 0.5, 0.06], [0.86, 0.88, 0.96], CLS.METAL), solid('cap', -0.5, 0.1, 0.24, [0.5, 0.18, 0.5], [0.95, 0.48, 0.58], CLS.SOIL)] : [solid('pillar', 0, 0.82, 0, [0.54, 0.1, 0.5], [0.85, 0.82, 0.76], CLS.METAL), solid('cap', 0, 0.88, 0, [0.82, 0.3, 0.76], [0.95, 0.48, 0.58], CLS.SOIL), solid('pillar', 0, 0.9, 0, [0.62, 0.05, 0.58], [0.98, 0.92, 0.8], CLS.SOIL)])] }),
  dustsheet: (on, tint) => ({ tall: 1.9, parts: on
    // Pulled: a red armchair brand new, gleaming, and the sheet in a heap beside it.
    ? [solid('block', -0.1, 0, 0, [0.82, 0.46, 0.66], [0.78, 0.22, 0.34], CLS.SOIL), solid('block', -0.1, 0.44, -0.26, [0.82, 0.86, 0.18], [0.86, 0.28, 0.4], CLS.SOIL), solid('rockC', -0.1, 1.24, -0.26, [0.82, 0.24, 0.24], [0.9, 0.34, 0.46], CLS.SOIL), ...[-1, 1].map(k => solid('rockC', -0.1 + k * 0.46, 0.44, 0.04, [0.22, 0.34, 0.62], [0.9, 0.34, 0.46], CLS.SOIL)), solid('rockC', -0.1, 0.46, 0.06, [0.6, 0.18, 0.5], [1, 0.82, 0.42], CLS.SOIL), shining('rockC', 0.14, 1.0, -0.14, [0.1, 0.14, 0.05], [1, 0.97, 0.8]), shining('rockC', -0.38, 1.5, -0.1, [0.07, 0.09, 0.05], [1, 0.95, 0.75]), solid('rockC', 0.6, 0, 0.3, [0.52, 0.28, 0.44], tint, CLS.SOIL), solid('rockC', 0.44, 0.18, 0.34, [0.3, 0.16, 0.28], tint.map(v => v * 0.86), CLS.SOIL)]
    // Covered: the shape of an armchair under cloth, deep folds down to the floor, two feet showing and a price tag.
    : [solid('rockC', 0, 0.3, -0.06, [1.04, 0.62, 0.74], tint, CLS.SOIL), solid('rockC', -0.08, 0.72, -0.2, [0.84, 0.72, 0.42], tint, CLS.SOIL), solid('rockC', -0.08, 1.24, -0.2, [0.56, 0.3, 0.34], tint, CLS.SOIL), ...[-1, 1].map(k => solid('rockC', k * 0.46, 0.5, 0.08, [0.34, 0.4, 0.6], tint, CLS.SOIL)),
      ...[0, 1, 2, 3, 4, 5, 6].map(i => solid('block', -0.54 + i * 0.18, 0.04 + (i % 2) * 0.05, 0.3 + (i % 2) * 0.06, [0.17, 0.5 - (i % 3) * 0.05, 0.12], tint.map(v => v * (i % 2 ? 0.68 : 0.98)), CLS.SOIL)), ...[-0.46, 0.46].map(x => solid('block', x, 0, 0.36, [0.12, 0.12, 0.12], [0.56, 0.34, 0.2], CLS.WOOD)), solid('block', 0.3, 0.46, 0.45, [0.2, 0.16, 0.03], [0.95, 0.3, 0.44], CLS.SOIL)] }),
  giftbox: (on, tint) => ({ tall: 1.3, parts: [solid('block', 0, 0, 0, [0.82, 0.52, 0.66], tint, CLS.SOIL), solid('block', 0, 0, 0.34, [0.13, 0.52, 0.03], [1, 0.92, 0.6], CLS.SOIL),
    ...(on ? [solid('block', -0.5, 0, 0.28, [0.6, 0.12, 0.5], tint.map(v => v * 1.1), CLS.SOIL), shining('rockC', 0.02, 0.5, 0.04, [0.2, 0.14, 0.18], [1, 0.9, 0.5]), solid('rockC', 0.2, 0.52, -0.1, [0.4, 0.16, 0.34], [0.98, 0.96, 0.92], CLS.SNOW)]
      : [solid('block', 0, 0.52, 0, [0.9, 0.14, 0.74], tint.map(v => Math.min(1, v * 1.12)), CLS.SOIL), solid('block', 0, 0.66, 0, [0.13, 0.03, 0.74], [1, 0.92, 0.6], CLS.SOIL), ...[-1, 1].map(s => solid('rockC', s * 0.17, 0.7, 0, [0.3, 0.22, 0.2], [1, 0.9, 0.55], CLS.SOIL)), solid('rockC', 0, 0.72, 0.04, [0.14, 0.13, 0.13], [0.92, 0.66, 0.3], CLS.SOIL)])] }),
  dressshears: (on, tint) => ({ tall: 1.7, parts: [solid('block', 0, 0, -0.1, [1.0, 0.56, 0.6], [0.62, 0.42, 0.28], CLS.WOOD), solid('block', 0, 0.54, -0.1, [1.12, 0.08, 0.7], [0.84, 0.6, 0.38], CLS.WOOD), solid('block', 0, 0.62, -0.1, [0.9, 0.04, 0.5], [0.66, 0.24, 0.34], CLS.SOIL),
    ...(on ? [] : [-1, 1].flatMap(s => [solid('block', s * 0.08, 0.66, 0, [0.1, 0.82, 0.08], tint, CLS.METAL), solid('crystal', s * 0.11, 1.4, 0, [0.09, 0.26, 0.06], tint, CLS.METAL), solid('pillar', s * 0.2, 0.66, 0.02, [0.28, 0.08, 0.22], [0.96, 0.76, 0.36], CLS.METAL)])), solid('rockC', 0.4, 0.66, 0.08, [0.2, 0.12, 0.18], [1, 0.82, 0.3], CLS.SOIL)] }),
  skylight: (on, tint) => ({ tall: 2.2, parts: [...[-0.5, 0.5].map(x => solid('block', x, 0, -0.2, [0.12, 2.0, 0.14], [0.56, 0.38, 0.26], CLS.WOOD)), ...[0.6, 1.94].map(y => solid('block', 0, y, -0.2, [1.12, 0.12, 0.14], [0.66, 0.46, 0.3], CLS.WOOD)),
    ...(on ? [shining('block', 0, 0.72, -0.24, [0.88, 1.2, 0.04], tint), solid('block', -0.66, 0.66, 0.02, [0.12, 1.26, 0.5], [0.66, 0.46, 0.3], CLS.WOOD), shining('rockC', 0.2, 1.5, -0.16, [0.3, 0.16, 0.04], [1, 1, 1])] : [solid('block', 0, 0.72, -0.2, [0.9, 1.22, 0.08], [0.44, 0.3, 0.22], CLS.WOOD), ...[0.95, 1.35, 1.7].map((y, i) => solid('block', 0, y, -0.13, [1.0 - (i % 2) * 0.1, 0.12, 0.05], [0.72, 0.52, 0.34], CLS.WOOD)), solid('rockC', 0.34, 0.96, -0.08, [0.09, 0.09, 0.06], [0.8, 0.82, 0.9], CLS.METAL)])] }),
  placecard: (on, tint) => ({ tall: 1.2, parts: [solid('pillar', 0, 0, 0, [0.16, 0.52, 0.16], [0.66, 0.44, 0.3], CLS.WOOD), solid('pillar', 0, 0.52, 0, [0.8, 0.07, 0.7], [0.96, 0.94, 0.9], CLS.SNOW), ...(on ? [] : [solid('block', 0, 0.59, 0, [0.56, 0.36, 0.07], tint, CLS.SNOW), solid('block', 0, 0.74, 0.045, [0.38, 0.05, 0.02], [0.4, 0.24, 0.5], CLS.SOIL), solid('block', -0.06, 0.66, 0.045, [0.26, 0.03, 0.02], [0.4, 0.24, 0.5], CLS.SOIL)]), solid('rockC', 0.28, 0.59, 0.18, [0.14, 0.12, 0.14], [0.95, 0.5, 0.62], CLS.SOIL)] }),
  dinnerchair: (on, tint) => ({ tall: 1.8, parts: [...[-0.3, 0.3].flatMap(x => [-0.24, 0.24].map(z => solid('block', x, 0, z, [0.1, 0.5, 0.1], [0.54, 0.36, 0.24], CLS.WOOD))), solid('block', 0, 0.48, 0, [0.76, 0.1, 0.62], [0.82, 0.3, 0.4], CLS.SOIL), ...[-0.32, 0.32].map(x => solid('block', x, 0.58, -0.25, [0.1, 0.9, 0.1], [0.62, 0.42, 0.28], CLS.WOOD)), solid('block', 0, 1.14, -0.25, [0.62, 0.3, 0.08], tint.map(v => v * 0.8), CLS.WOOD), solid('rockC', 0, 1.44, -0.25, [0.4, 0.14, 0.1], [0.96, 0.76, 0.36], CLS.WOOD),
    ...(on ? [solid('block', 0, 0.62, 0.12, [0.34, 0.2, 0.05], [0.98, 0.95, 0.9], CLS.SNOW), shining('rockC', 0, 1.2, -0.16, [0.14, 0.14, 0.06], [1, 0.82, 0.4])] : [])] }),
  dancemark: (on, tint) => ({ tall: 0.3, parts: [...[-1, 1].flatMap(s => [(on ? shining : solid)('rockC', s * 0.22, 0.01, s * 0.1, [0.26, 0.05, 0.46], tint, CLS.SNOW), (on ? shining : solid)('rockC', s * 0.22, 0.012, s * 0.1 - 0.3, [0.18, 0.045, 0.18], tint, CLS.SNOW)]), ...Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2; return solid('rockC', Math.cos(a) * 0.58, 0.01, Math.sin(a) * 0.52, [0.09, 0.035, 0.09], tint.map(v => v * 0.8), CLS.SNOW); })] }),
  gramophone: (on, tint) => ({ tall: 2.1, parts: [solid('block', 0, 0, 0, [1.0, 0.62, 0.8], [0.56, 0.36, 0.26], CLS.WOOD), solid('block', 0, 0.6, 0, [1.12, 0.08, 0.9], [0.76, 0.52, 0.32], CLS.WOOD), solid('disc', -0.12, 0.69, 0.06, [0.62, 1, 0.6], [0.14, 0.12, 0.16], CLS.METAL), solid('disc', -0.12, 0.7, 0.06, [0.2, 1, 0.19], [0.86, 0.34, 0.4], CLS.SOIL), solid('block', 0.26, 0.66, -0.16, [0.09, 0.62, 0.09], tint.map(v => v * 0.7), CLS.METAL),
    solid('pillar', 0.28, 1.2, -0.08, [0.28, 0.28, 0.28], tint.map(v => v * 0.8), CLS.METAL), solid('pillar', 0.3, 1.42, 0.02, [0.54, 0.22, 0.5], tint.map(v => v * 0.92), CLS.METAL), solid('cap', 0.32, 1.6, 0.1, [0.92, 0.36, 0.84], tint, CLS.METAL), solid('disc', 0.32, 1.9, 0.14, [0.66, 1, 0.6], [0.3, 0.2, 0.18], CLS.SOIL), ...(on ? [[-0.4, 1.5], [-0.2, 1.86], [0.82, 1.74]].map(([x, y]) => shining('rockC', x, y, 0.1, [0.14, 0.12, 0.06], [1, 0.9, 0.55])) : [])] }),
  cakeknife: (on, tint) => ({ tall: 1.5, parts: [solid('block', 0, 0, 0, [0.9, 0.52, 0.6], [0.96, 0.92, 0.86], CLS.SOIL), solid('block', 0, 0.5, 0, [1.0, 0.07, 0.7], [0.98, 0.96, 0.92], CLS.SNOW), solid('block', 0, 0.57, 0, [0.86, 0.1, 0.36], [0.44, 0.2, 0.34], CLS.SOIL),
    ...(on ? [solid('block', 0.1, 0.57, 0.28, [0.56, 0.04, 0.12], tint, CLS.METAL), shining('rockC', 0.42, 0.66, 0.3, [0.07, 0.07, 0.05], [1, 1, 1])] : [solid('block', 0.1, 0.67, 0, [0.6, 0.06, 0.16], tint, CLS.METAL), solid('block', -0.3, 0.67, 0, [0.22, 0.11, 0.13], [0.96, 0.76, 0.36], CLS.METAL), solid('rockC', -0.16, 0.74, 0.04, [0.16, 0.14, 0.1], [0.96, 0.5, 0.62], CLS.SOIL)])] }),
  // The bakehouse that undoes itself: a shop bell, a crank, a sack and its quern, a pail on the
  // well, a brazier, the long peel on its nail, the bellows of the proving room.
  shopbell: (on, tint) => ({ tall: 2, parts: [solid('block', 0, 0, -0.1, [1, 0.12, 0.6], [0.6, 0.4, 0.26], CLS.WOOD), ...[-0.42, 0.42].map(x => solid('block', x, 0, -0.14, [0.13, 1.8, 0.13], [0.66, 0.44, 0.28], CLS.WOOD)), solid('block', 0, 1.78, -0.14, [1.06, 0.14, 0.16], [0.76, 0.52, 0.32], CLS.WOOD),
    solid('pillar', 0, 1.56, 0.02, [0.1, 0.24, 0.1], [0.34, 0.26, 0.24], CLS.METAL), { ...solid('cap', on ? 0.16 : 0, 1.14, 0.02, [0.62, 0.52, 0.62], tint, CLS.METAL) }, solid('rockC', on ? 0.16 : 0, 1.0, 0.02, [0.16, 0.18, 0.16], [0.5, 0.34, 0.2], CLS.METAL), ...(on ? [-1, 1].map(s => shining('block', s * 0.52 + 0.1, 1.4, 0.06, [0.07, 0.26, 0.05], [1, 0.9, 0.5])) : [])] }),
  crank: (on, tint) => ({ tall: 1.6, parts: [solid('block', 0, 0, 0, [0.7, 0.9, 0.5], [0.66, 0.46, 0.3], CLS.WOOD), solid('pillar', 0, 0.86, 0, [0.56, 0.18, 0.5], [0.46, 0.44, 0.5], CLS.METAL), ...[0, 1, 2, 3, 4, 5].map(i => { const a = i / 6 * Math.PI * 2 + (on ? 0.5 : 0); return solid('rockC', Math.cos(a) * 0.3, 1.12 + Math.sin(a) * 0.3, 0.3, [0.14, 0.14, 0.12], tint, CLS.METAL); }),
    solid('block', on ? 0.34 : 0, on ? 1.12 : 1.4, 0.36, on ? [0.5, 0.09, 0.09] : [0.09, 0.5, 0.09], tint.map(v => v * 0.8), CLS.METAL), shining('rockC', on ? 0.6 : 0, on ? 1.12 : 1.66, 0.38, [0.18, 0.18, 0.14], on ? [0.5, 1, 0.66] : [1, 0.66, 0.3])] }),
  // A nest in the straw with a hen on it: she fidgets while it is cold, and settles once it has what it asked for.
  nest: (on, tint) => ({ tall: 1.5, parts: [...[[-0.42, 0], [0.42, 0], [-0.24, 0.3], [0.24, 0.3], [-0.24, -0.3], [0.24, -0.3], [0, 0.38], [0, -0.38]].map(([x, z], i) => solid('rockC', x, 0, z, [0.42, 0.24 + (i % 3) * 0.05, 0.36], [0.96 - (i % 2) * 0.14, 0.78 - (i % 2) * 0.14, 0.34], CLS.SOIL)),
    solid('ball', 0, on ? 0.16 : 0.32, -0.04, [0.66, 0.52, 0.6], on ? [0.94, 0.66, 0.36] : [0.82, 0.46, 0.28], CLS.SOIL), solid('ball', 0.06, on ? 0.56 : 0.76, 0.16, [0.32, 0.32, 0.3], [0.96, 0.74, 0.46], CLS.SOIL), solid('block', 0.08, on ? 0.66 : 0.86, 0.34, [0.08, 0.08, 0.16], [1, 0.8, 0.22], CLS.METAL),
    solid('ball', 0.06, on ? 0.84 : 1.04, 0.14, [0.1, 0.16, 0.18], [0.92, 0.24, 0.2], CLS.SOIL), solid('ball', -0.02, on ? 0.42 : 0.58, -0.36, [0.26, 0.4, 0.22], [0.6, 0.28, 0.18], CLS.SOIL),
    ...(on ? [shining('ball', -0.3, 0.2, 0.3, [0.2, 0.22, 0.2], tint)] : [solid('ball', -0.34, 0.2, 0.34, [0.18, 0.24, 0.18], [0.96, 0.94, 0.88], CLS.SNOW)])] }),
  // An egg on its cushion, striped; the right one is found by its warmth, and lets the light through.
  egg: (on, tint) => ({ tall: 1.5, parts: [solid('pillar', 0, 0, 0, [0.62, 0.16, 0.56], [0.55, 0.36, 0.2], CLS.WOOD), solid('ball', 0, 0.14, 0, [0.66, 0.24, 0.6], [0.3, 0.56, 0.58], CLS.SOIL),
    solid('ball', 0, 0.3, 0, [0.52, 0.56, 0.5], tint, CLS.SNOW), solid('ball', 0, 0.52, 0, [0.42, 0.56, 0.4], tint, CLS.SNOW), solid('block', 0, 0.52, 0.22, [0.44, 0.07, 0.03], [0.86, 0.42, 0.36], CLS.SOIL),
    ...(on ? [shining('block', -0.06, 0.74, 0.21, [0.05, 0.2, 0.03], [1, 0.82, 0.3]), shining('block', 0.02, 0.66, 0.23, [0.05, 0.16, 0.03], [1, 0.82, 0.3]), shining('block', 0.09, 0.78, 0.2, [0.05, 0.14, 0.03], [1, 0.82, 0.3])] : [solid('ball', -0.1, 0.86, 0.14, [0.09, 0.13, 0.07], [1, 1, 1], CLS.SNOW)])] }),
  // A window with its shutters: flapping open while untouched, drawn to once set.
  window: (on, tint) => ({ tall: 2.1, parts: [solid('block', 0, 0.3, -0.1, [0.82, 1.3, 0.16], [0.95, 0.9, 0.8], CLS.WOOD), shining('block', 0, 0.44, 0, [0.6, 1.02, 0.04], on ? [0.3, 0.34, 0.5] : [0.62, 0.84, 1]), solid('block', 0, 0.44, 0.04, [0.06, 1.02, 0.04], [0.95, 0.9, 0.8], CLS.WOOD),
    solid('block', 0, 0.92, 0.04, [0.6, 0.06, 0.04], [0.95, 0.9, 0.8], CLS.WOOD), ...[-1, 1].flatMap(side => on ? [solid('block', side * 0.17, 0.44, 0.1, [0.32, 1.02, 0.07], tint, CLS.WOOD), ...[0.62, 0.9, 1.18].map(y => solid('block', side * 0.17, y, 0.15, [0.24, 0.06, 0.03], tint.map(v => v * 0.68), CLS.WOOD))]
      : [solid('block', side * 0.55, 0.4, 0.16, [0.22, 1.08, 0.3], tint, CLS.WOOD), ...[0.6, 0.9, 1.2].map(y => solid('block', side * 0.55, y, 0.33, [0.16, 0.06, 0.03], tint.map(v => v * 0.68), CLS.WOOD))])] }),
  // Washing: heaped on the ground, or pegged up on its line.
  linen: (on, tint) => ({ tall: 2.1, parts: [...[-0.55, 0.55].map(x => solid('block', x, 0, -0.05, [0.1, 1.75, 0.1], [0.6, 0.42, 0.28], CLS.WOOD)), solid('block', 0, 1.66, -0.05, [1.18, 0.05, 0.05], [0.95, 0.92, 0.82], CLS.SOIL),
    ...(on ? [solid('block', 0, 0.62, 0, [0.82, 1.02, 0.07], tint, CLS.SNOW), solid('block', 0, 0.62, 0.05, [0.82, 0.1, 0.03], tint.map(v => v * 0.74), CLS.SOIL), ...[-0.32, 0.32].map(x => solid('block', x, 1.6, 0.04, [0.08, 0.18, 0.08], [0.82, 0.6, 0.34], CLS.WOOD))]
      : [solid('rockC', 0, 0, 0.14, [0.84, 0.28, 0.6], tint, CLS.SNOW), solid('rockC', 0.2, 0.18, 0.18, [0.46, 0.2, 0.38], tint.map(v => v * 0.88), CLS.SNOW)])] }),
  // A small door in its own frame: swinging, or latched shut with light round the latch.
  latchdoor: (on, tint) => ({ tall: 1.7, parts: [solid('block', 0, 0, -0.14, [0.9, 1.46, 0.16], [0.94, 0.88, 0.76], CLS.WOOD), solid('block', 0, 0.04, -0.06, [0.66, 1.26, 0.04], [0.16, 0.13, 0.12], CLS.WOOD),
    ...(on ? [solid('block', 0, 0.04, 0, [0.66, 1.26, 0.09], tint, CLS.WOOD), solid('block', 0.2, 0.66, 0.07, [0.24, 0.09, 0.05], [1, 0.82, 0.36], CLS.METAL), shining('rockC', 0.2, 0.8, 0.08, [0.14, 0.14, 0.1], [1, 0.9, 0.5])]
      : [solid('block', -0.34, 0.04, 0.18, [0.16, 1.26, 0.5], tint.map(v => v * 0.9), CLS.WOOD), solid('rockC', -0.27, 0.62, 0.45, [0.1, 0.1, 0.1], [1, 0.82, 0.36], CLS.METAL)])] }),
  floursack: (on, tint) => ({ tall: 1.5, parts: [solid('stoneA', -0.26, 0, 0.1, [0.76, 0.3, 0.64], [0.66, 0.58, 0.54], CLS.STONE), solid('pillar', -0.26, 0.26, 0.1, [0.6, 0.2, 0.52], [0.78, 0.7, 0.64], CLS.STONE), solid('block', -0.14, 0.44, 0.16, [0.08, 0.34, 0.08], [0.66, 0.44, 0.28], CLS.WOOD),
    solid('rockC', 0.36, 0, -0.12, [0.66, on ? 0.5 : 0.9, 0.56], [0.9, 0.76, 0.52], CLS.SOIL), solid('pillar', 0.36, on ? 0.46 : 0.84, -0.12, [0.2, 0.14, 0.2], [0.86, 0.36, 0.4], CLS.SOIL), ...(on ? [shining('rockC', -0.26, 0.5, 0.14, [0.34, 0.14, 0.3], [1, 0.96, 0.84])] : [solid('crystal', 0.36, 0.96, -0.12, [0.14, 0.34, 0.12], tint.map(v => v * 0.8), CLS.SOIL)])] }),
  pail: (on, tint) => ({ tall: 1.6, parts: [...[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i / 8 * Math.PI * 2; return solid('stoneA', Math.cos(a) * 0.52, 0, Math.sin(a) * 0.44, [0.34, 0.5, 0.3], [0.64, 0.58, 0.54], CLS.STONE); }), solid('disc', 0, 0.3, 0, [0.9, 1, 0.76], tint.map(v => v * 0.6), CLS.CRYSTAL), ...[-0.5, 0.5].map(x => solid('block', x, 0.4, 0, [0.11, 1.1, 0.11], [0.62, 0.42, 0.26], CLS.WOOD)), solid('block', 0, 1.46, 0, [1.16, 0.12, 0.16], [0.72, 0.5, 0.32], CLS.WOOD),
    ...(on ? [solid('block', 0, 1.1, 0, [0.05, 0.4, 0.05], [0.8, 0.72, 0.56], CLS.SOIL), solid('pillar', 0, 0.8, 0.02, [0.42, 0.36, 0.42], [0.7, 0.48, 0.3], CLS.WOOD), shining('disc', 0, 1.14, 0.02, [0.34, 1, 0.34], tint)] : [solid('pillar', 0.34, 0.5, 0.36, [0.38, 0.34, 0.38], [0.7, 0.48, 0.3], CLS.WOOD), solid('block', 0, 1.0, 0, [0.04, 0.5, 0.04], [0.8, 0.72, 0.56], CLS.SOIL)])] }),
  firepan: (on, tint) => ({ tall: 1.4, parts: [...[-0.3, 0.3].flatMap(x => [-0.2, 0.2].map(z => solid('block', x, 0, z, [0.09, 0.42, 0.09], [0.34, 0.3, 0.34], CLS.METAL))), solid('pillar', 0, 0.4, 0, [0.9, 0.22, 0.74], [0.5, 0.4, 0.4], CLS.METAL), solid('disc', 0, 0.63, 0, [0.76, 1, 0.62], [0.2, 0.12, 0.1], CLS.SOIL),
    ...[[-0.18, 0.04], [0.16, -0.08], [0.02, 0.14]].map(([x, z], i) => (on ? shining : solid)('rockC', x, 0.6, z, [0.2, 0.14, 0.18], on ? tint : [0.26, 0.2, 0.2], CLS.STONE)), ...(on ? [{ ...shining('flame', 0, 0.7, 0, [0.44, 0.76, 0.4], tint), sway: 0.14 }, { ...shining('flame', 0.02, 0.74, 0.04, [0.22, 0.42, 0.2], [1, 0.92, 0.6]), sway: 0.2 }] : [])] }),
  peel: (on, tint) => ({ tall: 2.1, parts: [solid('block', 0, 0, -0.2, [0.9, 0.12, 0.4], [0.6, 0.42, 0.28], CLS.WOOD), solid('block', 0, 0, -0.3, [0.14, 1.95, 0.14], [0.54, 0.36, 0.24], CLS.WOOD), solid('rockC', 0, 1.9, -0.2, [0.12, 0.12, 0.2], [0.8, 0.72, 0.5], CLS.METAL),
    ...(on ? [] : [{ ...solid('block', 0, 0.16, 0.02, [0.1, 1.3, 0.1], tint, CLS.WOOD) }, solid('block', 0, 1.4, 0.04, [0.56, 0.6, 0.07], tint.map(v => Math.min(1, v * 1.22)), CLS.WOOD), solid('disc', 0, 1.7, 0.09, [0.3, 1, 0.3], [0.5, 0.34, 0.22], CLS.WOOD)])] }),
  bellows: (on, tint) => ({ tall: 1.3, parts: [solid('block', 0, 0, 0, [1.3, 0.1, 0.9], [0.5, 0.34, 0.24], CLS.WOOD), ...[0, 1, 2].map(i => solid('rockC', -0.05 - i * 0.02, 0.1 + i * (on ? 0.08 : 0.2), 0, [1.0 - i * 0.1, on ? 0.14 : 0.3, 0.74 - i * 0.06], tint.map(v => v * (1 + i * 0.14)), CLS.SOIL)), solid('block', -0.05, on ? 0.34 : 0.7, 0, [1.04, 0.09, 0.8], [0.64, 0.42, 0.26], CLS.WOOD), solid('block', 0.62, 0.12, 0, [0.4, 0.12, 0.14], [0.6, 0.6, 0.68], CLS.METAL), solid('block', -0.6, on ? 0.36 : 0.74, 0, [0.34, 0.09, 0.2], [0.7, 0.46, 0.28], CLS.WOOD)] }),
  // The kitchen: a sentence hanging in the air, a salt cellar shaped like a cock, half a bowl,
  // and a long dog of cloth that lies at the foot of doors.
  // The building with thin walls: a curtain on a rod before a door, a drinking glass held to a
  // partition, a parrot's cage. The comfit works: sacks and jars of coating, moulds with a bitter
  // pill in them, turning pans and sieves.
  doorcurtain: (on, tint) => ({ tall: 2.1, parts: [...[-0.66, 0.66].map(x => solid('pillar', x, 0, -0.1, [0.12, 1.9, 0.12], [0.46, 0.3, 0.2], CLS.WOOD)), solid('block', 0, 1.86, -0.1, [1.5, 0.09, 0.14], [0.94, 0.76, 0.34], CLS.METAL),
    ...(on
      ? [0, 1, 2, 3, 4, 5].map(i => solid('block', -0.52 + i * 0.208, 0.04, -0.08 + (i % 2) * 0.08, [0.215, 1.82, 0.1], tint.map(v => v * (i % 2 ? 0.74 : 1)), CLS.SOIL))
      : [-1, 1].flatMap(k => [solid('block', k * 0.5, 0.04, -0.06, [0.2, 1.82, 0.16], tint.map(v => v * 0.9), CLS.SOIL), solid('block', k * 0.46, 0.84, 0.04, [0.3, 0.12, 0.08], [0.96, 0.84, 0.4], CLS.SOIL)]))] }),
  wallglass: (on, tint) => ({ tall: 1.9, parts: [solid('block', 0, 0, -0.34, [1.3, 1.7, 0.16], [0.86, 0.76, 0.66], CLS.STONE), ...[-0.42, 0, 0.42].map(x => solid('block', x, 0.1, -0.25, [0.04, 1.5, 0.02], [0.66, 0.5, 0.44], CLS.SOIL)),
    solid('block', 0, 0.72, -0.1, [0.82, 0.07, 0.34], [0.56, 0.38, 0.22], CLS.WOOD), solid('pillar', 0, 0.8, -0.1, [0.3, 0.42, 0.3], tint, CLS.CRYSTAL), solid('pillar', 0, 1.2, -0.1, [0.36, 0.04, 0.36], tint.map(v => v * 1.15), CLS.CRYSTAL),
    ...(on ? [0, 1, 2].map(i => ({ ...shining('ball', 0.2 + i * 0.17, 1.3 + i * 0.17, -0.02, [0.09 + i * 0.03, 0.09 + i * 0.03, 0.05], [1, 0.9, 0.55]), bob: true })) : [])] }),
  birdcage: (on, tint) => ({ tall: 2, parts: [solid('pillar', 0, 0, 0, [0.5, 0.07, 0.5], [0.42, 0.3, 0.2], CLS.WOOD), solid('pillar', 0, 0.07, 0, [0.09, 0.82, 0.09], [0.42, 0.3, 0.2], CLS.WOOD),
    ...(on
      ? [solid('rockC', 0, 0.9, 0, [0.86, 0.86, 0.72], [0.82, 0.32, 0.3], CLS.SOIL), solid('rockC', 0, 1.6, 0, [0.4, 0.22, 0.34], [0.9, 0.42, 0.36], CLS.SOIL), ...[-0.24, 0, 0.24].map(x => solid('block', x, 0.98, 0.34, [0.07, 0.5, 0.03], [0.96, 0.92, 0.82], CLS.SOIL))]
      : [solid('disc', 0, 0.9, 0, [0.82, 0.07, 0.72], tint, CLS.METAL), ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => solid('block', Math.cos(i * 0.628) * 0.38, 0.95, Math.sin(i * 0.628) * 0.33, [0.035, 0.66, 0.035], tint, CLS.METAL)), solid('cap', 0, 1.58, 0, [0.84, 0.28, 0.74], tint, CLS.METAL), solid('ball', 0, 1.84, 0, [0.12, 0.12, 0.12], tint.map(v => v * 1.15), CLS.METAL), solid('block', 0, 1.14, 0, [0.5, 0.04, 0.04], [0.56, 0.38, 0.22], CLS.WOOD)])] }),
  sugarbin: (on, tint) => ({ tall: 1.5, parts: [solid('pillar', 0, 0, 0, [0.84, 0.72, 0.76], [0.66, 0.46, 0.28], CLS.WOOD), ...[0.14, 0.56].map(y => solid('pillar', 0, y, 0, [0.89, 0.07, 0.8], [0.5, 0.52, 0.58], CLS.METAL)),
    solid('cap', 0, 0.68, 0, [0.74, on ? 0.14 : 0.42, 0.66], tint, CLS.SNOW), ...[[-0.18, 0.1], [0.16, -0.08], [0.04, 0.2]].map(([x, z], i) => solid('crystal', x, on ? 0.74 : 0.92, z, [0.14, 0.18 + i * 0.03, 0.14], tint.map(v => Math.min(1, v * 1.12)), CLS.CRYSTAL)),
    solid('block', 0, 0.3, 0.4, [0.44, 0.24, 0.04], [0.97, 0.94, 0.86], CLS.SNOW), solid('block', 0, 0.39, 0.43, [0.3, 0.05, 0.02], tint.map(v => v * 0.6), CLS.SOIL),
    solid('block', 0.42, 0.72, 0.18, [0.08, 0.42, 0.08], [0.8, 0.82, 0.9], CLS.METAL)] }),
  pillmold: (on, tint) => ({ tall: 1.5, parts: [...[-0.44, 0.44].map(x => solid('block', x, 0, 0, [0.12, 0.5, 0.5], [0.52, 0.36, 0.22], CLS.WOOD)), solid('block', 0, 0.48, 0, [1.14, 0.12, 0.62], [0.72, 0.74, 0.8], CLS.METAL),
    ...(on ? [solid('ball', 0, 0.56, 0, [0.62, 0.56, 0.54], [0.98, 0.93, 0.9], CLS.SNOW), shining('ball', -0.14, 0.94, 0.2, [0.12, 0.1, 0.08], [1, 0.98, 0.9]), ...[-0.42, 0.42].map(x => solid('ball', x, 0.6, 0.14, [0.18, 0.15, 0.16], [0.95, 0.62, 0.7], CLS.SNOW))]
      : [solid('rockC', 0, 0.56, 0, [0.6, 0.54, 0.52], tint, CLS.SOIL), ...[-0.12, 0.12].flatMap(x => [solid('ball', x, 0.84, 0.25, [0.1, 0.1, 0.06], [0.98, 0.95, 0.9], CLS.SNOW), solid('ball', x, 0.86, 0.29, [0.05, 0.05, 0.03], [0.1, 0.08, 0.14], CLS.SOIL)]), solid('block', 0, 0.71, 0.27, [0.24, 0.045, 0.03], [0.16, 0.08, 0.1], CLS.SOIL)])] }),
  turbine: (on, tint) => ({ tall: 1.9, parts: [solid('block', 0, 0, -0.2, [0.62, 0.62, 0.34], [0.42, 0.44, 0.5], CLS.METAL), solid('pillar', 0, 0.62, -0.2, [0.16, 0.34, 0.16], [0.42, 0.44, 0.5], CLS.METAL),
    ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => solid('ball', Math.cos(i * 0.628) * 0.46, 1.06 + Math.sin(i * 0.628) * 0.46, -0.04 - Math.sin(i * 0.628) * 0.12, [0.3, 0.3, 0.3], [0.9, 0.62, 0.36].map(v => v * (i % 2 ? 0.86 : 1.05)), CLS.METAL)),
    solid('ball', 0, 0.8, -0.08, [0.7, 0.54, 0.26], [0.34, 0.2, 0.14], CLS.SOIL),
    ...[0, 1, 2, 3, 4, 5, 6].map(i => solid('ball', -0.24 + i * 0.08, 0.86 + (i % 3) * 0.07, 0.1, [0.14, 0.12, 0.1], on ? tint.map(v => Math.min(1, v * 1.08)) : [0.72, 0.52, 0.3], on ? CLS.SNOW : CLS.WOOD)),
    ...(on ? [shining('ball', 0.3, 1.6, 0.06, [0.11, 0.11, 0.06], [1, 0.95, 0.7])] : [])] }),
  sugarsieve: (on, tint) => ({ tall: 1.6, parts: [...[-0.56, 0.56].flatMap(x => [solid('block', x, 0, 0, [0.1, 0.96, 0.1], [0.52, 0.36, 0.22], CLS.WOOD), solid('ball', x, 0.94, 0, [0.16, 0.16, 0.16], [0.94, 0.76, 0.34], CLS.METAL)]),
    ...(on
      ? [...[0, 1, 2, 3].map(i => solid('block', 0, 0.56 + i * 0.13, 0.22 - i * 0.14, [1.0, 0.1, 0.18], [0.8, 0.58, 0.34], CLS.WOOD)), ...[0, 1, 2, 3, 4, 5].map(i => solid('ball', -0.3 + (i % 3) * 0.3, 0.06 + (i % 2) * 0.14, 0.34 + (i % 3) * 0.05, [0.1, 0.1, 0.1], tint, CLS.SNOW))]
      : [solid('disc', 0, 0.74, 0, [1.08, 0.18, 0.82], [0.8, 0.58, 0.34], CLS.WOOD), solid('disc', 0, 0.9, 0, [0.88, 0.04, 0.66], [0.7, 0.72, 0.78], CLS.METAL), ...[0, 1, 2, 3, 4, 5, 6].map(i => solid('ball', Math.cos(i * 0.9) * 0.26, 0.93, Math.sin(i * 0.9) * 0.2, [0.13, 0.11, 0.13], tint, CLS.SNOW))])] }),
  // The town hall with no names: a shutter at a counter, a stamp pad, a register, the great inkwell.
  // The bell tower: a rope with a red sally, a louvre in the wall, a clapper that came off.
  countershutter: (on, tint) => ({ tall: 1.9, parts: [solid('block', 0, 0, -0.1, [1.3, 0.78, 0.36], [0.56, 0.4, 0.26], CLS.WOOD), solid('block', 0, 0.76, -0.06, [1.42, 0.08, 0.5], [0.76, 0.56, 0.34], CLS.WOOD),
    ...[-0.58, 0.58].map(x => solid('block', x, 0.82, -0.18, [0.12, 0.96, 0.12], [0.46, 0.3, 0.2], CLS.WOOD)), solid('block', 0, 1.74, -0.18, [1.3, 0.12, 0.16], [0.46, 0.3, 0.2], CLS.WOOD),
    ...(on
      ? [solid('block', 0, 1.56, -0.16, [1.02, 0.18, 0.08], tint, CLS.WOOD), solid('ball', 0, 0.98, -0.3, [0.36, 0.4, 0.3], [0.86, 0.72, 0.62], CLS.SOIL), shining('ball', -0.08, 1.12, -0.14, [0.07, 0.07, 0.05], [0.2, 0.16, 0.26])]
      : [0, 1, 2, 3].map(i => solid('block', 0, 0.86 + i * 0.22, -0.16, [1.02, 0.19, 0.08], tint.map(v => v * (i % 2 ? 0.82 : 1)), CLS.WOOD)))] }),
  stamppad: (on, tint) => ({ tall: 1.5, parts: [...[-0.4, 0.4].map(x => solid('block', x, 0, 0, [0.12, 0.6, 0.5], [0.46, 0.3, 0.2], CLS.WOOD)), solid('block', 0, 0.58, 0, [1.1, 0.1, 0.64], [0.7, 0.5, 0.32], CLS.WOOD),
    solid('block', -0.22, 0.68, 0.06, [0.46, 0.05, 0.34], [0.97, 0.95, 0.88], CLS.SNOW), ...(on ? [solid('disc', -0.22, 0.735, 0.06, [0.22, 0.02, 0.2], tint, CLS.SOIL)] : []),
    solid('block', 0.28, 0.68, -0.04, [0.34, 0.1, 0.28], [0.3, 0.24, 0.34], CLS.METAL), solid('block', 0.28, on ? 0.86 : 0.8, -0.04, [0.26, 0.12, 0.2], tint, CLS.SOIL), solid('pillar', 0.28, on ? 0.98 : 0.92, -0.04, [0.09, 0.22, 0.09], [0.56, 0.36, 0.22], CLS.WOOD), solid('ball', 0.28, on ? 1.18 : 1.12, -0.04, [0.2, 0.18, 0.2], [0.66, 0.44, 0.26], CLS.WOOD)] }),
  ledgerbook: (on, tint) => ({ tall: 1.6, parts: [solid('block', 0, 0, 0, [0.6, 0.06, 0.5], [0.42, 0.28, 0.2], CLS.WOOD), solid('pillar', 0, 0.05, 0, [0.16, 0.66, 0.16], [0.5, 0.34, 0.22], CLS.WOOD), solid('block', 0, 0.7, -0.02, [1.1, 0.08, 0.6], [0.62, 0.42, 0.26], CLS.WOOD),
    ...(on
      ? [...[-1, 1].map(k => solid('block', k * 0.26, 0.8, 0, [0.5, 0.07, 0.52], [0.98, 0.95, 0.84], CLS.SNOW)), ...[-1, 1].flatMap(k => [0, 1, 2].map(i => solid('block', k * 0.26, 0.875, -0.14 + i * 0.13, [0.34, 0.01, 0.03], [0.4, 0.34, 0.46], CLS.SOIL))), shining('ball', 0.3, 1.14, 0.02, [0.12, 0.12, 0.08], [1, 0.92, 0.6])]
      : [solid('block', 0, 0.78, 0, [0.86, 0.22, 0.52], tint.map(v => v * 0.72), CLS.SOIL), solid('block', 0, 0.83, 0.02, [0.82, 0.12, 0.53], [0.95, 0.92, 0.82], CLS.SNOW), solid('block', 0.3, 0.82, 0.28, [0.07, 0.16, 0.03], [0.82, 0.28, 0.24], CLS.SOIL)])] }),
  inkpot: (on, tint) => ({ tall: 1.5, parts: [solid('block', 0, 0, 0, [0.9, 0.5, 0.7], [0.5, 0.34, 0.22], CLS.WOOD), solid('block', 0, 0.48, 0, [1.04, 0.08, 0.82], [0.66, 0.46, 0.28], CLS.WOOD),
    ...(on
      ? [{ ...solid('pillar', -0.14, 0.56, 0, [0.46, 0.3, 0.42], tint, CLS.CRYSTAL), yaw: 0 }, solid('disc', 0.26, 0.565, 0.12, [0.62, 0.02, 0.46], [0.12, 0.1, 0.24], CLS.WATER), solid('block', 0.42, 0.1, 0.4, [0.1, 0.4, 0.04], [0.12, 0.1, 0.24], CLS.WATER)]
      : [solid('pillar', 0, 0.56, 0, [0.5, 0.42, 0.46], tint, CLS.CRYSTAL), solid('disc', 0, 0.98, 0, [0.42, 0.06, 0.38], [0.8, 0.82, 0.9], CLS.METAL), solid('block', 0.18, 1.0, -0.06, [0.06, 0.46, 0.06], [0.97, 0.95, 0.9], CLS.SNOW), solid('crystal', 0.2, 1.4, -0.07, [0.16, 0.24, 0.08], [0.82, 0.72, 0.96], CLS.SNOW)])] }),
  bellrope: (on, tint) => ({ tall: 2.4, parts: [solid('block', 0, 2.24, -0.1, [1.0, 0.14, 0.26], [0.46, 0.3, 0.2], CLS.WOOD), solid('pillar', 0, on ? 0.36 : 0.86, -0.1, [0.09, on ? 1.9 : 1.4, 0.09], [0.86, 0.74, 0.5], CLS.SOIL),
    solid('pillar', 0, on ? 0.5 : 1.06, -0.1, [0.24, 0.46, 0.24], tint.map(v => v * 0.9), CLS.SOIL), ...[0, 0.2, 0.4].map(y => solid('pillar', 0, (on ? 0.52 : 1.08) + y, -0.1, [0.26, 0.05, 0.26], [0.92, 0.3, 0.28], CLS.SOIL)),
    solid('ball', 0, on ? 0.3 : 0.8, -0.1, [0.17, 0.14, 0.17], [0.8, 0.66, 0.42], CLS.SOIL), solid('disc', 0, 0, -0.1, [0.62, 0.05, 0.5], [0.6, 0.58, 0.66], CLS.STONE)] }),
  louvre: (on, tint) => ({ tall: 1.9, parts: [solid('block', 0, 0, -0.34, [1.3, 1.8, 0.16], [0.7, 0.66, 0.74], CLS.STONE), solid('block', 0, 0.5, -0.25, [1.04, 1.06, 0.03], on ? [0.62, 0.8, 0.98] : [0.14, 0.12, 0.2], on ? CLS.CRYSTAL : CLS.SOIL),
    ...[0, 1, 2, 3, 4].map(i => solid('block', 0, 0.54 + i * 0.21, on ? -0.14 : -0.2, [1.02, on ? 0.05 : 0.16, on ? 0.22 : 0.07], tint.map(v => v * (i % 2 ? 0.82 : 1)), CLS.WOOD)),
    ...[-0.57, 0.57].map(x => solid('block', x, 0.46, -0.2, [0.12, 1.18, 0.12], [0.46, 0.3, 0.2], CLS.WOOD)), solid('block', 0, 1.62, -0.2, [1.28, 0.12, 0.14], [0.46, 0.3, 0.2], CLS.WOOD),
    ...(on ? [shining('ball', 0.3, 1.2, -0.02, [0.07, 0.07, 0.04], [0.9, 0.96, 1])] : [])] }),
  clapper: (on, tint) => ({ tall: 1.6, parts: [solid('block', 0, 0, 0, [1.1, 0.14, 0.7], [0.5, 0.34, 0.22], CLS.WOOD), ...[-0.44, 0.44].map(x => solid('block', x, 0.12, 0, [0.12, 0.6, 0.3], [0.46, 0.3, 0.2], CLS.WOOD)),
    ...(on
      ? [solid('block', 0, 0.2, 0.18, [0.9, 0.13, 0.13], tint, CLS.METAL), solid('ball', 0.46, 0.14, 0.18, [0.34, 0.32, 0.32], tint.map(v => v * 0.8), CLS.METAL)]
      : [solid('block', 0, 0.7, 0, [1.0, 0.1, 0.18], [0.66, 0.46, 0.28], CLS.WOOD), solid('pillar', 0, 0.76, 0, [0.1, 0.56, 0.1], tint, CLS.METAL), solid('ball', 0, 1.24, 0, [0.4, 0.38, 0.4], tint.map(v => Math.min(1, v * 0.86)), CLS.METAL), solid('ball', 0, 0.74, 0, [0.16, 0.16, 0.16], tint.map(v => Math.min(1, v * 1.1)), CLS.METAL)])] }),
  phrase: (on, tint) => ({ tall: 1.9, parts: on ? [solid('rockC', 0, 0, 0, [0.3, 0.06, 0.2], [0.8, 0.74, 0.7], CLS.SOIL)] : [{ ...solid('block', 0, 1.1, 0, [1.34, 0.66, 0.08], [0.98, 0.95, 0.9], CLS.SNOW), bob: true }, { ...shining('block', 0, 1.34, 0.06, [1.04, 0.09, 0.02], tint), bob: true }, { ...shining('block', -0.1, 1.54, 0.06, [0.82, 0.09, 0.02], tint), bob: true },
    { ...shining('block', 0.16, 1.14, 0.06, [0.62, 0.09, 0.02], tint.map(v => v * 0.85)), bob: true }, { ...solid('crystal', -0.34, 0.86, 0, [0.22, 0.28, 0.08], [0.98, 0.95, 0.9], CLS.SNOW), bob: true }] }),
  shaker: (on, tint) => ({ tall: 1.5, parts: [solid('block', 0, 0, 0, [0.9, 0.56, 0.7], [0.66, 0.44, 0.3], CLS.WOOD), solid('block', 0, 0.54, 0, [1.04, 0.08, 0.8], [0.8, 0.56, 0.36], CLS.WOOD), solid('rockC', 0, 0.6, 0, [0.56, 0.52, 0.42], tint, CLS.SNOW), solid('rockC', 0.14, 1.0, 0, [0.3, 0.3, 0.26], tint.map(v => Math.min(1, v * 1.06)), CLS.SNOW),
    solid('cap', 0.18, 1.24, 0, [0.16, 0.14, 0.1], [0.9, 0.34, 0.3], CLS.SOIL), solid('crystal', 0.34, 1.1, 0, [0.16, 0.08, 0.08], [0.98, 0.76, 0.3], CLS.METAL), solid('crystal', -0.3, 0.92, 0, [0.14, 0.4, 0.1], tint.map(v => v * 0.82), CLS.SNOW), shining('rockC', 0.2, 1.1, 0.14, [0.06, 0.06, 0.04], [0.15, 0.1, 0.12]), ...(on ? [shining('rockC', -0.2, 1.3, 0.1, [0.1, 0.1, 0.08], [1, 0.9, 0.6])] : [])] }),
  mixbowl: (on, tint) => ({ tall: 1.2, parts: [solid('block', 0, 0, 0, [1.0, 0.5, 0.8], [0.62, 0.4, 0.28], CLS.WOOD), solid('block', 0, 0.48, 0, [1.14, 0.1, 0.92], [0.82, 0.58, 0.36], CLS.WOOD), solid('rockC', 0, 0.54, 0, [0.82, 0.46, 0.7], tint, CLS.SNOW), solid('disc', 0, 0.96, 0, [0.66, 1, 0.56], [0.42, 0.66, 0.9], CLS.SNOW),
    ...(on ? [shining('rockC', 0, 0.94, 0, [0.38, 0.18, 0.32], [1, 0.95, 0.76])] : [solid('block', 0.24, 0.96, 0, [0.07, 0.44, 0.07], [0.72, 0.5, 0.32], CLS.WOOD)])] }),
  bolster: (on, tint) => ({ tall: 1, parts: on ? [solid('rockC', 0, 0, 0, [0.4, 0.08, 0.3], tint, CLS.SOIL)] : [...[0, 1, 2, 3, 4].map(i => solid('rockC', i * 0.28 - 0.56, 0.02, 0, [0.44, 0.34, 0.4], tint.map(v => v * (i % 2 ? 1.14 : 0.94)), CLS.SOIL)), solid('rockC', 0.82, 0.14, 0, [0.46, 0.42, 0.44], tint.map(v => v * 1.05), CLS.SOIL), ...[-1, 1].map(s => solid('crystal', 0.8, 0.46, s * 0.14, [0.14, 0.24, 0.1], tint.map(v => v * 0.72), CLS.SOIL)),
    solid('rockC', 1.0, 0.24, 0, [0.12, 0.12, 0.14], [0.2, 0.14, 0.16], CLS.SOIL), ...[-1, 1].map(s => shining('rockC', 0.94, 0.38, s * 0.13, [0.07, 0.07, 0.06], [0.12, 0.08, 0.1])), solid('crystal', -0.82, 0.18, 0, [0.14, 0.3, 0.1], tint.map(v => v * 0.8), CLS.SOIL)] }),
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
  // Where a child looks: a slipper, a button on the skirting, a sock with a bump, a present.
  slipper: (on, tint) => ({ tall: 1.1, parts: [solid('rockC', 0, 0, 0, [0.96, 0.24, 1.7], tint.map(v => v * 0.6), CLS.WOOD), solid('rockB', 0, 0.12, 0.4, [0.98, 0.74, 0.96], tint, CLS.SOIL), solid('block', 0, 0.2, -0.36, [0.7, 0.2, 0.7], [0.95, 0.9, 0.82], CLS.SNOW), ...[-1, 1].map(s => solid('rockC', s * 0.44, 0.1, -0.3, [0.22, 0.4, 1], tint.map(v => v * 0.86), CLS.SOIL)), solid('rockC', 0, 0.72, 0.36, [0.36, 0.34, 0.34], [0.98, 0.94, 0.86], CLS.SNOW), ...(on ? [shining('rockC', 0, 0.34, -0.36, [0.4, 0.3, 0.4], [1, 0.92, 0.66])] : [])] }),
  button: (on, tint) => ({ tall: 1.4, parts: [solid('block', 0, 0, -0.14, [1, 1.2, 0.18], [0.9, 0.84, 0.76], CLS.WOOD), solid('block', 0, 1.18, -0.12, [1.1, 0.12, 0.28], [0.8, 0.72, 0.62], CLS.WOOD), solid('rockC', 0, 0.26, 0, [0.76, 0.76, 0.2], tint.map(v => v * 0.72), CLS.METAL), ...[-1, 1].flatMap(s => [0.5, 0.72].map(y => (on ? shining : solid)('block', s * 0.12, y, 0.11, [0.12, 0.11, 0.05], on ? [1, 0.95, 0.7] : [0.2, 0.14, 0.14])))] }),
  sock: (on, tint) => ({ tall: 1.2, parts: [solid('rockC', 0.24, 0, 0.12, [1.1, 0.5, 0.62], tint, CLS.SOIL), solid('pillar', -0.24, 0.1, 0, [0.56, on ? 0.5 : 0.9, 0.52], tint.map(v => Math.min(1, v * 1.12)), CLS.SOIL), ...[0.36, 0.62].filter(y => !on || y < 0.5).map(y => solid('pillar', -0.24, y, 0, [0.6, 0.1, 0.56], [0.96, 0.92, 0.84], CLS.SNOW)), solid('rockC', 0.62, 0.02, 0.14, [0.4, 0.44, 0.56], [0.94, 0.5, 0.42], CLS.SOIL), solid('rockB', 0.2, 0.3, 0.14, [0.44, on ? 0.12 : 0.4, 0.42], tint.map(v => v * 1.2), CLS.SOIL), ...(on ? [shining('rockC', -0.24, 0.6, 0, [0.4, 0.12, 0.36], [1, 0.92, 0.66])] : [])] }),
  gift: (on, tint) => ({ tall: 1.5, parts: [solid('block', 0, 0, 0, [1, 0.74, 0.86], tint, CLS.SNOW), solid('block', 0, 0, 0.01, [0.17, 0.78, 0.88], [1, 0.86, 0.46], CLS.SOIL), ...(on ? [{ ...solid('block', 0.62, 0, 0.3, [0.9, 0.16, 0.8], tint.map(v => Math.min(1, v * 1.2)), CLS.SNOW), yaw: 0.5 }, shining('block', 0, 0.74, 0, [0.8, 0.06, 0.66], [1, 0.92, 0.66]), shining('rockC', 0, 0.94, 0, [0.24, 0.24, 0.2], [1, 0.95, 0.75])]
    : [solid('block', 0, 0.7, 0, [1.1, 0.18, 0.96], tint.map(v => Math.min(1, v * 1.2)), CLS.SNOW), solid('block', 0, 0.71, 0.01, [0.19, 0.19, 0.97], [1, 0.9, 0.56], CLS.SOIL), ...[-1, 1].map(s => solid('rockC', s * 0.2, 0.88, 0, [0.34, 0.26, 0.24], [1, 0.86, 0.46], CLS.SOIL)), solid('rockC', 0, 0.88, 0.04, [0.16, 0.2, 0.2], [0.9, 0.68, 0.3], CLS.SOIL)])] }),
  // A noise in its box, tied with string; an oil can that has done a great deal for peace.
  noisecrate: (on, tint) => ({ tall: 1.3, parts: [solid('block', 0, 0, 0, [1.1, 0.7, 0.8], tint.map(v => v * 0.85), CLS.SOIL), ...[-1, 1].map(s => solid('block', s * 0.5, 0, 0, [0.12, 0.74, 0.84], tint.map(v => v * 0.6), CLS.WOOD)), solid('block', 0, 0.2, 0.41, [0.52, 0.3, 0.04], [0.98, 0.94, 0.86], CLS.SNOW), solid('block', 0, 0.3, 0.43, [0.36, 0.05, 0.03], [0.4, 0.3, 0.36], CLS.SOIL),
    ...(on ? [{ ...solid('block', 0, 0.86, -0.42, [1.14, 0.7, 0.12], tint, CLS.SOIL) }, shining('block', 0, 0.68, 0, [0.9, 0.05, 0.6], [1, 0.88, 0.54]), ...[0, 1, 2].map(i => ({ ...shining('crystal', (i - 1) * 0.3, 0.9 + (i % 2) * 0.22, 0, [0.16, 0.24, 0.1], tint.map(v => Math.min(1, v * 1.3))), bob: true }))] : [solid('block', 0, 0.7, 0, [1.16, 0.16, 0.86], tint, CLS.SOIL), solid('block', 0, 0, 0.42, [0.09, 0.88, 0.06], [0.96, 0.9, 0.76], CLS.SOIL), solid('block', 0, 0.86, 0, [0.09, 0.05, 0.88], [0.96, 0.9, 0.76], CLS.SOIL), ...[-1, 1].map(s => solid('rockC', s * 0.13, 0.86, 0, [0.26, 0.18, 0.18], [0.96, 0.9, 0.76], CLS.SOIL))])] }),
  oilcan: (on, tint) => ({ tall: 1.4, parts: [solid('block', 0, 0, 0, [0.9, 0.5, 0.7], [0.6, 0.44, 0.36], CLS.WOOD), solid('block', 0, 0.5, 0, [1, 0.08, 0.8], [0.72, 0.54, 0.42], CLS.WOOD), solid('pillar', 0, 0.56, 0, [0.6, 0.34, 0.6], tint, CLS.METAL), solid('cap', 0, 0.88, 0, [0.6, 0.24, 0.6], tint.map(v => Math.min(1, v * 1.16)), CLS.METAL), ...[0, 1, 2, 3].map(i => solid('pillar', 0.16 + i * 0.13, 0.98 + (on ? -i * 0.07 : i * 0.08), 0, [0.1, 0.16, 0.1], tint.map(v => v * 0.9), CLS.METAL)), ...[0, 1, 2].map(i => solid('rockC', -0.34 - (i % 2) * 0.1, 0.6 + i * 0.14, 0, [0.12, 0.18, 0.12], tint.map(v => v * 0.8), CLS.METAL)), ...(on ? [shining('rockC', 0.6, 0.4, 0, [0.12, 0.18, 0.12], [1, 0.86, 0.44]), shining('rockC', 0.6, 0, 0, [0.6, 0.07, 0.5], [1, 0.82, 0.4])] : [])] }),
  // A word one can hold: three strokes of light on a flake, or the place where it lay.
  flakeword: (on, tint) => ({ tall: 1.5, parts: [solid('rockC', 0, 0, 0, [1.2, 0.34, 0.9], [0.93, 0.95, 1], CLS.SNOW), solid('rockC', 0.3, 0.1, -0.1, [0.6, 0.34, 0.5], [0.96, 0.98, 1], CLS.SNOW), ...(on ? [solid('block', 0, 0.3, 0.1, [0.66, 0.04, 0.3], [0.66, 0.68, 0.86], CLS.SNOW)] : [{ ...solid('block', 0, 0.62, 0, [1.06, 0.62, 0.1], [0.97, 0.97, 1], CLS.SNOW), bob: true }, ...[[-0.3, 0.98, 0.3], [0.12, 0.98, 0.38], [-0.12, 0.78, 0.56]].map(([x, y, w]) => ({ ...shining('block', x, y, 0.07, [w, 0.1, 0.04], tint), bob: true }))])] }),
  // Somebody white and woolly, in front of a fence. The fence has given him away.
  dreamsheep: (on, tint) => ({ tall: 1.5, parts: [...[-0.32, 0.32].flatMap(x => [-0.16, 0.16].map(z => solid('block', x, on ? 0.18 : 0, z, [0.12, 0.34, 0.12], [0.28, 0.24, 0.32], CLS.SOIL))), ...[[0, 0.3, 0, 0.9], [-0.3, 0.36, 0.05, 0.56], [0.3, 0.38, 0.05, 0.56], [0, 0.6, 0, 0.62], [-0.16, 0.52, 0.18, 0.42], [0.18, 0.5, 0.18, 0.42]].map(([x, y, z, w]) => solid('rockC', x, y + (on ? 0.18 : 0), z, [w, w * 0.74, w * 0.74], tint, CLS.SNOW)), solid('rockC', 0.56, 0.62 + (on ? 0.28 : 0), 0.12, [0.36, 0.4, 0.34], [0.28, 0.24, 0.32], CLS.SOIL), solid('rockC', 0.52, 0.92 + (on ? 0.28 : 0), 0.08, [0.36, 0.22, 0.32], tint, CLS.SNOW), ...[-1, 1].map(s => solid('rockC', 0.56 + s * 0.2, 0.78 + (on ? 0.28 : 0), 0.06, [0.2, 0.1, 0.12], [0.36, 0.3, 0.4], CLS.SOIL)), ...[0.5, 0.64].map(x => shining('rockC', x, 0.8 + (on ? 0.28 : 0), 0.28, [0.07, 0.08, 0.05], [1, 0.96, 0.8])),
    ...(on ? [shining('block', -0.1, 1.24, 0, [0.06, 0.3, 0.05], [1, 0.84, 0.46]), shining('block', 0, 1.34, 0, [0.24, 0.06, 0.05], [1, 0.84, 0.46])] : [])] }),
  // A swing: it goes, or it waits for somebody to ask again.
  dreamswing: (on, tint) => ({ tall: 2.4, parts: [...[-1, 1].flatMap(s => [...[-1, 1].map(q => solid('block', s * 0.82, 0, q * 0.34, [0.14, 1.16, 0.14], tint, CLS.WOOD)), ...[-1, 1].map(q => solid('block', s * 0.82, 1.1, q * 0.17, [0.14, 1.12, 0.14], tint.map(v => v * 1.08), CLS.WOOD))]), solid('block', 0, 2.14, 0, [1.9, 0.16, 0.16], tint.map(v => v * 0.9), CLS.WOOD), ...[-1, 1].flatMap(s => [0, 1, 2, 3].map(i => solid('pillar', s * 0.34, 1.7 - i * 0.36 + (on ? i * i * 0.05 : 0), on ? i * 0.24 : 0, [0.05, 0.4, 0.05], [0.96, 0.9, 0.78], CLS.SOIL))), solid('block', 0, on ? 0.98 : 0.56, on ? 0.9 : 0, [0.9, 0.1, 0.4], [0.92, 0.56, 0.58], CLS.WOOD), ...(on ? [0, 1, 2].map(i => ({ ...shining('crystal', (i - 1) * 0.4, 1.4 + (i % 2) * 0.3, 0.9, [0.16, 0.18, 0.1], [1, 0.88, 0.5]), bob: true })) : [])] }),
  // A bell-pull of velvet. It has never rung; it has always been very soft.
  softbell: (on, tint) => ({ tall: 2.1, parts: [solid('block', 0, 0, -0.1, [0.7, 0.14, 0.5], [0.66, 0.48, 0.42], CLS.WOOD), solid('block', 0, 0, -0.2, [0.16, 2, 0.16], [0.72, 0.54, 0.46], CLS.WOOD), solid('block', 0.24, 1.88, -0.06, [0.7, 0.14, 0.14], [0.72, 0.54, 0.46], CLS.WOOD), ...[0, 1, 2, 3, 4].map(i => solid('pillar', 0.42, 1.62 - i * (on ? 0.27 : 0.2), 0, [0.16, 0.26, 0.16], tint.map(v => v * (0.88 + (i % 2) * 0.2)), CLS.SOIL)), solid('rockC', 0.42, on ? 0.28 : 0.54, 0, [0.3, 0.38, 0.3], [0.96, 0.8, 0.48], CLS.SOIL),
    solid('cap', -0.02, 1.7, 0.02, [0.5, 0.44, 0.5], [0.96, 0.78, 0.42], CLS.METAL), solid('rockC', -0.02, 1.62, 0.02, [0.16, 0.18, 0.16], on ? [1, 0.9, 0.6] : [0.6, 0.4, 0.44], CLS.METAL), ...(on ? [-1, 1].map(s => shining('block', -0.02 + s * 0.42, 1.8, 0.02, [0.06, 0.26, 0.04], [1, 0.88, 0.5])) : [])] }),
  // The school and the wash house where nothing comes off: a desk with its slate, a line on a board,
  // a copybook on a stand, a stain on a stretched cloth, a washing stone and a sluice.
  deskslate: (on, tint) => ({ tall: 1.6, parts: [...[-0.42, 0.42].map(x => solid('block', x, 0, 0, [0.1, 0.62, 0.5], [0.56, 0.38, 0.24], CLS.WOOD)), solid('block', 0, 0.6, 0, [1.12, 0.1, 0.72], [0.82, 0.58, 0.36], CLS.WOOD),
    solid('block', 0, 0.72, -0.08, [0.96, 0.78, 0.08], [0.78, 0.54, 0.32], CLS.WOOD),
    ...(on ? [solid('block', 0, 0.78, -0.02, [0.82, 0.64, 0.03], [0.18, 0.3, 0.32], CLS.STONE), ...[1.28, 1.12, 0.96].map((y, i) => shining('block', -0.04 * i, y, 0.01, [0.58 - i * 0.1, 0.05, 0.02], tint)), solid('rockC', 0.34, 0.72, 0.2, [0.22, 0.07, 0.09], [0.98, 0.98, 0.94], CLS.SNOW)]
      : [...[0.86, 1.06, 1.26].map(y => solid('block', 0, y, -0.02, [0.84, 0.05, 0.02], [0.52, 0.34, 0.2], CLS.WOOD)), { ...solid('block', 0, 0.78, -0.01, [0.07, 0.66, 0.02], [0.52, 0.34, 0.2], CLS.WOOD), yaw: 0 }, solid('rockC', -0.3, 0.72, 0.2, [0.26, 0.14, 0.2], [0.9, 0.76, 0.34], CLS.SOIL)])] }),
  chalkline: (on, tint) => ({ tall: 1.9, parts: [...[-0.52, 0.52].map(x => solid('block', x, 0, -0.1, [0.11, 1.74, 0.11], [0.66, 0.46, 0.28], CLS.WOOD)), solid('block', 0, 0.62, -0.1, [1.1, 1.08, 0.09], [0.78, 0.55, 0.32], CLS.WOOD), solid('block', 0, 0.7, -0.04, [0.94, 0.92, 0.03], [0.16, 0.28, 0.3], CLS.STONE),
    solid('block', 0, 0.58, 0.04, [1.06, 0.07, 0.18], [0.82, 0.6, 0.36], CLS.WOOD), ...[-0.52, 0.52].map(x => shining('rockC', x, 1.72, -0.1, [0.18, 0.16, 0.16], tint)),
    ...(on ? [0, 1, 2, 3, 4, 5].map(i => shining('block', -0.34 + i * 0.136, 1.1 + (i % 3) * 0.035, -0.01, [0.1, 0.17 - (i % 2) * 0.05, 0.02], tint)).concat([shining('block', 0, 0.98, -0.01, [0.78, 0.035, 0.02], tint)])
      : [solid('block', -0.2, 0.65, 0.08, [0.3, 0.07, 0.07], [0.98, 0.98, 0.94], CLS.SNOW)])] }),
  copybook: (on, tint) => ({ tall: 1.5, parts: [solid('block', 0, 0, 0, [0.5, 0.12, 0.44], [0.54, 0.36, 0.24], CLS.WOOD), solid('pillar', 0, 0.1, 0, [0.18, 0.74, 0.18], [0.66, 0.46, 0.3], CLS.WOOD), solid('block', 0, 0.82, 0, [1.0, 0.09, 0.66], [0.8, 0.58, 0.36], CLS.WOOD),
    ...(on ? [...[-1, 1].map(s => shining('block', s * 0.24, 0.93, 0.02, [0.44, 0.05, 0.54], [1, 0.98, 0.9])), solid('block', 0, 0.93, 0.02, [0.04, 0.09, 0.56], tint.map(v => v * 0.7), CLS.SOIL), shining('rockC', 0.3, 1.2, 0, [0.12, 0.12, 0.1], [1, 0.9, 0.5])]
      : [solid('block', 0, 0.91, 0.02, [0.66, 0.17, 0.52], tint, CLS.SOIL), solid('block', 0, 0.94, 0.02, [0.62, 0.11, 0.55], [0.98, 0.96, 0.9], CLS.SNOW), solid('block', 0, 1.08, 0.02, [0.68, 0.03, 0.54], tint, CLS.SOIL), solid('block', 0.06, 1.11, 0.06, [0.34, 0.02, 0.18], [0.98, 0.95, 0.86], CLS.SNOW)])] }),
  stainpatch: (on, tint) => ({ tall: 1.9, parts: [...[-0.62, 0.62].map(x => solid('block', x, 0, -0.05, [0.11, 1.7, 0.11], [0.6, 0.42, 0.28], CLS.WOOD)), solid('block', 0, 1.62, -0.05, [1.34, 0.07, 0.07], [0.72, 0.52, 0.32], CLS.WOOD),
    solid('block', 0, 0.36, -0.03, [1.08, 1.26, 0.05], [0.98, 0.98, 0.95], CLS.SNOW), ...[-0.4, 0, 0.4].map(x => solid('block', x, 1.58, 0.03, [0.08, 0.16, 0.08], [0.86, 0.64, 0.36], CLS.WOOD)),
    ...(on ? [[-0.3, 1.34, 0.14], [0.34, 1.02, 0.1], [-0.08, 0.62, 0.12]].map(([x, y, w]) => shining('rockC', x, y, 0.05, [w, w, 0.03], [0.8, 0.94, 1]))
      : [[0, 0.82, 0.62, 0.52], [-0.24, 1.12, 0.3, 0.26], [0.3, 0.72, 0.24, 0.24], [0.26, 1.24, 0.16, 0.14], [-0.3, 0.6, 0.14, 0.12]].map(([x, y, w, h]) => solid('rockC', x, y, 0.02, [w, h, 0.05], tint, CLS.SOIL)).concat([0, 1].map(i => solid('block', -0.1 + i * 0.26, 0.44 + i * 0.12, 0.03, [0.06, 0.42 - i * 0.12, 0.03], tint.map(v => v * 0.85), CLS.SOIL))))] }),
  washboard: (on, tint) => ({ tall: 1.4, parts: [solid('block', 0, 0, 0, [1.2, 0.36, 0.86], [0.66, 0.66, 0.68], CLS.STONE), solid('block', 0, 0.34, -0.1, [0.86, 0.8, 0.12], [0.84, 0.62, 0.38], CLS.WOOD), ...[0, 1, 2, 3, 4].map(i => solid('block', 0, 0.46 + i * 0.12, -0.02, [0.72, 0.05, 0.05], [0.8, 0.82, 0.9], CLS.METAL)),
    solid('block', 0, 1.14, -0.1, [0.5, 0.16, 0.12], tint, CLS.WOOD), solid('disc', 0.38, 0.37, 0.24, [0.36, 1, 0.32], tint, CLS.CRYSTAL),
    ...(on ? [[-0.34, 0.42, 0.34], [-0.1, 0.4, 0.4], [-0.44, 0.62, 0.18], [0.12, 0.44, 0.34], [-0.26, 0.58, 0.14]].map(([x, y, z], i) => shining('rockC', x, y, z - 0.14, [0.26 - (i % 3) * 0.05, 0.2, 0.2], i % 2 ? [1, 1, 1] : [0.8, 0.94, 1])) : [solid('rockC', -0.24, 0.38, 0.18, [0.62, 0.22, 0.42], [0.62, 0.6, 0.62], CLS.SOIL), solid('block', 0.14, 0.4, 0.34, [0.56, 0.11, 0.13], [0.74, 0.5, 0.3], CLS.WOOD)])] }),
  sluice: (on, tint) => ({ tall: 2, parts: [...[-0.56, 0.56].map(x => solid('block', x, 0, 0, [0.18, 1.66, 0.28], [0.62, 0.6, 0.58], CLS.STONE)), solid('block', 0, 1.62, 0, [1.34, 0.16, 0.3], [0.7, 0.68, 0.64], CLS.STONE),
    solid('block', 0, on ? 0.82 : 0.05, 0, [0.92, 0.78, 0.12], [0.66, 0.46, 0.28], CLS.WOOD), ...[0.2, 0.55].map(v => solid('block', 0, (on ? 0.82 : 0.05) + v, 0.07, [0.94, 0.08, 0.04], [0.42, 0.42, 0.48], CLS.METAL)),
    ...[0, 1, 2, 3, 4, 5].map(i => { const a = i / 6 * Math.PI * 2 + (on ? 0.5 : 0); return solid('rockC', Math.cos(a) * 0.24, 1.86 + Math.sin(a) * 0.24, 0.1, [0.13, 0.13, 0.1], tint, CLS.METAL); }), solid('rockC', 0, 1.86, 0.12, [0.16, 0.16, 0.12], [0.96, 0.8, 0.36], CLS.METAL),
    solid('disc', 0, 0.02, 0.5, [1.0, 1, on ? 0.9 : 0.4], tint.map(v => v * 0.8), CLS.WATER),
    ...(on ? [solid('block', 0, 0.03, 0.14, [0.84, 0.74, 0.05], tint, CLS.WATER), ...[-0.26, 0.04, 0.3].map((x, i) => shining('block', x, 0.1 + i * 0.14, 0.18, [0.05, 0.3, 0.02], [0.86, 0.96, 1]))] : [])] }),
  // A suitcase that goes on the scales when told to, and a switch lever with its counterweight.
  suitcase: (on, tint) => ({ tall: 1.3, parts: [solid('block', 0, 0, 0, [1.3, 0.12, 0.9], [0.42, 0.46, 0.54], CLS.METAL), ...(on ? [shining('block', 0, 0.12, 0, [1.06, 0.04, 0.66], [1, 0.86, 0.5]), ...[-0.3, 0, 0.3].map(x => solid('crystal', x, 0.16, 0, [0.2, 0.3, 0.16], [0.98, 0.94, 0.82], CLS.SNOW))]
    : [solid('block', 0, 0.12, 0, [1.14, 0.8, 0.52], tint, CLS.WOOD), solid('block', 0, 0.48, 0, [1.16, 0.07, 0.54], tint.map(v => v * 0.6), CLS.WOOD), ...[-1, 1].flatMap(s => [solid('block', s * 0.34, 0.12, 0.27, [0.11, 0.8, 0.04], tint.map(v => Math.min(1, v * 1.4)), CLS.SOIL), solid('block', s * 0.34, 0.46, 0.3, [0.14, 0.14, 0.05], [0.94, 0.74, 0.38], CLS.METAL), solid('pillar', s * 0.14, 0.9, 0, [0.08, 0.16, 0.08], [0.94, 0.74, 0.38], CLS.METAL)]), solid('block', 0, 1.03, 0, [0.36, 0.1, 0.12], tint.map(v => v * 0.5), CLS.SOIL), solid('block', 0.06, 0.22, 0.28, [0.26, 0.2, 0.03], [0.98, 0.94, 0.82], CLS.SNOW)])] }),
  switch: (on, tint) => ({ tall: 1.9, parts: [solid('block', 0, 0, 0, [1.1, 0.22, 0.8], [0.4, 0.42, 0.48], CLS.STONE), solid('block', 0, 0.2, 0, [0.5, 0.4, 0.5], [0.34, 0.38, 0.46], CLS.METAL), ...[0, 1, 2, 3, 4].map(i => solid('pillar', (on ? 1 : -1) * (0.06 + i * 0.13), 0.5 + i * 0.22, 0, [0.13, 0.28, 0.13], [0.8, 0.84, 0.92], CLS.METAL)), solid('rockC', (on ? 1 : -1) * 0.68, 1.52, 0, [0.34, 0.34, 0.34], tint, CLS.METAL),
    solid('pillar', (on ? -1 : 1) * 0.36, 0.3, 0, [0.42, 0.26, 0.42], tint.map(v => v * 0.7), CLS.METAL), solid('pillar', 0, 0.2, -0.32, [0.1, 1.3, 0.1], [0.94, 0.92, 0.88], CLS.METAL), shining('rockC', 0, 1.42, -0.32, [0.28, 0.28, 0.2], on ? [0.4, 1, 0.56] : [1, 0.86, 0.5])] }),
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
  // The hiding places that were not the right one have nothing more to say once it is found.
  const settled = on && entity.kind !== 'toggle' || entity.kind === 'seek' && !!game?.looted.includes(entity.id.replace(/-\d+$/, ''));
  // A stone that asks a question is an ordinary standing stone.
  if (!DEVICES[entity.skin]) return { ...entityLook(library, { ...entity, type: 'stele' }), mark: on ? null : '?' };
  const lit = on || ['toggle', 'order', 'flip'].includes(entity.kind);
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
    // One clerk, one Alban, wherever they are met.
    const known = NPC[entity.id] || TRAVELLERS[entity.like] || (/\.(folk-tally|greffier)$/.test(entity.id) ? NPC.clerk : /\.(tale-)?alban$/.test(entity.id) ? NPC.alban : null) || (entity.id === 'village-bard' ? NPC.bard : type === 'ferry' ? NPC.marin : type === 'lostkeeper' ? NPC.tine : null);
    const custom = known && library.get(entity.id+'-body') && library.get(entity.id+'-head');
    const base = custom ? {parts:[{model:entity.id+'-body',scale:1,fineInk:true}],rim:true,multiview:true} : known
      ? { parts: humanParts(library, { variant: known.variant, colors: palette(known.colors), hood: known.hood ?? true, cape: known.cape ?? true, scale: known.scale, extras: known.extras }), rim: true }
      : entity.beast ? foeLook(library, ENEMIES[entity.beast], entity.beast) : villager(library, entity.like || entity.id);
    // A child is a small grown-up; whoever seeks has fireflies all around, as far as the light goes.
    if (entity.size) Object.assign(base, remade({ ...base }, parts => parts.map(part => sizedPart(part, entity.size))), { tall: base.tall * entity.size });
    if (entity.sight) base.parts.push(...Array.from({ length: 34 }, (_, i) => { const a = i / 34 * Math.PI * 2; return prop(library, 'ball', [0.17, 0.17, 0.17], { dx: Math.cos(a) * entity.sight, dz: Math.sin(a) * entity.sight, y: 0.35 + (i % 3) * 0.22, bob: true, turn: [0.17, 0, 0, 0, 0.17, 0, 0, 0, 0.17], tint: [1.5, 1.7, 0.5, 1], cls: CLS.EMISSIVE, flat: true }); }));
    const service = ['questgiver', 'elder', 'healer', 'smith', 'workshop', 'market', 'innkeeper', 'keeper', 'worldguide', 'farguide', 'delve-peddler', 'storychoice', 'ferry', 'mirrorsmith', 'lostkeeper'].includes(type);
    // A resident with work to give shows '!', and '?' once it can be handed in.
    const quest = type === 'townsfolk' && game ? townQuestFor(entity.id, game) : null;
    const status = quest ? townQuestStatus(game, quest) : null;
    const errand = entity.almanac ? almanacMark(entity, game) : entity.master && houseMark(entity, game) ? '!' : !status || status.completed ? null : !status.accepted ? '!' : status.ready ? '?' : null;
    // Moored beside him, the boat must not turn when he does.
    return {
      ...base, hostile: false, ...(known?.bust ? { bust: known.bust } : {}), ...(entity.boat ? { parts: [...base.parts, ...boatParts(library, entity.boat)] } : {}), tall: entity.beast ? base.tall : (base.multiview ? 2.96 : 2.45) * (entity.size || 1), npc: true, facesHero: !entity.boat, mark: service ? '!' : errand,
      light: entity.sight ? { color: [1.5, 1.35, 0.5], radius: entity.sight + 1, height: 1.6 } : known?.light ? { color: [1.6, 1, 0.45], radius: 3.6, height: 1.2 } : null,
    };
  }
  if (type === 'homeguest' && entity.guest !== 'nobody') {
    // Someone at the table: known faces keep their clothes, the others get their own.
    const known = NPC[entity.guest] || TRAVELLERS[GUEST_BY_ID[entity.guest].like], { tall = 1 } = GUEST_BY_ID[entity.guest], base = known
      ? { parts: humanParts(library, { variant: known.variant, colors: palette(known.colors), hood: false, cape: false, scale: known.scale, extras: known.extras }), rim: true } : villager(library, entity.id);
    return { ...base, parts: base.parts.map(part => ({ ...part, scale: part.scale * tall })), tall: 2.45 * tall, npc: true, facesHero: true, mark: game && !game.home.seen.includes(entity.guest) ? '!' : null, light: known?.light ? { color: [1.4, 1, 0.7], radius: 3.6, height: 1.2 } : null };
  }
  if (['homepiece', 'souvenir', 'homecat', 'homeguest'].includes(type)) return homeLook(entity, game, EXHIBITS);
  switch (type) {
    // What only stands in the way: the thing itself is drawn with the land.
    case 'solid': return { parts: [], tall: 0.1 };
    case 'festoon': return festoonLook(entity, game);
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
    case 'portal': if (entity.skin === 'mirror') return mirrorLook(library, entity); if (entity.skin === 'pit') return pitLook(); if (entity.skin === 'bubble') return bubbleLook(entity); if (entity.skin === 'closet') return closetLook(entity); if (entity.skin === 'tube') return tubeLook(entity); if (entity.skin === 'trunk') return trunkLook(entity); if (entity.skin === 'chute') return chuteLook(entity); if (entity.skin === 'handcar') return handcarLook(entity); if (entity.skin === 'dumbwaiter') return dumbwaiterLook(entity); if (entity.skin === 'pillowslide') return pillowslideLook(entity); return { parts: [prop(library, 'marker', [0.45, 0.55, 0.45], { tint: [1, 0.82, 0.42, 1], y: 0.9, flat: true, spin: true, bob: true })], tall: 1.5, mark: '>', light: { color: [1.4, 1, 0.45], radius: 2.6, height: 1 } };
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
    case 'notice': if (entity.look) return noticeLook(entity, game); return { parts: [prop(library, 'signpost', 1.3)], tall: 1.3, mark: '?' };
    case 'delve-altar': return { parts: [prop(library, 'block', [1.2, 0.7, 0.8], { tint: [0.55, 0.52, 0.6, 1], cls: CLS.STONE }), prop(library, 'flame', [0.4, 0.7, 0.4], { y: 0.7, tint: [0.6, 0.85, 1, 1], flat: true, sway: 0.1 })], tall: 1.5, mark: '&', light: { color: [0.6, 1, 2], radius: 4, height: 1.3 } };
    case 'delve-shrine': return { parts: [prop(library, 'rockB', [1.1, 0.5, 1.0], { tint: [0.46, 0.54, 0.64, 1], cls: CLS.STONE }), prop(library, 'crystal', [0.52, 1.1, 0.52], { y: 0.55, tint: [0.45, 0.92, 1, 1], cls: CLS.CRYSTAL, bob: true, spin: true })], tall: 1.7, mark: '&', light: { color: [0.45, 1.1, 1.9], radius: 4.5, height: 1.4 } };
    case 'delve-coffer': return { parts: [prop(library, 'chest', 1.18, { tint: [0.74, 0.56, 0.34, 1], cls: CLS.WOOD }), prop(library, 'crystal', [0.24, 0.28, 0.24], { y: 0.72, dz: 0.26, tint: [1, 0.82, 0.34, 1], cls: CLS.EMISSIVE, flat: true })], tall: 1.2, mark: '$', light: { color: [1.5, 1.1, 0.45], radius: 3.4, height: 1.0 } };
    case 'delve-brazier': return { parts: [prop(library, 'pillar', [0.72, 0.65, 0.72], { tint: [0.34, 0.32, 0.36, 1], cls: CLS.METAL }), prop(library, 'flame', [0.58, 0.95, 0.58], { y: 0.65, tint: [1, 0.58, 0.18, 1], cls: CLS.EMISSIVE, flat: true, sway: 0.14 })], tall: 1.6, mark: '^', light: { color: [1.9, 1.0, 0.35], radius: 5.2, height: 1.4, flicker: 0.14 } };
    case 'delve-oracle': return { parts: [prop(library, 'pillar', [0.68, 1.55, 0.38], { tint: [0.5, 0.46, 0.62, 1], cls: CLS.STONE }), prop(library, 'crystal', [0.34, 0.48, 0.34], { y: 1.58, tint: [0.82, 0.65, 1, 1], cls: CLS.EMISSIVE, bob: true })], tall: 2.0, mark: '?', light: { color: [1.0, 0.72, 1.85], radius: 4.2, height: 1.6 } };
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
