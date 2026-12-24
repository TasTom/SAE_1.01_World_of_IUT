// Place bridge modules on authored wood, stone or shore cells. They never
// change the collision grid: they only add readable surface detail.
import { readFile, writeFile } from 'node:fs/promises';
import { WORLD } from '../../src/world.mjs';
import { stablePropHash } from '../../src/prop-variation.mjs';

const file = new URL('../../assets/lowpoly/prop-placement.json', import.meta.url);
const data = JSON.parse(await readFile(file, 'utf8'));
const rules = [
  ['village', 'plank-bridge', 53.5, 14.5],
  ['fen.town', 'plank-bridge', 45.5, 14.5],
  ['fen.wild', 'rope-bridge', 45.5, 14.5],
  ['fen.crypt', 'broken-bridge', 45.5, 14.5],
  ['coast.town', 'plank-bridge', 28.5, 14.5],
  ['coast.wild', 'rope-bridge', 30.5, 14.5],
  ['coast.wild', 'broken-bridge', 50.5, 14.5],
  ['coast.crypt', 'stone-bridge', 30.5, 14.5],
  ['coast.keep', 'plank-bridge', 30.5, 14.5],
  ['veil.wild', 'stone-bridge', 40.5, 14.5],
  ['veil.shrine', 'stone-bridge', 40.5, 14.5],
  ['crossroads', 'stone-bridge', 40.5, 14.5],
];
const allowed = {
  'plank-bridge': new Set(['wood', 'shore', 'cobble']),
  'rope-bridge': new Set(['wood', 'shore', 'marshfloor', 'cobble']),
  'stone-bridge': new Set(['stone', 'stonefloor', 'cobble', 'slate', 'crystal']),
  'broken-bridge': new Set(['wood', 'shore', 'stonefloor', 'cobble']),
};
const scale = {
  'plank-bridge': .29,
  'stone-bridge': .29,
  'rope-bridge': .27,
  'broken-bridge': .27,
};

data.placements = data.placements.filter(item => !item.id.startsWith('bridge-'));
const occupiedByArea = new Map();
for (const item of data.placements) {
  if (item.area === '*') continue;
  if (!occupiedByArea.has(item.area)) occupiedByArea.set(item.area, new Set());
  occupiedByArea.get(item.area).add(`${Math.floor(item.x)}:${Math.floor(item.y)}`);
}

function candidates(area, target, asset, occupied) {
  const found = [];
  for (let radius = 0; radius <= 5; radius++) {
    for (let y = Math.floor(target.y) - radius; y <= Math.floor(target.y) + radius; y++) {
      for (let x = Math.floor(target.x) - radius; x <= Math.floor(target.x) + radius; x++) {
        if (x < 3 || y < 3 || x > 61 || y > 23) continue;
        if (Math.max(Math.abs(x + .5 - target.x), Math.abs(y + .5 - target.y)) !== radius) continue;
        if (area.blocked[y][x] || !allowed[asset].has(area.colors[y][x])) continue;
        if (area.entities.some(entity => Math.abs(entity.x - x) <= 1 && Math.abs(entity.y - y) <= 1)) continue;
        if ([...occupied].some(key => {
          const [ox, oy] = key.split(':').map(Number);
          return Math.abs(ox - x) <= 1 && Math.abs(oy - y) <= 1;
        })) continue;
        found.push({ x: x + .5, y: y + .5 });
      }
    }
    if (found.length) break;
  }
  return found.sort((a, b) =>
    stablePropHash(`${area.id}:${asset}:${a.x}:${a.y}`) -
    stablePropHash(`${area.id}:${asset}:${b.x}:${b.y}`));
}

let added = 0;
const skipped = [];
for (const [areaId, asset, tx, ty] of rules) {
  const area = WORLD[areaId];
  if (!area) throw new Error(`Zone inconnue : ${areaId}`);
  const occupied = occupiedByArea.get(areaId) ?? new Set();
  const options = candidates(area, { x: tx, y: ty }, asset, occupied);
  if (!options.length) {
    skipped.push(`${areaId}/${asset}`);
    continue;
  }
  const point = options[0];
  data.placements.push({
    id: `bridge-${areaId.replaceAll('.', '-')}-${asset}`,
    asset,
    area: areaId,
    x: point.x,
    y: point.y,
    facing: 'down',
    scale: scale[asset],
  });
  occupied.add(`${Math.floor(point.x)}:${Math.floor(point.y)}`);
  added++;
}

await writeFile(file, JSON.stringify(data, null, 2) + '\n', 'utf8');
console.log(`Bridge props planned: ${added}; total placements: ${data.placements.length}.`);
if (skipped.length) console.log(`Skipped unsuitable bridge cells: ${skipped.join(', ')}`);
