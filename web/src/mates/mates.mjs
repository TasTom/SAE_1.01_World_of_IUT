// The companions of the road: six people, one at a time, beside the beast if there is one.
// Each file holds a voice, a tale and its places. Pure data; rules in rules.mjs.
import { HUGUES, HUGUES_QUESTS, HUGUES_PLACES, HUGUES_BEASTS } from './hugues.mjs';
import { BALBINE, BALBINE_QUESTS, BALBINE_PLACES, BALBINE_BEASTS } from './balbine.mjs';
import { DOMITILLE, DOMITILLE_QUESTS, DOMITILLE_PLACES, DOMITILLE_BEASTS } from './domitille.mjs';
import { LANCELIN, LANCELIN_QUESTS, LANCELIN_PLACES, LANCELIN_BEASTS } from './lancelin.mjs';
import { GODEFROY, GODEFROY_QUESTS, GODEFROY_PLACES, GODEFROY_BEASTS } from './godefroy.mjs';
import { PENOMBRE, PENOMBRE_QUESTS, PENOMBRE_PLACES, PENOMBRE_BEASTS } from './penombre.mjs';

export const MATES = [HUGUES, BALBINE, DOMITILLE, LANCELIN, GODEFROY, PENOMBRE];
export const MATE_BY_ID = Object.fromEntries(MATES.map(one => [one.id, one]));
export const MATE_IDS = MATES.map(one => one.id);
export const MATE_QUESTS = { hugues: HUGUES_QUESTS, balbine: BALBINE_QUESTS, domitille: DOMITILLE_QUESTS, lancelin: LANCELIN_QUESTS, godefroy: GODEFROY_QUESTS, penombre: PENOMBRE_QUESTS };
export const MATE_TALES = Object.fromEntries(MATES.map(one => [one.id, { name: one.tale, steps: MATE_QUESTS[one.id], road: true }]));
const PLACES = [...HUGUES_PLACES, ...BALBINE_PLACES, ...DOMITILLE_PLACES, ...LANCELIN_PLACES, ...GODEFROY_PLACES, ...PENOMBRE_PLACES];
const BEASTS = [HUGUES_BEASTS, BALBINE_BEASTS, DOMITILLE_BEASTS, LANCELIN_BEASTS, GODEFROY_BEASTS, PENOMBRE_BEASTS];

/** A companion as somebody one can talk to, at home or on the road. */
export const bodyOf = id => { const one = MATE_BY_ID[id]; return { id: 'route.' + id, x: one.at[0], y: one.at[1], type: 'townsfolk', glyph: 'N', name: one.title, like: 'route-' + id, art: 'hero', text: one.text, mate: id }; };

export function layMates(world) {
  const put = (area, e) => (e.type === 'enemy' ? world[area].entities : (world[area].crew ??= [])).push(e);
  for (const one of MATES) put(one.area, bodyOf(one.id));
  for (const { area, ...e } of PLACES) put(area, e);
}
export const mateEnemies = ENEMIES => Object.fromEntries(BEASTS.flatMap(({ foes }) => Object.entries(foes)).map(([id, { from, ...more }]) => [id, { ...ENEMIES[from], ...more }]));
export const MATE_BESTIARY = BEASTS.flatMap(({ pages }) => pages);

/** At the traveller's table, once they know each other well enough and walk apart. */
export const MATE_GUESTS = MATES.map(one => ({ id: 'mate-' + one.id, name: one.name, art: 'hero', like: 'route-' + one.id, when: game => (game.mates?.trust[one.id] || 0) >= 35 && game.mates.with !== one.id, ...one.guest }));
