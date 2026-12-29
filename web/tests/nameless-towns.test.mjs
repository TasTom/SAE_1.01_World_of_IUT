import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD } from '../src/world.mjs';
import { buildScene } from '../src/gfx/world-scene.mjs';
import { plantScene } from '../src/gfx/vegetation.mjs';
import { horizonScene } from '../src/gfx/horizons.mjs';
import { namelessTownScene } from '../src/gfx/nameless-towns.mjs';
import { ModelLibrary } from '../src/gfx/models.mjs';

const TOWNS = [
  ['mimic', 19, 'dream:', []],
  ['lune', 20, 'dream:', []],
  ['cache', 21, 'dream:', []],
  ['quai', 22, 'dream:', []],
  ['murmure', 23, 'whisper:', []],
  ['rebours', 24, 'reverse:', ['reverse:mailletters']],
  ['housse', 25, 'keepsake:', ['keepsake:paperlanterns']],
  ['savoir', 26, 'scholar:', ['scholar:globeball', 'scholar:floatingpages']],
  ['bravo', 27, 'champion:', ['champion:tombolawheel']],
  ['accord', 28, 'assent:', ['assent:vanecock', 'assent:ballotslip']],
  ['coque', 29, 'unbroken:', []],
  ['seuil', 30, 'threshold:', ['threshold:washcloth', 'threshold:curtainwind', 'threshold:floatinglids']],
  ['craie', 31, 'chalk:', ['chalk:stainedcloth']],
  ['franc', 32, 'candour:', ['candour:noteflutter']],
  ['appel', 33, 'unnamed:', ['unnamed:tagcloth']],
];

const blank = { statics: [], lights: [] };
const flat = { heightAt: () => 0 };

test('horizonScene keeps town === blank for all 15 Terre sans nom towns', () => {
  for (const [id] of TOWNS) {
    const lib = new ModelLibrary();
    assert.equal(horizonScene(blank, WORLD[id + '.town'], flat, lib), blank, id + '.town');
  }
});

test('namelessTownScene ignores non-nameless towns, wilds and lairs', () => {
  const lib = new ModelLibrary();
  for (const areaId of ['village', 'fen.town', 'mimic.wild', 'bravo.wild', 'bravo.lair']) {
    if (!WORLD[areaId]) continue;
    assert.equal(namelessTownScene(blank, WORLD[areaId], flat, lib), blank, areaId);
  }
});

test('namelessTownScene replaces all monuments across the 15 towns without mutating base or keeping benches', () => {
  for (const [id, zone, prefix, children] of TOWNS) {
    const area = WORLD[id + '.town'];
    const wildArea = WORLD[id + '.wild'];
    const lib = new ModelLibrary();
    const orig = buildScene(area, lib, { entities: area.entities });
    const base = plantScene(orig, area, area.entities, lib) || orig;
    const beforeCount = base.statics.length;
    const beforeJson = JSON.stringify(base.statics.map(s => ({ m: s.model, x: s.x, y: s.y, z: s.z })));
    const benchProps = (area.flora || []).filter(f => f.model === 'bench');

    const wildLib = new ModelLibrary();
    const wildScene = horizonScene(blank, wildArea, flat, wildLib);
    const next = namelessTownScene(base, area, orig.ground, lib, area.entities);

    assert.equal(next.horizon.zone, zone, id);
    assert.ok(next.horizon.bank[3] > 0 && next.horizon.bank[3] < wildScene.horizon.bank[3], id + ' softer mist');

    // Original base remains untouched.
    assert.equal(base.statics.length, beforeCount, id + ' base len');
    assert.equal(JSON.stringify(base.statics.map(s => ({ m: s.model, x: s.x, y: s.y, z: s.z }))), beforeJson, id + ' base untouched');

    // All non-bench monument props replaced cleanly with zero leftover propOrigin placeholders.
    const monuments = (area.flora || []).filter(f => f.model && f.model !== 'bench');
    assert.ok(monuments.length >= 7, id + ' monument count');
    for (const prop of monuments) {
      assert.equal(next.statics.some(o => o.propOrigin === prop), false, `${id} leftover ${prop.model}`);
      assert.equal((next.lights || []).some(l => l.propOrigin === prop), false, `${id} leftover light ${prop.model}`);
      assert.ok(next.statics.some(o => o.model === prefix + prop.model), `${id} missing ${prefix + prop.model}`);
    }
    for (const child of children) {
      assert.ok(next.statics.some(o => o.model === child), `${id} missing child ${child}`);
    }
    // Benches remain untouched when present in the town.
    if (benchProps.length) {
      assert.ok(next.statics.some(o => o.model === 'bench'), `${id} lost bench`);
    }
    // All added meshes stay finite and registered in ModelLibrary.
    for (const s of next.statics) {
      if (!s.model.startsWith(prefix)) continue;
      assert.ok(lib.models.has(s.model), `${id} unregistered ${s.model}`);
      assert.ok(Number.isFinite(s.x) && Number.isFinite(s.y) && Number.isFinite(s.z) && Number.isFinite(s.scale), `${id} non-finite ${s.model}`);
    }
  }
});

test('horizonScene keeps hamlet === blank and namelessTownScene replaces all monuments across the 15 hamlets', () => {
  let replacedTotal = 0;
  for (const [id, zone, prefix] of TOWNS) {
    const area = WORLD[id + '.hamlet'];
    const wildArea = WORLD[id + '.wild'];
    const hLib = new ModelLibrary();
    const hBefore = hLib.models.size;
    assert.equal(horizonScene(blank, area, flat, hLib), blank, id + '.hamlet horizonScene');
    assert.equal(hLib.models.size, hBefore, id + '.hamlet loaded models in horizonScene');

    const lib = new ModelLibrary();
    const orig = buildScene(area, lib, { regionTheme: id, entities: area.entities });
    const base = plantScene(orig, area, area.entities, lib) || orig;
    const beforeCount = base.statics.length;
    const wildLib = new ModelLibrary();
    const wildScene = horizonScene(blank, wildArea, flat, wildLib);
    const next = namelessTownScene(base, area, orig.ground, lib, area.entities);

    assert.equal(next.horizon.zone, zone, id + '.hamlet zone');
    assert.ok(next.horizon.bank[3] > 0 && next.horizon.bank[3] < wildScene.horizon.bank[3], id + '.hamlet softer mist');
    assert.equal(base.statics.length, beforeCount, id + '.hamlet base len');

    const monuments = (area.flora || []).filter(f => f.model && f.model !== 'bench');
    assert.ok(monuments.length >= 8, id + '.hamlet monument count');
    for (const prop of monuments) {
      assert.equal(next.statics.some(o => o.propOrigin === prop), false, `${id}.hamlet leftover ${prop.model}`);
      assert.equal((next.lights || []).some(l => l.propOrigin === prop), false, `${id}.hamlet leftover light ${prop.model}`);
      assert.ok(next.statics.some(o => o.model === prefix + prop.model), `${id}.hamlet missing ${prefix + prop.model}`);
      replacedTotal++;
    }
    for (const s of next.statics) {
      if (!s.model.startsWith(prefix)) continue;
      assert.ok(lib.models.has(s.model), `${id}.hamlet unregistered ${s.model}`);
      assert.ok(Number.isFinite(s.x) && Number.isFinite(s.y) && Number.isFinite(s.z) && Number.isFinite(s.scale), `${id}.hamlet non-finite ${s.model}`);
    }
  }
  assert.equal(replacedTotal, 211);
});
