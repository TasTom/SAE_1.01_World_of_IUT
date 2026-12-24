// Internal review page for the street residents. Renders the real town maps
// with the game engine; it never writes to the world, collisions or a save.
import { WORLD } from './world.mjs';
import { buildDetailedScene } from './detailed-scene.mjs';
import { PilotCanvas } from './pilot-canvas.mjs';
import { TOWN_QUESTS, townQuestFor } from './town-quests.mjs';
import { RUMORS } from './rumors.mjs';

const towns = Object.values(WORLD).filter(area => area.folk?.length);
const params = new URLSearchParams(location.search);
const select = document.getElementById('town');
const view = document.getElementById('view');
const nightBox = document.getElementById('night');
const canvas = document.getElementById('scene');
const details = document.getElementById('details');
const caption = document.getElementById('caption');
const status = document.getElementById('status');
const dpr = Math.min(2, window.devicePixelRatio || 1);

select.innerHTML = towns.map(town => `<option value="${town.id}">${town.name}</option>`).join('');
select.value = towns.some(town => town.id === params.get('town')) ? params.get('town') : towns[0].id;
if (params.has('view') && ['game', 'overview'].includes(params.get('view'))) view.value = params.get('view');

function paint() {
  const town = WORLD[select.value];
  if (!town) { status.textContent = 'Ville inconnue.'; return; }
  const scene = buildDetailedScene(town);
  const painter = new PilotCanvas(canvas, scene);
  const overview = view.value === 'overview';
  painter.resize(1100, 620, dpr);
  painter.overview = overview;
  painter.fontSize = 6.5;
  painter.night = nightBox.checked;
  const first = town.folk[0];
  // The player stands one tile above the first resident, exactly where a walk
  // toward them stops and the conversation opens.
  const visual = { x: first.x + .5, y: first.y - 1 + .2, walking: false, appearance: 'traveler' };
  painter.paint({ facing: 'down' }, visual, 1000, false, true);

  status.textContent = `${town.name} / ${scene.theme} / ${town.folk.length} habitants`;
  caption.textContent = `${town.region ? town.region + ' / ' : ''}deux habitants nommés`;
  details.innerHTML = `<p><strong>${town.name}</strong> — ${town.subtitle}</p>
    ${town.folk.map(person => {
      const quest = townQuestFor(person.id);
      const letter = TOWN_QUESTS.find(entry => entry.deliverTo === person.id);
      return `<p><strong>${person.name}</strong>
      <code>${person.id}</code> · case ${person.x}, ${person.y} · rendu <code>${person.art}</code></p>
      ${person.text.map(line => `<p class="quote">${line}</p>`).join('')}
      ${quest ? `<p class="service">Quete : ${quest.name}</p>
        <p class="quote">${quest.reminder || quest.prompt}</p>
        ${quest.needs.map(need => `<p class="quote">[ ] ${need.label}</p>`).join('')}` : ''}
      ${letter ? `<p class="service">Recoit : ${letter.name}</p>` : ''}`;
    }).join('')}
    <p class="service">Rumeurs de la ville, de la plus locale a la plus ancienne</p>
    ${(RUMORS[town.id] || []).map(rumor => `<p class="quote"><span class="service">[${rumor.label}]</span> ${rumor.text}</p>`).join('')}
    <p>Les habitants restent dans <code>area.folk</code> : la liste historique des objets, les collisions et la sauvegarde ne changent pas.</p>`;
}

select.addEventListener('change', paint);
view.addEventListener('change', paint);
nightBox.addEventListener('change', paint);
paint();
