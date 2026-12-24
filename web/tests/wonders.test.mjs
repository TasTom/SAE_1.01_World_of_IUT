import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD } from '../src/world.mjs';
import { WONDERS } from '../src/wonders.mjs';
import { createGame, closeDialog, interact, entities } from '../src/engine.mjs';
import { reachableCells } from '../src/zone-builder.mjs';
import { GREAT_THINGS } from '../src/gfx/world-scene.mjs';
import { LANDMARKS } from '../src/gfx/landmarks.mjs';
import { ISLES_PLAYED } from '../src/isles/index.mjs';
import { encode, decode } from '../src/save.mjs';
import { xpToNext } from '../src/progression.mjs';

const placeOf = wonder => WORLD[wonder.area], standOf = wonder => placeOf(wonder).crew.find(e => e.id === wonder.id);
const around = (x, y) => [[x, y + 1], [x - 1, y], [x + 1, y], [x - 1, y + 1], [x + 1, y + 1]].map(String);
const startOf = area => area.entry || (area.id === 'forest' ? [3, 60] : [31, 15]);

test('every wonder is drawn, named once and told in a few words', () => {
  assert.equal(new Set(WONDERS.map(w => w.id)).size, WONDERS.length);
  assert.equal(new Set(WONDERS.map(w => w.name)).size, WONDERS.length);
  for (const wonder of WONDERS) {
    assert.ok(wonder.text.length === 2 && wonder.text.every(line => line.length < 190), wonder.id);
    assert.match([wonder.name, wonder.hint, ...wonder.text].join(''), /^[ -~À-ÿŒœ]+$/, wonder.id);
    assert.ok(standOf(wonder), wonder.id);
    if (wonder.shape.model) assert.ok(placeOf(wonder).flora.some(plant => plant.model === wonder.shape.model), wonder.id);
  }
  // None of the new drawings is left unused, and none hides another.
  const used = new Set([...WONDERS.map(w => w.shape.model), ...WORLD.crossroads.flora.map(plant => plant.model)]);
  for (const name of Object.keys(LANDMARKS)) { assert.ok(used.has(name), 'Décor inutilisé : ' + name); assert.ok(GREAT_THINGS.includes(name)); }
});

test('the traveller can walk up to every wonder, and still to everything else', () => {
  for (const id of new Set(WONDERS.map(w => w.area))) {
    const area = WORLD[id], size = { ...area, width: area.blocked[0].length, height: area.blocked.length };
    // The wonders stand in the way like people do.
    const met = reachableCells({ ...size, entities: [...area.entities, ...area.crew] }, startOf(area), { closed: false });
    for (const e of [...area.crew.filter(e => e.type === 'wonder'), ...(area.folk || []), ...area.entities.filter(e => e.type !== 'gate')]) {
      assert.ok(met.has(e.x + ',' + e.y) || [...around(e.x, e.y), String([e.x, e.y - 1]), String([e.x - 1, e.y - 1]), String([e.x + 1, e.y - 1])].some(cell => met.has(cell)), `${id} : ${e.id} hors d'atteinte`);
    }
  }
});

test('a wonder teaches once, is kept by the save, and an older save simply has none', () => {
  const game = createGame(); closeDialog(game);
  const mill = WONDERS[0], stand = standOf(mill);
  Object.assign(game, { area: 'forest', x: stand.x, y: stand.y + 1 }); game.visited.push('forest');
  assert.ok(entities(game).some(e => e.id === mill.id));
  const before = game.player.xp; interact(game);
  assert.equal(game.ui.title, mill.name); assert.deepEqual(game.wonders, [mill.id]); assert.equal(game.player.xp, before + mill.xp);
  closeDialog(game); interact(game); assert.equal(game.player.xp, before + mill.xp); assert.equal(game.ui.lines?.length ?? 2, 2);
  closeDialog(game);
  assert.deepEqual(decode(encode(game)).game.wonders, [mill.id]);
  const { wonders, ...old } = game; assert.deepEqual(decode(encode(old)).game.wonders, []);
  assert.throws(() => decode(encode({ ...game, wonders: ['merveille.nulle'] })));
});

test('looking around is a treat, not a way to climb', () => {
  for (const wonder of WONDERS) assert.ok(wonder.xp <= xpToNext(200) * 0.13);
  const forest = WONDERS.filter(w => w.area === 'forest').reduce((sum, w) => sum + w.xp, 0);
  assert.ok(forest < xpToNext(3), 'Valombre : ' + forest);
  // The furnace keeps its smokestacks: the hearth of the small house has another name.
  assert.ok(WORLD[`isle.${ISLES_PLAYED.find(isle => isle.id === 'furnace').id}`].flora.some(f => f.model === 'smokestack'));
});
