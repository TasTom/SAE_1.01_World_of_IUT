// Turns the data of one region file (src/regions/*.mjs) into a continuous zone.
// The format is described in docs/REGION_FORMAT.md. Pure data in, area out: the
// land is the same for every player and every save.
import { regionBand, xpShare, tierOf, isGreat, foeLevel, bossLevel } from './region-balance.mjs';

export function hash(x, y, salt = 0) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(salt | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function noise(x, y, salt) {
  const ix = Math.floor(x), iy = Math.floor(y);
  let fx = x - ix, fy = y - iy;
  fx *= fx * (3 - 2 * fx); fy *= fy * (3 - 2 * fy);
  const a = hash(ix, iy, salt), b = hash(ix + 1, iy, salt), c = hash(ix, iy + 1, salt), d = hash(ix + 1, iy + 1, salt);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

// Cloth instead of soil. `quilt` [w, h]: pieces of every kind held by a thread.
// `check` n: a table cloth of two colours. `lines` n: a page, written every n rows.
// Gives [character, ground], or null.
// `strokes` n: paint laid with a wide brush, in bands that wander.
export function weave({ quilt, check, lines, strokes, ground }, x, y) {
  const grain = hash(x, y, 4);
  if (quilt) {
    // Rows of pieces, each row pushed aside, no two neighbours of the same cloth.
    const [w, h] = quilt, row = Math.floor(y / h), sx = x + Math.floor(hash(row, 7, 41) * w), piece = Math.floor(sx / w), across = y % h === 0, seam = across || sx % w === 0;
    const start = Math.floor(hash(row, 3, 43) * ground.length), kind = (start + piece * (1 + (row % 2 && ground.length % 2 ? 1 : 0)) + (hash(piece, row, 44) < 0.25 ? 2 : 0)) % ground.length;
    return [seam ? (across ? '-' : ':') : grain < 0.12 ? '.' : ' ', seam ? 'thread' : ground[kind]];
  }
  if (lines) {
    const written = y % lines === 0 && noise(x / 2.2, y, 44) > 0.26 && noise(x / 15, y / 11, 45) > 0.24;
    return written ? ['-', 'script'] : [grain < 0.05 ? '.' : ' ', ground[noise(x / 8, y / 8, 3) > 0.56 ? 1 : 0]];
  }
  if (strokes) {
    const band = Math.floor((y + x * 0.35 + (noise(x / 13, y / 10, 46) - 0.5) * strokes * 3) / strokes), tail = noise(x / 5, y * 1.7, 47) > 0.8 ? 1 : 0;
    return [grain < 0.08 ? ',' : grain < 0.2 ? '.' : ' ', ground[(((band + tail) % ground.length) + ground.length) % ground.length]];
  }
  if (!check) return null;
  const odd = (Math.floor(x / check) + Math.floor(y / check)) % 2;
  return [grain < 0.08 ? '.' : ' ', ground[odd]];
}

const GLYPHS = { leech: 'w', shade: 's' };
const inBox = (x, y, [bx, by, w, h]) => x >= bx && x < bx + w && y >= by && y < by + h;

// Cells a walker can reach from the entry. People, signs and camps stand in the way.
export function reachableCells(area, from, { closed = true } = {}) {
  // The frame of the map is always blocked, so a step never leaves the grid.
  const { width, height } = area, met = new Uint8Array(width * height), queue = [from[1] * width + from[0]];
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (area.blocked[y][x]) met[y * width + x] = 1;
  for (const e of area.entities) {
    if (!['portal', 'enemy', 'chest', 'resource', 'gate'].includes(e.type) || (e.type === 'gate' && (typeof closed === 'function' ? closed(e) : closed))) met[e.y * width + e.x] = 1;
  }
  met[queue[0]] = 2;
  for (let at = 0; at < queue.length; at++) for (const step of [1, -1, width, -width]) {
    const cell = queue[at] + step;
    if (met[cell] === 0) { met[cell] = 2; queue.push(cell); }
  }
  // Asked with 'x,y', like a set of cells.
  return { has: key => { const [x, y] = key.split(',').map(Number); return x >= 0 && x < width && met[y * width + x] === 2; } };
}

// Raises each monument of a list on free cells, and blocks them. `spread` sows a
// box [x, y, w, h, step] on a loose lattice, away from the spots of `keep`. `flat: true`
// lies on the ground and is walked on (rails); `row` [from, to, step] lays them end to end.
export function raiseMonuments(area, groups, { inside, free, put, fail, keep = [] }) {
  let raised = 0;
  for (const group of groups || []) {
    const [w, h] = group.blocks || [1, 1], { at: middle, radius, count } = group.ring || {};
    const spots = [...(group.at || []), ...Array.from({ length: count || 0 }, (_, i) => {
      const angle = (i + 0.5) / count * Math.PI * 2;
      return [Math.round(middle[0] + Math.cos(angle) * radius), Math.round(middle[1] + Math.sin(angle) * radius * 0.8)];
    })];
    if (group.spread) {
      const [left, top, across, down, gap, share = 1] = group.spread, salt = 70 + raised % 50;
      for (let j = 0; j * gap < down; j++) for (let i = 0; i * gap < across; i++) {
        const x = Math.round(left + (i + 0.15 + hash(i, j, salt) * 0.7) * gap), y = Math.round(top + (j + 0.15 + hash(i, j, salt + 1) * 0.7) * gap);
        if (hash(i, j, salt + 2) < share && inside(x, y) && !keep.some(([a, b]) => Math.abs(a - x) < w / 2 + 2.5 && Math.abs(b - y) < h / 2 + 2.5)) spots.push([x, y]);
      }
    }
    if (group.row) { const [[ax, ay], [bx, by], step] = group.row, n = Math.floor(Math.hypot(bx - ax, by - ay) / step); for (let i = 0; i <= n; i++) spots.push([Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n)]); }
    for (const [cx, cy] of spots) {
      if (!inside(cx, cy)) fail('un monument est hors de la carte (' + cx + ', ' + cy + ').');
      if (group.flat) { area.flora.push({ x: cx, z: cy + 0.5, kind: 'monument', model: group.model, key: 7001 + raised++ * 17, cells: [], wide: group.wide, tall: group.tall }); continue; }
      const left = cx - (w >> 1), top = cy - (h >> 1), cells = [];
      for (let y = top; y < top + h; y++) for (let x = left; x < left + w; x++) if (inside(x, y) && free(x, y)) cells.push([x, y]);
      if (cells.length < w * h) continue; // Never on a way.
      for (const [x, y] of cells) put(x, y, group.char || 'I', 'slate', true);
      const key = 7001 + raised++ * 17;
      area.flora.push({ x: left + w / 2, z: top + h / 2, kind: 'monument', model: group.model, paint: group.paint, ...(group.show ? { show: group.show } : {}), giant: group.giant, turn: group.turn, light: group.light, key, cells,
        wide: group.wide || w, deep: group.deep, tall: (group.tall || 2) * (group.even ? 1 : 0.8 + hash(cx, cy, 35) * 0.4) });
    }
  }
}

export function buildZone(region) {
  const { story, zone } = region, id = story.id;
  const [width, height] = zone.size;
  const fail = message => { throw new Error('Region ' + id + ' : ' + message); };
  const grid = value => Array.from({ length: height }, () => Array(width).fill(value));
  const tiles = grid(' '), colors = grid('grass'), blocked = grid(false), clear = grid(false), trodden = grid(false);
  const band = regionBand(story.rank);
  const partAt = (x, y) => zone.parts.find(part => !part.box || inBox(x, y, part.box));
  if (zone.parts.at(-1).box) fail('la dernière partie doit couvrir le reste (sans box).');
  const area = {
    id: id + '.wild', name: story.name, subtitle: story.name + ' / niveaux ' + band.from + ' à ' + band.to,
    width, height, large: true, region: id, safe: false, levels: band.from + ' à ' + band.to,
    tiles, colors, blocked, entities: [], flora: [], lightPoints: [], partAt,
    entry: zone.entry,
  };
  const inside = (x, y) => x > 0 && y > 0 && x < width - 1 && y < height - 1;
  const put = (x, y, char, color, solid = false) => {
    if (!inside(x, y)) return;
    tiles[y][x] = char; colors[y][x] = color; blocked[y][x] = solid;
  };
  const disc = (cx, cy, radius, visit) => {
    for (let y = Math.floor(cy - radius); y <= cy + radius; y++) for (let x = Math.floor(cx - radius); x <= cx + radius; x++) {
      if (inside(x, y) && (x - cx) ** 2 + (y - cy) ** 2 <= radius * radius) visit(x, y);
    }
  };
  const along = (points, visit) => {
    for (let i = 1; i < points.length; i++) {
      const [ax, ay] = points[i - 1], [bx, by] = points[i];
      const steps = Math.ceil(Math.hypot(bx - ax, by - ay) * 2);
      for (let n = 0; n <= steps; n++) visit(ax + (bx - ax) * n / steps, ay + (by - ay) * n / steps);
    }
  };

  // 1. Ground, with borders between parts that wander.
  for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
    const part = partAt(x + (noise(x / 9, y / 9, 1) - 0.5) * 12, y + (noise(x / 9, y / 9, 2) - 0.5) * 12);
    const grain = hash(x, y, 4);
    const cloth = weave(part, x, y);
    if (cloth) { put(x, y, ...cloth); continue; }
    put(x, y, grain < 0.08 ? ',' : grain < 0.22 ? '.' : ' ', part.ground[noise(x / 6, y / 6, 3) > 0.56 ? 1 : 0]);
  }

  // 2. Water (or lava): open seas around their isles, ponds, channels, then
  // scattered pools. A frozen lake is open ground.
  const liquid = zone.liquid || 'water';
  const flood = (x, y) => put(x, y, (x + y * 2) % 5 ? '~' : '-', liquid, true);
  for (const sea of zone.seas || []) for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
    const wx = (noise(x / 7, y / 7, 31) - 0.5) * 7, wy = (noise(x / 7, y / 7, 32) - 0.5) * 7;
    const dry = (zone.isles || []).some(([ix, iy, r]) => Math.hypot(x + wx * 0.6 - ix, y + wy * 0.6 - iy) < r);
    if (!dry && inBox(x + wx, y + wy, sea)) flood(x, y);
  }
  for (const [x, y, radius] of zone.frozen || []) disc(x, y, radius, (i, j) => {
    if (Math.hypot(i - x, j - y) > radius - noise(i / 4, j / 4, 33) * 3) return;
    put(i, j, hash(i, j, 34) < 0.12 ? '/' : ' ', 'ice'); clear[j][i] = true;
  });
  // A dish: a china rim around its soup.
  for (const [x, y, radius] of zone.dishes || []) { disc(x, y, radius + 2.4, (i, j) => { put(i, j, Math.hypot(i - x, j - y) > radius + 1.6 ? 'o' : ' ', 'china'); clear[j][i] = true; }); disc(x, y, radius, flood); }
  for (const [x, y, radius] of zone.ponds || []) disc(x, y, radius, flood);
  for (const channel of zone.channels || []) along(channel.points, (cx, cy) => disc(cx, cy, channel.width, flood));
  for (const [index, pools] of (zone.pools || []).entries()) {
    const [left, top, w, h] = pools.box;
    for (let y = top; y < top + h; y++) for (let x = left; x < left + w; x++) {
      if (inside(x, y) && noise(x / 5, y / 4, 5 + index) > 1 - pools.share) flood(x, y);
    }
  }

  // 3. Decks of planks (ellipses), then ways. Over water a way becomes a timber
  // bridge with rails, over lava a causeway of slabs; it leaves no mark on ice.
  for (const [cx, cy, rx, ry] of zone.decks || []) disc(cx, cy, Math.max(rx, ry), (x, y) => {
    if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) { put(x, y, '=', 'wood'); clear[y][x] = true; }
  });
  for (const way of zone.ways) along(way.points, (cx, cy) => {
    disc(cx, cy, way.width + 1.6, (x, y) => { clear[y][x] = true; });
    disc(cx, cy, way.width, (x, y) => {
      trodden[y][x] = true;
      if (colors[y][x] === 'wood' || colors[y][x] === 'water') put(x, y, x % 2 ? '=' : '|', 'wood');
      else if (colors[y][x] === 'lava' || colors[y][x] === 'flagstone') put(x, y, '=', 'flagstone');
      else if (colors[y][x] !== 'ice') put(x, y, (x + y) % 3 ? '.' : ':', 'path');
    });
  });
  const rails = [];
  for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
    if (colors[y][x] === 'water' && (colors[y - 1][x] === 'wood' || colors[y + 1][x] === 'wood')) rails.push([x, y]);
  }
  // A rail needs length: along a slanted bridge the short bits would be crates.
  const railed = new Set(rails.map(String));
  for (const [x, y] of rails) {
    let from = x, to = x;
    while (railed.has((from - 1) + ',' + y)) from--;
    while (railed.has((to + 1) + ',' + y)) to++;
    if (to - from >= 2) put(x, y, '-', 'wood', true);
  }

  // Fields of standing corn, laid between the ways: open ground, no trees.
  for (const [left, top, w, h] of zone.fields || []) for (let y = top; y < top + h; y++) for (let x = left; x < left + w; x++) {
    if (!inside(x, y) || trodden[y][x] || blocked[y][x]) continue;
    clear[y][x] = true;
    if (noise(x / 3, y / 3, 36) > 0.16) put(x, y, x % 2 ? '"' : ';', 'wheat');
  }

  // 4. Walls: each is a box with openings, paved inside.
  for (const wall of zone.walls || []) {
    const [left, top, w, h] = wall.box;
    const open = (x, y) => (wall.gaps || []).some(gap => inBox(x, y, gap));
    for (let y = top; y < top + h; y++) for (let x = left; x < left + w; x++) {
      if (!inside(x, y)) continue;
      clear[y][x] = true;
      const edge = x === left || y === top || x === left + w - 1 || y === top + h - 1;
      // A way always pierces the wall it crosses.
      if (trodden[y][x]) continue;
      if (edge && !open(x, y)) put(x, y, '#', 'stone', true);
      else put(x, y, '.', wall.floor || 'stonefloor');
    }
  }
  // Basins: straight-edged pools, laid after the halls that hold them.
  for (const [left, top, w, h] of zone.basins || []) for (let y = top; y < top + h; y++) for (let x = left; x < left + w; x++) {
    if (inside(x, y) && !trodden[y][x]) flood(x, y);
  }

  // 5. Ridges: a band of boulders along a broken line. Ways cut passes through.
  // `hedge: true`: the same band, planted instead of piled up.
  const crag = new Map(), hedges = new Set();
  for (const ridge of zone.ridges || []) along(ridge.points, (cx, cy) => disc(cx, cy, ridge.width, (x, y) => {
    const block = (x & ~1) + ',' + (y & ~1);
    if (!crag.has(block)) { crag.set(block, ridge.height || 1); if (ridge.hedge) hedges.add(block); }
  }));
  for (const [block, height] of crag) {
    const [left, top] = block.split(',').map(Number);
    const cells = [[left, top], [left + 1, top], [left, top + 1], [left + 1, top + 1]]
      .filter(([x, y]) => inside(x, y) && !trodden[y][x]);
    if (!cells.length) continue;
    if (hedges.has(block)) {
      for (const [x, y] of cells) put(x, y, (x + y) % 2 ? 'o' : '(', 'leaf', true);
      const at = salt => (hash(left, top, salt) - 0.5) * 0.5;
      area.flora.push({ x: left + 1 + at(14), z: top + 1 + at(15), kind: 'bush', wide: 2.5 + hash(left, top, 13) * 0.5, key: left * 131 + top, cells });
      if (hash(left, top, 16) < 0.05) area.flora.push({ x: left + 1, z: top + 0.7, kind: zone.cragPlant || 'pine', wide: 1.8 + hash(left, top, 19) * 0.6, key: left * 131 + top + 7, cells: [] });
      continue;
    }
    for (const [x, y] of cells) put(x, y, '^', 'slate', true);
    // Off the lattice and of every size, so a cliff never reads as a row of blocks.
    const key = left * 131 + top;
    const jitter = salt => (hash(left, top, salt) - 0.5) * 0.9;
    area.flora.push({ x: left + 1 + jitter(14), z: top + 1 + jitter(15), kind: 'rock', wide: 1.9 + hash(left, top, 13) * 1.7,
      tall: (0.6 + hash(left, top, 20) ** 2 * 2.6) * height, tone: 0.42 + hash(left, top, 21) * 0.3, key, cells });
    const extra = hash(left, top, 16);
    if (extra < 0.45) area.flora.push({ x: left + 1 + jitter(17) * 2, z: top + 1.6 + jitter(18), kind: extra < 0.12 ? zone.cragPlant || 'pine' : 'rock', wide: 1.1 + hash(left, top, 19),
      ...(extra < 0.12 ? {} : { tall: 0.4 + hash(left, top, 22) * 0.8, tone: 0.5 + hash(left, top, 23) * 0.3 }), key: key + 7, cells: [] });
  }

  // 6. Monuments: standing stones, columns, masts, giant trees, dead forges.
  const doors = [region.lair, region.lair2].filter(Boolean).map(lair => lair.door);
  const keep = [...Object.values(zone.places).flatMap(at => (Array.isArray(at[0]) ? at : [at])), ...(zone.creatures || []).flatMap(kind => kind.at), ...['camps', 'chests', 'signs', 'people'].flatMap(list => (zone[list] || []).map(e => e.at)),
    ...doors.flatMap(([x, y]) => [[x, y], [x, y - 3], [x - 3, y - 2], [x + 3, y - 2], [x + 3, y + 1]]), ...(zone.hamlet ? [zone.hamlet] : [])];
  raiseMonuments(area, zone.monuments, { inside, free: (x, y) => !trodden[y][x] && (!blocked[y][x] || tiles[y][x] !== '#') && !(isGreat(story.rank) && blocked[y][x]), put, fail, keep });

  // What stands on the land keeps clear ground around it.
  const entities = [];
  const add = (entityId, [x, y], type, glyph, name, extra = {}) => {
    if (!inside(x, y)) fail(entityId + ' est hors de la carte (' + x + ', ' + y + ').');
    if (entities.some(e => e.id === entityId)) fail('identifiant en double : ' + entityId + '.');
    if (entities.some(e => e.x === x && e.y === y)) fail(entityId + ' est posé sur un autre élément (' + x + ', ' + y + ').');
    entities.push({ id: entityId, x, y, type, glyph, name, ...extra });
  };
  const n = tierOf(story.rank), rank = story.rank, great = isGreat(rank), material = id + '.material', at = zone.places;
  // The way back stands on the side one comes in from: the east for a land crossed towards the west.
  add(id + '.wild.back', zone.back || [zone.entry[0] * 2 > zone.size[0] ? zone.size[0] - 2 : 1, zone.entry[1]], 'portal', '<', story.town, { to: id + '.town', tx: 62, ty: 14 });
  const named = (name, level) => name + ' niv. ' + level;
  add(id + '.wild.foe', at.foes[0], 'enemy', 's', named(story.foes[0], foeLevel(rank, 0)), { enemy: id + '.foe0' });
  add(id + '.crypt.foe', at.foes[1], 'enemy', 's', named(story.foes[great ? 2 : 0], foeLevel(rank, great ? 2 : 0)), { enemy: id + (great ? '.foe2' : '.foe0') });
  add(id + '.keep.foe', at.boss, 'enemy', 'G', named(story.boss, bossLevel(rank)), { enemy: id + '.boss' });
  add(id + '.relic-cache', at.relic, 'chest', '$', story.relic, { loot: { [id + '.relic']: 1, elixir: 1 }, gold: 15 + n * 3 });
  add(id + '.supply-cache', at.supplies, 'chest', '$', 'Une cache oubliée', { loot: { elixir: 1, [material]: 2 }, gold: 20 + n * 4 });
  at.resources.forEach((spot, i) => add(id + '.resource' + i, spot, 'resource', '!', story.material, { item: material, amount: 3 }));
  add(id + '.lore1', at.lore[0], 'lore', '?', 'Première mémoire / ' + story.name, { region: id, page: 0 });
  add(id + '.lore2', at.lore[1], 'lore', '?', 'Seconde mémoire / ' + story.name, { region: id, page: 1 });
  add(id + '.puzzle', at.puzzle, 'puzzle', '&', story.places[1], { region: id });
  add(id + '.stranger', at.stranger, 'storychoice', 'B', story.stranger, { region: id });

  for (const kind of zone.creatures || []) {
    if (!story.foes[kind.foe]) fail('une créature désigne une entrée de story.foes.');
    kind.at.forEach(([x, y, level], i) => add(`${id}.roam${kind.foe}-${i + 1}`, [x, y], 'enemy', GLYPHS[kind.glyph] || 's', named(story.foes[kind.foe], level), {
      enemy: id + '.foe' + kind.foe, minor: { level, xp: xpShare(rank, 'delveFoe'), gold: 2 + n },
    }));
  }
  for (const camp of zone.camps || []) add(`${id}.${camp.id}`, camp.at, 'camp', '*', camp.name, { region: id });
  for (const chest of zone.chests || []) add(`${id}.${chest.id}`, chest.at, 'chest', '$', chest.name, { loot: chest.loot, gold: chest.gold });
  for (const sign of zone.signs || []) add(`${id}.${sign.id}`, sign.at, 'notice', '|', sign.name, { text: sign.text, ...(sign.after ? { after: sign.after } : {}), ...(sign.gone ? { gone: sign.gone } : {}), ...(sign.race ? { race: sign.race, won: sign.won } : {}),
    ...Object.fromEntries(['row', 'stop', 'look', 'tint', 'verb', 'buried', 'wide', 'trial'].filter(key => sign[key]).map(key => [key, sign[key]])) });
  // Somebody a story brings: one creature, a little stronger, there only when `after` holds.
  for (const { id: key, at: spot, foe, name, level, after, hold, dawn, wait, says, own } of zone.duels || []) add(`${id}.${key}`, spot, 'enemy', 'G', named(name, level), {
    enemy: id + '.' + (own ? own.key : 'foe' + foe), after, ...(hold ? { hold, dawn, ...(wait ? { wait } : {}), ...(says ? { says } : {}) } : {}), minor: { name, level, brute: true, xp: 3 * xpShare(rank, 'delveFoe'), gold: 8 + n * 2 },
  });
  for (const person of zone.people || []) add(`${id}.${person.id}`, person.at, 'townsfolk', person.name[0], person.name, { text: [person.text], art: 'hero', ...(person.after ? { after: person.after } : {}), ...(person.gone ? { gone: person.gone } : {}),
    ...Object.fromEntries(['sight', 'beast', 'size', 'like'].filter(key => person[key]).map(key => [key, person[key]])) });

  for (const e of entities) disc(e.x, e.y, e.type === 'camp' ? 4 : 2.5, (x, y) => { clear[y][x] = true; });
  for (const [x, y, radius] of zone.clearings || []) disc(x, y, radius, (i, j) => { clear[j][i] = true; });

  // The second refuge of a great region, entered from its zone.
  if (zone.hamlet) {
    const [x, y] = zone.hamlet;
    add(id + '.wild.hamlet', [x, y], 'portal', '>', region.hamlet.name, { to: id + '.hamlet', tx: region.hamlet.arrive[0], ty: region.hamlet.arrive[1] });
    disc(x, y, 3, (i, j) => { clear[j][i] = true; });
  }

  // The way to the next region, for a land where they follow one another.
  if (zone.onward) {
    const { at: spot, to, name, after } = zone.onward;
    add(id + '.wild.onward', spot, 'portal', '>', name, { to: to + '.town', tx: 2, ty: 14, after });
    disc(...spot, 3, (i, j) => { clear[j][i] = true; });
  }

  // The door of each dungeon of the region: a mouth of stone facing the traveller.
  for (const lair of [region.lair, region.lair2].filter(Boolean)) {
    const { door: [x, y], name, sign, part: key = 'lair' } = lair, cells = [];
    for (let j = y - 3; j < y; j++) for (let i = x - 2; i <= x + 2; i++) {
      if (!inside(i, j) || blocked[j][i] || trodden[j][i]) fail('l\'entrée du donjon manque de place en ' + i + ', ' + j + '.');
      cells.push([i, j]);
    }
    for (const [i, j] of cells) put(i, j, '^', 'slate', true);
    area.flora.push({ x: x + 0.5, z: y - 1, kind: 'monument', model: 'lairdoor', light: lair.light, key: key === 'lair' ? 9001 : 9002, cells });
    add(id + '.wild.' + key, [x, y], 'portal', '>', name, { to: id + '.' + key, tx: lair.entry[0], ty: lair.entry[1] });
    add(id + '.wild.' + key + '-sign', [x + 3, y + 1], 'notice', '|', sign.name, { text: sign.text });
    disc(x, y, 4, (i, j) => { clear[j][i] = true; });
  }

  // 7. Trees and boulders on a jittered lattice; each blocks the cells under it.
  const free = (x, y) => inside(x, y) && !blocked[y][x] && !clear[y][x] && !trodden[y][x];
  const step = 2.3;
  for (let j = 0; j * step < height; j++) for (let i = 0; i * step < width; i++) {
    const x = i * step + hash(i, j, 6) * 1.3, y = j * step + hash(i, j, 7) * 1.3;
    const growth = partAt(x, y).growth;
    const edge = Math.min(x, y, width - x, height - y) < 3 + noise(x / 7, y / 7, 10) * 5;
    const dense = noise(x / 11, y / 11, 9) > 1 - growth.thickets;
    if (!edge && !dense && hash(i, j, 8) >= growth.lone) continue;
    const kind = growth.kinds[Math.floor(hash(i, j, 11) * growth.kinds.length)];
    const left = Math.round(x) - 1, top = Math.round(y) - 1;
    const cells = [[left, top], [left + 1, top], [left, top + 1], [left + 1, top + 1]];
    if (!cells.every(([cx, cy]) => free(cx, cy))) continue;
    for (const [cx, cy] of cells) put(cx, cy, kind === 'rock' ? '^' : (cx + cy) % 2 ? 'o' : '(', kind === 'rock' ? 'slate' : 'leaf', true);
    area.flora.push({ x, z: y, kind, wide: 2.2 + hash(i, j, 12) * 0.6, key: i * 131 + j, cells });
  }

  // 8. The frame of the map.
  for (let x = 0; x < width; x++) for (const y of [0, height - 1]) { tiles[y][x] = '-'; colors[y][x] = 'stone'; blocked[y][x] = true; }
  for (let y = 0; y < height; y++) for (const x of [0, width - 1]) { tiles[y][x] = y % (height - 1) ? '|' : '+'; colors[y][x] = 'stone'; blocked[y][x] = true; }

  // The ground under an element is always open.
  for (const e of entities) if (blocked[e.y][e.x]) put(e.x, e.y, '.', colors[e.y][e.x] === 'water' ? 'wood' : colors[e.y][e.x] === 'lava' ? 'flagstone' : 'path');

  // The barrier closes every open cell of one column (x) or one row (y), until
  // the puzzle is solved.
  if (zone.barrier) {
    const { id: key, x: column, y: row, from, to, name, text, skin } = zone.barrier;
    let count = 0;
    for (let i = from; i <= to; i++) {
      const [x, y] = row === undefined ? [column, i] : [i, row];
      if (!blocked[y][x]) add(`${id}.${key}-${++count}`, [x, y], 'gate', '#', name, { group: key, discovery: id + '.puzzle', text, ...(skin ? { skin } : {}), ...(row === undefined ? {} : { across: true }) });
    }
    if (!count) fail('la barrière ne barre aucun passage.');
  }
  // A pass opens when a creature has fallen: { after: 'lair.boss' }. The road to the
  // second half of a great region.
  for (const { id: key, x: column, y: row, from, to, name, text, after, skin } of zone.passes || []) {
    let count = 0;
    for (let i = from; i <= to; i++) {
      const [x, y] = row === undefined ? [column, i] : [i, row];
      if (!blocked[y][x]) add(`${id}.${key}-${++count}`, [x, y], 'gate', '#', name, { group: id + '.' + key, when: { slain: [id + '.' + after] }, text, pass: true, skin, ...(row === undefined ? {} : { across: true }) });
    }
    if (!count) fail('le passage ' + key + ' ne barre rien.');
  }
  area.entities = entities;
  area.lightPoints.push(...(zone.lights || []).map(([x, y]) => ({ x, y, r: 12, power: 0.8 })));

  // Everything must be walkable to, and the sluice must really close its side.
  const near = (cells, e) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => cells.has((e.x + dx) + ',' + (e.y + dy)));
  const opened = reachableCells(area, zone.entry, { closed: false });
  const lost = entities.filter(e => !near(opened, e)).map(e => e.id);
  if (lost.length) fail('impossible à atteindre : ' + lost.join(', ') + '.');
  for (const part of zone.parts) if (part.arrive && !opened.has(part.arrive.join(','))) fail('point d\'arrivée inaccessible : ' + part.name + '.');
  if (zone.barrier) {
    const shut = reachableCells(area, zone.entry, { closed: gate => !gate.pass });
    const find = suffix => entities.find(e => e.id === id + suffix);
    if (near(shut, find('.keep.foe'))) fail('le gardien est accessible sans ouvrir la barrière.');
    if (!near(shut, find('.puzzle'))) fail('le mystère est derrière la barrière qu\'il doit ouvrir.');
  }
  if (zone.passes) {
    const half = reachableCells(area, zone.entry), find = suffix => entities.find(e => e.id === id + suffix);
    if (!near(half, find('.wild.lair'))) fail('le premier donjon est derrière le passage qu\'il ouvre.');
    if (near(half, find('.wild.hamlet')) || near(half, find('.wild.lair2'))) fail('le passage se contourne.');
  }
  return area;
}
