// Recompute sparse ruin clusters for shrines, crypts, keeps and the Citadel.
// The modules remain decorative and never alter collision or save data.
import { readFile, writeFile } from 'node:fs/promises';
import { REGIONS } from '../../src/campaign-content.mjs';
import { WORLD } from '../../src/world.mjs';
import { stablePropHash } from '../../src/prop-variation.mjs';

const file = new URL('../../assets/lowpoly/prop-placement.json', import.meta.url);
const data = JSON.parse(await readFile(file, 'utf8'));
const directions = ['down', 'right', 'up', 'left'];
const stoneColors = new Set([
  'stone', 'stonefloor', 'rockfloor', 'slate', 'cobble', 'ash',
  'snowground', 'sand', 'crystal', 'grass', 'forestfloor', 'moss',
  'marshfloor', 'shore',
]);
const scales = {
  'broken-wall': .29,
  'ruined-corner': .28,
  'broken-arch': .29,
  'rubble-pile': .145,
};

function pairFor(areaId) {
  if (areaId === 'abbey') {
    return [{ asset: 'broken-wall', x: 12.5, y: 20.5 }, { asset: 'rubble-pile', x: 48.5, y: 20.5 }];
  }
  if (areaId === 'citadel') {
    return [{ asset: 'broken-arch', x: 10.5, y: 20.5 }, { asset: 'ruined-corner', x: 50.5, y: 10.5 }];
  }
  if (areaId === 'crossroads') {
    return [{ asset: 'ruined-corner', x: 10.5, y: 20.5 }, { asset: 'rubble-pile', x: 54.5, y: 10.5 }];
  }
  const stage = areaId.split('.')[1];
  if (stage === 'shrine') {
    return [{ asset: 'broken-arch', x: 40.5, y: 17.5 }, { asset: 'rubble-pile', x: 12.5, y: 21.5 }];
  }
  if (stage === 'crypt') {
    return [{ asset: 'broken-wall', x: 12.5, y: 12.5 }, { asset: 'rubble-pile', x: 52.5, y: 20.5 }];
  }
  return [{ asset: 'ruined-corner', x: 8.5, y: 20.5 }, { asset: 'broken-wall', x: 55.5, y: 12.5 }];
}

const areas = [
  'abbey',
  ...REGIONS.flatMap(region => [
    `${region.id}.shrine`, `${region.id}.crypt`, `${region.id}.keep`,
  ]),
  'crossroads', 'citadel',
];

data.placements = data.placements.filter(item => !item.id.startsWith('ruin-'));
const occupiedByArea = new Map();
for (const item of data.placements) {
  if (item.area === '*') continue;
  if (!occupiedByArea.has(item.area)) occupiedByArea.set(item.area, new Set());
  occupiedByArea.get(item.area).add(`${Math.floor(item.x)}:${Math.floor(item.y)}`);
}

function distance(a, b) {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
}

function candidates(area, target, occupied) {
  const found = [];
  for (let radius = 0; radius <= 12; radius++) {
    for (let y = Math.floor(target.y) - radius; y <= Math.floor(target.y) + radius; y++) {
      for (let x = Math.floor(target.x) - radius; x <= Math.floor(target.x) + radius; x++) {
        if (x < 3 || y < 3 || x > 61 || y > 23) continue;
        if (Math.max(Math.abs(x + .5 - target.x), Math.abs(y + .5 - target.y)) !== radius) continue;
        if (area.blocked[y][x] || !stoneColors.has(area.colors[y][x])) continue;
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
    stablePropHash(`${area.id}:${a.x}:${a.y}`) - stablePropHash(`${area.id}:${b.x}:${b.y}`));
}

let added = 0;
const skipped = [];
for (const areaId of areas) {
  const area = WORLD[areaId];
  if (!area) throw new Error(`Zone inconnue : ${areaId}`);
  const occupied = occupiedByArea.get(areaId) ?? new Set();
  const chosen = [];
  for (const rule of pairFor(areaId)) {
    const options = candidates(area, rule, occupied).filter(point =>
      chosen.every(item => distance(item, point) >= 4));
    if (!options.length) {
      skipped.push(`${areaId}/${rule.asset}`);
      continue;
    }
    const point = options[0];
    const hash = stablePropHash(`${areaId}:${rule.asset}:${point.x}:${point.y}`);
    data.placements.push({
      id: `ruin-${areaId.replaceAll('.', '-')}-${rule.asset}`,
      asset: rule.asset,
      area: areaId,
      x: point.x,
      y: point.y,
      facing: directions[hash % directions.length],
      scale: scales[rule.asset],
    });
    chosen.push(point);
    occupied.add(`${Math.floor(point.x)}:${Math.floor(point.y)}`);
    added++;
  }
}

await writeFile(file, JSON.stringify(data, null, 2) + '\n', 'utf8');
console.log(`Ruin props planned: ${added}; total placements: ${data.placements.length}.`);
if (skipped.length) console.log(`Skipped unsuitable ruin cells: ${skipped.join(', ')}`);
