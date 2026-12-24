import test from 'node:test';
import assert from 'node:assert/strict';
import { ITEMS } from '../src/world.mjs';
import { LOOKED, SIGNS, outfitPieces, outfitKey, outfitOf, HOLD_OF } from '../src/gfx/outfits.mjs';
import { ARM_OF, FAMILIES } from '../src/elements.mjs';
import { PATHS } from '../src/paths.mjs';
import { createGame, choosePath, gestureOf } from '../src/engine.mjs';
import { readFileSync } from 'node:fs';

const rig = JSON.parse(readFileSync(new URL('../assets/models/rig.json', import.meta.url)));
const bare = { way: null, weapon: null, armor: null, rings: [], charm: null };

test('Every arm, armour, ring and charm of the game is drawn on whoever wears it, each in its own way', () => {
  for (const kind of ['weapon', 'armor', 'ring', 'charm']) {
    const ids = Object.keys(ITEMS).filter(id => ITEMS[id].kind === kind), looks = new Map();
    assert.ok(ids.length > 20, kind);
    for (const id of ids) {
      assert.ok(Object.hasOwn(LOOKED[kind], id), `${kind} without a look: ${id}`);
      const pieces = outfitPieces({ ...bare, ...(kind === 'ring' ? { rings: [id] } : { [kind]: id }) });
      assert.ok(pieces.length, id);
      for (const piece of pieces) assert.ok(piece.size.every(v => v > 0 && Number.isFinite(v)) && piece.at.every(Number.isFinite) && /^#[0-9a-f]{6}$/.test(piece.color), id);
      const look = JSON.stringify([pieces, LOOKED[kind][id].body]);
      assert.ok(!looks.has(look), `${id} looks like ${looks.get(look)}`); looks.set(look, id);
    }
    for (const id of Object.keys(LOOKED[kind])) assert.equal(ITEMS[id]?.kind, kind, 'a look for nothing: ' + id);
  }
});

test('Every way has its colours, and what is worn makes a different figure', () => {
  assert.deepEqual(Object.keys(SIGNS).sort(), PATHS.map(p => p.id).sort());
  const game = createGame(), before = outfitKey(outfitOf(game));
  choosePath(game, 'passeur'); assert.notEqual(outfitKey(outfitOf(game)), before);
  const worn = outfitKey(outfitOf(game)); game.worn.rings.push('perle'); assert.notEqual(outfitKey(outfitOf(game)), worn);
});

test('An arm is held as it is swung: the gesture exists in the figure and fits the family', () => {
  for (const [id, { family }] of Object.entries(ARM_OF)) {
    assert.ok(FAMILIES[family], id); assert.ok(rig.clips[FAMILIES[family].clip], id);
    if (family === 'bow') assert.equal(HOLD_OF(id), 'bow');
    const game = createGame(); game.player.weapon = id;
    assert.equal(gestureOf(game, 'attack').clip, FAMILIES[family].clip);
  }
  for (const node of PATHS.flatMap(p => p.branches.flatMap(b => b.nodes)).filter(n => n.spell)) assert.ok(rig.clips[node.spell.clip], node.id);
});
