import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, closeDialog, combatAction, foeBlow, foePlan, stats } from '../src/engine.mjs';
import { HINTS, hintFor } from '../src/hints.mjs';
import { taleOf, tally } from '../src/tales.mjs';
import { WORLD, ENEMIES } from '../src/world.mjs';
import { encode, decode } from '../src/save.mjs';
import { de } from '../src/words.mjs';

test('the first evening and the first morning are told over real places', () => {
  const game = createGame();
  assert.equal(taleOf('ending', game), null, 'No morning before the end');
  const tales = [taleOf('prologue', game)];
  for (const ending of ['give', 'break']) { game.saga.ending = ending; tales.push(taleOf('ending', game)); }
  for (const page of tales.flat()) {
    const area = WORLD[page.area];
    assert.ok(area && !area.blocked[page.y][page.x], `The traveller stands somewhere: ${page.area}`);
    assert.ok(page.text.length && page.text.every(line => line.length <= 220));
  }
  assert.equal(tales[0].length, 4); assert.equal(tales[1].length, 5);
  assert.notDeepEqual(tales[1], tales[2], 'The choice changes the morning');
  assert.ok(tally(game).every(([label, value]) => label && value !== undefined));
});

test('a hint is given once, then learned, and the save remembers it', () => {
  const game = createGame(); closeDialog(game);
  assert.equal(hintFor(game).id, 'walk');
  game.steps = 6; assert.equal(hintFor(game).id, 'talk');
  assert.deepEqual(game.hints, ['walk']);
  const back = decode(encode(game)).game;
  assert.deepEqual(back.hints, ['walk']); assert.equal(hintFor(back).id, 'talk');
  back.flags.metMira = true; hintFor(back);
  assert.ok(back.hints.includes('talk') && hintFor(back)?.id !== 'talk');
  const forged = JSON.parse(encode(game)); assert.ok(HINTS.length === new Set(HINTS.map(h => h.id)).size && forged);
});

test('the announced blow is exactly the one that lands, bare or behind the guard', () => {
  let checked = 0;
  for (const enemyId of ['wolf', 'fen.boss', 'feast.boss']) for (const act of ['attack', 'guard']) {
    const game = createGame(); closeDialog(game);
    game.player.level = Math.max(3, ENEMIES[enemyId].level || 1);
    const s = stats(game), foe = ENEMIES[enemyId]; game.player.hp = s.maxHp; game.player.mana = s.maxMana;
    game.ui = { kind: 'combat', entityId: 'essai', enemyId, affix: null, hp: foe.hp, turn: 1, title: 'Essai', art: 'sentinel', scale: 0, rest: {},
      burn: 0, bleed: 0, poison: 0, sunder: 0, spores: 0, weaken: 0, chill: 0, wall: 0, might: 0, aim: 0, sight: 0, text: [] };
    for (let turn = 0; turn < 8 && game.ui?.kind === 'combat'; turn++) {
      const told = foeBlow(game), before = game.player.hp = s.maxHp, sick = game.ui.poison;
      combatAction(game, act);
      if (!told || sick || game.ui?.kind !== 'combat' || game.ui.poison) continue; // venom hurts apart
      assert.equal(before - game.player.hp, Math.min(before, act === 'guard' ? told.guarded : told.bare), `${enemyId}, ${act}, turn ${turn}`); checked++;
    }
  }
  assert.ok(checked > 20, 'Blows checked: ' + checked);
});

test('names are joined the French way', () => {
  assert.deepEqual(['Aubegivre', 'Les Monts de Fer', 'Le Pays Cousu', 'La Mer partie', "L'Index", 'Soupière'].map(de),
    ["d'Aubegivre", 'des Monts de Fer', 'du Pays Cousu', 'de la Mer partie', "de l'Index", 'de Soupière']);
});
