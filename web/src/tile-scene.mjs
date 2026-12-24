// Tile atlas: the readable projection of the authored world.
//
// The detailed study scenes draw eight by four glyphs per tile; at the size the
// game panel gives them every glyph lands under two pixels and the picture turns
// into visual snow. This projection keeps one authored tile per map cell, widens
// it to two characters so the cell stays roughly square, and paints terrain
// colour as a smooth field underneath. Structure stays exactly where the level
// designer put it; the atlas only adds texture to open ground.

import { WIDTH, HEIGHT } from './world.mjs';
import { INKS, hash, field } from './ascii-scene.mjs';

export const TILE_COLS = 2;
export const TILE_ROWS = 1;
export const TILE_WIDTH = WIDTH * TILE_COLS;
export const TILE_HEIGHT = HEIGHT * TILE_ROWS;

// Terrain ink per authored colour name.
export const TILE_INK = {
  grass: 1, path: 9, sand: 10, stone: 6, cobble: 5, slate: 23, roof: 8, wood: 8,
  water: 13, waterdeep: 12, shore: 15, gold: 20, moss: 17, ash: 23, flower: 24,
  leaflight: 2, leafshade: 4, leaf: 0, forestfloor: 16, stonefloor: 7, snow: 22,
  crystal: 29, lava: 26, marsh: 16, wetground: 16,
};

// Two-character stamps for open ground. They stay sparse so the smooth colour
// field carries the surface and the marks only suggest texture.
const OPEN = {
  grass: ['  ', " '", '  ', ' ,', '  ', ' .', '  ', ', ', '  ', "  '"],
  path: ['..', '. ', ' .', '..', '. ', ' .'],
  stone: ['==', '= ', ' =', '..'],
  cobble: ['oo', 'o.', '.o', ' o', 'o '],
  slate: ['--', ' -', '- '],
  moss: [' ,', ', ', " '", '  '],
  ash: ['..', '- ', ' .'],
  sand: ['..', ' .', '. '],
  snow: ["' ", " '", '  '],
  flower: ['* ', ' *', ' *', '* '],
  shore: ['..', ', ', ' ,'],
  forestfloor: ['..', ',,', ';;', ' .', ', '],
  stonefloor: ['..', '==', ' .'],
  gold: ['$$', '$ '],
  crystal: ['**', ' *'],
  lava: ['~~', '~-'],
  marsh: ['~~', '..', '~.'],
  wetground: ['..', ' .'],
};

const LETTER = /[A-Za-z]/;
const isWater = color => color === 'water' || color === 'waterdeep';

// Letters written straight into the level matrix are signage: they keep one
// character of breathing room instead of being doubled into blocks.
export function cellPair(area, tx, ty) {
  const color = area.colors[ty][tx] || 'grass';
  const authored = area.tiles[ty][tx] || ' ';
  const blocked = area.blocked[ty][tx];
  if (isWater(color)) return ['~', '~'];
  if (!blocked && LETTER.test(authored)) return [authored, ' '];
  if (blocked) {
    const glyph = authored === ' ' ? '#' : authored;
    return [glyph, glyph];
  }
  const table = OPEN[color] || OPEN.grass;
  // Two scales of variation: clearings stay empty, lush patches gather a second
  // mark, everything else keeps one sparse suggestion of texture.
  const coarse = field(tx, ty) + 0.55 * Math.sin(tx * 0.29 + ty * 0.19 + 1.7);
  const roll = hash(tx, ty);
  if (coarse < -0.95 && roll % 4 !== 0) return [' ', ' '];
  const stamp = table[roll % table.length];
  if (coarse > 0.9) return [stamp[0] === ' ' ? stamp[1] : stamp[0], stamp[1] === ' ' ? stamp[0] : stamp[1]];
  return [stamp[0], stamp[1]];
}

const rgbOf = ink => [1, 3, 5].map(i => parseInt(INKS[ink].slice(i, i + 2), 16));

// A label is already drawn into the level matrix when its letters appear in
// order along one row of tiles.
export function labelIsBaked(area, text) {
  const wanted = text.toUpperCase().replace(/[^A-Z]/g, '');
  if (!wanted) return true;
  for (let y = 0; y < HEIGHT; y++) {
    let found = '';
    for (let x = 0; x < WIDTH; x++) {
      const ch = (area.tiles[y][x] || '').toUpperCase();
      if (LETTER.test(ch)) found += ch;
    }
    if (found.includes(wanted)) return true;
  }
  return false;
}

export function buildTileScene(area, options = {}) {
  const glyphs = new Uint8Array(TILE_WIDTH * TILE_HEIGHT);
  const inks = new Uint8Array(TILE_WIDTH * TILE_HEIGHT);
  const water = new Uint8Array(TILE_WIDTH * TILE_HEIGHT);
  const ground = new Uint8ClampedArray(WIDTH * HEIGHT * 3);
  for (let ty = 0; ty < HEIGHT; ty++) {
    for (let tx = 0; tx < WIDTH; tx++) {
      const color = area.colors[ty][tx] || 'grass';
      const authored = area.tiles[ty][tx] || ' ';
      const pair = cellPair(area, tx, ty);
      const ink = !area.blocked[ty][tx] && LETTER.test(authored)
        ? 22
        : (TILE_INK[color] ?? 1);
      for (let c = 0; c < TILE_COLS; c++) {
        const index = ty * TILE_WIDTH + tx * TILE_COLS + c;
        glyphs[index] = pair[c].charCodeAt(0);
        inks[index] = ink;
        water[index] = isWater(color) ? 1 : 0;
      }
      // Smooth terrain field: one colour per tile, roads and water keep more of
      // their own hue than fields do.
      const base = rgbOf(TILE_INK[color] ?? 1);
      const road = color === 'path' || color === 'cobble' || color === 'stone' || color === 'stonefloor';
      const strength = road ? 0.38 : 0.28;
      // Slow waves group surfaces; the small hash grain keeps every tile its own
      // patch instead of one flat rectangle.
      const wobble = 0.92 + 0.08 * field(tx, ty) + 0.03 * ((hash(tx, ty) % 21) - 10) / 10;
      const g = (ty * WIDTH + tx) * 3;
      ground[g] = Math.min(255, base[0] * strength * wobble + 8);
      ground[g + 1] = Math.min(255, base[1] * strength * wobble + 10);
      ground[g + 2] = Math.min(255, base[2] * strength * wobble + 11);
    }
  }
  return {
    width: TILE_WIDTH,
    height: TILE_HEIGHT,
    glyphs,
    inks,
    water,
    ground,
    area,
    lights: options.lights || [],
    labels: options.labels || [],
  };
}
