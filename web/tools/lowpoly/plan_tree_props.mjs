// Place one biome-specific tree in each regional wild and shrine map.
// These trees are decorative and never alter the authored collision grid.
import { readFile, writeFile } from 'node:fs/promises';
import { REGIONS } from '../../src/campaign-content.mjs';
import { WORLD } from '../../src/world.mjs';
import { stablePropHash } from '../../src/prop-variation.mjs';

const file = new URL('../../assets/lowpoly/prop-placement.json', import.meta.url);
const data = JSON.parse(await readFile(file, 'utf8'));
const treeFor = {
  fen: 'willow-tree',
  peaks: 'pine-tree',
  coast: 'willow-tree',
  dunes: 'dead-tree',
  frost: 'pine-tree',
  wild: 'ancient-tree',
  ash: 'dead-tree',
  veil: 'ancient-tree',
};
const allowed = {
  'pine-tree': new Set(['grass', 'forestfloor', 'moss', 'snowground', 'snow',
    'rockfloor', 'stonefloor', 'slate']),
  'willow-tree': new Set(['marshfloor', 'wetground', 'shore', 'grass', 'moss',
    'forestfloor', 'sand']),
  'ancient-tree': new Set(['grass', 'forestfloor', 'moss', 'stonefloor', 'crystal']),
  'dead-tree': new Set(['sand', 'ash', 'stonefloor', 'rockfloor', 'snowground',
    'grass', 'crystal']),
};
const scales = {
  'pine-tree': .42,
  'willow-tree': .40,
  'ancient-tree': .46,
  'dead-tree': .40,
};

data.placements = data.placements.filter(item => !item.id.startsWith('tree-biome-'));
const occupiedByArea = new Map();
for (const item of data.placements) {
  if (item.area === '*') continue;
  if (!occupiedByArea.has(item.area)) occupiedByArea.set(item.area, new Set());
  occupiedByArea.get(item.area).add(`${Math.floor(item.x)}:${Math.floor(item.y)}`);
}

function candidates(area, asset, target, occupied) {
  const found = [];
  for (let radius = 0; radius <= 14; radius++) {
    for (let y = Math.floor(target.y) - radius; y <= Math.floor(target.y) + radius; y++) {
      for (let x = Math.floor(target.x) - radius; x <= Math.floor(target.x) + radius; x++) {
        if (x < 3 || y < 3 || x > 61 || y > 23) continue;
        if (Math.max(Math.abs(x + .5 - target.x), Math.abs(y + .5 - target.y)) !== radius) continue;
        if (area.blocked[y][x] || !allowed[asset].has(area.colors[y][x])) continue;
        if (area.entities.some(entity => Math.max(Math.abs(entity.x - x), Math.abs(entity.y - y)) <= 2)) continue;
        if ([...occupied].some(key => {
          const [ox, oy] = key.split(':').map(Number);
          return Math.max(Math.abs(ox - x), Math.abs(oy - y)) <= 2;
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
for (const region of REGIONS) {
  const asset = treeFor[region.id];
  if (!asset) throw new Error(`Arbre biome absent pour ${region.id}`);
  for (const stage of ['wild', 'shrine']) {
    const areaId = `${region.id}.${stage}`;
    const area = WORLD[areaId];
    const occupied = occupiedByArea.get(areaId) ?? new Set();
    const target = stage === 'wild' ? { x: 20.5, y: 6.5 } : { x: 50.5, y: 20.5 };
    const options = candidates(area, asset, target, occupied);
    if (!options.length) {
      skipped.push(`${areaId}/${asset}`);
      continue;
    }
    const point = options[0];
    data.placements.push({
      id: `tree-biome-${areaId.replaceAll('.', '-')}-${asset}`,
      asset,
      area: areaId,
      x: point.x,
      y: point.y,
      facing: 'down',
      scale: scales[asset],
    });
    occupied.add(`${Math.floor(point.x)}:${Math.floor(point.y)}`);
    added++;
  }
}

await writeFile(file, JSON.stringify(data, null, 2) + '\n', 'utf8');
console.log(`Biome trees planned: ${added}; total placements: ${data.placements.length}.`);
if (skipped.length) console.log(`Skipped unsuitable tree cells: ${skipped.join(', ')}`);
