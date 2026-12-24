import test from 'node:test';
import assert from 'node:assert/strict';
import { REGIONS } from '../src/campaign-content.mjs';
import { expeditionFloor, ITEMS } from '../src/world.mjs';
import { createGame, move, choose, closeDialog, entities, stats } from '../src/engine.mjs';
import { encode, decode } from '../src/save.mjs';
import { DELVE_EVENT_KINDS, DELVE_EVENTS, PEDDLERS } from '../src/delve-events.mjs';

function expedition(region, seed, run = 1) {
  return { region, seed, run, completed: 0, rewarded: false, defeated: [], looted: [] };
}
function eventIn(exp, depth) {
  return expeditionFloor(exp, depth).entities.find(e => e.type.startsWith('delve-'));
}
function delve(region, seed, run = 1) {
  const game = createGame();
  closeDialog(game);
  game.campaign.expedition = expedition(region, seed, run);
  return game;
}
// Stand under the event and take one step into it, exactly like a player would.
function reach(game, depth) {
  const e = eventIn(game.campaign.expedition, depth);
  game.area = 'rift-' + depth;
  if (!game.visited.includes(game.area)) game.visited.push(game.area);
  game.x = e.x; game.y = e.y + 1;
  assert.equal(move(game, 0, -1), true, 'The event answers the step');
  return e;
}

test('every generated floor carries one written room event, placed deterministically', () => {
  const kinds = new Set();
  for (const r of REGIONS) for (let seed = 1; seed <= 16; seed++) for (let depth = 1; depth <= 3; depth++) {
    const exp = expedition(r.id, seed * 7919 + depth, seed);
    const a = expeditionFloor(exp, depth), b = expeditionFloor(exp, depth);
    const events = a.entities.filter(e => e.type.startsWith('delve-'));
    assert.equal(events.length, 1, 'One event: ' + r.id + '/' + depth);
    const e = events[0], twin = b.entities.find(x => x.type.startsWith('delve-'));
    kinds.add(e.type);
    assert.equal(DELVE_EVENT_KINDS.includes(e.type.slice(6)), true, 'Known kind: ' + e.type);
    assert.deepEqual([e.id, e.x, e.y, e.name, e.text], [twin.id, twin.x, twin.y, twin.name, twin.text], 'Same event on regeneration');
    assert.equal(e.text.length, 2, 'Two written lines: ' + e.id);
    for (const line of e.text) {
      assert.match(line, /^[ -~À-ÿŒœ]+$/, 'ASCII line: ' + e.id);
      assert.ok(line.length > 30, 'Written line: ' + e.id);
    }
    assert.equal(new Set(a.entities.map(x => x.x + ',' + x.y)).size, a.entities.length, 'Event keeps its own tile');
  }
  assert.deepEqual([...kinds].sort(), DELVE_EVENT_KINDS.map(kind => 'delve-' + kind).sort(), 'All four kinds appear');
});

test('a single run shows three different events, one per floor', () => {
  for (let seed = 1; seed <= 12; seed++) {
    const kinds = [1, 2, 3].map(depth => eventIn(expedition('ash', seed), depth).type);
    assert.equal(new Set(kinds).size, 3, 'Three kinds in run ' + seed);
  }
});

test('every region speaks its own altar, slab and engraving, and they differ', () => {
  assert.equal(REGIONS.length, 8);
  for (const kind of ['altar', 'trap', 'echo']) {
    const seen = new Set();
    for (const r of REGIONS) {
      const lines = DELVE_EVENTS[kind].lines[r.id];
      assert.ok(lines?.length === 2, r.id + '/' + kind + ' has two lines');
      for (const line of lines) {
        assert.match(line, /^[ -~À-ÿŒœ]+$/, 'ASCII: ' + r.id + '/' + kind);
        assert.equal(seen.has(line), false, 'No repeated text: ' + line);
        seen.add(line);
      }
    }
  }
  const names = PEDDLERS.map(peddler => peddler.name);
  assert.equal(names.length, 3);
  assert.equal(new Set(names).size, names.length, 'Three named peddlers');
  for (const peddler of PEDDLERS) {
    assert.match(peddler.name, /^[A-Za-zÀ-ÿŒœ]+, [a-zà-ÿœ ]+$/, 'Name and trade: ' + peddler.name);
    assert.equal(peddler.text.length, 2);
    assert.ok(peddler.art, 'Peddler silhouette');
  }
});

test('the altar trades twelve coins for life and braise exactly once', () => {
  const game = delve('fen', 40);
  game.player.gold = 100; game.player.hp = 10; game.player.mana = 1;
  const e = reach(game, 1);
  assert.equal(e.type, 'delve-altar');
  assert.equal(game.ui?.kind, 'dialog');
  const xp = game.player.xp, maximum = stats(game);
  assert.equal(choose(game, 0), true);
  assert.equal(game.player.gold, 88);
  assert.equal(game.player.hp, maximum.maxHp);
  assert.equal(game.player.mana, maximum.maxMana);
  assert.ok(game.player.xp > xp, 'The offering teaches something');
  assert.ok(game.campaign.expedition.looted.includes(e.id));
  closeDialog(game);
  assert.equal(entities(game).some(x => x.id === e.id), false, 'A spent altar disappears');
  const loaded = decode(encode(game)).game;
  assert.ok(loaded.campaign.expedition.looted.includes(e.id), 'The save keeps it spent');
});

test('a poor traveller can still touch the altar, and a refused offering changes nothing', () => {
  const game = delve('veil', 40);
  game.player.gold = 5;
  const e = reach(game, 1);
  const xp = game.player.xp;
  assert.equal(choose(game, 0), false, 'No offering without twelve coins');
  assert.equal(game.player.gold, 5);
  assert.equal(game.campaign.expedition.looted.includes(e.id), false);
  assert.equal(choose(game, 1), true, 'The free contact is still open');
  assert.ok(game.player.xp > xp);
  assert.ok(game.campaign.expedition.looted.includes(e.id));
});

test('the old slab costs health to jump and only braise disarms it safely', () => {
  const jump = delve('peaks', 2);
  jump.player.hp = 40;
  const e = reach(jump, 1);
  assert.equal(e.type, 'delve-trap');
  assert.equal(e.damage, 6);
  const xp = jump.player.xp;
  assert.equal(choose(jump, 0), true);
  assert.equal(jump.player.hp, 34, 'The jump is paid in health');
  assert.ok(jump.player.xp > xp);
  assert.ok(jump.campaign.expedition.looted.includes(e.id));

  const probe = delve('peaks', 2);
  probe.player.hp = 40; probe.player.mana = 9;
  const slab = reach(probe, 1);
  assert.equal(choose(probe, 1), true);
  assert.equal(probe.player.hp, 40, 'Probing is safe');
  assert.equal(probe.player.mana, 7);
  assert.ok(probe.campaign.expedition.looted.includes(slab.id));

  const dry = delve('peaks', 2);
  dry.player.hp = 40; dry.player.mana = 1;
  const same = reach(dry, 1);
  assert.equal(choose(dry, 1), false, 'No braise, no probing');
  assert.equal(dry.player.hp, 40);
  assert.equal(dry.campaign.expedition.looted.includes(same.id), false);
});

test('an engraving gives experience once and never repeats', () => {
  const game = delve('wild', 3);
  const xp = game.player.xp;
  const e = reach(game, 1);
  assert.equal(e.type, 'delve-echo');
  assert.equal(game.player.xp, xp + 10);
  assert.ok(game.campaign.expedition.looted.includes(e.id));
  assert.equal(game.ui.text.at(-1).includes('+10 expérience'), true);
  closeDialog(game);
  assert.equal(entities(game).some(x => x.id === e.id), false);
  assert.equal(decode(encode(game)).game.player.xp, game.player.xp);
});

test('the wandering peddler sells inside the dungeon and leaves with the run', () => {
  const game = delve('coast', 1);
  game.player.gold = 60;
  const e = reach(game, 1);
  assert.equal(e.type, 'delve-peddler');
  assert.equal(game.ui?.kind, 'shop');
  assert.equal(PEDDLERS.some(peddler => peddler.name === e.name), true);
  const elixirs = game.bag.elixir || 0;
  assert.equal(choose(game, 0), true);
  assert.equal(game.bag.elixir, elixirs + 1);
  assert.equal(game.player.gold, 60 - ITEMS.elixir.price);
  const material = game.bag[e.material] || 0;
  assert.equal(choose(game, 2), true);
  assert.equal(game.bag[e.material], material + 1);
  assert.equal(game.player.gold, 60 - ITEMS.elixir.price - 12);
  closeDialog(game);
  assert.equal(entities(game).some(x => x.id === e.id), true, 'The peddler stays for the whole run');
});
