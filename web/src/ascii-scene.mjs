// Shared fine-grid constants for the Clairval study and every detailed map.
export const SCALE_X = 8, SCALE_Y = 4;

// Palette indices are part of the authored scenes. New entries extend it for regions.
export const INKS = [
  '#647f57', '#92ae77', '#b1bd87', '#cad3a4', '#373f35', '#948571',
  '#b5a98c', '#dfd3ae', '#82694e', '#b8996f', '#dbb980', '#789190',
  '#acbcb0', '#417786', '#72a9b0', '#bad5c8', '#476043', '#70925d',
  '#a0b77d', '#cfdaa6', '#e0b975', '#fff0bd', '#e2e0c2', '#756e5c',
  '#d0a08a', '#e0bfa5',
  // 26+ : region accents, enemies, lava and crystal lights.
  '#d46a5f', '#f0a35e', '#93d7c5', '#c9b6f2', '#e8e0a0',
  '#7fc3d9', '#d9b56b', '#b7d8e8', '#a6d18a', '#e08a6f', '#b9a7d8',
];

export const hash = (x, y) => {
  let n = Math.imul(x + 7919, 374761393) ^ Math.imul(y + 104729, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return (n ^ (n >>> 16)) >>> 0;
};

// Low-frequency terrain field. Two slow waves plus a drift make surfaces form
// clumps and clearings instead of an even hash carpet. The value stays around
// -2..2 so callers can threshold it to carve negative space.
export const field = (x, y) =>
  Math.sin(x * 0.071 + y * 0.031) + Math.cos(y * 0.093 - x * 0.017) + Math.sin((x + y) * 0.023);

// Vertical strands: one identifier per column and per tile row, so blades
// share a stem over several fine cells and read as strokes rather than dots.
export const strand = (x, y, rows = 4) => hash(x, Math.floor(y / rows));

export function cameraFor(x, y, width, height, viewWidth, viewHeight) {
  return {
    x: Math.max(0, Math.min(Math.max(0, width - viewWidth), x - viewWidth / 2)),
    y: Math.max(0, Math.min(Math.max(0, height - viewHeight), y - viewHeight / 2)),
  };
}
