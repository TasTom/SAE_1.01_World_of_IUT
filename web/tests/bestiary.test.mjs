import test from 'node:test';
import assert from 'node:assert/strict';
import { BESTIARY, pageOf, defeatedEnemies, bestiaryGroups } from '../src/bestiary.mjs';
import { ENEMIES, WORLD } from '../src/world.mjs';
import { createGame } from '../src/engine.mjs';

test('every enemy has a complete printable bestiary entry', () => {
  assert.deepEqual(Object.keys(BESTIARY).sort(), [...new Set(Object.keys(ENEMIES).map(pageOf))].sort());
  for (const [id, entry] of Object.entries(BESTIARY)) {
    assert.equal(entry.id, id);
    assert.ok(entry.name.length > 2, id);
    assert.ok(entry.region.length > 2, id);
    assert.ok(entry.kind.length > 2, id);
    assert.ok(entry.text.length > 10, id);
    assert.ok(entry.tactic.length > 10, id);
    assert.ok(entry.weak.length > 2, id);
    assert.match(entry.text + entry.tactic + entry.weak, /^[ -~À-ÿŒœ]+$/, id);
  }
});

test('fixed kills and current delve guards unlock their own bestiary entries', () => {
  const game = createGame();
  const fixed = Object.values(WORLD).flatMap(area => area.entities).find(entity => entity.type === 'enemy');
  assert.ok(fixed);
  game.defeated = [fixed.id];
  game.campaign.expedition.region = 'fen';
  game.campaign.expedition.defeated = ['rift-1.enemy2'];
  const known = defeatedEnemies(game);
  assert.ok(known.has(fixed.enemy));
  assert.ok(known.has('fen.delve1'));
  const entries = [...bestiaryGroups(game).values()].flat();
  assert.equal(entries.find(entry => entry.id === fixed.enemy).defeated, true);
  assert.equal(entries.find(entry => entry.id === 'fen.delve1').defeated, true);
  assert.equal(entries.find(entry => entry.id === 'peaks.boss').defeated, false);
});

test('bestiary groups keep Valombre before the eight ranked regions, the epilogue and the far lands', () => {
  const groups = [...bestiaryGroups(createGame()).keys()];
  assert.equal(groups[0], 'Valombre');
  assert.equal(groups.length, 36); assert.equal(groups.at(-1), 'Un peu partout');
  assert.deepEqual(groups.slice(1, 20), [
    'Les Marches noyées', 'Les Monts de Fer', 'La Côte des lanternes', 'Les Sables de verre',
    'La Couronne de givre', 'La Sylve des géants', 'Les Terres de scories', 'Les Hautes brumes',
    'Les Hautes-Landes', 'Les Terrasses blondes', 'Le Grand Ossuaire', 'Les Lueurs profondes',
    'La Futaie rousse', 'La Mer partie', 'La Ville arrêtée',
    'Le Pays Cousu', 'Le Delta d\'Encre', 'La Table des Géants',
    'Les À-Peu-Près',
  ]);
});
