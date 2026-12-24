// Recompute the sparse ground-cover placements from each authored map.
// The generator only chooses open, entity-free cells and never mutates WORLD.
import { readFile, writeFile } from 'node:fs/promises';
import { WORLD } from '../../src/world.mjs';
import { stablePropHash } from '../../src/prop-variation.mjs';

const file = new URL('../../assets/lowpoly/prop-placement.json', import.meta.url);
const data = JSON.parse(await readFile(file, 'utf8'));
const assets = {
  'grass-tuft': {
    scale: [.10, .13],
    colors: new Set(['grass', 'forestfloor', 'moss', 'wetground', 'marshfloor',
      'shore', 'sand', 'snowground', 'ash', 'stonefloor', 'rockfloor', 'slate',
      'stone', 'cobble', 'path', 'flower', 'crystal']),
  },
  'flower-cluster': {
    scale: [.105, .135],
    colors: new Set(['grass', 'forestfloor', 'moss', 'marshfloor', 'flower',
      'cobble', 'path', 'shore', 'sand', 'snowground', 'ash', 'stonefloor',
      'rockfloor', 'slate', 'crystal']),
  },
  'mushroom-cluster': {
    scale: [.11, .14],
    colors: new Set(['forestfloor', 'moss', 'wetground', 'marshfloor',
      'stonefloor', 'rockfloor', 'slate', 'stone', 'ash', 'snowground', 'crystal']),
  },
  'old-stump': {
    scale: [.13, .17],
    colors: new Set(['grass', 'forestfloor', 'moss', 'marshfloor', 'snowground',
      'ash', 'sand', 'rockfloor', 'stonefloor']),
  },
};
const directions = ['down', 'right', 'up', 'left'];
const accentFor = areaId => {
  if (areaId === 'crossroads') return 'flower-cluster';
  if (areaId === 'village') return 'flower-cluster';
  if (areaId === 'forest' || areaId === 'abbey') return 'mushroom-cluster';
  const [region, stage = 'town'] = areaId.split('.');
  if (stage === 'town') return region === 'frost' ? 'old-stump' : 'flower-cluster';
  if (['crypt', 'keep'].includes(stage)) return 'mushroom-cluster';
  if (region === 'forest' || region === 'volcanic' || region === 'frost') return 'old-stump';
  if (region === 'crystal') return 'mushroom-cluster';
  return 'old-stump';
};
const nearEntity = (area, x, y) => area.entities.some(entity =>
  Math.abs(entity.x - x) <= 2 && Math.abs(entity.y - y) <= 2);
const distanceFrom = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));

function candidatesFor(area, asset, occupied) {
  const rule = assets[asset];
  const candidates = [];
  for (let y = 3; y < 24; y++) {
    for (let x = 3; x < 63; x++) {
      if (area.blocked[y][x] || nearEntity(area, x, y)) continue;
      if (!rule.colors.has(area.colors[y][x])) continue;
      if (occupied.has(`${x}:${y}`)) continue;
      const openNeighbours = [
        area.blocked[y - 1][x], area.blocked[y + 1][x],
        area.blocked[y][x - 1], area.blocked[y][x + 1],
      ].filter(blocked => !blocked).length;
      if (openNeighbours < 2) continue;
      candidates.push({ x: x + .5, y: y + .5 });
    }
  }
  return candidates.sort((a, b) =>
    stablePropHash(`${area.id}:${asset}:${a.x}:${a.y}`) -
    stablePropHash(`${area.id}:${asset}:${b.x}:${b.y}`));
}

function chooseSpaced(candidates, count, occupied) {
  const chosen = [];
  for (const candidate of candidates) {
    if (chosen.some(item => distanceFrom(item, candidate) < 5)) continue;
    if ([...occupied].some(key => {
      const [x, y] = key.split(':').map(Number);
      return distanceFrom({ x, y }, candidate) < 3;
    })) continue;
    chosen.push(candidate);
    if (chosen.length === count) break;
  }
  if (chosen.length < count) {
    for (const candidate of candidates) {
      if (chosen.includes(candidate)) continue;
      chosen.push(candidate);
      if (chosen.length === count) break;
    }
  }
  return chosen;
}

data.placements = data.placements.filter(item => !item.id.startsWith('ground-'));
const existingByArea = new Map();
for (const item of data.placements) {
  if (item.area === '*') continue;
  if (!existingByArea.has(item.area)) existingByArea.set(item.area, new Set());
  existingByArea.get(item.area).add(`${Math.floor(item.x)}:${Math.floor(item.y)}`);
}
let added = 0;
const skipped = [];
for (const area of Object.values(WORLD)) {
  if (/^rift-\d+$/.test(area.id)) continue;
  const assetsToPlace = ['grass-tuft', accentFor(area.id)];
  const areaCells = new Set(existingByArea.get(area.id) ?? []);
  for (const asset of assetsToPlace) {
    const candidates = candidatesFor(area, asset, areaCells);
    if (!candidates.length) {
      skipped.push(`${area.id}/${asset}`);
      continue;
    }
    const [point] = chooseSpaced(candidates, 1, areaCells);
    const hash = stablePropHash(`${area.id}:${asset}:${point.x}:${point.y}`);
    const minScale = assets[asset].scale[0];
    const maxScale = assets[asset].scale[1];
    data.placements.push({
      id: `ground-${area.id.replaceAll('.', '-')}-${asset}`,
      asset,
      area: area.id,
      x: point.x,
      y: point.y,
      facing: directions[hash % directions.length],
      scale: Number((minScale + (hash >>> 5) % 7 / 6 * (maxScale - minScale)).toFixed(3)),
    });
    areaCells.add(`${Math.floor(point.x)}:${Math.floor(point.y)}`);
    added++;
  }
}

await writeFile(file, JSON.stringify(data, null, 2) + '\n', 'utf8');
console.log(`Ground props planned: ${added}; total placements: ${data.placements.length}.`);
if (skipped.length) console.log(`Skipped unsuitable ground cells: ${skipped.join(', ')}`);
