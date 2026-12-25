import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, interact, choose, closeDialog, entities, nearby, stats, perks } from '../src/engine.mjs';
import { WORLD, ITEMS, walkable } from '../src/world.mjs';
import { ALL_REGIONS } from '../src/campaign-content.mjs';
import { encode, decode, validateState, snapshot } from '../src/save.mjs';
import { traitLines } from '../src/gear.mjs';
import { entityLook } from '../src/gfx/actors.mjs';
import { ModelLibrary } from '../src/gfx/models.mjs';
import { buildScene } from '../src/gfx/world-scene.mjs';
import { HOME, HOME_DOOR, HOME_ENTRY, PIECES, SOUVENIRS, GUESTS, RELICS, CAT, DREAMS, homeOpen, nextGuest, pieceLines, souvenirsHome } from '../src/home.mjs';

const house = WORLD[HOME];
function owner(gold = 0) {
  const game = createGame();
  game.flags.metMira = true; game.flags.ending = true; game.bag.ember = 1; game.defeated.push('sentinel'); game.player.gold = gold;
  Object.assign(game, { ...HOME_DOOR });
  return game;
}
const enter = game => { Object.assign(game, { area: 'village', ...HOME_DOOR, ui: null }); assert.ok(interact(game)); assert.equal(game.area, HOME); };
// Stands on a free cell from which the thing is the nearest one, and uses it.
function use(game, id) {
  const target = entities(game).find(e => e.id === HOME + '.' + id);
  assert.ok(target, 'Present : ' + id);
  for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1]]) {
    const x = target.x + dx, y = target.y + dy;
    if (!walkable(HOME, x, y)) continue;
    Object.assign(game, { x, y, ui: null });
    if (nearby(game)[0]?.id === target.id) return assert.ok(interact(game));
  }
  assert.fail('Hors de portée : ' + id);
}
const buy = (game, id) => { use(game, id); return choose(game, 0); };

test('the cottage stays shut until the fire of Clairval burns, then opens both ways', () => {
  const game = createGame(); Object.assign(game, { ...HOME_DOOR });
  assert.equal(homeOpen(game), false); assert.ok(interact(game));
  assert.equal(game.area, 'village'); assert.match(game.ui.text.join(' '), /Mira a la clé/);
  const mine = owner(); enter(mine);
  assert.deepEqual([mine.x, mine.y], [HOME_ENTRY.x, HOME_ENTRY.y]);
  assert.ok(interact(mine)); assert.equal(mine.area, 'village');
});

test('the room is printable, closed, and everything in it can be walked to', () => {
  assert.equal(house.tiles.length, 20);
  for (const row of house.tiles) { assert.equal(row.length, 32); assert.match(row.join(''), /^[ -~]+$/); }
  const seen = new Set([HOME_ENTRY.x + ',' + HOME_ENTRY.y]), queue = [[HOME_ENTRY.x, HOME_ENTRY.y]];
  for (const [x, y] of queue) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const at = [x + dx, y + dy];
    if (!seen.has(at.join()) && walkable(HOME, ...at)) { assert.ok(at[1] < 19, 'On ne sort que par la porte'); seen.add(at.join()); queue.push(at); }
  }
  for (const e of house.entities) assert.ok([[0, 0], [0, 1], [0, -1], [1, 0], [-1, 0]].some(([dx, dy]) => seen.has((e.x + dx) + ',' + (e.y + dy))), 'Accessible : ' + e.id);
  assert.equal(new Set(house.entities.map(e => e.id)).size, house.entities.length);
});

test('each piece is bought once, after the fire is lit, and its gift is real', () => {
  const game = owner(PIECES.reduce((sum, p) => sum + p.price, 0)); enter(game);
  use(game, 'bed'); assert.equal(game.ui.choices.length, 0, 'Trop froid sans la cheminée');
  for (const p of PIECES) {
    const before = game.player.gold;
    assert.ok(buy(game, p.id), p.id); assert.equal(game.player.gold, before - p.price);
    if (p.id !== 'hearth') { use(game, p.id); assert.ok(!game.ui.choices.some(c => c.mode === 'buy'), 'Une seule fois : ' + p.id); }
  }
  assert.equal(game.player.gold, 0); assert.equal(game.home.done.length, PIECES.length);
  const sum = PIECES.reduce((n, p) => n + (p.trait?.hp || 0), 0);
  assert.ok(Math.abs(perks(game).hp - sum) < 1e-9);
  for (const p of PIECES) if (p.trait) assert.ok(traitLines(p.trait).every(Boolean));
  // Out of pocket: nothing is taken, nothing is given.
  const poor = owner(59); enter(poor); buy(poor, 'hearth');
  assert.equal(buy(poor, 'bed'), false); assert.equal(poor.player.gold, 59); assert.deepEqual(poor.home.done, ['hearth']);
});

test('the hearth and the bed rest the traveller', () => {
  const game = owner(60); enter(game); buy(game, 'hearth');
  game.player.hp = 1; use(game, 'fire'); assert.equal(game.player.hp, stats(game).maxHp); assert.equal(game.campaign.checkpoint.area, HOME);
  buy(game, 'bed'); game.player.hp = 1; use(game, 'bed'); assert.ok(choose(game, 0));
  assert.equal(game.player.hp, stats(game).maxHp); assert.equal(game.home.nights, 1); assert.equal(game.ui.text[0], DREAMS[0]);
});

test('visitors come once there is a table, new ones first, and give once', () => {
  const game = owner(260); enter(game); assert.equal(nextGuest(game), null);
  buy(game, 'hearth'); buy(game, 'table'); enter(game);
  assert.equal(game.home.guest, 'mira');
  const tonics = game.bag.tonic; use(game, 'guest-mira'); assert.equal(game.bag.tonic, tonics + 2);
  use(game, 'guest-mira'); assert.equal(game.bag.tonic, tonics + 2, 'Un seul cadeau');
  game.flags.herbsAccepted = game.flags.herbsReturned = true; enter(game); assert.equal(game.home.guest, 'lys');
  use(game, 'guest-lys'); enter(game); assert.equal(game.home.guest, 'mira', 'Puis chacun son tour');
  game.saga.ending = 'give'; game.home.seen = GUESTS.map(g => g.id).filter(id => id !== 'kovak'); assert.equal(nextGuest(game), 'kovak');
  for (const g of GUESTS) for (const item of Object.keys(g.gift)) assert.ok(ITEMS[item], g.id + ' apporte ' + item);
});

test('one souvenir for every region and every isle, on a shelf of its own', () => {
  assert.equal(SOUVENIRS.length, ALL_REGIONS.length + 6); assert.equal(new Set(SOUVENIRS.map(s => s.x + ',' + s.y)).size, SOUVENIRS.length);
  const game = owner(); enter(game); assert.equal(souvenirsHome(game).length, 0);
  assert.ok(!entities(game).some(e => e.type === 'souvenir'));
  game.campaign.completed.push('fen.main'); game.defeated.push('isle.ice.boss');
  assert.deepEqual(souvenirsHome(game).map(s => s.id), ['fen', 'isle-ice']);
  use(game, 'souvenir-fen'); assert.equal(game.ui.title, 'Un berceau de poupée');
  use(game, 'souvenir-isle-ice');
  for (const s of SOUVENIRS) assert.doesNotMatch(s.words, /\{|undefined/);
});

test('the glass, the small bed and the cat follow the story', () => {
  const game = owner(1e6); enter(game);
  const told = () => RELICS.map(r => r.text(game).join(' '));
  const pages = [told()]; game.visited.push('isle.cursed'); pages.push(told()); game.defeated.push('court.h24.boss'); pages.push(told()); game.saga.ending = 'break'; pages.push(told());
  assert.equal(new Set(pages.map(p => p[1])).size, 4); assert.equal(new Set(pages.map(p => p[0])).size, 3);
  assert.ok(!entities(game).some(e => e.type === 'homecat'));
  for (const id of ['hearth', 'bed', 'table']) buy(game, id);
  use(game, 'cat'); assert.ok(CAT.text.some(lines => lines[0] === game.ui.text[0]));
  for (const p of PIECES) assert.ok(pieceLines(game, p.id).every(line => line && !/undefined|NaN/.test(line)), p.id);
});

test('the house is saved, old saves come without it, and a forged one is refused', () => {
  const game = owner(260); enter(game); buy(game, 'hearth'); buy(game, 'table'); enter(game); use(game, 'guest-mira'); closeDialog(game);
  const back = decode(encode(game)).game; assert.deepEqual(back.home, game.home); assert.equal(back.area, HOME);
  const raw = snapshot(game); delete raw.home; assert.deepEqual(validateState(raw).home, { done: [], seen: [], guest: null, nights: 0 });
  for (const home of [{ ...game.home, done: ['palace'] }, { ...game.home, done: ['bed', 'bed'] }, { ...game.home, guest: 'nemo' }, { ...game.home, nights: -1 }, null]) assert.throws(() => validateState({ ...snapshot(game), home }));
  const early = snapshot(createGame()); assert.throws(() => validateState({ ...early, home: { done: ['hearth'], seen: [], guest: null, nights: 0 } }), /fermée/);
});

test('everything in the house has a body, under its sheet as well as in order', () => {
  const library = new ModelLibrary(), game = owner(), scene = buildScene(house, library);
  assert.ok(scene.statics.length > 40);
  const full = { ...owner(), home: { done: PIECES.map(p => p.id), seen: [], guest: null, nights: 0 }, visited: ['village', 'isle.cursed'], reserve: { best: 9, found: ['perdu-1'] } }, over = { ...full, saga: { seen: [], pacts: [], ending: 'give' } };
  for (const state of [game, full, over]) for (const entity of house.entities.filter(e => e.piece !== 'hearth' || state === game)) {
    const look = entityLook(library, entity, { game: state });
    assert.ok(look.parts.length && look.tall > 0, entity.id);
    for (const part of look.parts) assert.ok([part.dx || 0, part.y || 0, part.dz || 0, ...[part.scale].flat(), ...(part.tint || [])].every(Number.isFinite), entity.id + ' ' + part.model);
  }
});
