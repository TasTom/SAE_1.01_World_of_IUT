// Raster scene: the authored world sampled at the resolution of the glyphs.
//
// The tile atlas gave one fixed glyph per authored tile, which cannot show grass
// blades, scales, shingles or ripples: those live *inside* a tile. This module
// keeps the same authored plan (65 x 27 tiles, unchanged) but expands it to a
// grid of 130 x 54 square cells and writes, for every cell, a material, a
// height, a texture tone and its own glyph. The painter then lights those cells.
//
// The look follows what the reference actually does: each material has its own
// grid of symbols, the glyph of a cell is chosen from a ramp by luminance, and
// the surface carries a real height field so lighting finds relief in it rather
// than a flat swatch of colour.

import { WIDTH, HEIGHT } from './world.mjs';
import { INKS, hash } from './ascii-scene.mjs';

// Four glyphs per authored tile. At two, a house was sixteen glyphs wide and no
// interior texture could be legible in it: the reference covers every surface
// with marks several glyphs deep, and that is a question of sampling, not of
// drawing. The plan stays 65 x 27 tiles; only the resolution of its sampling
// changes, so the world, the collision and the saves are untouched.
export const CELLS_PER_TILE = 4;
export const RASTER_WIDTH = WIDTH * CELLS_PER_TILE;
export const RASTER_HEIGHT = HEIGHT * CELLS_PER_TILE;

// Materials in draw order; the index is what the cell buffers store.
export const MATERIALS = [
  'grass', 'foliage', 'path', 'stone', 'wood', 'roof', 'water', 'sand',
  'snow', 'lava', 'crystal', 'floor', 'marsh', 'gold', 'sign', 'board',
];
const MAT = Object.fromEntries(MATERIALS.map((name, index) => [name, index]));

// Each material owns its glyph ramp, ordered from the darkest cell to the
// brightest one. A level is a *set* of glyphs: the cell keeps one of them, so a
// surface varies in orientation (blades lean, shingles tilt) while its
// brightness stays decided by the light.
export const RAMPS = {
  grass: [' ', "'", "',", "'/", '/,', '/', '|/', '/|', '|', '/\\|'],
  foliage: [' ', '.', ':;', ';*', '*o', 'o;', 'Oo', 'O%', '%#', '#@'],
  path: [' ', '.', '.,', ',;', "';", ":,'", ",'", "=,'", '=:'],
  stone: [' ', '.', ':', 'o:', 'o#', '#@', '%@', 'M@', '#%'],
  wood: [' ', '.', ':', '|:', '=:', 'H=', '#H', 'MH', '#M'],
  roof: [' ', '.', '^.', 'v^', '/^', '\\/', 'A/', 'W\\', 'AW'],
  water: [' ', '.', '-', '-.', '~', '~-', '=', '=~', '_'],
  sand: [' ', '.', ',', ":,", ".`", ":`", '~`', '~.'],
  snow: [' ', '.', "'", "'.", "*'", "*:", '*o'],
  lava: [' ', '.', '-', '~-', '~', '=', '=%', '%@', '@'],
  // Glass breaks light along edges, not in rings: `o` and `O` turned every
  // crystal façade into a grid of lit circles, which reads as a screen of lamps.
  crystal: [' ', '.', '+', '*+', '/\\', '#/', '%#'],
  floor: [' ', '.', ':', ':;', '=:', 'o=', 'o'],
  // Boards are the quietest floor in the game: a seam line, a grain mark, and
  // open wood between them. The gravel ramp turned every inn into a road.
  board: [' ', '.', ':', ',', '-', '=-', '_=', '='],
  marsh: [' ', '.', ',', ';', '~;', '~', '=~'],
  gold: [' ', '.', '=', '+', '*+', '*', '#+'],
  sign: [' '],
};

// Base ink per material, taken from the shared palette so the game keeps its
// colours. `wood` doubles for walls because they are drawn with planks.
const INK_OF = {
  // Stone is the brightest built surface in the reference: pale, slightly cold,
  // and clearly lighter than the meadow. Index 23 read as mud next to the grass.
  // A track is earth, not sand: at ink 9 the marks came out the brightest thing
  // in the village, and the plaza out-shone the houses around it. Ink 8 is the
  // same family one step down, which leaves the road reading as ground.
  grass: 0, foliage: 16, path: 8, stone: 12, wood: 8, roof: 12, water: 13,
  sand: 10, snow: 22, lava: 26, crystal: 29, floor: 6, marsh: 16, gold: 20,
  sign: 21, board: 8,
};

// Ground wash ink: the quiet colour that sits *under* the glyphs. The reference
// never leaves the space between marks black, it fills it with a very dark
// version of the surface colour, which is what gives the frame its depth.
const GROUND_INK = {
  // Open grass sits *on* the lit meadow, not in a black hole: the reference
  // keeps a real green between its blades, and a black underlayer turns every
  // stem into a white streak of rain.
  // Stone and roof keep a *dark* wash. It was drawn at ink 23, a pale grey, and
  // that flat pale panel is what made every building read as a lit rectangle
  // rather than as a mass: the glyphs sat on a light ground, so the wall showed
  // as a sheet with marks on it. The wash is the shadow side of the material;
  // the pale ink belongs to the glyphs and to the faces the light reaches.
  grass: 0, foliage: 4, path: 4, stone: 4, wood: 4, roof: 4, water: 13,
  // A desert and a snowfield are made of light, and the wash is half the frame.
  // The dark brown and the sage grey they used to take turned the sand into mud
  // and the snow into wet slate, so each now keeps an ink of its own brightness:
  // the marks on top are only the crests and the drifts.
  sand: 10, snow: 33, lava: 26, crystal: 29, floor: 23, marsh: 4, gold: 9,
  sign: 9, board: 8,
};

// Height above the ground, in cell units, before the within-material relief is
// added on top.
const HEIGHT_OF = {
  grass: 0.10, foliage: 0.62, path: 0.16, stone: 0.70, wood: 0.66, roof: 0.78,
  water: 0.02, sand: 0.08, snow: 0.12, lava: 0.03, crystal: 0.30, floor: 0.14,
  marsh: 0.09, gold: 0.20, sign: 0.30, board: 0.12,
};

// How far a structure stands out of the plan, in tenths of a cell. The map is
// still seen from above, but a wall, a roof or a tree now occupies vertical
// screen space instead of being a flat swatch: that lift is what turns the
// plan into the 3/4 view the reference is filmed in.
// How far a structure rises, in tenths of a cell. The plan is still read from
// above, so the roof keeps the depth of its footprint and the wall adds to it:
// a tall lift turns a cottage into a tower of stripes, a short one leaves the
// roof as the larger face, which is how the reference's 3/4 village reads.
// Heights are in tenths of a *cell*, and a cell is now a quarter of a tile
// instead of a half, so every lift is doubled to keep the same height in the
// world. A roof still stands a tile and a half over its footprint.
const LIFT_OF = {
  roof: 60, stone: 54, wood: 48, foliage: 32, crystal: 40, gold: 20,
  floor: 0, sign: 0, grass: 0, path: 0, water: 0, sand: 0, snow: 0,
  lava: 0, marsh: 0, board: 0,
};

const LETTER = /[A-Za-z]/;

// Smooth value noise: bilinear interpolation of the hash lattice. Three octaves
// of this, at cell frequency, are what turn a flat surface into grain.
const lattice = (x, y) => hash(x & 0xffff, y & 0xffff) / 4294967296;
export function noise(x, y, seed = 0) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = lattice(ix + seed * 31, iy + seed * 57);
  const b = lattice(ix + 1 + seed * 31, iy + seed * 57);
  const c = lattice(ix + seed * 31, iy + 1 + seed * 57);
  const d = lattice(ix + 1 + seed * 31, iy + 1 + seed * 57);
  return (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
}
const grain = (x, y) => 0.55 * noise(x * 0.9, y * 0.9, 1) + 0.3 * noise(x * 2.1, y * 2.1, 2) + 0.15 * noise(x * 4.3, y * 4.3, 3);

// A material is chosen from the authored colour first, then from the character
// the level designer wrote. Letters and doors are signage and keep their shape.
export function materialFor(area, tx, ty) {
  const color = area.colors[ty]?.[tx] || 'grass';
  const blocked = !!area.blocked[ty]?.[tx];
  if (color === 'roof') return 'roof';
  if (color === 'water' || color === 'waterdeep') return 'water';
  if (color === 'leaf' || color === 'leafshade' || color === 'leaflight') return 'foliage';
  if (color === 'lava') return 'lava';
  if (color === 'crystal') return 'crystal';
  if (color === 'gold') return 'gold';
  if (color === 'sand' || color === 'shore') return 'sand';
  if (color === 'snow' || color === 'snowground') return 'snow';
  if (color === 'marsh' || color === 'wetground' || color === 'forestfloor' || color === 'marshfloor') return 'marsh';
  if (color === 'ash' || color === 'rockfloor') return 'stone';
  if (color === 'path') return 'path';
  // Cobbles are laid stone, not earth. Folded into the dirt ramp they turned
  // every village square into a brown field and left the one built surface of
  // the map darker than the meadow around it, which is the reverse of the
  // reference, where the paving is the palest thing in frame.
  if (color === 'cobble') return 'stone';
  if (color === 'wood' || color === 'plank' || color === 'copper') {
    if (blocked) return 'wood';
    return color === 'plank' ? 'board' : 'path';
  }
  if (color === 'stone' || color === 'stonefloor' || color === 'slate' || color === 'moss') return 'stone';
  if (color === 'flagstone') return 'floor';
  if (color === 'flower') return 'grass';
  if (blocked) return 'stone';
  return 'grass';
}

// Height inside a material. This is the "normal map": the ground rolls, grass
// grows in tufts, a crown bulges, a roof holds a ridge, so the light produces
// actual relief instead of a flat painted swatch.
function reliefFor(material, gx, gy, tx, ty) {
  // Slow undulation shared by every open surface.
  const roll = 0.07 * (noise(gx * 0.09, gy * 0.09, 7) - 0.5) + 0.03 * (noise(gx * 0.31, gy * 0.31, 17) - 0.5);
  switch (material) {
    case 'grass': {
      // Tufts: a slow field decides where the grass stands tall.
      const tuft = noise(gx * 0.33, gy * 0.33, 5);
      const stem = (hash(gx, gy >> 1) % 100) / 100;
      return HEIGHT_OF.grass + roll + 0.22 * tuft + 0.07 * stem;
    }
    case 'foliage': {
      const lump = noise(gx * 0.55, gy * 0.55, 6);
      return 0.48 + 0.34 * lump + roll * 0.5;
    }
    case 'path':
      return HEIGHT_OF.path + roll;
    case 'stone':
      return HEIGHT_OF.stone + roll * 0.4 + 0.03 * grain(gx, gy);
    case 'wood':
      return HEIGHT_OF.wood + roll * 0.2 + 0.03 * grain(gx * 2, gy * 2);
    case 'roof': {
      // A gable: the ridge runs along the middle of the three authored roof
      // rows, so each house catches light on its two slopes.
      const band = gy % 6;
      const profile = 1 - Math.abs(band - 2.5) / 2.5;
      return 0.58 + 0.24 * profile + 0.03 * grain(gx, gy);
    }
    case 'water':
      return HEIGHT_OF.water + 0.02 * noise(gx * 0.4, gy * 0.9, 8);
    case 'snow':
      return HEIGHT_OF.snow + roll * 1.4;
    case 'sand':
      return HEIGHT_OF.sand + roll * 1.2;
    case 'marsh':
      return HEIGHT_OF.marsh + roll * 1.1;
    default:
      return HEIGHT_OF[material] + roll * 0.6;
  }
}

// The tone decides how bright a cell is painted. The pattern decides *which*
// glyph it carries: blades stand in strokes, bricks follow a bond, planks keep
// their seams. Patterns are explicit because a ramp alone alternates glyphs
// inside a brightness band and turns a field into a hatch.
function patternFor(material, gx, gy, tx, ty, area) {
  switch (material) {
    case 'grass': {
      // The reference meadow is a dense grain, not a scatter of weeds: nearly
      // every cell carries a mark, and the field reads as texture rather than
      // as rain. Two things keep a filled field from becoming a carpet — every
      // mark is one of the smallest glyphs there are, and each one takes its
      // own tone, so the eye reads height and light instead of a lattice.
      const clump = noise(gx * 0.21, gy * 0.23, 71);   // thick and thin patches
      const blade = noise(gx * 1.15, gy * 0.78, 91);   // height inside a clump
      const wind = noise(gx * 0.05, gy * 0.05, 61);    // direction field
      const lean = wind > 0.62 ? 2 : wind < 0.38 ? 1 : 0;
      const h = hash(gx * 7 + 3, gy * 5 + 11) % 100;
      // A rare head of white flower breaks the field, the way the reference
      // scatters daisies through its grass.
      if (h === 0 && hash(gx * 3, gy * 5) % 2 === 0) return { ch: '*', head: 1, tone: 238 };
      // A tuft is a short stroke, not a stem. A `|` in a column of cells reads
      // as falling rain once the camera is this close, and jittered across the
      // rows it draws the diagonal trails that made the meadow look wet. Only
      // the tallest blades stand, and the wind bends those.
      if (blade > 0.72 && h < 16) {
        const tip = lean === 0 ? "'" : lean === 1 ? '/' : '\\';
        return { ch: tip, tone: 150 + 70 * blade, lean };
      }
      // The body of the field is dark. Every mark at the middle of the tone
      // range turned the meadow into a sheet of bright punctuation: in the
      // reference the grain is almost black and only the tallest blades lift
      // into the light, which is what makes the moonlit field read as depth.
      if (h < 30) return { ch: h & 1 ? '`' : "'", tone: 78 + 50 * blade + 18 * clump };
      if (h < 56) return { ch: h & 1 ? ':' : ';', tone: 48 + 36 * blade };
      if (h < 82) return { ch: h & 1 ? ',' : '.', tone: 26 + 30 * clump };
      return { ch: h & 1 ? '.' : ',', tone: 16 + 24 * clump };
    }
    case 'roof': {
      // A roof is a mass of shingles, read as a value, not as courses of
      // dashes. Wide `-` seams turned every roof into a ruled page — the most
      // obvious "drawn with characters" tell on the whole map. The shingle is
      // now a smooth two-octave noise, dense and low in contrast, so the roof
      // reads as one dark plane catching the sky with a few lit scales on it.
      const shingle = noise(gx * 1.10, gy * 1.90, 21);
      const slope = noise(gx * 0.30, gy * 0.90, 27);
      const fleck = hash(gx * 5, gy * 7) % 100;
      const v = 0.62 * shingle + 0.38 * slope;
      const ch = v > 0.72 ? '"' : v > 0.56 ? ':' : v > 0.42 ? '.' : v > 0.30 ? ',' : "'";
      return { ch, tone: 88 + 66 * v + (fleck < 6 ? 40 : 0) };
    }
    case 'wood': {
      // Vertical planks with a seam every three cells and a grain line.
      const seam = gx % 3 === 0;
      return { ch: seam ? '|' : gy % 2 === 0 ? '=' : '-', tone: seam ? 168 : 120 + 30 * noise(gx * 0.3, gy * 1.7, 13) };
    }
    case 'stone': {
      if (area.blocked[ty]?.[tx]) {
        // Walls keep the running bond: it is what says "masonry" when the cap is
        // seen from above, and under a dim cap it reads as texture instead of
        // shouting. The blocks are dressed in small marks rather than in `#`:
        // a hash in every cell turned a façade into a page of text, which is
        // exactly the "built out of cells" look this pass removes.
        const row = Math.floor(gy / 2);
        const course = gy % 2 === 0;
        const joint = (gx + (row % 2) * 2) % 4 === 0;
        const fleck = hash(gx * 3, gy * 7) % 100;
        if (course) return { ch: '-', tone: 96 };
        if (joint) return { ch: '|', tone: 84 };
        return { ch: fleck < 46 ? ':' : fleck < 80 ? '"' : "'", tone: 112 + ((fleck % 40) / 40) * 38 };
      }
      // Open paving is seen from above, so it shows its joints, not its courses.
      // A hash on every third cell turned a whole town square into a halftone
      // screen; the joints now stagger per course the way real slabs are laid,
      // and the face of a slab carries a fine grain rather than a void, so the
      // square stays covered the way the reference covers every surface.
      const fleck = hash(gx * 7, gy * 3) % 100;
      const course = Math.floor(gy / 4);
      const seamY = gy % 4 === 0;
      const seamX = (gx + (hash(course, 17) % 4)) % 7 === 0;
      if (seamY || seamX) return fleck < 78 ? { ch: '-', tone: 120 } : { ch: ':', tone: 104 };
      const chip = noise(gx * 0.7, gy * 0.7, 31);
      if (chip > 0.84 && fleck < 50) return { ch: fleck < 25 ? '#' : '%', tone: 158 };
      if (fleck < 26) return { ch: fleck & 1 ? '.' : ',', tone: 104 + 30 * chip };
      if (fleck < 54) return { ch: fleck & 1 ? ':' : ';', tone: 92 + 26 * chip };
      return { ch: fleck & 1 ? ',' : '.', tone: 84 + 24 * chip };
    }
    case 'foliage': {
      // A canopy is a mass of leaves, not a carpet of rings. One octave at cell
      // scale put the same `o` in every cell, so the wood read as a field of
      // bubbles. Two octaves make crowns the size of a tree: the leaves fill a
      // crown and the shadow between crowns is left open, which is what gives
      // the mass its volume and its gaps.
      const crown = noise(gx * 0.22, gy * 0.26, 6);
      const leaf = noise(gx * 0.90, gy * 1.10, 9);
      const gap = noise(gx * 0.13, gy * 0.15, 33);
      if (gap < 0.20) return { ch: ' ', tone: 42 };
      const v = 0.62 * crown + 0.38 * leaf;
      const ch = v > 0.74 ? '%' : v > 0.64 ? '&' : v > 0.55 ? '*'
        : v > 0.45 ? 'o' : v > 0.35 ? ';' : v > 0.27 ? ':' : '.';
      return { ch, tone: 58 + 178 * v };
    }
    case 'path': {
      // Trodden earth: grit, not a dotted border. The reference keeps its
      // ground covered edge to edge, and what stops that from becoming a carpet
      // is that every mark is a fleck — a period, a comma, a tick — and every
      // fleck takes its own tone, in a wide range. A road is dark where it is
      // worn and bright where a stone catches the light.
      const worn = noise(gx * 0.4, gy * 0.8, 12);
      const grit = noise(gx * 1.7, gy * 2.1, 47);
      const fleck = hash(gx * 13, gy * 5) % 100;
      if (fleck < 1) return { ch: '*', tone: 150 };
      if (fleck < 6) return { ch: ':', tone: 104 };
      // The grain of a road is *dark*: the marks sit below the wash, so the
      // track reads as pressed earth and the bright specks are only the stones
      // that catch the light. Bright commas across the surface is what turned
      // the plaza into a carpet at this zoom.
      if (fleck < 38) return { ch: fleck & 1 ? '.' : ',', tone: 78 + 30 * grit };
      if (fleck < 72) return { ch: fleck & 1 ? '`' : "'", tone: 58 + 26 * worn };
      if (fleck < 92) return { ch: fleck & 1 ? '.' : ',', tone: 44 + 20 * grit };
      return { ch: ' ', tone: 46 + 16 * grit };
    }
    case 'water': return { ch: 0, tone: 66 + 72 * noise(gx * 0.18, gy * 0.7, 14) };
    case 'sand': {
      // A dune is a slope with a crest, and at glyph size that is the only thing
      // worth drawing. A tone-driven ramp put a mark in every cell, so a column
      // of `:` ran from the top of the map to the bottom and the desert read as
      // rain. The material carries its own motifs instead: long crest lines that
      // follow a slow wave, thin wind ripples on the slopes, and open sand
      // between them where the wash alone holds the colour.
      const dune = noise(gx * 0.05, gy * 0.03, 23);
      const crest = Math.sin(gy * 0.40 + dune * 5.0);
      const ripple = Math.sin(gy * 2.10 + gx * 0.18 + dune * 9.0);
      const fleck = hash(gx * 5, gy * 3) % 100;
      if (crest > 0.88 && fleck > 30) return { ch: fleck > 62 ? '~' : '-', tone: 148 + (fleck % 62) };
      if (ripple > 0.86) return { ch: fleck & 1 ? "'" : '`', tone: 118 + (fleck % 44) };
      if (fleck < 1) return { ch: '*', tone: 232 };
      // Between the crests a dune is still sand to the horizon, not a blank
      // sheet: fine grain, densely laid, all of it subtle so the crests stay
      // the only lines the eye picks out.
      if (fleck < 32) return { ch: fleck & 1 ? '.' : ',', tone: 136 + (fleck % 40) };
      if (fleck < 60) return { ch: fleck & 1 ? '`' : "'", tone: 108 + (fleck % 36) };
      if (fleck < 84) return { ch: fleck & 1 ? '.' : ':', tone: 92 + (fleck % 32) };
      return { ch: ',', tone: 86 + (fleck % 26) };
    }
    case 'snow': {
      // Snow is the quietest surface in the game, and it was the noisiest: a
      // mark in every cell turned the field into gravel. A drift has a soft
      // lip, a crust catches a few sparks, and between them the wash is the
      // snow, because lit snow is a value, not a texture.
      const drift = noise(gx * 0.07, gy * 0.05, 41);
      const crust = noise(gx * 1.6, gy * 1.9, 51);
      const crest = Math.sin(gy * 0.35 + gx * 0.10 + drift * 5.0);
      const fleck = hash(gx * 7, gy * 5) % 100;
      if (crest > 0.93 && fleck > 38) return { ch: fleck & 1 ? '~' : '-', tone: 198 };
      if (fleck < 2) return { ch: '*', tone: 246 };
      // A field of snow is a value, but it is not a void: the reference covers
      // it in the finest grain there is, at the white end, so the sheet reads
      // as a surface catching the sky instead of as empty paper.
      if (fleck < 34) return { ch: fleck & 1 ? '.' : ':', tone: 186 + (fleck % 40) };
      if (fleck < 66) return { ch: fleck & 1 ? "'" : '`', tone: 160 + (fleck % 38) };
      if (fleck < 90) return { ch: fleck & 1 ? '.' : ',', tone: 140 + (fleck % 30) };
      return { ch: '.', tone: 132 + 26 * crust };
    }
    case 'lava': return { ch: 0, tone: 108 + 120 * noise(gx * 0.4, gy * 0.4, 15) };
    case 'crystal': return { ch: 0, tone: 96 + 118 * grain(gx, gy) };
    case 'board': {
      // Boards run east-west, so the seams are horizontal. An inn floor has to
      // read as a floor underfoot, which it did not: a seam and a rare fleck
      // left the boards as one brown sheet with furniture floating on it. The
      // grain is now dense and low in contrast — a sawn surface, not a void —
      // and the furniture, the fire and the people still carry the picture.
      const seam = gy % 4 === 0;
      const grain = noise(gx * 1.8, gy * 0.55, 29);
      const fleck = hash(gx * 3, gy * 7) % 100;
      if (seam) return { ch: '-', tone: 96 + (fleck % 26) };
      if (fleck < 6) return { ch: '=', tone: 128 };
      if (fleck < 30) return { ch: fleck & 1 ? '.' : ':', tone: 74 + 34 * grain };
      if (fleck < 62) return { ch: fleck & 1 ? ',' : '.', tone: 58 + 28 * grain };
      if (fleck < 86) return { ch: fleck & 1 ? ':' : ';', tone: 46 + 24 * grain };
      return { ch: ' ', tone: 52 + 18 * grain };
    }
    case 'floor': {
      const seamX = gx % 4 === 0, seamY = gy % 4 === 0;
      return { ch: seamX ? '|' : seamY ? '-' : hash(gx, gy) % 7 === 0 ? ',' : '.', tone: seamX || seamY ? 96 : 74 + 40 * grain(gx, gy) };
    }
    case 'marsh': {
      // A bog is dark wet ground with tussocks standing out of it, and the
      // wood floor in this game is mostly marsh. A mark in every cell turned
      // that floor into a dotted carpet that read as gravel from a distance —
      // the same fault the sand and the snow had. The tussocks clump, the wet
      // ground between them is left open, and the pools keep a rare glint.
      const tussock = noise(gx * 0.24, gy * 0.28, 16);
      const wet = noise(gx * 1.4, gy * 1.7, 55);
      const pool = noise(gx * 0.11, gy * 0.13, 23);
      if (pool < 0.30) {
        const glint = hash(gx * 3, gy * 7) % 23;
        return { ch: glint === 0 ? '~' : ' ', tone: 58 + (hash(gx, gy) % 26) };
      }
      // A bog still has to be covered: reeds and moss, at the smallest sizes,
      // with the lit tips of the tussocks above the dark wet ground.
      const fleck = hash(gx * 11, gy * 7) % 100;
      if (tussock < 0.44) {
        if (fleck < 40) return { ch: fleck & 1 ? '.' : ',', tone: 44 + 26 * wet };
        return { ch: ' ', tone: 70 };
      }
      if (tussock > 0.70 && fleck < 46) return { ch: fleck & 1 ? '"' : ';', tone: 96 + 82 * (tussock - 0.44) };
      const ch = fleck < 34 ? '.' : fleck < 62 ? ',' : fleck < 80 ? ';' : ':';
      return { ch, tone: 62 + 88 * (tussock - 0.44) };
    }
    case 'gold': return { ch: hash(gx, gy) % 3 ? '+' : '*', tone: 110 + 90 * grain(gx, gy) };
    default: return { ch: 0, tone: 80 + 80 * grain(gx, gy) };
  }
}

const rgbOf = ink => [1, 3, 5].map(i => parseInt((INKS[ink] || '#647f57').slice(i, i + 2), 16));

export function buildRasterScene(area, options = {}) {
  const cells = RASTER_WIDTH * RASTER_HEIGHT;
  const material = new Uint8Array(cells);
  const tone = new Uint8Array(cells);
  const heights = new Uint8Array(cells);
  const glyph = new Uint8Array(cells);
  const pattern = new Uint8Array(cells);
  const water = new Uint8Array(cells);
  const shore = new Uint8Array(cells);
  const lean = new Uint8Array(cells);
  const lift = new Uint8Array(cells);
  const base = new Uint8Array(cells * 3);
  const ground = new Uint8Array(WIDTH * HEIGHT * 3);

  // Ground wash, one colour per authored tile.
  for (let ty = 0; ty < HEIGHT; ty++) {
    for (let tx = 0; tx < WIDTH; tx++) {
      const name = materialFor(area, tx, ty);
      const [r, g, b] = rgbOf(GROUND_INK[name] ?? 4);
      const dim = 0.62 + 0.28 * ((hash(tx * 5, ty * 3) % 100) / 100);
      const p = (ty * WIDTH + tx) * 3;
      ground[p] = r * dim;
      ground[p + 1] = g * dim;
      ground[p + 2] = b * dim;
    }
  }

  for (let gy = 0; gy < RASTER_HEIGHT; gy++) {
    for (let gx = 0; gx < RASTER_WIDTH; gx++) {
      const index = gy * RASTER_WIDTH + gx;
      const tx = (gx / CELLS_PER_TILE) | 0, ty = (gy / CELLS_PER_TILE) | 0;
      const authored = area.tiles[ty]?.[tx] ?? ' ';
      const materialName = materialFor(area, tx, ty);
      material[index] = MAT[materialName];
      water[index] = materialName === 'water' ? 1 : 0;
      heights[index] = Math.round(Math.max(0, Math.min(1, reliefFor(materialName, gx, gy, tx, ty))) * 255);

      const border = ty === 0 || ty === HEIGHT - 1 || tx === 0 || tx === WIDTH - 1;
      if (border) {
        // The frame of the plan keeps its own line, so the map has a clear edge.
        glyph[index] = authored.charCodeAt(0) === 43 || authored === '-' || authored === '|' ? authored.charCodeAt(0) : 45;
        tone[index] = 172;
      } else if (LETTER.test(authored) && !area.blocked[ty]?.[tx]) {
        // Signage keeps its own letter, drawn in the upper-left cell of the tile
        // so the word written into the plan stays readable.
        if (gx % CELLS_PER_TILE === 0 && gy % CELLS_PER_TILE === 0) {
          material[index] = MAT.sign;
          glyph[index] = authored.charCodeAt(0);
        } else {
          glyph[index] = 32;
        }
        tone[index] = 210;
      } else if (authored === '[' || authored === ']') {
        // A door stays a door: the plan marks it, and the traveller walks to it.
        glyph[index] = authored.charCodeAt(0);
        tone[index] = 196;
      } else if ((authored === '+' || authored === '|' || authored === '-')
        && !area.blocked[ty]?.[tx]) {
        // Box-drawing characters that sit on *open* ground are real features —
        // a fence, a rail, the lip of a channel. On a blocked tile they are
        // only the ASCII scaffolding the plan was drawn with, and printing them
        // made every house read as a text box: `+---+` across the roof, `|` down
        // the corners. There the material paints the surface and the oblique
        // projection gives the volume.
        glyph[index] = authored.charCodeAt(0);
        tone[index] = 190;
      } else {
        const marks = patternFor(materialName, gx, gy, tx, ty, area);
        tone[index] = Math.max(0, Math.min(255, marks.tone));
        if (marks.ch) pattern[index] = marks.ch.charCodeAt(0);
        if (marks.lean) lean[index] = marks.lean;
      }

      // Structures stand up out of the plan. A roof, a wall, a tree or a crystal
      // gets a real height in cells, with a little wobble so a row of houses is
      // not one extruded block.
      const structural = !border && (
        materialName === 'roof' || materialName === 'foliage'
        || materialName === 'crystal' || materialName === 'gold'
        || (!!area.blocked[ty]?.[tx] && (materialName === 'stone' || materialName === 'wood')));
      if (structural) {
        let rise = LIFT_OF[materialName];
        if (materialName === 'foliage') {
          // A wood is a crowd of crowns at different heights, not one mat. The
          // lift follows the same crown field the glyphs use, so a tree stands
          // above its neighbour, and the shadow between crowns is left at
          // ground level: that gap is what lets the eye separate the trees.
          if (pattern[index] === 32) {
            rise = 0;
          } else {
            rise = 24 + Math.round(28 * noise(gx * 0.22, gy * 0.26, 6));
          }
        }
        if (rise > 0) {
          const wobble = (hash(tx * 3 + 1, ty * 7 + 5) % 5) - 2;
          lift[index] = Math.max(10, rise + wobble);
        }
      }

      const [r, g, b] = rgbOf(INK_OF[materialName] ?? 1);
      // Per-cell colour jitter: a surface must not read as one flat wash.
      const jitter = 0.82 + 0.36 * ((hash(gx, gy) % 100) / 100);
      const p = index * 3;
      base[p] = Math.min(255, r * jitter);
      base[p + 1] = Math.min(255, g * jitter);
      base[p + 2] = Math.min(255, b * jitter);
    }
  }

  // Shoreline: a water cell that touches land keeps a bright rim, the way the
  // reference draws the edge of every coast and pool.
  const at = (x, y) => (x < 0 || y < 0 || x >= RASTER_WIDTH || y >= RASTER_HEIGHT ? 1 : water[y * RASTER_WIDTH + x]);
  for (let gy = 0; gy < RASTER_HEIGHT; gy++) {
    for (let gx = 0; gx < RASTER_WIDTH; gx++) {
      const index = gy * RASTER_WIDTH + gx;
      if (!water[index]) continue;
      if (at(gx - 1, gy) && at(gx + 1, gy) && at(gx, gy - 1) && at(gx, gy + 1)) continue;
      shore[index] = 1;
      pattern[index] = (hash(gx, gy) % 3 ? '~' : '"').charCodeAt(0);
      tone[index] = 232;
    }
  }

  // Ground wash at cell resolution. One colour per authored tile, blurred up to
  // the screen, turned every material boundary into a soft stain: the paving,
  // the lawn and the path bled into each other. A cell-sized wash keeps the
  // edges crisp, and the cells that sit in the lee of something tall lose a
  // little sky, which is the contact shadow that grounds a wall on its lawn.
  const groundCell = new Uint8Array(cells * 3);
  const heightAtClamped = (x, y) => heights[
    Math.max(0, Math.min(RASTER_HEIGHT - 1, y)) * RASTER_WIDTH +
    Math.max(0, Math.min(RASTER_WIDTH - 1, x))];
  for (let gy = 0; gy < RASTER_HEIGHT; gy++) {
    for (let gx = 0; gx < RASTER_WIDTH; gx++) {
      const index = gy * RASTER_WIDTH + gx;
      const materialName = MATERIALS[material[index]] || 'grass';
      const [r, g, b] = rgbOf(GROUND_INK[materialName] ?? 4);
      // Earth is gravel, not paint. A single low-frequency grain turned the
      // village plaza into a flat brown sheet at the closest zoom, so trodden
      // ground gets a wide, per-cell scatter instead — the wash itself carries
      // the grit when the marks above it are too small to read.
      const gravel = materialName === 'path' || materialName === 'floor';
      const grain = gravel
        ? 0.60 + 0.66 * ((hash(gx * 7, gy * 11) % 100) / 100)
        : 0.88 + 0.24 * ((hash(gx * 7, gy * 11) % 100) / 100);
      // A meadow is not one value: slow patches of shadow and of lit grass run
      // across it. Without this the field stays a flat green sheet and no amount
      // of blade detail rescues it.
      const open = materialName === 'grass' || materialName === 'marsh';
      const meadow = open ? 0.58 + 0.88 * noise(gx * 0.17, gy * 0.17, 33) : 1;
      // A dune field is lit on the crest and shadowed in the trough. Without
      // that slow variation the sand stays one flat sheet between rare ripples,
      // which is what made the desert read as a single wall of marks.
      const dunes = materialName === 'sand'
        ? 0.74 + 0.60 * noise(gx * 0.055, gy * 0.04, 37) : 1;
      // Snow drifts the same way, but with a wider, softer swing: a lit lip and
      // a blue shadow are what make a flat white field read as a landscape.
      const driftShade = materialName === 'snow'
        ? 0.72 + 0.52 * noise(gx * 0.06, gy * 0.045, 43) : 1;
      const h = heights[index];
      let above = 0;
      for (let d = 1; d <= 2; d++) {
        above = Math.max(above,
          heightAtClamped(gx - d, gy) - h,
          heightAtClamped(gx + d, gy) - h,
          heightAtClamped(gx, gy - d) - h,
          heightAtClamped(gx, gy + d) - h);
      }
      const occ = grain * meadow * dunes * driftShade * (1 - Math.min(0.5, Math.max(0, above / 255) * 1.6)) * (gravel ? 0.86 : 1);
      const p = index * 3;
      groundCell[p] = Math.min(255, r * occ);
      groundCell[p + 1] = Math.min(255, g * occ);
      groundCell[p + 2] = Math.min(255, b * occ);
    }
  }

  return {
    width: RASTER_WIDTH,
    height: RASTER_HEIGHT,
    material,
    tone,
    heights,
    glyph,
    pattern,
    water,
    shore,
    lean,
    lift,
    base,
    ground,
    groundCell,
    area,
    // A room is not a street: it has no sky, so it gets no windows, and its
    // walls are solid blocks rather than dressed façades.
    interior: !!area.interior,
    lights: options.lights || [],
    labels: options.labels || [],
  };
}

export const MATERIAL_INDEX = MAT;
