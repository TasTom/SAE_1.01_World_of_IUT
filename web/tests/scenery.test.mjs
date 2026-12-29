import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { WORLD, LEGACY_FOREST, LEGACY_ABBEY, LEGACY_SCREENS } from '../src/world.mjs';

// Every fixed place as it was before zones replaced screens.
// The far lands never had a screen: they have no old save to protect.
const screens = () => Object.values({ ...WORLD, ...LEGACY_SCREENS })
  .filter(area => area.id !== 'outlands' && area.id !== 'prelude' && !area.overseas && !area.lair && !FAR_REGIONS.some(region => region.story.id === area.region));
import { ZONE_REGIONS, FAR_REGIONS } from '../src/regions/index.mjs';
import { REGIONAL_SCENERY } from '../src/regional-scenery.mjs';

// The captured names were written without accents: only the letters under them are compared.
const plain = value => (typeof value === 'string' ? value.replaceAll('œ', 'oe').replaceAll('Œ', 'Oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replaceAll("'", ' ').replace(/^(Marche|Atelier|Le feu) d (?=[AO])/, '$1 de ') : Array.isArray(value) ? value.map(plain) : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([key, item]) => [key, plain(item)])) : value);
const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');

test('scenery preserves every version 2 fixed-map collision and quest entity', async () => {
  // Captured before the scenery revision: protects ALL old player/checkpoint positions,
  // not only the paths chosen by the campaign walkthrough.
  const baseline = JSON.parse(await readFile(new URL('./fixtures/world-v2-geometry.json', import.meta.url), 'utf8'));
  // The large zone replaced the small Roncenoire screen; old saves there are moved
  // on load (see zone.test.mjs), so the fixture keeps checking the original.
  const fixed = screens().filter(a => !a.generated && !a.interior).map(a => (a.id === 'forest' ? LEGACY_FOREST : a.id === 'abbey' ? LEGACY_ABBEY : a));
  assert.deepEqual(fixed.map(a => a.id).sort(), Object.keys(baseline).sort());
  for (const area of fixed) {
    // Compare the old rectangle with only its former outer wall restored.
    const legacy=area.id==='village' ? area.blocked.slice(0,27).map((row,y)=>
      row.slice(0,65).map((solid,x)=>x===64 || y===26 || solid)) : area.blocked;
    assert.equal(hash(legacy), baseline[area.id].blocked, `Save-compatible terrain: ${area.id}`);
    // The two ways into the large zone lead elsewhere now; nothing else may move.
    const before = { 'to-forest': { name: 'Les bois de Roncenoire', tx: 2, ty: 14 }, 'to-forest-abbey': { name: 'Roncenoire', tx: 62, ty: 7 }, ...Object.fromEntries(ZONE_REGIONS.map(r => [r.story.id + '.out', { tx: 2, ty: 14 }])) };
    // The economy pass made regional chests hold fewer elixirs.
    const elixirs = e => (e.id.endsWith('.relic-cache') ? 2 : e.id.endsWith('.supply-cache') ? 3 : 0);
    const entities = area.entities.filter(e => e.id !== 'crossroads.quatre').map(e => (before[e.id] ? { ...e, ...before[e.id] } :
      elixirs(e) ? { ...e, loot: { ...e.loot, elixir: elixirs(e) } } : e));
    assert.equal(hash(plain(entities)), baseline[area.id].entities, `Quest IDs, positions and rewards: ${area.id}`);
  }
});

test('every expansion map has an authored composition', () => {
  const fixed = screens().filter(area => !area.generated && !area.interior && !['village', 'forest', 'abbey'].includes(area.id));
  assert.equal(fixed.length, 47);
  for (const area of fixed) assert.ok(REGIONAL_SCENERY[area.id], `Authored scenery: ${area.id}`);
});

test('revised maps have visible obstacles and all terrain colors exist in the stylesheet', async () => {
  const css = await readFile(new URL('../style.css', import.meta.url), 'utf8');
  const classes = new Set([...css.matchAll(/\.([a-z][\w-]*)\s*\{/g)].map(match => match[1]));
  const revised = new Set(['village', 'forest', 'abbey', ...Object.keys(REGIONAL_SCENERY)]);
  for (const area of Object.values(WORLD)) {
    for (let y = 0; y < area.tiles.length; y++) for (let x = 0; x < area.tiles[y].length; x++) {
      assert.ok(classes.has(area.colors[y][x]), `Styled terrain: ${area.colors[y][x]}`);
      if (revised.has(area.id) && area.blocked[y][x]) {
        assert.notEqual(area.tiles[y][x], ' ', `No invisible obstacle at ${area.id}:${x},${y}`);
      }
    }
  }
});
