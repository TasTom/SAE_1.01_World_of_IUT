// Creatures that travel together. Who comes along, in which part, and what each part does
// in a fight. Read from the creature on the map alone: the same one always has the same
// company, and nothing about it needs saving. The engine plays it (see engine.mjs).
import { ENEMIES } from './world.mjs';

// hp, force: shares of what the same creature would be alone.
export const ROLES = {
  guard: { name: 'Garde du corps', said: 'Le garde du corps', hp: 1.3, force: 0.7, pattern: ['attack', 'attack', 'heavy'],
    does: 'Tant qu\'il est debout, il prend la moitié des coups portés aux autres.' },
  healer: { name: 'Garde-malade', said: 'Le garde-malade', hp: 0.8, force: 0.7, pattern: ['attack', 'tend'],
    does: 'Un tour sur deux, il soigne le plus blessé des siens.' },
  brute: { name: 'Grosse brute', said: 'La grosse brute', hp: 0.85, force: 1.25, pattern: ['attack', 'gather', 'crush'], young: ['attack', 'attack', 'heavy'],
    does: 'Frappe rarement, et beaucoup trop fort.' },
};
const ORDER = Object.keys(ROLES);
// What each one is worth, by the size of the company: [life, strength of the blows].
// Before level 10 a traveller has no answer to two blows a turn: they share more of it.
const YOUNG = [0.58, 0.48];
const PART = { 2: [0.64, 0.6], 3: [0.48, 0.44], 4: [0.4, 0.35] };
// A warden stays himself; the others only help.
const CHIEF = { 2: [0.85, 0.8], 3: [0.78, 0.72], 4: [0.72, 0.65] }, HELP = { 2: [0.32, 0.3], 3: [0.28, 0.26], 4: [0.25, 0.22] };
const CALLED = [0.11, 0.18];
export const LEADING = [1, 0.75]; // a keeper that called lets the others strike a little
export const COVER = 0.5;     // what still reaches someone standing behind a bodyguard
export const TEND = 0.28;     // of the healer's own life, given to the one who is tended
export const PAY = 0.2;       // more experience and gold for each one beyond the first
export const PACK_WOUND = 0.7; // a flame shared by several bites each of them less

export const hashOf = text => { let n = 2166136261; for (const c of text) n = Math.imul(n ^ c.charCodeAt(0), 16777619); n ^= n >>> 15; return (Math.imul(n, 2246822507) >>> 0) / 4294967296; };
export const levelOf = e => e.minor?.level || e.level || ENEMIES[e.enemy]?.tier || 1;

// Those of the same country.
function kinOf(enemy) {
  if (enemy === 'wolf') return ['wolf'];
  if (enemy === 'shade') return ['shade', 'wolf'];
  if (enemy === 'watcher') return ['watcher', 'shade'];
  const [, home, kind] = /^(.*?)\.(?:lair2?\.)?(foe|delve|warden|boss)\d*$/.exec(enemy) || [];
  if (!home) return [];
  const root = `${home}.${kind === 'delve' ? 'delve' : 'foe'}`;
  return [0, 1, 2, 3].map(n => root + n).filter(id => ENEMIES[id]);
}
const helper = (e, kin, role, part, n) => {
  const level = levelOf(e), named = e.minor?.sized && { name: 'Oublie : ' + ENEMIES[kin].name };
  return { enemyId: kin, role, part, beat: n, scale: e.scale || 0, affix: null,
    ...(e.minor || ENEMIES[kin].tier && !e.scale && !/delve/.test(kin) ? { level: 1, minor: { ...e.minor, level, xp: 0, gold: 0, brute: false, ...named } } : { level: e.level || 1, minor: null }) };
};

// What is met again under the same number is not always the same creature.
const markOf = e => (/^(rift-|bounty\.)/.test(e.id) ? `${e.id} ${e.name} ${levelOf(e)}` : e.id);

/** How many stand together on this spot of the map, the one that is seen included. */
export function packSize(e) {
  if (e.pack) return e.pack.length;
  const base = ENEMIES[e.enemy], level = levelOf(e);
  if (!base || base.boss || e.elite || e.minor?.brute || e.minor?.sized?.rage || e.enemy.startsWith('bete.') || level < 3 || !kinOf(e.enemy).length) return 1;
  if (/warden$/.test(e.enemy)) return level < 20 ? 2 : level < 60 ? 3 : 4;
  const chance = hashOf(markOf(e)), size = hashOf(markOf(e) + '/n');
  if (chance > (level < 10 ? 0.4 : level < 30 ? 0.5 : 0.6)) return 1;
  return level < 10 ? 2 : level < 30 ? (size < 0.6 ? 2 : 3) : size < 0.35 ? 2 : size < 0.75 ? 3 : 4;
}
/** The company of a creature: its own part, then the others. Empty when it is alone. */
export function packOf(e) {
  if (e.pack) return e.pack;
  const size = packSize(e); if (size < 2) return [];
  const kin = kinOf(e.enemy), first = Math.floor(hashOf(markOf(e) + '/r') * 3), chief = /warden$/.test(e.enemy), part = chief ? CHIEF[size] : levelOf(e) < 10 ? YOUNG : PART[size];
  // Two crushing blows on the same turn would leave no answer: the first one keeps his.
  const heavy = !!(ENEMIES[e.enemy].pattern?.includes('crush') || e.minor?.sized?.pattern?.includes('crush'));
  // Four of them: one of each, behind the first.
  const roles = Array.from({ length: size - 1 }, (_, n) => ORDER[(first + n) % 3]);
  return [{ part, role: null, beat: 0 }, ...roles.map((role, n) => helper(e, kin[Math.floor(hashOf(markOf(e) + '/' + n) * kin.length)], role, chief ? HELP[size] : part, n)).map(one => (heavy ? { ...one, soft: true } : one))];
}
/** Those a keeper of the depths calls when it is half beaten: to stand before it, to mend
 *  it, never to strike hard, it does that very well itself. They leave if it falls. */
export function calledBy(entityId, enemyId) {
  const base = ENEMIES[enemyId]; if (!base?.boss || !/(lair2?|court\.h\d+)\.boss$/.test(enemyId) || base.tier < 20) return [];
  const kin = kinOf(enemyId), first = Math.floor(hashOf(entityId + '/r') * 2); if (!kin.length) return [];
  return Array.from({ length: base.tier < 60 ? 1 : 2 }, (_, n) => ({ ...helper({ id: entityId, enemy: enemyId, minor: { level: base.tier } }, kin[n % kin.length], ORDER[(first + n) % 2], CALLED, n), called: true }));
}
/** What a part makes of a creature. */
export function packed(enemy, part, role, level = 1, soft = false) {
  if (!enemy || !part) return enemy;
  const as = ROLES[role];
  return { ...enemy, hp: Math.max(1, Math.round(enemy.hp * part[0] * (as?.hp || 1))), force: part[1] * (as?.force || 1), role: role || null, said: enemy.name.replace(/^(Reflet|Oublie) : | niv\. \d+$/g, ''),
    ...(as ? { said: as.said, name: enemy.name.replace(/ niv\. \d+$/, ''), pattern: as.young && (soft || level < 15) ? as.young : as.pattern } : {}) };
}
/** Whom a technique or a spell reaches, in one line; '' when it touches nobody. */
export function reachLine(t) {
  const strikes = t.blade || t.ember || t.plant;
  return t.wide ? (strikes ? `Touche tout le groupe : ${Math.round(t.wide * 100)} % sur les voisins.` : 'Touche tout le groupe.') : t.veil ? 'Vaut contre tout le groupe.' : t.past ? 'Une cible, même derrière un garde du corps.' : strikes ? 'Une seule cible.' : '';
}
