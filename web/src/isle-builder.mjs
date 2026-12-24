// Turns the data of one isle (src/isles/*.mjs) into a place reached by boat. Same
// kind of area as a zone, only smaller and with the sea all around.
// The format is described in docs/ISLES.md.
import { hash, noise, weave, reachableCells, raiseMonuments } from './zone-builder.mjs';
import { sizeFoe, tierAt } from './region-balance.mjs';
import { xpToNext } from './progression.mjs';

export const isleId = isle => 'isle.' + isle.id;
const near = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];

export function buildIsle(isle) {
  const id = isleId(isle), [width, height] = isle.size;
  const fail = message => { throw new Error('Ile ' + isle.id + ' : ' + message); };
  const grid = value => Array.from({ length: height }, () => Array(width).fill(value));
  const tiles = grid('~'), colors = grid('water'), blocked = grid(true), trodden = grid(false), clear = grid(false);
  const inside = (x, y) => x > 0 && y > 0 && x < width - 1 && y < height - 1;
  const put = (x, y, char, color, solid = false) => { if (inside(x, y)) { tiles[y][x] = char; colors[y][x] = color; blocked[y][x] = solid; } };
  const disc = (cx, cy, radius, visit) => {
    for (let y = Math.floor(cy - radius); y <= cy + radius; y++) for (let x = Math.floor(cx - radius); x <= cx + radius; x++) if (inside(x, y) && (x - cx) ** 2 + (y - cy) ** 2 <= radius * radius) visit(x, y);
  };
  const along = (points, visit) => {
    for (let i = 1; i < points.length; i++) {
      const [ax, ay] = points[i - 1], [bx, by] = points[i], steps = Math.ceil(Math.hypot(bx - ax, by - ay) * 2);
      for (let n = 0; n <= steps; n++) visit(ax + (bx - ax) * n / steps, ay + (by - ay) * n / steps);
    }
  };
  // How far inside the land a cell is: 0 on the shore line, 1 at the heart.
  const depth = (shapes, x, y, rough = 0.16) => {
    let best = -1;
    const wave = (noise(x / 6, y / 6, 31) - 0.5) * rough * 2 + (noise(x / 2.5, y / 2.5, 32) - 0.5) * rough;
    for (const [cx, cy, rx, ry = rx] of shapes) best = Math.max(best, 1 - Math.hypot((x - cx) / rx, (y - cy) / ry) + wave);
    return best;
  };

  // 1. Land, with a beach where it meets the sea, then what is wet or burning inside.
  for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
    const d = depth(isle.land, x, y), grain = hash(x, y, 4);
    if (d <= 0) { put(x, y, (x + y * 2) % 5 ? '~' : '-', 'water', true); continue; }
    const cloth = d > (isle.beach ?? 0.12) && weave(isle, x, y);
    if (cloth) put(x, y, ...cloth);
    else put(x, y, grain < 0.08 ? ',' : grain < 0.22 ? '.' : ' ', d < (isle.beach ?? 0.12) ? isle.shore || 'sand' : isle.ground[noise(x / 6, y / 6, 3) > 0.56 ? 1 : 0]);
  }
  const flood = liquid => (x, y) => put(x, y, (x + y * 2) % 5 ? '~' : '-', liquid, true);
  for (const { liquid = 'water', at } of isle.pools || []) for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) if (depth(at, x, y, 0.1) > 0) flood(liquid)(x, y);
  for (const { ground, at } of isle.patches || []) for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) if (!blocked[y][x] && depth(at, x, y, 0.2) > 0) put(x, y, hash(x, y, 5) < 0.12 ? '.' : ' ', ground);

  // 2. Ways, bridged over water, paved over lava.
  for (const way of isle.ways) along(way.points, (cx, cy) => {
    disc(cx, cy, way.width + 1.4, (x, y) => { clear[y][x] = true; });
    disc(cx, cy, way.width, (x, y) => {
      trodden[y][x] = true;
      const under = colors[y][x];
      if (under === 'water' || under === 'wood') put(x, y, x % 2 ? '=' : '|', isle.bridge || 'wood');
      else if (under === 'lava' || under === 'flagstone') put(x, y, '=', 'flagstone');
      else if (under === (isle.bridge || 'wood')) put(x, y, '=', under);
      else put(x, y, (x + y) % 3 ? '.' : ':', way.ground || 'path');
    });
  });

  const area = { id, name: isle.name, subtitle: isle.subtitle, width, height, large: true, isle: isle.id, biome: 'isle-' + isle.id, safe: false,
    levels: isle.level + ' à ' + (isle.level + 3), tiles, colors, blocked, entities: [], flora: [], entry: isle.dock,
    lightPoints: (isle.lights || []).map(([x, y]) => ({ x, y, r: 12, power: 0.8 })) };

  // 3. Who and what stands there.
  const entities = area.entities;
  const local = key => id + '.' + key;
  const add = (key, [x, y], type, glyph, name, extra = {}) => {
    if (!inside(x, y)) fail(key + ' est hors de la carte.');
    if (entities.some(e => e.id === local(key))) fail('identifiant en double : ' + key + '.');
    if (entities.some(e => e.x === x && e.y === y)) fail(key + ' est posé sur un autre élément (' + x + ', ' + y + ').');
    entities.push({ id: local(key), x, y, type, glyph, name, ...extra });
  };
  const [dx, dy] = isle.dock;
  // The boat floats on the nearest water, whichever side it is.
  const away = [-1, 1].map(side => { let n = 1; while (inside(dx + side * n, dy) && !blocked[dy][dx + side * n]) n++; return side * n; }).sort((a, b) => Math.abs(a) - Math.abs(b))[0], boat = away + Math.sign(away) * 2.2;
  add('boat', [dx, dy], 'ferry', 'V', 'Marin, passeur', { art: 'orren', boat });
  disc(dx + boat, dy, 4, (x, y) => { clear[y][x] = true; });
  add('camp', isle.camp.at, 'camp', '*', isle.camp.name, { rest: isle.camp.text });
  const marks = isle.marks || [];
  const met = marks.map(mark => local(mark.id));
  for (const { id: key, at, name, text, done, skin, tint } of marks) {
    if (skin) add(key, at, 'device', '&', name, { kind: 'once', skin, tint, text, done, group: local('marks') });
    else add(key, at, 'chest', '*', name, { loot: {}, gold: 0, text, keepsake: true });
  }
  isle.foes.forEach((foe, kind) => foe.at.forEach(([x, y, up = 0], i) => add(`roam${kind}-${i + 1}`, [x, y], 'enemy', 's', `${foe.name} niv. ${isle.level + up}`, {
    enemy: local('foe' + kind), minor: { level: isle.level + up, xp: Math.round(xpToNext(isle.level) * 0.05), gold: 4 + Math.round(isle.level / 2) },
  })));
  if (isle.boss) add('boss', isle.boss.at, 'enemy', 'G', `${isle.boss.name} niv. ${isle.level + 3}`, { enemy: local('boss'), after: { done: met } });
  for (const chest of isle.chests || []) add(chest.id, chest.at, 'chest', '$', chest.name, { loot: chest.loot || {}, gold: chest.gold });
  for (const sign of isle.signs || []) add(sign.id, sign.at, 'notice', '|', sign.name, { text: sign.text });
  for (const person of isle.folk || []) add(person.id, person.at, 'townsfolk', person.name[0], person.name, { text: person.text, art: person.art || 'hero' });
  for (const door of isle.doors || []) add(door.id, door.at, 'portal', '>', door.name, { to: door.to, tx: door.arrive[0], ty: door.arrive[1] });

  // Firm ground under everyone, whatever the tide.
  for (const e of entities) disc(e.x, e.y, e.type === 'camp' ? 3.4 : 2.4, (x, y) => {
    clear[y][x] = true;
    if (blocked[y][x] && Math.hypot(x - e.x, y - e.y) < 1.6) put(x, y, '.', colors[y][x] === 'water' ? 'wood' : colors[y][x] === 'lava' ? 'flagstone' : isle.ground[0]);
  });
  for (const [x, y, radius] of isle.clearings || []) disc(x, y, radius, (i, j) => { clear[j][i] = true; });

  // 4. Large things, then trees on a loose lattice.
  raiseMonuments(area, isle.monuments, { inside, free: (x, y) => !trodden[y][x] && !blocked[y][x] && !entities.some(e => Math.abs(e.x - x) < 2 && Math.abs(e.y - y) < 2), put, fail, keep: entities.map(e => [e.x, e.y]) });
  const { kinds, lone = 0.03, thickets = 0.2 } = isle.growth || {};
  if (kinds) for (let j = 0; j * 2.3 < height; j++) for (let i = 0; i * 2.3 < width; i++) {
    const x = i * 2.3 + hash(i, j, 6) * 1.3, y = j * 2.3 + hash(i, j, 7) * 1.3;
    if (depth(isle.land, x, y) < 0.16 || (noise(x / 9, y / 9, 9) <= 1 - thickets && hash(i, j, 8) >= lone)) continue;
    const kind = kinds[Math.floor(hash(i, j, 11) * kinds.length)], left = Math.round(x) - 1, top = Math.round(y) - 1;
    const cells = [[left, top], [left + 1, top], [left, top + 1], [left + 1, top + 1]];
    if (!cells.every(([cx, cy]) => inside(cx, cy) && !blocked[cy][cx] && !clear[cy][cx] && !trodden[cy][cx])) continue;
    for (const [cx, cy] of cells) put(cx, cy, kind === 'rock' ? '^' : 'o', kind === 'rock' ? 'slate' : 'leaf', true);
    area.flora.push({ x, z: y, kind, wide: 2.2 + hash(i, j, 12) * 0.6, key: i * 131 + j, cells });
  }

  for (let x = 0; x < width; x++) for (const y of [0, height - 1]) { tiles[y][x] = '-'; colors[y][x] = 'water'; blocked[y][x] = true; }
  for (let y = 0; y < height; y++) for (const x of [0, width - 1]) { tiles[y][x] = '|'; colors[y][x] = 'water'; blocked[y][x] = true; }

  // Everything can be walked to from the landing.
  area.arrive = [dx + (isle.landing?.[0] ?? 0), dy + (isle.landing?.[1] ?? 2)];
  const reach = reachableCells(area, area.arrive);
  if (blocked[area.arrive[1]][area.arrive[0]]) fail('on débarque dans un mur ou dans l\'eau.');
  const lost = entities.filter(e => !near.some(([i, j]) => reach.has((e.x + i) + ',' + (e.y + j)))).map(e => e.id);
  if (lost.length) fail('impossible à atteindre : ' + lost.join(', ') + '.');
  return area;
}

export function isleEnemies(isle) {
  const id = isleId(isle), tier = Math.round(tierAt(isle.level));
  const table = {};
  isle.foes.forEach((foe, i) => { table[`${id}.foe${i}`] = { name: foe.name, ...sizeFoe(isle.level, tier, 6.2, 0.12, tier), armor: tier, ward: tier, xp: 0, gold: 0, art: foe.art || 'shade', label: 's', pattern: foe.pattern }; });
  if (isle.boss) table[id + '.boss'] = { name: isle.boss.name, ...sizeFoe(isle.level + 3, tier, 12, 0.148, tier + 2), armor: tier + 2, ward: tier + 2, xp: Math.round(xpToNext(isle.level) * 0.4), gold: 60 + isle.level * 4,
    art: 'sentinel', label: 'G', boss: true, pattern: isle.boss.pattern, rage: { attack: 1 + Math.floor(tier / 4), pattern: isle.boss.rage }, fall: isle.boss.fall };
  return table;
}
