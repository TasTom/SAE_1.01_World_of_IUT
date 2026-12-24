// Recompute the small furniture clusters near authored town services.
// Placements stay decorative, use open cells and never touch WORLD geometry.
import { readFile, writeFile } from 'node:fs/promises';
import { REGIONS } from '../../src/campaign-content.mjs';
import { WORLD } from '../../src/world.mjs';
import { stablePropHash } from '../../src/prop-variation.mjs';

const file = new URL('../../assets/lowpoly/prop-placement.json', import.meta.url);
const data = JSON.parse(await readFile(file, 'utf8'));
const directions = ['down', 'right', 'up', 'left'];
const townRules = [
  { asset: 'barrel', x: 17.5, y: 12.5, scale: .135 },
  { asset: 'crate', x: 47.5, y: 12.5, scale: .13 },
  { asset: 'bench', x: 34.5, y: 18.5, scale: .145 },
];
const villageRules = [
  { asset: 'barrel', x: 18.5, y: 18.5, scale: .14 },
  { asset: 'crate', x: 44.5, y: 18.5, scale: .135 },
  { asset: 'bench', x: 34.5, y: 18.5, scale: .15 },
  { asset: 'signpost', x: 56.5, y: 13.5, scale: .12 },
];
const crossroadsRules = [
  { asset: 'signpost', x: 35.5, y: 13.5, scale: .12 },
];

data.placements = data.placements.filter(item => !item.id.startsWith('furniture-'));
const occupiedByArea = new Map();
for (const item of data.placements) {
  if (item.area === '*') continue;
  if (!occupiedByArea.has(item.area)) occupiedByArea.set(item.area, new Set());
  occupiedByArea.get(item.area).add(`${Math.floor(item.x)}:${Math.floor(item.y)}`);
}

function nearbyCandidates(area, targetX, targetY, occupied) {
  const candidates = [];
  for (let radius = 0; radius <= 3; radius++) {
    for (let y = Math.floor(targetY) - radius; y <= Math.floor(targetY) + radius; y++) {
      for (let x = Math.floor(targetX) - radius; x <= Math.floor(targetX) + radius; x++) {
        if (x < 2 || y < 2 || x > 62 || y > 24) continue;
        if (Math.max(Math.abs(x + .5 - targetX), Math.abs(y + .5 - targetY)) !== radius) continue;
        if (area.blocked[y][x] || occupied.has(`${x}:${y}`)) continue;
        if (area.entities.some(entity => entity.x === x && entity.y === y)) continue;
        candidates.push({ x: x + .5, y: y + .5 });
      }
    }
    if (candidates.length) break;
  }
  return candidates.sort((a, b) =>
    stablePropHash(`${area.id}:${a.x}:${a.y}`) - stablePropHash(`${area.id}:${b.x}:${b.y}`));
}

let added = 0;
for (const areaId of ['village', ...REGIONS.map(region => `${region.id}.town`), 'crossroads']) {
  const area = WORLD[areaId];
  if (!area) throw new Error(`Zone inconnue : ${areaId}`);
  const occupied = occupiedByArea.get(areaId) ?? new Set();
  const rules = areaId === 'village' ? villageRules
    : areaId === 'crossroads' ? crossroadsRules
      : townRules;
  for (const rule of rules) {
    const candidates = nearbyCandidates(area, rule.x, rule.y, occupied);
    if (!candidates.length) throw new Error(`Aucune case libre pour ${areaId}/${rule.asset}`);
    const point = candidates[0];
    const hash = stablePropHash(`${areaId}:${rule.asset}:${point.x}:${point.y}`);
    data.placements.push({
      id: `furniture-${areaId.replaceAll('.', '-')}-${rule.asset}`,
      asset: rule.asset,
      area: areaId,
      x: point.x,
      y: point.y,
      facing: directions[hash % directions.length],
      scale: rule.scale,
    });
    occupied.add(`${Math.floor(point.x)}:${Math.floor(point.y)}`);
    added++;
  }
}

await writeFile(file, JSON.stringify(data, null, 2) + '\n', 'utf8');
console.log(`Town furniture planned: ${added}; total placements: ${data.placements.length}.`);
