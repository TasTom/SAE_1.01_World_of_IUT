// The second refuge of a great region: a small place with its own bones, reached from
// the zone. `hamlet` in the region file says everything. See docs/REGION_FORMAT.md.
import { raiseMonuments, reachableCells, weave } from './zone-builder.mjs';
import { de } from './words.mjs';

export function buildHamlet({ story, hamlet, zone }) {
  const id = story.id + '.hamlet', [width, height] = hamlet.size;
  const fail = message => { throw new Error('Hameau ' + hamlet.name + ' : ' + message); };
  const grid = value => Array.from({ length: height }, () => Array(width).fill(value));
  const tiles = grid('.'), colors = grid(hamlet.ground), blocked = grid(false), entities = [];
  const inside = (x, y) => x > 0 && y > 0 && x < width - 1 && y < height - 1;
  const put = (x, y, char, color, solid = false) => { if (inside(x, y)) { tiles[y][x] = char; colors[y][x] = color; blocked[y][x] = solid; } };
  if (hamlet.cloth) for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) put(x, y, ...weave(hamlet.cloth, x, y));
  const area = { id, name: hamlet.name, subtitle: hamlet.subtitle, width, height, large: true, safe: true, hamlet: true, region: story.id, tiles, colors, blocked, entities, flora: [], houseLabels: [], arrive: hamlet.arrive, lightPoints: [] };
  const kept = new Set(), keep = ([x, y], r = 1) => { for (let j = y - r; j <= y + r; j++) for (let i = x - r; i <= x + r; i++) kept.add(i + ',' + j); };
  for (const [cx, cy, rx, ry, color, solid] of hamlet.patches || []) for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
    if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, solid ? '~' : (x + y) % 3 ? '.' : ',', color, !!solid);
  }
  const trodden = grid(false);
  for (const { width: wide = 1.2, points } of hamlet.ways) for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1], [bx, by] = points[i], steps = Math.ceil(Math.hypot(bx - ax, by - ay) * 2);
    for (let s = 0; s <= steps; s++) {
      const cx = ax + (bx - ax) * s / steps, cy = ay + (by - ay) * s / steps;
      for (let y = Math.floor(cy - wide); y <= cy + wide; y++) for (let x = Math.floor(cx - wide); x <= cx + wide; x++) if (inside(x, y) && (x - cx) ** 2 + (y - cy) ** 2 <= wide * wide) {
        trodden[y][x] = true; const wet = ['water', 'wood'].includes(colors[y][x]); put(x, y, wet ? '=' : (x + y) % 3 ? '.' : ':', wet ? 'wood' : 'path');
      }
    }
  }
  for (const [x, y, label] of hamlet.houses) {
    for (let j = y; j < y + 3; j++) for (let i = x; i < x + 8; i++) { if (!inside(i, j) || blocked[j][i] || trodden[j][i]) fail('une maison gêne le passage (' + x + ', ' + y + ').'); put(i, j, '/', 'roof', true); }
    for (let i = x - 1; i < x + 9; i++) for (let j = y; j < y + 5; j++) kept.add(i + ',' + j);
    area.houseLabels.push({ x, y, label });
  }
  const add = (key, [x, y], type, glyph, name, extra = {}) => {
    if (!inside(x, y) || blocked[y][x] || entities.some(e => e.x === x && e.y === y)) fail(key + ' n\'est pas sur un sol libre (' + x + ', ' + y + ').');
    entities.push({ id: id + '.' + key, x, y, type, glyph, name, ...extra }); keep([x, y]);
  };
  add('out', hamlet.exit, 'portal', '<', story.name, { to: story.id + '.wild', tx: zone.hamlet[0], ty: zone.hamlet[1] + 1 });
  add('camp', hamlet.camp, 'camp', '*', 'Le feu ' + de(hamlet.name), { region: story.id, rest: hamlet.rest });
  for (const sign of hamlet.signs || []) add(sign.id, sign.at, 'notice', '|', sign.name, { text: sign.text });
  for (const { at } of hamlet.folk) { if (blocked[at[1]][at[0]]) fail('un habitant est dans un mur (' + at + ').'); keep(at); }
  keep(hamlet.arrive);
  const free = (x, y) => inside(x, y) && !blocked[y][x] && !trodden[y][x] && !kept.has(x + ',' + y);
  raiseMonuments(area, hamlet.monuments, { inside, free, put, fail });
  for (const [index, [x, y, kind]] of (hamlet.trees || []).entries()) {
    const cells = [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]];
    if (!cells.every(([i, j]) => free(i, j))) fail('un arbre gêne le passage (' + x + ', ' + y + ').');
    for (const [i, j] of cells) put(i, j, 'o', kind === 'rock' ? 'slate' : 'leaf', true);
    area.flora.push({ x: x + 1, z: y + 1, kind, wide: 2.4, key: 71 + index * 19, cells });
  }
  for (let x = 0; x < width; x++) for (const y of [0, height - 1]) { tiles[y][x] = '-'; colors[y][x] = 'stone'; blocked[y][x] = true; }
  for (let y = 0; y < height; y++) for (const x of [0, width - 1]) { tiles[y][x] = '|'; colors[y][x] = 'stone'; blocked[y][x] = true; }
  const met = reachableCells(area, hamlet.arrive), near = (x, y) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => met.has((x + i) + ',' + (y + j)));
  for (const e of [...entities, ...hamlet.folk.map(({ at: [x, y], name }) => ({ id: name, x, y })), ...hamlet.houses.map(([x, y, label]) => ({ id: label, x: x + 4, y: y + 3 }))]) if (!near(e.x, e.y)) fail('impossible à atteindre : ' + e.id + '.');
  return area;
}
