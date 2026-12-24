// Turn the reviewed house candidates into published in-game placements.
// The activation was requested by the user on 2026-11-04. Visual review showed
// that each candidate sits inside an 8x3 blocked town facade, while the prefab
// art renders as a roughly 4x3 house at scale 0.66. A single 3x3 placement would
// shrink the house to a near-invisible fragment and leave most of the old facade
// visible, so every audited building receives a pair of 4x3 visuals (left and
// right halves) whose combined silhouette covers the full 8x3 block.
// Every covered cell is already blocked on the historical maps, so no walkable
// cell is blocked and no save migration is required.
import { readFile, writeFile } from 'node:fs/promises';
import { WIDTH, HEIGHT, WORLD } from '../../src/world.mjs';

const webRoot = new URL('../../', import.meta.url);
const readJson = async path => JSON.parse(await readFile(new URL(path, webRoot), 'utf8'));
const writeJson = async (path, value) =>
  writeFile(new URL(path, webRoot), `${JSON.stringify(value, null, 2)}\n`, 'utf8');

const houses = await readJson('assets/lowpoly/houses.json');
const plan = await readJson('assets/lowpoly/house-placement-candidates.json');
const audit = await readJson('assets/lowpoly/house-activation-audit.json');

if (houses.schemaVersion !== 1 || plan.schemaVersion !== 1 || audit.schemaVersion !== 1) {
  throw new Error('Version de donnees de maison invalide.');
}
if (plan.status !== 'candidate-pending-user-approval' || audit.status !== 'audit-pending-manual-approval') {
  throw new Error('Les maisons doivent encore etre en attente avant activation.');
}
if (audit.summary.collisionNeutral !== audit.summary.candidates ||
    audit.summary.needsReview !== 0 || audit.summary.saveMigrationRequired !== 0) {
  throw new Error('L audit d activation ne confirme pas une pose neutre pour toutes les maisons.');
}

// A town facade is authored by world.mjs `house()` as an 8x3 blocked rectangle.
// The audited candidate only recorded a 3x3 corner of it. Recover the real
// rectangle from the map so the published visuals can cover the whole facade.
function blockedComponent(area, x0, y0) {
  const seen = new Set([`${x0},${y0}`]);
  const queue = [[x0, y0]];
  const cells = [];
  while (queue.length) {
    const [x, y] = queue.pop();
    cells.push([x, y]);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy, key = `${nx},${ny}`;
      if (nx < 0 || ny < 0 || nx >= WIDTH || ny >= HEIGHT || seen.has(key)) continue;
      if (area.blocked[ny][nx] !== true) continue;
      seen.add(key);
      queue.push([nx, ny]);
    }
  }
  const xs = cells.map(cell => cell[0]), ys = cells.map(cell => cell[1]);
  return {
    x: Math.min(...xs),
    y: Math.min(...ys),
    width: Math.max(...xs) - Math.min(...xs) + 1,
    height: Math.max(...ys) - Math.min(...ys) + 1,
    cells,
  };
}

const candidates = new Map(plan.candidates.map(candidate => [candidate.id, candidate]));
const auditById = new Map(audit.candidates.map(candidate => [candidate.id, candidate]));
const placements = [];
// Scale that makes the 50x21-cell cottage art 4.13 tiles wide and 3.47 tiles
// tall, i.e. a 4x3 half-facade. The townhouse (48x24) becomes 3.96x3.96 tiles.
const PAIR_SCALE = .66;
// The sprite's opaque bottom sits two cells above its anchor. Lowering the
// anchor by 0.32 tile puts the porch exactly on the facade's last map row.
const PORCH_OFFSET = .32;
const FACADE_WIDTH = 8;
const FACADE_HEIGHT = 3;
const HALF_WIDTH = FACADE_WIDTH / 2;

for (const candidate of plan.candidates) {
  const item = auditById.get(candidate.id);
  const house = houses.assets[candidate.house];
  if (!item || !house) throw new Error(`Candidat ou maison inconnue : ${candidate.id}`);
  if (!item.collisionNeutral || item.doorBlocked || item.saveMigrationRequired) {
    throw new Error(`Candidat non neutre : ${candidate.id}`);
  }
  if (item.newlyBlockedCells.length || item.existingEntityConflicts.length || item.incomingPortalConflicts.length) {
    throw new Error(`Conflit non resolu pour ${candidate.id}`);
  }

  const area = WORLD[candidate.area];
  if (!area) throw new Error(`Zone inconnue : ${candidate.area}`);
  if (area.blocked[candidate.y][candidate.x] !== true) {
    throw new Error(`${candidate.id} ne commence pas sur un batiment bloque`);
  }
  const facade = blockedComponent(area, candidate.x, candidate.y);
  if (facade.x !== candidate.x || facade.y !== candidate.y ||
      facade.width !== FACADE_WIDTH || facade.height !== FACADE_HEIGHT) {
    throw new Error(`${candidate.id} n'est pas une facade 8x3 (${facade.x},${facade.y} ${facade.width}x${facade.height})`);
  }

  for (let half = 0; half < 2; half++) {
    const footprint = {
      x: facade.x + half * HALF_WIDTH,
      y: facade.y,
      width: HALF_WIDTH,
      height: FACADE_HEIGHT,
      // Entrance at the bottom centre of each half, i.e. one row south of the
      // blocked facade. This cell is walkable and free of entities.
      entrance: { x: HALF_WIDTH / 2, y: FACADE_HEIGHT },
    };
    const door = {
      x: footprint.x + footprint.entrance.x,
      y: footprint.y + footprint.entrance.y,
    };
    for (let y = footprint.y; y < footprint.y + footprint.height; y++) {
      for (let x = footprint.x; x < footprint.x + footprint.width; x++) {
        if (x < 0 || y < 0 || x >= WIDTH || y >= HEIGHT) throw new Error(`Empreinte hors carte : ${candidate.id}`);
        if (area.blocked[y][x] !== true) throw new Error(`${candidate.id} bloquerait une case praticable ${x},${y}`);
      }
    }
    if (door.x < 0 || door.y < 0 || door.x >= WIDTH || door.y >= HEIGHT) {
      throw new Error(`Porte hors carte pour ${candidate.id}`);
    }
    if (area.blocked[door.y][door.x] !== false) {
      throw new Error(`La porte de ${candidate.id} serait bloquee`);
    }
    if (area.entities.some(entity => entity.x === door.x && entity.y === door.y)) {
      throw new Error(`Un element occupe la porte de ${candidate.id}`);
    }

    placements.push({
      id: `${candidate.id}-${half ? 'right' : 'left'}`,
      candidateId: candidate.id,
      asset: candidate.house,
      area: candidate.area,
      // Ground anchor: bottom centre of the 4x3 half, lowered by the porch.
      x: footprint.x + footprint.width / 2,
      y: footprint.y + footprint.height + PORCH_OFFSET,
      facing: 'down',
      scale: PAIR_SCALE,
      occluder: true,
      // The renderer clears this rectangle before painting the pair, so no old
      // facade glyph shows through the sprite's transparent pixels.
      building: { x: facade.x, y: facade.y, width: facade.width, height: facade.height },
      footprint,
      door,
    });
  }
}

if (placements.length !== candidates.size * 2) throw new Error('Toutes les facades ne sont pas couvertes.');

await writeJson('assets/lowpoly/house-placement.json', {
  schemaVersion: 1,
  status: 'published-local',
  coordinateSystem: 'logical-tile-anchor',
  notes: 'Each audited 8x3 town facade receives a pair of 4x3 house visuals. Every covered cell is already blocked; each entrance stays walkable and free of entities. The renderer clears the facade rectangle behind the pair. No collision or save data changes.',
  facadeWidth: FACADE_WIDTH,
  facadeHeight: FACADE_HEIGHT,
  halfWidth: HALF_WIDTH,
  scale: PAIR_SCALE,
  porchOffset: PORCH_OFFSET,
  placements,
});

await writeJson('assets/lowpoly/house-activation.json', {
  schemaVersion: 1,
  status: 'activated-by-user-2026-11-04',
  decision: 'The user selected house prefab activation for this session.',
  sourceCandidates: 'assets/lowpoly/house-placement-candidates.json',
  sourceAudit: 'assets/lowpoly/house-activation-audit.json',
  placements: 'assets/lowpoly/house-placement.json',
  collisionPolicy: 'houses may only cover cells that are already blocked; every entrance cell stays walkable',
  saveMigrationRequired: false,
  counts: {
    candidates: plan.candidates.length,
    activated: placements.length,
    housesPerFacade: 2,
  },
  visualPolicy: 'Each 8x3 facade is covered by two 4x3 house sprites at scale 0.66; the old facade glyphs are cleared behind them.',
});

console.log(`Maisons activees : ${placements.length} placements dans ${new Set(placements.map(item => item.area)).size} zones.`);
