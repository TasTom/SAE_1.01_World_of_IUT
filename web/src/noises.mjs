// Which recorded noise goes with what: plain data and rules, no sound here (audio.mjs plays them).
import { bodyOf } from './attacks.mjs';
import { TALE_PIECES } from './tales/index.mjs';

// The voice of each body of attacks.mjs.
const VOICES = {
  'cry-beast': ['habits', 'chienne', 'gueule', 'griffes', 'cornes', 'sabots', 'groin', 'ourse', 'voeu', 'somnambule'], 'cry-small': ['contretemps', 'whatsit', 'gadget', 'thingum', 'bouchon', 'crocs', 'laine', 'poussiere', 'compte'], 'cry-bug': ['pinces', 'dard', 'graine', 'chaussette', 'ecrevisse'], 'cry-bird': ['bec', 'tattler', 'broodhen', 'vanecock', 'goldgoose', 'scholowl'],
  'cry-slime': ['bigtongue', 'stainling', 'bigblot', 'ventouse', 'bave', 'poisson', 'encre', 'champi', 'sucre', 'gateau', 'levain', 'perdu'], 'cry-man': ['registrar', 'bellman', 'fourmouths', 'hindthought', 'concierge', 'monitor', 'grudge', 'porter', 'lookout', 'hatcher', 'bonesetter', 'clerk', 'cooper', 'timekeeper', 'jailer', 'upfinger', 'bureaucrat', 'stargazer', 'ceremonie', 'gueux', 'maillet', 'outil', 'lance', 'mer', 'royal', 'noye', 'feuilles', 'pareil', 'desire', 'lunaire', 'controleur', 'comite', 'marchand'],
  'cry-shade': ['whatsername', 'occasion', 'ombre', 'esprit', 'dispute', 'nuee', 'comete', 'chut', 'dernier'], 'cry-giant': ['nobodyknows', 'namelessbell', 'rubberstamp', 'psyche', 'bigpill', 'cobble', 'greatslate', 'oldring', 'greatdoor', 'bang', 'bigshell', 'heldsob', 'grandoui', 'chairman', 'bignon', 'bigwinner', 'allanswer', 'pierre', 'essai', 'souslit', 'plomb'], 'cry-wood': ['battledore', 'doorwalker', 'gapingtrunk', 'lidhopper', 'ironnut', 'stubbornegg', 'bouncer', 'nodder', 'okstamp', 'proudpawn', 'sixdie', 'chatglobe', 'racine', 'battant', 'marches', 'maison', 'portant', 'escabeau', 'armoire', 'malle', 'balai', 'valise', 'bagages', 'chariot', 'tambour', 'boomerang', 'petrin', 'claquee', 'trousseau'], 'cry-fire': ['flamme', 'vapeur', 'locomotive'], 'cry-metal': ['truthscale', 'cupgiant', 'labeller', 'lame', 'cles', 'rouage', 'vacarme'], 'cry-clock': ['heure', 'reveil'],
  'cry-paper': ['scrawl', 'earworm', 'draughtling', 'bigdraught', 'pillowguard', 'softcushion', 'hoprosette', 'flytag', 'papier', 'tampon', 'carton', 'cadeau', 'colis'], 'cry-cloth': ['rodeuse', 'soulier', 'essayage', 'couture', 'drap', 'rideau', 'mouchoir', 'parapluie', 'oreiller'], 'cry-table': ['table'], 'cry-glass': ['brimcup', 'greatscope', 'porcelaine', 'verre', 'glace', 'boude', 'soupiere'],
};
for (const { foe } of TALE_PIECES) if (foe) VOICES[foe.voice].push('conte-' + foe.name);
const VOICE_OF = Object.fromEntries(Object.entries(VOICES).flatMap(([cry, bodies]) => bodies.map(body => [body, cry])));
/** The voice of a creature; what is large speaks lower. */
export const voiceOf = (id, enemy) => ({ name: VOICE_OF[bodyOf(id, enemy.name)], rate: enemy.boss ? 0.78 : 1 });

const GROUNDS = {
  'step-grass': ['grass', 'moss', 'forestfloor', 'flower', 'wheat'], 'step-sand': ['sand', 'path', 'shore', 'ash', 'soil'], 'step-snow': ['snow', 'snowground', 'ice'], 'step-wood': ['wood', 'plank'],
  'step-stone': ['cobble', 'flagstone', 'stonefloor', 'slate', 'rockfloor', 'crystal', 'stone', 'china'], 'step-metal': ['copper', 'gold'], 'step-wet': ['marshfloor', 'wetground'], 'step-water': ['water', 'waterdeep'],
  'step-cloth': ['cloth1', 'cloth2', 'cloth3', 'cloth4', 'thread', 'linen'], 'step-paper': ['page', 'script'],
};
const GROUND_OF = Object.fromEntries(Object.entries(GROUNDS).flatMap(([step, colors]) => colors.map(color => [color, step])));
/** What the ground sounds like underfoot. Things laid on a floor sound like the floor. */
export function stepOf(area, x, y) {
  const at = (dx, dy) => GROUND_OF[area.colors?.[Math.round(y) + dy]?.[Math.round(x) + dx]];
  if (area.interior) return at(0, 0) === 'step-stone' ? 'step-stone' : 'step-wood';
  return at(0, 0) || at(1, 0) || at(-1, 0) || at(0, 1) || at(0, -1) || (area.dungeon || area.generated ? 'step-stone' : 'step-grass');
}

const LANDS = { bolt: 0.46, rain: 0.5, burst: 0.4, gust: 0.4, wave: 0.5, mud: 0.4, spikes: 0.38, drain: 0.34, slash: 0.3, seed: 0.55 };
const ARMS = { slash: 'hit-blade', smash: 'hit-smash', thrust: 'hit-thrust' };
const MATTER = { gust: 'air', wave: 'eau', rain: 'eau', mud: 'terre', spikes: 'terre', seed: 'terre' };
const STILL = { shield: 'shield', aura: 'aura', smoke: 'smoke', drain: 'smoke' };
// One gesture of the traveller, or of the beast at their side.
function gesture({ clip, fx, element, struck = [] }, at, drunk) {
  const lands = at + (LANDS[fx] || 0.4), met = struck.some(one => one.dealt > 0);
  if (fx === 'heal') return [{ name: drunk ? 'flask' : 'heal', at: at + 0.1 }];
  if (STILL[fx]) return [{ name: STILL[fx], at: at + 0.12 }, ...(fx === 'drain' && element ? [{ name: element, at: lands, gain: 0.5 }] : [])];
  if (fx === 'slash') return [
    clip === 'shoot' ? { name: 'bow', at: at + 0.02 } : { name: 'swing', at: Math.max(0, lands - 0.17) },
    met ? { name: clip === 'shoot' ? 'hit-arrow' : ARMS[clip] || 'hit-blade', at: lands } : { name: 'parry', at: lands },
    ...(element && met ? [{ name: element, at: lands + 0.03, gain: 0.4 }] : []),
  ];
  return [{ name: element || MATTER[fx] || 'braise', at: Math.max(0, lands - 0.12) }];
}
const GENTLE = { heal: 'heal', aura: 'aura' };
/**
 * A whole turn as the scene shows it: [{ name, at, gain, rate }], `at` in seconds. The waits
 * are those of StageView.play. `voices`: one voiceOf per creature.
 */
export function turnNoises({ friend, hero, foes = [] }, voices = [], drunk = false) {
  const told = []; let at = 0;
  if (friend) { told.push({ name: 'cry-small', at: 0.05, gain: 0.8 }, ...gesture(friend, at)); at += 0.8; }
  if (hero) { told.push(...gesture(hero, at, drunk)); at += 0.8; }
  foes.forEach((one, i) => {
    const lands = at + (LANDS[one.fx] || 0.4), voice = voices[one.index] || { name: 'cry-man' }, soft = i ? 0.6 : 0.85;
    if (one.fx !== 'smoke') told.push({ ...voice, at, gain: GENTLE[one.fx] ? soft * 0.6 : soft });
    if (GENTLE[one.fx]) told.push({ name: GENTLE[one.fx], at: at + 0.15, gain: 0.5 });
    else if (one.dealt > 0) { told.push({ name: 'hurt', at: lands, gain: i ? 0.8 : 1 }); if (one.element) told.push({ name: one.element, at: lands, gain: 0.35 }); }
    else if (one.fx !== 'smoke') told.push({ name: 'parry', at: lands, gain: 0.7 });
    at += foes.length > 1 ? 0.42 : 0;
  });
  return told.sort((a, b) => a.at - b.at);
}

const METAL = /maille|plaque|plastron|cuirasse|armure|haubert|fer|acier|bronze|cuivre|laiton|écailles/i;
/** What is heard when something is put on. */
export const wearNoise = item => (item?.kind === 'weapon' ? 'draw' : item?.kind === 'armor' ? (METAL.test(item.name) ? 'wear-metal' : 'wear-cloth') : 'jewel');
export const CRAFT_NOISE = { cueillette: 'pluck', mine: 'dig', forge: 'anvil', couture: 'wear-cloth', bijou: 'jewel', alchimie: 'flask' };

// The nearest thing the browser can make by itself, while the recordings are not there.
export const STAND_IN = {
  'hit-blade': 'blade', 'hit-smash': 'blade', 'hit-thrust': 'blade', 'hit-arrow': 'blade', feu: 'spark', eau: 'spark', terre: 'spark', air: 'spark', braise: 'spark', shield: 'guard', parry: 'guard',
  hurt: 'hurt', flask: 'flask', heal: 'flask', meet: 'meet', deed: 'deed', coin: 'coin', find: 'find', pluck: 'find', dig: 'find', talk: 'talk', page: 'page', door: 'door', road: 'door', draw: 'find', 'wear-metal': 'find', 'wear-cloth': 'find', jewel: 'find', anvil: 'guard',
};
