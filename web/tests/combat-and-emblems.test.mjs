import test from 'node:test';
import assert from 'node:assert/strict';
import { CombatParticles, impactShake, ELEMENT_PALETTES } from '../src/gfx/combat-fx.mjs';
import { drawFx } from '../src/gfx/spell-fx.mjs';
import { PATHS } from '../src/paths.mjs';
import { PATH_EMBLEMS, MODAL_CRESTS, paintedRuns, renderPathCrest, renderPathSigil, renderPathProfile, renderModalCrest } from '../src/ui/path-emblems.mjs';

const h = (tag, attrs = {}, ...children) => ({ tag, attrs, children: children.flat(Infinity).filter(v => v != null && v !== false) });
const isPrintableAscii = str => /^[\x20-\x7e]*$/.test(str);

test('impactShake respects reduced motion and generates bounded damped impulse with crit hit-stop', () => {
  const impacts = [{ at: 1.0, side: 'foe', crit: true, weak: true, physical: true, element: 'feu' }];
  assert.deepEqual(impactShake(impacts, 1.02, false), { x: 0, y: 0, freeze: false });

  const hit = impactShake(impacts, 1.015, true);
  assert.equal(hit.freeze, true, 'critical hit should trigger brief hit-stop');
  assert.ok(Math.abs(hit.x) > 0.01 && Math.abs(hit.x) <= 0.18, `expected bounded shake.x, got ${hit.x}`);
  assert.ok(Math.abs(hit.y) <= 0.10, `expected bounded shake.y, got ${hit.y}`);

  const settled = impactShake(impacts, 1.6, true);
  assert.deepEqual(settled, { x: 0, y: 0, freeze: false });
});

test('CombatParticles emits finite 7-float records for ambient motes, spells, and impact bursts', () => {
  const cp = new CombatParticles();
  const stand = side => ({ x: side === 'hero' ? -2.4 : 2.4, z: 0, tall: 2.2 });
  const fxList = ['bolt', 'slash', 'rain', 'burst', 'gust', 'wave', 'spikes', 'heal', 'shield', 'drain', 'seed'];
  for (const fx of fxList) {
    cp.step({
      time: 1.35, biome: 'volcanic', indoor: false, hall: false, motion: true,
      effects: [{ fx, element: 'feu', at: 1.0, from: 'hero', to: 'foe', hits: 2 }],
      impacts: [{ at: 1.25, side: 'foe', weak: true, crit: false, element: 'feu' }],
      stand,
    });
    const buf = cp.data();
    assert.ok(buf && buf.length > 0 && buf.length % 7 === 0, `expected valid particle buffer for ${fx}`);
    for (let i = 0; i < buf.length; i++) assert.ok(Number.isFinite(buf[i]), `NaN/Inf in ${fx} at ${i}`);
  }
  assert.ok(Object.keys(ELEMENT_PALETTES).includes('feu'));
  const { parts, light } = drawFx('bolt', 'feu', 0.3, stand('hero'), stand('foe'));
  assert.ok(parts.length >= 6 && light !== null);
});

test('all six paths and modal crests use strictly printable colored ASCII with aligned tone maps', () => {
  for (const path of PATHS) {
    const emblem = PATH_EMBLEMS[path.id];
    assert.ok(emblem, `missing emblem for path ${path.id}`);
    for (const partName of ['sigil', 'crest']) {
      const spec = emblem[partName];
      assert.ok(spec.art.length >= 3, `${path.id}.${partName} too short`);
      assert.equal(spec.art.length, spec.map.length, `${path.id}.${partName} art/map row mismatch`);
      for (let i = 0; i < spec.art.length; i++) {
        assert.ok(isPrintableAscii(spec.art[i]), `non-ASCII char in ${path.id}.${partName} row ${i}: ${spec.art[i]}`);
        assert.equal(spec.art[i].length, spec.map[i].length, `${path.id}.${partName} row ${i} length mismatch`);
      }
      const runs = paintedRuns(spec);
      assert.equal(runs.map(r => r.map(([t]) => t).join('')).join('\n'), spec.art.join('\n'));
    }
    for (const metric of ['offense', 'guard', 'control', 'tempo']) {
      const v = emblem.profile[metric];
      assert.ok(v >= 1 && v <= 5, `${path.id}.profile.${metric} out of 1..5`);
    }
    assert.equal(renderPathSigil(h, path.id).tag, 'pre');
    assert.equal(renderPathCrest(h, path.id).tag, 'pre');
    assert.equal(renderPathProfile(h, path.id).tag, 'div');
  }
  for (const kind of ['atlas', 'bestiary', 'grimoire']) {
    const spec = MODAL_CRESTS[kind];
    assert.ok(spec && spec.art.length === spec.map.length);
    for (let i = 0; i < spec.art.length; i++) {
      assert.ok(isPrintableAscii(spec.art[i]), `non-ASCII char in modal crest ${kind}`);
      assert.equal(spec.art[i].length, spec.map[i].length, `length mismatch in modal crest ${kind} row ${i}`);
    }
    assert.equal(renderModalCrest(h, kind).tag, 'pre');
  }
});
