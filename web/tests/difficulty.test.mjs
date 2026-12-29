import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, closeDialog, interact, combatEnemy, setDifficulty, stats, foePlan } from '../src/engine.mjs';
import { DIFFICULTIES, DEFAULT_DIFFICULTY, harden } from '../src/difficulty.mjs';
import { ENEMIES, WORLD } from '../src/world.mjs';
import { encode, decode } from '../src/save.mjs';

function facing(difficulty, id = 'fen.keep.foe') {
  const game = createGame(); closeDialog(game); game.difficulty = difficulty; game.player.level = 60;
  const area = Object.values(WORLD).find(a => a.entities.some(e => e.id === id)), foe = area.entities.find(e => e.id === id);
  if (!game.visited.includes(area.id)) game.visited.push(area.id);
  Object.assign(game, { area: area.id, x: foe.x, y: foe.y + 1 }); interact(game);
  assert.equal(game.ui?.kind, 'combat'); return game;
}

test('the usual difficulty is the default and changes no foe', () => {
  assert.equal(createGame().difficulty, DEFAULT_DIFFICULTY);
  for (const enemy of Object.values(ENEMIES)) assert.equal(harden(enemy, DEFAULT_DIFFICULTY), enemy);
});

test('foes are lighter in a tale, tougher in a trial; experience never changes', () => {
  const [easy, usual, hard] = ['conte', 'voyage', 'epreuve'].map(d => combatEnemy(facing(d)));
  for (const key of ['hp', 'attack']) assert.ok(easy[key] < usual[key] && usual[key] < hard[key], key);
  assert.equal(easy.xp, usual.xp); assert.equal(hard.xp, usual.xp);
  assert.ok(hard.gold > usual.gold && easy.gold === usual.gold);
  for (const d of Object.keys(DIFFICULTIES)) { const game = facing(d); assert.equal(game.ui.hp, combatEnemy(game).hp, 'Fights start at full life'); }
});

test('in a trial every keeper has a rage; its own is kept when it has one', () => {
  for (const enemy of Object.values(ENEMIES).filter(e => e.boss)) {
    const hard = harden(enemy, 'epreuve');
    assert.ok(hard.rage?.pattern?.length || hard.rage, enemy.name);
    if (enemy.rage) assert.equal(hard.rage, enemy.rage);
    else assert.equal(hard.rage.pattern.at(-1), 'heavy');
  }
  const game = facing('epreuve'); game.ui.enraged = true; assert.ok(foePlan(game)); assert.ok(stats(game).maxHp > 0);
});

test('difficulty changes outside a fight only, and survives a save', () => {
  const game = createGame(); closeDialog(game);
  assert.equal(setDifficulty(game, 'epreuve'), true); assert.equal(setDifficulty(game, 'epreuve'), false);
  assert.equal(setDifficulty(game, 'impossible'), false); assert.equal(setDifficulty(game, 'constructor'), false);
  assert.equal(decode(encode(game)).game.difficulty, 'epreuve');
  const old = { ...game }; delete old.difficulty;
  assert.equal(decode(encode(old)).game.difficulty, DEFAULT_DIFFICULTY, 'A save from before keeps the usual fights');
  assert.throws(() => decode(encode({ ...game, difficulty: 'constructor' })));
  assert.equal(setDifficulty(facing('voyage'), 'conte'), false);
});

test('the trial catches up in the second half of the levels, and only there', () => {
  const { late, hp, attack } = DIFFICULTIES.epreuve, foe = ENEMIES['seuil.boss'];
  const at = level => harden(foe, 'epreuve', level);
  assert.deepEqual(at(late.from), harden(foe, 'epreuve'), 'Nothing changes in the first half');
  for (const [key, base] of [['hp', hp], ['attack', attack]]) {
    const middle = at((late.from + late.full) / 2)[key], top = at(late.full)[key];
    assert.ok(at(late.from)[key] < middle && middle < top, key);
    assert.equal(top, Math.round(foe[key] * base * late[key])); assert.equal(at(200)[key], top, 'It stops growing');
  }
  assert.equal(harden(foe, 'voyage', 200), foe); assert.equal(harden(foe, 'conte', 200).hp, harden(foe, 'conte').hp);
  // And in the fights themselves, by the level the foe stands at.
  const ratio = id => combatEnemy(facing('epreuve', id)).hp / combatEnemy(facing('voyage', id)).hp;
  assert.ok(Math.abs(ratio('fen.keep.foe') - hp) < 0.01); assert.ok(Math.abs(ratio('seuil.keep.foe') - hp * late.hp) < 0.01);
});
