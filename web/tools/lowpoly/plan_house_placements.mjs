// Propose house-prefab footprints on already-blocked town buildings.
// This is a review plan only: it does not edit maps, collisions or saves.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WIDTH, HEIGHT, WORLD } from '../../src/world.mjs';

const webRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const housesPath = resolve(webRoot, 'assets/lowpoly/houses.json');
const outputPath = resolve(webRoot, 'assets/lowpoly/house-placement-candidates.json');
const reviewPath = resolve(webRoot, 'artifacts/house-placement-review-20261104/index.html');
const houses = JSON.parse(await readFile(housesPath, 'utf8'));

const towns = [
  'village',
  'fen.town', 'peaks.town', 'coast.town', 'dunes.town',
  'frost.town', 'wild.town', 'ash.town', 'veil.town', 'moor.town',
];
const buildingColors = new Set([
  'roof', 'wood', 'copper', 'slate', 'stone', 'grass', 'moss', 'sand', 'crystal',
]);

function footprintCells(plot, footprint) {
  const cells = [];
  for (let y = plot.y; y < plot.y + footprint.height; y++) {
    for (let x = plot.x; x < plot.x + footprint.width; x++) cells.push({ x, y });
  }
  return cells;
}

function validateCandidate(area, plot, house) {
  const { width, height, entrance } = house.footprint;
  const cells = footprintCells(plot, house.footprint);
  if (cells.some(cell => !area.blocked[cell.y]?.[cell.x])) return null;
  if (cells.some(cell => !buildingColors.has(area.colors[cell.y][cell.x]))) return null;
  const door = { x: plot.x + entrance.x, y: plot.y + entrance.y };
  if (area.blocked[door.y]?.[door.x] !== false) return null;
  if (area.entities.some(entity => entity.x === door.x && entity.y === door.y)) return null;
  if (area.entities.some(entity =>
    entity.x >= plot.x && entity.x < plot.x + width &&
    entity.y >= plot.y && entity.y < plot.y + height)) return null;
  const roofRun = 8;
  let longRun = true;
  for (let x = plot.x; x < plot.x + roofRun; x++) {
    if (!area.blocked[plot.y]?.[x]) {
      longRun = false;
      break;
    }
  }
  return longRun ? { ...plot, door, cells } : null;
}

const candidates = [];
for (const areaId of towns) {
  const area = WORLD[areaId];
  const plots = [];
  for (let y = 3; y <= 21; y++) {
    for (let x = 3; x <= 52; x++) {
      const left = validateCandidate(area, { x, y }, houses.assets.cottage);
      if (left) plots.push(left);
    }
  }
  // The lower row of town facades starts below y = 21 (FORGE and HERBES in
  // Clairval). Scan the rest of the map so those facades are covered too.
  for (let y = 22; y <= HEIGHT - houses.assets.cottage.footprint.height; y++) {
    for (let x = 3; x <= WIDTH - 8; x++) {
      const left = validateCandidate(area, { x, y }, houses.assets.cottage);
      if (left) plots.push(left);
    }
  }
  const uniquePlots = [];
  for (const plot of plots) {
    if (uniquePlots.some(existing => existing.x === plot.x && existing.y === plot.y)) continue;
    uniquePlots.push(plot);
  }
  if (uniquePlots.length < 2) {
    throw new Error(`Deux empreintes de maison sont requises pour ${areaId}`);
  }
  uniquePlots.sort((a, b) => a.y - b.y || a.x - b.x);
  // Every authored town facade gets a candidate. Clairval has four `house()`
  // blocks (AUBERGE, ARCHIVES, FORGE, HERBES); the other towns have two. The
  // first pair keeps the historical ids so existing placements stay stable.
  // Named facades use their matching prefab when one exists.
  const labelByFacade = new Map((area.houseLabels || []).map(item => [`${item.x},${item.y}`, item.label]));
  const prefabByLabel = { FORGE: 'forge', HERBES: 'herbalist' };
  uniquePlots.forEach((plot, index) => {
    const label = labelByFacade.get(`${plot.x},${plot.y}`);
    const override = prefabByLabel[label];
    const houseId = override || (index % 2 === 0 ? 'cottage' : 'townhouse');
    const house = houses.assets[houseId];
    if (!house) throw new Error(`Prefab inconnu pour ${areaId} : ${houseId}`);
    const valid = validateCandidate(area, plot, house);
    if (!valid) throw new Error(`Empreinte ${houseId} invalide pour ${areaId}`);
    const pair = Math.floor(index / 2);
    const suffix = override ? '' : pair === 0 ? '' : `-${pair + 1}`;
    candidates.push({
      id: `house-plan-${areaId.replaceAll('.', '-')}-${houseId}${suffix}`,
      area: areaId,
      house: houseId,
      x: plot.x,
      y: plot.y,
      footprint: house.footprint,
      door: valid.door,
      collision: 'already-blocked',
      status: 'candidate-pending-user-approval',
    });
  });
}

const result = {
  schemaVersion: 1,
  status: 'candidate-pending-user-approval',
  collisionPolicy: 'footprint covers only cells already blocked in the current map',
  houses: Object.fromEntries(Object.entries(houses.assets).map(([id, house]) => [id, {
    label: house.label,
    footprint: house.footprint,
    source: house.source,
    sourceSha256: house.sourceSha256,
  }])),
  candidates,
};
await writeFile(outputPath, JSON.stringify(result, null, 2) + '\n', 'utf8');

const rows = candidates.map(candidate => `<tr><td>${candidate.area}</td><td>${candidate.house}</td>
  <td>${candidate.x}, ${candidate.y}</td><td>${candidate.footprint.width} x ${candidate.footprint.height}</td>
  <td>${candidate.door.x}, ${candidate.door.y}</td><td>${candidate.collision}</td></tr>`).join('');
const page = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Vaeloria - empreintes de maisons</title><style>
:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#08100e;color:#e9e1ce;font:16px/1.5 system-ui,sans-serif}main{max-width:1150px;margin:auto;padding:30px}h1{font:34px Georgia,serif;color:#e8c381;margin:0}p{color:#b9c7b9}.warning{border-left:4px solid #d08a5b;background:#241814;padding:12px 15px}table{width:100%;border-collapse:collapse;margin-top:20px;font-size:14px}th,td{padding:8px;border-bottom:1px solid #31453e;text-align:left}th{color:#e6c684}a{color:#e8c381}
</style></head><body><main><h1>Maisons — plan de pose</h1><p class="warning">Statut : <strong>candidate-pending-user-approval</strong>. Ces positions ne sont pas publiées dans le jeu. Chaque empreinte couvre uniquement des cases déjà bloquées ; la porte proposée est sur une case libre.</p><p>Toutes les façades de ville existantes sont proposées : quatre à Clairval (AUBERGE, ARCHIVES, FORGE, HERBES) et deux dans chacune des huit autres villes. Cette revue ne modifie ni les collisions, ni les entités, ni les sauvegardes.</p><table><thead><tr><th>Lieu</th><th>Maison</th><th>Origine</th><th>Empreinte</th><th>Porte</th><th>Collision</th></tr></thead><tbody>${rows}</tbody></table><p><a href="../">Retour au jeu</a> · <a href="../../assets/lowpoly/house-placement-candidates.json">JSON des candidats</a></p></main></body></html>`;
await mkdir(dirname(reviewPath), { recursive: true });
await writeFile(reviewPath, page, 'utf8');
console.log(`House candidates: ${candidates.length}; review: ${reviewPath}`);
