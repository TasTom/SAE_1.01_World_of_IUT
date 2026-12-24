// Local comparison page: the same area and the same traveller rendered by the
// historic fine grid and by the raster renderer. Both painters only read the world.
import { WORLD, WIDTH, HEIGHT } from './world.mjs';
import { buildDetailedScene } from './detailed-scene.mjs';
import { PilotCanvas } from './pilot-canvas.mjs';
import { buildRasterScene } from './raster-scene.mjs';
import { RasterCanvas } from './raster-canvas.mjs';

const areaSelect = document.getElementById('area');
const nightBox = document.getElementById('night');
const animateBox = document.getElementById('animate');
const modeSelect = document.getElementById('mode');
const stage = document.getElementById('stage');
const beforeFrame = stage.querySelector('.frame.before');
const afterFrame = stage.querySelector('.frame.after');
const beforeCanvas = document.getElementById('before');
const afterCanvas = document.getElementById('after');
const divider = document.getElementById('divider');
const splitInput = document.getElementById('split');
const status = document.getElementById('status');
const dpr = Math.min(2, window.devicePixelRatio || 1);

const areas = Object.values(WORLD)
  .filter(area => area && area.tiles && area.colors && area.blocked)
  .sort((a, b) => a.name.localeCompare(b.name, 'fr'));
areaSelect.innerHTML = areas.map(area => `<option value="${area.id}">${area.name}</option>`).join('');
const params = new URLSearchParams(location.search);
areaSelect.value = areas.some(area => area.id === params.get('area')) ? params.get('area') : 'village';
if (params.get('mode') === 'side') modeSelect.value = 'side';
if (params.get('hour') === 'day') nightBox.checked = false;

// A free tile near the middle of the plan, never on a wall, a prop or a wall.
function heroFor(area) {
  if (area.spawn && Number.isInteger(area.spawn.x) && Number.isInteger(area.spawn.y)) return area.spawn;
  const taken = new Set((area.entities || []).map(entity => entity.x + ',' + entity.y));
  const cx = Math.floor(WIDTH / 2), cy = Math.floor(HEIGHT / 2);
  for (let radius = 0; radius < Math.max(WIDTH, HEIGHT); radius++) {
    for (let y = cy - radius; y <= cy + radius; y++) {
      for (let x = cx - radius; x <= cx + radius; x++) {
        if (Math.max(Math.abs(x - cx), Math.abs(y - cy)) !== radius) continue;
        if (x < 0 || y < 0 || x >= WIDTH || y >= HEIGHT) continue;
        if (area.blocked[y][x] || taken.has(x + ',' + y)) continue;
        return { x, y };
      }
    }
  }
  return { x: cx, y: cy };
}

let painters = null;
let hero = { x: 0, y: 0 };
let frame = 0;

function panelSize(frameEl, ratio) {
  const width = Math.max(320, Math.round(frameEl.getBoundingClientRect().width || 952));
  return { width, height: Math.round(width * ratio) };
}

function build() {
  const area = areas.find(entry => entry.id === areaSelect.value) || WORLD.village;
  const night = nightBox.checked;
  hero = heroFor(area);
  const visual = { x: hero.x, y: hero.y, walking: false, appearance: 'traveler' };

  const detail = buildDetailedScene(area);
  const lights = (detail.lights || []).map(light => ({ x: light.x / 8, y: light.y / 4, r: light.r / 8, power: light.power }));
  const labels = (detail.labels || []).map(label => ({ text: label.text, x: label.x / 8, y: label.y / 4 }));
  const raster = buildRasterScene(area, { lights, labels });

  const slider = modeSelect.value === 'slider';
  const before = panelSize(slider ? stage : beforeFrame, 471 / 952);
  const after = panelSize(slider ? stage : afterFrame, 342 / 690);

  if (painters?.raster) painters.raster.dispose();
  const pilot = new PilotCanvas(beforeCanvas, detail);
  pilot.resize(before.width, before.height, dpr);
  pilot.fontSize = 6.5;
  pilot.overview = false;
  pilot.night = night;

  const rasterPainter = new RasterCanvas(afterCanvas, raster);
  // The raster samples the plan at two cells per tile, so the panel width sets
  // the largest font that still fits all 65 authored columns.
  rasterPainter.fontSize = Math.max(8, Math.min(12, Math.round((after.width / (WIDTH * 2)) / 0.6 * 2) / 2));
  rasterPainter.night = night;
  rasterPainter.resize(after.width, after.height, dpr);

  painters = { pilot, raster: rasterPainter, visual };
  paintStatic();
  status.textContent = `${area.name} · voyageur en ${hero.x},${hero.y} · ${after.width} × ${after.height} px · ${night ? 'crépuscule' : 'plein jour'}`;
}

function paintStatic() {
  if (!painters) return;
  painters.pilot.paint({ facing: 'down' }, painters.visual, 1200, false, true);
  painters.raster.paint({ facing: 'down' }, painters.visual, 1200, false, true);
}

function loop(time) {
  if (!painters || !animateBox.checked) { frame = 0; return; }
  painters.pilot.paint({ facing: 'down' }, painters.visual, time, true, false);
  painters.raster.paint({ facing: 'down' }, painters.visual, time, true, false);
  frame = requestAnimationFrame(loop);
}

function syncAnimation() {
  cancelAnimationFrame(frame);
  frame = 0;
  if (animateBox.checked) frame = requestAnimationFrame(loop);
  else paintStatic();
}

let split = 50;
function applySplit() {
  beforeFrame.style.clipPath = `inset(0 ${100 - split}% 0 0)`;
  divider.style.left = split + '%';
  splitInput.value = String(Math.round(split));
}
function moveSplit(event) {
  const rect = stage.getBoundingClientRect();
  split = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
  applySplit();
}

stage.addEventListener('pointerdown', event => {
  if (modeSelect.value === 'side') return;
  stage.setPointerCapture(event.pointerId);
  moveSplit(event);
});
stage.addEventListener('pointermove', event => {
  if (modeSelect.value === 'side' || !stage.hasPointerCapture(event.pointerId)) return;
  moveSplit(event);
});
splitInput.addEventListener('input', () => { split = Number(splitInput.value); applySplit(); });

function relayout() {
  stage.classList.toggle('slider', modeSelect.value === 'slider');
  stage.classList.toggle('side', modeSelect.value === 'side');
  if (modeSelect.value === 'side') beforeFrame.style.clipPath = '';
  else applySplit();
  build();
  syncAnimation();
}

areaSelect.addEventListener('change', build);
nightBox.addEventListener('change', build);
modeSelect.addEventListener('change', relayout);
animateBox.addEventListener('change', syncAnimation);

let pending = 0;
new ResizeObserver(() => {
  clearTimeout(pending);
  pending = setTimeout(() => { build(); if (animateBox.checked) syncAnimation(); }, 160);
}).observe(stage);

relayout();
