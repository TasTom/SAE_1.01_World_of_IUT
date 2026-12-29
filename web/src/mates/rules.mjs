// What the traveller is to the companions: who walks along, how far the trust goes, what was already said.
// Nothing reads the clock: the road is counted in steps. State: plain data, see newMates().
import { holds } from '../lair-builder.mjs';
import { homeOpen } from '../home.mjs';
import { placeOf } from '../orders/rules.mjs';
import { MATES, MATE_BY_ID, MATE_IDS, MATE_QUESTS } from './mates.mjs';

export const TRUST = [0, 12, 35, 70, 120];
export const RANK_NAMES = ['On fait connaissance', 'On marche au même pas', 'On partage la soupe', 'On se dit les choses', 'De la famille'];
export const WARMTH = { fight: 1, boss: 3, land: 3, talk: 5, step: 12 };
const MOST = 999, STRONGER = 0.1, PAUSE = { recall: 250, idle: 900 };
export const newMates = () => ({ met: [], with: null, trust: {}, talks: {}, told: [], at: 0 });

export const mateOf = game => MATE_BY_ID[game.mates?.with] || null;
export const metMate = (game, id) => !!game.mates?.met.includes(id);
export const trustOf = (game, id) => game.mates?.trust[id] || 0;
/** From 1 to 5; 0 for somebody not met yet. */
export const rankWith = (game, id) => (metMate(game, id) ? TRUST.filter(n => n <= trustOf(game, id)).length : 0);
export const toCloser = (game, id) => { const rank = rankWith(game, id); return rank && rank < TRUST.length ? { from: TRUST[rank - 1], to: TRUST[rank], have: trustOf(game, id) } : null; };
export function warm(game, id, amount, log) {
  if (!metMate(game, id)) return;
  const before = rankWith(game, id); game.mates.trust[id] = Math.min(MOST, trustOf(game, id) + amount);
  const now = rankWith(game, id), { name } = MATE_BY_ID[id];
  if (now > before) log(game, `${name} et vous : ${RANK_NAMES[now - 1].toLowerCase()}. Confiance ${now} sur ${TRUST.length}.`);
}
/** A fight won together. */
export const wonTogether = (game, boss, log) => { const one = mateOf(game); if (!one) return; warm(game, one.id, boss ? WARMTH.boss : WARMTH.fight, log); if (boss) log(game, one.boss[game.steps % one.boss.length]); };

export const mateTraits = game => { const one = mateOf(game); return one ? [one.trait, ...(rankWith(game, one.id) >= TRUST.length ? [one.close] : [])] : []; };
/** What a companion does in a fight, a little better with each step of trust. */
export function moveOf(game, id) {
  const { move } = MATE_BY_ID[id], more = 1 + STRONGER * (Math.max(1, rankWith(game, id)) - 1);
  return { rest: 5, ...move, ...Object.fromEntries(['hit', 'shield', 'heal', 'mana'].filter(key => move[key]).map(key => [key, move[key] * more])) };
}

/** For quests of a companion: told only to those who have come far enough together. */
export const mateOpen = (game, quest) => !quest.mate || !!game?.townQuests?.completed.includes(quest.id) || !!game && rankWith(game, quest.mate.id) >= quest.mate.rank;
/** The next talk by a fire, or null. */
export const waitingTalk = (game, id = game.mates?.with) => { const at = game.mates?.talks[id] || 0; return id && at < rankWith(game, id) ? MATE_BY_ID[id].talks[at] || null : null; };
/** The step to come, taken up or not; null once the tale is told. `shut`: the trust still wanted. */
export function mateStep(game, id) {
  const steps = MATE_QUESTS[id], quest = steps.find(one => !game.townQuests.completed.includes(one.id)); if (!quest) return null;
  return { quest, step: quest.tale, of: steps.length, shut: mateOpen(game, quest) ? 0 : quest.mate.rank };
}
/** What the journal says of a companion's tale that waits, or null. */
export function matesNext(game) {
  const one = mateOf(game), next = one && mateStep(game, one.id); if (!next || next.shut || game.townQuests.accepted.includes(next.quest.id)) return null;
  return { name: one.tale, step: next.step, of: next.of, where: `${one.name} a quelque chose à vous dire. ${next.quest.where}` };
}

// --- On the road -------------------------------------------------------------------------------------
const NEAR = { village: 'valombre', forest: 'valombre', crossroads: 'valombre', abbey: 'valombre', marsh: 'valombre' };
export function landOf(area) {
  const head = area.replace(/^in-/, '').split(/[.-]/)[0];
  return NEAR[head] || (head === 'isle' || head === 'court' ? head : placeOf(area));
}
const LAST = { noce: 'noce', large: 'large', confins: 'confins', fete: 'fete', quatre: 'quatre' };
const told = (game, tale) => { const own = game.townQuests.completed.filter(id => id.startsWith(LAST[tale] + '.tale')); return own.some(id => Object.hasOwn(ENDS, tale) && id === ENDS[tale]); };
const ENDS = {};
/** The last step of each great tale, given by town-quests.mjs so that nothing here has to know their length. */
export const setEnds = tales => { for (const tale of Object.keys(LAST)) ENDS[tale] = tales[tale].steps.at(-1).id; };
const moved = (when, game) => (!when.house || game.orders?.id === when.house) && (!when.beast || !!game.strays?.friend) && (!when.home || homeOpen(game) && game.home.done.length > 0) && (!when.tale || told(game, when.tale)) && holds(when, game);

/** What the companion says now, if there is something; it is then said. Between two actions, never during a talk. */
export function remark(game, log) {
  const one = mateOf(game), mates = game.mates; if (!one || game.ui) return null;
  const say = (key, text) => { if (key) mates.told.push(key); mates.at = game.steps; log(game, text); return { mate: one, text }; };
  const land = landOf(game.area), fresh = land && one.lands[land] && `${one.id}.${land}`;
  if (fresh && !mates.told.includes(fresh)) { const said = say(fresh, one.lands[land]); warm(game, one.id, WARMTH.land, log); return said; }
  const quiet = game.steps - mates.at;
  if (quiet >= PAUSE.recall) { const back = one.recalls.find(({ key, when }) => !mates.told.includes(`${one.id}:${key}`) && moved(when, game)); if (back) return say(`${one.id}:${back.key}`, back.text); }
  return quiet >= PAUSE.idle ? say(null, one.idle[Math.floor(game.steps / PAUSE.idle) % one.idle.length]) : null;
}

const KEYS = new Set(MATES.flatMap(one => [...Object.keys(one.lands).map(land => `${one.id}.${land}`), ...one.recalls.map(({ key }) => `${one.id}:${key}`)]));
export function validateMates(raw, requireValue, steps = Infinity, pairs = []) {
  if (raw === undefined) return newMates();
  const plain = value => !!value && typeof value === 'object' && !Array.isArray(value), whole = (value, max) => Number.isSafeInteger(value) && value >= 0 && value <= max, once = list => Array.isArray(list) && new Set(list).size === list.length;
  requireValue(plain(raw) && once(raw.met) && raw.met.every(id => MATE_IDS.includes(id)) && (raw.with === null || raw.met.includes(raw.with)) && whole(raw.at, Number.MAX_SAFE_INTEGER) && raw.at <= steps, 'Compagnons invalides.');
  requireValue(plain(raw.trust) && Object.entries(raw.trust).every(([id, n]) => raw.met.includes(id) && whole(n, MOST)) && plain(raw.talks) && Object.entries(raw.talks).every(([id, n]) => raw.met.includes(id) && whole(n, MATE_BY_ID[id].talks.length) && n <= TRUST.filter(at => at <= (raw.trust[id] || 0)).length), 'Confiance des compagnons invalide.');
  requireValue(once(raw.told) && raw.told.every(key => KEYS.has(key) || pairs.includes(key)), 'Paroles des compagnons invalides.');
  return { met: [...raw.met], with: raw.with, trust: { ...raw.trust }, talks: { ...raw.talks }, told: [...raw.told], at: raw.at };
}
