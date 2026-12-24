import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD } from '../src/world.mjs';
import { buildRasterScene, RASTER_WIDTH, RASTER_HEIGHT } from '../src/raster-scene.mjs';
import { buildGroundTile, groundHeight, visibleGroundBounds, glyphsForMaterial, SCALE_GLYPHS, BARK_GLYPHS, GRASS_GLYPHS, WATER_GLYPHS } from '../src/world-ground.mjs';
import { PerspectiveCanvas, MOON_PARALLAX, SKY_PARALLAX } from '../src/perspective-canvas.mjs';
import { gridForCreature } from '../src/pilot-enemies.mjs';
import { proceduralPropsFor } from '../src/prop-placement.mjs';
import { hairSwayFor, HAIR_STYLES } from '../src/traveler-appearance.mjs';
import { effectStyleFor, EFFECT_STYLES } from '../src/engine.mjs';

test('world marks keep their positions, materials and printable glyphs without random state', () => {
  const scene = buildRasterScene(WORLD.village);
  const original = JSON.stringify({ blocked: scene.area.blocked, entities: scene.area.entities });
  const savedRandom = Math.random;
  Math.random = () => { throw new Error('Unseeded random is not a persistent world sample'); };
  try {
    for (const [x, y] of [[30, 19], [30, 12], [12, 6], [-1, 10]]) {
      const first = buildGroundTile(scene, x, y);
      assert.deepEqual(buildGroundTile(scene, x, y), first);
      assert.ok(first.length > 1);
      const occupied = new Set();
      for (const mark of first) {
        assert.ok(mark.x > x && mark.x < x + 1 && mark.y > y && mark.y < y + 1);
        assert.match(mark.glyph, /^[\x21-\x7e]$/);
        assert.ok(Number.isFinite(mark.tone) && Number.isFinite(mark.z));
        occupied.add(mark.x + ',' + mark.y);
      }
      assert.equal(occupied.size, first.length, 'Each point has its own world anchor');
    }
  } finally { Math.random = savedRandom; }
  assert.equal(JSON.stringify({ blocked: scene.area.blocked, entities: scene.area.entities }), original);
});

test('height interpolation is continuous across raster cells and preserves a slope', () => {
  const heights = new Uint8Array(RASTER_WIDTH * RASTER_HEIGHT);
  for (let y = 0; y < RASTER_HEIGHT; y++) for (let x = 0; x < RASTER_WIDTH; x++) heights[y * RASTER_WIDTH + x] = Math.min(x, 255);
  const scene = { heights };
  assert.ok(Math.abs(groundHeight(scene, 12.50001, 9) - groundHeight(scene, 12.49999, 9)) < 0.00001);
  assert.ok(Math.abs(groundHeight(scene, 12.75, 9) - groundHeight(scene, 12.5, 9) - 1 / 255) < 1e-12);
  assert.equal(groundHeight(scene, -1, 9), 0);
});

function recordingCanvas() {
  const draws = [], texts = [], stack = [];
  let matrix = [1, 0, 0, 1, 0, 0];
  const c = {
    draws, texts, font: '', globalAlpha: 1,
    save() { stack.push([...matrix]); }, restore() { matrix = stack.pop(); },
    transform(a, b, c, d, e, f) {
      const [A, B, C, D, E, F] = matrix;
      matrix = [A*a+C*b, B*a+D*b, A*c+C*d, B*c+D*d, A*e+C*f+E, B*e+D*f+F];
    },
    translate(x, y) { this.transform(1, 0, 0, 1, x, y); },
    fillText(text) { assert.match(text, /^[\x20-\x7e]+$/); texts.push(text); },
    drawImage(image, ...args) {
      assert.ok(args.every(Number.isFinite));
      draws.push({ image, matrix: [...matrix] });
    },
  };
  return { width: 1, height: 1, style: {}, getContext() { return c; }, context: c };
}

test('camera motion projects existing world ink instead of rerolling the visible screen', () => {
  const previous = globalThis.document;
  globalThis.document = { createElement: recordingCanvas };
  let painter;
  try {
    const scene = buildRasterScene(WORLD.village), canvas = recordingCanvas();
    painter = new PerspectiveCanvas(canvas, scene);
    painter.width = 1000; painter.height = 540; painter.visualX = 30; painter.visualY = 19;
    painter.fontSize = 20;
    const { cw, ch } = painter.cells, cols = Math.floor(1000 / cw), rows = Math.floor(540 / ch);
    const camera = painter.cameraFor(30, 19, cols, rows);
    const bounds = visibleGroundBounds(camera);
    assert.ok(bounds.minX < 30 && bounds.maxX > 30 && bounds.minY < 19 && bounds.maxY > 19);
    painter.paintWorldGround(canvas.context, camera, cw, ch, 1200);
    const tile = painter.groundTiles.get('27,17');
    const original = tile.map(({ x, y, z, glyph, tone }) => ({ x, y, z, glyph, tone }));
    const texture = painter.groundTextures.get('27,17');
    const draw = canvas.context.draws.find(d => d.image === texture.canvas);
    assert.ok(draw, 'A distant patch is really drawn from its glyph texture');
    canvas.context.draws.length = 0;
    const moved = painter.cameraFor(30.002, 19, cols, rows);
    painter.paintWorldGround(canvas.context, moved, cw, ch, 1200);
    assert.equal(painter.groundTextures.get('27,17'), texture, 'Camera motion reuses the same ink');
    assert.deepEqual(tile.map(({ x, y, z, glyph, tone }) => ({ x, y, z, glyph, tone })), original);
    const after = canvas.context.draws.find(d => d.image === texture.canvas);
    const a = painter.project(camera, 27.5, 17.5, texture.baseZ);
    const b = painter.project(moved, 27.5, 17.5, texture.baseZ);
    assert.ok(Math.abs((after.matrix[4] - draw.matrix[4]) - (b.x - a.x) * cw) < 1e-9);
    assert.notEqual(after.matrix[4], draw.matrix[4], 'The world scrolls instead of staying stuck to the screen');
    painter.night = false;
    painter.paintWorldGround(canvas.context, moved, cw, ch, 1200);
    assert.notEqual(painter.groundTextures.get('27,17'), texture, 'A lighting change rebuilds the ink');
    assert.equal(texture.canvas.width, 0, 'Discarded lighting textures release their pixels');
    const dayTexture = painter.groundTextures.get('27,17');
    const tilted = painter.cameraFor(30.002, 19, cols, rows, { pitch: 52 });
    painter.paintWorldGround(canvas.context, tilted, cw, ch, 1200);
    assert.notEqual(painter.groundTextures.get('27,17'), dayTexture, 'Terrain patches follow a change of viewing angle');
    assert.equal(dayTexture.canvas.width, 0);
    assert.deepEqual(tile.map(({ x, y, z, glyph, tone }) => ({ x, y, z, glyph, tone })), original);
    const canvases = [...painter.groundTextures.values()].map(t => t.canvas);
    painter.dispose();
    assert.ok(canvases.every(c => c.width === 0));
    assert.equal(painter.groundTiles.size, 0);
  } finally {
    if (previous === undefined) delete globalThis.document; else globalThis.document = previous;
  }
});

test('perspective zoom changes the physical framing rather than the terrain identity', () => {
  const painter = new PerspectiveCanvas({ getContext() { return null; } }, {});
  const width = 1000, height = 540;
  const projectedWidth = size => {
    painter.fontSize = size;
    const { cw, ch } = painter.cells;
    const camera = painter.cameraFor(30, 19, Math.floor(width / cw), Math.floor(height / ch));
    return painter.project(camera, 30.5, 19.5, 0).scale * cw;
  };
  assert.ok(projectedWidth(26) > projectedWidth(20) * 1.2);
  assert.ok(projectedWidth(14) < projectedWidth(20) * 0.8);
});

test('contact and cast shadows use the same pixel anchor as their sprite', () => {
  const painter = new PerspectiveCanvas({ getContext() { return null; } }, { area: WORLD.village });
  const shadows = [];
  painter.castShadow = (_, x, y) => shadows.push([x, y]);
  painter.shadow = (_, x, y) => shadows.push([x, y]);
  const at = { x: 25, y: 18, scale: 3 }, item = { at, depth: 12, placement: { asset: 'tree1' }, frame: {} };
  painter.drawPlacement({ save() {}, restore() {}, font: '', textAlign: '', fillStyle: '', fillText() {} }, null, item, 12, 13.2);
  assert.deepEqual(shadows, [[300, 237.6], [300, 237.6]]);
});

test('place labels stay inside the viewport and discard offscreen anchors', () => {
  const painter = new PerspectiveCanvas({ getContext() { return null; } }, {
    labels: [{ text: 'HERBES', x: 9.9, y: 3 }, { text: 'HORS CHAMP', x: 11, y: 3 }],
  });
  painter.fontSize = 20; painter.width = 120; painter.height = 80;
  painter.project = (_, x, y) => ({ x, y });
  const rectangles = [], text = [];
  painter.drawLabels({
    measureText(value) { return { width: value.length * 6 }; },
    fillRect(x, y, w, h) { rectangles.push({ x, y, w, h }); },
    fillText(value, x, y) { text.push({ value, x, y }); },
  }, {});
  assert.deepEqual(text.map(t => t.value), ['HERBES']);
  assert.ok(rectangles.every(r => r.x >= 0 && r.y >= 0 && r.x + r.w <= 120 && r.y + r.h <= 80));
});

test('the follow point stays in the visual framing through movement, resizing and zoom', () => {
  const painter = new PerspectiveCanvas({ getContext() { return null; } }, {});
  for (const [width, height] of [[1000,540],[952,471],[366,294]]) {
    for (const size of [11,14,20,26]) {
      painter.fontSize = size;
      const { cw, ch } = painter.cells;
      for (const [x, y] of [[30,19],[30.13,19.68],[12,8]]) {
        const camera = painter.cameraFor(x,y,width/cw,height/ch);
        const at = painter.project(camera,x+.5,y+.5,0);
        assert.ok(Math.abs(at.x*cw/width-.5)<1e-12);
        assert.ok(Math.abs(at.y*ch/height-.58)<1e-12);
        const vx=x+.5-camera.cam.x, vy=y+.5-camera.cam.y, vz=-camera.cam.z;
        const alignment=(vx*camera.f[0]+vy*camera.f[1]+vz*camera.f[2])/Math.hypot(vx,vy,vz);
        assert.ok(alignment>1-1e-12,'The optical axis points at the followed position');
        assert.ok(camera.horizon<0,'No sky or horizon enters the playable viewport');
      }
    }
  }
});

test('world bounds cover the off-centre camera frustum including raised terrain', () => {
  const painter = new PerspectiveCanvas({ getContext() { return null; } }, {});
  painter.fontSize=20;
  const {cw,ch}=painter.cells;
  for(const [width,height] of [[1000,540],[366,294]]){
    const camera=painter.cameraFor(30,19,width/cw,height/ch);
    const bounds=visibleGroundBounds(camera);
    let visible=0;
    for(let y=0;y<40;y+=.5)for(let x=5;x<55;x+=.5)for(const z of [0,1.9]){
      const at=painter.project(camera,x,y,z);
      if(!at||at.x<0||at.y<0||at.x>camera.cols||at.y>camera.rows)continue;
      visible++;
      assert.ok(x>=bounds.minX&&x<=bounds.maxX&&y>=bounds.minY&&y<=bounds.maxY,'A visible point must not be culled');
    }
    assert.ok(visible>100);
  }
});

test('moon and sky parallax are camera-anchored and reduced 85-98%', () => {
  assert.ok(MOON_PARALLAX >= 0.02 && MOON_PARALLAX <= 0.15, 'Moon parallax reduced 85-98%');
  assert.ok(SKY_PARALLAX >= 0.02 && SKY_PARALLAX <= 0.2, 'Sky parallax reduced');
  const painter = new PerspectiveCanvas({ getContext() { return null; } }, {});
  painter.width = 1000; painter.height = 540; painter.fontSize = 20;
  const { cw, ch } = painter.cells;
  const camA = painter.cameraFor(30, 19, 1000 / cw, 540 / ch);
  const camB = painter.cameraFor(35, 19, 1000 / cw, 540 / ch);
  const posA = painter.moonScreenPos(camA);
  const posB = painter.moonScreenPos(camB);
  // Walking 5 tiles moves the moon by only MOON_PARALLAX of the camera motion.
  const moonShift = Math.abs(posB.x - posA.x);
  assert.ok(moonShift < 5 * painter.fontSize * 0.6 * 0.15, 'Moon does not follow the character 1:1');
  assert.ok(moonShift >= 0, 'Moon still has a tiny camera drift');
});

test('each material owns its unique symbol grid', () => {
  assert.equal(glyphsForMaterial('crystal'), SCALE_GLYPHS);
  assert.equal(glyphsForMaterial('gold'), SCALE_GLYPHS);
  assert.equal(glyphsForMaterial('wood'), BARK_GLYPHS);
  assert.equal(glyphsForMaterial('board'), BARK_GLYPHS);
  assert.equal(glyphsForMaterial('grass'), GRASS_GLYPHS);
  assert.equal(glyphsForMaterial('marsh'), GRASS_GLYPHS);
  assert.equal(glyphsForMaterial('water'), WATER_GLYPHS);
  assert.ok(SCALE_GLYPHS.includes('#') && SCALE_GLYPHS.includes('@'));
  assert.ok(GRASS_GLYPHS.includes('|') && GRASS_GLYPHS.includes('/'));
  assert.ok(WATER_GLYPHS.includes('-') && WATER_GLYPHS.includes('~'));
});

test('fog, enemy grids, procedural props, hair and skill effects are wired', () => {
  const painter = new PerspectiveCanvas({ getContext() { return null; } }, {});
  assert.equal(typeof painter.paintGroundMist, 'function');
  assert.equal(typeof painter.localLightAt, 'function');
  assert.equal(gridForCreature({ enemy: 'wolf' }), '/\\|');
  assert.equal(gridForCreature({ enemy: 'sentinel' }), '#@%8');
  const props = proceduralPropsFor('village', WORLD.village, 20);
  assert.ok(props.length > 0 && props.length <= 20);
  assert.ok(props.every(p => p.asset && Number.isFinite(p.x)));
  assert.ok(HAIR_STYLES.length >= 4);
  assert.ok(Number.isFinite(hairSwayFor('long', 100)));
  assert.equal(effectStyleFor('burn').colour, 'orange');
  assert.equal(effectStyleFor('bleed').colour, 'red');
  assert.equal(effectStyleFor('poison').colour, 'green');
  assert.equal(effectStyleFor('sunder').colour, 'grey');
  assert.ok(['spores', 'weaken', 'chill', 'wall', 'might', 'aim'].every(kind => effectStyleFor(kind)?.glyph));
});
