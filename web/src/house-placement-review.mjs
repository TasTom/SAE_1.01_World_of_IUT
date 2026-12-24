import { WORLD } from './world.mjs';
import { buildDetailedScene } from './detailed-scene.mjs';
import { PilotCanvas } from './pilot-canvas.mjs';
import { propFrame } from './playable-props.mjs';
import { localAsciiStaticFrames } from './local-ascii-asset.mjs';
import { SCALE_X, SCALE_Y } from './ascii-scene.mjs';

const byId = id => document.getElementById(id);
const areaSelect = byId('area');
const houseSelect = byId('house');
const status = byId('status');
const details = byId('details');
const beforeCanvas = byId('before');
const afterCanvas = byId('after');
const dpr = Math.min(2, window.devicePixelRatio || 1);

const [houses, plan, activation] = await Promise.all([
  fetch('./assets/lowpoly/houses.json').then(response => response.json()),
  fetch('./assets/lowpoly/house-placement-candidates.json').then(response => response.json()),
  fetch('./assets/lowpoly/house-placement.json').then(response => response.json()),
]);

const manifests = Object.fromEntries(await Promise.all(Object.entries(houses.assets).map(async ([id, house]) => {
  const manifest = await fetch('./' + house.asciiManifest).then(response => response.json());
  return [id, localAsciiStaticFrames(manifest)];
})));

const areaIds = [...new Set(plan.candidates.map(candidate => candidate.area))];
areaSelect.innerHTML = areaIds.map(id => {
  const area = WORLD[id];
  return `<option value="${id}">${area?.name || id}</option>`;
}).join('');

function fillFacades(areaId) {
  houseSelect.innerHTML = plan.candidates
    .filter(candidate => candidate.area === areaId)
    .map(candidate => `<option value="${candidate.id}">${houses.assets[candidate.house].label} — ${candidate.x}, ${candidate.y}</option>`)
    .join('');
}

const houseFrame = (asset, facing) => {
  const frame = manifests[asset]?.[facing];
  return frame ? { ...frame, scale: houses.assets[asset].suggestedScale } : propFrame(asset, facing);
};

function drawGuide(canvas, painter, candidate, placements) {
  const context = canvas.getContext('2d');
  const { cw, ch } = painter.cells;
  const worldWidth = painter.scene.width * cw;
  const worldHeight = painter.scene.height * ch;
  const marginX = Math.max(0, (painter.width - worldWidth) / 2);
  const marginY = Math.max(0, (painter.height - worldHeight) / 2);
  const left = marginX - painter.camera.x + candidate.x * SCALE_X * cw;
  const top = marginY - painter.camera.y + candidate.y * SCALE_Y * ch;
  const width = 8 * SCALE_X * cw;
  const height = 3 * SCALE_Y * ch;
  context.save();
  context.strokeStyle = '#e4bd73';
  context.lineWidth = 2;
  context.setLineDash([5, 4]);
  context.strokeRect(left, top, width, height);
  context.setLineDash([]);
  for (const placement of placements) {
    const doorX = marginX - painter.camera.x + placement.door.x * SCALE_X * cw;
    const doorY = marginY - painter.camera.y + placement.door.y * SCALE_Y * ch;
    context.fillStyle = 'rgba(141,212,219,.24)';
    context.fillRect(doorX, doorY, SCALE_X * cw, SCALE_Y * ch);
    context.strokeStyle = '#8dd4db';
    context.strokeRect(doorX, doorY, SCALE_X * cw, SCALE_Y * ch);
  }
  context.restore();
}

function paint(canvas, scene, candidate, placements, preview) {
  canvas.width = Math.round(760 * dpr);
  canvas.height = Math.round(470 * dpr);
  canvas.style.width = '100%';
  const painter = new PilotCanvas(canvas, scene, { propFrameFor: houseFrame });
  painter.resize(760, 470, dpr);
  painter.fontSize = 7.5;
  painter.night = false;
  const visual = { x: candidate.door.x + .5, y: candidate.door.y + 1.2, walking: false, appearance: 'traveler' };
  painter.paint({ facing: 'up' }, visual, 1000, false, true);
  drawGuide(canvas, painter, candidate, placements);
  if (!preview) {
    const context = canvas.getContext('2d');
    context.save();
    context.fillStyle = 'rgba(5,12,10,.68)';
    context.fillRect(0, 0, 760, 28);
    context.fillStyle = '#b8c7b8';
    context.font = '12px system-ui, sans-serif';
    context.fillText('Vue actuelle : aucun prefab ajouté', 12, 18);
    context.restore();
  } else {
    const context = canvas.getContext('2d');
    context.save();
    context.fillStyle = 'rgba(5,12,10,.68)';
    context.fillRect(0, 0, 760, 28);
    context.fillStyle = '#e4bd73';
    context.font = '12px system-ui, sans-serif';
    context.fillText('Pose publiée : deux maisons 4 × 3 couvrent la façade 8 × 3', 12, 18);
    context.restore();
  }
}

function update() {
  const areaId = areaSelect.value;
  const candidate = plan.candidates.find(item => item.id === houseSelect.value)
    || plan.candidates.find(item => item.area === areaId);
  if (!candidate) {
    status.textContent = 'Aucun candidat pour cette combinaison.';
    return;
  }
  if (candidate.id !== houseSelect.value) houseSelect.value = candidate.id;
  const area = WORLD[candidate.area];
  const scene = buildDetailedScene(area);
  const house = houses.assets[candidate.house];
  const placements = activation.placements.filter(item => item.candidateId === candidate.id);
  if (placements.length !== 2) {
    status.textContent = `Activation incomplète pour ${candidate.id}.`;
    return;
  }
  paint(beforeCanvas, { ...scene, props: scene.props.filter(prop => !prop.building) }, candidate, placements, false);
  paint(afterCanvas, scene, candidate, placements, true);
  status.textContent = `${area.name} / ${house.label} / ${activation.status}`;
  details.innerHTML = `<strong>${house.label}</strong> — ${area.name}<br>
    Façade historique : (${candidate.x}, ${candidate.y}), 8 × 3 cases, entièrement bloquée.<br>
    Deux maisons de 4 × 3 cases, échelle ${activation.scale}, ancrées en bas de chaque moitié ;
    portes : (${placements[0].door.x}, ${placements[0].door.y}) et (${placements[1].door.x}, ${placements[1].door.y}).<br>
    Les 8 × 3 cases étaient déjà bloquées : aucune collision ni sauvegarde n'est modifiée.
    Le rendu efface l'ancienne façade derrière la paire avant de dessiner les maisons.`;
}

areaSelect.addEventListener('change', () => {
  fillFacades(areaSelect.value);
  update();
});
houseSelect.addEventListener('change', update);
fillFacades(areaSelect.value);
update();
