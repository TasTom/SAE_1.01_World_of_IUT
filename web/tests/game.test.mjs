import { seasoned, openSanctum, fightGuardian } from './abbey-route.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { ART, WORLD, ITEMS, WIDTH, HEIGHT, walkable } from '../src/world.mjs';
import { createGame, move, interact, entities, nearby, stats, choose, closeDialog, combatAction, combatEnemy, intent, equip, setTravelerAppearance, usePotion, potionInfo } from '../src/engine.mjs';
import { snapshot, encode, decode, validateState, saveSlot, loadSlot, loadLatest } from '../src/save.mjs';

const directions = [[0, -1], [0, 1], [-1, 0], [1, 0]];
class MemoryStorage {
  data = new Map();
  getItem(key) { return this.data.get(key) ?? null; }
  setItem(key, value) { this.data.set(key, value); }
  removeItem(key) { this.data.delete(key); }
}

// Walk real tiles to the target. No teleportation or quest-state injection.
function approach(game, id, expected = true) {
  closeDialog(game);
  const target = entities(game).find(e => e.id === id);
  assert.ok(target, `Target exists: ${id}`);
  const occupied = new Set(entities(game).map(e => `${e.x},${e.y}`));
  const queue = [[game.x, game.y, []]], seen = new Set();
  while (queue.length) {
    const [x, y, path] = queue.shift();
    if (Math.abs(target.x - x) + Math.abs(target.y - y) === 1) {
      for (const [dx, dy] of path) {
        assert.equal(move(game, dx, dy), true, `Movement toward ${id}`);
        assert.equal(game.ui, null, `No unexpected interaction toward ${id}`);
      }
      assert.equal(interact(game), expected, `Interact with ${id}`);
      return;
    }
    for (const [dx, dy] of directions) {
      const nx = x + dx, ny = y + dy, key = `${nx},${ny}`;
      if (walkable(game.area, nx, ny) && !occupied.has(key) && !seen.has(key)) {
        seen.add(key); queue.push([nx, ny, [...path, [dx, dy]]]);
      }
    }
  }
  assert.fail(`No reachable path to ${id}`);
}

function win(game) {
  let turns = 0;
  while (game.ui?.kind === 'combat') {
    assert.ok(++turns < 100, 'Fight terminates');
    const p = game.player;
    const action = game.ui.turn % 3 === 0 ? 'guard' :
      p.hp <= 20 && potionInfo(game).count && stats(game).maxHp - p.hp >= 18 ? 'potion' :
        p.mana >= 2 ? 'magic' : 'attack';
    assert.equal(combatAction(game, action), true);
  }
  assert.notEqual(game.ui?.title, 'Encore une aube', 'Tactical play survives the encounter');
  closeDialog(game);
}

test('all art and map tiles are printable ASCII; entities and destinations are valid', () => {
  for (const lines of [...Object.values(ART), ...Object.values(ITEMS).map(i => i.art)]) {
    for (const line of lines) assert.match(line, /^[ -~À-ÿŒœ]*$/);
  }
  const ids = new Set();
  // The house has its own size and its own test.
  for (const area of Object.values(WORLD).filter(place => !place.home)) {
    const [width, height] = area.large ? [area.width, area.height] : area.cabin ? [32, 20] : [WIDTH, HEIGHT];
    assert.equal(area.tiles.length, height);
    for (const row of area.tiles) { assert.equal(row.length, width); assert.match(row.join(''), /^[ -~]+$/); }
    for (const e of area.entities) {
      assert.equal(ids.has(e.id), false, 'Unique entity IDs'); ids.add(e.id);
      assert.ok(walkable(area.id, e.x, e.y), `Entity ${e.id} is accessible`);
      if (e.type === 'portal') assert.ok(walkable(e.to, e.tx, e.ty), 'Portal has safe destination');
    }
    const positions = area.entities.map(e => `${e.x},${e.y}`);
    assert.equal(new Set(positions).size, positions.length, 'No overlapping entities');
  }
});

test('walls, invalid movement, full-health potions and absent equipment do not mutate state', () => {
  const game = createGame(), before = encode(game, new Date(0));
  assert.equal(move(game, 2, 0), false);
  assert.equal(move(game, 0, 0), false);
  assert.equal(move(game, 0.5, 0), false);
  assert.equal(equip(game, 'ironblade'), false);
  assert.equal(equip(game, 'missing'), false);
  assert.equal(encode(game, new Date(0)), before);
  assert.equal(usePotion(game), false);
  assert.equal(game.bag.tonic, 3);
  game.x = 1; game.y = 1;
  assert.equal(move(game, -1, 0), false);
  assert.equal(game.x, 1);
});

test('diagonal steps cross open ground, refuse wall corners and keep diagonal neighbours interactive', () => {
  const game = createGame();
  assert.equal(move(game, -1, -1), true);
  assert.deepEqual([game.x, game.y], [29, 18]);
  game.x = 23; game.y = 7;
  assert.equal(move(game, 1, 1), false, 'A wall corner cannot be cut diagonally');
  assert.deepEqual([game.x, game.y], [23, 7]);
  game.x = 4; game.y = 1;
  assert.equal(move(game, 1, 1), false, 'One blocked orthogonal side also refuses the diagonal');
  assert.deepEqual([game.x, game.y], [4, 1]);
  game.x = 31; game.y = 15;
  assert.equal(nearby(game)[0]?.id, 'mira');
  assert.equal(interact(game), true);
  assert.equal(game.flags.metMira, true);
  assert.equal(closeDialog(game), true);
});

test('skill milestones add bleed, burn, guard reflection and a potion cures poison', () => {
  const game = createGame();
  game.player.skills = { blade: 8, ember: 8, guard: 8 };
  game.ui = { kind: 'combat', entityId: 'wolf-1', enemyId: 'wolf', affix: null, hp: 200, turn: 1, title: 'Loup',
    art: 'wolf', scale: 0, burn: 0, bleed: 0, poison: 0, sunder: 0, text: [] };
  game.player.mana = 8;
  assert.equal(combatAction(game, 'attack'), true);
  assert.ok(game.ui.bleed > 0, 'Blade milestone opens a bleed');
  game.ui.turn = 1;
  assert.equal(combatAction(game, 'magic'), true);
  assert.ok(game.ui.burn > 0, 'Ember milestone applies burn');
  game.ui.burn = 0; game.ui.bleed = 0;
  const before = game.ui.hp;
  game.ui.turn = 1;
  assert.equal(combatAction(game, 'guard'), true);
  assert.equal(game.ui.hp, before - 2, 'Guard milestone reflects two damage');
  game.ui.poison = 2; game.player.hp = 10;
  assert.equal(combatAction(game, 'potion'), true);
  assert.equal(game.ui.poison, 0, 'A potion cures poison');
});

test('elite affixes rename, strengthen and change the intent of generated guardians', () => {
  const game = createGame();
  game.ui = { kind: 'combat', entityId: 'rift-1.enemy2', enemyId: 'fen.delve1', affix: 'ardent', hp: 100, turn: 2,
    title: '', art: '', scale: 0, burn: 0, bleed: 0, poison: 0, sunder: 0, text: [] };
  const enemy = combatEnemy(game);
  assert.match(enemy.name, /ardent/);
  assert.ok(enemy.hp > 25, 'Elite health is raised');
  assert.ok(enemy.pattern.includes('venom'));
  assert.ok(intent(game).startsWith('VENIN'));
  assert.ok(WORLD['rift-1'].entities.some(entity => entity.elite), 'Generated floors can contain elites');
});

test('combat rejects impossible actions without consuming a turn; flee preserves the enemy', () => {
  const game = createGame();
  approach(game, 'to-forest'); approach(game, 'wolf-1');
  const initial = game.ui.hp;
  game.player.mana = 0;
  assert.equal(combatAction(game, 'magic'), false);
  assert.equal(game.ui.turn, 1); assert.equal(game.ui.hp, initial);
  assert.equal(combatAction(game, 'potion'), false);
  assert.equal(combatAction(game, 'invalid'), false);
  assert.equal(closeDialog(game), false);
  assert.equal(move(game, 1, 0), false);
  assert.equal(combatAction(game, 'flee'), true);
  assert.equal(game.ui, null); assert.ok(entities(game).some(e => e.id === 'wolf-1'));
});

test('guard mitigates heavy attacks and regenerates mana; skills improve with use', () => {
  const a = createGame(), b = createGame();
  approach(a, 'to-forest'); approach(a, 'wolf-1');
  approach(b, 'to-forest'); approach(b, 'wolf-1');
  a.ui.turn = 3; b.ui.turn = 3; a.player.mana = 0;
  const hp = a.player.hp;
  combatAction(a, 'guard'); combatAction(b, 'attack');
  assert.ok(hp - a.player.hp < hp - b.player.hp);
  assert.equal(a.player.mana, 2); assert.equal(a.player.skills.guard, 1);
  closeDialog(a);
});

test('defeat returns to the village and preserves loot and quest progress', () => {
  const game = createGame();
  approach(game, 'mira'); closeDialog(game);
  approach(game, 'to-forest'); approach(game, 'wolf-1');
  game.player.hp = 1;
  combatAction(game, 'guard');
  assert.equal(game.area, 'village'); assert.equal(game.player.hp, stats(game).maxHp);
  assert.equal(game.flags.metMira, true); assert.equal(game.bag.rustblade, 1);
  assert.equal(game.defeated.includes('wolf-1'), false);
  assert.equal(game.ui.title, 'Encore une aube');
  // A fall teaches: it takes no gold before level 10, and says what would have helped.
  assert.equal(game.player.gold, 12); assert.match(game.ui.text.join(' '), /rien perdu/); closeDialog(game);
  approach(game, 'to-forest'); Object.assign(game.player, { level: 10, gold: 100 });
  approach(game, 'wolf-1'); game.player.hp = 1; combatAction(game, 'guard'); assert.equal(game.player.gold, 80);
});

test('a lost fight says what would have helped most', () => {
  const lost = change => { const game = createGame(); approach(game, 'mira'); closeDialog(game); approach(game, 'to-forest'); approach(game, 'wolf-1'); game.player.hp = 1; change(game); combatAction(game, 'attack'); assert.equal(game.ui.title, 'Encore une aube'); return game.ui.text.join(' '); };
  assert.match(lost(game => { game.bag.ironblade = 1; }), /meilleure arme/);
  assert.match(lost(game => { game.ui.title = 'Loup des ronces niv. 3'; }), /niveau 3, et vous de niveau 1/);
  assert.match(lost(game => { game.ui.began = 0.3; }), /avant d'engager/);
  assert.match(lost(game => { game.player.level = 3; game.bag.tonic = 0; }), /plus de fiole/);
  // Third turn: the heavy blow. The one before and the one after are plain.
  for (const [turn, said] of [[2, /plus tôt/], [3, /coup lourd/], [4, /plus tôt/]]) assert.match(lost(game => { game.player.level = 3; game.ui.turn = turn; }), said);
  assert.match(lost(() => {}), /difficulté plus douce/); assert.doesNotMatch(lost(game => { game.difficulty = 'conte'; }), /difficulté/);
});

test('shop refuses insufficient funds and duplicate gear; purchased gear must be equipped', () => {
  const game = createGame();
  approach(game, 'orren');
  assert.equal(choose(game, 0), false); assert.equal(game.player.gold, 12);
  game.player.gold = 50;
  assert.equal(choose(game, 0), true); assert.equal(game.player.gold, 26);
  assert.equal(game.player.weapon, 'rustblade');
  assert.equal(choose(game, 0), false); assert.equal(game.player.gold, 26);
  closeDialog(game); assert.equal(equip(game, 'ironblade'), true);
  assert.equal(stats(game).attack, 9);
});

test('a full campaign is completable by walking, solving, fighting, saving and returning', () => {
  let game = createGame();
  approach(game, 'mira'); closeDialog(game);
  approach(game, 'lys'); choose(game, 0); closeDialog(game);
  approach(game, 'village-chest'); closeDialog(game);
  approach(game, 'to-forest');
  approach(game, 'wolf-1'); win(game);
  approach(game, 'forest-chest'); closeDialog(game);
  equip(game, 'ironblade');
  for (const herb of ['herb-1', 'herb-2', 'herb-3']) approach(game, herb);
  assert.equal(game.bag.moonleaf, 3);
  approach(game, 'to-abbey', false); assert.equal(game.area, 'forest', 'Abbey remains locked before puzzle');
  approach(game, 'runes');
  choose(game, 0); assert.equal(game.flags.runeStep, 0, 'Wrong rune resets puzzle');
  choose(game, 1); choose(game, 0); choose(game, 2);
  assert.equal(game.bag.key, 1); closeDialog(game);
  game = decode(encode(game)).game;
  assert.equal(game.bag.key, 1); assert.equal(game.player.weapon, 'ironblade');
  approach(game, 'to-village'); approach(game, 'lys'); closeDialog(game);
  assert.equal(game.flags.herbsReturned, true); assert.equal(game.bag.moonleaf, 0);
  const gold = game.player.gold, potions = game.bag.tonic;
  approach(game, 'lys'); closeDialog(game);
  assert.equal(game.player.gold, gold); assert.equal(game.bag.tonic, potions, 'No repeated quest reward');
  approach(game, 'camp'); closeDialog(game);
  approach(game, 'orren'); assert.equal(choose(game, 1), true); closeDialog(game); equip(game, 'mail');
  approach(game, 'to-forest');
  approach(game, 'wolf-2'); win(game);
  approach(game, 'shade-1'); win(game);
  approach(game, 'to-abbey'); assert.equal(game.area, 'abbey');
  seasoned(game);
  approach(game, 'abbey-chest'); closeDialog(game);
  for (const enemy of ['shade-2', 'shade-3']) { approach(game, enemy); win(game); }
  openSanctum(game, approach, win);
  approach(game, 'inscription'); closeDialog(game);
  approach(game, 'sentinel'); assert.equal(combatAction(game, 'flee'), false); fightGuardian(game); win(game);
  assert.equal(game.bag.ember, 1);
  approach(game, 'to-forest-abbey'); approach(game, 'to-village'); approach(game, 'mira'); closeDialog(game);
  assert.equal(game.flags.ending, true);
  assert.equal(game.defeated.length, 7);
  assert.ok(game.player.level > 1); assert.ok(game.player.skills.ember > 0);
  const endGold = game.player.gold;
  approach(game, 'mira'); closeDialog(game);
  assert.equal(game.player.gold, endGold, 'Chapter reward cannot be farmed');
  assert.equal(decode(encode(game)).game.flags.ending, true);
});

test('loot cannot be collected twice and resting restores both resources', () => {
  const game = createGame();
  approach(game, 'village-chest'); closeDialog(game);
  assert.equal(game.bag.tonic, 4); assert.equal(game.player.gold, 17);
  assert.equal(entities(game).some(e => e.id === 'village-chest'), false);
  game.player.hp = 3; game.player.mana = 0;
  approach(game, 'camp'); closeDialog(game);
  assert.equal(game.player.hp, stats(game).maxHp); assert.equal(game.player.mana, stats(game).maxMana);
});

test('save round-trip preserves authoritative data but discards transient dialogs', () => {
  const game = createGame(); approach(game, 'mira');
  const loaded = decode(encode(game));
  assert.equal(loaded.game.ui, null);
  assert.deepEqual(snapshot(loaded.game), snapshot(game));
  closeDialog(game); approach(game, 'to-forest'); approach(game, 'wolf-1');
  assert.throws(() => encode(game), /combat/);
});

test('cosmetic traveler appearances persist without changing combat statistics',()=>{
  const game=createGame(),before=stats(game);
  assert.equal(setTravelerAppearance(game,'mystic'),true);
  assert.equal(setTravelerAppearance(game,'mystic'),false);
  assert.equal(setTravelerAppearance(game,'warrior'),false);
  assert.deepEqual(stats(game),before);
  const loaded=decode(encode(game));
  assert.equal(loaded.game.appearance,'mystic');
  assert.deepEqual(stats(loaded.game),before);
  const invalid=structuredClone(snapshot(game));invalid.appearance='warrior';
  assert.throws(()=>validateState(invalid),/Apparence/);
});

test('invalid, truncated, tampered and future saves are rejected without changing a live game', () => {
  const game = createGame(), text = encode(game);
  assert.throws(() => decode(text.slice(0, -10)), /JSON/);
  assert.throws(() => decode(text.replace('"gold":12', '"gold":999')), /empreinte/);
  assert.throws(() => decode(text.replace('"version":2', '"version":99')), /Version/);
  assert.throws(() => decode('null'));
  for (const modify of [
    s => { s.player.hp = -1; }, s => { s.player.mana = 1000; },
    s => { s.x = -1; }, s => { s.area = 'missing'; },
    s => { s.bag.dragon = 1; }, s => { s.bag.tonic = -1; },
    s => { s.player.weapon = 'toString'; }, s => { s.flags.ending = true; },
    s => { s.defeated = ['mira']; }, s => { s.log = ['Non ASCII: \u2603']; },
  ]) {
    const data = structuredClone(snapshot(game)); modify(data);
    assert.throws(() => validateState(data));
  }
  assert.equal(game.player.gold, 12);
});

test('a very long journey still saves and loads', () => {
  // Every land walked through runs past a hundred thousand characters.
  const text = encode(createGame());
  assert.ok(decode(text + ' '.repeat(400000)).game);
  assert.throws(() => decode(text + ' '.repeat(1100000)), /volumineux/);
});

test('manual and auto slots remain independent, with recovery from a valid backup', () => {
  const storage = new MemoryStorage(), game = createGame();
  assert.equal(saveSlot(storage, 'manual', game).ok, true);
  game.player.gold = 30;
  assert.equal(saveSlot(storage, 'manual', game).ok, true);
  game.player.gold = 50;
  assert.equal(saveSlot(storage, 'auto', game).ok, true);
  assert.equal(loadSlot(storage, 'manual').game.player.gold, 30);
  assert.equal(loadSlot(storage, 'auto').game.player.gold, 50);
  storage.setItem('valombre.v1.manual', 'broken');
  const recovered = loadSlot(storage, 'manual');
  assert.equal(recovered.ok, true); assert.equal(recovered.recovered, true);
  assert.equal(recovered.game.player.gold, 12);
  assert.equal(saveSlot(storage, 'manual', game).ok, true);
  assert.equal(decode(storage.getItem('valombre.v1.manual.bak')).game.player.gold, 12, 'Corrupt primary must not replace good backup');
});

test('write failure retains previous primary; unavailable storage reports failure', () => {
  const storage = new MemoryStorage(), game = createGame(); saveSlot(storage, 'auto', game);
  const setter = storage.setItem.bind(storage);
  storage.setItem = (key, text) => { if (key === 'valombre.v1.auto') throw new Error('Disk full'); setter(key, text); };
  game.player.gold = 40;
  assert.equal(saveSlot(storage, 'auto', game).ok, false);
  assert.equal(loadSlot(storage, 'auto').game.player.gold, 12);
  const blocked = { getItem() { throw new Error('Blocked'); }, setItem() { throw new Error('Blocked'); } };
  assert.equal(saveSlot(blocked, 'manual', game).ok, false);
  assert.equal(loadLatest(blocked).ok, false);
});

test('continue selects the newest valid slot', () => {
  const storage = new MemoryStorage(), game = createGame();
  storage.setItem('valombre.v1.manual', encode(game, new Date('2026-10-22T10:00:00Z')));
  game.player.gold = 20;
  storage.setItem('valombre.v1.auto', encode(game, new Date('2026-10-23T10:00:00Z')));
  assert.equal(loadLatest(storage).slot, 'auto');
  assert.equal(loadLatest(storage).game.player.gold, 20);
});
