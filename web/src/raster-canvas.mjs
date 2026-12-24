// Painter for the raster scene. Every cell carries a material, a texture tone and
// a height; the painter works out the light that reaches it and draws the glyph of
// its material ramp at the matching brightness.
//
// Layers, from back to front:
//   1. a blurred ground wash in the surface colours, so the frame has depth,
//   2. the lit cells, baked once per area and light,
//   3. animated water inside the viewport,
//   4. drifting cloud shadows and ground mist,
//   5. fire bloom, landmarks, the traveller,
//   6. a vignette.

import { RASTER_WIDTH, RASTER_HEIGHT, RAMPS, MATERIALS, CELLS_PER_TILE, noise } from './raster-scene.mjs';
import { WIDTH, HEIGHT } from './world.mjs';
import { labelIsBaked } from './tile-scene.mjs';
import { HERO_WIDTH, HERO_HEIGHT, heroFrame } from './raster-hero.mjs';

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

// A vertical face is built from one glyph, not from a ramp entry: the entries
// are *sets* of characters (`'=:'`, `'o#'`) and drawing one of those prints two
// characters into a single cell, which smeared every wall sideways. Each
// material gets a pair so the face can alternate by tile and read as bays
// rather than as one flat sheet.
const WALL_PAIR = {
  stone: '#=', wood: '|:', roof: '|:', foliage: '*;', crystal: '*+', gold: '+*',
};

const ENTITY_COLOR = {
  enemy: [224, 113, 95], portal: [127, 195, 217], chest: [224, 185, 117],
  herb: [166, 209, 138], resource: [224, 185, 117], runes: [201, 182, 242],
  puzzle: [201, 182, 242], rift: [201, 182, 242], lore: [201, 182, 242],
  npc: [240, 215, 154], door: [226, 224, 194],
};

// Small creature silhouettes. They read as volumes because several rows take
// part in the shape instead of a single letter floating on the ground.
const ENEMY_ART = {
  wolf: [' ,^, ', '/@@\\', ';/ \\'],
  shade: [' .-. ', '(o o)', '/|||\\'],
  sentinel: [' /^\\ ', '|@@@|', '/|_|\\'],
};

// A sprite glyph is lit like the ground it stands on. The body is treated as a
// rounded volume: columns off the centreline turn away from the viewer, the
// crown of the figure faces the sky, the feet fall into the grass. The same
// directional light that shades the terrain then shades the characters, which is
// what stops them reading as flat cut-outs pasted on the field.
export function shadeVolume(row, rows, col, width, light, colour) {
  const u = width > 1 ? ((col + 0.5) / width) * 2 - 1 : 0;   // -1 left, +1 right
  const v = rows > 1 ? row / (rows - 1) : 0;                 // 0 crown, 1 feet
  const bulge = Math.sqrt(Math.max(0, 1 - u * u));
  const nx = u * 0.72;
  const ny = -0.42;
  const nz = 0.34 + 0.66 * bulge;
  const nlen = Math.hypot(nx, ny, nz) || 1;
  const lambert = clamp((nx * light.lx + ny * light.ly + nz * light.lz) / nlen, 0, 1);
  // A body narrows toward the feet, so the lower rows sit in their own shade.
  const fall = 1.06 - 0.34 * v;
  // Same ambient/energy pair as the ground, scaled so a night figure keeps the
  // exposure it had before the volume shading: moonlight leaves a dark far
  // flank, daylight lifts the whole body.
  const energy = (light.ambient + light.energy * lambert) * 0.91 * fall;
  return colour.map(channel => clamp(channel * energy, 0, 255) | 0);
}

// Ramp index for a lit cell: the texture tone says how much detail that surface
// has, the light says how much of it can be seen. The level is a set of glyphs
// and the seed keeps one of them, so the field varies in orientation too.
function glyphFor(ramp, tone, energy, seed) {
  const value = Math.pow(tone / 255, 0.85) * Math.min(1.35, energy);
  const index = Math.round(clamp(value, 0, 1) * (ramp.length - 1));
  const level = ramp[index];
  return level[seed % level.length];
}

export class RasterCanvas {
  constructor(canvas, scene) {
    this.canvas = canvas;
    this.scene = scene;
    this.ctx = canvas.getContext ? canvas.getContext('2d', { alpha: false }) : null;
    this.width = 1; this.height = 1; this.dpr = 1;
    this.fontSize = 11; this.night = true; this.dirty = true;
    this.base = null; this.baseKey = '';
    this.camera = { x: 0, y: 0 };
    this.terrain = null;
  }

  get cells() {
    const cw = this.fontSize * 0.6;
    // Almost square: the reference reads as a dense field, and the game map is
    // already 2.4 times wider than tall, so square cells keep its proportions.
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

  warmAt(gx, gy) {
    let warm = 0;
    for (const light of this.scene.lights) {
      const d = Math.hypot(gx / CELLS_PER_TILE - light.x, (gy / CELLS_PER_TILE - light.y) * 0.55) / Math.max(1, light.r);
      if (d < 1) warm += (1 - d) ** 3 * light.power;
    }
    return warm;
  }

  // Height of a cell, 0..1, with out-of-map cells reading as the border height.
  heightAt(gx, gy) {
    const terrain = this.terrain;
    const x = clamp(gx, 0, RASTER_WIDTH - 1);
    const y = clamp(gy, 0, RASTER_HEIGHT - 1);
    return terrain[y * RASTER_WIDTH + x];
  }

  // Sun or moon direction, and how hard it hits. Night light comes from a high
  // moon slightly off the vertical; day light rakes across from the left.
  lighting() {
    const night = this.night;
    return night
      ? { lx: -0.52, ly: -0.56, lz: 0.65, energy: 1.22, ambient: 0.22 }
      : { lx: -0.62, ly: -0.44, lz: 0.65, energy: 1.15, ambient: 0.58 };
  }

  // A slow field of moonlight pools: some ground catches the sky, some stays in
  // the shadow of the valley. It is what stops the map reading as an even carpet.
  poolAt(gx, gy) {
    const slow = noise(gx * 0.045, gy * 0.045, 21);
    const fast = noise(gx * 0.13, gy * 0.13, 22);
    // Kept inside 0.58..1.32: raised to a power the wider 0.46..1.57 range used
    // to reach x1.9 and bleached every blade to white, which turned the meadow
    // into a field of pale rain.
    return 0.58 + 0.62 * slow + 0.12 * fast;
  }

  buildBase(cw, ch) {
    const scene = this.scene;
    const interior = !!scene.interior;
    const mapW = scene.width * cw, mapH = scene.height * ch;
    const layer = document.createElement('canvas');
    layer.width = Math.max(1, Math.round(mapW * this.dpr));
    layer.height = Math.max(1, Math.round(mapH * this.dpr));
    const ctx = layer.getContext('2d');
    if (!ctx) return null;
    ctx.scale(this.dpr, this.dpr);
    ctx.fillStyle = '#050a0b';
    ctx.fillRect(0, 0, mapW, mapH);

    // The wash covers most of the frame, so it takes the same moonlight as the
    // glyphs: untinted, the whole map stayed a warm olive at night. Kept on the
    // instance because the grass pass erases cells back to this colour.
    // A room has no moon: indoors the night light is a candle, so the tint runs
    // warm. Moonlight inside turned every tavern wall a cold cyan.
    this.nightTint = !this.night ? [1, 1, 1]
      : interior ? [1.14, 1.00, 0.82] : [0.90, 0.97, 1.16];
    const [nR, nG, nB] = this.nightTint;

    // A sunlit meadow is a bright place: at half brightness the green turned
    // into a dark olive swamp and the blades read as pale rain over it. The
    // grass pass erases back to this same wash, so both share one value.
    const washDim = this.night ? 0.72 : 0.78;
    this.groundDim = washDim;

    // Ground wash: the surface colour under the glyphs, sampled per cell. It
    // used to be one colour per authored tile, blurred up to the screen, which
    // smeared every boundary; at cell resolution the paving keeps its edge and
    // the contact shadow baked into the scene survives.
    if (scene.groundCell || scene.ground) {
      const cells = scene.groundCell;
      const sw = cells ? RASTER_WIDTH : WIDTH;
      const sh = cells ? RASTER_HEIGHT : HEIGHT;
      const fieldCanvas = document.createElement('canvas');
      fieldCanvas.width = sw; fieldCanvas.height = sh;
      const fieldCtx = fieldCanvas.getContext('2d');
      if (fieldCtx) {
        const image = fieldCtx.createImageData(sw, sh);
        // The wash is the ground *under* the glyphs, so it has to stay below
        // them: when it ran almost as bright as the marks on top, every patch of
        // open ground turned into a smooth brown haze instead of a textured floor.
        const dim = washDim;
        const tint = this.nightTint;
        const src = cells || scene.ground;
        const stride = sw * sh;
        // A meadow is a dark surface that carries lit blades, not a bright green
        // sheet with strokes laid on it. At the wash's full daylight value the
        // blades floated over a green field and read as falling rain; the field
        // goes down, the blades keep their tone, and the contrast between them is
        // what makes a blade a blade.
        const materials = cells && scene.material ? scene.material : null;
        for (let i = 0, p = 0; i < stride; i++, p += 3) {
          const grass = materials && MATERIALS[materials[i]] === 'grass' ? 0.86 : 1;
          image.data[i * 4] = src[p] * dim * grass * tint[0];
          image.data[i * 4 + 1] = src[p + 1] * dim * grass * tint[1];
          image.data[i * 4 + 2] = src[p + 2] * dim * grass * tint[2];
          image.data[i * 4 + 3] = 255;
        }
        fieldCtx.putImageData(image, 0, 0);
        ctx.imageSmoothingEnabled = true;
        // A whisper of blur to soften the cell seams, not to melt the edges. It
        // has to stay under half a pixel at play size: at a whole pixel the wash
        // spread a haze behind every glyph, and the map read as out of focus
        // exactly where the reference is crisp.
        ctx.filter = `blur(${Math.max(0.3, this.fontSize * 0.02) * this.dpr}px)`;
        ctx.drawImage(fieldCanvas, 0, 0, sw, sh, 0, 0, mapW, mapH);
        ctx.filter = 'none';
      }
    }

    // Heights in cell units, kept as floats for the slope and shadow lookups.
    if (!this.terrain || this.terrain.length !== scene.heights.length) {
      this.terrain = new Float32Array(scene.heights.length);
      for (let i = 0; i < scene.heights.length; i++) this.terrain[i] = scene.heights[i] / 255;
    }

    const light = this.lighting();
    const night = this.night;
    const base = scene.base;
    const tone = scene.tone;
    const material = scene.material;
    // The baked colour of every glyph, kept so the grass pass can redraw a cell
    // with the same light it had before the traveller pushed it aside.
    if (!this.cellColour || this.cellColour.length !== material.length * 3) {
      this.cellColour = new Uint8ClampedArray(material.length * 3);
    }
    const cellColour = this.cellColour;
    // Which cells the extruded faces end up covering. The traveller and the
    // creatures are painted after this layer, so without the mask a figure
    // standing behind a house would be printed on top of its roof.
    if (!this.cover || this.cover.length !== material.length) {
      this.cover = new Uint8Array(material.length);
    }
    const cover = this.cover;
    cover.fill(0);

    ctx.font = `700 ${this.fontSize}px Consolas, "Liberation Mono", monospace`;
    ctx.textBaseline = 'middle';

    for (let gy = 0; gy < RASTER_HEIGHT; gy++) {
      for (let gx = 0; gx < RASTER_WIDTH; gx++) {
        const index = gy * RASTER_WIDTH + gx;
        const materialName = MATERIALS[material[index]] || 'grass';
        // Structures stand out of the plan: this is the height the oblique pass
        // below lifts them by, in tenths of a cell.
        const liftTenths = scene.lift ? scene.lift[index] : 0;
        const ramp = RAMPS[materialName] || RAMPS.grass;
        const h = this.terrain[index];

        // Slope of the surface, used as a cheap normal. A blade of grass leans,
        // a roof face catches the light, a wall front is nearly vertical.
        const dhx = this.heightAt(gx + 1, gy) - this.heightAt(gx - 1, gy);
        const dhy = this.heightAt(gx, gy + 1) - this.heightAt(gx, gy - 1);
        const nx = -dhx * 3.4, ny = -dhy * 3.4;
        const nlen = Math.hypot(nx, ny, 1);
        let lambert = (nx * light.lx + ny * light.ly + 1 * light.lz) / nlen;

        // Cast shadow: walk a few cells toward the light. Anything taller than
        // this cell puts it in shade, which is what gives structures their volume.
        let blocked = 0;
        for (let step = 1; step <= 4; step++) {
          const ahead = this.heightAt(gx + Math.round(light.lx * -step * 2), gy + Math.round(light.ly * -step * 2));
          if (ahead > h + 0.12) { blocked = Math.max(blocked, (ahead - h) * 1.5 - step * 0.1); }
        }
        const shade = clamp(1 - blocked, night ? 0.46 : 0.36, 1);
        lambert = clamp(lambert, 0, 1);

        // A wall or roof corner that stands proud of the ground in front of it
        // catches a bevel highlight: it is what separates a house from its lawn.
        const drop = h - this.heightAt(gx, gy - 1);
        const bevel = drop > 0.28 && materialName !== 'grass' && materialName !== 'path' ? clamp((drop - 0.28) * 2.2, 0, 0.5) : 0;

        const pool = this.poolAt(gx, gy);
        let energy = ((light.ambient + light.energy * lambert * shade) * Math.pow(pool, 1.1)) * (materialName === 'water' ? 0.92 : 1);
        // A meadow catches more of the sky than a wall does, but only a little:
        // once the ground wash carries its own green, a heavier boost blows the
        // blades past white.
        if (materialName === 'grass') energy *= 1.12;
        // A meadow is lit in patches, not evenly. The reference has slow pools
        // of moonlight and slow beds of shadow running across the field, and
        // that is what makes it read as a landscape rather than as grain: a
        // uniform field is noise however fine its texture. The pool is wide —
        // ten cells and more — so it never competes with the blades.
        if (materialName === 'grass' || materialName === 'marsh') {
          const poolLight = 0.48 + 1.02 * noise(gx * 0.085, gy * 0.095, 44);
          energy *= poolLight;
        }
        // Firelight belongs to the handful of cells around a torch. Summing
        // every lantern of the village and letting it reach the whole field
        // turned the moonlit meadow brown, which the reference never does.
        const warm = Math.min(1, this.warmAt(gx, gy)) ** 1.8;
        energy += warm * 1.25 + bevel;

        // Signage and material patterns keep the glyph written into the scene;
        // a lifted face takes a level from its ramp where the plan left the cell
        // bare. Flat ground takes nothing: its bare cells stay bare and the wash
        // shows through. The ramp is a set per tone level, so using it as filler
        // printed a ring or a percent in every gap — on the paved road that was
        // 784 cells, and the plaza came back as a carpet of `o`.
        const marked = scene.glyph[index] || scene.pattern[index] || 0;
        const code = marked || (liftTenths > 0
          ? glyphFor(ramp, tone[index], energy, hashSeed(gx, gy)).charCodeAt(0) : 0);
        if (!code && liftTenths === 0) continue;
        const bare = code === 0 || code === 32;
        const flux = energy * (0.46 + 0.72 * (tone[index] / 255));
        const p = index * 3;
        let r = base[p] * flux;
        let g = base[p + 1] * flux;
        let b = base[p + 2] * flux;
        // Moonlight is blue. Measured against the reference its meadow sits at
        // (44, 52, 56): the blue channel has to lead, or the night field keeps
        // the warm olive of the day palette.
        if (night) { r *= 0.90; g *= 0.97; b *= 1.16; }
        r += warm * 150; g += warm * 88; b += warm * 34;
        // The brightest cells bleach toward white, the way a lit blade of grass
        // or a sunlit shingle does in the reference.
        const bleach = clamp((flux - 0.98) * 0.9, 0, 0.6);
        r = r * (1 - bleach) + 255 * bleach;
        g = g * (1 - bleach) + 248 * bleach;
        b = b * (1 - bleach) + 226 * bleach;

        const character = String.fromCharCode(code);
        const flower = character === '*' && materialName === 'grass';
        let cr, cg, cb;
        if (flower) {
          // Heads of white flower: in the reference they are the brightest
          // thing on the map, so they are lifted instead of merely scaled.
          cr = clamp(150 + 105 * flux + warm * 20, 0, 255) | 0;
          cg = clamp(152 + 103 * flux + warm * 16, 0, 255) | 0;
          cb = clamp(140 + 100 * flux, 0, 255) | 0;
        } else {
          cr = clamp(r, 0, 255) | 0;
          cg = clamp(g, 0, 255) | 0;
          cb = clamp(b, 0, 255) | 0;
        }
        cellColour[p] = cr; cellColour[p + 1] = cg; cellColour[p + 2] = cb;

        // Oblique projection. The plan is still read from above, but a roof, a
        // wall, a tree or a crystal is lifted by its own height, and the face it
        // turns toward the camera is filled between the footprint and that top.
        // Rows are painted back to front, so a nearer structure hides the one
        // behind it and the map reads as the 3/4 view the reference is filmed in.
        if (liftTenths > 0) {
          const steps = Math.max(1, Math.round(liftTenths / 10));
          const top = gy - steps;
          const isRoof = materialName === 'roof';
          // The top face is the plan seen from slightly above: a roof keeps its
          // shingles, a tree its canopy, a crystal its facets. It is lifted, not
          // recoloured, so the same cell that reads as a shingle from above
          // still reads as one at the top of the box.
          let topGlyph = bare ? (ramp[Math.min(ramp.length - 1, 4)] || '#').charAt(0) : character;
          let tr = cr, tg = cg, tb = cb;
          // A wall's cap turns away from the street: it keeps the stone but
          // loses the light, so the mass reads by value and the lit face below
          // carries the shape. Without this the cap and the face met at the same
          // brightness and a dungeon came out as one grey soup.
          if (!isRoof && materialName === 'stone') { tr *= 0.62; tg *= 0.62; tb *= 0.66; }
          if (isRoof) {
            // A roof is pitched, and that is the one thing a rectangle of
            // shingles cannot say on its own: the slope beyond the ridge turns
            // away from the light, the near slope faces it, and the ridge line
            // between them is what makes the plane read as a roof rather than
            // as a lid. The two extents are walked in the plan, capped so a row
            // of joined houses cannot drag the ridge out of the building.
            let up = 0;
            while (up < 12 && gy - up - 1 >= 0
              && scene.lift?.[index - (up + 1) * RASTER_WIDTH] > 0) up++;
            let down = 0;
            while (down < 12 && gy + down + 1 < RASTER_HEIGHT
              && scene.lift?.[index + (down + 1) * RASTER_WIDTH] > 0) down++;
            const ridge = Math.round((up + down) / 2);   // rows below the back edge
            const course = gy & 1;
            const lap = ((gx + course * 2) % 5) === 0;
            if (up === ridge) {
              // Ridge tiles: the crest is the brightest line of the building,
              // and the only place on the roof that faces the sky squarely. The
              // mark is the slope's own shingle, lifted, rather than a row of
              // `^` and `=` — a row of identical marks is a ruled line, which is
              // the one thing a roof must not look like.
              topGlyph = hashSeed(gx, gy) % 5 === 0 ? '^' : character;
              tr = Math.min(255, cr * 1.44 + 26);
              tg = Math.min(255, cg * 1.44 + 21);
              tb = Math.min(255, cb * 1.44 + 11);
              // A chimney is the only vertical a roof has, and it is what makes
              // the crest read as a real ridge instead of a painted stripe. Its
              // column comes from the ridge run, so joined cottages do not stack
              // their chimneys into a single mast.
              let ridgeL = 0;
              while (ridgeL < 24 && gx - ridgeL - 1 >= 0
                && scene.lift[index - ridgeL - 1] > 0) ridgeL++;
              let ridgeR = 0;
              while (ridgeR < 24 && gx + ridgeR + 1 < RASTER_WIDTH
                && scene.lift[index + ridgeR + 1] > 0) ridgeR++;
              const ridgeRun = ridgeL + ridgeR + 1;
              const chimneyCol = (gx - ridgeL) + 1
                + (hashSeed(gy, gx - ridgeL) % (ridgeRun >= 5 ? ridgeRun - 3 : 1));
              if (ridgeRun >= 5 && gx === chimneyCol) {
                // Bricks are fired clay, not the tiles they break through: taking
                // the roof's own channels turned every chimney salmon on an orange
                // roof. The brightness of the roof is kept, its colour is not.
                const lum = cr * 0.299 + cg * 0.587 + cb * 0.114;
                const brick = (lum * 0.86 + 20) * (night ? 0.78 : 1);
                ctx.fillStyle = `rgb(${clamp(brick * 1.04, 0, 255) | 0},${clamp(brick * 0.97, 0, 255) | 0},${clamp(brick * 0.91, 0, 255) | 0})`;
                // Two columns, so the stack has a body instead of reading as a
                // mast; nothing in the next cell paints above the roof crest, so
                // the second column is not overpainted.
                for (let c = 1; c <= 3 && top - c >= 0; c++) {
                  for (let dx = 0; dx < 2 && gx + dx < RASTER_WIDTH; dx++) {
                    ctx.fillText(c === 3 ? '=' : '#', (gx + dx) * cw, (top - c) * ch + ch / 2);
                    cover[(top - c) * RASTER_WIDTH + gx + dx] = 1;
                  }
                }
                // A wisp above the pot, faint enough not to read as an object.
                if (top >= 5) {
                  ctx.fillStyle = night ? 'rgb(96,102,112)' : 'rgb(122,128,136)';
                  ctx.fillText("'", gx * cw + cw * 0.80, (top - 4) * ch + ch / 2);
                }
              }
            } else {
              const near = up >= ridge;
              // The slope carries the shingle grain the material painted for
              // it. The `%`/`#` checkerboard that used to stand in for slate
              // turned every roof into a page of text at this zoom: a roof is a
              // mass, and its two slopes are told apart by value — the far one
              // turns away from the light — not by a repeating mark.
              topGlyph = character;
              // The far slope turns away from the light and darkens toward the
              // back eave; the near slope faces the street and stays bright.
              // Both slopes fall off toward their own eave. The near span is
              // measured from the ridge to the bottom of the run, not from the
              // current cell down, or the south half divides by a negative.
              const nearSpan = Math.max(1, up + down - ridge);
              const liftTop = near
                ? 1.46 - 0.34 * (up - ridge) / nearSpan
                : 1.22 - 0.40 * (ridge - up) / Math.max(1, ridge);
              const spill = near ? 20 : 7;
              tr = Math.min(255, cr * liftTop + spill);
              tg = Math.min(255, cg * liftTop + spill * 0.84);
              tb = Math.min(255, cb * liftTop + spill * 0.48);
            }
          }
          // An empty cell stays empty on the lifted face too. Filling it from the
          // ramp turned every bare cell of a rocky wall into a lit `o`, so the
          // sparse stone cap came back as a field of rings — worse than the grid
          // it replaced. The faces under it still give the wall its volume.
          if (top >= 0 && !bare) {
            ctx.fillStyle = `rgb(${tr | 0},${tg | 0},${tb | 0})`;
            ctx.fillText(topGlyph, gx * cw, top * ch + ch / 2);
          }

          // The east side: the edge the roof uncovers when the cell to the east
          // is lower. Without it a house is a billboard with a roof glued on;
          // with it the box turns, which is the whole point of the 3/4 view. The
          // light rakes in from the west, so this face keeps the deepest shade.
          const eastFace = gx + 1 < RASTER_WIDTH && scene.lift && scene.lift[index + 1] === 0;
          if (eastFace) {
            const pair = WALL_PAIR[materialName] || '#=';
            const shadeGlyph = materialName === 'roof' ? '|' : pair.charAt(1);
            for (let k = 1; k <= steps; k++) {
              const down = (k - 1) / Math.max(1, steps - 1 || 1);
              const shadeW = 0.50 - 0.18 * down;
              let er = base[p] * shadeW, eg = base[p + 1] * shadeW, eb = base[p + 2] * shadeW;
              if (night) { er *= nR; eg *= nG; eb *= nB; }
              ctx.fillStyle = `rgb(${clamp(er, 0, 255) | 0},${clamp(eg, 0, 255) | 0},${clamp(eb, 0, 255) | 0})`;
              ctx.fillText(shadeGlyph, gx * cw + cw * 0.55, (top + k) * ch + ch / 2);
              const mark = (top + k) * RASTER_WIDTH + gx;
              if (top + k >= 0 && top + k < RASTER_HEIGHT) {
                cover[mark] = 1;
                if (gx + 1 < RASTER_WIDTH) cover[mark + 1] = 1;
              }
            }
          }

          // Only the south face is visible: the one the cell in front uncovers.
          const below = index + RASTER_WIDTH;
          const southFace = gy + 1 >= RASTER_HEIGHT || !scene.lift || scene.lift[below] === 0;
          if (southFace) {
            // A wall keeps its construction: a cottage shows timber uprights
            // with plaster between, a stone building is laid in courses of
            // blocks. One repeated mark across the face is what made every
            // house look like a barcode.
            const isStone = materialName === 'stone';
            const plaster = materialName === 'roof' || materialName === 'wood';
            const pair = WALL_PAIR[materialName] || '#=';
            const bayGlyph = (gx % 5) === 0 ? '|' : '%';
            // A cornice along the eaves is what reads a stack of glyphs as a
            // building instead of as a barcode; a plinth at the foot grounds it.
            const eave = materialName === 'stone' ? '=' : '-';
            const plinth = materialName === 'stone' ? '=' : '_';
            // A door is what turns a façade into a house. It takes the two
            // columns nearest the middle of the run, found by walking the row,
            // so a terrace of joined cottages still gets one door per building
            // instead of a mark wherever a hash happened to fall.
            let runLeft = 0;
            while (runLeft < 20 && gx - runLeft - 1 >= 0
              && scene.lift?.[index - runLeft - 1] > 0) runLeft++;
            let runRight = 0;
            while (runRight < 20 && gx + runRight + 1 < RASTER_WIDTH
              && scene.lift?.[index + runRight + 1] > 0) runRight++;
            const runWidth = runLeft + runRight + 1;
            const doorFrom = (runWidth - 1) >> 1;
            const onDoor = plaster && runWidth >= 3
              && (runLeft === doorFrom || runLeft === doorFrom + 1);
            for (let k = 1; k <= steps; k++) {
              // Sky reaches the top of the face; the foot sits in its own shadow,
              // but never so dark that the planks disappear into the night.
              const down = (k - 1) / Math.max(1, steps - 1 || 1);
              const doorRow = onDoor && k !== 1 && (k === steps || k === steps - 1);
              // The foot of a wall is where it meets the ground, and that seam is
              // the darkest line on the whole building: without it a face floats.
              const contact = k === steps ? 0.84 : 1;
              const shadeW = (0.94 - 0.40 * down) * contact * (doorRow ? 0.60 : 1);
              let wr = base[p] * shadeW, wg = base[p + 1] * shadeW, wb = base[p + 2] * shadeW;
              if (night) { wr *= nR; wg *= nG; wb *= nB; }
              ctx.fillStyle = `rgb(${clamp(wr, 0, 255) | 0},${clamp(wg, 0, 255) | 0},${clamp(wb, 0, 255) | 0})`;
              // Stone is laid in a running bond: the joints of one course fall
              // between the blocks of the next, which is what makes a flat face
              // read as masonry rather than as a grid.
              // A glass front is panes between mullions, so it takes a third
              // construction on top of the stone bond and the timber frame.
              const glass = materialName === 'crystal';
              // A face is a surface before it is masonry. Stone keeps its joints
              // — a short upright every few cells, staggered per course — and
              // between the joints a grain of small marks. The `%`/`#`
              // checkerboard that stood in for blocks read as a page of text,
              // which is exactly the "drawn with cells" look the reference never
              // has: the mass is told by value, the texture by grain.
              const wallGlyph = isStone
                ? (((gx + (k >> 1) * 2) % 7) === 0 ? '|' : (hashSeed(gx, k) % 3 ? ':' : '.'))
                : plaster ? (bayGlyph === '|' ? '|' : (hashSeed(gx, k * 3) % 3 ? ':' : '"'))
                : glass ? ((gx % 3) === 0 ? '|' : ((k + (gx >> 1)) & 1) ? '+' : '*')
                : pair.charAt((gx >> 1) & 1);
              // A door is a dark opening, so it keeps the densest mark on both
              // rows: a sparse `=` above it read as a gap in the wall, not as a
              // lintel, because the plaster around it is far denser.
              const glyph = doorRow ? '#'
                : k === 1 ? eave : k === steps ? plinth : wallGlyph;
              ctx.fillText(glyph, gx * cw, (top + k) * ch + ch / 2);
              if (top + k >= 0 && top + k < RASTER_HEIGHT) cover[(top + k) * RASTER_WIDTH + gx] = 1;
            }
            // A window breaks the wall on a bay rhythm, lit at night and dark
            // by day, so a house reads as a building at any hour. The door keeps
            // its own column: a window over a door is a fanlight, not a window.
            if (steps >= 2 && !onDoor && !interior) {
              const tx = (gx / CELLS_PER_TILE) | 0, ty = (gy / CELLS_PER_TILE) | 0;
              if ((gx % 6) === (hashSeed(tx, ty) % 6)) {
                const row = Math.min(steps, 2);
                ctx.fillStyle = night ? 'rgb(245,203,128)' : 'rgb(64,78,86)';
                ctx.fillText('o', gx * cw, (top + row) * ch + ch / 2);
              }
            }
          }
          continue;
        }

        // A meadow is a crowd of blades, not a carpet of marks. In the reference
        // the field is built from separate upright strokes at their own offsets,
        // each with its own height and its own brightness, and that is why it
        // reads as grass at a glance. One glyph per cell cannot say that: it puts
        // a mark on a lattice and leaves the ground between the marks empty.
        if ((materialName === 'grass' || materialName === 'marsh') && !flower) {
          this.drawBlades(ctx, gx, gy, cw, ch, r, g, b, warm, night);
          continue;
        }

        ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
        // Blade tips lean out of their column, which is what gives the field its
        // wind-blown diagonal instead of a fence of vertical bars. The lean is
        // kept under a quarter cell: past that a tip lands in its neighbour's
        // column and a sunlit meadow reads as slanted rain.
        const shift = scene.lean[index] === 1 ? -cw * 0.22 : scene.lean[index] === 2 ? cw * 0.22 : 0;
        // A mark printed at the exact centre of its cell is a mark on a lattice,
        // and the eye finds the lattice before it finds the grass. Every ground
        // mark is dropped off-centre by a fixed hash, so a blade leans where it
        // grew instead of where the grid said. The offset is close to half a
        // cell in both axes: the reference has no readable rows at all, and the
        // rows showed through every time the offset stayed timid.
        const jx = ((hashSeed(gx * 13 + 7, gy * 17 + 3) % 1024) / 1024 - 0.5) * cw * 0.94;
        const jy = ((hashSeed(gx * 5 + 1, gy * 23 + 9) % 1024) / 1024 - 0.5) * ch * 0.74;
        ctx.fillText(character, gx * cw + shift + jx, gy * ch + ch / 2 + jy);
      }
    }

    this.base = layer;
    this.baseKey = `${this.fontSize}:${this.night}:${this.dpr}`;
    return layer;
  }

  // Blades of grass, drawn one by one. Each blade leaves the ground at its own
  // offset inside the cell, rises one to four rows, and drifts sideways as it
  // rises, so the field has a direction and the eye never finds the lattice.
  // Brightness is spread wide on purpose: most blades sit dark against the
  // ground, a few catch the sky, and that ratio is what the reference's meadow
  // is made of. Blades are painted after the ground and before the row below
  // them, so a nearer row of grass covers their feet.
  drawBlades(ctx, gx, gy, cw, ch, r, g, b, warm, night) {
    const cell = hashSeed(gx, gy);
    // Cells are a quarter of a tile now, so a few blades each is already a thick
    // field; the old count would have quadrupled the bake time for no gain.
    const count = 3 + (cell % 3);                    // three to five blades
    const rootY = gy * ch + ch * 0.94;
    for (let i = 0; i < count; i++) {
      const h1 = hashSeed(gx * 13 + i * 977, gy * 7 + i * 331);
      const h2 = hashSeed(gx * 5 + i * 613, gy * 29 + i * 71);
      const h3 = hashSeed(gx * 3 + i * 149, gy * 19 + i * 41);

      // Across the whole cell, ignoring the lattice: two blades may share a
      // column and the column next to it may hold none at all.
      const ox = ((h1 % 1000) / 1000 - 0.5) * cw * 1.08;
      // Roots are scattered over the whole cell, not along its bottom edge: a
      // root pinned to the row boundary drew the field in horizontal bands.
      const oy = ((h2 % 1000) / 1000 - 0.5) * ch * 1.0;
      const tall = (h3 % 1000) / 1000;
      // A blade is a short stroke, not a streak: one row, sometimes two. A
      // field of two-cell bars is the rain this pass was meant to remove.
      const rows = 1 + (tall > 0.82 ? 1 : 0);
      const lean = ((h1 >> 11) % 3) - 1;
      const spread = (h2 >> 7) % 1000 / 1000;

      // Value dispersion, in the reference's proportion: the field is dark, and
      // the pale blades are rare enough to read as highlight rather than noise.
      // The range is deliberately narrow. Wide contrast against a dark wash is
      // what turned every previous attempt into falling rain.
      let bright = 0.46 + 0.78 * spread;
      bright += warm * 0.35;
      const tint = night ? [0.94, 1.00, 1.10] : [1, 1, 1];
      const bR = clamp(r * bright * tint[0], 0, 255) | 0;
      const bG = clamp(g * bright * tint[1], 0, 255) | 0;
      const bB = clamp(b * bright * tint[2], 0, 255) | 0;
      ctx.fillStyle = `rgb(${bR},${bG},${bB})`;

      const stepY = ch * 0.92;
      const stepX = lean * cw * 0.13;
      for (let k = 0; k < rows; k++) {
        const y = rootY + oy - k * stepY;
        if (y < -ch) break;
        const x = gx * cw + cw / 2 + ox + stepX * k;
        // The tip turns over, the body stands: a blade is a line, and only its
        // end is allowed to be another character.
        // A blade is a line, and a field of nothing but upright lines reads as
        // rain. Most blades stand, a few lean, and the leaned ones carry the
        // wind the reference's meadow has.
        const tilt = (h1 >> 5) % 10;
        const body = tilt < 6 ? '|' : tilt < 8 ? '/' : '\\';
        const tip = tilt < 6 ? (lean < 0 ? "'" : lean > 0 ? '`' : "'") : body;
        const glyph = k === rows - 1 ? tip : body;
        if (k > 0) ctx.globalAlpha = 0.82;
        ctx.fillText(glyph, x, y);
        ctx.globalAlpha = 1;
      }
    }
    // One dim mark at the root keeps the field covered between the blades
    // without turning it back into a carpet of dots.
    if ((cell >> 5) % 4 === 0) {
      ctx.fillStyle = `rgb(${(r * 0.30) | 0},${(g * 0.30) | 0},${(b * 0.30) | 0})`;
      ctx.fillText('.', gx * cw + (cell % 11) / 11 * cw, gy * ch + ch * 0.7);
    }
  }

  layout() {
    const { cw, ch } = this.cells;
    return { cw, ch, mapW: this.scene.width * cw, mapH: this.scene.height * ch };
  }

  // The traveller parts the grass. Every blade near the hero is erased from the
  // baked layer and redrawn leaning away from them: hard next to the feet,
  // barely bent at the edge of the radius. Only the cells that actually change
  // are touched, so the cost stays a few dozen glyphs per frame.
  bendGrass(ctx, visual, cw, ch, time) {
    const scene = this.scene;
    const colours = this.cellColour;
    // Erase back to the cell-sized wash when the scene has one, so a blade bent
    // aside does not leave a square of the old tile colour behind.
    const cellsWash = scene.groundCell;
    const ground = cellsWash || scene.ground;
    const dim = this.groundDim;
    if (!ground) return;
    const heroX = (visual?.x ?? 0) * CELLS_PER_TILE + 1;
    const heroY = (visual?.y ?? 0) * CELLS_PER_TILE + 1;
    const radius = 6.6;
    const firstCol = Math.max(0, Math.floor(heroX - radius));
    const lastCol = Math.min(scene.width - 1, Math.ceil(heroX + radius));
    const firstRow = Math.max(0, Math.floor(heroY - radius));
    const lastRow = Math.min(scene.height - 1, Math.ceil(heroY + radius));
    // A walking traveller drags the blades a little further than one standing.
    const push = visual?.walking ? 1.12 : 1;

    for (let gy = firstRow; gy <= lastRow; gy++) {
      for (let gx = firstCol; gx <= lastCol; gx++) {
        const index = gy * scene.width + gx;
        if (MATERIALS[scene.material[index]] !== 'grass') continue;
        const code = scene.pattern[index];
        if (!code) continue;
        const original = String.fromCharCode(code);
        // Every mark of a meadow takes the bend. The field no longer grows one
        // long stem per cell — it is a grain of short strokes, so restricting
        // the bend to `|` left most of the grass under the boots unmoved.
        const bendable = original === '|' || original === '/' || original === '\\'
          || original === "'" || original === '`' || original === '*'
          || original === '.' || original === ',' || original === ':' || original === ';';
        if (!bendable) continue;

        const dx = gx + 0.5 - heroX;
        const dy = (gy + 0.5 - heroY) * 1.15;
        const d = Math.hypot(dx, dy) / push;
        if (d > radius) continue;
        const t = 1 - d / radius;                 // 1 at the feet, 0 at the rim
        const side = dx >= 0 ? 1 : -1;
        const isStem = original === '|';

        // The glyph keeps its role: a stem stays a stem until the bend is hard,
        // a tip leans with the wind, a flower stays a flower, and right under the
        // feet the grass is pressed flat into the ground.
        let glyph = null, pressed = false;
        if (original === '*') { if (t > 0.32) glyph = '*'; }
        else if (t > 0.82) { glyph = ','; pressed = true; }
        else if (t > 0.58) glyph = side > 0 ? '/' : '\\';
        else if (t > 0.34 && !isStem) glyph = "'";
        if (!glyph) continue;

        const px = gx * cw - this.camera.x;
        const py = gy * ch - this.camera.y;
        if (px < -cw * 2 || py < -ch * 2 || px > this.width + cw * 2 || py > this.height + ch * 2) continue;

        // Erase the baked blade with the colour of the ground beneath it.
        const tx = clamp(Math.floor(gx / CELLS_PER_TILE), 0, WIDTH - 1);
        const ty = clamp(Math.floor(gy / CELLS_PER_TILE), 0, HEIGHT - 1);
        const gp = cellsWash ? index * 3 : (ty * WIDTH + tx) * 3;
        const t0 = this.nightTint || [1, 1, 1];
        ctx.fillStyle = `rgb(${(ground[gp] * dim * t0[0]) | 0},${(ground[gp + 1] * dim * t0[1]) | 0},${(ground[gp + 2] * dim * t0[2]) | 0})`;
        ctx.fillRect(Math.floor(px), Math.floor(py), Math.ceil(cw) + 1, Math.ceil(ch) + 1);

        // Pressed grass sits in the traveller's shadow; further out it recovers.
        const light = pressed ? 0.42 : 0.58 + 0.42 * t;
        const p = index * 3;
        ctx.fillStyle = `rgb(${Math.min(255, colours[p] * light) | 0},${Math.min(255, colours[p + 1] * light) | 0},${Math.min(255, colours[p + 2] * light) | 0})`;
        const shift = side * cw * 0.3 * t;
        // A slow shiver so the parted blades are never perfectly still.
        const sway = Math.sin(time / 260 + gx * 0.7) * cw * 0.05 * t;
        ctx.fillText(glyph, px + shift + sway, py + ch / 2);
      }
    }
  }

  // A character throws the same shadow as the ground beneath it. The light
  // vector points at the moon, so the shadow falls the other way: it starts at
  // the feet, stretches away and fades out at the tip. Without it a lit body
  // still looks pasted on the field.
  castShadow(ctx, footX, footY, cw, ch, light, length, thickness) {
    const reach = length * cw;
    const d = Math.hypot(light.lx, light.ly) || 1;
    const ux = -light.lx / d, uy = -light.ly / d;
    ctx.save();
    ctx.translate(footX + ux * reach * 0.5, footY + uy * reach * 0.5);
    ctx.rotate(Math.atan2(uy, ux));
    const rx = Math.max(1, reach * 0.5);
    const ry = Math.max(0.5, thickness) * ch;
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    grad.addColorStop(0, 'rgba(0,0,0,0.46)');
    grad.addColorStop(0.55, 'rgba(0,0,0,0.24)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  paint(state = {}, visual = { x: 0, y: 0 }, time = 0, animate = true, reduced = false) {
    const ctx = this.ctx;
    if (!ctx) return { cameraMoving: false };
    const { cw, ch, mapW, mapH } = this.layout();
    const key = `${this.fontSize}:${this.night}:${this.dpr}`;
    if (!this.base || this.baseKey !== key) this.buildBase(cw, ch);
    if (!this.base) return { cameraMoving: false };

    const vx = (visual?.x ?? 0) * CELLS_PER_TILE * cw + cw;
    const vy = (visual?.y ?? 0) * CELLS_PER_TILE * ch + ch;
    const targetX = mapW <= this.width ? (mapW - this.width) / 2 : clamp(vx - this.width / 2, 0, mapW - this.width);
    const targetY = mapH <= this.height ? (mapH - this.height) / 2 : clamp(vy - this.height / 2, 0, mapH - this.height);
    const moving = Math.abs(this.camera.x - targetX) > 0.5 || Math.abs(this.camera.y - targetY) > 0.5;
    this.camera.x += (targetX - this.camera.x) * 0.35;
    this.camera.y += (targetY - this.camera.y) * 0.35;
    if (Math.abs(this.camera.x - targetX) < 0.5) this.camera.x = targetX;
    if (Math.abs(this.camera.y - targetY) < 0.5) this.camera.y = targetY;

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.fillStyle = '#050a0b';
    ctx.fillRect(0, 0, this.width, this.height);
    ctx.imageSmoothingEnabled = true;
    const sx = this.base.width / Math.max(1, mapW);
    const sy = this.base.height / Math.max(1, mapH);
    ctx.drawImage(this.base, this.camera.x * sx, this.camera.y * sy, this.width * sx, this.height * sy, 0, 0, this.width, this.height);

    const scene = this.scene;
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${this.fontSize}px Consolas, "Liberation Mono", monospace`;

    const firstCol = Math.max(0, Math.floor(this.camera.x / cw));
    const lastCol = Math.min(scene.width - 1, Math.ceil((this.camera.x + this.width) / cw));
    const firstRow = Math.max(0, Math.floor(this.camera.y / ch));
    const lastRow = Math.min(scene.height - 1, Math.ceil((this.camera.y + this.height) / ch));

    // Water keeps a horizontal grain and moves: long swells decided by the row
    // and a drift along the column, so a lake reads as rippling streaks with
    // bright crests instead of a solid block.
    const phase = time / 620;
    const ramp = RAMPS.water;
    const DEEP = [16, 32, 40], CREST = [176, 216, 228];
    for (let gy = firstRow; gy <= lastRow; gy++) {
      for (let gx = firstCol; gx <= lastCol; gx++) {
        const index = gy * scene.width + gx;
        if (!scene.water[index]) continue;
        if (scene.shore[index]) {
          // The rim stays where the scene baked it, so the lake keeps an edge.
          const s = 0.85 + 0.3 * Math.sin(time / 700 + gx * 0.5 + gy * 0.3);
          ctx.fillStyle = `rgb(${clamp(120 * s, 0, 255) | 0},${clamp(150 * s, 0, 255) | 0},${clamp(160 * s, 0, 255) | 0})`;
          ctx.fillText(String.fromCharCode(scene.pattern[index]), (gx - this.camera.x / cw) * cw, (gy - this.camera.y / ch) * ch + ch / 2);
          continue;
        }
        const drift = Math.sin(gx * 0.09 + phase * 0.6) * 2.2;
        const swell = Math.sin(gy * 0.55 + drift);
        const glint = Math.sin(gx * 0.42 - phase * 1.1 + gy * 0.12);
        const level = clamp(0.30 + 0.40 * swell + 0.30 * glint, 0, 1);
        // Long dark troughs: only the crests carry a mark, which is what turns a
        // lake from a solid block into horizontal streaks.
        if (level < 0.62) {
          if (level > 0.5) {
            ctx.fillStyle = `rgb(${(DEEP[0] * 1.25) | 0},${(DEEP[1] * 1.25) | 0},${(DEEP[2] * 1.25) | 0})`;
            ctx.fillText('.', (gx - this.camera.x / cw) * cw, (gy - this.camera.y / ch) * ch + ch / 2);
          }
          continue;
        }
        const t = (level - 0.62) / 0.38;
        const glyph = ramp[Math.round(clamp(0.35 + t * 0.65, 0, 1) * (ramp.length - 1))];
        if (glyph === ' ') continue;
        const mix = t * t;
        ctx.fillStyle = `rgb(${clamp(DEEP[0] + (CREST[0] - DEEP[0]) * mix, 0, 255) | 0},${clamp(DEEP[1] + (CREST[1] - DEEP[1]) * mix, 0, 255) | 0},${clamp(DEEP[2] + (CREST[2] - DEEP[2]) * mix, 0, 255) | 0})`;
        ctx.fillText(glyph, (gx - this.camera.x / cw) * cw, (gy - this.camera.y / ch) * ch + ch / 2);
      }
    }

    // Grass bends away from the traveller. The ground is baked, so the few cells
    // inside the radius are erased back to their ground colour and redrawn with
    // a lean that points away from the hero.
    if (animate && !reduced && this.cellColour) this.bendGrass(ctx, visual, cw, ch, time);

    // Cloud shadows drift across the map, so the light has weather in it.
    if (animate && !reduced) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      // A grey that dims without tinting: multiplying the meadow by a dark blue
      // grey turned it olive-brown, so the shadow is a pale grey with a wide
      // soft core, and the moon casts a weaker one than the sun.
      const shade = this.night ? 'rgba(206,212,224,0.42)' : 'rgba(184,192,204,0.60)';
      for (let c = 0; c < 3; c++) {
        const cx = ((time / 80 + c * 1100) % (mapW + 1100)) - 550 - this.camera.x;
        const cy = (mapH * (0.18 + 0.3 * c)) - this.camera.y;
        const radius = 320 + 110 * c;
        const grad = ctx.createRadialGradient(cx, cy, radius * 0.1, cx, cy, radius);
        grad.addColorStop(0, shade);
        grad.addColorStop(1, 'rgba(255,255,255,1)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, this.width, this.height);
      }
      ctx.restore();
    }

    // Ground mist: a few very soft sheets that drift the other way, which is what
    // gives the reference its depth without hiding the glyphs.
    if (animate && !reduced) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (let c = 0; c < 4; c++) {
        const mx = ((time / 260 + c * 760) % (this.width + 900)) - 450;
        const my = this.height * (0.25 + 0.18 * (c % 2)) + Math.sin(time / 2100 + c) * 40;
        const radius = 260 + 90 * c;
        const grad = ctx.createRadialGradient(mx, my, 0, mx, my, radius);
        grad.addColorStop(0, `rgba(120,140,150,${0.03 + 0.012 * (c % 3)})`);
        grad.addColorStop(1, 'rgba(120,140,150,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(mx - radius, my - radius, radius * 2, radius * 2);
      }
      ctx.restore();
    }

    // Fire bloom sits over the glyphs, not under them.
    if (this.night) {
      for (const light of scene.lights) {
        if (light.power < 0.5) continue;
        const cx = light.x * CELLS_PER_TILE * cw - this.camera.x;
        const cy = light.y * CELLS_PER_TILE * ch - this.camera.y;
        const radius = Math.min(light.r, 2.6) * CELLS_PER_TILE * cw;
        if (cx + radius < 0 || cy + radius < 0 || cx - radius > this.width || cy - radius > this.height) continue;
        const flicker = 0.9 + 0.1 * Math.sin(time / 130 + light.x);
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        // A lantern lights its own doorstep. Spread wide and summed over the
        // whole village, these blooms painted a brown haze over the meadow, so
        // the halo is kept tight and the light falls off fast.
        grad.addColorStop(0, `rgba(255,186,104,${0.13 * light.power * flicker})`);
        grad.addColorStop(0.30, `rgba(226,138,62,${0.045 * light.power * flicker})`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
      }
    }

    // Motes over the meadow: a handful of slow, pulsing specks. They carry no
    // information, but they put air between the camera and the field, which is
    // the difference between a lit scene and a printed one.
    if (animate && !reduced) {
      try {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const count = 34;
      for (let i = 0; i < count; i++) {
        const seedX = hashSeed(i * 13 + 7, 3) / 4294967296;
        const seedY = hashSeed(i * 29 + 11, 17) / 4294967296;
        const speed = 0.5 + (hashSeed(i, 91) % 100) / 160;
        const px = ((seedX * this.width + Math.sin(time / (2400 + i * 37) + i) * 26) % this.width + this.width) % this.width;
        const py = ((seedY * this.height - time / (9000 / speed) + Math.cos(time / 3100 + i) * 18) % this.height + this.height) % this.height;
        const pulse = 0.5 + 0.5 * Math.sin(time / (700 + i * 23) + i * 1.7);
        const size = 0.7 + (hashSeed(i, 57) % 100) / 90;
        ctx.fillStyle = `rgba(226,238,255,${(0.05 + 0.16 * pulse).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      } catch {
        // A minimal 2D context without paths just skips the motes.
      }
    }

    const drawGlyph = (gx, gy, glyph, colour, shadow = true) => {
      const px = gx * cw - this.camera.x;
      const py = gy * ch - this.camera.y;
      if (px < -cw * 3 || py < -ch * 3 || px > this.width + cw * 3 || py > this.height + ch * 3) return;
      // A figure behind a house is hidden by it: the wall was painted into the
      // baked layer before this pass ran, so the cell it covers is skipped here.
      if (this.cover) {
        const cx = Math.round(gx), cy = Math.round(gy);
        if (cx >= 0 && cy >= 0 && cx < RASTER_WIDTH && cy < RASTER_HEIGHT
          && this.cover[cy * RASTER_WIDTH + cx]) return;
      }
      if (shadow) {
        ctx.fillStyle = 'rgba(3,7,8,0.85)';
        ctx.fillText(glyph, px + 1.4, py + ch / 2 + 1.4);
      }
      ctx.fillStyle = `rgb(${colour.join(',')})`;
      ctx.fillText(glyph, px, py + ch / 2);
    };
    // The characters take the same light as the ground they stand on.
    const sun = this.lighting();
    for (const entity of scene.area.entities || []) {
      if (!entity.glyph) continue;
      const baseX = entity.x * CELLS_PER_TILE, baseY = entity.y * CELLS_PER_TILE;
      const art = entity.type === 'enemy' ? ENEMY_ART[entity.enemy] : null;
      if (art) {
        // Creatures occupy a small block of cells, lit from the same side as the
        // ground, so they read as bodies standing on the map. They also throw a
        // shadow the same way the terrain does.
        const span = Math.max(...art.map(line => line.length));
        this.castShadow(ctx, baseX * cw - this.camera.x + span * cw * 0.5,
          baseY * ch + ch - this.camera.y, cw, ch, sun, 1.9, 0.42);
        for (let row = 0; row < art.length; row++) {
          const line = art[row];
          for (let col = 0; col < line.length; col++) {
            const glyph = line[col];
            if (glyph === ' ') continue;
            const colour = shadeVolume(row, art.length, col, line.length, sun, ENTITY_COLOR.enemy);
            drawGlyph(baseX + col, baseY - (art.length - 1) + row, glyph, colour);
          }
        }
        continue;
      }
      drawGlyph(baseX, baseY, entity.glyph, ENTITY_COLOR[entity.type] || [226, 224, 194]);
    }

    // The traveller: a small lit figure with a contact shadow.
    const heroX = (visual?.x ?? 0) * CELLS_PER_TILE * cw + cw - this.camera.x;
    const heroY = (visual?.y ?? 0) * CELLS_PER_TILE * ch - this.camera.y;
    // The model is detailed enough for a dozen columns, but a dozen map cells
    // would make the traveller six tiles wide — as wide as a cottage. Drawing
    // the sprite at a fraction of a cell keeps every glyph of the render and
    // puts the body back at the size of a person walking the street.
    const heroScale = 0.70;
    const hcw = cw * heroScale, hch = ch * heroScale;
    ctx.font = `700 ${this.fontSize * heroScale}px Consolas, "Liberation Mono", monospace`;
    const gait = Math.sin((visual.gaitPhase || 0) / 110);
    const bob = visual?.walking && !reduced && animate ? Math.round(gait * 1.6 * heroScale) : 0;
    // The traveller is the low-poly model reduced to map scale: every cell keeps
    // its own glyph and colour, so the cloak and skin come from the render
    // instead of a flat palette. The three poses are the rendered leg swings.
    const pose = visual?.walking && !reduced && animate && Math.abs(gait) >= 0.25
      ? (gait > 0 ? 1 : 2) : 0;
    const frame = heroFrame(state.facing, pose);
    // The converted frame keeps a little air under the boots; anchoring the
    // last written row instead of the last row of the grid keeps the feet on
    // the shadow the traveller casts.
    let ground = HERO_HEIGHT - 1;
    while (ground > 0 && !frame.rows[ground].trim()) ground--;
    const footY = heroY + ch * 0.5;
    this.castShadow(ctx, heroX, footY + ch * 0.5, hcw, hch, sun, HERO_WIDTH * 0.2, 0.55);
    // A tight dark patch under the feet keeps the figure from floating.
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(heroX, footY + ch * 0.5, hcw * 2.0, hch * 0.42, 0, 0, Math.PI * 2);
    ctx.fill();
    // The converter lit the model cold, so the raw colours come back blue-grey
    // and the traveller read as a block of crystal standing on the path. A warm
    // tint puts the figure back under the same firelight as the village.
    const exposure = this.night ? 1.12 : 1.02;
    const tint = this.night ? [1.16, 1.02, 0.88] : [1, 1, 1];
    // The render is already lit; a second gamma on every channel flattened the
    // cloak, the face and the trousers into one pale value and the silhouette
    // vanished. The colours are used as rendered, only anchored for exposure.
    const lift = channel => channel;
    for (let row = 0; row <= ground; row++) {
      const line = frame.rows[row];
      const colours = frame.colors[row];
      // The row of the map this row of the sprite lands on, so a wall in front
      // of the traveller hides the part of the body it stands over.
      const screenY = footY - (ground - row) * hch + bob;
      const cellRow = Math.floor((screenY - hch * 0.35 + this.camera.y) / ch);
      for (let col = 0; col < HERO_WIDTH; col++) {
        const glyph = line[col];
        if (glyph === ' ') continue;
        const screenX = heroX - (HERO_WIDTH / 2) * hcw + col * hcw;
        if (this.cover) {
          const cellCol = Math.floor((screenX + hcw * 0.5 + this.camera.x) / cw);
          if (cellCol >= 0 && cellCol < RASTER_WIDTH && cellRow >= 0 && cellRow < RASTER_HEIGHT
            && this.cover[cellRow * RASTER_WIDTH + cellCol]) continue;
        }
        const hex = colours[col];
        const r = Math.min(255, lift(parseInt(hex.slice(1, 3), 16)) * exposure * tint[0]) | 0;
        const g = Math.min(255, lift(parseInt(hex.slice(3, 5), 16)) * exposure * tint[1]) | 0;
        const b = Math.min(255, lift(parseInt(hex.slice(5, 7), 16)) * exposure * tint[2]) | 0;
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillText(glyph, screenX, screenY);
      }
    }
    if (!reduced && animate) {
      // The warm pool sits on the body, not on the feet, so a lantern-lit
      // figure reads as one lit volume from crown to boots.
      const midY = footY - ground * hch * 0.5;
      const glow = ctx.createRadialGradient(heroX, midY, 0, heroX, midY, hcw * 9);
      glow.addColorStop(0, 'rgba(255,226,160,0.16)');
      glow.addColorStop(1, 'rgba(255,226,160,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(heroX - hcw * 9, midY - hcw * 9, hcw * 18, hcw * 18);
    }
    ctx.fillStyle = 'rgba(255,233,181,0.9)';
    ctx.fillText('v', heroX - hcw * 0.5, footY - (ground + 1) * hch + bob);

    // Signage that is not already written into the level matrix.
    if (scene.labels.length) {
      ctx.font = `700 ${Math.max(9, this.fontSize - 1)}px Consolas, monospace`;
      ctx.fillStyle = 'rgba(240,231,198,0.9)';
      for (const label of scene.labels) {
        if (labelIsBaked(scene.area, label.text)) continue;
        const px = label.x * CELLS_PER_TILE * cw - this.camera.x;
        const py = label.y * CELLS_PER_TILE * ch - this.camera.y;
        if (py < 0 || py > this.height) continue;
        ctx.fillText(label.text, px, py);
      }
    }

    // Bloom: the brightest marks bleed a little light around themselves. A real
    // renderer gets this from optical glare; here a quarter-size blurred copy of
    // the frame, composited back with `screen`, is what stops the glyphs reading
    // as flat ink on a dark sheet.
    if (!reduced) this.paintBloom(ctx);

    const vignette = ctx.createRadialGradient(this.width / 2, this.height / 2, Math.min(this.width, this.height) * 0.3, this.width / 2, this.height / 2, Math.max(this.width, this.height) * 0.8);
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(3,7,10,0.55)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, this.width, this.height);
    this.dirty = false;
    return { cameraMoving: moving };
  }

  // A quarter-size blurred copy of the frame, screened back over it. Cheap (two
  // small blits), and it is the one pass that makes a field of glyphs look lit
  // rather than printed.
  paintBloom(ctx) {
    const w = this.width, h = this.height;
    if (w < 8 || h < 8) return;
    try {
      const small = this.bloomCanvas || (this.bloomCanvas = document.createElement('canvas'));
      const sw = Math.max(2, Math.round(w * 0.25));
      const sh = Math.max(2, Math.round(h * 0.25));
      if (small.width !== sw || small.height !== sh) { small.width = sw; small.height = sh; }
      const sctx = small.getContext('2d');
      if (!sctx) return;
      sctx.setTransform(1, 0, 0, 1, 0, 0);
      sctx.clearRect(0, 0, sw, sh);
      sctx.imageSmoothingEnabled = true;
      // Source rectangle in backing pixels: on a 2x screen the CSS size is half
      // the buffer, and sampling with it would take only the top-left quarter.
      sctx.drawImage(this.canvas, 0, 0, this.canvas.width, this.canvas.height, 0, 0, sw, sh);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 0.12;
      ctx.imageSmoothingEnabled = true;
      ctx.filter = `blur(${Math.max(1, this.fontSize * 0.35)}px)`;
      ctx.drawImage(small, 0, 0, sw, sh, 0, 0, w, h);
      ctx.restore();
    } catch {
      // A context without filter support simply skips the glare.
    }
  }

  dispose() {
    if (this.base) this.base.width = 0;
    this.base = null;
    this.terrain = null;
    this.cellColour = null;
    this.canvas.width = 0;
  }
}

// Coherent over two rows, so a blade or a shingle keeps the same orientation
// instead of flickering between characters.
function hashSeed(gx, gy) {
  let n = Math.imul(gx + 7919, 374761393) ^ Math.imul((gy >> 1) + 104729, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return (n ^ (n >>> 16)) >>> 0;
}
