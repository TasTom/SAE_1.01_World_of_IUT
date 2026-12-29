// Multi-scale organic ASCII glyph atlas for the in-game WebGL2 renderer (Lumière +).
// Replaces a single uniform 3x5 terminal grid with 3 crisp supersampled printable-ASCII
// optical tiers packed into one GPU texture:
//   Band 0 (4x6 * dpr): fine living accents, lanterns, flowers, crystals, metal, creatures & NPCs
//   Band 1 (5x8 * dpr): engraved architecture (walls, pitched slate roofs, timber) & lush tree foliage
//   Band 2 (6x10 * dpr): broad organic ground planes (grass, paths, cobbles, water, snow, sand)
// Strictly printable ASCII (0x20..0x7E) with pure symbolic texture ramps (no stray alphabet noise).

export const ORGANIC_COLS = 12;

// 10 rows per scale band: 8 material texture ramps + 1 directional contour row + 1 particle/shimmer row.
// Every ramp is ordered dark -> bright with purely symbolic/graphic ASCII marks.
export const ORGANIC_RAMPS = Object.freeze([
  ' .,\'`":;/|\\^', // 0: grass & moss (blades, tufts, wind strokes)
  ' .,\'`-_:;~+*', // 1: earth, path, sand, snow, soil (sparse organic stipple)
  ' .,-~:=+*~#%', // 2: flowing water ripples & glints
  ' .,:;-=+*#%@', // 3: paving, stone masonry, boulders
  ' .,:;-=|+#%@', // 4: timber planks, beams & bark
  ' .,-_~:;=*#%', // 5: pitched roof slates & interlocking shingles
  ' .,\'"~:*%&#@', // 6: lush organic tree canopies & bushes
  ' .,:;-=+*#%@', // 7: fine accents, flowers, metal, lanterns, creatures
  ' |/\\-_^\'.,+*', // 8: directional edges & silhouette contours
  ' .\'*+^/\\~=#@', // 9: dedicated ASCII particles (rain / \, embers ^ *, runes +, foam ~)
]);

export const ORGANIC_ROWS = ORGANIC_RAMPS.length;

// Logical cell dimensions at ratio = 1 for the 3 optical tiers (fine, mid, ground).
export function organicTiers(ratio = 1) {
  const s = Math.max(1, Math.min(2, Math.round(ratio * 2) / 2));
  const fine = [Math.max(4, Math.round(4 * s)), Math.max(6, Math.round(6 * s))];
  const mid = [Math.max(5, Math.round(5 * s)), Math.max(7, Math.round(7 * s))];
  const ground = [Math.max(6, Math.round(6 * s)), Math.max(10, Math.round(10 * s))];
  const yFine = 0;
  const yMid = ORGANIC_ROWS * fine[1];
  const yGround = yMid + ORGANIC_ROWS * mid[1];
  const width = ORGANIC_COLS * ground[0];
  const height = yGround + ORGANIC_ROWS * ground[1];
  return {
    fine, mid, ground,
    offsets: [yFine, yMid, yGround],
    width, height,
  };
}

// Rasterizes all 3 optical tiers into a single single-channel alpha atlas (Uint8Array)
// using 4x supersampling + crisp ink sharpening so glyphs stay legible even at 4x6px.
export function buildOrganicAtlas(ratio = 1, createCanvas = () => document.createElement('canvas')) {
  const layout = organicTiers(ratio);
  const { fine, mid, ground, offsets, width, height } = layout;
  const data = new Uint8Array(width * height);
  const bands = [
    { size: fine, y0: offsets[0], weight: '600', boost: 1.32, floor: 20 },
    { size: mid, y0: offsets[1], weight: '600', boost: 1.26, floor: 20 },
    { size: ground, y0: offsets[2], weight: '500', boost: 1.20, floor: 22 },
  ];
  const ss = 4;
  const scratch = createCanvas();
  const ctx = scratch.getContext('2d', { willReadFrequently: true });

  for (const band of bands) {
    const [cw, ch] = band.size;
    const sw = cw * ss, sh = ch * ss;
    scratch.width = sw * ORGANIC_COLS;
    scratch.height = sh * ORGANIC_ROWS;
    ctx.clearRect(0, 0, scratch.width, scratch.height);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `${band.weight} ${Math.round(sh * 0.96)}px "Cascadia Mono", Consolas, "DejaVu Sans Mono", Menlo, monospace`;
    const advance = ctx.measureText('M').width || sw;
    const fitX = Math.min(1.18, (sw * 0.96) / advance);

    ORGANIC_RAMPS.forEach((ramp, row) => {
      const padded = ramp.padEnd(ORGANIC_COLS, ramp.at(-1));
      for (let col = 0; col < ORGANIC_COLS; col++) {
        const chGlyph = padded[col];
        if (chGlyph === ' ') continue;
        ctx.save();
        ctx.beginPath();
        ctx.rect(col * sw, row * sh, sw, sh);
        ctx.clip();
        ctx.translate(col * sw + sw * 0.5, row * sh + sh * 0.52);
        ctx.scale(fitX, 1);
        ctx.fillText(chGlyph, 0, 0);
        ctx.restore();
      }
    });

    const pixels = ctx.getImageData(0, 0, scratch.width, scratch.height).data;
    const bandColsPx = cw * ORGANIC_COLS;
    const bandRowsPx = ch * ORGANIC_ROWS;
    const area = ss * ss;
    for (let y = 0; y < bandRowsPx; y++) {
      for (let x = 0; x < bandColsPx; x++) {
        let sum = 0;
        for (let j = 0; j < ss; j++) {
          const rowBase = (y * ss + j) * scratch.width;
          for (let i = 0; i < ss; i++) sum += pixels[(rowBase + x * ss + i) * 4 + 3];
        }
        const avg = sum / area;
        const ink = Math.max(0, Math.min(255, Math.round((avg - band.floor) * band.boost)));
        data[(band.y0 + y) * width + x] = ink;
      }
    }
  }
  return { ...layout, data };
}
