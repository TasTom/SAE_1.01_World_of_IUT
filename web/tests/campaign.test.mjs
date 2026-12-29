import { seasoned, openSanctum, fightGuardian } from './abbey-route.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, ITEMS, REGIONS, areaFor, expeditionFloor, walkable, ENTITY_IDS } from '../src/world.mjs';
import { QUESTS, newCampaign } from '../src/campaign-content.mjs';
import { createGame, sparkCost, move, interact, entities, closeDialog, choose, combatAction, combatEnemy, stats, intent, potionInfo, equip, fastTravel, questStatus, completedRegions } from '../src/engine.mjs';
import { encode, decode, snapshot, validateState } from '../src/save.mjs';
import { reachable } from '../src/dungeons.mjs';

function approach(g, id, expected = true) {
  closeDialog(g);
  const target = entities(g).find(e => e.id === id); assert.ok(target, id);
  const occupied = new Set(entities(g).map(e => e.x + ',' + e.y));
  const queue = [[g.x, g.y, []]], seen = new Set([g.x + ',' + g.y]);
  for (let head = 0; head < queue.length; head++) {
    const [x, y, path] = queue[head];
    if (Math.abs(target.x - x) + Math.abs(target.y - y) === 1) {
      for (const [dx, dy] of path) { assert.equal(move(g, dx, dy), true, id); assert.equal(g.ui, null, 'Unexpected interaction on route to ' + id); }
      assert.equal(interact(g), expected, 'Interaction: ' + id); return;
    }
    for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const nx = x + dx, ny = y + dy, key = nx + ',' + ny;
      if (!seen.has(key) && !occupied.has(key) && walkable(g.area, nx, ny, g.campaign.expedition)) { seen.add(key); queue.push([nx, ny, [...path, [dx, dy]]]); }
    }
  }
  assert.fail('No route to ' + id + ' in ' + g.area);
}
function option(g, action, extra = () => true) {
  const index = g.ui.choices.findIndex(c => c.action === action && extra(c));
  assert.ok(index >= 0, action); return choose(g, index);
}
function fight(g) {
  for (let turn = 0; g.ui?.kind === 'combat'; turn++) {
    assert.ok(turn < 150, 'Battle must terminate: ' + g.ui.title);
    const hp = g.player.hp, missing = stats(g).maxHp - hp;
    // A foe one spark away is finished, not outlasted with flasks.
    const last = g.player.mana >= sparkCost(g) && g.ui.hp <= stats(g).magic - (combatEnemy(g).ward || 0);
    const action = last ? 'magic' : hp < Math.max(22, stats(g).maxHp * .45) && missing >= 18 && potionInfo(g).count ? 'potion' :
      intent(g).startsWith('COUP LOURD') ? 'guard' : g.player.mana >= sparkCost(g) ? 'magic' : 'attack';
    assert.equal(combatAction(g, action), true);
  }
  assert.notEqual(g.ui?.title, 'Encore une aube', 'Must survive ' + g.area + ' with earned equipment');
  closeDialog(g);
}
// A one-file zone has no ways between screens: there is nothing to pass.
function pass(g, id) { if (ENTITY_IDS.has(id)) approach(g, id); }
function startRegional(g) { approach(g, 'to-crossroads'); approach(g, 'road.fen'); }
function legacyEnvelope(state) {
  const payload = { format: 'valombre-ascii', version: 1, savedAt: '2026-10-23T00:00:00.000Z', state };
  let hash = 2166136261; const text = JSON.stringify(payload);
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
  return JSON.stringify({ ...payload, checksum: (hash >>> 0).toString(16).padStart(8, '0') });
}

test('142 fixed places and 51 dungeons form one connected world, with reachable authored interactions', () => {
  const fixed = Object.values(WORLD).filter(a => !a.generated && !a.interior && !a.overseas);
  assert.equal(fixed.length, 142); assert.equal(fixed.filter(a => a.lair).length, 51); assert.equal(REGIONS.length, 8); assert.equal(Object.keys(QUESTS).length, 99);
  const reached = new Set(['village']), queue = ['village'];
  for (let i = 0; i < queue.length; i++) {
    const area = WORLD[queue[i]];
    // Doors carry the epilogue route; interior doors stay out of the world map.
    for (const e of [...area.entities, ...(area.doors ?? []).filter(door => !door.to.startsWith('in-'))]) {
      if ((e.type === 'portal' || e.type === 'door') && !reached.has(e.to)) { reached.add(e.to); queue.push(e.to); }
    }
  }
  // The inn of the crossroads counts for five: its yard and its four rooms.
  assert.equal(reached.size, 71, 'Every authored place is connected, including gated routes');
  // A dungeon may be crossed by mirrors only: tests/lairs.test.mjs walks it.
  for (const a of fixed.filter(place => !place.lair)) {
    const portal = [...a.entities, ...(a.doors ?? [])].find(e => e.type === 'portal' || e.type === 'door');
    const tiles = reachable(a, portal.x, portal.y);
    for (const e of a.entities) assert.ok(tiles.has(e.x + ',' + e.y), 'Reachable: ' + e.id);
    for (const row of a.tiles) assert.match(row.join(''), /^[ -~]+$/);
  }
});

test('generated floors are deterministic, connected and bounded across regions and seeds', () => {
  for (const r of REGIONS) for (let seed = 1; seed <= 32; seed++) for (let depth = 1; depth <= 3; depth++) {
    const expedition = { region: r.id, seed: seed * 7919, run: seed };
    const a = expeditionFloor(expedition, depth), b = expeditionFloor(expedition, depth);
    assert.deepEqual(a.tiles, b.tiles);
    const seen = reachable(a, a.spawn.x, a.spawn.y);
    for (const e of a.entities) assert.ok(seen.has(e.x + ',' + e.y), e.id);
    assert.equal(new Set(a.entities.map(e => e.x + ',' + e.y)).size, a.entities.length);
  }
  assert.notDeepEqual(expeditionFloor({ region: 'fen', seed: 12, run: 1 }, 1).tiles, expeditionFloor({ region: 'fen', seed: 13, run: 1 }, 1).tiles);
});

test('version 1 saves migrate without losing the prologue, gear or player state', () => {
  const old = snapshot(createGame()); delete old.campaign; delete old.appearance;
  old.player.gold = 123; old.player.skills.blade = 7;
  const loaded = decode(legacyEnvelope(old));
  assert.equal(loaded.migrated, true); assert.equal(loaded.game.player.gold, 123);
  assert.equal(loaded.game.player.skills.blade, 7); assert.deepEqual(loaded.game.campaign, newCampaign());
  assert.equal(loaded.game.appearance, 'traveler');
  assert.equal(JSON.parse(encode(loaded.game)).version, 2);
});

test('fast travel cannot reveal new regions or escape hostile places', () => {
  const g = createGame();
  assert.equal(fastTravel(g, 'fen.town'), false);
  startRegional(g); assert.equal(fastTravel(g, 'village'), true);
  assert.equal(fastTravel(g, 'fen.town'), true);
  approach(g, 'fen.out'); assert.equal(fastTravel(g, 'village'), false);
});

test('regional quests, narrative choice and crafting persist and cannot grant duplicate rewards', () => {
  let g = createGame(); startRegional(g);
  approach(g, 'fen.keeper'); option(g, 'quest-accept', c => c.quest.endsWith('.memory')); closeDialog(g);
  approach(g, 'fen.out'); pass(g, 'fen.wild.next');
  approach(g, 'fen.stranger'); option(g, 'story-choice', c => c.answer === 1); closeDialog(g);
  approach(g, 'fen.lore1'); closeDialog(g);
  pass(g, 'fen.shrine.next'); approach(g, 'fen.lore2'); closeDialog(g);
  pass(g, 'fen.crypt.back'); pass(g, 'fen.shrine.back'); pass(g, 'fen.wild.back');
  approach(g, 'fen.keeper'); assert.equal(option(g, 'quest-claim', c => c.quest.endsWith('.memory')), true); closeDialog(g);
  g = decode(encode(g)).game;
  assert.equal(g.campaign.choices.fen, 1); assert.equal(questStatus(g, QUESTS['fen.memory']).completed, true);
  const gold = g.player.gold;
  approach(g, 'fen.keeper'); assert.ok(g.ui.choices.every(c => c.quest !== 'fen.memory')); closeDialog(g);
  assert.equal(g.player.gold, gold);
  approach(g, 'fen.workshop');
  const bag = structuredClone(g.bag), purse = g.player.gold;
  assert.equal(option(g, 'craft', c => c.recipe === 'fen.weapon'), false);
  assert.deepEqual(g.bag, bag); assert.equal(g.player.gold, purse);
});

test('a generated run saves its geometry, loot and deaths separately, then produces another layout', () => {
  let g = createGame(); startRegional(g);
  approach(g, 'fen.rift'); option(g, 'start-delve');
  const original = areaFor(g).tiles.map(row => row.join(''));
  approach(g, 'rift-1.cache'); closeDialog(g);
  approach(g, 'rift-1.stairs', false);
  g = decode(encode(g)).game;
  assert.deepEqual(areaFor(g).tiles.map(row => row.join('')), original);
  assert.equal(entities(g).some(e => e.id === 'rift-1.cache'), false);
  assert.equal(g.looted.includes('rift-1.cache'), false);
  approach(g, 'rift-1.back');
  approach(g, 'fen.rift'); option(g, 'start-delve');
  assert.notDeepEqual(areaFor(g).tiles.map(row => row.join('')), original);
  assert.equal(g.campaign.expedition.run, 2); assert.equal(g.campaign.expedition.looted.length, 0);
});

test('invalid campaign decisions, fabricated quest completion and dungeon rewards are rejected', () => {
  for (const change of [
    g => { g.campaign.choices.fen = 3; }, g => { g.campaign.completed.push('fen.main'); },
    g => { g.campaign.discoveries.push('unknown'); }, g => { g.campaign.expedition.region = 'unknown'; },
    g => { g.campaign.expedition.seed = -1; }, g => { g.campaign.expedition.rewarded = true; },
    g => { g.campaign.checkpoint.area = 'citadel'; }, g => { g.campaign.finale = true; },
  ]) { const g = snapshot(createGame()); change(g); assert.throws(() => validateState(g)); }
});

test('the eight regional stories and the final encounter are completable with earned resources', () => {
  let g = createGame();
  approach(g, 'mira'); closeDialog(g); approach(g, 'village-chest'); closeDialog(g);
  approach(g, 'to-forest'); approach(g, 'forest-chest'); closeDialog(g); equip(g, 'ironblade');
  approach(g, 'runes'); choose(g, 1); choose(g, 0); choose(g, 2); closeDialog(g);
  approach(g, 'to-abbey'); seasoned(g); approach(g, 'abbey-chest'); closeDialog(g); equip(g, 'mail');
  openSanctum(g, approach, fight); approach(g, 'sentinel'); fightGuardian(g); closeDialog(g);
  approach(g, 'to-forest-abbey'); approach(g, 'to-village'); approach(g, 'mira'); closeDialog(g);
  approach(g, 'camp'); closeDialog(g); approach(g, 'to-crossroads');
  approach(g, 'road.citadel', false);
  for (const r of REGIONS) {
    approach(g, 'road.' + r.id);
    for (const suffix of ['main', 'supplies', 'memory']) {
      approach(g, r.id + '.keeper'); option(g, 'quest-accept', c => c.quest === r.id + '.' + suffix); closeDialog(g);
    }
    approach(g, r.id + '.out'); approach(g, r.id + '.wild.foe'); fight(g);
    approach(g, r.id + '.resource0'); approach(g, r.id + '.relic-cache'); closeDialog(g);
    pass(g, r.id + '.wild.back'); approach(g, r.id + '.workshop');
    assert.equal(option(g, 'craft', c => c.recipe === r.id + '.weapon'), true); closeDialog(g); equip(g, r.id + '.weapon');
    approach(g, r.id + '.camp'); closeDialog(g);
    approach(g, r.id + '.out'); pass(g, r.id + '.wild.next');
    approach(g, r.id + '.resource1'); approach(g, r.id + '.lore1'); closeDialog(g);
    approach(g, r.id + '.stranger'); option(g, 'story-choice', c => c.answer === r.rank % 2); closeDialog(g);
    approach(g, r.id + '.puzzle'); option(g, 'region-puzzle', c => c.answer === r.answer); closeDialog(g);
    pass(g, r.id + '.shrine.next'); approach(g, r.id + '.resource2');
    approach(g, r.id + '.crypt.foe'); fight(g);
    approach(g, r.id + '.lore2'); closeDialog(g); approach(g, r.id + '.supply-cache'); closeDialog(g);
    pass(g, r.id + '.crypt.back'); pass(g, r.id + '.shrine.back'); pass(g, r.id + '.wild.back');
    approach(g, r.id + '.workshop'); assert.equal(option(g, 'craft', c => c.recipe === r.id + '.armor'), true); closeDialog(g); equip(g, r.id + '.armor');
    for (const suffix of ['supplies', 'memory']) { approach(g, r.id + '.keeper'); assert.equal(option(g, 'quest-claim', c => c.quest === r.id + '.' + suffix), true); closeDialog(g); }
    approach(g, r.id + '.camp'); closeDialog(g);
    approach(g, r.id + '.out'); pass(g, r.id + '.wild.next'); pass(g, r.id + '.shrine.next'); pass(g, r.id + '.crypt.next');
    approach(g, r.id + '.keep.foe'); fight(g);
    pass(g, r.id + '.keep.back'); pass(g, r.id + '.crypt.back'); pass(g, r.id + '.shrine.back'); pass(g, r.id + '.wild.back');
    approach(g, r.id + '.keeper'); assert.equal(option(g, 'quest-claim', c => c.quest === r.id + '.main'), true); closeDialog(g);
    g = decode(encode(g)).game;
    assert.ok(g.campaign.completed.includes(r.id + '.main'));
    approach(g, r.id + '.camp'); closeDialog(g); approach(g, r.id + '.home');
  }
  assert.equal(completedRegions(g).length, 8); assert.equal(g.campaign.completed.length, 24);
  approach(g, 'road.citadel'); approach(g, 'last-king'); fight(g);
  approach(g, 'world-ending'); option(g, 'world-ending', c => c.answer === 0); closeDialog(g);
  assert.equal(g.campaign.finale, true); assert.equal(decode(encode(g)).game.campaign.finale, true);
  approach(g, 'citadel.back'); assert.equal(fastTravel(g, 'fen.town'), true);
  approach(g, 'fen.camp'); closeDialog(g); approach(g, 'fen.rift'); option(g, 'start-delve');
  for (let depth = 1; depth <= 3; depth++) {
    for (let i = 1; i <= 5; i++) { approach(g, 'rift-' + depth + '.enemy' + i); fight(g); }
    approach(g, 'rift-' + depth + '.stairs');
  }
  assert.equal(g.area, 'fen.town'); assert.equal(g.campaign.expedition.completed, 1);
  assert.equal(g.campaign.expedition.rewarded, true);
  assert.equal(decode(encode(g)).game.campaign.expedition.completed, 1);
  assert.equal(g.player.armor, 'veil.armor'); assert.equal(ITEMS[g.player.weapon].kind, 'weapon');
});
