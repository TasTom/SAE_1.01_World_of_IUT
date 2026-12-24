import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ModelLibrary } from '../src/gfx/models.mjs';
import { EXTRA_IDS, STRANGE, extraModel, drawnBy } from '../src/gfx/people.mjs';
import { RAMPS, SHAPES } from '../src/gfx/materials.mjs';
import { swollen, HEAD } from '../src/gfx/wardrobe.mjs';
import { packOf } from '../src/packs.mjs';
import { WORLD } from '../src/world.mjs';

const library = await new ModelLibrary().load(async url => { const data = await readFile(url); return { ok: true, json: async () => JSON.parse(data), arrayBuffer: async () => data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength), text: async () => String(data) }; });

test('every hair, hat, garment and load follows the figure through all its poses', () => {
  const human = library.get('human').meta;
  for (const id of EXTRA_IDS) {
    const model = library.get(extraModel(library, id));
    assert.equal(model.meta.frames, human.frames, id);
    assert.equal(model.positions.length, model.meta.frames * model.meta.vertices * 3, id);
    assert.ok(model.positions.every(v => Math.abs(v) < 32767), id + ' does not overflow');
    assert.ok(Math.max(...model.meta.max.map(Math.abs), ...model.meta.min.map(Math.abs)) < (id in STRANGE ? 7.2 : 6), id + ' stays on the figure');
  }
  assert.equal(extraModel(library, 'nothing'), null);
});

test('the enlarged head leaves the feet and hands where they were', () => {
  const plain = library.get('human'), again = swollen(library.rig, plain), n = plain.meta.vertices;
  const at = (model, i) => model.positions[i * 3 + 1] * model.meta.quantum;
  let moved = 0;
  for (let i = 0; i < n; i++) if (Math.abs(at(plain, i) - at(again, i)) > 0.004) moved++;
  assert.ok(HEAD > 1 && HEAD < 1.3);
  assert.ok(moved > 0 && moved < n * 0.75, `${moved} of ${n} vertices moved`);
  const low = Array.from({ length: n }, (_, i) => i).filter(i => at(plain, i) < 1);
  assert.ok(low.length && low.every(i => Math.abs(at(plain, i) - at(again, i)) < 0.004));
});

test('a passer-by always looks the same, and passers-by do not all look alike', () => {
  const seen = new Set();
  for (let n = 1; n <= 200; n++) {
    const seed = Math.imul(n, 2654435761) >>> 0, one = drawnBy(seed, false);
    assert.deepEqual(one, drawnBy(seed, false));
    assert.ok(one.every(id => EXTRA_IDS.includes(id)), one.join());
    seen.add(one.join());
  }
  assert.ok(seen.size > 40, `${seen.size} different people`);
});

test('the letters that follow a shape are one per arrangement of quarters, plain ASCII', () => {
  assert.equal(SHAPES.length, 16);
  assert.equal(new Set(SHAPES).size, 16);
  for (const row of [...RAMPS, SHAPES]) assert.match(row, /^[ -~]+$/);
});

test('a place with company can be shown outside a game', async () => {
  // The evenings show wild places; a troop there once stopped the picture.
  assert.ok(Object.values(WORLD).some(area => area.entities.some(e => e.enemy && packOf(e).length > 1)));
  const code = await readFile(new URL('../src/gfx/game-view.mjs', import.meta.url), 'utf8');
  const figure = code.slice(code.indexOf('#figure(entity, { game }) {'), code.indexOf('#resize() {'));
  assert.doesNotMatch(figure, /game\.(area|campaign|x|y)\b/);
});
