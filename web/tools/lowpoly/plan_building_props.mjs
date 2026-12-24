// Recompute modular architecture dressing in the towns. The pieces are
// decorative overlays on open cells; historical collision masks stay intact.
import { readFile, writeFile } from 'node:fs/promises';
import { REGIONS } from '../../src/campaign-content.mjs';
import { WORLD } from '../../src/world.mjs';
import { stablePropHash } from '../../src/prop-variation.mjs';

const file = new URL('../../assets/lowpoly/prop-placement.json', import.meta.url);
const data = JSON.parse(await readFile(file, 'utf8'));
const scale = {
  'market-awning': .26,
  'porch-roof': .24,
  'timber-wall': .26,
  'town-gate': .22,
};
const allowed = {
  'market-awning': new Set(['grass', 'path', 'cobble', 'wood', 'marshfloor',
    'sand', 'snowground', 'ash', 'stonefloor', 'rockfloor']),
  'porch-roof': new Set(['grass', 'path', 'cobble', 'wood', 'marshfloor',
    'sand', 'snowground', 'ash', 'stonefloor']),
  'timber-wall': new Set(['grass', 'path', 'cobble', 'marshfloor', 'sand',
    'snowground', 'ash', 'stonefloor', 'rockfloor']),
  'town-gate': new Set(['path', 'cobble', 'wood', 'stonefloor', 'stone']),
};

const rules = [];
rules.push(
  ['village', 'market-awning', 45.5, 12.5],
  ['village', 'porch-roof', 10.5, 9.5],
  ['village', 'timber-wall', 15.5, 20.5],
);
for (const region of REGIONS) {
  const town = `${region.id}.town`;
  rules.push(
    [town, 'market-awning', 52.5, 12.5],
    [town, 'porch-roof', 46.5, 9.5],
    [town, 'timber-wall', 18.5, 12.5],
    [town, 'town-gate', 5.5, 14.5],
  );
}

data.placements = data.placements.filter(item => !item.id.startsWith('building-'));
const occupiedByArea = new Map();
for (const item of data.placements) {
  if (item.area === '*') continue;
  if (!occupiedByArea.has(item.area)) occupiedByArea.set(item.area, new Set());
  occupiedByArea.get(item.area).add(`${Math.floor(item.x)}:${Math.floor(item.y)}`);
}

function candidates(area, asset, target, occupied) {
  const found = [];
  for (let radius = 0; radius <= 6; radius++) {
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
for (const [areaId, asset, tx, ty] of rules) {
  const area = WORLD[areaId];
  const occupied = occupiedByArea.get(areaId) ?? new Set();
  const options = candidates(area, asset, { x: tx, y: ty }, occupied);
  if (!options.length) {
    skipped.push(`${areaId}/${asset}`);
    continue;
  }
  const point = options[0];
  data.placements.push({
    id: `building-${areaId.replaceAll('.', '-')}-${asset}`,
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
console.log(`Building props planned: ${added}; total placements: ${data.placements.length}.`);
if (skipped.length) console.log(`Skipped unsuitable building cells: ${skipped.join(', ')}`);
