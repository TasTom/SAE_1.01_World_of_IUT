import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, expeditionFloor } from '../src/world.mjs';
import { createGame, move, choose, closeDialog, entities, stats } from '../src/engine.mjs';
import { encode, decode } from '../src/save.mjs';
import { buildMinimapData, objectiveCompass, renderMinimap } from '../src/ui/minimap.mjs';
import { passageOrnament } from '../src/gfx/transition.mjs';

const h = (tag, attrs = {}, ...children) => ({ tag, attrs, children: children.flat(Infinity).filter(v => v != null && v !== false) });
const isPrintableAscii = str => /^[\x20-\x7e]*$/.test(str);

test('minimap samples strictly printable ASCII with player @ and objective compass', () => {
  const area = WORLD.village;
  const g = createGame();
  closeDialog(g);
  const list = entities(g);
  const questIds = new Set(list.filter(e => e.type === 'questgiver' || e.id === 'mira').map(e => e.id));
  const data = buildMinimapData(area, list, g.x, g.y, { questIds });
  assert.equal(data.lines.length, data.rows);
  let sawHero = false;
  for (const runs of data.lines) {
    const line = runs.map(([t]) => t).join('');
    assert.equal(line.length, data.cols);
    assert.ok(isPrintableAscii(line), `non-ASCII in minimap: ${line}`);
    if (line.includes('@')) sawHero = true;
  }
  assert.equal(sawHero, true, 'minimap must show hero @');

  const compass = objectiveCompass(area, list, g.x, g.y, questIds);
  assert.ok(compass && isPrintableAscii(compass.arrow) && Number.isFinite(compass.dist));

  const expanded = renderMinimap(h, { area, entities: list, x: g.x, y: g.y, questIds, collapsed: false });
  assert.equal(expanded.length, 3);
  const collapsed = renderMinimap(h, { area, entities: list, x: g.x, y: g.y, questIds, collapsed: true });
  assert.equal(collapsed.length, 1);
});

test('passageOrnament returns distinct pure printable ASCII ornaments per danger mode', () => {
  for (const meta of [{ safe: true }, { safe: false }, { generated: true }]) {
    const orn = passageOrnament(meta);
    assert.ok(isPrintableAscii(orn.top) && isPrintableAscii(orn.bot));
    assert.ok(orn.top.length >= 16 && orn.bot.length >= 16);
  }
  assert.notEqual(passageOrnament({ safe: true }).top, passageOrnament({ generated: true }).top);
});

test('all four new delve encounters (shrine, coffer, brazier, oracle) play cleanly and save/load', () => {
  const cases = [
    { seed: 4, expected: 'delve-shrine', choice: 1, check: (g, before) => assert.ok((g.bag.elixir || 0) === (before.elixir || 0) + 1 && g.player.hp < before.hp) },
    { seed: 5, expected: 'delve-coffer', choice: 1, check: (g, before) => assert.ok(g.player.gold > before.gold && g.player.mana === before.mana - 3) },
    { seed: 6, expected: 'delve-brazier', choice: 0, check: (g, before) => assert.ok(g.player.hp > before.hp && g.player.xp > before.xp) },
    { seed: 7, expected: 'delve-oracle', choice: 0, check: (g, before) => assert.ok(g.player.mana > before.mana && g.player.xp >= before.xp + 20) },
  ];
  for (const c of cases) {
    const game = createGame();
    closeDialog(game);
    game.campaign.expedition = { region: 'fen', seed: c.seed, run: 1, completed: 0, rewarded: false, defeated: [], looted: [] };
    const floor = expeditionFloor(game.campaign.expedition, 1);
    const e = floor.entities.find(x => x.type.startsWith('delve-'));
    assert.equal(e.type, c.expected, `seed ${c.seed} should yield ${c.expected}`);

    const max = stats(game);
    game.player.hp = Math.max(5, Math.floor(max.maxHp * 0.5));
    game.player.mana = Math.max(4, Math.floor(max.maxMana * 0.5));
    game.player.gold = 100;
    const before = { hp: game.player.hp, mana: game.player.mana, gold: game.player.gold, xp: game.player.xp, elixir: game.bag.elixir || 0 };

    game.area = 'rift-1';
    if (!game.visited.includes('rift-1')) game.visited.push('rift-1');
    game.x = e.x; game.y = e.y + 1;
    assert.equal(move(game, 0, -1), true, `step into ${c.expected}`);
    assert.equal(game.ui?.kind, 'dialog');
    assert.equal(choose(game, c.choice), true, `choice ${c.choice} on ${c.expected}`);
    c.check(game, before);
    assert.ok(game.campaign.expedition.looted.includes(e.id));
    closeDialog(game);
    assert.equal(entities(game).some(x => x.id === e.id), false, `${c.expected} consumed`);
    const reloaded = decode(encode(game)).game;
    assert.ok(reloaded.campaign.expedition.looted.includes(e.id), `${c.expected} persists in save`);
  }
});
