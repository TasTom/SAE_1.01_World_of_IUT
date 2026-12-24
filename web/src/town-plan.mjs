// The village of a region written as one file. Every village keeps the same
// bones (two houses, a crossroads, a fire, an entrance to the depths), so its
// people and doors stay where the rules expect them; `town` in the region file
// gives it its own ground, trees and monuments. See docs/REGION_FORMAT.md.
import { raiseMonuments } from './zone-builder.mjs';

export function layTown(area, region) {
  const { town, story } = region;
  const width = area.blocked[0].length, height = area.blocked.length;
  const fail = message => { throw new Error('Village ' + story.town + ' : ' + message); };
  const inside = (x, y) => x > 0 && y > 0 && x < width - 1 && y < height - 1;
  const road = (x, y) => area.colors[y][x] === 'path';
  const kept = new Set(), keep = (x, y, r) => {
    for (let j = y - r; j <= y + r; j++) for (let i = x - r; i <= x + r; i++) kept.add(i + ',' + j);
  };
  for (const e of area.entities) keep(e.x, e.y, 1);
  for (const { at } of town.folk) keep(...at, 1);
  // In front of each house, and where a traveller lands.
  for (const house of area.houseLabels) for (let x = house.x - 1; x < house.x + 9; x++) for (let y = house.y - 1; y < house.y + 5; y++) kept.add(x + ',' + y);
  for (const [x, y] of [[2, 14], [62, 14], [30, 19], [31, 6], [31, 3]]) keep(x, y, 1);

  const free = (x, y) => inside(x, y) && !area.blocked[y][x] && !road(x, y) && !kept.has(x + ',' + y);
  const put = (x, y, char, color, solid = false) => { area.tiles[y][x] = char; area.colors[y][x] = color; area.blocked[y][x] = solid; };
  for (const [cx, cy, rx, ry, color, solid] of town.patches || []) {
    for (let y = Math.ceil(cy - ry); y <= cy + ry; y++) for (let x = Math.ceil(cx - rx); x <= cx + rx; x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 > 1 || !inside(x, y) || area.blocked[y][x] || road(x, y)) continue;
      if (!solid) put(x, y, (x + y) % 3 ? '.' : ',', color);
      else if (!kept.has(x + ',' + y)) put(x, y, (x + y * 2) % 5 ? '~' : '-', color, true);
    }
  }
  area.flora = [];
  raiseMonuments(area, town.monuments, { inside, free, put, fail });
  for (const [index, [x, y, kind]] of (town.trees || []).entries()) {
    const cells = [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]];
    if (!cells.every(([i, j]) => free(i, j))) fail('un arbre gêne le passage (' + x + ', ' + y + ').');
    for (const [i, j] of cells) put(i, j, kind === 'rock' ? '^' : 'o', kind === 'rock' ? 'slate' : 'leaf', true);
    area.flora.push({ x: x + 1, z: y + 1, kind, wide: 2.4, key: 53 + index * 19, cells });
  }
  return area;
}
