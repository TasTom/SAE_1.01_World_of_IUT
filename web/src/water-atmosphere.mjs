import { SCALE_X, SCALE_Y, hash } from './ascii-scene.mjs';

// Shared water, moonlight and drifting-air helpers for the fine ASCII maps.
// These functions only describe decorative cells. They never change collisions,
// entities, quests or saves; dynamic markers are always painted above them.
export function echoInk(source) {
  if (source === 20 || source === 21 || source === 30) return 21;
  if (source === 27 || source === 35) return 27;
  if (source === 28 || source === 29) return 28;
  if (source >= 7 && source <= 12) return 14;
  if (source === 24 || source === 4 || source === 5 || source === 6) return 14;
  if (source >= 16 && source <= 19) return 14;
  return 13;
}

export function collectWaterEchoes(scene, maxDepth = 5) {
  const echoes = [];
  const { glyphs, inks, ground, width, height, water } = scene;
  for (const index of water) {
    const x = index % width, y = Math.floor(index / width);
    let edge = y;
    while (edge > 0 && ground[(edge - 1) * width + x] === 1) edge -= 1;
    const depth = y - edge + 1;
    if (depth < 1 || depth > maxDepth) continue;
    const sourceY = edge - depth;
    if (sourceY < 0) continue;
    const source = sourceY * width + x;
    if (ground[source] === 1) continue;
    const code = glyphs[source];
    if (code === 32) continue;
    echoes.push({ x, y, code, ink: echoInk(inks[source]), depth });
  }
  return echoes;
}

export function collectShoreline(scene) {
  const foam = [];
  const { ground, width, height, water } = scene;
  const wet = (x, y) => x < 0 || y < 0 || x >= width || y >= height || ground[y * width + x] === 1;
  for (const index of water) {
    const x = index % width, y = Math.floor(index / width);
    const open = [!wet(x, y - 1), !wet(x, y + 1), !wet(x - 1, y), !wet(x + 1, y)];
    if (open.some(Boolean)) foam.push({ x, y, open });
  }
  return foam;
}

export function findMoonReflection(scene, minimumRun = 28) {
  const { water, ground, width, height } = scene;
  const waterSet = new Set(water);
  let best = null;
  for (let y = 0; y < height; y++) {
    let start = -1;
    for (let x = 0; x <= width; x++) {
      const isWater = x < width && waterSet.has(y * width + x);
      if (isWater && start < 0) start = x;
      if (!isWater && start >= 0) {
        const length = x - start;
        if (length >= minimumRun && (!best || length > best.length || (length === best.length && Math.abs(y - height / 2) < Math.abs(best.y - height / 2)))) {
          best = { x: start, y, length };
        }
        start = -1;
      }
    }
  }
  if (!best) return null;
  const centerX = best.x + Math.floor(best.length / 2), centerY = best.y;
  const rx = Math.max(4, Math.min(8, Math.floor(best.length / 7)));
  const ry = Math.max(2, Math.min(4, Math.floor(rx / 2)));
  return moonReflectionAt(scene, centerX, centerY, rx, ry);
}

export function moonReflectionAt(scene, centerX, centerY, rx, ry) {
  const { ground, width, height } = scene;
  const cells = [], streak = [];
  for (let y = centerY - ry; y <= centerY + ry; y++) {
    for (let x = centerX - rx; x <= centerX + rx; x++) {
      if (x < 0 || y < 0 || x >= width || y >= height) continue;
      const index = y * width + x;
      if (ground[index] !== 1) continue;
      const shape = ((x - centerX) / rx) ** 2 + ((y - centerY) / ry) ** 2;
      if (shape <= 1) cells.push({ x, y, shape });
    }
  }
  if (cells.length < 18) return null;
  for (let y = centerY + ry + 1; y <= Math.min(height - 1, centerY + ry + 10); y++) {
    const index = y * width + centerX;
    if (ground[index] !== 1) break;
    streak.push({ x: centerX, y, distance: y - centerY });
  }
  return { x: centerX, y: centerY, rx, ry, cells, streak };
}

export const DRIFT_STYLES = {
  snow: { codes: ['*', '.'], inks: [21, 22], dx: 0.25, dy: 0.55, count: 90 },
  embers: { codes: ['*', '.', "'"], inks: [21, 30, 27], dx: -0.25, dy: -0.75, count: 70 },
  mist: { codes: [',', '.', ';', ':'], inks: [14, 15, 11], dx: 0.55, dy: 0.12, count: 130 },
  spores: { codes: ['.', "'", ','], inks: [19, 25, 2], dx: 0.35, dy: -0.18, count: 110 },
  dust: { codes: ['.', "'", ':'], inks: [7, 24, 12], dx: 0.22, dy: -0.1, count: 80 },
};

export function driftKindForArea(area) {
  const counts = { snow: 0, embers: 0, mist: 0, spores: 0, dust: 0 };
  for (let y = 0; y < area.colors.length; y++) {
    for (let x = 0; x < area.colors[y].length; x++) {
      const color = area.colors[y][x];
      if (color === 'snow' || color === 'snowground') counts.snow += 1;
      else if (color === 'lava' || color === 'ash') counts.embers += 1;
      else if (['water', 'waterdeep', 'marshfloor', 'wetground', 'shore'].includes(color)) counts.mist += 1;
      else if (['grass', 'forestfloor', 'leaf', 'leaflight', 'leafshade', 'flower', 'moss'].includes(color)) counts.spores += 1;
      else counts.dust += 1;
    }
  }
  return ['snow', 'embers', 'mist', 'spores', 'dust'].reduce((winner, kind) => (counts[kind] > counts[winner] ? kind : winner), 'dust');
}

export function collectDrift(area, width, height) {
  const kind = driftKindForArea(area);
  const style = DRIFT_STYLES[kind];
  const drift = [];
  for (let n = 0; drift.length < style.count && n < style.count * 60; n++) {
    const x = hash(n * 3 + 11, area.id.length * 7 + 5) % width;
    const y = hash(area.id.length * 13 + 7, n * 5 + 3) % height;
    const tx = Math.floor(x / SCALE_X), ty = Math.floor(y / SCALE_Y);
    if (area.blocked[ty]?.[tx]) continue;
    drift.push({
      x, y,
      code: style.codes[n % style.codes.length].charCodeAt(0),
      ink: style.inks[n % style.inks.length],
      speed: 0.65 + (n % 5) * 0.12,
    });
  }
  return { kind, style, items: drift };
}

