import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, ENEMIES } from '../src/world.mjs';
import { ROLES, COVER, PAY, packOf, packSize, calledBy, reachLine } from '../src/packs.mjs';
import { STRAYS } from '../src/strays.mjs';
import { BEAST_MOVES } from '../src/strays-moves.mjs';
import { PATHS, SPELLS } from '../src/paths.mjs';
import { TECHNIQUES } from '../src/techniques.mjs';
import { createGame, stats, interact, nearby, combatAction, combatEnemy, choosePath, techniqueState, plainBlow, foesOf, aimAt, aimNext, isCovered, foeBlow, beastState } from '../src/engine.mjs';

const EVERYONE = Object.entries(WORLD).flatMap(([area, map]) => map.entities.filter(e => e.type === 'enemy').map(e => ({ area, e })));
const PACKS = EVERYONE.filter(({ e }) => packSize(e) > 1);

// A strong traveller facing that creature and its company.
function meet({ area, e }, way = null, level = 60) {
  const game = createGame(); game.player.level = level; if (way) choosePath(game, way);
  const s = stats(game); game.player.hp = s.maxHp; game.player.mana = s.maxMana;
  game.area = area; game.visited.push(area); game.x = e.x - 1; game.y = e.y;
  return game;
}
// The same fight, whoever they are: one of each part around the first.
function fight(roles = ['guard', 'healer', 'brute'], { way = null, level = 60, life = 5000 } = {}) {
  const game = meet({ area: 'valombre', e: { x: 5, y: 5 } }, way, level), enemyId = 'fen.foe0';
  const each = { enemyId, scale: 0, affix: null, level: 1, weak: 0, debt: 0, minor: null, enraged: false, burn: 0, bleed: 0, spores: 0, weaken: 0, chill: 0, hp: life };
  game.ui = { kind: 'combat', entityId: 'nobody', turn: 1, rest: {}, title: 'x', text: [], poison: 0, sunder: 0, wall: 0, might: 0, aim: 0, sight: 0, struck: false, ...(way ? { way, gauge: 0, lastAct: null } : {}),
    ...each, part: [1, 0.1], role: null, beat: 0, target: 0, foes: [{}, ...roles.map((role, n) => ({ ...each, part: [1, 0.1], role, beat: n }))] };
  return game;
}
const lives = game => foesOf(game).map(foe => foe.hp);

test('The world has its companies: two to four, always the same, never around a keeper or a beginner', () => {
  assert.ok(PACKS.length > 300, `${PACKS.length} packs`);
  for (const size of [2, 3, 4]) assert.ok(PACKS.some(({ e }) => packSize(e) === size), 'size ' + size);
  for (const { e } of EVERYONE) {
    const pack = packOf(e), level = e.minor?.level || e.level || ENEMIES[e.enemy].tier || 1;
    assert.deepEqual(packOf(e), pack); assert.ok(pack.length !== 1 && pack.length <= 4, e.id);
    if (!e.pack && (ENEMIES[e.enemy].boss || level < 3)) assert.equal(pack.length, 0, e.id);
    for (const one of pack.slice(1)) { assert.ok(ENEMIES[one.enemyId], one.enemyId); assert.ok(ROLES[one.role], e.id); }
    if (pack.length === 4) assert.deepEqual(pack.slice(1).map(one => one.role).sort(), ['brute', 'guard', 'healer']);
  }
});

test('Every company of the world can be met, aimed at one by one, and is alive', () => {
  let met = 0;
  for (const pack of PACKS) {
    const game = meet(pack); if (nearby(game)[0]?.id !== pack.e.id) continue;
    interact(game); if (game.ui?.kind !== 'combat') continue;
    const foes = foesOf(game); assert.equal(foes.length, packSize(pack.e), pack.e.id);
    for (const foe of foes) {
      assert.ok(foe.hp > 0 && foe.hp === foe.enemy.hp, pack.e.id); assert.ok(foe.strike.name && foe.plan, pack.e.id);
      if (!foe.target) assert.ok(aimAt(game, foe.index)); assert.equal(combatEnemy(game).name, foe.enemy.name);
    }
    assert.equal(game.ui.turn, 1); met++;
  }
  assert.ok(met > PACKS.length * 0.7, `${met} met out of ${PACKS.length}`);
});

test('Choosing whom to strike costs nothing, and the fallen are skipped', () => {
  const game = fight(); assert.equal(game.ui.target, 0);
  assert.ok(aimNext(game, 1)); assert.equal(game.ui.target, 1); assert.ok(aimNext(game, -1)); assert.equal(game.ui.target, 0); assert.ok(aimNext(game, -1)); assert.equal(game.ui.target, 3);
  assert.ok(aimAt(game, 0)); game.ui.foes[1].hp = 0; assert.ok(!aimAt(game, 1)); assert.ok(!aimAt(game, 9)); assert.ok(aimNext(game, 1)); assert.equal(game.ui.target, 2);
  assert.equal(game.ui.turn, 1);
  const alone = fight([]); delete alone.ui.foes; assert.ok(!aimNext(alone, 1)); assert.equal(foesOf(alone).length, 1);
});

test('A bodyguard takes half of what is meant for the others, never of what is meant for him', () => {
  const game = fight(['guard']); assert.ok(isCovered(game));
  const promised = plainBlow(game, 'attack'); combatAction(game, 'attack');
  const [first, guard] = lives(game); assert.equal(5000 - first, promised); assert.ok(Math.abs((5000 - guard) - promised) <= 1, 'the other half is his');
  aimAt(game, 1); assert.ok(!isCovered(game)); assert.ok(Math.abs(plainBlow(game, 'attack') * COVER - promised) <= 1);
  const bare = fight(['healer']); assert.ok(!isCovered(bare));
});

test('A healer mends the most wounded of them, and a brute gathers before it crushes', () => {
  const game = fight(['healer'], { life: 114 }); game.ui.hp = 40;
  for (let turn = 0; turn < 2; turn++) combatAction(game, 'guard');
  assert.ok(lives(game)[0] > 40);
  const brute = fight(['brute']), plans = [];
  for (const foe of [brute.ui, ...brute.ui.foes]) foe.level = 20;
  for (let turn = 0; turn < 3; turn++) { plans.push(foesOf(brute)[1].plan); brute.player.hp = stats(brute).maxHp; combatAction(brute, 'guard'); }
  assert.equal(plans.slice().sort().join(), 'attack,crush,gather'); assert.equal(plans[(plans.indexOf('gather') + 1) % 3], 'crush');
});

test('What is announced for all of them is what they do together', () => {
  const game = fight(['guard', 'brute']); const { bare } = foeBlow(game), before = game.player.hp;
  aimAt(game, 1); const mana = game.player.mana; combatAction(game, 'attack'); assert.ok(mana <= stats(game).maxMana);
  assert.equal(before - game.player.hp, bare);
});

test('Every spell and technique does to each of them what its button and its reach say', () => {
  const play = (way, t) => {
    const game = fight(['guard', 'healer'], { way }); if (way) { game.path.ranks[t.id] = 1; game.ui.gauge = 2; } else game.techniques.bought.push(t.id);
    game.techniques.ready = [t.id]; for (const kind of ['burn', 'bleed', 'spores', 'weaken', 'chill']) if (t.needs === kind) game.ui[kind] = 3;
    if (t.replay) return; const state = techniqueState(game, t.id); assert.equal(state.blocked, '', t.id);
    combatAction(game, 'tech:' + t.id); const [first, guard, healer] = game.ui.film.main;
    assert.equal(first, state.damage, t.id + ' keeps its promise');
    if (!state.damage) return;
    if (t.wide) assert.ok(guard > 0 && healer > 0, t.id + ' reaches everyone');
    else { assert.equal(healer, 0, t.id + ' strikes one'); assert.equal(guard > 0, !t.past, t.id + ' and the bodyguard'); }
  };
  for (const path of PATHS) for (const spell of SPELLS.filter(s => s.id.startsWith(path.id + '.'))) play(path.id, spell);
  for (const t of TECHNIQUES) play(null, t);
  for (const path of PATHS) assert.ok(SPELLS.some(s => s.id.startsWith(path.id + '.') && s.wide), path.id + ' has an answer to a crowd');
  assert.match(reachLine({ blade: 1, wide: 0.5 }), /50 %/); assert.match(reachLine({ blade: 1 }), /seule/); assert.equal(reachLine({ heal: 1 }), '');
});

test('The fight ends with the last of them, and a company pays more', () => {
  const pack = PACKS.find(({ e, area }) => { const g = meet({ area, e }); return packSize(e) === 3 && nearby(g)[0]?.id === e.id && (interact(g), g.ui?.kind === 'combat'); });
  const game = meet(pack); interact(game); const { gold } = combatEnemy(game), purse = game.player.gold;
  for (const index of [2, 1, 0]) {
    assert.ok(game.ui, 'they still stand'); aimAt(game, index); game.ui.hp = 1; for (const foe of game.ui.foes) if (foe.role === 'guard' && foe.hp > 1) foe.hp = 1;
    game.player.hp = stats(game).maxHp; combatAction(game, 'attack'); if (!game.ui) break;
  }
  assert.equal(game.ui, null); assert.ok(game.defeated.includes(pack.e.id));
  assert.equal(game.player.gold - purse, Math.round(gold * (1 + PAY * 2)));
});

test('A keeper calls his own when half beaten, and they leave with him', () => {
  const found = EVERYONE.find(({ e, area }) => { if (!calledBy(e.id, e.enemy).length || ENEMIES[e.enemy].tier < 60) return false; const g = meet({ area, e }, null, 200); return nearby(g)[0]?.id === e.id && (interact(g), g.ui?.kind === 'combat'); });
  const game = meet(found, null, 200); interact(game); assert.ok(!game.ui.foes);
  const half = Math.floor(combatEnemy(game).hp / 2) + 1; game.ui.hp = half; combatAction(game, 'attack');
  assert.ok(half - game.ui.hp >= game.ui.foes.slice(1).reduce((all, foe) => all + foe.hp, 0), 'he pays for them with his own life');
  assert.equal(foesOf(game).length, 3); assert.ok(foesOf(game).slice(1).every(foe => foe.role !== 'brute'));
  aimAt(game, 0); game.ui.hp = 1; game.player.hp = stats(game).maxHp; combatAction(game, 'attack'); assert.notEqual(game.ui?.kind, 'combat'); assert.ok(game.defeated.includes(found.e.id));
  for (const { e } of EVERYONE) if (ENEMIES[e.enemy].boss && ENEMIES[e.enemy].tier < 20) assert.equal(calledBy(e.id, e.enemy).length, 0);
});

test('Each beast found again has a move of its own, which takes no turn and then a rest', () => {
  assert.equal(new Set(Object.values(BEAST_MOVES).map(m => m.name)).size, STRAYS.length);
  for (const { id } of STRAYS) {
    const game = fight(['healer']); assert.equal(beastState(game), null); assert.ok(!combatAction(game, 'beast'));
    game.strays = { home: [id], friend: id }; game.player.hp = 50; game.player.mana = 1;
    const state = beastState(game), life = game.player.hp, before = JSON.stringify([game.ui, game.player]); assert.equal(state.wait, 0);
    assert.ok(combatAction(game, 'beast'), id); assert.notEqual(JSON.stringify([{ ...game.ui, text: [], film: 0, beast: 0 }, game.player]), before);
    assert.equal(game.ui.turn, 1); assert.ok(game.player.hp >= life); assert.equal(5000 - lives(game)[0], state.damage, id);
    assert.ok(beastState(game).wait > 0); assert.ok(!combatAction(game, 'beast'), id + ' rests');
  }
});

test('before level 10 two foes together strike hardly more than one, and never heavy twice in a row', () => {
  const young = PACKS.filter(({ e }) => (e.level || 0) >= 3 && e.level < 10 && ['wolf', 'shade', 'watcher'].includes(e.enemy)); assert.ok(young.length >= 8);
  for (const { e } of young) {
    const all = packOf(e); assert.equal(all.length, 2);
    const force = all.reduce((sum, one) => sum + one.part[1] * (ROLES[one.role]?.force || 1), 0), life = all.reduce((sum, one) => sum + one.part[0] * (ROLES[one.role]?.hp || 1), 0);
    assert.ok(force <= 1.1, `${e.id} ${force}`); assert.ok(life <= 1.4, `${e.id} ${life}`);
  }
  assert.deepEqual(ROLES.brute.young, ['attack', 'attack', 'heavy']);
});
