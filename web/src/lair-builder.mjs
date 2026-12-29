// Turns the data of one lair file (src/lairs/*.mjs) into a dungeon map. A lair is
// the hand-written dungeon of a region; its format is described in
// docs/DUNGEON_FORMAT.md. Pure data in, area out.
//
// Nothing here is remembered on its own: a barrier is open when its condition
// holds, and a condition only reads what the save already keeps (devices touched,
// creatures beaten, keys in the bag).
import { regionBand, sizeFoe, keeperCasts, xpShare, tierOf, isGreat } from './region-balance.mjs';
import { feasting } from './almanac/calendar.mjs';
import { raiseMonuments } from './zone-builder.mjs';

function hash(x, y, salt = 0) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(salt | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// { done: [devices], set: { device: true or false }, slain: [creatures], has: [items], asked: a request taken, read: [notices], told: [events], chose: { request: [answers] }, during: a request taken and not yet over, trying: a trial being played, finished: [requests], over: once the great story has ended }
export function holds(when, game) {
  return (when.done || []).every(id => game.looted.includes(id))
    && Object.entries(when.set || {}).every(([id, on]) => game.looted.includes(id) === on)
    && (when.slain || []).every(id => game.defeated.includes(id))
    && (when.has || []).every(item => game.bag[item] > 0)
    && (when.read || []).every(id => game.townQuests?.events.includes('read:' + id))
    && (when.told || []).every(event => game.townQuests?.events.includes(event))
    && Object.entries(when.chose || {}).every(([id, values]) => values.includes(game.townQuests?.choices[id]))
    && (!when.during || !!game.townQuests?.accepted.includes(when.during) && !game.townQuests.completed.includes(when.during))
    && (!when.asked || !!game.townQuests?.accepted.includes(when.asked))
    && (!when.trying || game.townQuests?.trial?.quest === when.trying)
    && (when.finished || []).every(id => game.townQuests?.completed.includes(id))
    && (!when.feast || feasting(game, when.feast))
    && (!when.over || !!game.saga?.ending)
    && (!when.not || !holds(when.not, game));
}

// Whether something of a lair is there at all, given what has been done so far.
export function present(entity, game) {
  if (entity.type === 'gate' && entity.when && holds(entity.when, game)) return false;
  if (entity.gone && holds(entity.gone, game)) return false;
  // Under the snow: nothing to see until one stands almost on it (see `warmth` in engine.mjs).
  if (entity.buried && Math.hypot(entity.x - game.x, entity.y - game.y) > 2.3 && !game.townQuests?.events.includes('read:' + entity.id)) return false;
  return !entity.after || holds(entity.after, game);
}

export const lairId = region => region.story.id + '.' + (region.lair.part || 'lair');
// The region seen from each of its dungeons: a great one has a second, `lair2`.
export const lairsOf = region => [region, ...(region.lair2 ? [{ ...region, lair: region.lair2 }] : [])];

// Levels: the last ones of the region. Its keeper stands one step above.
export function lairLevels(rank, lair) {
  if (lair?.levels) return lair.levels;
  const { from, to } = regionBand(rank);
  // The first dungeon of a great region closes its first half.
  if (isGreat(rank)) return lair?.part ? { from: to - 2, to } : { from: from + 3, to: from + 5 };
  return { from: to - 1, to: to + 1 };
}

// The creatures and objects a lair adds to the common tables.
export function lairEnemies({ story, lair }) {
  const rank = story.rank, n = tierOf(rank), { from, to } = lairLevels(rank, lair), id = lairId({ story, lair }), material = story.id + '.material';
  const keeper = sizeFoe(to - 1, n, keeperCasts(n, 10, 4), 0.17, n + 2);
  return {
    [id + '.warden']: { name: lair.warden.name, ...sizeFoe(from, n, 8, 0.16, n), armor: n, ward: n,
      xp: xpShare(rank, 'warden'), gold: 10 + n * 3, art: lair.warden.art || 'skeleton', label: 'V', pattern: lair.warden.pattern, material },
    [id + '.boss']: { name: lair.boss.name, ...keeper, armor: n + 2, ward: n + 2, xp: xpShare(rank, 'lair'), gold: 30 + n * 10,
      art: lair.boss.art || 'sentinel', label: 'G', boss: true, pattern: lair.boss.pattern, material,
      rage: { attack: 1 + Math.floor(n / 3), pattern: lair.boss.rage },
      soften: { hp: Math.round(keeper.hp * 0.12), attack: 1 + Math.floor(n / 3) },
      spoils: { item: id + '.prize', fall: lair.boss.fall } },
  };
}
// The prize is worth what the next region would forge.
export function lairItems({ story, lair }, { weapon, armor }) {
  // In the first dungeon of a great region, halfway to the next forge.
  const next = tierOf(story.rank + 1), id = lairId({ story, lair }), arm = lair.prize.slot === 'weapon', back = isGreat(story.rank) && !lair.part ? 1 : 0;
  const power = arm ? 7 + (next - back) * 3 : 2 + (next - back) * 2;
  return {
    [id + '.prize']: { ...(arm ? weapon : armor), name: lair.prize.name, power, price: arm ? 140 + next * 50 : 110 + next * 40,
      description: lair.prize.text + (arm ? ' Attaque +' : ' Défense +') + power + '.', trait: lair.prize.trait },
    ...(lair.key ? { [id + '.key']: { name: lair.key.name, kind: 'quest', art: ['  __  ', ' /  |_', ' |__/=', '    | '], description: lair.key.text } } : {}),
  };
}

// The request of a town resident that leads to the lair. Its last need is always
// the keeper; a reward follows the rank, an ending may trade a part of it.
export function lairQuest({ story, lair }) {
  const { quest } = lair, n = tierOf(story.rank), id = lairId({ story, lair }), place = quest.place || 'town', local = key => id + '.' + key;
  const gold = 30 + 8 * n, material = story.id + '.material';
  const pay = {
    remede: { gold, xp: 20, item: 'elixir', count: 2 }, matiere: { gold, xp: 20, item: material, count: 4 }, or: { gold: Math.round(gold * 1.6), xp: 20 },
    usual: { gold, xp: 20, item: 'elixir', count: 1 },
  };
  const need = ({ take, read, slain, label }) => (take
    ? { kind: 'looted', ...(Array.isArray(take) ? { ids: take.map(local) } : { id: local(take) }), label }
    : read ? { kind: 'event', event: 'read:' + local(read), label } : { kind: 'defeated', id: local(slain), label });
  return {
    id: local('quest'), town: story.id + '.' + place, giver: story.id + (place === 'wild' ? '.' : '.' + place + '.') + quest.giver, lair: id, share: 'oath', ...(quest.chapter ? { chapter: quest.chapter } : {}),
    name: quest.name, offer: quest.offer, reminder: quest.reminder, complete: quest.complete || [], after: quest.after,
    needs: [...quest.needs.map(need), need({ slain: 'boss', label: 'Gardien du donjon : ' + lair.boss.name })],
    ...(quest.options ? { prompt: quest.prompt, options: quest.options.map(({ give, ...option }) => ({ ...option, reward: pay[give] })) } : {}),
    reward: pay.usual,
  };
}

export function buildLair(region) {
  const { story, lair } = region, id = lairId(region), rank = story.rank, n = tierOf(rank);
  const [width, height] = lair.size, levels = lairLevels(rank, lair);
  const fail = message => { throw new Error('Donjon ' + story.id + ' : ' + message); };
  const grid = value => Array.from({ length: height }, () => Array(width).fill(value));
  const tiles = grid('#'), colors = grid('stone'), blocked = grid(true), runner = grid(false);
  const inside = (x, y) => x > 0 && y > 0 && x < width - 1 && y < height - 1;
  const put = (x, y, char, color, solid = false) => {
    if (!inside(x, y)) return;
    tiles[y][x] = char; colors[y][x] = color; blocked[y][x] = solid;
  };
  // A shape is a box [x, y, w, h], or a round cave { round: [x, y, rx, ry] }
  // whose edge wanders.
  const fill = (shape, visit) => {
    if (Array.isArray(shape)) {
      const [left, top, w, h] = shape;
      for (let y = top; y < top + h; y++) for (let x = left; x < left + w; x++) if (inside(x, y)) visit(x, y);
      return;
    }
    const [cx, cy, rx, ry = rx] = shape.round;
    for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) {
      const angle = Math.atan2((y - cy) / ry, (x - cx) / rx);
      // Small ponds are cut a little wider, or their tips would be one cell.
      const wave = Math.min(rx, ry) <= 3 ? 1.15 : shape.even ? 1 : 0.94 + 0.07 * Math.sin(angle * 3 + cx) + 0.05 * Math.sin(angle * 7 + cy);
      if (inside(x, y) && Math.hypot((x - cx) / rx, (y - cy) / ry) <= wave) visit(x, y);
    }
  };
  const along = (points, reach, visit) => {
    for (let i = 1; i < points.length; i++) {
      const [ax, ay] = points[i - 1], [bx, by] = points[i], steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
      for (let s = 0; s <= steps; s++) {
        const cx = ax + (bx - ax) * s / steps, cy = ay + (by - ay) * s / steps;
        for (let y = Math.ceil(cy - reach); y <= cy + reach; y++) for (let x = Math.ceil(cx - reach); x <= cx + reach; x++) if (inside(x, y)) visit(x, y);
      }
    }
  };
  const flags = (x, y) => (hash(x, y, 4) < 0.08 ? ',' : (x + y) % 2 ? '.' : ' ');

  // 1. Rooms and passages dug out of the rock.
  for (const hall of lair.halls || []) {
    if (Array.isArray(hall)) fill(hall, (x, y) => put(x, y, flags(x, y), lair.floor || 'stonefloor'));
    else along(hall.points, hall.width ?? 1, (x, y) => put(x, y, flags(x, y), hall.floor || lair.floor || 'stonefloor'));
  }
  for (const room of lair.rooms) for (const shape of room.shapes || [room.shape]) fill(shape, (x, y) => put(x, y, flags(x, y), room.floor || lair.floor || 'stonefloor'));
  // 2. Partitions, then pools, then what crosses them.
  for (const wall of lair.partitions || []) fill(wall, (x, y) => put(x, y, '#', 'stone', true));
  for (const pool of lair.pools || []) for (const shape of pool.at) fill(shape, (x, y) => {
    if (!blocked[y][x]) put(x, y, (x + y * 2) % 5 ? '~' : '-', pool.liquid || 'water', true);
  });
  for (const patch of lair.floors || []) for (const shape of patch.at) fill(shape, (x, y) => {
    if (colors[y][x] === 'stone') return;
    put(x, y, patch.color === 'wood' ? '=' : flags(x, y), patch.color);
  });
  // Boards that creak, and the rugs laid on them: from rug to rug, `limit` steps at the most.
  const creaks = lair.creaks && { limit: lair.creaks.limit, cells: grid(false), once: (lair.creaks.at || []).map(({ box, until }) => ({ box, until })) };
  if (creaks) {
    for (const { box } of lair.creaks.at) fill(box, (x, y) => { if (!blocked[y][x]) { put(x, y, '=', 'wood'); creaks.cells[y][x] = true; } });
    for (const { at, color } of lair.creaks.rugs) for (const shape of at) fill(shape, (x, y) => { if (!blocked[y][x]) { put(x, y, ' ', color); creaks.cells[y][x] = false; } });
  }
  // Tiles where one goes the other way, until something is put right.
  const turned = lair.backward && { cells: grid(false), once: lair.backward.at.map(({ box, until }) => ({ box, until })) };
  if (turned) for (const { box } of lair.backward.at) fill(box, (x, y) => { if (!blocked[y][x]) { put(x, y, (x + y) % 2 ? ':' : ' ', lair.backward.color); turned.cells[y][x] = true; } });
  for (const line of lair.runners || []) along(line, 0.5, (x, y) => {
    if (!blocked[y][x]) { put(x, y, ':', 'path'); runner[y][x] = true; }
  });
  for (const [x, y] of lair.columns || []) for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) put(x + i, y + j, 'O', 'slate', true);
  for (let x = 0; x < width; x++) for (const y of [0, height - 1]) tiles[y][x] = '-';
  for (let y = 0; y < height; y++) for (const x of [0, width - 1]) tiles[y][x] = y % (height - 1) ? '|' : '+';

  const heart = shape => (Array.isArray(shape) ? shape : [shape.round[0] - shape.round[2], shape.round[1] - (shape.round[3] ?? shape.round[2]), shape.round[2] * 2, (shape.round[3] ?? shape.round[2]) * 2]);
  const named = lair.rooms.flatMap(room => (room.shapes || [room.shape]).map(shape => [room, heart(shape)]));
  const partAt = (x, y) => {
    let best = named[0][0], distance = Infinity;
    for (const [room, [left, top, w, h]] of named) {
      const away = Math.max(left - x, 0, x - left - w + 1) + Math.max(top - y, 0, y - top - h + 1);
      if (away < distance) { best = room; distance = away; }
    }
    return { name: best.name, levels: best.levels || levels.from + ' à ' + levels.to };
  };

  const entities = [], names = new Set();
  const local = key => id + '.' + key;
  const condition = when => when && {
    ...(when.done ? { done: when.done.map(local) } : {}), ...(when.slain ? { slain: when.slain.map(local) } : {}),
    ...(when.set ? { set: Object.fromEntries(Object.entries(when.set).map(([key, on]) => [local(key), on])) } : {}),
    ...(when.has ? { has: when.has.map(local) } : {}),
  };
  const add = (key, [x, y], type, glyph, name, extra = {}) => {
    if (!inside(x, y) || blocked[y][x]) fail(key + ' n\'est pas sur un sol libre (' + x + ', ' + y + ').');
    if (names.has(key)) fail('identifiant en double : ' + key + '.');
    if (entities.some(e => e.x === x && e.y === y)) fail(key + ' est posé sur un autre élément (' + x + ', ' + y + ').');
    names.add(key);
    entities.push({ id: local(key), x, y, type, glyph, name, ...extra });
  };
  const area = {
    id, name: lair.name, subtitle: lair.subtitle, width, height, large: true, dungeon: true, lair: true, region: story.id,
    levels: levels.from + ' à ' + levels.to, walls: lair.walls || 'block', soft: lair.soft ?? lair.walls === 'rock', tone: lair.tone, entry: lair.entry,
    tiles, colors, blocked, entities, flora: [], partAt,
    ...(creaks ? { creaks: { ...creaks, once: creaks.once.map(({ box, until }) => ({ box, until: condition(until) })), says: lair.creaks.says } } : {}),
    ...(turned ? { backward: { cells: turned.cells, once: turned.once.map(({ box, until }) => ({ box, until: condition(until) })) } } : {}),
    lightPoints: (lair.torches || []).map(([x, y]) => ({ x, y, r: 16, power: 0.9, color: lair.light })),
  };
  const taken = new Set();
  const reserve = ([x, y]) => taken.add(x + ',' + y);
  [...lair.foes, lair.boss.at, lair.warden.at, ...(lair.devices || []).map(d => d.at), ...(lair.chests || []).map(c => c.at), ...(lair.keepsakes || []).map(k => k.at),
    ...(lair.camps || []).map(c => c.at), ...(lair.signs || []).map(s => s.at), ...(lair.passages || []).flatMap(p => [p.at, p.to, ...(p.routes || []).map(route => route.to)]), lair.entry, lair.out, lair.exit].forEach(reserve);
  raiseMonuments(area, lair.monuments, { keep: lair.keep || [], inside, put, fail, free: (x, y) => !blocked[y][x] && !runner[y][x] && !taken.has(x + ',' + y) });

  const [doorX, doorY] = lair.door;
  const back = { to: story.id + '.wild', tx: doorX, ty: doorY + 2 };
  add('out', lair.out, 'portal', '<', 'Remonter vers ' + story.name, back);
  add('exit', lair.exit, 'portal', '<', 'Un passage vers le dehors', { ...back, after: condition({ slain: ['boss'] }) });
  for (const passage of lair.passages || []) {
    add(passage.id, passage.at, 'portal', '>', passage.name, { to: id, tx: passage.to[0], ty: passage.to[1], skin: passage.skin || 'mirror', tint: passage.tint, crossing: passage.text,
      ...(passage.routes ? { routes: passage.routes.map(({ when, to, text }) => ({ when: condition(when), tx: to[0], ty: to[1], crossing: text })) } : {}) });
    for (const [x, y] of [passage.to, ...(passage.routes || []).map(route => route.to)]) if (blocked[y]?.[x] !== false) fail('le passage ' + passage.id + ' arrive dans un mur.');
  }
  lair.foes.forEach(([x, y, kind, up = 0], i) => {
    const level = levels.from + up;
    add('foe-' + (i + 1), [x, y], 'enemy', 's', story.foes[kind] + ' niv. ' + level, { enemy: story.id + '.foe' + kind, minor: { level, xp: xpShare(rank, 'delveFoe'), gold: 2 + (n >> 1) } });
  });
  add('warden', lair.warden.at, 'enemy', 'V', lair.warden.name + ' niv. ' + levels.from, { enemy: id + '.warden' });
  add('boss', lair.boss.at, 'enemy', 'G', lair.boss.name + ' niv. ' + (levels.to - 1), { enemy: id + '.boss' });
  for (const { id: key, at, name, kind = 'once', drives, wants, flips, ...rest } of lair.devices || []) add(key, at, 'device', '&', name, { kind, ...rest, ...(drives ? { drives: local(drives) } : {}), ...(wants ? { wants: local(wants) } : {}), ...(flips ? { flips: flips.map(local) } : {}) });
  for (const gate of lair.gates || []) {
    let count = 0;
    fill(gate.box, (x, y) => {
      if (!blocked[y][x]) add(gate.id + '-' + ++count, [x, y], 'gate', '#', gate.name, { group: local(gate.id), text: gate.text, skin: gate.skin || 'bars', across: gate.box[2] > gate.box[3],
        ...(gate.when ? { when: condition(gate.when) } : { needs: id + '.key' }), count: gate.box[2] * gate.box[3] });
    });
    if (!count) fail('la barrière ' + gate.id + ' ne barre rien.');
  }
  for (const chest of lair.chests || []) add(chest.id, chest.at, 'chest', '$', chest.name, { loot: { ...(chest.key ? { [id + '.key']: 1 } : {}), ...(chest.material ? { [story.id + '.material']: chest.material } : {}), ...chest.loot }, gold: chest.gold || 0 });
  for (const { id: key, at, name, text } of lair.keepsakes || []) add(key, at, 'chest', '*', name, { loot: {}, gold: 0, text, keepsake: true });
  for (const camp of lair.camps || []) add(camp.id, camp.at, 'camp', '*', camp.name, { rest: camp.text });
  for (const sign of lair.signs || []) add(sign.id, sign.at, 'notice', '|', sign.name, { text: sign.text });
  area.steps = lair.steps.map(step => ({ text: step.text, until: step.until.opened ? { opened: local(step.until.opened) } : condition(step.until) }));
  return area;
}

// Where a passage leads now. On rails it depends on the switches: the first of its
// `routes` that holds, or else its usual end.
export const wayOf = (passage, game) => passage.routes?.find(route => holds(route.when, game)) || passage;

// Whether (x, y) is still under one of the spells laid on the floor: some rooms are cured for good.
const under = (spell, game, x, y) => !!spell?.cells[y]?.[x]
  && !spell.once.some(({ box: [left, top, w, h], until }) => until && x >= left && x < left + w && y >= top && y < top + h && holds(until, game));
// Boards that creak; tiles where one only gets by turning one's back.
export const creaky = (area, game, x, y) => under(area.creaks, game, x, y);
export const backward = (area, game, x, y) => under(area.backward, game, x, y);

// What is done with a `fades` undoes itself after so many steps, for good only once the door it
// opens has been crossed. `game.fading` keeps the steps left. Returns what has just come undone.
export function recede(area, game) {
  const left = game.fading; if (!left) return null;
  const x = Math.round(game.x), y = Math.round(game.y), gate = area.entities.find(e => e.type === 'gate' && e.x === x && e.y === y);
  for (const id of gate?.when?.done || []) delete left[id];
  let undone = null;
  for (const e of area.entities) if (left[e.id] && --left[e.id] <= 0) { delete left[e.id]; game.looted = game.looted.filter(id => id !== e.id); undone = e; }
  return undone;
}

// What the traveller is told to do next inside a lair.
export function lairStep(area, game) {
  const passed = ({ opened, ...when }) => (opened ? area.entities.some(e => e.group === opened && (game.looted.includes(e.id) || (e.when && holds(e.when, game)))) : holds(when, game));
  const step = !game.defeated.includes(area.id + '.boss') && area.steps.find(step => !passed(step.until));
  return step ? step.text : area.evening ? 'Il n\'y a plus rien à prendre ici. La glace dorée ramène à la Cour.' : 'Le gardien est tombé. Un passage remonte vers la surface.';
}

// Plays every way of touching the devices: nothing may be out of reach, and no
// order of doing things may leave the traveller stuck. Used by the tests and by
// tools/check-lair.mjs, never while playing. Returns the list of faults.
export function lairFaults(area) {
  const { width, height, entities, id } = area, faults = [];
  const solid = new Set(entities.filter(e => ['device', 'camp', 'notice'].includes(e.type)).map(e => e.y * width + e.x));
  const at = new Map(entities.filter(e => e.type === 'gate').map(e => [e.y * width + e.x, e]));
  const passages = new Map(entities.filter(e => e.type === 'portal' && e.to === id).map(e => [e.y * width + e.x, e]));
  // On boards that creak, what counts is how far the last rug is: `noise` keeps the best way.
  const flood = (from, open, game) => {
    if (area.creaks && game) {
      const noise = new Uint8Array(width * height).fill(255), queue = [from], seen = new Uint8Array(width * height); noise[from] = 0; seen[from] = 1;
      for (let i = 0; i < queue.length; i++) {
        const cell = queue[i]; if (passages.has(cell) && cell !== from) continue;
        for (const step of [1, -1, width, -width]) {
          const next = cell + step, x = next % width, y = (next / width) | 0; if (area.blocked[y][x] || solid.has(next) || (at.has(next) && !open(at.get(next)))) continue;
          const loud = creaky(area, game, x, y) ? noise[cell] + 1 : 0; if (loud > area.creaks.limit || loud >= noise[next]) continue;
          noise[next] = loud; seen[next] = 1; queue.push(next);
        }
      }
      return { seen, first: Math.min(...queue) };
    }
    const seen = new Uint8Array(width * height), queue = [from];
    seen[from] = 1;
    for (let i = 0; i < queue.length; i++) {
      const cell = queue[i];
      if (passages.has(cell) && cell !== from) continue;
      for (const step of [1, -1, width, -width]) {
        const next = cell + step;
        if (seen[next] || area.blocked[(next / width) | 0][next % width] || solid.has(next) || (at.has(next) && !open(at.get(next)))) continue;
        seen[next] = 1; queue.push(next);
      }
    }
    return { seen, first: Math.min(...queue) };
  };
  const beside = (seen, e) => [0, 1, -1, width, -width].some(step => seen[e.y * width + e.x + step]);
  const start = { from: area.entry[1] * width + area.entry[0], game: { looted: [], defeated: [], bag: {} } };
  const nodes = new Map(), queue = [], met = new Set();
  const visit = state => {
    // What can only help is done at once: chests, fights, doors with their key.
    let reach;
    for (;;) {
      reach = flood(state.from, e => state.game.looted.includes(e.id) || (e.when && holds(e.when, state.game)), state.game);
      let more = false;
      for (const e of entities) {
        if (!present(e, state.game) || !beside(reach.seen, e)) continue;
        met.add(e.id);
        if (e.type === 'enemy' && !state.game.defeated.includes(e.id)) { state.game.defeated.push(e.id); more = true; }
        if (e.type === 'chest' && !state.game.looted.includes(e.id)) { state.game.looted.push(e.id); for (const item of Object.keys(e.loot)) state.game.bag[item] = 1; more = true; }
        // A device that stays put once touched can only help as well.
        if (e.type === 'device' && (['once', 'riddle'].includes(e.kind) || e.found) && !state.game.looted.includes(e.id)) { touch(state.game, e, entities); more = true; }
        if (e.type === 'gate' && e.needs && state.game.bag[e.needs] && !state.game.looted.includes(e.id)) { state.game.looted.push(e.id); more = true; }
      }
      if (!more) break;
    }
    const key = reach.first + '|' + [...state.game.looted, ...state.game.defeated].sort().join();
    if (nodes.has(key)) return key;
    if (nodes.size > 4000) throw new Error('Donjon ' + id + ' : trop d\'états à parcourir.');
    nodes.set(key, { next: [], out: !!reach.seen[start.from], won: state.game.defeated.includes(id + '.boss') });
    queue.push([key, state, reach]);
    return key;
  };
  visit(start);
  while (queue.length) {
    const [key, { game }, reach] = queue.shift(), copy = () => structuredClone(game), next = nodes.get(key).next;
    for (const e of entities) {
      if (!beside(reach.seen, e)) continue;
      if (e.type === 'device') {
        const after = copy(); touch(after, e, entities);
        if (after.looted.join() !== game.looted.join()) {
          // One stands beside what one works: the way in may close behind.
          const cell = e.y * width + e.x;
          next.push(visit({ from: cell + [1, -1, width, -width].find(step => reach.seen[cell + step]), game: after }));
        }
      } else if (e.type === 'portal' && e.to === id) { const way = wayOf(e, game); next.push(visit({ from: way.ty * width + way.tx, game: copy() })); }
    }
  }
  for (const e of entities) if (!met.has(e.id) && !(e.type === 'gate')) faults.push('jamais atteint : ' + e.id);
  // What fades must last until its door: in the best order, with a fifth to spare.
  const walk = (from, to, group) => {
    const steps = new Map([[from, 0]]), line = [from];
    for (let i = 0; i < line.length; i++) for (const step of [1, -1, width, -width]) {
      const next = line[i] + step; if (next === to) return steps.get(line[i]) + 1;
      if (steps.has(next) || area.blocked[(next / width) | 0][next % width] || solid.has(next) || at.get(next)?.group === group || passages.has(next)) continue;
      steps.set(next, steps.get(line[i]) + 1); line.push(next);
    }
    return Infinity;
  };
  const orders = list => (list.length < 2 ? [list] : list.flatMap((one, i) => orders([...list.slice(0, i), ...list.slice(i + 1)]).map(rest => [one, ...rest])));
  for (const group of new Set(entities.filter(e => e.type === 'gate' && e.when?.done).map(e => e.group))) {
    const gate = entities.find(e => e.group === group), brief = gate.when.done.map(id => entities.find(e => e.id === id)).filter(e => e?.fades);
    if (!brief.length) continue;
    const lasts = orders(brief).some(order => order.every((one, i) => {
      const way = [...order.slice(i), gate]; let far = 0;
      for (let j = 1; j < way.length; j++) far += walk(way[j - 1].y * width + way[j - 1].x, way[j].y * width + way[j].x, group);
      return far <= one.fades * 0.8;
    }));
    if (!lasts) faults.push('se défait trop vite : ' + group);
  }
  for (const goal of ['out', 'won']) {
    const good = new Set([...nodes].filter(([, node]) => node[goal]).map(([key]) => key));
    for (let grown = true; grown;) { grown = false; for (const [key, node] of nodes) if (!good.has(key) && node.next.some(k => good.has(k))) { good.add(key); grown = true; } }
    if (good.size < nodes.size) faults.push((goal === 'out' ? 'sortie' : 'gardien') + ' hors d\'atteinte depuis ' + (nodes.size - good.size) + ' situations sur ' + nodes.size);
  }
  // A barrier that opens on nothing, or that never stood in the way, is a mistake.
  const fresh = flood(start.from, () => false);
  if (beside(fresh.seen, entities.find(e => e.id === id + '.boss'))) faults.push('le gardien est accessible sans rien ouvrir');
  return faults;
}

// The effect of a device, shared by the game and by the check above. Returns
// 'done', 'already', 'wrong' or 'off'.
export function touch(game, device, entities, answer = device.answer) {
  // Several wheels may work the same sluice: they share one state.
  const state = device.drives || device.id;
  const on = game.looted.includes(state), drop = ids => { game.looted = game.looted.filter(id => !ids.includes(id)); };
  const family = entities.filter(e => e.type === 'device' && e.kind === device.kind && e.group === device.group).map(e => e.drives || e.id);
  // Among several hiding places that look alike, one is right; once it is found, the others are only what they are.
  if (device.kind === 'seek' && !device.found) return entities.some(e => e.found && e.group === device.group && game.looted.includes(e.id)) ? 'already' : 'wrong';
  // A dust sheet pulls at those that touch it: each of them turns over.
  if (device.kind === 'flip') { for (const id of [state, ...(device.flips || [])]) if (game.looted.includes(id)) drop([id]); else game.looted.push(id); return game.looted.includes(state) ? 'done' : 'off'; }
  if (device.kind === 'toggle') { if (on) { drop([state]); return 'off'; } }
  else if (on) return 'already';
  // One fire for several hearths: lighting one puts out the others.
  // Lit again from elsewhere, the state it drives comes back just below.
  if (device.kind === 'flame') drop(family);
  if (device.kind === 'order' && family.filter(id => game.looted.includes(id)).length !== device.step) { drop(family); return 'wrong'; }
  if (device.kind === 'riddle' && answer !== device.answer) return 'wrong';
  // One word at a time in one's hands; given to whoever wants it, it goes back where it was found.
  if (device.kind === 'fill') drop(family);
  if (device.kind === 'pour') { if (!game.looted.includes(device.wants)) return 'wrong'; drop([device.wants]); }
  game.looted.push(state);
  return 'done';
}

// What one carries, among the words that can be taken: the device it came from, if any.
export const carried = (area, game) => area.entities.find(e => e.type === 'device' && e.kind === 'fill' && game.looted.includes(e.id));

// Hide and seek: how far the right one is from the one that was just opened.
const HEAT = [[8, 'Tu brûles !'], [15, 'Chaud...'], [24, 'Tiède.'], [Infinity, 'Froid. Très froid.']];
export function heatOf(device, entities) {
  const right = entities.find(e => e.found && e.group === device.group), away = Math.hypot(right.x - device.x, right.y - device.y);
  return HEAT.find(([reach]) => away <= reach)[1];
}
