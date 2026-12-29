import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD } from '../src/world.mjs';
import { HOME } from '../src/home.mjs';
import { ModelLibrary } from '../src/gfx/models.mjs';
import { regionThemeOf } from '../src/gfx/game-view.mjs';
import { buildScene } from '../src/gfx/world-scene.mjs';
import { floorOf, furnishRoom, inlaysOf, roomColours, wallsOf } from '../src/gfx/rooms.mjs';
import { nearestLights } from '../src/gfx/renderer.mjs';
import { biome } from '../src/gfx/biomes.mjs';

const library = new ModelLibrary();
const rooms = Object.values(WORLD).filter(area => area.interior && area.id !== HOME), halls = Object.values(WORLD).filter(area => area.dungeon);
const key = (x, y) => `${x},${y}`;

// Furnishes a room into a plain list, without the ground nor the people.
function furnished(area) {
  const placed = [], lights = [], palette = structuredClone(biome('meadow')), covered = new Set(), walls = wallsOf(area);
  const place = (model, x, z, options = {}) => placed.push({ model, x, z, y: options.y || 0, scale: options.scale ?? 1 });
  const matter = roomColours(area, palette);
  const kinds = furnishRoom({ area, palette, matter, walls, place, runs() {}, lights, emitters: [], salt: 7, hash: (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); }, open: (x, y) => area.blocked[y]?.[x] === false, covered });
  return { placed, lights, kinds, covered, walls };
}
const seen = new Map(rooms.map(area => [area.id, furnished(area)]));

test('each trade is recognised by its furniture', () => {
  assert.ok(rooms.length >= 40);
  const must = { auberge: ['hearth', 'bar', 'table', 'stairs', 'kegs', 'bottles'], atelier: ['bench', 'trestle', 'pile', 'bin'], forge: ['hearth', 'anvil', 'trough', 'ingots', 'coal', 'rack'], herbes: ['planter', 'herbs', 'rack', 'pile'], logis: ['planter', 'herbs', 'rack', 'pile'], archives: ['books', 'table', 'seal'] };
  for (const area of rooms) {
    const { kinds } = seen.get(area.id), slug = area.id.split('-').at(-1);
    for (const kind of must[slug] || []) assert.ok(kinds.includes(kind), `${area.id}: ${kind}`);
  }
});

test('every obstacle is a wall or a piece of furniture, and every room is lit', () => {
  for (const area of rooms) {
    const { covered, walls, lights } = seen.get(area.id);
    area.blocked.forEach((row, y) => row.forEach((stop, x) => { if (stop) assert.ok(covered.has(key(x, y)), `${area.id} ${x},${y}`); else assert.ok(!walls.has(key(x, y))); }));
    assert.ok(lights.length + (area.lightPoints || []).length >= 6, area.id);
  }
});

// The cells one can reach from the door: the walled heart of a furnace is not one.
function reached(area) {
  const door = area.cabin ? [16, 17] : [32, 23], stack = [door], cells = new Set([key(...door)]);
  while (stack.length) { const [x, y] = stack.pop(); for (const [i, j] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) if (area.blocked[j]?.[i] === false && !cells.has(key(i, j))) { cells.add(key(i, j)); stack.push([i, j]); } }
  return cells;
}

test('nothing that stands is put where one walks', () => {
  for (const area of rooms) { const free = reached(area); assert.ok(free.size > (area.cabin ? 300 : 600), area.id); for (const thing of seen.get(area.id).placed) {
    const high = thing.y + (Array.isArray(thing.scale) ? thing.scale[1] : thing.scale);
    if (high < 0.3 || thing.y > 1.3) continue;
    const x = Math.floor(thing.x), y = Math.floor(thing.z); if (!free.has(key(x, y))) continue;
    let near = 9;
    for (let j = y - 1; j <= y + 1; j++) for (let i = x - 1; i <= x + 1; i++) if (area.blocked[j]?.[i]) near = Math.min(near, Math.hypot(Math.max(i - thing.x, 0, thing.x - i - 1), Math.max(j - thing.z, 0, thing.z - j - 1)));
    assert.ok(near <= 0.6, `${area.id} ${thing.model} ${thing.x},${thing.z}`);
  } }
});

test('a room has one floor, and rooms differ from one land to another', () => {
  assert.equal(floorOf(WORLD['in-village-forge']), 'flagstone');
  const looks = new Set(rooms.map(area => { const palette = structuredClone(biome('meadow')); return JSON.stringify([roomColours(area, palette), palette.wall, floorOf(area)]); }));
  assert.ok(looks.size >= 8, `${looks.size} looks`);
});

test('halls keep their shape: finite, positive, never the same twice by chance', () => {
  assert.ok(halls.length >= 20);
  for (const area of [...halls.filter((_, i) => i % 4 === 0), WORLD.abbey, WORLD[HOME]]) {
    const before = JSON.stringify(area.blocked), build = () => buildScene(area, library, { regionTheme: regionThemeOf(area, null), entities: area.entities });
    const scene = build();
    assert.equal(JSON.stringify(area.blocked), before);
    for (const item of scene.statics) assert.ok(item.scale.every(v => v > 0) && Number.isFinite(item.x + item.y + item.z), area.id);
    if (area.id === 'abbey') assert.deepEqual(build().statics.map(i => [i.x, i.y, i.z]), scene.statics.map(i => [i.x, i.y, i.z]));
  }
});

test('the inlays of a hall stay away from its walls', () => {
  const area = WORLD.abbey, at = inlaysOf(area, (x, y) => !area.blocked[y][x]);
  let drawn = 0;
  for (let y = 1; y < area.blocked.length - 1; y++) for (let x = 1; x < area.blocked[0].length - 1; x++) {
    let strong = 0; for (const u of [0.1, 0.5, 0.9]) for (const v of [0.1, 0.5, 0.9]) strong = Math.max(strong, at(x + u, y + v));
    if (!strong) continue; drawn++;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) assert.equal(area.blocked[y + j][x + i], false);
  }
  assert.ok(drawn > 100);
});

test('no light jumps when the camera moves', () => {
  const area = WORLD['in-village-archives'], { lights } = buildScene(area, library, { regionTheme: regionThemeOf(area, null), entities: area.entities });
  assert.ok(lights.length > 24);
  const burning = x => { const map = new Map(); for (const { l, power } of nearestLights(lights, { x, z: 13 }, 3)) map.set(l, power); return map; };
  let before = burning(10);
  for (let x = 10.05; x < 55; x += 0.05) {
    const now = burning(x); assert.ok(now.size <= 24);
    for (const l of lights) assert.ok(Math.abs((now.get(l) || 0) - (before.get(l) || 0)) < 0.05, `${l.x},${l.z} seen from ${x}`);
    before = now;
  }
});
