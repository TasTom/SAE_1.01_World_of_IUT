import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD } from '../src/world.mjs';
import { createGame, closeDialog, interact, choose, combatAction, combatEnemy } from '../src/engine.mjs';
import { encode, decode } from '../src/save.mjs';
import { VALOMBRE_QUESTS } from '../src/valombre-quests.mjs';

const area = WORLD.forest;
const by = id => area.entities.find(entity => entity.id === id);

function start() {
  const game = createGame();
  closeDialog(game);
  game.area = 'forest';
  game.visited.push('forest');
  return game;
}
// Stand next to something and answer the choice of one errand, if offered.
function use(game, id, mode, quest) {
  const target = by(id);
  game.x = target.x; game.y = target.y - 1; game.ui = null;
  interact(game);
  if (!mode) return game.ui;
  const index = game.ui.choices.findIndex(c => c.mode === mode && c.quest === quest);
  assert.ok(index >= 0, `${mode} offered for ${quest}`);
  choose(game, index);
  return game.ui;
}

test('each errand of the zone points at people, foes and things that exist', () => {
  const ids = new Set();
  for (const quest of VALOMBRE_QUESTS) {
    assert.equal(ids.has(quest.id), false, quest.id);
    ids.add(quest.id);
    assert.equal(by(quest.giver)?.type, 'townsfolk', quest.giver);
    for (const need of quest.needs) {
      for (const id of need.ids || []) assert.equal(by(id)?.type, 'enemy', id);
      if (need.kind === 'looted') assert.equal(by(need.id)?.type, 'chest', need.id);
      if (need.kind === 'event') assert.equal(by(need.event.slice(5))?.type, 'notice', need.event);
    }
    for (const line of [quest.name, quest.reminder, quest.after, ...quest.offer, ...quest.complete]) {
      assert.match(line, /^[ -~À-ÿŒœ]+$/, 'ASCII line: ' + quest.id);
    }
  }
});

test('a foe killed before the errand counts, and the reward is paid once', () => {
  const game = start();
  for (const id of ['valombre-wolf-7', 'valombre-wolf-8', 'valombre-wolf-9']) game.defeated.push(id);
  use(game, 'valombre-folk-bertin', 'accept', 'valombre.mill');
  const gold = game.player.gold;
  use(game, 'valombre-folk-bertin', 'claim', 'valombre.mill');
  assert.equal(game.player.gold, gold + 15);
  assert.equal(use(game, 'valombre-folk-bertin').choices.length, 0);
});

test('one resident hands out a second errand after the first, and the save keeps both', () => {
  const game = start();
  game.defeated.push('valombre-wolf-3', 'valombre-wolf-10', 'valombre-wolf-11', 'valombre-wolf-12');
  use(game, 'valombre-folk-maelle', 'accept', 'valombre.pack');
  use(game, 'valombre-folk-maelle', 'claim', 'valombre.pack');
  use(game, 'valombre-folk-maelle', 'accept', 'valombre.alpha');
  game.ui = null;
  const loaded = decode(encode(game)).game;
  assert.deepEqual(loaded.townQuests.completed, ['valombre.pack']);
  assert.ok(loaded.townQuests.accepted.includes('valombre.alpha'));
});

test('reading the three stelae fills the errand of names', () => {
  const game = start();
  game.townQuests.accepted.push('valombre.graves');
  game.townQuests.completed.push('valombre.graves');
  use(game, 'valombre-folk-aude', 'accept', 'valombre.names');
  for (const n of [1, 2, 3]) use(game, 'valombre-stele-' + n);
  use(game, 'valombre-folk-aude', 'claim', 'valombre.names');
  assert.ok(game.townQuests.completed.includes('valombre.names'));
});

test('a higher foe hits harder and pays more than a first-level one', () => {
  const look = id => {
    const game = start();
    use(game, id);
    const foe = combatEnemy(game);
    combatAction(game, 'flee');
    return foe;
  };
  const low = look('valombre-wolf-7'), high = look('valombre-wolf-15');
  for (const key of ['hp', 'attack', 'xp', 'gold']) assert.ok(high[key] > low[key], key);
  assert.match(high.name, /niv\. 5$/);
});
