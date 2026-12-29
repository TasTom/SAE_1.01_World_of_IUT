// What the traveller knows of the world, for the map of the Atlas. No browser here.
import { WORLD, REGIONS, EPILOGUE_REGIONS, FAR_REGIONS, THIRD_REGIONS, ALL_REGIONS } from './world.mjs';
import { LANDS, STOPS, ISLES, SHORES, spotOf, lairOf, placeOf } from './world-map.mjs';

const EPILOGUE = new Set(EPILOGUE_REGIONS.map(region => region.id)), FAR = new Set(FAR_REGIONS.map(region => region.id)), THIRD = new Set(THIRD_REGIONS.map(region => region.id));
const VALOMBRE = ['village', 'forest', 'abbey', 'prelude'];
const done = (game, id) => game.campaign.completed.includes(id + '.main');
export const epilogueOpen = game => REGIONS.every(region => done(game, region.id)) || EPILOGUE_REGIONS.some(region => game.visited.includes(region.id + '.town'));
export const outlandsOpen = game => game.visited.includes('outlands') || EPILOGUE_REGIONS.some(region => done(game, region.id));

// The path behind the hill is walked once the street of the first beach has its sign.
export const thirdOpen = game => game.townQuests.completed.includes('large.tale10') || THIRD_REGIONS.some(region => game.visited.includes(region.id + '.town'));

// A region behind another is heard of once the keeper of the first has been answered.
export const thirdKnown = (game, id) => {
  const i = THIRD_REGIONS.findIndex(region => region.id === id), before = THIRD_REGIONS[i - 1];
  return game.visited.includes(id + '.town') || thirdOpen(game) && (!before || game.defeated.includes(before.id + '.keep.foe'));
};

// The place of the map where the game is being played, and the exact spot of the traveller.
export function whereabouts(game) {
  const inner = /^in-([a-z]+)-/.exec(game.area)?.[1], [head, part] = (inner || game.area).split('.');
  const id = /^rift-/.test(game.area) ? game.campaign.expedition.region : VALOMBRE.includes(head) || head === 'act' || head === 'noce' || head === 'ordre' ? 'valombre' : head === 'confins' ? 'outlands' : head === 'fete' ? 'appel' : head;
  if (head === 'isle' || head === 'court') { const isle = head === 'isle' ? part : 'cursed'; return { id: isle, at: ISLES[isle].origin }; }
  if (STOPS[id] || SHORES[id]) return { id, at: spotOf(id) };
  if (!LANDS[id]) return null;
  if (LANDS[id][part]) return { id, at: placeOf(id, part) };
  const town = spotOf(id), door = lairOf(id);
  const deep = part === 'lair' || head === 'abbey', out = part === 'wild' || head === 'forest';
  return { id, at: deep ? door : out ? [0, 1].map(k => town[k] * 0.45 + door[k] * 0.55) : town };
}

export function knowledge(game) {
  const been = prefix => game.visited.some(id => id.startsWith(prefix + '.')), here = whereabouts(game)?.id;
  const state = { valombre: 'seen' }, lit = {}, lair = {};
  for (const { id } of ALL_REGIONS) {
    state[id] = been(id) || here === id ? 'seen' : FAR.has(id) ? (outlandsOpen(game) ? 'known' : 'hidden') : THIRD.has(id) ? (thirdKnown(game, id) ? 'known' : 'hidden') : EPILOGUE.has(id) ? (epilogueOpen(game) ? 'known' : 'hidden') : 'known';
    lit[id] = done(game, id);
    for (const key of ['lair', 'lair2']) lair[key === 'lair' ? id : id + '.lair2'] = game.visited.includes(id + '.' + key) ? (game.defeated.includes(id + '.' + key + '.boss') ? 'won' : 'found') : null;
    lair[id + '.hamlet'] = game.visited.includes(id + '.hamlet') ? 'found' : null;
  }
  lit.valombre = !!game.flags.ending;
  lair.valombre = game.visited.includes('abbey') ? (game.defeated.includes('sentinel') ? 'won' : 'found') : null;
  const visited = id => game.visited.includes(id);
  state.crossroads = visited('crossroads') ? 'seen' : 'known';
  state.citadel = visited('citadel') ? 'seen' : visited('crossroads') ? 'known' : 'hidden';
  state.outlands = visited('outlands') ? 'seen' : outlandsOpen(game) ? 'known' : 'hidden';
  // The first beach of the land without a name: its street, its sign, and whose doors.
  state.large = visited('large.greve') || here === 'large' ? 'seen' : 'hidden';
  const { completed, events, choices } = game.townQuests;
  lit.large = events.includes('trial:large.tale9') || completed.includes('large.tale9');
  lair.large = completed.includes('large.tale10') ? 'found' : null;
  lair['large.red'] = state.large === 'seen' && choices['large.tale6'] !== 'stay' ? 'found' : null;
  return { state, lit, lair };
}
/** The beach bears the name that was painted on its sign. */
// The land past the first beach gets the name the traveller gives it, at the very end of its story.
export const thirdName = game => ({ called: 'Les Terres Appelées', supper: 'La Terre d\'À-Table', violet: 'La Violette' })[game.townQuests.choices['appel.turn']] || 'Terre sans nom';
export const shoreName = game => ({ marches: 'Quinze-Marches', ici: 'Ici' })[game.townQuests.choices['large.tale10']] || WORLD['large.greve'].name;
// The refuges of a place, the first one being the usual.
export const refugesOf = id => [refugeOf(id), ...(WORLD[id + '.hamlet'] ? [id + '.hamlet'] : [])].filter(Boolean);
// The refuge the quick travel leads to, or null.
export const refugeOf = id => (id === 'valombre' ? 'village' : id === 'large' ? 'large.greve' : STOPS[id] ? (WORLD[id].safe ? id : null) : id + '.town');
