import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WORLD, ALL_REGIONS, REGIONS, FAR_REGIONS, EPILOGUE_REGIONS } from '../src/world.mjs';
import { LANDS, STOPS, ISLES, SHORES, MASSES, LETTERS, ROADS, MAP_WIDTH, MAP_HEIGHT, drawWorldMap, mapSize, spotOf, lairOf, roadPath, onMap } from '../src/world-map.mjs';
import { knowledge, whereabouts, refugeOf, shoreName } from '../src/atlas.mjs';
import { createGame } from '../src/engine.mjs';

const everything = { state: () => 'seen', lit: () => true, lair: () => 'found' };
const SCALE = 0.75, whole = drawWorldMap({ ...everything, scale: SCALE });
const cellOf = ([x, y], map = whole) => Math.floor(y / 1.75 * SCALE) * map.cols + Math.floor(x * SCALE);

test('the map is printable ASCII, with a colour behind each character', () => {
  const { cols, rows, glyphs, inks, backs } = whole;
  assert.deepEqual({ cols, rows }, mapSize(SCALE));
  assert.ok([inks, backs].every(list => list.length === cols * rows));
  assert.ok(glyphs.every(code => code >= 32 && code <= 126));
  assert.ok(new Set(glyphs).size > 30, 'many characters');
  assert.ok(new Set(inks).size > cols * rows * 0.5, 'many colours');
});

test('a piece drawn alone is the same as in the whole map', () => {
  // The viewer draws only what is looked at: the seams must not show.
  for (const id of ['frost', 'hour', 'cursed', 'pass3', 'tree', 'large']) {
    const [x, y] = spotOf(id), part = { col: Math.max(0, Math.round(x * SCALE) - 20), row: Math.floor(y / 1.75 * SCALE / 2) * 2 - 8, cols: 40, rows: 16 }, piece = drawWorldMap({ ...everything, scale: SCALE, part });
    let wrong = 0;
    for (let row = 0; row < part.rows; row++) for (let col = 0; col < part.cols; col++) if (piece.backs[row * part.cols + col] !== whole.backs[(part.row + row) * whole.cols + part.col + col]) wrong++;
    assert.ok(wrong <= 6, id + ' : ' + wrong + ' characters differ');
  }
});

test('three continents, islands, and nothing touches the cursed one', () => {
  assert.equal(Object.keys(MASSES).length, 3);
  assert.ok(Object.values(ISLES).filter(isle => isle.name).length >= 6);
  // Blue water between the continents and around the cursed island.
  const wet = ([x, y]) => { const back = whole.backs[cellOf([x, y])]; return (back & 255) > (back >> 16) + 12; };
  assert.ok(wet([222, 62]) && wet([215, 230]) && wet([330, 150]), 'open sea');
  const [x, y] = ISLES.cursed.origin;
  for (let turn = 0; turn < 12; turn++) assert.ok([25, 26, 27, 28].some(away => { const back = whole.backs[cellOf([x + Math.cos(turn / 6 * Math.PI) * away, y + Math.sin(turn / 6 * Math.PI) * away])]; return (back >> 16) < 110; }), 'dark water all round');
  assert.ok(!ROADS.some(road => road.includes('cursed')));
  for (const { name, about } of Object.values(ISLES)) for (const text of [name, about]) if (text) assert.match(text, /^[ -~À-ÿŒœ]+$/);
  assert.ok(LETTERS.every(({ at: [u, v], text }) => /^[ -~À-ÿŒœ]+$/.test(text) && u > 20 && u < MAP_WIDTH - 20 && v > 5 && v < MAP_HEIGHT - 5));
});

test('every region has its own land, apart from the others', () => {
  assert.deepEqual(Object.keys(LANDS).sort(), ['valombre', ...ALL_REGIONS.map(region => region.id)].sort());
  const spots = [...Object.keys(LANDS), ...Object.keys(STOPS), ...Object.keys(SHORES)].map(id => [id, spotOf(id)]);
  for (const [id, [x, y]] of spots) {
    assert.ok(x > 8 && x < MAP_WIDTH - 12 && y > 8 && y < MAP_HEIGHT - 12, id + ' is inside the frame');
    for (const [other, [u, v]] of spots) if (other !== id) assert.ok(Math.hypot(x - u, y - v) > 14, id + ' and ' + other + ' are too close');
  }
  for (const [id, { at, lair }] of Object.entries(LANDS)) {
    const away = Math.hypot(at[0] - lair[0], at[1] - lair[1]);
    assert.ok(away > 8 && away < 26, id + ' keeps its dungeon near: ' + away);
  }
});

test('the fire of each town changes its picture on the map', () => {
  const empty = drawWorldMap({ state: () => 'seen', scale: SCALE });
  for (const id of Object.keys(LANDS)) {
    const [x, y] = spotOf(id), row = Math.floor(y / 1.75 * SCALE), col = Math.floor(x * SCALE);
    let changed = 0;
    for (let j = row - 4; j <= row + 3; j++) for (let i = col - 6; i <= col + 6; i++) if (empty.inks[j * empty.cols + i] !== whole.inks[j * whole.cols + i]) changed++;
    assert.ok(changed > 3, 'the fire of ' + id + ' is seen on the map');
  }
});

test('roads join every place, and follow the passages of the world', () => {
  // Nobody has drawn the way over the sea: the third land has its own roads, from its first beach.
  const reached = new Set(['crossroads', 'large']);
  for (let turn = 0; turn < ROADS.length; turn++) for (const [a, b] of ROADS) if (reached.has(a) || reached.has(b)) { reached.add(a); reached.add(b); }
  assert.deepEqual([...reached].sort(), ['large', ...Object.keys(LANDS), ...Object.keys(STOPS)].sort());
  for (const road of ROADS) {
    const path = roadPath(road);
    assert.deepEqual(path[0].map(Math.round), spotOf(road[0])); assert.deepEqual(path.at(-1).map(Math.round), spotOf(road[1]));
    assert.ok(path.every(([x, y]) => x > 6 && y > 6 && x < MAP_WIDTH && y < MAP_HEIGHT));
  }
});

test('a new traveller knows the eight regions by name, and nothing of what lies beyond', () => {
  const { state, lit, lair } = knowledge(createGame());
  assert.equal(state.valombre, 'seen'); assert.equal(lit.valombre, false);
  for (const region of REGIONS) assert.equal(state[region.id], 'known');
  for (const region of [...EPILOGUE_REGIONS, ...FAR_REGIONS]) assert.equal(state[region.id], 'hidden');
  assert.equal(state.outlands, 'hidden'); assert.equal(state.citadel, 'hidden');
  assert.ok(Object.values(lair).every(found => found === null), 'no dungeon is given away');
});

test('the map opens as the story goes', () => {
  const game = createGame();
  game.visited.push('crossroads', 'fen.town');
  assert.deepEqual([knowledge(game).state.fen, knowledge(game).state.citadel, knowledge(game).state.moor], ['seen', 'known', 'hidden']);
  game.visited.push('fen.lair'); assert.equal(knowledge(game).lair.fen, 'found');
  game.defeated.push('fen.lair.boss'); assert.equal(knowledge(game).lair.fen, 'won');
  game.campaign.completed.push(...REGIONS.map(region => region.id + '.main'));
  assert.equal(knowledge(game).lit.fen, true); assert.equal(knowledge(game).state.moor, 'known'); assert.equal(knowledge(game).state.bone, 'hidden');
  game.campaign.completed.push('moor.main');
  assert.ok(FAR_REGIONS.every(region => knowledge(game).state[region.id] === 'known')); assert.equal(knowledge(game).state.outlands, 'known');
});

test('a hidden land shows only mist', () => {
  const base = { lit: () => false, lair: () => null, scale: SCALE };
  const mist = drawWorldMap({ ...base, state: id => (FAR_REGIONS.some(region => region.id === id) || id === 'outlands' ? 'hidden' : 'seen') });
  const lit = drawWorldMap({ scale: SCALE, lit: () => true, lair: () => 'found', state: id => (FAR_REGIONS.some(region => region.id === id) || id === 'outlands' ? 'hidden' : 'seen') });
  for (const { id } of FAR_REGIONS) {
    const at = cellOf(spotOf(id), mist), [r, g, b] = [16, 8, 0].map(shift => (mist.backs[at] >> shift) & 255);
    assert.ok(b >= g && g >= r && b - r < 70, id + ' is grey under the mist');
    assert.equal(mist.inks[at], lit.inks[at], id + ' gives nothing away');
  }
});

test('the traveller is found on the map wherever the game is played', () => {
  const game = createGame();
  for (const area of Object.values(WORLD)) {
    game.area = area.id;
    const here = whereabouts(game);
    assert.ok(here, area.id);
    const [x, y] = onMap(here.at); assert.ok(x > 0 && x < 1 && y > 0 && y < 1, area.id);
    if (area.region) assert.equal(here.id, /^rift-/.test(area.id) ? game.campaign.expedition.region : area.region);
  }
  game.area = 'in-frost-auberge'; assert.equal(whereabouts(game).id, 'frost');
  game.area = 'in-village-forge'; assert.equal(whereabouts(game).id, 'valombre');
  game.area = 'abbey'; assert.deepEqual(whereabouts(game).at, lairOf('valombre'));
});

test('each place leads to a refuge, except the citadel', () => {
  for (const id of [...Object.keys(LANDS), ...Object.keys(STOPS)]) {
    const refuge = refugeOf(id);
    if (id === 'citadel') assert.equal(refuge, null); else assert.equal(WORLD[refuge].safe, true, id);
  }
});

test('the drawing never needs the page', () => {
  for (const file of ['world-map.mjs', 'atlas.mjs', 'gfx/map-worker.mjs']) assert.doesNotMatch(readFileSync(new URL('../src/' + file, import.meta.url), 'utf8'), /\b(document|window|localStorage)\b/);
});

test('the first beach comes out of the mist once walked on, with its street, its sign and its name', () => {
  const game = createGame(), q = game.townQuests, seen = () => { const { state, lit, lair } = knowledge(game); return { map: drawWorldMap({ scale: SCALE, state: id => (id === 'large' ? state.large : 'seen'), lit: id => !!lit[id], lair: id => lair[id] }), known: [state.large, lit.large, lair.large, lair['large.red']] }; };
  const spot = spotOf('large'), at = cellOf(spot), sand = ({ map }) => (map.backs[at] >> 16) > (map.backs[at] & 255) + 20, differs = (a, b) => a.map.backs.reduce((n, back, i) => n + (back !== b.map.backs[i]), 0);
  const mist = seen(); assert.deepEqual(mist.known, ['hidden', false, null, null]); assert.ok(!sand(mist), 'nothing shows before');
  game.visited.push('large.greve'); const raft = seen(); assert.deepEqual(raft.known, ['seen', false, null, 'found']); assert.ok(sand(raft)); assert.equal(shoreName(game), 'La Première plage');
  q.completed.push('large.tale9'); const street = seen(); assert.ok(street.known[1]); assert.ok(differs(raft, street) > 40);
  q.completed.push('large.tale10'); q.choices['large.tale10'] = 'ici'; assert.equal(shoreName(game), 'Ici'); const sign = seen(); assert.ok(differs(street, sign) > 3);
  q.choices['large.tale6'] = 'stay'; assert.equal(knowledge(game).lair['large.red'], null); assert.ok(differs(sign, seen()) > 3, 'five doors and a mat');
  // Nothing else moves on the map: only the beach and the water beside it.
  for (let i = 0; i < mist.map.backs.length; i++) if (mist.map.backs[i] !== sign.map.backs[i]) assert.ok(Math.abs(i % mist.map.cols / SCALE - spot[0]) < 60 && Math.abs(Math.floor(i / mist.map.cols) * 1.75 / SCALE - spot[1]) < 45);
  game.area = 'large.greve'; assert.deepEqual(whereabouts(game).at, spot); assert.equal(refugeOf('large'), 'large.greve');
});
