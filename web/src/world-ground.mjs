// Persistent, jittered world samples. The camera only projects these points;
// it never chooses their position, glyph or random seed.
import { WIDTH, HEIGHT } from './world.mjs';
import { hash } from './ascii-scene.mjs';
import { CELLS_PER_TILE, RASTER_WIDTH, RASTER_HEIGHT, materialFor, noise } from './raster-scene.mjs';

export const GROUND_DENSITY = 12;
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
const random = (x, y, seed) => hash(x + seed * 31, y + seed * 57) / 4294967296;
// Per-material unique grids (Ansenjeo, DfKvDLGOzm4): "a dragon made entirely
// of scales, grass that always grows upward from the ground, tree bark —
// translate all of these into their own unique grid of symbols". Each
// material therefore owns its alphabet and its growth direction, not just
// its colour. Grass grows upward (| / \ '), scales overlap (# @ % 8),
// bark runs vertical (| : -), water runs horizontal (- ~ _ =).
const GLYPHS = {
  grass: '|/\\|/\\\'|', marsh: '|/\\;,\'|', foliage: '.:;*o',
  path: '.,\',:;', stone: '.:;_-=:', wood: ':|-=:', roof: '/\\_^:-',
  water: '--~_=', sand: '.,\'`:', snow: '.\'*,', lava: '-~=+',
  crystal: '/\\+*:', floor: '.:,;_', board: '-_:.,', gold: '+*:.', sign: ':',
};
// Scale grid for dragon/crystal-like surfaces: overlapping arcs, not strokes.
export const SCALE_GLYPHS = '#@%8';
export const BARK_GLYPHS = '|:=-';
export const GRASS_GLYPHS = '|/\\\'';
export const WATER_GLYPHS = '-~_=';
export function glyphsForMaterial(material) {
  if (material === 'crystal' || material === 'gold') return SCALE_GLYPHS;
  if (material === 'wood' || material === 'board') return BARK_GLYPHS;
  if (material === 'grass' || material === 'marsh') return GRASS_GLYPHS;
  if (material === 'water') return WATER_GLYPHS;
  return GLYPHS[material] || GLYPHS.path;
}

// Heights are stored at raster-cell centres. Interpolation prevents a mark
// from jumping between the two sides of a nearest-neighbour height step.
export function groundHeight(scene, x, y) {
  if (!scene.heights) return 0;
  const gx = clamp(x * CELLS_PER_TILE - 0.5, 0, RASTER_WIDTH - 1);
  const gy = clamp(y * CELLS_PER_TILE - 0.5, 0, RASTER_HEIGHT - 1);
  const ix = Math.floor(gx), iy = Math.floor(gy), fx = gx - ix, fy = gy - iy;
  const jx = Math.min(ix + 1, RASTER_WIDTH - 1), jy = Math.min(iy + 1, RASTER_HEIGHT - 1);
  const h = scene.heights;
  return ((h[iy * RASTER_WIDTH + ix] * (1 - fx) + h[iy * RASTER_WIDTH + jx] * fx) * (1 - fy)
    + (h[jy * RASTER_WIDTH + ix] * (1 - fx) + h[jy * RASTER_WIDTH + jx] * fx) * fy) / 255;
}

export function buildGroundTile(scene, tx, ty, { farMaterial = 'grass', heightScale = 1.9, lightAt = () => 0 } = {}) {
  const offMap = tx < 0 || ty < 0 || tx >= WIDTH || ty >= HEIGHT;
  const material = offMap ? farMaterial : materialFor(scene.area, tx, ty);
  const grass = material === 'grass' || material === 'marsh';
  const alphabet = glyphsForMaterial(material);
  const marks = [];
  for (let row = 0; row < GROUND_DENSITY; row++) {
    for (let col = 0; col < GROUND_DENSITY; col++) {
      const gx = tx * GROUND_DENSITY + col, gy = ty * GROUND_DENSITY + row;
      const a = random(gx, gy, 11), b = random(gx, gy, 23), c = random(gx, gy, 37);
      const x = tx + (col + 0.1 + a * 0.8) / GROUND_DENSITY;
      const y = ty + (row + 0.1 + b * 0.8) / GROUND_DENSITY;
      const z = offMap ? 0 : groundHeight(scene, x, y) * heightScale;
      const e = 0.125;
      const nx = offMap ? 0 : (groundHeight(scene, x - e, y) - groundHeight(scene, x + e, y)) * heightScale / (2 * e);
      const ny = offMap ? 0 : (groundHeight(scene, x, y - e) - groundHeight(scene, x, y + e)) * heightScale / (2 * e);
      const diffuse = Math.max(0, (nx * 0.42 - ny * 0.55 + 0.72) / Math.hypot(nx, ny, 1));
      const shade = 0.63 + 0.55 * diffuse;
      const stand = noise(x * 0.40, y * 0.40, 33);
      const grain = noise(x * 1.6, y * 1.6, 71);
      // Ansenjeo grass: dense, tall blades with wide value range — almost
      // black to bright tips — so the field reads as texture, not rain.
      // Tone lifted and spread: (0.55 + 1.6*c^0.6) gives p10 ~0.3, p90 ~2.0.
      let tone = grass ? (0.55 + 1.60 * c ** 0.6) * (0.72 + 0.70 * stand) * shade
        : (0.42 + 1.05 * c) * shade;
      if (material === 'stone' || material === 'roof') tone *= 0.85;
      if (material === 'water') tone = 0.35 + 0.75 * c;
      if (material === 'sand' || material === 'snow') tone *= 1.25;
      if (material === 'board' || material === 'floor') tone *= 1.25;
      const flower = material === 'grass' && c > 0.975 && stand > 0.30;
      let glyph = flower ? (a > 0.6 ? '*' : '.') : alphabet[Math.floor(c * alphabet.length)];
      // Mortar and board seams belong to the material, not to screen rows.
      if (material === 'stone' && Math.floor(y * 12) % 4 === 0) glyph = a > 0.3 ? '-' : ':';
      if (material === 'board' && Math.floor(y * 12) % 5 === 0) glyph = '-';
      marks.push({ x, y, z, material, grass, flower, glyph,
        tone: tone * (0.80 + 0.40 * grain),
        size: grass ? 0.26 + 0.11 * a : 0.20 + 0.03 * a,
        warm: lightAt(x, y), phase: a * Math.PI * 2, offMap });
    }
  }
  return marks;
}

// Bound the visible world at both the lowest and highest terrain levels.
// Padding also includes glyphs whose roots are just outside the viewport.
export function visibleGroundBounds(camera, heightScale = 1.9) {
  const xs = [], ys = [];
  for (const z of [0, heightScale]) {
    for (const sy of [-1, camera.rows + 1]) {
      for (const sx of [-1, camera.cols + 1]) {
        const ndcX = (sx - (camera.centerX ?? camera.cols / 2)) / camera.focal;
        const ndcY = (sy - (camera.centerY ?? camera.rows / 2)) / camera.focal;
        const dx = camera.f[0] + ndcX;
        const dy = camera.f[1] - camera.u[1] * ndcY;
        const dz = camera.f[2] - camera.u[2] * ndcY;
        if (dz >= -0.01) continue;
        const t = (z - camera.cam.z) / dz;
        xs.push(camera.cam.x + dx * t); ys.push(camera.cam.y + dy * t);
      }
    }
  }
  return {
    minX: Math.floor(Math.min(...xs)) - 1, maxX: Math.ceil(Math.max(...xs)) + 1,
    minY: Math.floor(Math.min(...ys)) - 1, maxY: Math.ceil(Math.max(...ys)) + 1,
  };
}
