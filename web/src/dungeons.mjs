// Seeded, bounded rooms-and-corridors generation. No global random state.
import { delveEvent } from './delve-events.mjs';
import { FAR_REGIONS } from './regions/index.mjs';
import { shelved, shelfLevel, ruleOf } from './reserve.mjs';

export function seeded(seed) {
  let state = seed >>> 0;
  return () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
}

const DUNGEON_THEMES = {
  fen: { ground: 'marshfloor', wall: 'stone', floor: 'marshfloor', path: 'wood', accent: 'moss', motif: 'tide',
    names: ['Sas des roseaux', 'Chambre noyée', 'Vanne basse', 'Réserve du passeur', 'Autel des marées', 'Cœur du roi'] },
  peaks: { ground: 'rockfloor', wall: 'stone', floor: 'rockfloor', path: 'copper', accent: 'copper', motif: 'vein',
    names: ['Galerie haute', 'Aire de bronze', 'Veine rouge', 'Chambre des cloches', 'Atelier', 'Cœur de la montagne'] },
  coast: { ground: 'stonefloor', wall: 'stone', floor: 'stonefloor', path: 'wood', accent: 'shore', motif: 'tide',
    names: ['Grève basse', 'Cale des naufrages', 'Réserve du phare', 'Cabine des veuves', 'Cale sèche', 'Vaisseau amiral'] },
  dunes: { ground: 'sand', wall: 'stone', floor: 'sand', path: 'cobble', accent: 'crystal', motif: 'mirror',
    names: ['Couloir des miroirs', 'Citerne basse', 'Observatoire', 'Réserve de sel', 'Salle du faux soleil', 'Cour du prince'] },
  frost: { ground: 'snowground', wall: 'stone', floor: 'snowground', path: 'cobble', accent: 'crystal', motif: 'ice',
    names: ['Champ de givre', 'Jardin glacé', 'Tombeau bas', 'Réserve des graines', 'Salle des saisons', 'Trône immobile'] },
  wild: { ground: 'forestfloor', wall: 'leaf', floor: 'forestfloor', path: 'path', accent: 'moss', motif: 'roots',
    names: ['Racine haute', 'Clairière basse', 'Arbre des noms', 'Terrier des ronces', 'Autel d\'écorce', 'Cœur du cerf'] },
  ash: { ground: 'ash', wall: 'stone', floor: 'ash', path: 'cobble', accent: 'lava', motif: 'forge',
    names: ['Galerie de basalte', 'Lac de cendres', 'Forge basse', 'Réserve des chaînes', 'Creuset', 'Trône du fondeur'] },
  veil: { ground: 'stonefloor', wall: 'stone', floor: 'stonefloor', path: 'crystal', accent: 'magic', motif: 'echo',
    names: ['Pont des voix', 'Archive basse', 'Bibliotheque', 'Cellier des rêves', 'Salle des échos', 'Tour des voix'] },
  moor: { ground: 'marshfloor', wall: 'stone', floor: 'grass', path: 'path', accent: 'moss', motif: 'wind',
    names: ['Fossé de tourbe', 'Butte basse', 'Pierre levée', 'Abri des bergers', 'Cercle bas', 'Feu nomade'] },
};

for (const { story, delve } of FAR_REGIONS) DUNGEON_THEMES[story.id] = delve.theme;

const DEFAULT_THEME = { ground: 'stonefloor', wall: 'stone', floor: 'stonefloor', path: 'path', accent: 'magic', motif: 'echo',
  names: ['Salle basse', 'Couloir', 'Reserve', 'Crypte', 'Sanctuaire', 'Coeur'] };

function roomMotif(paint, room, theme) {
  const { cx, cy } = room;
  const rx = Math.max(2, room.w / 2), ry = Math.max(1.5, room.h / 2);
  for (let y = room.y; y < room.y + room.h; y++) for (let x = room.x; x < room.x + room.w; x++) {
    const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
    if (d > .52 && d < .7) paint(x, y, (x + y) % 3 === 0 ? ':' : '-', theme.accent);
    if (d > .82 && d < .9 && (x + y) % 2 === 0) paint(x, y, '.', theme.accent);
  }
  if (theme.motif === 'tide') {
    for (let x = room.x + 2; x < room.x + room.w - 2; x++) {
      if ((x + room.y) % 2 === 0) paint(x, cy, '~', 'water');
      paint(x, cy + 1, ',', 'wetground');
    }
  } else if (theme.motif === 'vein') {
    for (let i = 0; i < 3; i++) {
      const x = room.x + 2 + ((i * 5 + room.y) % Math.max(1, room.w - 4));
      for (let y = room.y + 1; y < room.y + room.h - 1; y++) paint(x, y, '|', 'copper');
      paint(x + 1, room.y + 2, '/', 'copper');
    }
  } else if (theme.motif === 'mirror') {
    for (let i = 0; i < 3; i++) {
      const x = room.x + 2 + ((i * 4 + 1) % Math.max(1, room.w - 4));
      paint(x, cy, '/', 'crystal'); paint(x + 1, cy, '\\', 'crystal');
      paint(x, cy - 1, '*', 'crystal');
    }
  } else if (theme.motif === 'ice') {
    for (let i = 0; i < 4; i++) {
      const x = room.x + 2 + ((i * 3) % Math.max(1, room.w - 4));
      paint(x, room.y + 2 + (i % Math.max(1, room.h - 4)), '*', 'snow');
    }
  } else if (theme.motif === 'roots') {
    for (let x = room.x + 2; x < room.x + room.w - 2; x += 4) {
      paint(x, room.y + 1, '(', 'moss'); paint(x, room.y + 2, ')', 'leafshade');
    }
  } else if (theme.motif === 'forge') {
    for (let i = 0; i < 3; i++) {
      const x = room.x + 2 + ((i * 5 + 2) % Math.max(1, room.w - 4));
      paint(x, cy, '^', 'lava'); paint(x, cy + 1, '~', 'lava');
    }
  } else if (theme.motif === 'echo') {
    for (let i = 0; i < 3; i++) {
      const x = room.x + 2 + ((i * 4 + 1) % Math.max(1, room.w - 4));
      paint(x, cy, '*', 'magic'); paint(x + 1, cy, '+', 'crystal');
    }
  } else if (theme.motif === 'wind') {
    // Grass combed flat by the wind: streaks cross the room but never block it.
    for (let i = 0; i < 3; i++) {
      const y = room.y + 2 + ((i * 2 + 1) % Math.max(1, room.h - 4));
      const x = room.x + 2 + (i % 2 ? 2 : 0);
      const w = Math.max(2, room.w - 6 - i * 2);
      for (let k = 0; k < w; k++) paint(x + k, y, k % 3 === 0 ? ',' : '-', 'moss');
    }
  }
  // Written on the plan itself, which only knows plain characters.
  const name = (theme.names[Math.min(theme.names.length - 1, room.index)] || theme.names[0]).replaceAll('œ', 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  for (let i = 0; i < Math.min(name.length, room.w - 2); i++) paint(room.x + 1 + i, room.y, name[i], 'gold');
}

// The Reserve is a store: bookcases along the walls, glass cases in the corners.
// A piece that would shut something off is simply not there.
const KEPT = ['box', 'lantern', 'cradle', 'bell', 'ship', 'mirror', 'flower', 'crown', 'clock', 'chair', 'letter', 'cup', 'books', 'candle', 'spool', 'bed'], PAINTS = ['metal', 'wheat', 'glow'];
function furnishReserve(a, rooms, seed) {
  const rng = seeded(seed * 31 + 7), near = (x, y, gap) => a.entities.some(e => Math.abs(e.x - x) <= gap && Math.abs(e.y - y) <= gap);
  a.flora = [];
  const stand = (left, top, w, h, piece) => {
    const cells = [];
    for (let y = top; y < top + h; y++) for (let x = left; x < left + w; x++) cells.push([x, y]);
    if (cells.some(([x, y]) => a.blocked[y][x] || near(x, y, 1) || (Math.abs(a.spawn.x - x) < 2 && Math.abs(a.spawn.y - y) < 2))) return;
    const before = cells.map(([x, y]) => [a.tiles[y][x], a.colors[y][x]]);
    for (const [x, y] of cells) { a.blocked[y][x] = true; a.tiles[y][x] = 'I'; a.colors[y][x] = 'slate'; }
    const seen = reachable(a, a.spawn.x, a.spawn.y);
    if (a.entities.some(e => !seen.has(e.x + ',' + e.y))) { cells.forEach(([x, y], i) => { a.blocked[y][x] = false; [a.tiles[y][x], a.colors[y][x]] = before[i]; }); return; }
    a.flora.push({ x: left + w / 2, z: top + h / 2, kind: 'monument', key: 7001 + a.flora.length * 17, cells, ...piece });
  };
  for (const room of rooms) {
    for (let x = room.x + 1; x + 3 <= room.x + room.w; x += 4) if (rng() < 0.85) stand(x, room.y, 3, 1, { model: 'shelf', wide: 3, tall: 2.3 + rng() * 0.5 });
    for (const x of [room.x, room.x + room.w - 2]) if (rng() < 0.55) stand(x, room.y + room.h - 2, 2, 2, { model: 'showcase', show: KEPT[Math.floor(rng() * KEPT.length)], paint: PAINTS[Math.floor(rng() * PAINTS.length)], wide: 2.2, tall: 2.6 });
  }
}

export function generateFloor(api, expedition, depth, region) {
  const { map, rect, stamp, entity } = api;
  const rng = seeded((expedition.seed + depth * 104729) >>> 0);
  const theme = DUNGEON_THEMES[region.id] || DEFAULT_THEME;
  const a = map('rift-' + depth, 'Profondeurs / ' + region.town + ' / ' + depth,
    'Expédition ' + expedition.run + ' / graine ' + expedition.seed, theme.ground, theme.wall);
  Object.assign(a, { region: region.id, generated: true, safe: false });
  if (expedition.deep) Object.assign(a, { deep: shelfLevel(expedition.deep), levels: shelfLevel(expedition.deep) + ' à ' + (shelfLevel(expedition.deep) + 3), name: 'Réserve, rayon ' + expedition.deep, floor: depth, subtitle: ruleOf(expedition).name });
  rect(a, 1, 1, 63, 25, '#', theme.wall, true);
  const rooms = [];
  // Six reserved cells ensure non-overlapping rooms in a snake-shaped route.
  for (const [col, row] of [[0, 0], [1, 0], [2, 0], [2, 1], [1, 1], [0, 1]]) {
    const x = 2 + col * 21 + Math.floor(rng() * 3), y = 2 + row * 13 + Math.floor(rng() * 2);
    const w = 12 + Math.floor(rng() * 5), h = 6 + Math.floor(rng() * 3);
    rect(a, x, y, w, h, '.', theme.floor);
    rooms.push({ x, y, w, h, cx: x + Math.floor(w / 2), cy: y + Math.floor(h / 2), index: rooms.length });
  }
  for (let i = 1; i < rooms.length; i++) {
    const from = rooms[i - 1], to = rooms[i];
    const bendX = rng() < .5 ? to.cx : from.cx;
    const bendY = bendX === to.cx ? from.cy : to.cy;
    for (const [x1, y1, x2, y2] of [[from.cx, from.cy, bendX, bendY], [bendX, bendY, to.cx, to.cy]]) {
      rect(a, Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1) + 1, Math.abs(y2 - y1) + 1, ':', theme.path);
    }
  }
  // Surface motifs are cosmetic: they never open a wall or move a quest entity.
  const paint = (x, y, ch, color) => {
    if (x < 0 || y < 0 || x >= a.tiles[0].length || y >= a.tiles.length || a.blocked[y][x]) return;
    a.tiles[y][x] = ch; a.colors[y][x] = color;
  };
  for (const room of rooms) roomMotif(paint, room, theme);
  const first = rooms[0], last = rooms.at(-1);
  if (last) {
    for (let i = 0; i < 6; i++) {
      const x = last.cx - 3 + i;
      paint(x, last.cy, i === 0 || i === 5 ? '+' : '=', 'gold');
    }
    for (let i = 0; i < 4; i++) paint(last.cx - 1 + i, last.y + 1, ':', 'magic');
  }
  a.spawn = { x: first.cx - 1, y: first.cy };
  entity(a, 'rift-' + depth + '.back', first.cx, first.cy, 'rift-exit', '<', expedition.deep ? 'La corde du puits' : 'Retour au refuge');
  const affixes = ['cuirasse', 'ardent', 'vorace', 'ancien', 'spectral'];
  for (let i = 1; i < rooms.length; i++) {
    const room = rooms[i];
    const elite = rng() < .16 + Math.min(.18, expedition.run * .015 + depth * .02)
      ? affixes[Math.floor(rng() * affixes.length)] : null;
    entity(a, 'rift-' + depth + '.enemy' + i, room.cx, room.cy, 'enemy', 's', 'Gardien des profondeurs', {
      enemy: region.id + '.delve' + depth, scale: Math.min(20, Math.floor(expedition.run / 2)),
      ...(elite ? { elite } : {}),
      ...(expedition.deep ? { ...shelved(expedition, depth, i), scale: 0, elite: null } : {}),
    });
    stamp(a, room.x, room.y, ['+'], 'magic');
  }
  entity(a, 'rift-' + depth + '.cache', first.cx + 2, first.cy + 1, 'chest', '$', 'La cache de l\'expédition', {
    loot: { elixir: 1, [region.id + '.material']: 2 }, gold: expedition.deep ? shelfLevel(expedition.deep) * 2 : 10 + region.rank * 4,
  });
  // One room event per floor, always in a room that holds a guardian, never in
  // the entry hall nor the last chamber. The kind rotates with the depth, so a
  // three-floor run always shows three different events.
  const event = delveEvent(region.id, depth, expedition.seed);
  const eventRoom = rooms[1 + ((expedition.seed + depth) % (rooms.length - 2))];
  const glyphs = { altar: '&', peddler: 'P', trap: '^', echo: '?', shrine: '&', coffer: '$', brazier: '^', oracle: '?' };
  entity(a, 'rift-' + depth + '.' + event.kind, eventRoom.x + 2, eventRoom.y + 2, 'delve-' + event.kind,
    glyphs[event.kind], event.name, {
      text: event.text, region: region.id, material: region.id + '.material',
      ...(event.art ? { art: event.art } : {}),
      ...(event.kind === 'trap' ? { damage: 4 + depth * 2 } : {}),
    });
  entity(a, 'rift-' + depth + '.stairs', last.cx + 2, last.cy + 1, 'rift-stairs', '>', depth < 3 ? 'Descente vers l\'étage suivant' : expedition.deep ? 'Le monte-charge' : 'Le cœur des profondeurs', { depth });
  if (expedition.deep) furnishReserve(a, rooms, expedition.seed + depth);
  const connected = reachable(a, a.spawn.x, a.spawn.y);
  if (a.entities.some(e => !connected.has(e.x + ',' + e.y))) throw new Error('Le donjon généré contient un point inaccessible.');
  return a;
}

// Ids a one-time floor event can leave in the expedition's looted list. The
// seed moves text and positions, never these names, so the save validator can
// know every id a dungeon may produce.
export const DELVE_ONE_TIME_IDS = new Set(
  [1, 2, 3].flatMap(depth => ['cache', 'altar', 'trap', 'echo', 'shrine', 'coffer', 'brazier', 'oracle'].map(slot => 'rift-' + depth + '.' + slot)));

export function reachable(area, x, y) {
  const queue = [[x, y]], seen = new Set([x + ',' + y]);
  for (let head = 0; head < queue.length; head++) {
    const [cx, cy] = queue[head];
    for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const nx = cx + dx, ny = cy + dy, key = nx + ',' + ny;
      if (area.blocked[ny]?.[nx] === false && !seen.has(key)) { seen.add(key); queue.push([nx, ny]); }
    }
  }
  return seen;
}
