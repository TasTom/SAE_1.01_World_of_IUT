// Internal review page for the generated floors. Renders real dungeon maps
// with the game engine; it never writes to the world, a save or the collisions.
import { REGIONS } from './campaign-content.mjs';
import { expeditionFloor } from './world.mjs';
import { buildDetailedScene } from './detailed-scene.mjs';
import { PilotCanvas } from './pilot-canvas.mjs';

const params = new URLSearchParams(location.search);
const regionSelect = document.getElementById('region');
const depthSelect = document.getElementById('depth');
const seedInput = document.getElementById('seed');
const view = document.getElementById('view');
const nightBox = document.getElementById('night');
const canvas = document.getElementById('scene');
const details = document.getElementById('details');
const caption = document.getElementById('caption');
const status = document.getElementById('status');
const dpr = Math.min(2, window.devicePixelRatio || 1);

const EVENT_NOTES = {
  altar: 'Autel : 12 or rendent toute la vie et la braise, ou un contact gratuit pour un peu d\'expérience. Un seul usage.',
  peddler: 'Marchand errant : elixir, fiole et materiau regional. Repeatable tant que la bourse tient.',
  trap: 'Dalle ancienne : sauter coute des PV et rapporte de l experience, sonder avec 2 braise la desarme sans degats.',
  echo: 'Gravure effacee : une page d histoire locale, 10 experience, lue une seule fois.',
};

regionSelect.innerHTML = REGIONS.map(region => `<option value="${region.id}">${region.name} — ${region.town}</option>`).join('');
regionSelect.value = REGIONS.some(region => region.id === params.get('region')) ? params.get('region') : REGIONS[0].id;
if (params.has('depth') && ['1', '2', '3'].includes(params.get('depth'))) depthSelect.value = params.get('depth');
if (params.has('seed') && Number.isFinite(Number(params.get('seed')))) seedInput.value = Math.max(0, Math.floor(Number(params.get('seed'))));
if (params.has('view') && ['game', 'overview'].includes(params.get('view'))) view.value = params.get('view');

function paint() {
  const region = REGIONS.find(entry => entry.id === regionSelect.value);
  if (!region) { status.textContent = 'Region inconnue.'; return; }
  const depth = Number(depthSelect.value);
  const seed = Math.max(0, Math.floor(Number(seedInput.value) || 0)) >>> 0;
  const expedition = { region: region.id, seed, run: 1 };
  const floor = expeditionFloor(expedition, depth);
  const scene = buildDetailedScene(floor);
  const painter = new PilotCanvas(canvas, scene);
  painter.resize(1100, 620, dpr);
  painter.overview = view.value === 'overview';
  painter.fontSize = 6.5;
  painter.night = nightBox.checked;
  const visual = { x: floor.spawn.x + .5, y: floor.spawn.y + .2, walking: false, appearance: 'traveler' };
  painter.paint({ facing: 'down' }, visual, 1000, false, true);

  const event = floor.entities.find(entity => entity.type.startsWith('delve-'));
  const names = { 'rift-exit': 'Retour au refuge', 'rift-stairs': 'Descente', chest: 'Cache de l expedition', enemy: 'Gardien des profondeurs' };
  status.textContent = `${region.town} / etage ${depth} / graine ${seed}`;
  caption.textContent = `${region.name} / ${event ? event.name : 'aucun evenement'}`;
  details.innerHTML = `<p><strong>${floor.name}</strong> — ${floor.subtitle}</p>
    <p>Graine <code>${seed}</code> · profondeur <code>${depth}</code> · theme <code>${scene.theme}</code> · sortie vers la salle du premier hall.</p>
    ${event ? `<p><strong>${event.name}</strong> <code>${event.id}</code> · type <code>${event.type}</code> · case ${event.x}, ${event.y}</p>
      ${event.text.map(line => `<p class="quote">${line}</p>`).join('')}
      <p class="service">${EVENT_NOTES[event.type.slice(6)]}</p>` : '<p>Aucun evenement sur cet etage.</p>'}
    <p class="service">Contenu de l etage</p>
    ${floor.entities.filter(entity => !entity.type.startsWith('delve-')).map(entity =>
      `<p class="quote">${names[entity.type] || entity.type} · <code>${entity.id}</code> · case ${entity.x}, ${entity.y}</p>`).join('')}
    <p>Les evenements a usage unique s inscrivent dans <code>expedition.looted</code> : la sauvegarde les connait deja et les anciennes parties se chargent sans changement.</p>`;
}

regionSelect.addEventListener('change', paint);
depthSelect.addEventListener('change', paint);
seedInput.addEventListener('change', paint);
view.addEventListener('change', paint);
nightBox.addEventListener('change', paint);
paint();
