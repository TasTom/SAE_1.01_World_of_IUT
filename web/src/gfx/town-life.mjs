// Deterministic living-village ambience for all outdoor towns and hamlets beyond Clairval.
// Pure visual Lumière + layer: never mutates tiles, collisions, entities, or saves.
import { wildlifeModels } from './wildlife-models.mjs';
import { sculpture } from './clairval.mjs';
import { CLS } from './materials.mjs';

const HAZARD_COLORS = new Set(['water', 'waterdeep', 'lava', 'void']);
const ROAD_COLORS = new Set(['path', 'cobble', 'paving', 'sand', 'stone', 'wood', 'soil', 'snow']);
const NO_SWALLOW_REGIONS = new Set(['ash', 'frost', 'bone', 'spore', 'veil', 'lune', 'murmure', 'depths']);

function seedOf(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

function regionKey(area) {
  return String(area?.id || '').split('.')[0];
}

export function isLivingTown(area) {
  if (!area || area.interior || area.dungeon || area.cave || area.id === 'village') return false;
  if (!area.blocked?.length || !area.colors?.length) return false;
  return Boolean((area.houseLabels?.length >= 2) || area.id.endsWith('.town') || area.id.endsWith('.hamlet'));
}

export function townHasSwallows(area) {
  if (!isLivingTown(area)) return false;
  return !NO_SWALLOW_REGIONS.has(regionKey(area));
}

export function ensureTownLifeModels(library) {
  if (!library?.models) return;
  if (!library.get('wild:dog')) {
    for (const [key, mesh] of Object.entries(wildlifeModels())) {
      if (!library.models.has(key)) library.models.set(key, mesh);
    }
  }
  if (!library.get('town:swallow')) {
    const ink = [54, 66, 88], feather = [87, 106, 133], cream = [241, 210, 171];
    library.models.set('town:swallow', sculpture(({ limb, tri }) => {
      limb([-0.22, 0, 0], [0.16, 0, 0], 0.044, 0.095, ink, CLS.CLOTH);
      limb([0.16, 0, 0], [0.31, 0, 0], 0.097, 0.022, cream, CLS.CLOTH);
      for (const s of [-1, 1]) tri([-0.11, 0.025, 0.063 * s], [-0.45, 0.072, 0.16 * s], [-0.21, 0.013, 0], ink, CLS.CLOTH);
    }));
    library.models.set('town:wing', sculpture(({ tri, quad }) => {
      const elbow = [0.14, 0.04, 0.26], tip = [-0.23, 0.095, 0.64], rear = [-0.12, 0, 0.27];
      quad([0.14, 0, 0], elbow, rear, [-0.14, 0, 0], feather, CLS.CLOTH);
      tri(elbow, tip, rear, ink, CLS.CLOTH);
      tri([0.1, 0.016, 0.09], [0.13, 0.052, 0.26], [-0.028, 0.024, 0.26], cream, CLS.CLOTH);
    }));
  }
}

export function townCastFor(area) {
  const key = regionKey(area);
  const isHamlet = area.id.endsWith('.hamlet');
  if (key === 'ash' || key === 'bone') return isHamlet ? ['porter', 'cat', 'dog'] : ['porter', 'porter', 'dog', 'cat'];
  if (key === 'frost') return isHamlet ? ['porter', 'dog', 'horse'] : ['porter', 'porter', 'dog', 'horse'];
  if (key === 'coast' || key === 'reef') return isHamlet ? ['porter', 'cat', 'dog'] : ['porter', 'porter', 'cat', 'dog', 'hen'];
  if (key === 'dunes') return isHamlet ? ['porter', 'horse', 'cat'] : ['porter', 'porter', 'horse', 'cat', 'dog'];
  if (key === 'spore' || key === 'veil') return isHamlet ? ['porter', 'cat', 'hen'] : ['porter', 'porter', 'cat', 'dog', 'hen'];
  return isHamlet
    ? ['porter', 'dog', 'cat', 'hen']
    : ['porter', 'porter', 'dog', 'cat', 'horse', 'hen'];
}

const LANE_SPEC = {
  porter: { minLen: 6, maxLen: 14, speed: 1.55 },
  dog:    { minLen: 5, maxLen: 10, speed: 2.05 },
  horse:  { minLen: 5, maxLen: 9,  speed: 0.92 },
  cat:    { minLen: 4, maxLen: 8,  speed: 1.12 },
  hen:    { minLen: 3, maxLen: 6,  speed: 0.58 },
};

/**
 * Deterministically surveys clear, guaranteed-walkable road/plaza stretches in any
 * outdoor town or hamlet and returns lane descriptors compatible with lanePose / farmPose.
 */
export function buildTownLanes(area, entities = []) {
  if (!isLivingTown(area)) return [];
  const height = area.blocked.length;
  const width = area.blocked[0]?.length || 0;
  if (width < 12 || height < 10) return [];

  const reserved = new Set();
  const markPad = (px, py, pad = 1) => {
    for (let dy = -pad; dy <= pad; dy++) {
      for (let dx = -pad; dx <= pad; dx++) {
        const x = Math.round(px) + dx, y = Math.round(py) + dy;
        if (x >= 0 && x < width && y >= 0 && y < height) reserved.add(y * width + x);
      }
    }
  };
  for (const e of [...(area.entities || []), ...(entities || [])]) {
    if (e && Number.isFinite(e.x) && Number.isFinite(e.y)) markPad(e.x, e.y, 1);
  }
  for (const d of area.doors || []) {
    if (d && Number.isFinite(d.x) && Number.isFinite(d.y)) markPad(d.x, d.y, 1);
  }

  const clearTile = (x, y) => {
    if (x <= 2 || x >= width - 3 || y <= 2 || y >= height - 3) return false;
    if (area.blocked[y]?.[x] !== false) return false;
    const col = area.colors[y]?.[x];
    if (HAZARD_COLORS.has(col)) return false;
    const tile = area.tiles?.[y]?.[x];
    if (tile === '~' || tile === '^') return false;
    if (reserved.has(y * width + x)) return false;
    return true;
  };

  // Collect maximal horizontal & vertical candidate runs, ranked by road/plaza quality
  const candidates = [];
  for (let y = 3; y < height - 3; y++) {
    let start = -1;
    for (let x = 3; x <= width - 3; x++) {
      const ok = x < width - 3 && clearTile(x, y);
      if (ok && start < 0) start = x;
      else if (!ok && start >= 0) {
        const len = x - start;
        if (len >= 4) {
          let roadHits = 0;
          for (let i = start; i < x; i++) if (ROAD_COLORS.has(area.colors[y]?.[i])) roadHits++;
          candidates.push({ dir: 'h', x: start, y, len, roadScore: roadHits / len });
        }
        start = -1;
      }
    }
  }
  for (let x = 3; x < width - 3; x++) {
    let start = -1;
    for (let y = 3; y <= height - 3; y++) {
      const ok = y < height - 3 && clearTile(x, y);
      if (ok && start < 0) start = y;
      else if (!ok && start >= 0) {
        const len = y - start;
        if (len >= 4) {
          let roadHits = 0;
          for (let j = start; j < y; j++) if (ROAD_COLORS.has(area.colors[j]?.[x])) roadHits++;
          candidates.push({ dir: 'v', x, y: start, len, roadScore: roadHits / len });
        }
        start = -1;
      }
    }
  }

  if (!candidates.length) return [];

  const hSeed = seedOf(area.id);
  candidates.sort((a, b) => {
    const scoreA = a.roadScore * 8 + Math.min(a.len, 14) * 0.45;
    const scoreB = b.roadScore * 8 + Math.min(b.len, 14) * 0.45;
    if (Math.abs(scoreB - scoreA) > 0.01) return scoreB - scoreA;
    return ((a.x * 31 + a.y * 17 + hSeed) % 97) - ((b.x * 31 + b.y * 17 + hSeed) % 97);
  });

  const cast = townCastFor(area);
  const chosen = [];
  const usedBoxes = [];
  const overlaps = (x1, y1, x2, y2) => usedBoxes.some(b =>
    x1 <= b.x2 + 2 && x2 >= b.x1 - 2 && y1 <= b.y2 + 2 && y2 >= b.y1 - 2);

  for (let i = 0; i < cast.length; i++) {
    const kind = cast[i];
    const spec = LANE_SPEC[kind];
    let picked = null;
    for (const c of candidates) {
      if (c.len < spec.minLen) continue;
      const useLen = Math.min(spec.maxLen, c.len - 1);
      const slack = Math.max(0, c.len - 1 - useLen);
      const shift = slack > 0 ? ((hSeed + i * 7) % (slack + 1)) : 0;
      const x1 = c.dir === 'h' ? c.x + shift : c.x;
      const y1 = c.dir === 'h' ? c.y : c.y + shift;
      const x2 = c.dir === 'h' ? x1 + useLen : x1;
      const y2 = c.dir === 'h' ? y1 : y1 + useLen;
      if (overlaps(x1, y1, x2, y2)) continue;
      picked = {
        kind,
        x: x1,
        y: y1,
        u: x2,
        v: y2,
        speed: Number((spec.speed * (0.9 + ((hSeed + i * 13) % 21) * 0.01)).toFixed(2)),
        offset: ((hSeed + i * 5) % 13) + 0.5 * i,
      };
      usedBoxes.push({ x1, y1, x2, y2 });
      break;
    }
    if (picked) chosen.push(picked);
  }

  return chosen;
}
