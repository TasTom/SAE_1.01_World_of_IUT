import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ITEMS } from '../src/world.mjs';
import { ITEM_ART, paintedLines } from '../src/item-art.mjs';

test('every object has its own small coloured drawing', () => {
  assert.deepEqual(Object.keys(ITEM_ART).sort(), Object.keys(ITEMS).sort());
  const drawings = Object.values(ITEM_ART).map(a => a.lines.join('\n'));
  assert.equal(new Set(drawings).size, drawings.length, 'No drawing is shared');
  const css = readFileSync(new URL('../game.css', import.meta.url), 'utf8');
  for (const [id, a] of Object.entries(ITEM_ART)) {
    assert.ok(a.lines.length >= 4 && a.lines.length <= 6 && a.lines.every(l => l.length <= 12 && /^[ -~]*$/.test(l)), id);
    for (const ink of [a.base, ...Object.values(a.tint)]) assert.ok(css.includes(`.ink-${ink} `), `${id}: ${ink}`);
    for (const char of Object.keys(a.tint)) assert.ok(char.length === 1 && a.lines.join('').includes(char), `${id}: unused ${char}`);
    assert.deepEqual(paintedLines(a).map(runs => runs.map(r => r[0]).join('')), a.lines, id + ' loses nothing when painted');
  }
});
