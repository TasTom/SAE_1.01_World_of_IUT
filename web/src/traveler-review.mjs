import { WORLD } from './world.mjs';
import { buildPilotScene } from './pilot-scene.mjs';
import { PilotCanvas } from './pilot-canvas.mjs';
import { actorFrame, actorPoseCount } from './pilot-actors.mjs';
import { convertedMapFrame } from './converted-map-art.mjs';
import { alignSpriteFrames } from './sprite-anchors.mjs';
import { WALK_CYCLE_MS, walkPoseForPhase } from './movement.mjs';

const status = document.querySelector('#status');
const controls = [...document.querySelectorAll('button')];
controls.forEach(button => { button.disabled = true; });

try {
  const response = await fetch('./assets/ascii/candidates/traveler-quaternius-outfit-20261031.json');
  if (!response.ok) throw new Error('Candidat ASCII introuvable.');
  const candidate = await response.json();
  if (candidate.format !== 'vaeloria-ascii-actor-candidate-v1' || candidate.approval !== 'pending' ||
      candidate.selectedForGame !== false || !candidate.poses) {
    throw new Error('Candidat ASCII invalide ou inattendu.');
  }
  const aligned = {};
  for (const direction of ['down', 'right', 'up', 'left']) {
    const poses = candidate.poses[direction];
    if (!Array.isArray(poses) || poses.length < 1) throw new Error(`Poses absentes pour ${direction}.`);
    aligned[direction] = alignSpriteFrames(poses.map(convertedMapFrame));
  }

  const poseLabels = { down: 'Face', right: 'Profil droit', up: 'Dos', left: 'Profil gauche' };
  const poseNames = ['Neutre', 'Pas gauche', 'Pas droit'];
  const poseGrid = document.querySelector('#pose-grid');
  for (const direction of ['down', 'right', 'up', 'left']) {
    const section = document.createElement('section');
    section.className = 'pose-direction';
    const title = document.createElement('h3');
    title.textContent = poseLabels[direction];
    section.append(title);
    const row = document.createElement('div');
    row.className = 'pose-row';
    for (const [index, pose] of candidate.poses[direction].entries()) {
      const figure = document.createElement('figure');
      const caption = document.createElement('figcaption');
      caption.textContent = poseNames[index] ?? `Marche ${index}`;
      const pre = document.createElement('pre');
      pre.setAttribute('aria-label', `${poseLabels[direction]}, ${(poseNames[index] ?? `marche ${index}`).toLowerCase()}`);
      pose.lines.forEach((line, y) => {
        let run = '', ink = null;
        const flush = () => {
          if (!run) return;
          const span = document.createElement('span');
          span.style.color = pose.palette[ink];
          span.textContent = run;
          pre.append(span);
          run = '';
        };
        for (let x = 0; x < line.length; x++) {
          const next = pose.colors[y][x];
          if (next !== ink) { flush(); ink = next; }
          run += line[x];
        }
        flush();
        if (y < pose.lines.length - 1) pre.append('\n');
      });
      figure.append(caption, pre);
      row.append(figure);
    }
    section.append(row);
    poseGrid.append(section);
  }

  const frames = new Map();
  let candidateScale = candidate.scale ?? .5;
  function candidateFrame(id, facing, pose) {
    if (id !== 'hero') return actorFrame(id, facing, pose);
    const direction = aligned[facing] ? facing : 'down';
    const index = Number.isInteger(pose) && pose >= 0 && pose < aligned[direction].length ? pose : 0;
    const key = direction + ':' + index;
    if (!frames.has(key)) frames.set(key, { ...aligned[direction][index], scale: candidateScale, backing: '#080f0e', converted: true });
    return frames.get(key);
  }

  const scene = buildPilotScene(WORLD.village);
  const left = new PilotCanvas(document.querySelector('#current'), scene);
  const right = new PilotCanvas(document.querySelector('#candidate'), scene, { frameForActor: candidateFrame });
  const painters = [left, right];
  const labels = { down: 'Face', right: 'Droite', up: 'Dos', left: 'Gauche' };
  let facing = 'down', walking = false, night = true, start = performance.now(), last = 0;

  function updateStatus() {
    status.textContent = labels[facing] + ' / ' + (walking ? 'marche' : 'immobile') + ' / ' + (night ? 'crepuscule' : 'jour');
  }
  function resize() {
    for (const painter of painters) {
      const rect = painter.canvas.getBoundingClientRect();
      painter.resize(rect.width, rect.height, devicePixelRatio || 1);
      painter.fontSize = 8.5;
      painter.night = night;
    }
  }
  function paint(time) {
    const gaitPhase = walking ? time - start : 0;
    const step = walking ? (gaitPhase % WALK_CYCLE_MS) / WALK_CYCLE_MS : 0;
    // Keep the environment still: the comparison only animates the actor, not
    // two costly copies of the scene. A user explicitly starts the walk.
    const base = { x: 31, y: 13, walking, step, gaitPhase };
    const currentCount = actorPoseCount('hero', facing);
    const candidateCount = candidate.poses[facing]?.length ?? 3;
    left.paint({ facing }, { ...base, pose: walking ? walkPoseForPhase(gaitPhase, currentCount) : 0 }, time, false, true);
    right.paint({ facing }, { ...base, pose: walking ? walkPoseForPhase(gaitPhase, candidateCount) : 0 }, time, false, true);
  }

  for (const button of document.querySelectorAll('[data-facing]')) {
    button.addEventListener('click', () => {
      facing = button.dataset.facing;
      document.querySelectorAll('[data-facing]').forEach(other => other.setAttribute('aria-pressed', String(other === button)));
      updateStatus();
      paint(performance.now());
    });
  }
  document.querySelector('#motion').addEventListener('click', event => {
    walking = !walking;
    start = performance.now();
    event.currentTarget.setAttribute('aria-pressed', String(walking));
    event.currentTarget.textContent = walking ? 'Arreter la marche' : 'Demarrer la marche';
    updateStatus();
    paint(start);
  });
  document.querySelector('#light').addEventListener('click', event => {
    night = !night;
    event.currentTarget.setAttribute('aria-pressed', String(!night));
    event.currentTarget.textContent = night ? 'Passer au jour' : 'Passer au crepuscule';
    resize();
    updateStatus();
    paint(performance.now());
  });
  for (const button of document.querySelectorAll('[data-scale]')) {
    button.addEventListener('click', () => {
      candidateScale = Number(button.dataset.scale);
      frames.clear();
      for (const entry of right.actorCaches.values()) entry.layer.width = 0;
      right.actorCaches.clear();
      document.querySelectorAll('[data-scale]').forEach(other => other.setAttribute('aria-pressed', String(other === button)));
      paint(performance.now());
    });
  }
  new ResizeObserver(() => { resize(); paint(performance.now()); }).observe(document.querySelector('.views'));
  function tick(time) {
    if (!document.hidden && walking && time - last >= WALK_CYCLE_MS / 20) { paint(time); last = time; }
    requestAnimationFrame(tick);
  }
  controls.forEach(button => { button.disabled = false; });
  resize();
  updateStatus();
  paint(performance.now());
  requestAnimationFrame(tick);
} catch (error) {
  status.textContent = 'Comparaison indisponible : ' + error.message;
  console.error(error);
}
