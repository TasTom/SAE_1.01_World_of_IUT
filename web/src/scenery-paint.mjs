// Authored surface compositions. Never change collision grids or quest entities here.
// Sparse ground marks keep the silhouettes and interactive glyphs legible at 65 x 27.
export function inside(a, x, y) {
  return x > 0 && y > 0 && y < a.tiles.length - 1 && x < a.tiles[0].length - 1;
}
export function ground(a, x, y, char, color) {
  if (!inside(a, x, y) || a.blocked[y][x]) return;
  a.tiles[y][x] = char;
  a.colors[y][x] = color;
}
export function base(a, color) {
  for (let y = 1; y < a.tiles.length - 1; y++) for (let x = 1; x < a.tiles[y].length - 1; x++) {
    const n = (x * 17 + y * 31 + x * y * 3) % 37;
    ground(a, x, y, n < 3 ? ',' : n < 9 ? '.' : ' ', color);
  }
}
export function field(a, cx, cy, rx, ry, draw) {
  for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
    if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) {
      const [char, color] = draw(x, y);
      ground(a, x, y, char, color);
    }
  }
}
export function trail(a, points, radius = 0, color = 'path') {
  for (let i = 1; i < points.length; i++) {
    const [sx, sy] = points[i - 1], [ex, ey] = points[i];
    const steps = Math.max(Math.abs(ex - sx), Math.abs(ey - sy));
    for (let n = 0; n <= steps; n++) {
      const x = Math.round(sx + (ex - sx) * n / (steps || 1));
      const y = Math.round(sy + (ey - sy) * n / (steps || 1));
      field(a, x, y, radius + .65, radius * .5 + .6,
        (px, py) => [(px + py) % 3 === 0 ? ':' : '.', color]);
    }
  }
}
export function lettering(a, x, y, text, color = 'gold') {
  [...text].forEach((char, dx) => ground(a, x + dx, y, char, color));
}
export function solidArt(a, x, y, rows, color) {
  rows.forEach((row, dy) => [...row].forEach((char, dx) => {
    if (inside(a, x + dx, y + dy) && a.blocked[y + dy][x + dx] && char !== ' ') {
      a.tiles[y + dy][x + dx] = char;
      a.colors[y + dy][x + dx] = color;
    }
  }));
}

