import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, WIDTH, HEIGHT } from '../src/world.mjs';
import { INKS } from '../src/ascii-scene.mjs';
import { buildTileScene, cellPair, labelIsBaked, TILE_WIDTH, TILE_HEIGHT } from '../src/tile-scene.mjs';
import { TileCanvas } from '../src/tile-canvas.mjs';

test('every authored and generated area projects to a printable, coloured atlas', () => {
  for (const area of Object.values(WORLD).filter(place => !place.home && !place.cabin)) {
    const before = JSON.stringify({ blocked: area.blocked, entities: area.entities });
    const scene = buildTileScene(area);
    assert.equal(scene.width, TILE_WIDTH, area.id);
    assert.equal(scene.height, TILE_HEIGHT, area.id);
    assert.equal(TILE_WIDTH, WIDTH * 2);
    assert.equal(TILE_HEIGHT, HEIGHT);
    assert.equal(scene.glyphs.length, TILE_WIDTH * TILE_HEIGHT);
    assert.ok(scene.glyphs.every(code => code >= 32 && code <= 126), 'Printable ASCII: ' + area.id);
    assert.ok(scene.inks.every(ink => ink >= 0 && ink < INKS.length), 'Palette: ' + area.id);
    assert.equal(scene.ground.length, WIDTH * HEIGHT * 3, 'Terrain field is RGB: ' + area.id);
    assert.ok(scene.ground.every(value => value >= 0 && value <= 255));
    for (let y = 0; y < HEIGHT; y++) {
      for (let x = 0; x < WIDTH; x++) {
        const water = /water/.test(area.colors[y][x] || '');
        const left = y * TILE_WIDTH + x * 2;
        assert.equal(!!scene.water[left], water, 'Water mask: ' + area.id + ':' + x + ',' + y);
        assert.equal(!!scene.water[left + 1], water);
        if (area.blocked[y][x]) {
          assert.ok(scene.glyphs[left] !== 32 || scene.glyphs[left + 1] !== 32,
            `Visible obstacle ${area.id}:${x},${y}`);
        }
      }
    }
    assert.equal(JSON.stringify({ blocked: area.blocked, entities: area.entities }), before,
      'The atlas never writes into the world: ' + area.id);
  }
});

test('the atlas is deterministic and keeps the authored plan', () => {
  const first = buildTileScene(WORLD.village), second = buildTileScene(WORLD.village);
  assert.deepEqual(Array.from(first.glyphs), Array.from(second.glyphs));
  assert.deepEqual(Array.from(first.ground), Array.from(second.ground));
  // Structures stay where the level designer put them: walls double the authored glyph.
  const wall = WORLD.village.tiles[6].join('').indexOf('|');
  const x = wall, y = 6;
  assert.equal(String.fromCharCode(first.glyphs[y * TILE_WIDTH + x * 2]), '|');
  assert.equal(String.fromCharCode(first.glyphs[y * TILE_WIDTH + x * 2 + 1]), '|');
});

test('open ground keeps negative space and structure never collapses into it', () => {
  const scene = buildTileScene(WORLD.village);
  let empty = 0;
  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) {
      if (WORLD.village.blocked[y][x]) continue;
      const left = y * TILE_WIDTH + x * 2;
      if (scene.glyphs[left] === 32 && scene.glyphs[left + 1] === 32) empty++;
    }
  }
  assert.ok(empty > 200, 'Fields and roads keep clearings: ' + empty);
});

test('letters written into the level are signage, not doubled blocks', () => {
  const village = WORLD.village;
  let letter = null;
  for (let y = 0; y < HEIGHT && !letter; y++) {
    for (let x = 0; x < WIDTH; x++) {
      if (!village.blocked[y][x] && /[A-Za-z]/.test(village.tiles[y][x] || '')) { letter = [x, y]; break; }
    }
  }
  assert.ok(letter, 'The village plan carries written signs');
  const pair = cellPair(village, letter[0], letter[1]);
  assert.match(pair[0], /[A-Za-z]/);
  assert.equal(pair[1], ' ', 'A sign keeps breathing room instead of doubling');
  assert.equal(labelIsBaked(village, 'AUBERGE'), true);
  assert.equal(labelIsBaked(village, 'AUBERGE DES ROIS'), false);
});

test('water and blocked ground take their own glyph rules', () => {
  const village = WORLD.village;
  let water = null, leaf = null;
  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) {
      if (!water && /water/.test(village.colors[y][x])) water = [x, y];
      if (!leaf && village.blocked[y][x] && /leaf/.test(village.colors[y][x])) leaf = [x, y];
    }
  }
  assert.ok(water && leaf);
  assert.deepEqual(cellPair(village, water[0], water[1]), ['~', '~']);
  const canopy = cellPair(village, leaf[0], leaf[1]);
  assert.equal(canopy[0], canopy[1], 'A canopy tile fills both characters');
});

// Exercise the painter without a browser: record the glyphs it draws and let the
// canvas calls that only matter for appearance be no-ops.
function canvasRecorder(text) {
  const context = new Proxy({
    fillText(value, x, y) {
      assert.equal(typeof value, 'string');
      assert.ok(Number.isFinite(x) && Number.isFinite(y));
      text.push(value);
    },
    createImageData(width, height) { return { data: new Uint8ClampedArray(width * height * 4) }; },
    createRadialGradient() { return { addColorStop() {} }; },
    measureText(value) { return { width: String(value).length * 6 }; },
  }, {
    get(target, key) { return key in target ? target[key] : () => {}; },
    set(target, key, value) { target[key] = value; return true; },
  });
  return { width: 1, height: 1, getContext: () => context };
}

test('the atlas painter draws terrain, landmarks and the traveller without a browser', () => {
  const previous = globalThis.document, text = [];
  globalThis.document = { createElement: () => canvasRecorder(text) };
  try {
    const scene = buildTileScene(WORLD.village, {
      lights: [{ x: 31, y: 19, r: 4, power: 1 }],
      labels: [{ text: 'LA FONTAINE', x: 20, y: 4 }],
    });
    const painter = new TileCanvas(canvasRecorder(text), scene);
    painter.resize(952, 471, 1);
    const result = painter.paint({ facing: 'down' }, { x: 30, y: 19, walking: false }, 1000, true, false);
    assert.equal(typeof result.cameraMoving, 'boolean');
    assert.ok(text.includes('v'), 'The traveller carries a findable marker');
    assert.ok(text.includes('M'), 'Townsfolk keep their authored glyphs');
    assert.ok(text.some(glyph => glyph === '~' || glyph === '-'), 'Water animates');
    assert.ok(text.includes('LA FONTAINE'), 'A label missing from the plan is drawn over the map');
    assert.equal(painter.dirty, false);
  } finally {
    if (previous === undefined) delete globalThis.document; else globalThis.document = previous;
  }
});

// The ground layer is cached at device resolution. If the painter sampled it in
// CSS pixels, a HiDPI screen would show only the top-left quarter of the map.
test('the cached landscape is sampled at device resolution', () => {
  const previous = globalThis.document, draws = [];
  const makeCanvas = () => {
    const context = new Proxy({
      drawImage(...args) { draws.push(args); },
      createImageData(width, height) { return { data: new Uint8ClampedArray(width * height * 4) }; },
      createRadialGradient() { return { addColorStop() {} }; },
      measureText(value) { return { width: String(value).length * 6 }; },
    }, {
      get(target, key) { return key in target ? target[key] : () => {}; },
      set(target, key, value) { target[key] = value; return true; },
    });
    return { width: 1, height: 1, getContext: () => context };
  };
  globalThis.document = { createElement: makeCanvas };
  try {
    const scene = buildTileScene(WORLD.village);
    const painter = new TileCanvas(makeCanvas(), scene);
    painter.resize(400, 300, 2);
    painter.paint({}, { x: 30, y: 19 }, 0, false, true);
    const mapW = scene.width * painter.cells.cw;
    assert.equal(painter.base.width, Math.round(mapW * 2), 'The base is rasterised at twice the CSS size');
    const [, sx, , sw] = draws.at(-1);
    assert.ok(Math.abs(sx - painter.camera.x * 2) < 1e-6, 'Source x follows the base scale');
    assert.ok(Math.abs(sw - 400 * 2) < 1e-6, 'Source width follows the base scale');
  } finally {
    if (previous === undefined) delete globalThis.document; else globalThis.document = previous;
  }
});
