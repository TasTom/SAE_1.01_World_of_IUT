// Elevated 3/4 view of the authored world. Terrain marks are printable ASCII
// anchored in world coordinates and cached as transparent glyph patches.
// The camera projects existing patches; it never reseeds a screen lattice.
// Low-poly props and actors use the project's converted frames, sorted by
// depth. Geometry, collisions, gameplay and save data are read-only here.

import { WIDTH, HEIGHT } from './world.mjs';
import { materialFor } from './raster-scene.mjs';
import { heroFrame } from './raster-hero.mjs';
import { INKS } from './ascii-scene.mjs';
import { propFrame } from './playable-props.mjs';
import { propPlacementsFor, proceduralPropsFor } from './prop-placement.mjs';
import { actorFrame } from './pilot-actors.mjs';
import { ENEMY_SPRITES, enemySpriteFor } from './pilot-enemies.mjs';
import { buildGroundTile, visibleGroundBounds } from './world-ground.mjs';

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const hexRgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const fract = value => value - Math.floor(value);
const pointHash = (x, y, seed = 0) => fract(Math.sin(x * 127.1 + y * 311.7 + seed * 74.3) * 43758.5453);

// Ansenjeo feedback (DeUqed7xIoO): the moon must follow the camera, not the
// character, and in an isometric view it is effectively stationary. The sky
// is faked, so its parallax is reduced by 85-98% — we use 92% (factor 0.08).
// The moon disc itself is drawn in screen space with only a tiny camera
// drift, while its water reflection stays world-anchored so the column of
// light does not slide with the traveller.
export const MOON_PARALLAX = 0.08;
export const SKY_PARALLAX = 0.12;
// Base ink per material, taken from the shared palette so the game keeps its
// own colours. Terrain colour comes from the glyphs on a neutral background.
const INK = {
  grass: 0, foliage: 16, path: 8, stone: 12, wood: 8, roof: 12, water: 13,
  sand: 10, snow: 22, lava: 26, crystal: 29, floor: 6, marsh: 16, gold: 20,
  sign: 21, board: 8,
};
const MATERIAL_RGB = Object.fromEntries(
  Object.entries(INK).map(([name, index]) => [name, hexRgb(INKS[index])]));

// How wide each published asset stands in tiles. The height follows from the
// trimmed aspect of its own converted frame, so a tall pine and a squat barrel
// keep the proportions their 3D model gave them.
const ASSET_WIDTH = {
  cottage: 4, townhouse: 4, forge: 4, herbalist: 4,
  tree1: 2.4, 'pine-tree': 1.9, 'willow-tree': 2.8, 'ancient-tree': 3.6, 'dead-tree': 2.0,
  bush2: 1.4, 'grass-tuft': 1.0, 'flower-cluster': 1.0, 'mushroom-cluster': 0.9,
  'old-stump': 0.9, rock1: 1.2, 'rubble-pile': 1.3,
  well: 1.2, chest: 0.8, barrel: 0.7, crate: 0.8, bench: 1.1, signpost: 0.7, torch: 0.6,
  column: 0.9, arch: 1.8, 'broken-arch': 1.8, 'ruined-corner': 1.8, 'broken-wall': 1.8,
  'timber-wall': 1.8, 'town-gate': 2.6, 'market-awning': 1.8, 'porch-roof': 1.8,
  fence: 1.6, 'plank-bridge': 2.0, 'stone-bridge': 2.0, 'rope-bridge': 2.0, 'broken-bridge': 2.0,
};

// Scene actors that have a converted portrait of their own.
const NPC_ART = { elder: 'mira', smith: 'orren', healer: 'lys', bard: 'bard', questgiver: 'mira', storychoice: 'bard', worldguide: 'mira' };

// ---------------------------------------------------------------- frames ---

// Two shapes of sprite come out of the converters: the placement frames store
// `glyphs` plus an `inks` index into a palette, the hero frames store rows of
// characters with one hex colour per cell. Both are normalised to one form so
// the painter only ever draws glyph + colour.
function normalizeFrame(frame) {
  if (frame.rows && !frame.glyphs) {
    const height = frame.rows.length, width = frame.rows[0].length;
    const glyph = new Uint8Array(width * height);
    const colour = new Array(width * height).fill('#000000');
    const palette = frame.palette || {};
    for (let y = 0; y < height; y++) {
      const row = frame.rows[y], line = frame.colors?.[y] || [];
      for (let x = 0; x < width; x++) {
        const char = row[x] || ' ';
        glyph[y * width + x] = char.charCodeAt(0);
        const ink = palette[char];
        colour[y * width + x] = typeof ink === 'number' ? INKS[ink] : (line[x] || '#888888');
      }
    }
    return { width, height, glyph, colour, anchor: { x: width / 2, y: height - 1 } };
  }
  const { width, height } = frame;
  const glyph = new Uint8Array(width * height);
  const colour = new Array(width * height).fill('#888888');
  const palette = frame.colors || [];
  for (let i = 0; i < width * height; i++) {
    glyph[i] = frame.glyphs[i];
    const ink = palette[frame.inks[i]];
    if (typeof ink === 'string') colour[i] = ink;
  }
  return { width, height, glyph, colour, anchor: frame.anchor || { x: width / 2, y: height - 1 } };
}

// A converted frame carries as much empty margin as the 3D render needed. The
// margin must not decide the size of a billboard, so every frame is cut to the
// box of its own marks and its anchor moves with it.
function trimFrame(frame) {
  let minX = frame.width, maxX = -1, minY = frame.height, maxY = -1;
  for (let y = 0; y < frame.height; y++) {
    for (let x = 0; x < frame.width; x++) {
      if (frame.glyph[y * frame.width + x] === 32) continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < 0) return frame;
  const width = maxX - minX + 1, height = maxY - minY + 1;
  const glyph = new Uint8Array(width * height);
  const colour = new Array(width * height).fill('#888888');
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const from = (y + minY) * frame.width + (x + minX);
      glyph[y * width + x] = frame.glyph[from];
      colour[y * width + x] = frame.colour[from];
    }
  }
  return {
    width, height, glyph, colour,
    anchor: { x: frame.anchor.x - minX, y: frame.anchor.y - minY },
    gain: frameGain(glyph, colour),
  };
}

// The converters keep the literal colour of the 3D render, and a model lit by
// moonlight arrives almost black: drawn as-is, every sprite disappears into the
// ground. Each frame therefore carries a gain that lifts its own average mark
// to a readable value, so a sprite stays the same sprite at night and at noon.
function frameGain(glyph, colour) {
  let total = 0, count = 0;
  for (let i = 0; i < glyph.length; i++) {
    if (glyph[i] === 32) continue;
    const hex = colour[i];
    if (!hex || hex === '#000000') continue;
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    total += 0.299 * r + 0.587 * g + 0.114 * b;
    count += 1;
  }
  if (!count) return 1;
  // The target is *the field's own value*, not a highlight. Normalising every
  // sprite to a midtone of 132 put a moonlit tree three times above the grass
  // it stood in, and the meadow came out as dark ground behind a screen of
  // glowing objects. The reference separates an object from the field by its
  // contour and its shading, almost never by being brighter than it, so the
  // sprite is only lifted far enough to be seen at night.
  return clamp(88 / (total / count), 0.85, 1.5);
}

export class PerspectiveCanvas {
  constructor(canvas, scene) {
    this.canvas = canvas;
    this.scene = scene;
    this.ctx = canvas.getContext ? canvas.getContext('2d', { alpha: false }) : null;
    this.width = 1; this.height = 1; this.dpr = 1;
    this.fontSize = 14; this.night = true; this.dirty = true;
    this.frames = new Map();
    this.layers = new Map();
    this.uidSeed = 0;
    this.placements = null;
    this.placementKey = '';
    this.groundTiles = new Map();
    this.groundGlyphs = new Map();
    this.groundAtlases = [];
    this.groundTextures = new Map();
  }

  get cells() {
    const cw = this.fontSize * 0.6;
    return { cw, ch: cw * 1.1 };
  }

  resize(width, height, dpr = 1) {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.dpr = Math.min(2, dpr);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.dirty = true;
  }

  // ---- the camera -------------------------------------------------------

  // Follow the traveller from a coherent orbit. Back, height and pitch are
  // derived together, so the optical axis actually points at the followed
  // point. A moderate lens avoids the former wide-angle ground stretching.
  cameraFor(px, py, cols, rows, options = {}) {
    // Ansenjeo is near top-down: the reference shows a continuous grass
    // field with almost no vertical faces, characters seen from above with
    // a slight 3/4. Pitch 68° (was 58°) and distance 26 (was 22) give that
    // higher, more top-down framing the user asked for. FOV narrowed to
    // ~44° horizontal so the foreground does not stretch.
    const distance = options.distance ?? 26;
    const pitch = (options.pitch ?? 68) * Math.PI / 180;
    const cos = Math.cos(pitch), sin = Math.sin(pitch);
    const back = distance * cos, rise = distance * sin;
    const tanHalfX = (options.tanHalfX ?? 0.40) * 20 / this.fontSize;
    const centerX = cols * 0.5, centerY = rows * (options.anchorY ?? 0.58);
    const focal = (cols / 2) / tanHalfX;
    return {
      cam: { x: px + 0.5, y: py + 0.5 + back, z: rise },
      f: [0, -cos, -sin],
      r: [1, 0, 0],
      u: [0, -sin, cos],
      focal, cols, rows, centerX, centerY, distance,
      horizon: centerY - focal * Math.tan(pitch),
    };
  }

  project(camera, x, y, z) {
    const [fx, fy, fz] = camera.f, [ux, uy, uz] = camera.u;
    const vx = x - camera.cam.x, vy = y - camera.cam.y, vz = z - camera.cam.z;
    const depth = vx * fx + vy * fy + vz * fz;
    if (depth < 0.4) return null;
    const sx = vx;
    const sy = vy * uy + vz * uz;
    const scale = camera.focal / depth;
    return {
      x: (camera.centerX ?? camera.cols / 2) + sx * scale,
      y: (camera.centerY ?? camera.rows / 2) - sy * scale,
      depth,
      scale,
    };
  }

  // ---- palette helpers --------------------------------------------------

  // Measured against the reference at the same framing, the first settings
  // left the field at a mean luminance of 21/255 where the reference sits at
  // 54. The scene read as a black rectangle with a few sparks in it. A night
  // scene is dark, not unlit: the wash under the marks carries the material's
  // own colour at a readable value, and the exposure lifts it to the range the
  // eye reads as moonlight.
  // The reference has **no coloured tile behind the marks**: the ground is
  // black, and every pixel of colour in the frame comes from a glyph stroke.
  // A per-cell wash is what produced the mosaic of flat squares. What is left
  // here is a trace of the material — just enough that the field is not a void
  // between two blades — and the marks carry the rest.
  lighting() {
    return this.night
      ? { tint: [0.94, 1.00, 1.10], exposure: 1.24, wash: 0.055 }
      : { tint: [1, 1, 1], exposure: 1.10, wash: 0.075 };
  }

  // ---- frames and layers ------------------------------------------------

  frameFor(asset, facing) {
    const key = asset + '|' + facing;
    let frame = this.frames.get(key);
    if (!frame) {
      const raw = propFrame(asset, facing);
      frame = raw ? trimFrame(normalizeFrame(raw)) : null;
      if (frame) frame.outline = true;
      this.frames.set(key, frame);
    }
    return frame;
  }

  heroSprite(facing, pose) {
    const key = 'hero|' + facing + '|' + pose;
    let frame = this.frames.get(key);
    if (!frame) {
      frame = trimFrame(normalizeFrame(heroFrame(facing, pose)));
      // Every other frame is normalised to a readable midtone because it is
      // glimpsed at a distance. The traveller is followed by the camera at a
      // few paces, so the same lift turns the beige tunic into white paper and
      // the blue hood into a second light: a partial lift keeps the two apart.
      frame.gain = Math.min(frame.gain ?? 1, 1.12);
      frame.hero = true;
      this.frames.set(key, frame);
    }
    return frame;
  }

  npcSprite(id) {
    const key = 'npc|' + id;
    let frame = this.frames.get(key);
    if (!frame) {
      const raw = actorFrame(id, 'down', 0);
      frame = raw ? trimFrame(normalizeFrame(raw)) : null;
      this.frames.set(key, frame);
    }
    return frame;
  }

  enemySprite(entity) {
    const key = 'enemy|' + (entity.enemy || entity.name || entity.id || 'beast');
    let frame = this.frames.get(key);
    if (!frame) {
      const raw = ENEMY_SPRITES[enemySpriteFor(entity)];
      frame = raw ? trimFrame(normalizeFrame(raw)) : null;
      if (frame) frame.outline = true;
      this.frames.set(key, frame);
    }
    return frame;
  }

  // A sprite is rasterised once into its own canvas at a comfortable cell size
  // and then blitted at the size the perspective asks for. Building it per
  // frame would cost thousands of text calls; the cache keeps a frame at a
  // glpyh size, not at a pixel size, so walking towards a house does not
  // rebuild it sixty times a second.
  // A sprite's glyphs are rasterised at one size and then blitted at the size
  // the perspective asks for. Sizes are rounded up to a short ladder so a
  // sprite that grows one pixel as the traveller walks does not invalidate its
  // own canvas — which, at the resolution these frames now carry, is a
  // megabyte of pixels rebuilt for nothing.
  static CELL_LADDER = [4, 5, 6, 7, 8, 10, 12, 16, 20];

  layerFor(frame, cell, backing) {
    if (!frame.uid) frame.uid = ++this.uidSeed;
    const key = [frame.uid, cell, backing ? 1 : 0, this.night ? 1 : 0].join('|');
    let layer = this.layers.get(key);
    if (layer) return layer;
    const dpr = this.dpr;
    const cellW = cell, cellH = cell;
    // A monospace glyph advances 0.6 of its em, so a cell only closes up when
    // the font is 1/0.6 of the cell. Setting the font to the cell height —
    // which is what this did — left every sprite reading as a lattice of
    // separated marks instead of a surface. The overflow above the first row
    // and below the last is why the canvas carries a cell of padding.
    const padX = cellW * 0.42, padY = cellH * 0.72;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.ceil((frame.width * cellW + padX * 2) * dpr));
    canvas.height = Math.max(1, Math.ceil((frame.height * cellH + padY * 2) * dpr));
    const c = canvas.getContext('2d');
    c.scale(dpr, dpr);
    c.translate(padX, padY);
    c.textBaseline = 'alphabetic';
    c.font = `600 ${Math.max(2, cellH / 0.6)}px Consolas, "Liberation Mono", monospace`;
    c.shadowColor = 'rgba(0, 0, 0, 0.72)';
    c.shadowBlur = Math.max(0.35, cellH * 0.08);
    layer = { canvas, padX, padY };
    const light = this.lighting();
    // Drawn on its own lattice, a converted sprite reads as a screen of
    // identical marks: the tree's canopy came back as a net of `%`. The
    // reference frames are a crowd of characters dropped roughly where they
    // belong, overlapping their neighbours. A hash per cell moves the mark off
    // its cell and varies its weight, which is what makes the marks read as a
    // surface rather than as a grid.
    const uid = frame.uid;
    for (let y = 0; y < frame.height; y++) {
      for (let x = 0; x < frame.width; x++) {
        const i = y * frame.width + x;
        const code = frame.glyph[i];
        if (code === 32) continue;
        if (frame.colour[i] === '#000000') continue;
        const hash = (Math.sin(x * 12.9898 + y * 78.233 + uid * 3.17) * 43758.5453) % 1;
        const h = hash < 0 ? hash + 1 : hash;
        const gain = frame.gain ?? 1;
        const [r, g, b] = hexRgb(frame.colour[i]).map(channel => channel * gain);
        if (backing) {
          c.fillStyle = 'rgba(4,8,9,0.55)';
          c.fillRect(x * cellW, y * cellH, cellW + 0.3, cellH + 0.3);
        }
        // A single glyph covers far less of its cell than a filled tile does,
        // so the converted palette is lifted the way the detailed map lifts
        // it, or every sprite reads as a smudge of dark grey. The lift is mild:
        // a stronger curve plus the frame gain above turned the traveller's
        // hood into a white star on the grass.
        const lift = value => Math.round(255 * (value / 255) ** 0.96);
        const rr = clamp(lift(r) * light.exposure * light.tint[0], 0, 255) | 0;
        const gg = clamp(lift(g) * light.exposure * light.tint[1], 0, 255) | 0;
        const bb = clamp(lift(b) * light.exposure * light.tint[2], 0, 255) | 0;
        const jx = (h - 0.5) * cellW * 0.62;
        const jy = (((h * 7.13) % 1) - 0.5) * cellH * 0.42;
        // Three quarters of the marks keep the rasterised weight; the rest are
        // a touch heavier or lighter, so no two neighbouring cells are the
        // same stamp.
        if (h > 0.72) c.font = `600 ${Math.max(2, cellH / 0.6) * 1.06}px Consolas, "Liberation Mono", monospace`;
        else if (h < 0.18) c.font = `600 ${Math.max(2, cellH / 0.6) * 0.92}px Consolas, "Liberation Mono", monospace`;
        if (frame.outline || frame.hero) {
          // Stronger outline for the hero (0.82 → 0.92, width 0.09 → 0.12)
          // so the silhouette separates from the grass like Ansenjeo's 3D
          // characters, which read by contour, not by brightness.
          c.strokeStyle = frame.hero ? 'rgba(2, 6, 8, 0.92)' : 'rgba(2, 6, 8, 0.62)';
          c.lineWidth = Math.max(0.5, cellH * (frame.hero ? 0.12 : 0.08));
          c.strokeText(String.fromCharCode(code), x * cellW + jx, (y + 0.82) * cellH + jy);
        }
        c.fillStyle = `rgb(${rr},${gg},${bb})`;
        c.fillText(String.fromCharCode(code), x * cellW + jx, (y + 0.82) * cellH + jy);
        if (h > 0.72 || h < 0.18) c.font = `600 ${Math.max(2, cellH / 0.6)}px Consolas, "Liberation Mono", monospace`;
      }
    }
    this.layers.set(key, layer);
    // The frames are wide now, so a count-based cap is no longer a memory cap:
    // sixty layers of a sixty-four cell sprite at ten pixels each is still
    // tens of megabytes. Keep the budget in pixels instead.
    let pixels = 0;
    for (const entry of this.layers.values()) pixels += entry.canvas.width * entry.canvas.height;
    while (this.layers.size > 4 && pixels > 24e6) {
      const oldest = this.layers.keys().next().value;
      const dead = this.layers.get(oldest);
      if (dead) { pixels -= dead.canvas.width * dead.canvas.height; dead.canvas.width = 0; }
      this.layers.delete(oldest);
    }
    return layer;
  }

  // ---- the ground -------------------------------------------------------

  // World-space terrain relief, shared with the raster scene.
  static HEIGHT_WORLD = 1.9;

  fogRgb() {
    return this.night ? [30, 43, 51] : [126, 140, 132];
  }

  // Local light: warm pools around fires/torches/altars, like the normal-map
  // light pool in Ansenjeo's "Normal map test" — a warm sheet falls on the
  // grass and reveals relief, outside it everything is almost black. The
  // falloff is quadratic so the pool has a soft edge, not a hard circle.
  localLightAt(x, y) {
    let warm = 0;
    for (const light of this.scene?.lights || []) {
      const radius = Math.max(1, light.r || 1);
      const distance = Math.hypot(x - light.x, (y - light.y) * 0.7);
      if (distance >= radius) continue;
      const falloff = 1 - distance / radius;
      warm += falloff * falloff * (light.power || 0);
    }
    return clamp(warm, 0, 1.35);
  }

  // Distance is not a switch. Haze climbs smoothly from the middle distance
  // so the far field dissolves into the skyline instead of hitting a line.
  // Fog testing (Ansenjeo): depth fog + ground mist bands give atmospheric
  // depth without brightening the whole scene.
  hazeFor(depth) {
    const t = clamp((depth - (this.viewDistance ?? 22) - 1) / 26, 0, 1);
    return t * t * (3 - 2 * t);
  }

  // Ground mist: low bands that drift slowly and stay near the ground, like
  // the fog in "Fog testing + Cursor view" and the clouds in "High ground
  // and clouds". Alpha is low so the terrain stays readable underneath.
  paintGroundMist(ctx, camera, time) {
    const bands = this.night
      ? [{ y: 0.62, alpha: 0.05, colour: '178,196,204' }, { y: 0.74, alpha: 0.035, colour: '112,145,151' }]
      : [{ y: 0.62, alpha: 0.04, colour: '224,231,218' }, { y: 0.74, alpha: 0.025, colour: '191,207,194' }];
    const camX = camera?.cam?.x ?? this.visualX ?? 0;
    const mistOffsetX = (camX - (this.mistCamX ?? camX)) * SKY_PARALLAX * this.fontSize * 0.3;
    ctx.save();
    ctx.textAlign = 'left';
    for (let band = 0; band < bands.length; band++) {
      const layer = bands[band];
      const drift = (time / 31000 + band * 0.47) % 1;
      const y = this.height * layer.y + Math.sin(time / 5100 + band * 1.3) * this.fontSize * 0.5;
      ctx.font = `${Math.max(3, Math.round(this.fontSize * 0.42))}px Consolas, "Liberation Mono", monospace`;
      ctx.fillStyle = `rgba(${layer.colour},${layer.alpha})`;
      for (let mote = 0; mote < 10; mote++) {
        const x = ((mote / 9 + drift + pointHash(mote, band, 211)) % 1) * this.width + mistOffsetX;
        const length = 3 + Math.floor(pointHash(mote, band, 223) * 6);
        ctx.fillText('~'.repeat(length), x, y + Math.sin(time / 2100 + mote * 0.7) * this.fontSize * 0.15);
      }
    }
    ctx.restore();
    this.mistCamX = camX;
  }

  // The material the world is made of outside its own border. It is the most
  // common open surface of the area, so a meadow keeps being a meadow at the
  // horizon and a snowfield keeps being snow.
  farMaterial() {
    const id = this.scene.area.id;
    if (this.farKey === id) return this.farIndex;
    const open = { grass: 0, sand: 0, snow: 0, marsh: 0, water: 0, path: 0 };
    const { area } = this.scene;
    for (let ty = 0; ty < HEIGHT; ty++) {
      for (let tx = 0; tx < WIDTH; tx++) {
        const name = materialFor(area, tx, ty);
        if (name in open) open[name] += 1;
      }
    }
    let best = 'grass';
    for (const name of Object.keys(open)) if (open[name] > open[best]) best = name;
    this.farKey = id;
    this.farIndex = MATERIAL_OF[best] ?? 0;
    return this.farIndex;
  }

  // Atlas entries contain actual printable glyphs. They are rasterised once at
  // a comfortable size and filtered at subpixel positions during projection.
  // A moving camera therefore moves existing ink instead of re-typesetting a
  // different screen lattice every frame.
  groundGlyph(mark) {
    const tone = Math.round(mark.tone * 16) / 16;
    const warm = Math.round(mark.warm * 4) / 4;
    const key = [mark.material, mark.glyph, tone, warm, mark.flower, this.night].join('|');
    let sprite = this.groundGlyphs.get(key);
    if (sprite) return sprite;
    const cellW = 20, cellH = 24, columns = 51, capacity = columns * 42;
    const index = this.groundGlyphs.size;
    const page = Math.floor(index / capacity), slot = index % capacity;
    let atlas = this.groundAtlases[page];
    if (!atlas) {
      atlas = document.createElement('canvas');
      atlas.width = 1024; atlas.height = 1024;
      this.groundAtlases.push(atlas);
    }
    const sx = (slot % columns) * cellW, sy = Math.floor(slot / columns) * cellH;
    const c = atlas.getContext('2d');
    const lighting = this.lighting();
    const rgb = mark.flower ? [205, 215, 226] : (MATERIAL_RGB[mark.material] || MATERIAL_RGB.grass);
    const ink = rgb.map((channel, i) => clamp(Math.round(channel * (mark.flower ? 1 : tone)
      * lighting.exposure * lighting.tint[i] * [1 + warm * 0.24, 1 + warm * 0.08, 1 - warm * 0.18][i]), 0, 255));
    c.font = '500 16px Consolas, "Liberation Mono", monospace';
    c.textBaseline = 'alphabetic'; c.textAlign = 'center';
    c.fillStyle = `rgb(${ink[0]},${ink[1]},${ink[2]})`;
    c.fillText(mark.glyph, sx + 10, sy + 18);
    sprite = { atlas, sx, sy, width: cellW, height: cellH };
    this.groundGlyphs.set(key, sprite);
    return sprite;
  }

  groundTexture(marks, tx, ty) {
    const key = tx + ',' + ty;
    let texture = this.groundTextures.get(key);
    if (texture) return texture;
    const resolution = this.groundResolution;
    const sin = this.groundSin, cos = this.groundCos;
    const baseZ = marks.baseZ;
    let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
    for (const mark of marks) {
      mark.tileX = (mark.x - tx - 0.5) * resolution;
      mark.tileY = ((mark.y - ty - 0.5) * sin - (mark.z - baseZ) * cos) * resolution * 1.1;
      mark.unit = mark.size * resolution / 16;
      left = Math.min(left, mark.tileX - 10 * mark.unit);
      top = Math.min(top, mark.tileY - 18 * mark.unit);
      right = Math.max(right, mark.tileX + 10 * mark.unit);
      bottom = Math.max(bottom, mark.tileY + 6 * mark.unit);
    }
    left = Math.floor(left) - 1; top = Math.floor(top) - 1;
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(right - left) + 2; canvas.height = Math.ceil(bottom - top) + 2;
    const c = canvas.getContext('2d');
    let reflection = null, reflected = null;
    for (const mark of marks) {
      const sprite = mark.sprite;
      c.drawImage(sprite.atlas, sprite.sx, sprite.sy, sprite.width, sprite.height,
        mark.tileX - left - 10 * mark.unit, mark.tileY - top - 18 * mark.unit,
        sprite.width * mark.unit, sprite.height * mark.unit);
      if (this.night && mark.material === 'water') {
        // Moon column: world-anchored, not character-anchored. The band is a
        // function of world x only, so walking does not drag the reflection.
        // Ripples behind the figure (smaller world y, i.e. farther north in
        // this camera) move slower than those in front — the depth cue the
        // community asked for and the author confirmed ("already done").
        // The column is narrower and brighter than before (sigma 0.85 vs
        // 1.15, alpha up to 1.0) to match the vertical streak in DeUqed7xIoO.
        const band = Math.exp(-(((mark.x - this.moonX) / 0.85) ** 2));
        if (band < 0.015) continue;
        if (!reflection) {
          reflection = document.createElement('canvas');
          reflection.width = canvas.width; reflection.height = canvas.height;
          reflected = reflection.getContext('2d');
        }
        const glint = this.groundGlyph({ material: 'water', glyph: '-', tone: 1, warm: 0, flower: true });
        const behind = mark.y < (this.visualY ?? 0) + 0.5 ? 0.55 : 1.0;
        reflected.globalAlpha = band * behind * (0.55 + 0.45 * (0.5 + 0.5 * Math.sin(mark.phase)));
        reflected.drawImage(glint.atlas, glint.sx, glint.sy, glint.width, glint.height,
          mark.tileX - left - 10 * mark.unit, mark.tileY - top - 18 * mark.unit,
          glint.width * mark.unit, glint.height * mark.unit);
      }
    }
    texture = { canvas, reflection, left, top, baseZ, resolution };
    this.groundTextures.set(key, texture);
    return texture;
  }

  paintWorldGround(ctx, camera, cw, ch, time) {
    this.viewDistance = camera.distance ?? 22;
    const resolution = this.fontSize < 16 ? 32 : 64;
    const sin = -camera.f[2], cos = camera.u[2];
    if (this.groundNight !== this.night || this.groundResolution !== resolution || this.groundSin !== sin) {
      for (const texture of this.groundTextures.values()) {
        texture.canvas.width = 0;
        if (texture.reflection) texture.reflection.width = 0;
      }
      this.groundTextures.clear();
      this.groundNight = this.night;
      this.groundResolution = resolution;
      this.groundSin = sin; this.groundCos = cos;
    }
    const bounds = visibleGroundBounds(camera, PerspectiveCanvas.HEIGHT_WORLD);
    const farMaterial = MATERIALS_BY_INDEX[this.farMaterial()] || 'grass';
    if (!this.groundCover) {
      this.groundCover = new Set();
      for (const placement of this.placementsFor()) {
        if (!['cottage', 'townhouse', 'forge', 'herbalist'].includes(placement.asset)) continue;
        const f = placement.footprint;
        if (!f) continue;
        for (let y = f.y; y < f.y + f.height; y++) {
          for (let x = f.x; x < f.x + f.width; x++) this.groundCover.add(x + ',' + y);
        }
      }
      let waterX = 0, count = 0;
      for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) {
        if (materialFor(this.scene.area, x, y) === 'water') { waterX += x + 0.5; count++; }
      }
      this.moonX = count ? waterX / count : WIDTH / 2;
    }
    const tiles = [];
    for (let ty = bounds.minY; ty <= bounds.maxY; ty++) {
      for (let tx = bounds.minX; tx <= bounds.maxX; tx++) {
        const key = tx + ',' + ty;
        if (this.groundCover.has(key)) continue;
        let marks = this.groundTiles.get(key);
        if (!marks) {
          marks = buildGroundTile(this.scene, tx, ty, {
            farMaterial, heightScale: PerspectiveCanvas.HEIGHT_WORLD,
            lightAt: (x, y) => this.localLightAt(x, y),
          });
          marks.baseZ = marks.reduce((sum, mark) => sum + mark.z, 0) / marks.length;
          this.groundTiles.set(key, marks);
        }
        const center = this.project(camera, tx + 0.5, ty + 0.5, marks.baseZ);
        if (!center) continue;
        const rootX = center.x * cw, rootY = center.y * ch;
        if (rootX < -100 || rootY < -100 || rootX > this.width + 100 || rootY > this.height + 100) continue;
        // Finish writing the glyph atlas before any texture reads it. Mixing
        // writes and reads forces a GPU copy for every new shade on a cold map.
        if (marks.spriteNight !== this.night) {
          for (const mark of marks) mark.sprite = this.groundGlyph(mark);
          marks.spriteNight = this.night;
        }
        tiles.push({ tx, ty, marks, center, rootX, rootY });
      }
    }
    if (this.night) this.groundGlyph({ material: 'water', glyph: '-', tone: 1, warm: 0, flower: true });
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    let visible = 0;
    for (const { tx, ty, marks, center, rootX, rootY } of tiles) {
        const texture = this.groundTexture(marks, tx, ty);
        const haze = this.hazeFor(center.depth);
        const cloud = 0.96 + 0.04 * Math.sin(tx * 0.075 + ty * 0.028 - time / 26000);
        const alpha = cloud * (1 - haze * 0.68) * (marks[0]?.offMap ? 0.64 : 1);
        const resolution = texture.resolution;
        const vx = tx + 0.5 - camera.cam.x;
        const sy = (ty + 0.5 - camera.cam.y) * camera.u[1] + (texture.baseZ - camera.cam.z) * camera.u[2];
        const ax = center.scale * cw / resolution;
        const bx = -vx * center.scale * camera.f[1] / center.depth * cw / (resolution * sin * 1.1);
        const by = (-camera.u[1] * center.scale + sy * center.scale * camera.f[1] / center.depth)
          * ch / (resolution * sin * 1.1);
        const playerDistance = Math.hypot(tx - this.visualX, ty - this.visualY);
        const dynamic = marks[0]?.grass && playerDistance < 2.2;
        ctx.save();
        ctx.transform(ax, 0, bx, by, rootX, rootY);
        ctx.globalAlpha = alpha;
        if (dynamic) {
          // Only the few patches under the traveller need per-glyph work.
          // The rest of the field reuses ink baked in world coordinates.
          // Grass bending as you walk by (DeUqed7xIoO: "the grass bending
          // effect as you walk by looks amazing") — the bend is strongest at
          // the feet and falls off with distance, and it leans away from the
          // traveller's motion, not just radially.
          for (const mark of marks) {
            const dx = mark.x - this.visualX - 0.5, dy = mark.y - this.visualY - 0.5;
            const dist = Math.hypot(dx, dy);
            const bend = clamp(1 - dist / 1.4, 0, 1);
            const sprite = mark.sprite, unit = mark.unit;
            ctx.save();
            ctx.translate(mark.tileX, mark.tileY);
            ctx.transform(1, 0, -Math.sign(dx) * bend * 0.85, 1 - bend * 0.5, 0, 0);
            ctx.drawImage(sprite.atlas, sprite.sx, sprite.sy, sprite.width, sprite.height,
              -10 * unit, -18 * unit, sprite.width * unit, sprite.height * unit);
            ctx.restore();
          }
        } else {
          if (marks[0]?.material === 'water') {
            // Coherent bands, not per-cell flicker: phase is a function of
            // world position only, and the behind-figure band is slowed.
            const behind = ty < (this.visualY ?? 0) ? 0.55 : 1.0;
            const speed = behind < 1 ? 2600 : 1800;
            ctx.globalAlpha = alpha * (0.9 + 0.1 * Math.sin(time / speed + tx * 0.3 + ty * 0.6));
          }
          ctx.drawImage(texture.canvas, texture.left, texture.top);
        }
        if (texture.reflection) {
          const behind = ty < (this.visualY ?? 0) ? 0.55 : 1.0;
          const speed = behind < 1 ? 2400 : 1700;
          ctx.globalAlpha = alpha * (0.45 + 0.25 * Math.sin(time / speed + ty * 0.6)) * behind;
          ctx.drawImage(texture.reflection, texture.left, texture.top);
        }
        ctx.restore();
        visible += marks.length;
    }
    ctx.restore();
    let pixels = 0;
    for (const texture of this.groundTextures.values()) pixels += texture.canvas.width * texture.canvas.height * (texture.reflection ? 2 : 1);
    for (const [key, texture] of this.groundTextures) {
      if (pixels <= 12e6) break;
      pixels -= texture.canvas.width * texture.canvas.height * (texture.reflection ? 2 : 1);
      texture.canvas.width = 0;
      if (texture.reflection) texture.reflection.width = 0;
      this.groundTextures.delete(key);
    }
    this.groundStats = { tiles: this.groundTiles.size, visible, glyphs: this.groundGlyphs.size, atlases: this.groundAtlases.length, texturePixels: pixels };
  }

  // ---- the world standing on the ground ---------------------------------

  placementsFor() {
    const id = this.scene.area.id;
    if (this.placementKey !== id) {
      const authored = propPlacementsFor(id, this.scene.area.entities || []);
      const procedural = proceduralPropsFor(id, this.scene.area, 12);
      this.placements = [...authored, ...procedural];
      this.placementKey = id;
    }
    return this.placements || [];
  }

  // Everything that is not the ground, sorted back to front so a nearer tree
  // covers the house behind it exactly as it would in the world.
  paintProps(ctx, camera, cw, ch) {
    const items = [];
    const px = this.visualX ?? 0, py = this.visualY ?? 0;
    for (const placement of this.placementsFor()) {
      const frame = this.frameFor(placement.asset, placement.facing || 'down');
      if (!frame) continue;
      items.push({ placement, frame, x: placement.x, y: placement.y, hero: false });
    }
    if (Number.isFinite(px)) {
      items.push({ hero: true, x: px + 0.5, y: py + 0.5 });
    }
    for (const entity of this.scene.area.entities || []) {
      if (!entity || entity.type === 'hero') continue;
      if (!Number.isFinite(entity.x) || !Number.isFinite(entity.y)) continue;
      items.push({ entity, x: entity.x + 0.5, y: entity.y + 0.5, hero: false });
    }
    for (const item of items) {
      const at = this.project(camera, item.x, item.y, 0);
      item.at = at;
      item.depth = at ? at.depth : 999;
    }
    items.sort((a, b) => b.depth - a.depth);
    const heroItem = items.find(item => item.hero);
    this.debug = {
      items: items.length,
      hero: heroItem?.at ? { x: heroItem.at.x, y: heroItem.at.y, depth: heroItem.at.depth } : null,
    };

    for (const item of items) {
      if (!item.at) continue;
      if (item.hero) this.drawHero(ctx, camera, item, cw, ch);
      else if (item.entity) this.drawEntity(ctx, camera, item, cw, ch);
      else this.drawPlacement(ctx, camera, item, cw, ch);
    }
  }

  // The contact shadow: a soft ellipse on the ground, not a ring of glyphs.
  // It is the one non-glyph mark in the scene, and it is what makes every
  // sprite sit on the field instead of float over it. Ansenjeo added a fake
  // shadow for the character (Der5-CNhXYW) — the hero gets both a contact
  // ellipse and a cast shadow, like every prop, so the figure is grounded.
  shadow(ctx, x, y, radiusPx) {
    const rx = Math.max(4, radiusPx);
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, rx);
    gradient.addColorStop(0, 'rgba(0,0,0,0.55)');
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 0.42);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  castShadow(ctx, x, y, radiusPx) {
    const rx = Math.max(5, radiusPx * 1.15);
    const offsetX = -radiusPx * 0.28;
    const offsetY = radiusPx * 0.56;
    const gradient = ctx.createRadialGradient(
      x + offsetX, y + offsetY, 0,
      x + offsetX, y + offsetY, rx
    );
    gradient.addColorStop(0, 'rgba(0,0,0,0.28)');
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.translate(x + offsetX, y + offsetY);
    ctx.scale(1.45, 0.3);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // `at` is in glyph cells and rows; a sprite is measured in pixels, so the
  // conversion happens here, once, on both axes.
  blitSprite(ctx, frame, at, worldWidth, cw, ch, haze) {
    if (!frame || !frame.width || !frame.height) return;
    const k = (worldWidth * at.scale) / frame.width;
    const cellW = k * cw, cellH = k * ch;
    const destW = frame.width * cellW;
    const destH = frame.height * cellH;
    if (destW < 2 || destH < 2) return;
    // The sprite is drawn one screen glyph per converted glyph: at the depth
    // the traveller walks at, a tree forty columns wide now carries forty
    // marks, so its own grid and the ground's agree instead of the sprite
    // being twice as coarse as the field under it.
    const cell = PerspectiveCanvas.CELL_LADDER.find(size => size >= cellW) ?? 16;
    // No backing behind the glyphs: a dark rectangle per occupied cell merges
    // into a solid box at this size and the silhouette — the one thing that
    // makes an ASCII sprite read as a shape — disappears inside it.
    const layer = this.layerFor(frame, cell, false);
    const alpha = clamp(1 - haze, 0.12, 1);
    if (alpha < 0.98) ctx.globalAlpha = alpha;
    // The layer is padded by a fraction of a cell so a glyph can overhang its
    // row; the blit has to cancel that padding on both axes or the sprite
    // walks off its own anchor.
    const left = at.x * cw - frame.anchor.x * cellW - layer.padX;
    const top = at.y * ch - frame.anchor.y * cellH - layer.padY;
    ctx.drawImage(layer.canvas, left, top, destW + layer.padX * 2, destH + layer.padY * 2);
    if (alpha < 0.98) ctx.globalAlpha = 1;
    return { left, top, destW, destH, k };
  }

  blitReflection(ctx, frame, at, worldWidth, cw, ch) {
    if (!frame || !frame.width || !frame.height) return;
    const k = (worldWidth * at.scale) / frame.width;
    const cellW = k * cw, cellH = k * ch;
    const destW = frame.width * cellW;
    const destH = frame.height * cellH;
    if (destW < 2 || destH < 2) return;
    const cell = PerspectiveCanvas.CELL_LADDER.find(size => size >= cellW) ?? 16;
    const layer = this.layerFor(frame, cell, false);
    const left = at.x * cw - frame.anchor.x * cellW - layer.padX;
    const top = at.y * ch - frame.anchor.y * cellH - layer.padY;
    ctx.save();
    ctx.globalAlpha = 0.2;
    ctx.translate(0, at.y * ch * 2 + ch * 0.32);
    ctx.scale(1, -0.68);
    ctx.drawImage(layer.canvas, left, top, destW + layer.padX * 2, destH + layer.padY * 2);
    ctx.restore();
  }

  drawPlacement(ctx, camera, item, cw, ch) {
    const asset = item.placement.asset;
    const worldWidth = ASSET_WIDTH[asset] ?? 1.2;
    const haze = clamp((item.depth - (this.viewDistance ?? 22) - 3) / 40, 0, 0.9);
    this.castShadow(ctx, item.at.x * cw, item.at.y * ch, worldWidth * item.at.scale * cw * 0.52);
    this.shadow(ctx, item.at.x * cw, item.at.y * ch, worldWidth * item.at.scale * cw * 0.42);
    // Real low-poly models converted to ASCII (Blender pipeline), not
    // realtime primitives. The converted frames are the source of truth.
    this.blitSprite(ctx, item.frame, item.at, worldWidth, cw, ch, haze);
  }

  drawHero(ctx, camera, item, cw, ch) {
    const frame = this.heroSprite(this.facing || 'down', this.pose || 0);
    const { area } = this.scene;
    const tx = Math.floor(item.x);
    const ty = Math.floor(item.y);
    const nearWater = [[tx + 1, ty], [tx - 1, ty], [tx, ty + 1], [tx, ty - 1]]
      .some(([x, y]) => materialFor(area, x, y) === 'water');
    if (nearWater) this.blitReflection(ctx, frame, item.at, 1.65, cw, ch);
    this.castShadow(ctx, item.at.x * cw, item.at.y * ch, item.at.scale * cw * 0.82);
    this.shadow(ctx, item.at.x * cw, item.at.y * ch, item.at.scale * cw * 0.76);
    // Real low-poly model converted to ASCII (Blender pipeline): the hero
    // frame from raster-hero.mjs, 4 directions, 3 walk poses. Width 2.2
    // (was 1.9) for a larger, more readable silhouette at the higher camera.
    const blit = this.blitSprite(ctx, frame, item.at, 2.2, cw, ch, 0);
    // Hair sway (Ansenjeo "Hair Physics Test"): a few glyphs above the head
    // lean with the gait, like the grass bending. The sway is a function of
    // gait phase only, so it does not reseed the sprite.
    if (blit && this.hairStyle && this.hairStyle !== 'hood') {
      const sway = Math.sin((this.gaitPhase || 0) * 0.02) * (this.hairStyle === 'long' ? 0.8 : 0.4);
      ctx.save();
      ctx.font = `600 ${Math.max(6, Math.round(this.fontSize * 0.7))}px Consolas, "Liberation Mono", monospace`;
      ctx.fillStyle = this.night ? 'rgba(226,207,160,0.9)' : 'rgba(52,44,34,0.9)';
      ctx.textAlign = 'center';
      const hx = item.at.x * cw + sway * this.fontSize * 0.3;
      const hy = blit.top + this.fontSize * 0.4;
      ctx.fillText(this.hairStyle === 'braided' ? '~~' : '~', hx, hy);
      ctx.restore();
    }
  }

  drawEntity(ctx, camera, item, cw, ch) {
    const entity = item.entity;
    if (entity.type === 'enemy') {
      // Real low-poly enemy models converted to ASCII (Blender pipeline).
      const frame = this.enemySprite(entity);
      if (frame) {
        const width = entity.boss ? 1.9 : entity.enemy === 'wolf' ? 1.15 : 1.05;
        this.castShadow(ctx, item.at.x * cw, item.at.y * ch, item.at.scale * cw * (entity.boss ? 0.84 : 0.56));
        this.shadow(ctx, item.at.x * cw, item.at.y * ch, item.at.scale * cw * (entity.boss ? 0.78 : 0.5));
        this.blitSprite(ctx, frame, item.at, width, cw, ch, 0);
        return;
      }
    }
    const art = NPC_ART[entity.type] || entity.art;
    const frame = art ? this.npcSprite(art) : null;
    if (frame) {
      this.shadow(ctx, item.at.x * cw, item.at.y * ch, item.at.scale * cw * 0.42);
      this.blitSprite(ctx, frame, item.at, 0.9, cw, ch, 0);
      return;
    }
    // Everything without a converted portrait keeps a mark that says what it
    // is, at the size the perspective gives it.
    const glyph = entity.type === 'enemy' ? '@'
      : entity.type === 'chest' ? 'o'
      : entity.type === 'door' ? '|'
      : entity.type === 'rift' || entity.type === 'portal' ? '&'
      : '*';
    const size = clamp(item.at.scale * 0.09, 0.6, 2.2);
    ctx.font = `700 ${Math.round(this.fontSize * size)}px Consolas, "Liberation Mono", monospace`;
    ctx.fillStyle = this.night ? 'rgb(240,215,154)' : 'rgb(52,44,34)';
    ctx.textAlign = 'center';
    ctx.fillText(glyph, item.at.x * cw, item.at.y * ch);
    ctx.textAlign = 'left';
  }

  drawLabels(ctx, camera) {
    const labels = this.scene.labels || [];
    if (!labels.length) return;
    const size = Math.round(clamp(this.fontSize * 0.65, 9, 14));
    ctx.font = `600 ${size}px "Trebuchet MS", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    for (const label of labels) {
      const projected = this.project(camera, label.x, label.y, 2.4);
      if (!projected) continue;
      const at = { x: projected.x * this.cells.cw, y: projected.y * this.cells.ch };
      if (at.x < 0 || at.x > this.width || at.y < size * 1.35 || at.y > this.height) continue;
      const width = ctx.measureText(label.text).width;
      at.x = clamp(at.x, width / 2 + 6, this.width - width / 2 - 6);
      at.y = Math.min(at.y, this.height - 5);
      ctx.fillStyle = 'rgba(4,8,9,0.72)';
      ctx.fillRect(at.x - width / 2 - 4, at.y - size, width + 8, size * 1.35);
      ctx.fillStyle = this.night ? 'rgba(226,207,160,0.94)' : 'rgba(38,32,24,0.92)';
      ctx.fillText(label.text, at.x, at.y);
    }
    ctx.textAlign = 'left';
  }

  // The moon is faked sky, not a world object. It is anchored to the camera
  // with only MOON_PARALLAX of the camera motion, so walking across the map
  // does not drag the disc across the frame. The water reflection below it
  // stays world-anchored (see groundTexture) — the column of light is a
  // property of the water, not of the traveller.
  moonScreenPos(camera) {
    const baseX = this.width * 0.72, baseY = this.height * 0.16;
    const camX = camera?.cam?.x ?? this.visualX ?? 0;
    const camY = camera?.cam?.y ?? this.visualY ?? 0;
    const driftX = (camX - (this.moonCamX ?? camX)) * MOON_PARALLAX * this.fontSize * 0.6;
    const driftY = (camY - (this.moonCamY ?? camY)) * MOON_PARALLAX * this.fontSize * 0.4;
    return { x: baseX + driftX, y: baseY + driftY };
  }

  paintMoon(ctx, camera, time) {
    if (!this.night) return;
    const pos = this.moonScreenPos(camera);
    const size = Math.max(10, this.fontSize * 1.1);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.font = `600 ${Math.round(size)}px Consolas, "Liberation Mono", monospace`;
    // Dithered disc: the reference moon is a stippled circle, not a solid
    // glyph. Two rings of dots give the disc without a filled tile.
    ctx.fillStyle = 'rgba(226,232,238,0.85)';
    ctx.fillText('o', pos.x, pos.y);
    ctx.fillStyle = 'rgba(178,196,204,0.55)';
    ctx.fillText('.', pos.x - size * 0.55, pos.y - size * 0.35);
    ctx.fillText('.', pos.x + size * 0.5, pos.y + size * 0.3);
    ctx.fillText('.', pos.x - size * 0.2, pos.y + size * 0.55);
    ctx.restore();
    this.moonCamX = camera?.cam?.x ?? this.visualX ?? 0;
    this.moonCamY = camera?.cam?.y ?? this.visualY ?? 0;
  }

  paintAtmosphere(ctx, time, camera) {
    const bands = this.night
      ? [
        { y: 0.14, alpha: 0.08, colour: '178,196,204' },
        { y: 0.27, alpha: 0.045, colour: '112,145,151' },
        { y: 0.39, alpha: 0.025, colour: '82,111,112' },
      ]
      : [
        { y: 0.16, alpha: 0.055, colour: '224,231,218' },
        { y: 0.30, alpha: 0.035, colour: '191,207,194' },
      ];
    // Sky parallax is camera-anchored with SKY_PARALLAX, not character-
    // anchored. The drift is a slow time drift plus a tiny camera offset so
    // the bands do not slide 1:1 with the traveller.
    const camX = camera?.cam?.x ?? this.visualX ?? 0;
    const camY = camera?.cam?.y ?? this.visualY ?? 0;
    const skyOffsetX = (camX - (this.skyCamX ?? camX)) * SKY_PARALLAX * this.fontSize * 0.5;
    const skyOffsetY = (camY - (this.skyCamY ?? camY)) * SKY_PARALLAX * this.fontSize * 0.3;
    ctx.save();
    ctx.textAlign = 'left';
    for (let band = 0; band < bands.length; band++) {
      const layer = bands[band];
      const drift = (time / (band === 0 ? 23000 : 17000) + band * 0.31) % 1;
      const y = this.height * layer.y + Math.sin(time / 4200 + band) * this.fontSize * 0.7 + skyOffsetY;
      ctx.font = `${Math.max(3, Math.round(this.fontSize * (0.52 - band * 0.06)))}px Consolas, "Liberation Mono", monospace`;
      ctx.fillStyle = `rgba(${layer.colour},${layer.alpha})`;
      for (let mote = 0; mote < 12 - band * 2; mote++) {
        const x = ((mote / 10 + drift + pointHash(mote, band, 181)) % 1) * this.width + skyOffsetX;
        const length = 2 + Math.floor(pointHash(mote, band, 193) * 5);
        ctx.fillText('~'.repeat(length), x, y + Math.sin(time / 1700 + mote) * this.fontSize * 0.18);
        if (band < 2 && mote % 2 === 0) {
          const cloudX = x + this.fontSize * 0.8;
          const cloudY = y - this.fontSize * (0.28 + pointHash(mote, band, 197) * 0.18);
          const cloud = pointHash(mote, band, 199) > 0.5 ? '..***..' : '.~..~.';
          ctx.fillText(cloud, cloudX, cloudY);
        }
      }
    }
    ctx.restore();
    this.skyCamX = camX;
    this.skyCamY = camY;
  }

  // ---- frame ------------------------------------------------------------

  paint(state = {}, visual = { x: 0, y: 0 }, time = 0, animate = true) {
    const ctx = this.ctx;
    if (!ctx) return { cameraMoving: false };
    const { cw, ch } = this.cells;
    // These are projection units, not a screen sampling lattice. Fractional
    // extents keep the follow point fixed while resizing or changing zoom.
    const cols = Math.max(8, this.width / cw);
    const rows = Math.max(6, this.height / ch);

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;

    this.visualX = visual?.x ?? 0;
    this.visualY = visual?.y ?? 0;
    this.facing = state?.facing || 'down';
    this.pose = visual?.pose || 0;
    this.gaitPhase = visual?.gaitPhase || 0;
    this.hairStyle = state?.hairStyle || this.hairStyle || 'hood';

    const camera = this.cameraFor(this.visualX, this.visualY, cols, rows);

    // The elevated view is filled by the terrain. Its colour is carried by
    // projected glyphs; a screen-cell wash and stars do not belong under it.
    ctx.fillStyle = this.night ? 'rgb(4,7,10)' : 'rgb(9,13,14)';
    ctx.fillRect(0, 0, this.width, this.height);
    const clock = animate ? time : 1200;
    this.paintWorldGround(ctx, camera, cw, ch, clock);
    this.paintMoon(ctx, camera, clock);
    this.paintAtmosphere(ctx, clock, camera);
    this.paintGroundMist(ctx, camera, clock);
    if (!globalThis.__vaeloriaGroundOnly) this.paintProps(ctx, camera, cw, ch);
    this.drawLabels(ctx, camera);

    const vignette = ctx.createRadialGradient(
      this.width / 2, this.height * 0.58, Math.min(this.width, this.height) * 0.42,
      this.width / 2, this.height * 0.58, Math.max(this.width, this.height) * 0.85);
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, this.night ? 'rgba(0,0,0,0.40)' : 'rgba(0,0,0,0.24)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, this.width, this.height);

    this.dirty = false;
    return { cameraMoving: false };
  }

  dispose() {
    this.scene = null;
    if (this.canvas) this.canvas.style.filter = '';
    this.frames.clear();
    this.layers.clear();
    this.groundTiles.clear();
    this.groundGlyphs.clear();
    for (const texture of this.groundTextures.values()) {
      texture.canvas.width = 0;
      if (texture.reflection) texture.reflection.width = 0;
    }
    this.groundTextures.clear();
    for (const atlas of this.groundAtlases) atlas.width = 0;
    this.groundAtlases.length = 0;
  }
}

const MATERIAL_OF = {
  grass: 0, foliage: 1, path: 2, stone: 3, wood: 4, roof: 5, water: 6, sand: 7,
  snow: 8, lava: 9, crystal: 10, floor: 11, marsh: 12, gold: 13, sign: 14, board: 15,
};
const MATERIALS_BY_INDEX = ['grass', 'foliage', 'path', 'stone', 'wood', 'roof', 'water', 'sand',
  'snow', 'lava', 'crystal', 'floor', 'marsh', 'gold', 'sign', 'board'];
