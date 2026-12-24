import test from 'node:test';
import assert from 'node:assert/strict';
import { PATHS, NODES, SPELLS, STEP_LEVEL, AFFINITIES, AFFINITY_MAX, treePoints, giftPoints, treeLeft, giftsLeft, forgetPrice, closedNode, NODE_BY_ID } from '../src/paths.mjs';
import { ELEMENTS, ELEMENT_IDS, WEAK, RESIST, againstElement, natureOf, garbOf, elementOfTechnique } from '../src/elements.mjs';
import { BODIES, bodyOf, strikeName } from '../src/attacks.mjs';
import { TECHNIQUES, READY_MAX, READY_ON_PATH } from '../src/techniques.mjs';
import { TRAITS } from '../src/gear.mjs';
import { ENEMIES, WORLD } from '../src/world.mjs';
import { createGame, stats, combatAction, combatEnemy, choosePath, spendPoint, spendGift, spendForMe, techniqueState, gaugeOf, noon, matchOf, foeStrike, plainBlow, gestureOf } from '../src/engine.mjs';
import { validateState, snapshot, encode, decode } from '../src/save.mjs';

// A traveller of that way and level, before a creature that hardly moves.
function duel(way, level = 60, foe = 'fen.foe0') {
  const game = createGame(); game.player.level = level;
  if (way) choosePath(game, way);
  const s = stats(game); game.player.hp = s.maxHp; game.player.mana = s.maxMana;
  game.ui = { kind: 'combat', entityId: 'nobody', enemyId: foe, hp: 5000, turn: 1, rest: {}, title: 'x', text: [], burn: 0, bleed: 0, poison: 0, sunder: 0, spores: 0, weaken: 0, chill: 0, wall: 0, might: 0, aim: 0, sight: 0, gauge: 0, lastAct: null, way: { hp: 60, attack: 0.2 } };
  return game;
}
const carry = (game, ...ids) => { for (const id of ids) { game.path.ranks[id] = 1; if (!game.techniques.ready.includes(id)) game.techniques.ready.push(id); } };

test('Six ways, three branches of five steps each: nine spells and six gifts, all with their own names', () => {
  assert.equal(PATHS.length, 6); assert.equal(NODES.length, 90); assert.equal(SPELLS.length, 54);
  assert.equal(new Set([...NODES.map(n => n.name), ...TECHNIQUES.map(t => t.name)]).size, 90 + TECHNIQUES.length);
  for (const path of PATHS) {
    assert.equal(path.elements.length, 2); assert.equal(path.branches[0].element, path.elements[0]); assert.equal(path.branches[1].element, path.elements[1]);
    for (const branch of path.branches) assert.equal(branch.nodes.map(n => n.kind).join(), 'spell,gift,spell,gift,spell');
    assert.ok(path.branches[2].nodes.some(n => n.spell && (n.spell.heal || n.spell.balm || n.spell.shield || n.spell.wall || n.spell.veil)), path.id + ' can take care of itself');
  }
  for (const node of NODES) for (const trait of Object.keys(node.trait || {})) assert.ok(TRAITS[trait], node.id + ' ' + trait);
  for (const element of ELEMENT_IDS) assert.ok(PATHS.some(p => p.elements[0] === element), element);
});

test('The elements form one ring: each beats one, and is beaten by one', () => {
  assert.equal(new Set(ELEMENT_IDS.map(id => ELEMENTS[id].beatenBy)).size, 4);
  assert.equal(againstElement('eau', 'feu'), WEAK); assert.equal(againstElement('feu', 'feu'), RESIST); assert.equal(againstElement('feu', 'eau'), 1); assert.equal(againstElement(null, 'feu'), 1);
  assert.equal(garbOf('coat'), null); assert.equal(garbOf('frost.armor'), 'eau');
  assert.equal(elementOfTechnique(TECHNIQUES.find(t => t.id === 'brandon'), 'ironblade'), 'feu');
  assert.equal(elementOfTechnique(TECHNIQUES.find(t => t.id === 'entaille'), 'cinderblade'), 'feu');
  assert.equal(elementOfTechnique(TECHNIQUES.find(t => t.id === 'entaille'), 'ironblade'), null);
});

test('Every creature is made of something, and strikes with a body it has', () => {
  const count = {}, bodies = {};
  for (const [id, enemy] of Object.entries(ENEMIES)) {
    const element = natureOf(id, enemy); if (id !== 'kovak') { assert.ok(ELEMENTS[element], id); count[element] = (count[element] || 0) + 1; }
    bodies[bodyOf(id, enemy.name)] = true;
    for (const plan of new Set([...(enemy.pattern || []), ...(enemy.rage?.pattern || [])])) assert.ok(strikeName(id, enemy, plan, element || 'feu', 1).length > 3, id + plan);
  }
  for (const n of Object.values(count)) assert.ok(n > 40, JSON.stringify(count));
  for (const body of Object.keys(BODIES)) assert.ok(bodies[body], 'no creature strikes that way: ' + body);
  assert.equal(natureOf('dunes.foe0', { name: 'Scorpion de verre' }), 'feu');
  assert.equal(strikeName('peaks.foe0', { name: 'Loup des ronces' }, 'attack', 'terre', 1), 'Morsure');
  assert.match(strikeName('coast.foe0', { name: 'Crabe des épaves' }, 'heavy', 'eau'), /pince/);
});

test('Points come with levels, open the tree step by step, and never go past what is due', () => {
  assert.equal(treePoints(1), 1); assert.equal(treePoints(10), 10); assert.equal(treePoints(200), 48); assert.equal(giftPoints(200), 199);
  const game = createGame(); assert.equal(treeLeft(game), 0); assert.ok(choosePath(game, 'braisier'));
  assert.deepEqual(game.path.ranks, { 'braisier.a1': 1 }); assert.deepEqual(game.techniques.ready, ['braisier.a1']); assert.equal(treeLeft(game), 0);
  assert.equal(spendPoint(game, 'braisier.b1'), false);
  game.player.level = 5; assert.equal(treeLeft(game), 4);
  assert.equal(closedNode(game, NODE_BY_ID['braisier.b2']), 'étape d\'avant'); assert.equal(closedNode(game, NODE_BY_ID['braisier.a3']), 'niveau 8'); assert.equal(closedNode(game, NODE_BY_ID['passeur.a1']), 'autre voie');
  assert.ok(spendPoint(game, 'braisier.a2')); assert.ok(spendPoint(game, 'braisier.b1')); assert.ok(game.techniques.ready.includes('braisier.b1'));
  const hp = stats(game).maxHp; assert.ok(spendGift(game, 'corps', 99)); assert.equal(giftsLeft(game), 0); assert.ok(stats(game).maxHp > hp); assert.equal(spendGift(game, 'feu', 1), false);
  for (const path of PATHS) for (const level of [1, 7, 45, 200]) {
    const other = createGame(); other.player.level = level; choosePath(other, path.id); spendForMe(other);
    assert.equal(treeLeft(other), 0, path.id + level); assert.equal(giftsLeft(other), 0); assert.ok(AFFINITIES.every(a => other.path.points[a] <= AFFINITY_MAX));
    const back = decode(encode(other)).game; assert.deepEqual(back.path, other.path); assert.deepEqual(back.techniques.ready, other.techniques.ready);
  }
  assert.deepEqual(STEP_LEVEL, [...STEP_LEVEL].sort((a, b) => a - b));
});

test('A way is free the first time, and is only left by a fire, for gold', () => {
  const game = createGame(); choosePath(game, 'courlis'); game.player.level = 30; game.player.gold = 1000; spendForMe(game); game.techniques.ready.push('entaille');
  game.x = 3; game.y = 19; assert.equal(choosePath(game, 'carrier'), false, 'far from a fire');
  const fire = WORLD.village.entities.find(e => e.type === 'camp'); game.x = fire.x + 1; game.y = fire.y;
  const price = forgetPrice(game); assert.ok(price > 0); assert.ok(choosePath(game, 'carrier')); assert.equal(game.player.gold, 1000 - price);
  assert.ok(!game.techniques.ready.some(id => id.startsWith('courlis'))); assert.ok(game.techniques.ready.includes('entaille')); assert.equal(treeLeft(game), treePoints(30) - 1);
  game.player.gold = 0; assert.equal(choosePath(game, 'passeur'), false);
});

test('Without a way nothing has changed: no element, four techniques, the same figures', () => {
  const game = duel(null); game.ui.way = undefined;
  assert.equal(matchOf(game, 'feu'), 1); assert.equal(gaugeOf(game, 'attack'), 0); assert.equal(READY_MAX, 4); assert.equal(READY_ON_PATH, 8);
  assert.equal(plainBlow(game, 'attack'), Math.max(1, stats(game).attack - (combatEnemy(game).armor || 0)));
  const old = snapshot(createGame()); delete old.path; assert.equal(validateState(old).path, null);
});

test('The weak point, the affinity and the armour of the country all count', () => {
  const game = duel('passeur', 60, 'ash.foe0'), wet = plainBlow(game, 'magic');
  assert.equal(matchOf(game, 'eau'), WEAK); game.ui.enemyId = 'coast.foe0'; const dull = plainBlow(game, 'magic'); assert.equal(matchOf(game, 'eau'), RESIST); assert.ok(wet > dull);
  game.path.points.eau = 60; assert.ok(plainBlow(game, 'magic') > dull);
  const hurt = with_ => { const g = duel('passeur', 60, 'coast.foe0'); g.ui.way = { hp: 60, attack: 6 }; if (with_) with_(g); const before = g.player.hp; combatAction(g, 'attack'); return before - g.player.hp; };
  const bare = hurt(); assert.ok(bare > 20); assert.ok(hurt(g => { g.path.points.eau = 100; }) < bare);
  assert.match(foeStrike(game).name, /pince/i); assert.equal(foeStrike(game).element, 'eau');
  const kovak = duel('passeur', 100, 'kovak'), seen = new Set(); for (let turn = 1; turn < 9; turn++) { kovak.ui.turn = turn; seen.add(foeStrike(kovak).element); } assert.equal(seen.size, 4);
});

test('The Braisier heats up, then overflows', () => {
  const game = duel('braisier'), first = plainBlow(game, 'magic');
  for (let i = 1; i <= 5; i++) { game.player.mana = 500; assert.ok(combatAction(game, 'magic')); game.player.hp = stats(game).maxHp; assert.equal(gaugeOf(game), i); }
  assert.ok(plainBlow(game, 'magic') > first * 1.6); game.player.mana = 100; combatAction(game, 'magic'); assert.equal(gaugeOf(game), 0);
  game.ui.gauge = 4; carry(game, 'braisier.a5'); const { damage } = techniqueState(game, 'braisier.a5'); game.ui.gauge = 0; assert.ok(damage > techniqueState(game, 'braisier.a5').damage * 2);
});

test('The tide of the Passeur, the feet of the Courlis, the thirst of the Ronceur', () => {
  const tide = duel('passeur'); const rising = plainBlow(tide, 'magic'); tide.ui.turn = 4; assert.equal(gaugeOf(tide), 1); assert.ok(plainBlow(tide, 'magic') > rising); tide.ui.turn = 7; assert.equal(gaugeOf(tide), 0);
  const wader = duel('courlis'); for (const act of ['attack', 'guard', 'attack', 'guard']) { combatAction(wader, act); wader.player.hp = stats(wader).maxHp; }
  assert.equal(gaugeOf(wader), 3); assert.equal(gaugeOf(wader, 'attack'), 4); assert.equal(gaugeOf(wader, 'guard'), 0); combatAction(wader, 'guard'); assert.equal(gaugeOf(wader), 0);
  const thorn = duel('ronceur'), calm = plainBlow(thorn, 'attack'); assert.equal(gaugeOf(thorn), 0); thorn.player.hp = Math.round(stats(thorn).maxHp * 0.2); assert.ok(gaugeOf(thorn) >= 4); assert.ok(plainBlow(thorn, 'attack') > calm * 1.2);
});

test('The Carrier settles under the blows, and noon strikes for the Horloger', () => {
  const rock = duel('carrier'); for (let i = 0; i < 3; i++) { combatAction(rock, 'guard'); rock.player.hp = stats(rock).maxHp; } assert.equal(gaugeOf(rock), 3);
  carry(rock, 'carrier.a3'); const heavy = techniqueState(rock, 'carrier.a3').damage; combatAction(rock, 'tech:carrier.a3'); assert.ok(gaugeOf(rock) <= 1); assert.ok(heavy > 0);
  const clock = duel('horloger'); carry(clock, 'horloger.a1'); assert.ok(techniqueState(clock, 'horloger.a1').cost > 0); clock.ui.turn = 4; assert.ok(noon(clock)); assert.equal(techniqueState(clock, 'horloger.a1').cost, 0);
});

test('All fifty-four spells can be played, cost what they say, and show a gesture', () => {
  for (const spell of SPELLS) {
    const way = spell.id.split('.')[0], game = duel(way, 80); game.techniques.ready = []; carry(game, spell.id); if (spell.needs) game.ui[spell.needs] = 4;
    game.player.hp = Math.round(stats(game).maxHp * 0.7); game.ui.lastHit = 20;
    const { cost, damage, blocked } = techniqueState(game, spell.id), mana = game.player.mana, foe = game.ui.hp; assert.equal(blocked, '', spell.id);
    const look = gestureOf(game, 'tech:' + spell.id); assert.ok(look.clip && look.fx, spell.id);
    assert.ok(combatAction(game, 'tech:' + spell.id), spell.id); assert.ok(game.ui, spell.id);
    assert.ok(game.ui.text[0].startsWith(spell.name), game.ui.text[0]);
    if (damage) assert.ok(foe - game.ui.hp >= damage * 0.9, spell.id); if (!spell.mana && !spell.all) assert.ok(game.player.mana <= mana - cost + 20, spell.id);
    assert.ok(!Number.isNaN(game.player.hp + game.player.mana + game.ui.hp), spell.id); assert.equal(game.techniques.uses[spell.id], undefined);
  }
});

test('A save cannot give itself more than its level has paid for', () => {
  const game = createGame(); game.player.level = 12; choosePath(game, 'ronceur'); spendForMe(game); const good = snapshot(game);
  const bad = change => { const copy = structuredClone(good); change(copy); assert.throws(() => validateState(copy)); };
  bad(s => { s.path.id = 'archer'; }); bad(s => { s.path.points.terre = 90; }); bad(s => { s.path.ranks['ronceur.a5'] = 1; }); bad(s => { s.path.ranks['courlis.a1'] = 1; }); bad(s => { delete s.path.ranks['ronceur.a1']; }); bad(s => { s.path.ranks['ronceur.a1'] = 9; }); bad(s => { s.techniques.ready.push('passeur.a1'); }); bad(s => { s.path = null; });
  assert.deepEqual(validateState(good).path, good.path);
});
