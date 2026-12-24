// Sprite quantisation for the detailed map.
//
// The published sprites are high-resolution character art (up to 64 x 32 cells)
// drawn at a small scale to fit a tile. Painting those cells directly inside a
// few pixels turns them into moire. The map renderer instead samples the art
// down to one display character per cell: the silhouette and its palette are
// kept, and every mark stays legible at the current font size.

const weight = code => {
  const ch = String.fromCharCode(code);
  if ('#%@&8BWM$'.includes(ch)) return 6;
  if ('*+oOxX'.includes(ch)) return 5;
  if ('=:/\\|'.includes(ch)) return 4;
  if (';~-'.includes(ch)) return 3;
  if (',.`\'"'.includes(ch)) return 2;
  return 1;
};

export function gridFrame(frame, cols, rows) {
  const width = Math.max(1, Math.round(cols));
  const height = Math.max(1, Math.round(rows));
  if (width >= frame.width && height >= frame.height) {
    return { ...frame, anchor: { x: frame.anchor?.x ?? Math.floor(frame.width / 2), y: frame.anchor?.y ?? frame.height - 1 } };
  }
  const glyphs = new Uint8Array(width * height).fill(32);
  const inks = new Uint8Array(width * height);
  const bw = frame.width / width, bh = frame.height / height;
  for (let r = 0; r < height; r++) for (let c = 0; c < width; c++) {
    const x0 = Math.floor(c * bw), x1 = Math.max(x0 + 1, Math.ceil((c + 1) * bw));
    const y0 = Math.floor(r * bh), y1 = Math.max(y0 + 1, Math.ceil((r + 1) * bh));
    const cx = (x0 + x1 - 1) / 2, cy = (y0 + y1 - 1) / 2;
    let best = -1, bestScore = -Infinity;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const i = y * frame.width + x, code = frame.glyphs[i];
      if (code === 32) continue;
      const cover = frame.coverage ? frame.coverage[i] / 255 : 1;
      // Coverage keeps lit faces; the centre bias keeps thin outlines.
      const score = cover * 4 + weight(code) * 0.12 - Math.hypot(x - cx, y - cy) * 0.05;
      if (score > bestScore) { bestScore = score; best = i; }
    }
    if (best < 0) continue;
    glyphs[r * width + c] = frame.glyphs[best];
    inks[r * width + c] = frame.inks[best];
  }
  return {
    ...frame, width, height, glyphs, inks,
    anchor: {
      x: Math.round(((frame.anchor?.x ?? frame.width / 2) / frame.width) * width),
      y: Math.round(((frame.anchor?.y ?? frame.height - 1) / frame.height) * height),
    },
  };
}
