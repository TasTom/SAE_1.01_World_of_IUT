// Internal review page for the interior halls. Renders the real maps with the
// game engine; it never writes to the world, collisions or the save format.
import { WORLD } from './world.mjs';
import { buildDetailedScene } from './detailed-scene.mjs';
import { PilotCanvas } from './pilot-canvas.mjs';

const halls = Object.values(WORLD).filter(area => area.interior);
const params = new URLSearchParams(location.search);
const select = document.getElementById('hall');
const view = document.getElementById('view');
const nightBox = document.getElementById('night');
const canvas = document.getElementById('scene');
const details = document.getElementById('details');
const caption = document.getElementById('caption');
const status = document.getElementById('status');
const dpr = Math.min(2, window.devicePixelRatio || 1);

select.innerHTML = halls.map(hall => `<option value="${hall.id}">${hall.name}</option>`).join('');
select.value = halls.some(hall => hall.id === params.get('hall')) ? params.get('hall') : halls[0].id;
if (params.has('view') && ['game', 'overview'].includes(params.get('view'))) view.value = params.get('view');

function paint() {
  const hall = WORLD[select.value];
  if (!hall) { status.textContent = 'Salle inconnue.'; return; }
  const scene = buildDetailedScene(hall);
  const painter = new PilotCanvas(canvas, scene);
  const overview = view.value === 'overview';
  painter.resize(1100, 620, dpr);
  painter.overview = overview;
  painter.fontSize = 6.5;
  painter.night = nightBox.checked;
  const entry = hall.doors[0];
  // The overview fits the whole room; the game view is exactly what the player
  // sees when the door closes behind them, with the same font size as play.
  const visual = { x: entry.x + .5, y: entry.y + .2, walking: false, appearance: 'traveler' };
  painter.paint({ facing: 'up' }, visual, 1000, false, true);

  const notice = hall.entities.find(entity => entity.type === 'notice');
  const keeper = hall.entities.find(entity => entity.type === 'innkeeper' || entity.type === 'keeper');
  status.textContent = `${hall.name} / ${scene.theme} / entree ${entry.x}, ${entry.y}`;
  caption.textContent = `${hall.province ? hall.province + ' / ' : ''}sortie vers ${WORLD[entry.to].name}`;
  details.innerHTML = `<p><strong>${hall.name}</strong> — ${hall.subtitle}</p>
    <p>Identifiant : <code>${hall.id}</code> · theme <code>${scene.theme}</code> · zone sure.
    Entree en bas au centre, sortie devant le batiment.</p>
    <p><strong>${keeper ? keeper.name : 'Pas de gardien'}</strong>
    ${keeper?.type === 'innkeeper' ? '· repos complet (PV, braise, point de repos)' : keeper ? '· accueil et nouvelles' : ''}</p>
    ${keeper?.service ? `<p class="service">Service : ${keeper.service.label}</p>
    <p class="quote">${keeper.service.hint}</p>` : ''}
    ${(keeper?.text || []).map(line => `<p class="quote">${line}</p>`).join('')}
    <p><strong>${notice?.name || 'Pas de notice'}</strong></p>
    ${(notice?.text || []).map(line => `<p class="quote">${line}</p>`).join('')}`;
}

select.addEventListener('change', paint);
view.addEventListener('change', paint);
nightBox.addEventListener('change', paint);
paint();
