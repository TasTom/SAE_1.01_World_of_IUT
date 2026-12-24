import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, WIDTH, HEIGHT } from '../src/world.mjs';
import {
  buildRasterScene, RASTER_WIDTH, RASTER_HEIGHT, CELLS_PER_TILE, MATERIALS, RAMPS,
} from '../src/raster-scene.mjs';
import { RasterCanvas, shadeVolume } from '../src/raster-canvas.mjs';

test('every area expands to a printable, fully typed raster scene', () => {
  for (const area of Object.values(WORLD)) {
    const before = JSON.stringify({ blocked: area.blocked, entities: area.entities });
    const scene = buildRasterScene(area);
    assert.equal(scene.width, RASTER_WIDTH, area.id);
    assert.equal(scene.height, RASTER_HEIGHT, area.id);
    assert.equal(RASTER_WIDTH, WIDTH * CELLS_PER_TILE);
    assert.equal(RASTER_HEIGHT, HEIGHT * CELLS_PER_TILE);
    assert.equal(scene.material.length, RASTER_WIDTH * RASTER_HEIGHT);
    assert.ok(scene.material.every(id => id < MATERIALS.length), 'Material ids: ' + area.id);
    assert.equal(scene.heights.length, RASTER_WIDTH * RASTER_HEIGHT);
    assert.equal(scene.base.length, RASTER_WIDTH * RASTER_HEIGHT * 3);
    assert.equal(scene.ground.length, WIDTH * HEIGHT * 3, 'Ground wash is one colour per tile: ' + area.id);
    assert.ok(scene.ground.every(value => value >= 0 && value <= 255));
    // Every glyph the painter can draw has to be printable ASCII: a scene that
    // emits a control character would paint a blank or a box in the browser.
    for (let i = 0; i < scene.pattern.length; i++) {
      const code = scene.pattern[i] || scene.glyph[i];
      assert.ok(code === 0 || (code >= 32 && code <= 126), `Printable ASCII in ${area.id} at ${i}`);
    }
    assert.equal(JSON.stringify({ blocked: area.blocked, entities: area.entities }), before,
      'The raster never writes into the world: ' + area.id);
  }
});

test('the raster is deterministic and keeps the authored plan', () => {
  const first = buildRasterScene(WORLD.village);
  const second = buildRasterScene(WORLD.village);
  assert.deepEqual(Array.from(first.tone), Array.from(second.tone));
  assert.deepEqual(Array.from(first.pattern), Array.from(second.pattern));
  assert.deepEqual(Array.from(first.heights), Array.from(second.heights));

  // A house written into the plan stands above its lawn in the height field.
  const roofY = 6 * CELLS_PER_TILE, grassY = 2 * CELLS_PER_TILE;
  const roof = first.heights[roofY * RASTER_WIDTH + 12 * CELLS_PER_TILE];
  const lawn = first.heights[grassY * RASTER_WIDTH + 12 * CELLS_PER_TILE];
  assert.ok(roof > lawn + 60, `Roof stands above grass: ${roof} vs ${lawn}`);
});

test('material ramps are ordered dark to bright and never empty', () => {
  for (const [name, ramp] of Object.entries(RAMPS)) {
    assert.ok(ramp.length >= 1, 'Ramp length: ' + name);
    assert.ok(ramp.every(level => typeof level === 'string' && level.length > 0), 'Ramp levels: ' + name);
    assert.ok([...ramp[0]].every(ch => ch === ' '), 'The darkest level of ' + name + ' is open space');
  }
});

test('fields keep blades, clearings and a shoreline', () => {
  const scene = buildRasterScene(WORLD.village);
  let blades = 0, open = 0, shore = 0, water = 0;
  for (let i = 0; i < scene.pattern.length; i++) {
    if (MATERIALS[scene.material[i]] === 'grass') {
      if (scene.pattern[i]) blades++; else open++;
    }
    if (scene.water[i]) { water++; if (scene.shore[i]) shore++; }
  }
  assert.ok(blades > open, `Grass is a field, not a speckle: ${blades} vs ${open}`);
  assert.ok(water > 100, 'The village plan carries its river');
  assert.ok(shore > 20 && shore < water, 'Water keeps a rim but not a solid edge');
});

test('the raster painter draws terrain, landmarks, the traveller and water without a browser', () => {
  const previous = globalThis.document;
  const text = [];
  const canvas = () => {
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
  };
  globalThis.document = { createElement: canvas };
  try {
    const scene = buildRasterScene(WORLD.village, {
      lights: [{ x: 31, y: 19, r: 4, power: 1 }],
      labels: [{ text: 'LA FONTAINE', x: 20, y: 4 }],
    });
    const painter = new RasterCanvas(canvas(), scene);
    painter.resize(952, 471, 1);
    const result = painter.paint({ facing: 'down' }, { x: 30, y: 19, walking: false }, 1000, true, false);
    assert.equal(typeof result.cameraMoving, 'boolean');
    assert.ok(text.length > 1000, 'The whole field is painted: ' + text.length);
    assert.ok(text.includes('v'), 'The traveller carries a findable marker');
    assert.ok(text.includes('M'), 'Townsfolk keep their authored glyphs');
    assert.ok(text.includes('LA FONTAINE'), 'A label missing from the plan is drawn over the map');
    assert.ok(text.some(glyph => glyph === '~' || glyph === '-' || glyph === '='), 'Water animates');
    assert.equal(painter.dirty, false);
  } finally {
    if (previous === undefined) delete globalThis.document; else globalThis.document = previous;
  }
});

test('the traveller parts the grass they walk through', () => {
  const previous = globalThis.document;
  const text = [];
  const canvas = () => {
    const context = new Proxy({
      fillText(value) { text.push(value); },
      createImageData(width, height) { return { data: new Uint8ClampedArray(width * height * 4) }; },
      createRadialGradient() { return { addColorStop() {} }; },
      measureText(value) { return { width: String(value).length * 6 }; },
    }, {
      get(target, key) { return key in target ? target[key] : () => {}; },
      set(target, key, value) { target[key] = value; return true; },
    });
    return { width: 1, height: 1, getContext: () => context };
  };
  globalThis.document = { createElement: canvas };
  try {
    const scene = buildRasterScene(WORLD.village);
    const painter = new RasterCanvas(canvas(), scene);
    painter.resize(952, 471, 1);
    const { cw, ch } = painter.cells;
    painter.buildBase(cw, ch);
    text.length = 0;
    // The lawn north of the Clairval fire, where the traveller can stand.
    painter.bendGrass(canvas().getContext(), { x: 27, y: 10, walking: true }, cw, ch, 1200);
    assert.ok(text.length > 0, 'The blades around the traveller are redrawn');
    assert.ok(text.includes('/') || text.includes('\\'), 'Blades lean away from the traveller');
    assert.ok(text.includes(','), 'Grass under the feet is pressed flat');

    // Only grass takes the bend: a field of stone is left untouched.
    const stone = buildRasterScene(WORLD.village);
    stone.material.fill(MATERIALS.indexOf('stone'));
    const bare = new RasterCanvas(canvas(), stone);
    bare.resize(952, 471, 1);
    bare.buildBase(cw, ch);
    text.length = 0;
    bare.bendGrass(canvas().getContext(), { x: 27, y: 10, walking: false }, cw, ch, 0);
    assert.equal(text.length, 0, 'No blade is touched outside the grass');
  } finally {
    if (previous === undefined) delete globalThis.document; else globalThis.document = previous;
  }
});

test('the traveller and the creatures are shaded as volumes, not tinted rows', () => {
  const night = { lx: -0.52, ly: -0.56, lz: 0.65, energy: 1.22, ambient: 0.22 };
  const tone = [200, 180, 160];
  const torso = 2, rows = 5, width = 5;
  const left = shadeVolume(torso, rows, 0, width, night, tone);
  const middle = shadeVolume(torso, rows, 2, width, night, tone);
  const right = shadeVolume(torso, rows, 4, width, night, tone);
  // The night light comes from the left, so that flank catches it and the far
  // flank turns away. A row-tinted sprite would give all three the same colour.
  assert.ok(left[0] > middle[0] && middle[0] > right[0],
    `The near flank is the lit one: ${left[0]} / ${middle[0]} / ${right[0]}`);
  assert.ok(left[0] - right[0] > 40, 'The body has a readable lit and shaded side');

  const crown = shadeVolume(0, rows, 2, width, night, tone);
  const boots = shadeVolume(rows - 1, rows, 2, width, night, tone);
  assert.ok(crown[0] > boots[0], `The crown catches more light than the feet: ${crown[0]} vs ${boots[0]}`);

  // The texture the row already carries still shows through the light.
  const warm = shadeVolume(torso, rows, 2, width, night, [240, 200, 150]);
  assert.ok(warm[0] > middle[0], 'A lighter row tone stays lighter once lit');
  // Nothing overflows the byte range, however bright the surface.
  for (const value of [...left, ...right, ...shadeVolume(0, rows, 0, width, night, [255, 255, 255])]) {
    assert.ok(Number.isInteger(value) && value >= 0 && value <= 255, 'Colours stay printable: ' + value);
  }
});

test('a creature is drawn as a lit body, not as its single glyph', () => {
  const previous = globalThis.document;
  const text = [];
  const canvas = () => {
    const context = new Proxy({
      fillText(value) { text.push(value); },
      createImageData(width, height) { return { data: new Uint8ClampedArray(width * height * 4) }; },
      createRadialGradient() { return { addColorStop() {} }; },
      measureText(value) { return { width: String(value).length * 6 }; },
    }, {
      get(target, key) { return key in target ? target[key] : () => {}; },
      set(target, key, value) { target[key] = value; return true; },
    });
    return { width: 1, height: 1, getContext: () => context };
  };
  globalThis.document = { createElement: canvas };
  try {
    // A copy of the village with one wolf standing on the lawn, so the painted
    // scene is exercised without writing an entity into the world.
    const area = {
      ...WORLD.village,
      entities: [
        ...WORLD.village.entities,
        { id: 'test-wolf', x: 20, y: 20, type: 'enemy', glyph: 'w', enemy: 'wolf' },
      ],
    };
    const scene = buildRasterScene(area);
    const painter = new RasterCanvas(canvas(), scene);
    painter.resize(952, 471, 1);
    painter.paint({ facing: 'down' }, { x: 20, y: 20 }, 1000, false, true);
    // The wolf occupies several rows: ears, a face and paws, not one letter.
    for (const glyph of ['^', '@', '/', '\\']) {
      assert.ok(text.includes(glyph), 'The creature takes several cells: ' + glyph);
    }
  } finally {
    if (previous === undefined) delete globalThis.document; else globalThis.document = previous;
  }
});

test('the traveller and creatures throw a shadow opposite the light', () => {
  const previous = globalThis.document, moves = [];
  const canvas = () => {
    const context = new Proxy({
      translate(x, y) { moves.push([x, y]); },
      rotate() {},
      ellipse() {},
      createImageData(width, height) { return { data: new Uint8ClampedArray(width * height * 4) }; },
      createRadialGradient() { return { addColorStop() {} }; },
      createLinearGradient() { return { addColorStop() {} }; },
      measureText(value) { return { width: String(value).length * 6 }; },
    }, {
      get(target, key) { return key in target ? target[key] : () => {}; },
      set(target, key, value) { target[key] = value; return true; },
    });
    return { width: 1, height: 1, getContext: () => context };
  };
  globalThis.document = { createElement: canvas };
  try {
    const scene = buildRasterScene(WORLD.village);
    const painter = new RasterCanvas(canvas(), scene);
    painter.resize(952, 471, 1);
    const { cw } = painter.cells;
    const sun = painter.lighting();
    const ctx = canvas().getContext();

    // Night light comes from the upper left, so the shadow runs to the lower right.
    painter.castShadow(ctx, 400, 300, cw, painter.cells.ch, sun, 2.8, 0.55);
    const [x, y] = moves.at(-1);
    assert.ok(x > 400 && y > 300, `The shadow falls away from the light: ${x}, ${y}`);
    const reach = 2.8 * cw;
    assert.ok(Math.abs(x - (400 + 0.681 * reach * 0.5)) < 0.5, 'The shadow starts at the feet: ' + x);
    assert.ok(Math.abs(y - (300 + 0.733 * reach * 0.5)) < 0.5, 'The shadow follows the light vector: ' + y);

    // A day light rakes from a different angle and moves the shadow with it.
    painter.night = false;
    const daySun = painter.lighting();
    const dayMoves = moves.length;
    painter.castShadow(ctx, 400, 300, cw, painter.cells.ch, daySun, 2.8, 0.55);
    const [dx, dy] = moves.at(-1);
    assert.equal(moves.length, dayMoves + 1, 'One shadow per cast');
    assert.ok(Math.abs(Math.atan2(dy - 300, dx - 400) - Math.atan2(-daySun.ly, -daySun.lx)) < 0.02,
      'The shadow turns with the sun');
  } finally {
    if (previous === undefined) delete globalThis.document; else globalThis.document = previous;
  }
});

test('the cached raster is sampled at device resolution', () => {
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
    const scene = buildRasterScene(WORLD.village);
    const painter = new RasterCanvas(makeCanvas(), scene);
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

test('the low-poly traveller fills every frame of the sprite grid', async () => {
  const { heroFrame, HERO_WIDTH, HERO_HEIGHT, HERO_POSES } = await import('../src/raster-hero.mjs');
  for (const direction of ['down', 'right', 'up', 'left']) {
    for (let pose = 0; pose < HERO_POSES; pose++) {
      const frame = heroFrame(direction, pose);
      assert.equal(frame.rows.length, HERO_HEIGHT, `${direction}/${pose}: hauteur`);
      for (const row of frame.rows) {
        assert.equal(row.length, HERO_WIDTH, `${direction}/${pose}: largeur`);
        assert.match(row, /^[\x20-\x7e]*$/, `${direction}/${pose}: glyphes imprimables`);
      }
      assert.equal(frame.colors.length, HERO_HEIGHT);
      assert.equal(frame.colors[0].length, HERO_WIDTH);
      for (const colour of frame.colors.flat()) assert.match(colour, /^#[0-9a-f]{6}$/);
    }
  }
});

test('the traveller silhouette is carved out of the crop, not a solid block', async () => {
  const { heroFrame, HERO_WIDTH } = await import('../src/raster-hero.mjs');
  const frame = heroFrame('down', 0);
  const inked = frame.rows.join('').replace(/ /g, '').length;
  assert.ok(inked > HERO_WIDTH, "le corps couvre plus d'une ligne");
  // The backdrop corners of the bounding box must stay empty, otherwise the
  // conversion is painting the whole rectangle and the figure reads as a slab.
  assert.equal(frame.rows[0][0], ' ');
  assert.equal(frame.rows.at(-1)[0], ' ');
  assert.ok(frame.rows[0].includes(' '), "la premiere ligne garde de l'air");
});

test('walking poses swing the legs while the idle pose stays symmetric', async () => {
  const { heroFrame } = await import('../src/raster-hero.mjs');
  const idle = heroFrame('down', 0).rows;
  const walkA = heroFrame('down', 1).rows;
  const walkB = heroFrame('down', 2).rows;
  assert.notDeepEqual(walkA, idle, 'la pose 1 differe du repos');
  assert.notDeepEqual(walkB, idle, 'la pose 2 differe du repos');
  assert.notDeepEqual(walkA, walkB, "les deux appuis different l'un de l'autre");
});

test('the traveller is textured, not a column of one repeated mark', async () => {
  const { heroFrame } = await import('../src/raster-hero.mjs');
  const inked = heroFrame('down', 0).rows.join('').replace(/ /g, '');
  const counts = new Map();
  for (const glyph of inked) counts.set(glyph, (counts.get(glyph) ?? 0) + 1);
  // A ramp that saturates lands the whole body on its brightest glyph and the
  // figure turns into a totem. A dozen columns have to carry several levels.
  assert.ok(counts.size >= 6, `glyphes distincts : ${[...counts.keys()].join('')}`);
  const [common, count] = [...counts].sort((a, b) => b[1] - a[1])[0];
  assert.ok(count / inked.length < 0.6, `le glyphe '${common}' domine (${count}/${inked.length})`);
  // `@` and `0` read as rings at map size; the converter pushes them out of the ramp.
  assert.ok(!inked.includes('@'), 'aucun anneau dans la silhouette');
});

test('structures lift off the plan and the open ground does not', () => {
  const scene = buildRasterScene(WORLD.village);
  assert.equal(scene.lift.length, RASTER_WIDTH * RASTER_HEIGHT);
  const structural = new Set(['roof', 'stone', 'wood', 'foliage', 'crystal', 'gold', 'sign']);
  let tallest = 0;
  for (let i = 0; i < scene.lift.length; i++) {
    const lift = scene.lift[i];
    if (lift === 0) continue;
    const name = MATERIALS[scene.material[i]];
    assert.ok(structural.has(name), `seule une structure se lève (${name} a ${lift})`);
    tallest = Math.max(tallest, lift);
  }
  // Three steps is what gives a cottage a wall face under its roof.
  assert.ok(tallest >= 20, `la plus haute structure monte de ${tallest} dixièmes`);
});

test('open terrain is covered in texture rather than in one repeated glyph', () => {
  // Sand, snow and paving all fell back on a tone ramp once, which put the same
  // `o` in every cell: a desert read as rain and a snowfield as gravel. The
  // fault was the *repetition*, not the coverage — the reference covers every
  // surface edge to edge with fine grain, and a field with holes in it was the
  // sparse render the owner rejected. So the guard is on variety: a flat
  // surface must be covered, and no single glyph may carry it.
  for (const id of ['dunes.wild', 'frost.town', 'veil.town']) {
    const scene = buildRasterScene(WORLD[id]);
    let ground = 0, open = 0;
    const counts = new Map();
    for (let i = 0; i < scene.material.length; i++) {
      const name = MATERIALS[scene.material[i]];
      const flat = name === 'sand' || name === 'snow' || name === 'stone';
      if (!flat || scene.lift[i] > 0) continue;
      ground++;
      if (!scene.pattern[i] || scene.pattern[i] === 32) { open++; continue; }
      const ch = String.fromCharCode(scene.pattern[i]);
      counts.set(ch, (counts.get(ch) || 0) + 1);
    }
    assert.ok(ground > 400, `${id} porte du terrain ouvert (${ground})`);
    const covered = (ground - open) / ground;
    assert.ok(covered > 0.6,
      `${id}: seulement ${(100 * covered).toFixed(0)}% du sol porte une marque`);
    assert.ok(counts.size >= 5, `${id}: ${counts.size} glyphes seulement sur le sol`);
    const worst = Math.max(...counts.values()) / (ground - open);
    assert.ok(worst < 0.6,
      `${id}: un seul glyphe porte ${(100 * worst).toFixed(0)}% du sol`);
  }
});

test('an interior gets boards underfoot and no windows on its walls', () => {
  const inn = buildRasterScene(WORLD['in-village-auberge']);
  assert.equal(inn.interior, true, "l'auberge est un intérieur");
  const boards = inn.material.filter(id => MATERIALS[id] === 'board').length;
  // `plank` fell through to the gravel pattern before, so every room was a road.
  assert.ok(boards > 200, `le plancher est en planches (${boards})`);
  assert.equal(buildRasterScene(WORLD.village).interior, false, 'le village reste dehors');
});
