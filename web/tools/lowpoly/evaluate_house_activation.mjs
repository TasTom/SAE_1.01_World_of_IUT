// Audit the proposed house activation against current collision and entry data.
// The result is an approval scenario only; this tool never edits the game.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WORLD } from '../../src/world.mjs';

const webRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const houses = JSON.parse(await readFile(resolve(webRoot, 'assets/lowpoly/houses.json'), 'utf8'));
const candidates = JSON.parse(await readFile(resolve(webRoot, 'assets/lowpoly/house-placement-candidates.json'), 'utf8'));
const placementPath = resolve(webRoot, 'assets/lowpoly/house-activation-audit.json');
const reviewPath = resolve(webRoot, 'artifacts/house-activation-review-20261104/index.html');

function footprintCells(candidate) {
  const cells = [];
  for (let y = candidate.y; y < candidate.y + candidate.footprint.height; y++) {
    for (let x = candidate.x; x < candidate.x + candidate.footprint.width; x++) cells.push({ x, y });
  }
  return cells;
}

function incomingPortals(areaId) {
  const result = [];
  for (const source of Object.values(WORLD)) {
    for (const entity of source.entities) {
      if (entity.type !== 'portal' || entity.to !== areaId) continue;
      result.push({ source: source.id, id: entity.id, tx: entity.tx, ty: entity.ty });
    }
  }
  return result;
}

const audit = [];
for (const candidate of candidates.candidates) {
  const area = WORLD[candidate.area];
  if (!area) throw new Error(`Zone inconnue : ${candidate.area}`);
  const cells = footprintCells(candidate);
  const newlyBlocked = cells.filter(cell => !area.blocked[cell.y]?.[cell.x]);
  const entitiesInside = cells.filter(cell =>
    area.entities.some(entity => entity.x === cell.x && entity.y === cell.y));
  const doorBlocked = area.blocked[candidate.door.y]?.[candidate.door.x] !== false;
  const doorEntity = area.entities.some(entity =>
    entity.x === candidate.door.x && entity.y === candidate.door.y);
  const portalsInside = incomingPortals(candidate.area).filter(portal =>
    portal.tx >= candidate.x && portal.tx < candidate.x + candidate.footprint.width &&
    portal.ty >= candidate.y && portal.ty < candidate.y + candidate.footprint.height);
  const collisionNeutral = newlyBlocked.length === 0;
  const pass = collisionNeutral && entitiesInside.length === 0 && !doorBlocked &&
    !doorEntity && portalsInside.length === 0;
  audit.push({
    id: candidate.id,
    area: candidate.area,
    house: candidate.house,
    origin: { x: candidate.x, y: candidate.y },
    footprint: candidate.footprint,
    door: candidate.door,
    newlyBlockedCells: newlyBlocked,
    existingEntityConflicts: entitiesInside.map(cell => `${cell.x},${cell.y}`),
    incomingPortalConflicts: portalsInside,
    doorBlocked,
    collisionNeutral,
    saveMigrationRequired: !collisionNeutral,
    status: pass ? 'collision-neutral-pending-activation' : 'blocked-needs-review',
  });
}

const result = {
  schemaVersion: 1,
  status: 'audit-pending-manual-approval',
  collisionPolicy: 'activation may not block any cell that is currently walkable',
  summary: {
    candidates: audit.length,
    collisionNeutral: audit.filter(item => item.collisionNeutral).length,
    needsReview: audit.filter(item => item.status !== 'collision-neutral-pending-activation').length,
    saveMigrationRequired: audit.filter(item => item.saveMigrationRequired).length,
  },
  candidates: audit,
};
await writeFile(placementPath, JSON.stringify(result, null, 2) + '\n', 'utf8');

const rows = audit.map(item => `<tr class="${item.status === 'collision-neutral-pending-activation' ? 'ok' : 'warn'}">
  <td>${item.area}</td><td>${item.house}</td><td>${item.origin.x}, ${item.origin.y}</td>
  <td>${item.newlyBlockedCells.length}</td><td>${item.doorBlocked ? 'bloquee' : 'libre'}</td>
  <td>${item.existingEntityConflicts.length + item.incomingPortalConflicts.length}</td>
  <td>${item.saveMigrationRequired ? 'oui' : 'non'}</td><td>${item.status}</td></tr>`).join('');
const page = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Vaeloria - activation des maisons</title><style>
:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#08100e;color:#e9e1ce;font:16px/1.5 system-ui,sans-serif}main{max-width:1250px;margin:auto;padding:30px}h1{font:34px Georgia,serif;color:#e8c381;margin:0}p{color:#b9c7b9}.warning{border-left:4px solid #d08a5b;background:#241814;padding:12px 15px}table{width:100%;border-collapse:collapse;margin-top:20px;font-size:14px}th,td{padding:8px;border-bottom:1px solid #31453e;text-align:left}th{color:#e6c684}tr.ok td:last-child{color:#9fd18e}tr.warn td:last-child{color:#e39a7f}a{color:#e8c381}
</style></head><body><main><h1>Maisons — audit d'activation</h1><p class="warning">Statut : <strong>audit-pending-manual-approval</strong>. Les 18 candidats sont évalués, mais aucune maison n'est publiée. Toute activation qui bloquerait une case actuellement libre serait refusée.</p><p>Résumé : ${result.summary.candidates} candidats, ${result.summary.collisionNeutral} neutres pour les collisions, ${result.summary.needsReview} à revoir, ${result.summary.saveMigrationRequired} migrations de sauvegarde nécessaires.</p><table><thead><tr><th>Lieu</th><th>Maison</th><th>Origine</th><th>Nouvelles cases bloquées</th><th>Porte</th><th>Conflits</th><th>Migration</th><th>Statut</th></tr></thead><tbody>${rows}</tbody></table><p><a href="../">Retour au jeu</a> · <a href="../../assets/lowpoly/house-activation-audit.json">JSON de l'audit</a></p></main></body></html>`;
await mkdir(dirname(reviewPath), { recursive: true });
await writeFile(reviewPath, page, 'utf8');
console.log(JSON.stringify(result.summary));
