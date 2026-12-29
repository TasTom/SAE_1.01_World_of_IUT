// The four great regions: a story in chapters, and foes with habits of their own.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, ENEMIES, REGION_BY_ID } from '../src/world.mjs';
import { createGame, closeDialog, move, interact, choose, combatAction, stats, intent, foePlan, crushLimit, techniqueState, foeBlow, entities, objective } from '../src/engine.mjs';
import { CHAPTERS, TOWN_QUEST_BY_ID, townQuestFor } from '../src/town-quests.mjs';
import { questStatus } from '../src/campaign.mjs';
import { QUESTS } from '../src/campaign-content.mjs';
import { knowledge } from '../src/atlas.mjs';
import { ZONE_REGIONS } from '../src/regions/index.mjs';
import { encode, decode } from '../src/save.mjs';

const GREAT = ['quilt', 'ink', 'feast', 'mimic', 'lune', 'cache', 'quai', 'murmure', 'rebours', 'housse', 'savoir', 'bravo', 'accord', 'coque', 'seuil', 'craie', 'franc', 'appel'];
const OWN = ['bind', 'erase', 'gather', 'copy', 'hang', 'hide', 'load', 'lull', 'rewind', 'drape', 'guess', 'concede', 'agree', 'harden', 'ajar', 'brood', 'candid', 'tip'];
// Before the keeper of a region, at the very turn when it does `plan`.
function facing(region, plan, change = () => {}, expected = plan) {
  const enemyId = region + '.boss', foe = ENEMIES[enemyId], game = createGame(); closeDialog(game);
  Object.assign(game.player, { level: 75, skills: { blade: 200, ember: 200, guard: 100 }, armor: region + '.armor', weapon: region + '.weapon' });
  game.bag[region + '.armor'] = game.bag[region + '.weapon'] = 1;
  game.techniques = { bought: ['rapiecage', 'postscriptum', 'fourchette'], ready: ['entaille', 'ardente', 'parade'], uses: {} };
  game.ui = { kind: 'combat', entityId: region + '.keep.foe', enemyId, affix: null, hp: foe.hp, turn: foe.pattern.indexOf(plan) + 1, title: 'Essai', art: 'sentinel', scale: 0, rest: {},
    burn: 0, bleed: 0, poison: 0, sunder: 0, spores: 0, weaken: 0, chill: 0, wall: 0, might: 0, aim: 0, sight: 0, text: [] };
  change(game);
  const s = stats(game); game.player.hp = s.maxHp; game.player.mana = s.maxMana;
  assert.equal(foePlan(game), expected);
  return game;
}
// Nothing can be put on in the middle of a fight: these were worn before.
const wear = (game, kind, id) => { game.bag[id] = 1; if (kind === 'ring') game.worn.rings = [id]; else game.worn.charm = id; };

test('what copies the traveller does what they did the turn before', () => {
  const plans = ['attack', 'magic', 'tech:entaille', 'guard'].map(choice => {
    const game = facing('mimic', 'attack'); game.ui.turn = 1;
    assert.match(intent(game), /Il vous regarde : au tour suivant, il fera ce que vous allez faire/);
    combatAction(game, choice); assert.equal(game.ui.turn, 2);
    return [foePlan(game), intent(game)];
  });
  assert.deepEqual(plans.map(([plan]) => plan), ['attack', 'attack', 'heavy', 'mend']);
  assert.match(plans[2][1], /^COPIE de votre technique\. COUP LOURD/); assert.match(plans[3][1], /^COPIE de votre pause\. /);
  const early = facing('mimic', 'copy', game => { game.ui.turn = 2; }, 'attack'); assert.match(intent(early), /^COPIE, mais/);
  // Whoever rests before the copy is struck by nobody.
  const calm = facing('mimic', 'attack'); calm.ui.turn = 1; combatAction(calm, 'guard'); const life = calm.player.hp; combatAction(calm, 'attack'); assert.equal(calm.player.hp, life);
});

test('again: the last blow comes back, and a plain blow takes up a part of a technique', () => {
  const dealt = (first, change = () => {}, second = 'tech:encore') => { const game = facing('mimic', 'attack', g => { g.techniques.bought.push('encore'); g.techniques.ready = ['entaille', 'encore', 'parade']; g.ui.turn = 1; change(g); });
    if (first) { combatAction(game, first); game.player.hp = stats(game).maxHp; game.player.mana = stats(game).maxMana; } const before = game.ui.hp; combatAction(game, second); return before - game.ui.hp; };
  assert.ok(dealt('tech:entaille') > dealt('guard') * 1.4, 'After something, better than after nothing');
  const set = game => { for (const id of ['mimic.lair.prize', 'mimic.lair2.prize', 'empreinte', 'noyau']) game.bag[id] = 1; Object.assign(game.player, { weapon: 'mimic.lair.prize', armor: 'mimic.lair2.prize' }); game.worn = { ...game.worn, rings: ['empreinte'], charm: 'noyau' }; };
  assert.ok(dealt('tech:entaille', set, 'attack') > dealt('attack', set, 'attack') * 1.1, 'The refrain');
});

test('a star hung over the traveller falls two turns later, and a guard sends it back', () => {
  const hung = (change = () => {}) => { const game = facing('lune', 'hang', change); assert.match(intent(game), /^ÉTOILE/); const life = game.player.hp; combatAction(game, 'guard', { roll: 1 }); assert.ok(game.player.hp >= life, 'Hanging strikes nobody'); return game; };
  const stand = game => { game.player.hp = stats(game).maxHp; game.player.mana = stats(game).maxMana; };
  const struck = hung(); assert.deepEqual(struck.ui.stars, [4]); assert.doesNotMatch(intent(struck), /TOMBE/);
  combatAction(struck, 'guard', { roll: 1 }); stand(struck); assert.equal(struck.ui.turn, 4); assert.match(intent(struck), /UNE ÉTOILE TOMBE/);
  const foe = struck.ui.hp; combatAction(struck, 'guard', { roll: 1 }); assert.match(struck.ui.text.join(' '), /lui revient/); assert.ok(struck.ui.hp < foe);
  const bare = hung(); combatAction(bare, 'guard', { roll: 1 }); stand(bare); combatAction(bare, 'attack', { roll: 1 }); assert.match(bare.ui.text.join(' '), /L'étoile tombe : \d+ dégâts/); assert.ok(!bare.ui.stars.includes(4));
});

test('full moon grows while it is left alone, and the whole set drops a star of its own', () => {
  const dealt = turns => { const game = facing('lune', 'attack', g => { g.techniques.bought.push('pleinelune'); g.techniques.ready = ['entaille', 'pleinelune', 'parade']; g.ui.turn = turns; }, ENEMIES['lune.boss'].pattern[(turns - 1) % 7]); const before = game.ui.hp; combatAction(game, 'tech:pleinelune', { roll: 1 }); assert.equal(game.ui.tide, turns); return before - game.ui.hp; };
  const [slim, half, full, over] = [1, 5, 10, 15].map(dealt); assert.ok(slim < half && half < full, [slim, half, full].join()); assert.equal(full, over); assert.ok(full > slim * 3);
  const set = game => { for (const id of ['lune.lair.prize', 'lune.lair2.prize', 'planete', 'clou']) game.bag[id] = 1; Object.assign(game.player, { weapon: 'lune.lair.prize', armor: 'lune.lair2.prize' }); game.worn = { ...game.worn, rings: ['planete'], charm: 'clou' }; game.ui.turn = 4; };
  const whole = facing('lune', 'attack', set); combatAction(whole, 'attack', { roll: 1 }); assert.match(whole.ui.text.join(' '), /Votre étoile tombe, en face/);
});

test('what hides leaps out stronger, unless a guard found it, and strikes nobody meanwhile', () => {
  const after = (choice, change = () => {}) => { const game = facing('cache', 'hide', change), life = game.player.hp; assert.match(intent(game), /^CACHETTE/); combatAction(game, choice, { roll: 1 }); assert.ok(game.player.hp >= life, 'Hiding strikes nobody');
    game.player.hp = stats(game).maxHp; const now = intent(game), before = game.player.hp; combatAction(game, 'attack', { roll: 1 }); return { now, lost: before - game.player.hp, text: game.ui.text.join(' ') }; };
  const wild = after('attack'), found = after('guard'); assert.match(wild.now, /IL SURGIT/); assert.match(found.now, /TROUVÉ/); assert.match(wild.text, /surgit de sa cachette/);
  assert.ok(wild.lost > found.lost * 2, [wild.lost, found.lost].join());
  // The leap is for the very next turn, and for no other.
  const game = facing('cache', 'hide'); combatAction(game, 'attack', { roll: 1 }); game.player.hp = stats(game).maxHp; combatAction(game, 'attack', { roll: 1 }); assert.doesNotMatch(intent(game), /SURGIT|TROUVÉ/);
});

test('one, two, three: counted in a row or started again; and the whole set hides its wearer', () => {
  const count = choices => { const game = facing('cache', 'attack', g => { g.techniques.bought.push('troiscoups'); g.techniques.ready = ['entaille', 'troiscoups', 'parade']; g.ui.turn = 1; }); const dealt = [];
    for (const choice of choices) { game.player.hp = stats(game).maxHp; game.player.mana = stats(game).maxMana; game.ui.hp = ENEMIES['cache.boss'].hp; const before = game.ui.hp; assert.ok(combatAction(game, choice, { roll: 1 }) !== false); dealt.push(before - game.ui.hp); } return [dealt, game]; };
  const T = 'tech:troiscoups', [row, game] = count([T, T, T]); assert.ok(row[0] < row[1] && row[1] < row[2] * 0.7, row.join()); assert.ok(game.ui.rest.troiscoups > 1, 'Then a real rest');
  const [broken] = count([T, T, 'guard', T]); assert.ok(Math.abs(broken[3] - broken[0]) < broken[0] * 0.25, 'Interrupted, it starts again: ' + broken.join());
  const set = turn => g => { for (const id of ['cache.lair2.prize', 'cache.lair.prize', 'tringle', 'calot']) g.bag[id] = 1; Object.assign(g.player, { weapon: 'cache.lair2.prize', armor: 'cache.lair.prize' }); g.worn = { ...g.worn, rings: ['tringle'], charm: 'calot' }; g.ui.turn = turn; };
  const lost = turn => { const g = facing('cache', 'attack', set(turn), ENEMIES['cache.boss'].pattern[(turn - 1) % 7]), life = g.player.hp; combatAction(g, 'attack', { roll: 1 }); return life - g.player.hp; };
  assert.ok(lost(5) <= 0, 'Every fifth turn, nobody finds them'); assert.ok(lost(1) > 0);
});

test('the lanterns can be seen once the moon is back in its place', () => {
  const door = WORLD['lune.wild'].entities.find(e => e.id === 'lune.wild.onward'), home = WORLD['cache.town'].entities.find(e => e.id === 'cache.home');
  assert.equal(door.to, 'cache.town'); assert.deepEqual([home.to, home.tx, home.ty], ['lune.wild', 228, 140]); assert.equal(WORLD['lune.wild'].blocked[140][228], false);
  const game = createGame(); closeDialog(game); assert.equal(knowledge(game).state.cache, 'hidden'); game.visited.push('lune.town', 'lune.wild'); game.defeated.push('lune.keep.foe'); assert.equal(knowledge(game).state.cache, 'known');
  Object.assign(game, { area: 'lune.wild', x: 230, y: 140 }); interact(game); assert.equal(game.area, 'cache.town');
});

test('a suitcase weighs on every blow, three at most, until a guard gives them all back', () => {
  const load = (cases, change = () => {}) => facing('quai', 'load', g => { g.ui.cases = cases; g.ui.hp = ENEMIES['quai.boss'].hp; change(g); });
  const dealt = (game, choice) => { assert.ok(combatAction(game, choice, { roll: 1 }) !== false); return game.ui.film.main[0]; };
  const bare = load(0), life = bare.player.hp; assert.match(intent(bare), /^BAGAGE/); const plain = dealt(bare, 'attack'); assert.ok(bare.player.hp >= life, 'It strikes nobody'); assert.equal(bare.ui.cases, 1); assert.match(intent(bare), /Vous portez un bagage/);
  const three = load(3), heavy = dealt(three, 'attack'); assert.equal(three.ui.cases, 3, 'Two arms, three suitcases'); assert.ok(Math.abs(heavy / plain - 0.64) < 0.03, [plain, heavy].join());
  // A guard refuses this one, and gives the others back.
  const back = [0, 1, 3].map(n => { const game = load(n), given = dealt(game, 'guard'); assert.equal(game.ui.cases || 0, 0); return given; }); assert.ok(back[1] > back[0] && back[2] - back[0] > (back[1] - back[0]) * 2.5, back.join());
  assert.ok(back[2] > plain, 'Three at once are worth more than a blow');
});

test('all aboard: the more techniques are resting, the stronger it leaves', () => {
  const blow = resting => { const game = facing('quai', 'attack', g => { g.techniques.bought.push('envoiture'); g.techniques.ready = ['entaille', 'envoiture', 'parade']; g.ui.hp = ENEMIES['quai.boss'].hp; g.ui.rest = Object.fromEntries(resting.map(id => [id, 3])); }), before = game.ui.hp; assert.ok(combatAction(game, 'tech:envoiture', { roll: 1 }) !== false); return before - game.ui.hp; };
  const [none, one, two] = [[], ['entaille'], ['entaille', 'parade']].map(blow); assert.ok(Math.abs(one / none - 1.45) < 0.03 && Math.abs(two / none - 1.9) < 0.03, [none, one, two].join());
});

test('the regulars of the platform take part of each blow one turn later, or never', () => {
  const PIECES = ['quai.lair.prize', 'quai.lair2.prize', 'rondelle', 'billet'], worn = count => g => { for (const id of PIECES) g.bag[id] = 1; Object.assign(g.player, { weapon: PIECES[0], armor: PIECES[1] }); g.worn = { ...g.worn, rings: ['rondelle'], charm: count > 3 ? 'billet' : null }; };
  const first = game => { const told = foeBlow(game).bare; combatAction(game, 'attack', { roll: 1 }); const lost = game.ui.film.acts[0].damage; assert.equal(lost, told, 'What is announced is what falls'); return lost; };
  const three = facing('quai', 'attack', worn(3)), four = facing('quai', 'attack', worn(4)), all = first(three), now = first(four); assert.ok(now < all && Math.abs(now / all - 0.65) < 0.05, [all, now].join());
  assert.equal(four.ui.late.reduce((n, one) => n + one.damage, 0), all - now);
  four.player.hp = stats(four).maxHp; const kept = structuredClone(four.ui.late); combatAction(four, 'guard', { roll: 1 }); assert.match(four.ui.text.join(' '), /reparti sans vous/); assert.equal(four.ui.late.length, 0); assert.ok(kept.length);
});

test('the platform can be seen once somebody has been found', () => {
  const door = WORLD['cache.wild'].entities.find(e => e.id === 'cache.wild.onward'), home = WORLD['quai.town'].entities.find(e => e.id === 'quai.home');
  assert.equal(door.to, 'quai.town'); assert.deepEqual([home.to, home.tx, home.ty], ['cache.wild', 207, 100]); assert.equal(WORLD['cache.wild'].blocked[100][207], false);
  const game = createGame(); closeDialog(game); assert.equal(knowledge(game).state.quai, 'hidden'); game.visited.push('cache.town', 'cache.wild'); game.defeated.push('cache.keep.foe'); assert.equal(knowledge(game).state.quai, 'known');
  Object.assign(game, { area: 'cache.wild', x: 209, y: 100 }); interact(game); assert.equal(game.area, 'quai.town');
});

test('a country that takes back: the turn before is undone, unless one stays on guard', () => {
  const taken = (choice, gap = 1) => { const game = facing('rebours', 'rewind', g => { g.ui.hp = ENEMIES['rebours.boss'].hp - 900; }); game.ui.undo = { turn: game.ui.turn - gap, foes: [900], you: 100 };
    game.player.hp -= 100; const life = game.player.hp, told = intent(game); assert.match(told, /^REBOURS/); assert.ok(combatAction(game, choice, { roll: 1 }) !== false); return { game, told, life }; };
  const free = taken('attack'); assert.match(free.told, /900 PV, vous 100/); assert.ok(free.game.player.hp >= free.life + 100, 'What it had cost is given back to both');
  assert.ok(free.game.ui.hp > ENEMIES['rebours.boss'].hp - 900, 'What was done this turn is kept, what was done before is not'); assert.ok(free.game.ui.hp < ENEMIES['rebours.boss'].hp);
  const held = taken('guard'); assert.ok(held.game.ui.hp <= ENEMIES['rebours.boss'].hp - 900); assert.match(held.game.ui.text.join(' '), /ce qui est fait reste fait/);
  const old = taken('attack', 2); assert.match(old.told, /Il ne s'y est rien passé/); assert.ok(old.game.ui.hp < ENEMIES['rebours.boss'].hp - 900, 'Only the turn just before');
});

test('the turn that has just passed is remembered, on both sides', () => {
  const game = facing('rebours', 'attack'), life = game.player.hp, hp = game.ui.hp; combatAction(game, 'attack', { roll: 1 });
  assert.equal(game.ui.undo.turn, 1); assert.equal(game.ui.undo.foes[0], hp - game.ui.hp); assert.equal(game.ui.undo.you, life - game.player.hp);
});

test('the throw that comes back, if the hands are free', () => {
  const thrown = choice => { const game = facing('rebours', 'attack', g => { g.techniques.bought.push('allerretour'); g.techniques.ready = ['allerretour', 'entaille']; g.ui.hp = ENEMIES['rebours.boss'].hp; });
    assert.ok(combatAction(game, 'tech:allerretour', { roll: 1 }) !== false); assert.equal(game.ui.thrown.turn, 2); const after = game.ui.thrown.damage, hp = game.ui.hp; assert.match(intent(game), /Votre lancer revient/);
    combatAction(game, choice, { roll: 1 }); return { after, lost: hp - game.ui.hp, said: game.ui.text.join(' ') }; };
  const caught = thrown('guard'); assert.ok(caught.lost >= caught.after && caught.lost < caught.after * 1.2, [caught.lost, caught.after].join()); assert.match(caught.said, /revient se poser/);
  const busy = thrown('tech:entaille'); assert.match(busy.said, /se perd/);
});

test('in the old bakehouse, what is done undoes itself, unless the door it opened has been crossed', () => {
  const area = WORLD['rebours.lair'], bell = area.entities.find(e => e.id === 'rebours.lair.sonnette'), rang = () => { const game = createGame(); closeDialog(game); Object.assign(game, { area: area.id, x: bell.x, y: bell.y + 1 }); game.visited.push(area.id); interact(game); closeDialog(game); return game; };
  const game = rang(); assert.ok(game.looted.includes(bell.id)); assert.equal(game.fading[bell.id], 30); assert.match(objective(game).text, /Se défait bientôt/);
  for (let i = 0; i < 40 && game.looted.includes(bell.id); i++) { move(game, i % 2 ? 1 : -1, 0); if (game.ui) closeDialog(game); }
  assert.equal(game.looted.includes(bell.id), false, 'Never rung'); assert.equal(decode(encode(game)).game.fading?.[bell.id], undefined);
  assert.equal(decode(encode(rang())).game.fading[bell.id], 30, 'Saved and loaded, it still comes undone');
  const quick = rang(); Object.assign(quick, { x: 50, y: 77 }); move(quick, 0, -1); assert.equal(quick.fading[bell.id], undefined, 'Crossed: it stays done'); assert.ok(quick.looted.includes(bell.id));
});

test('on the red tiles of the kitchen, one goes where one turns one\'s back', () => {
  const game = createGame(); closeDialog(game); Object.assign(game, { area: 'rebours.lair2', x: 54, y: 68 }); move(game, 0, -1); assert.equal(Math.round(game.y), 69);
  assert.match(objective(game).text, /vous tournez le dos/); game.looted.push('rebours.lair2.sel1'); move(game, 0, -1); assert.equal(Math.round(game.y), 68, 'The quarrel unsaid, the tiles forgive');
});

test('the country walked backwards opens past the Chamber of the whispering one', () => {
  const door = WORLD['murmure.wild'].entities.find(e => e.id === 'murmure.wild.onward'), home = WORLD['rebours.town'].entities.find(e => e.id === 'rebours.home');
  assert.equal(door.to, 'rebours.town'); assert.equal(home.to, 'murmure.wild'); assert.equal(WORLD['murmure.wild'].blocked[home.ty][home.tx], false);
  const game = createGame(); closeDialog(game); assert.equal(knowledge(game).state.rebours, 'hidden'); game.visited.push('murmure.town', 'murmure.wild'); game.defeated.push('murmure.keep.foe'); assert.equal(knowledge(game).state.rebours, 'known');
});

test('a lullaby makes one drowsy, three times at most, until a technique is played', () => {
  const sung = (sleep, plan = 'lull', change = () => {}) => facing('murmure', plan, g => { g.ui.sleep = sleep; g.techniques.ready = ['entaille']; g.techniques.bought.push('entaille'); g.ui.hp = ENEMIES['murmure.boss'].hp; change(g); });
  const game = sung(0), life = game.player.hp; assert.match(intent(game), /^BERCEUSE/); assert.ok(combatAction(game, 'attack', { roll: 1 }) !== false); assert.ok(game.player.hp >= life, 'It strikes nobody'); assert.equal(game.ui.sleep, 1); assert.match(intent(game), /sommeil/);
  const full = sung(3); combatAction(full, 'guard', { roll: 1 }); assert.equal(full.ui.sleep, 3);
  const loud = sung(2); assert.ok(combatAction(loud, 'tech:entaille', { roll: 1 }) !== false); assert.equal(loud.ui.sleep, 0, 'Nobody nods off in the middle of a technique');
  // Every blow weighs more, and what is announced is what falls.
  const blows = [0, 1, 3].map(n => { const one = sung(n, 'attack'), told = foeBlow(one).bare; combatAction(one, 'attack', { roll: 1 }); assert.equal(one.ui.film.acts[0].damage, told); return told; });
  assert.ok(Math.abs(blows[1] / blows[0] - 1.18) < 0.03 && Math.abs(blows[2] / blows[0] - 1.54) < 0.03, blows.join());
});

test('the cry one has kept: louder for each turn without a technique', () => {
  const cry = (turn, last) => { const game = facing('murmure', 'attack', g => { g.techniques.bought.push('cri'); g.techniques.ready = ['cri', 'entaille']; g.ui.hp = ENEMIES['murmure.boss'].hp; }); game.ui.turn = turn; game.ui.loud = last; assert.ok(combatAction(game, 'tech:cri', { roll: 1 }) !== false); assert.equal(game.ui.loud, turn); return game.ui.film.main[0]; };
  const [none, two, five, nine, after] = [cry(1), cry(3), cry(6), cry(10), cry(10, 9)]; assert.equal(after, none, 'Said yesterday, it is not much today');
  assert.ok(Math.abs(two / none - 1.8) < 0.03 && Math.abs(five / none - 3) < 0.04 && nine === five, [none, two, five, nine].join());
});

test('on tiptoe: after a turn without a technique, blows fall softer, and it is announced', () => {
  const PIECES = ['murmure.lair.prize', 'murmure.lair2.prize', 'sansbille', 'sachet'], worn = count => g => { for (const id of PIECES) g.bag[id] = 1; Object.assign(g.player, { weapon: PIECES[0], armor: PIECES[1] }); g.worn = { ...g.worn, rings: ['sansbille'], charm: count > 3 ? 'sachet' : null }; };
  // The keeper strikes plainly on the second turn and on the fifth.
  const taken = (count, turn, last = 0) => { const game = facing('murmure', 'attack', worn(count)); Object.assign(game.ui, { turn, loud: last }); assert.equal(foePlan(game), 'attack'); const told = foeBlow(game).bare; combatAction(game, 'attack', { roll: 1 }); assert.equal(game.ui.film.acts[0].damage, told); return told; };
  const plain = taken(3, 2), still = taken(4, 2); assert.ok(Math.abs(still / plain - 0.8) < 0.04, [plain, still].join()); assert.equal(taken(4, 5, 2), still, 'As long as it lasts');
  assert.equal(taken(4, 5, 4), plain, 'A technique was heard'); assert.equal(taken(4, 2, 1), plain);
});

test('the boards creak: from rug to rug, or back to the last one', () => {
  const game = createGame(); closeDialog(game); const area = WORLD['murmure.lair']; assert.equal(area.creaks.limit, 9);
  // The last cell of the rug of the entrance, then nothing but boards, eastwards.
  Object.assign(game, { area: 'murmure.lair', x: 54, y: 67 }); move(game, 1, 0); assert.equal(game.creak.steps, 0);
  for (let i = 1; i <= 9; i++) { move(game, 1, 0); assert.deepEqual([game.x, game.creak.steps, !!game.ui], [55 + i, i, false]); }
  assert.match(objective(game).text, /Plancher : 9 craquements sur 9/);
  move(game, 1, 0); assert.equal(game.ui.title, 'Chut !'); assert.deepEqual([game.x, game.y, game.creak.steps], [55, 67, 0], 'Back on the last rug');
  closeDialog(game); assert.doesNotMatch(objective(game).text, /Plancher/);
});

test('in the dream, a word is carried one at a time to whoever is waiting for it', () => {
  const game = createGame(); closeDialog(game); const at = id => { const e = WORLD['murmure.lair2'].entities.find(one => one.id === 'murmure.lair2.' + id); Object.assign(game, { area: 'murmure.lair2', x: e.x, y: e.y + 1 }); interact(game); const said = game.ui.text.join(' '); closeDialog(game); return said; };
  const has = id => game.looted.includes('murmure.lair2.' + id); assert.match(at('barriere'), /Vous n'auriez pas le mot/); assert.equal(has('barriere'), false);
  at('jacinthe'); assert.match(objective(game).text, /Vous portez le mot "Jacinthe"/); assert.match(at('barriere'), /Vous tendez le mot "Jacinthe"/); assert.equal(has('barriere'), false); assert.ok(has('jacinthe'), 'The wrong word is not lost');
  at('mouton'); assert.equal(has('jacinthe'), false, 'One word at a time'); at('barriere'); assert.ok(has('barriere')); assert.equal(has('mouton'), false, 'It has gone home');
});

test('the country that whispers can be seen once the train has whistled', () => {
  const door = WORLD['quai.wild'].entities.find(e => e.id === 'quai.wild.onward'), home = WORLD['murmure.town'].entities.find(e => e.id === 'murmure.home');
  assert.equal(door.to, 'murmure.town'); assert.deepEqual([home.to, home.tx, home.ty], ['quai.wild', 231, 134]); assert.equal(WORLD['quai.wild'].blocked[134][231], false);
  const game = createGame(); closeDialog(game); assert.equal(knowledge(game).state.murmure, 'hidden'); game.visited.push('quai.town', 'quai.wild'); game.defeated.push('quai.keep.foe'); assert.equal(knowledge(game).state.murmure, 'known');
  Object.assign(game, { area: 'quai.wild', x: 233, y: 134 }); interact(game); assert.equal(game.area, 'murmure.town');
});

test('the night opens behind the land that learnt to say hello', () => {
  const door = WORLD['mimic.wild'].entities.find(e => e.id === 'mimic.wild.onward'), home = WORLD['lune.town'].entities.find(e => e.id === 'lune.home');
  assert.equal(door.to, 'lune.town'); assert.deepEqual([home.to, home.tx, home.ty], ['mimic.wild', 186, 64]); assert.equal(WORLD['mimic.wild'].blocked[64][186], false);
  const game = createGame(); closeDialog(game); Object.assign(game, { area: 'mimic.wild', x: 188, y: 64 }); game.visited.push('mimic.town', 'mimic.wild');
  const shown = () => entities(game).some(e => e.id === door.id); assert.ok(!shown() || (interact(game), game.area === 'mimic.wild')); closeDialog(game);
  assert.equal(knowledge(game).state.lune, 'hidden'); game.defeated.push('mimic.keep.foe'); assert.equal(knowledge(game).state.lune, 'known');
  Object.assign(game, { x: 188, y: 64 }); interact(game); assert.equal(game.area, 'lune.town');
});

test('sewing takes the first ready technique for two turns, unless it is played in time', () => {
  const caught = facing('quilt', 'bind');
  assert.match(intent(caught), /COUTURE.*Entaille.*Jouez-la avant/);
  combatAction(caught, 'attack');
  assert.match(techniqueState(caught, 'entaille').blocked, /cousue, 2 tours/);
  caught.player.hp = stats(caught).maxHp; combatAction(caught, 'guard'); caught.player.hp = stats(caught).maxHp; combatAction(caught, 'guard');
  assert.ok(!techniqueState(caught, 'entaille').blocked, 'The thread gives after two turns');
  const quick = facing('quilt', 'bind'); combatAction(quick, 'tech:entaille');
  assert.match(quick.ui.text.join(' '), /ne trouve rien à coudre/);
  const thimble = facing('quilt', 'bind', game => wear(game, 'ring', 'de'));
  combatAction(thimble, 'attack');
  assert.ok(!techniqueState(thimble, 'entaille').blocked, 'The thimble stops the needle');
});

test('a stroke of the pen erases what was prepared, before it strikes', () => {
  const ready = game => Object.assign(game.ui, { wall: 3, aim: 1, might: 2, shield: 500 });
  const bare = facing('ink', 'erase', ready); combatAction(bare, 'attack');
  assert.deepEqual([bare.ui.wall, bare.ui.aim, bare.ui.might, bare.ui.shield], [0, 0, 0, 0]);
  assert.match(bare.ui.text.join(' '), /efface/);
  const dry = facing('ink', 'erase', game => { wear(game, 'charm', 'buvard'); ready(game); }); combatAction(dry, 'guard');
  assert.ok(dry.ui.wall > 0 && dry.ui.shield > 0, 'The blotter drinks the ink');
  assert.ok(dry.player.hp > bare.player.hp);
});

test('a crushing blow is announced one turn ahead, and enough damage breaks it', () => {
  const game = facing('feast', 'gather'), life = game.player.hp;
  assert.match(intent(game), /ÉLAN/);
  combatAction(game, 'guard');
  assert.equal(game.player.hp, life, 'Gathering strikes nobody');
  assert.equal(foePlan(game), 'crush');
  assert.ok(intent(game).includes('Infligez ' + crushLimit(game) + ' dégâts'));
  const wounded = play => { const g = facing('feast', 'crush'), before = g.player.hp; play(g); return { lost: before - g.player.hp, text: g.ui.text?.join(' ') || '' }; };
  const taken = wounded(g => combatAction(g, 'attack'));
  assert.ok(taken.lost > stats(game).maxHp * 0.3, 'It hurts: ' + taken.lost);
  assert.ok(wounded(g => combatAction(g, 'guard')).lost < taken.lost / 2);
  const broken = wounded(g => { g.techniques.ready = ['fourchette']; combatAction(g, 'tech:fourchette'); });
  assert.equal(broken.lost, 0); assert.match(broken.text, /élan est brisé/);
  assert.ok(wounded(g => { wear(g, 'ring', 'rond'); combatAction(g, 'attack'); }).lost < taken.lost, 'The napkin ring softens it');
});

test('patching gives back the last wound, a postscript makes the next technique free', () => {
  const game = facing('quilt', 'attack', g => { g.techniques.ready = ['rapiecage', 'entaille']; });
  game.ui.lastHit = 60; game.player.hp -= 200;
  const s = stats(game), before = game.player.hp;
  combatAction(game, 'tech:rapiecage');
  assert.ok(game.player.hp + game.ui.lastHit >= before + 54 && game.player.hp <= s.maxHp);
  const pen = facing('ink', 'attack', g => { g.techniques.ready = ['postscriptum', 'entaille']; });
  combatAction(pen, 'tech:postscriptum'); pen.player.hp = stats(pen).maxHp;
  const mana = pen.player.mana;
  assert.equal(techniqueState(pen, 'entaille').cost, 0);
  combatAction(pen, 'tech:entaille');
  assert.ok(pen.player.mana >= mana && !(pen.ui.rest.entaille > 1));
});

const areaOf = id => Object.values(WORLD).find(area => [...area.entities, ...(area.folk || [])].some(e => e.id === id));
function meet(game, id) {
  const area = areaOf(id), e = [...area.entities, ...(area.folk || [])].find(x => x.id === id);
  closeDialog(game);
  const [dx, dy] = [[0, 1], [1, 0], [-1, 0], [0, -1]].find(([i, j]) => area.blocked[e.y + j]?.[e.x + i] === false && !entities({ ...game, area: area.id }).some(o => o.x === e.x + i && o.y === e.y + j));
  Object.assign(game, { area: area.id, x: e.x + dx, y: e.y + dy });
  if (!game.visited.includes(area.id)) game.visited.push(area.id);
  interact(game);
  return game.ui;
}
const pick = (game, mode) => { const at = game.ui.choices.findIndex(choice => choice.mode === mode || choice.action === mode); assert.ok(at >= 0, mode + ' : ' + JSON.stringify(game.ui)); return choose(game, at); };
const reload = game => (closeDialog(game), decode(encode(game)).game);

for (const id of GREAT) test('the story of ' + id + ' is told in four chapters, in order, and its end waits for them', () => {
  let game = createGame(); closeDialog(game);
  game.player.level = 60;
  const told = CHAPTERS[id], main = QUESTS[id + '.main'], region = REGION_BY_ID[id];
  assert.deepEqual(told.map(quest => quest.chapter), [1, 2, 3, 4]);
  game.campaign.accepted.push(main.id);
  game.area = id + '.town'; game.visited.push(game.area);
  for (const [i, quest] of told.entries()) {
    for (const later of told.slice(i + 1)) assert.notEqual(townQuestFor(later.giver, game)?.id, later.id, later.id + ' comes too soon');
    assert.ok(!questStatus(game, main).ready, 'The end waits for ' + quest.id);
    Object.assign(game, { area: quest.town });
    assert.match(objective(game).chapter, new RegExp('CHAPITRE ' + (i + 1) + ' SUR 4'));
    assert.match(objective(game).text, /^Parler à /);
    assert.ok(meet(game, quest.giver).text.includes(quest.offer[0]), quest.id);
    pick(game, 'accept'); game = reload(game);
    assert.equal(objective(game).text, quest.reminder);
    for (const need of quest.needs) {
      if (need.kind === 'event') meet(game, need.event.slice(5));
      else if (need.kind === 'defeated') game.defeated.push(need.id);
      else for (const thing of need.ids || [need.id]) meet(game, thing);
    }
    game = reload(game); Object.assign(game, { area: quest.town });
    assert.match(objective(game).text, /^Retourner voir /, quest.id);
    meet(game, quest.giver); pick(game, 'claim');
    assert.ok(game.townQuests.completed.includes(quest.id));
    game = reload(game);
  }
  assert.ok(questStatus(game, main).requirements.at(-1)[1], region.name + ': the story is told');
});

test('each great region has two dungeons, a hamlet with a fire, and more requests than the others', () => {
  const requests = region => region.errands.filter(quest => !quest.tale).length;
  const most = Math.max(...ZONE_REGIONS.filter(region => !GREAT.includes(region.story.id)).map(requests));
  for (const id of GREAT) {
    const region = ZONE_REGIONS.find(entry => entry.story.id === id), zone = WORLD[id + '.wild'], hamlet = WORLD[id + '.hamlet'];
    assert.ok(requests(region) > most, id);
    assert.ok(zone.width * zone.height > WORLD['hour.wild'].width * WORLD['hour.wild'].height, id + ' is larger');
    assert.ok(hamlet.safe && hamlet.entities.some(e => e.type === 'camp') && hamlet.folk.length === 3);
    assert.ok(WORLD[id + '.lair'].dungeon && WORLD[id + '.lair2'].dungeon);
    assert.ok(TOWN_QUEST_BY_ID[id + '.lair2.quest'].giver.startsWith(id + '.hamlet.'));
    const habits = [0, 1, 2, 3].map(k => ENEMIES[id + '.foe' + k].pattern).concat([ENEMIES[id + '.boss'].pattern]);
    assert.ok(habits.filter(pattern => pattern.some(move => OWN.includes(move))).length >= 4 && habits[4].filter(move => OWN.includes(move)).length >= 2, id + ' has habits of its own');
  }
});

test('under its dust sheet a foe takes nothing: the next blow only pulls the sheet off', () => {
  // No skill with the hammer: no wound, which would pass beneath the sheet.
  const game = facing('housse', 'drape', g => { g.player.skills.blade = 0; }); combatAction(game, 'guard', { roll: 1 });
  assert.equal(game.ui.draped, true); assert.match(intent(game), /IL EST SOUS SA HOUSSE/);
  const hp = game.ui.hp; combatAction(game, 'attack', { roll: 1 });
  assert.equal(game.ui.hp, hp, 'Only the sheet comes off'); assert.equal(game.ui.draped, false); assert.match(game.ui.text.join(' '), /tire le drap/);
});

test('the Sunday best strikes harder as long as no blow has landed on it', () => {
  const dress = game => { for (const id of ['housse.lair.prize', 'housse.lair2.prize', 'ecrin', 'boutonniere']) game.bag[id] = 1;
    Object.assign(game.player, { weapon: 'housse.lair.prize', armor: 'housse.lair2.prize' }); game.worn.rings = ['ecrin']; game.worn.charm = 'boutonniere'; };
  const dealt = touched => { const game = facing('housse', 'attack', g => { dress(g); g.ui.touched = touched; }), hp = game.ui.hp; combatAction(game, 'attack', { roll: 1 }); return { lost: hp - game.ui.hp, game }; };
  assert.ok(dealt(false).lost > dealt(true).lost * 1.15);
  assert.equal(dealt(false).game.ui.touched, true, 'The blow that lands is remembered');
});

test('the silverware taken out at last: every flask not drunk weighs in the blow', () => {
  const dealt = drunk => { const game = facing('housse', 'attack', g => { g.techniques.bought.push('argenterie'); g.techniques.ready = ['argenterie']; g.ui.drunk = drunk; }), hp = game.ui.hp;
    assert.ok(combatAction(game, 'tech:argenterie', { roll: 1 }) !== false); return hp - game.ui.hp; };
  assert.ok(dealt(0) > dealt(9) * 1.2, [dealt(0), dealt(9)].join());
});

test('the sheets of the attic pull at one another, and fall back if pulled again', () => {
  const area = WORLD['housse.lair'], game = createGame(), all = ['drapcentre', 'drapest', 'drapouest', 'drapsud', 'drapnord', 'drapbout']; closeDialog(game);
  const pull = name => { const sheet = area.entities.find(e => e.id === 'housse.lair.' + name); closeDialog(game); Object.assign(game, { area: area.id, x: sheet.x, y: sheet.y + 1 }); interact(game);
    return all.filter(one => game.looted.includes('housse.lair.' + one)); };
  assert.deepEqual(pull('drapbout'), ['drapest', 'drapbout']);
  assert.deepEqual(pull('drapbout'), []);
  for (const name of ['drapouest', 'drapsud', 'drapnord']) pull(name);
  assert.deepEqual(pull('drapbout'), all, 'The four ends are enough');
});

test('a foe that guesses is told half by what it awaits, and half as much again by anything else', () => {
  const after = (awaited, action) => { const game = facing('savoir', 'attack', g => { g.player.skills.blade = 0; g.ui.guess = awaited ? { turn: g.ui.turn, move: awaited } : null; }), hp = game.ui.hp;
    combatAction(game, action, { roll: 1 }); return hp - game.ui.hp; };
  assert.ok(after('plain', 'attack') < after(null, 'attack') * 0.6, 'What it was waiting for');
  assert.ok(after('calm', 'attack') > after(null, 'attack') * 1.4, 'What it was not');
  const game = facing('savoir', 'guess'); combatAction(game, 'guard', { roll: 1 });
  assert.deepEqual(game.ui.guess, { turn: game.ui.turn, move: 'calm' }); assert.match(intent(game), /IL ATTEND que vous souffliez/); assert.match(game.ui.text.join(' '), /Je sais/);
});

test('the notebook of questions rewards a move of another sort than the last', () => {
  const dress = game => { for (const id of ['savoir.lair.prize', 'savoir.lair2.prize', 'loupe', 'bille']) game.bag[id] = 1;
    Object.assign(game.player, { weapon: 'savoir.lair.prize', armor: 'savoir.lair2.prize' }); game.worn.rings = ['loupe']; game.worn.charm = 'bille'; };
  const dealt = mine => { const game = facing('savoir', 'attack', g => { dress(g); g.ui.mine = mine; g.ui.touched = true; }), hp = game.ui.hp; combatAction(game, 'attack', { roll: 1 }); return hp - game.ui.hp; };
  assert.ok(dealt('art') > dealt('plain') * 1.1, [dealt('art'), dealt('plain')].join());
});

test('a riddle asked for the first time strikes twice as hard', () => {
  const dealt = asked => { const game = facing('savoir', 'attack', g => { g.techniques.bought.push('devinette'); g.techniques.ready = ['devinette']; if (asked) g.ui.played = { devinette: true }; }), hp = game.ui.hp;
    assert.ok(combatAction(game, 'tech:devinette', { roll: 1 }) !== false); return hp - game.ui.hp; };
  assert.ok(dealt(false) > dealt(true) * 1.8, [dealt(false), dealt(true)].join());
});

test('a good loser lets you hit half as hard again, and takes a third of it back', () => {
  const hit = gift => { const game = facing('bravo', 'attack', g => { g.ui.touched = true; g.ui.fold = gift ? { turn: g.ui.turn, hp: g.ui.hp } : null; }), hp = game.ui.hp, life = game.player.hp;
    combatAction(game, 'attack', { roll: 1 }); return [hp - game.ui.hp, life - game.player.hp, game]; };
  const [plain, hurt] = hit(false), [given, paid, game] = hit(true);
  assert.ok(given > plain * 1.35, [given, plain].join()); assert.ok(paid > hurt, [paid, hurt].join()); assert.match(game.ui.text.join(' '), /vous rend la politesse/); assert.equal(game.ui.fold, null);
  const stepped = facing('bravo', 'concede'), life = stepped.player.hp; combatAction(stepped, 'attack', { roll: 1 });
  assert.equal(stepped.player.hp, life, 'It does not strike while letting you through'); assert.equal(stepped.ui.fold.turn, stepped.ui.turn); assert.match(intent(stepped), /IL BAISSE LA GARDE/);
});

test('the box of little horses rewards being the one in better shape', () => {
  const dress = game => { for (const id of ['bravo.lair.prize', 'bravo.lair2.prize', 'dernier', 'pionbois']) game.bag[id] = 1;
    Object.assign(game.player, { weapon: 'bravo.lair.prize', armor: 'bravo.lair2.prize' }); game.worn.rings = ['dernier']; game.worn.charm = 'pionbois'; };
  const dealt = share => { const game = facing('bravo', 'attack', g => { dress(g); g.ui.touched = true; g.ui.hp = Math.round(g.ui.hp * 0.6); }), hp = game.ui.hp; game.player.hp = Math.round(stats(game).maxHp * share); combatAction(game, 'attack', { roll: 1 }); return hp - game.ui.hp; };
  assert.ok(dealt(1) > dealt(0.3) * 1.1, [dealt(1), dealt(0.3)].join());
});

test('the return match gives back what the last turn took', () => {
  const dealt = taken => { const game = facing('bravo', 'attack', g => { g.techniques.bought.push('revanche'); g.techniques.ready = ['revanche']; g.ui.undo = taken ? { turn: g.ui.turn - 1, foes: [0], you: taken } : null; }), hp = game.ui.hp;
    assert.ok(combatAction(game, 'tech:revanche', { roll: 1 }) !== false); return hp - game.ui.hp; };
  assert.equal(dealt(200) - dealt(0), 300);
});

test('somebody who agrees does whatever you have just done', () => {
  const struck = facing('accord', 'agree'), life = struck.player.hp; combatAction(struck, 'attack', { roll: 1 });
  assert.ok(struck.player.hp < life, 'Struck, it strikes back'); assert.match(struck.ui.text.join(' '), /il en fait autant/);
  const guarded = facing('accord', 'agree'), kept = guarded.player.hp; combatAction(guarded, 'guard', { roll: 1 });
  assert.equal(guarded.player.hp, kept); assert.equal(guarded.ui.matched, guarded.ui.turn); assert.match(intent(guarded), /IL SE GARDE/);
  const hit = matched => { const game = facing('accord', 'attack', g => { g.ui.touched = true; if (matched) g.ui.matched = g.ui.turn; }), hp = game.ui.hp; combatAction(game, 'attack', { roll: 1 }); return hp - game.ui.hp; };
  assert.ok(hit(true) < hit(false) * 0.6, [hit(true), hit(false)].join());
});

test('the evening table rewards doing again what one has just done', () => {
  const dress = game => { for (const id of ['accord.lair.prize', 'accord.lair2.prize', 'entetement', 'petitnon']) game.bag[id] = 1;
    Object.assign(game.player, { weapon: 'accord.lair.prize', armor: 'accord.lair2.prize' }); game.worn.rings = ['entetement']; game.worn.charm = 'petitnon'; };
  const dealt = mine => { const game = facing('accord', 'attack', g => { dress(g); g.ui.mine = mine; g.ui.touched = true; }), hp = game.ui.hp; combatAction(game, 'attack', { roll: 1 }); return hp - game.ui.hp; };
  assert.ok(dealt('plain') > dealt('art') * 1.1, [dealt('plain'), dealt('art')].join());
});

test('an objection is worth more against somebody who had something else in mind', () => {
  const dealt = plan => { const game = facing('accord', plan, g => { g.techniques.bought.push('objection'); g.techniques.ready = ['objection']; g.ui.touched = true; }), hp = game.ui.hp;
    assert.ok(combatAction(game, 'tech:objection', { roll: 1 }) !== false); return hp - game.ui.hp; };
  assert.ok(dealt('agree') > dealt('attack') * 1.4, [dealt('agree'), dealt('attack')].join());
});

test('something that hardens turns a plain blow aside, and lets a technique through', () => {
  const dealt = (plan, action) => { const game = facing('coque', plan, g => { g.ui.touched = true; }), hp = game.ui.hp, life = game.player.hp; combatAction(game, action, { roll: 1 });
    return { blow: hp - game.ui.hp, took: life - game.player.hp, text: game.ui.text.join(' ') }; };
  const soft = dealt('attack', 'attack'), shell = dealt('harden', 'attack'), art = dealt('harden', 'tech:entaille');
  assert.ok(shell.blow < soft.blow * 0.4, [shell.blow, soft.blow].join()); assert.ok(shell.took > 0); assert.match(shell.text, /a durci/);
  assert.equal(art.took, 0); assert.ok(art.blow > shell.blow, [art.blow, shell.blow].join());
  const guarded = facing('coque', 'harden'), kept = guarded.player.hp; combatAction(guarded, 'guard', { roll: 1 }); assert.equal(guarded.player.hp, kept);
  assert.match(intent(facing('coque', 'harden')), /IL DURCIT/);
});

test('the first crack runs: the whole set takes a little more with every blow that lands', () => {
  const told = whole => { const game = facing('coque', 'attack', g => { for (const id of ['coque.lair.prize', 'coque.lair2.prize', 'felure', 'dentdelait']) g.bag[id] = 1;
    Object.assign(g.player, { weapon: 'coque.lair.prize', armor: 'coque.lair2.prize' }); g.worn.rings = ['felure']; if (whole) g.worn.charm = 'dentdelait'; });
    combatAction(game, 'attack', { roll: 1 }); return game.ui.text.join(' '); };
  assert.match(told(true), /La fêlure court/); assert.doesNotMatch(told(false), /La fêlure court/);
});

test('the vein is found in a stone nobody has struck yet', () => {
  const dealt = share => { const game = facing('coque', 'attack', g => { g.techniques.bought.push('veine'); g.techniques.ready = ['veine']; g.ui.touched = true; g.ui.hp = Math.round(g.ui.hp * share); }), hp = game.ui.hp;
    assert.ok(combatAction(game, 'tech:veine', { roll: 1 }) !== false); return hp - game.ui.hp; };
  assert.ok(dealt(1) > dealt(0.7) * 1.5, [dealt(1), dealt(0.7)].join());
});

test('a door left open feeds whoever stands before it, until a guard slams it', () => {
  const game = facing('seuil', 'ajar', g => { g.ui.touched = true; });
  combatAction(game, 'attack', { roll: 1 }); assert.equal(game.ui.ajar, true); assert.match(game.ui.text.join(' '), /ouvre une porte/);
  assert.match(intent(game), /UNE PORTE BAT/);
  combatAction(game, 'attack', { roll: 1 }); assert.match(game.ui.text.join(' '), /porte ouverte lui fait du bien/);
  const before = game.ui.hp; combatAction(game, 'guard', { roll: 1 }); assert.equal(game.ui.ajar, false); assert.ok(game.ui.hp < before, [game.ui.hp, before].join());
  assert.match(game.ui.text.join(' '), /claquez la porte/);
  const shut = facing('seuil', 'ajar'), life = shut.player.hp; combatAction(shut, 'guard', { roll: 1 }); assert.ok(!shut.ui.ajar); assert.equal(shut.player.hp, life);
  assert.match(intent(facing('seuil', 'ajar')), /IL OUVRE UNE PORTE/);
});

test('the door that shuts: the whole set hits harder while the aura is brimming', () => {
  const dealt = share => { const game = facing('seuil', 'attack', g => { for (const id of ['seuil.lair.prize', 'seuil.lair2.prize', 'trousseau', 'heurtoir']) g.bag[id] = 1;
    Object.assign(g.player, { weapon: 'seuil.lair.prize', armor: 'seuil.lair2.prize' }); g.worn.rings = ['trousseau']; g.worn.charm = 'heurtoir'; g.ui.touched = true; g.ui.struck = true; }), hp = game.ui.hp;
    game.player.mana = Math.round(stats(game).maxMana * share); combatAction(game, 'attack', { roll: 1 }); return hp - game.ui.hp; };
  assert.ok(dealt(1) > dealt(0.2) * 1.1, [dealt(1), dealt(0.2)].join());
});

test('a door slams hardest right after a guard', () => {
  const dealt = poised => { const game = facing('seuil', 'attack', g => { g.techniques.bought.push('claquer'); g.techniques.ready = ['claquer']; g.ui.touched = true; g.ui.poised = poised; }), hp = game.ui.hp;
    assert.ok(combatAction(game, 'tech:claquer', { roll: 1 }) !== false); return hp - game.ui.hp; };
  assert.ok(dealt(true) > dealt(false) * 1.5, [dealt(true), dealt(false)].join());
});

test('a foe that broods keeps part of your blow for its own, unless you say sorry', () => {
  const game = facing('craie', 'brood', g => { g.ui.touched = true; }), life = game.player.hp;
  assert.match(intent(game), /IL RESSASSE/);
  combatAction(game, 'attack', { roll: 1 }); assert.ok(game.ui.grudge > 0); assert.equal(game.player.hp, life, 'it does not strike');
  assert.match(game.ui.text.join(' '), /ressasse votre coup/); assert.match(intent(game), /IL N'A PAS OUBLIÉ/);
  const owed = game.ui.grudge; combatAction(game, 'attack', { roll: 1 }); assert.equal(game.ui.grudge, 0); assert.match(game.ui.text.join(' '), new RegExp(String(owed)));
  const sorry = facing('craie', 'brood', g => { g.ui.touched = true; }); combatAction(sorry, 'guard', { roll: 1 });
  assert.ok(!sorry.ui.grudge); assert.match(sorry.ui.text.join(' '), /Vous vous excusez/);
});

test('the page that turns: each guard is a lesson that stays, four at most', () => {
  const game = facing('craie', 'attack', g => { for (const id of ['craie.lair.prize', 'craie.lair2.prize', 'trombone', 'savonnette']) g.bag[id] = 1;
    Object.assign(g.player, { weapon: 'craie.lair.prize', armor: 'craie.lair2.prize' }); g.worn.rings = ['trombone']; g.worn.charm = 'savonnette'; g.ui.touched = true; });
  for (let i = 0; i < 6; i++) { game.player.hp = stats(game).maxHp; game.ui.hp = 1e6; combatAction(game, 'guard', { roll: 1 }); }
  assert.equal(game.ui.learnt, 4);
});

test('gone over in chalk: the same technique presses harder each time, twice at most', () => {
  const dealt = times => { const game = facing('craie', 'attack', g => { g.techniques.bought.push('repasser'); g.techniques.ready = ['repasser']; g.ui.touched = true; if (times) g.ui.played = { repasser: times }; }), hp = game.ui.hp;
    assert.ok(combatAction(game, 'tech:repasser', { roll: 1 }) !== false); return hp - game.ui.hp; };
  assert.ok(dealt(1) > dealt(0) * 1.2 && dealt(2) > dealt(1) * 1.1, [dealt(0), dealt(1), dealt(2)].join());
  assert.equal(dealt(5), dealt(2));
  // It takes nothing back from the blow before: that is what Encore does, and Encore does not ramp.
  const after = (id, change) => { const game = facing('craie', 'attack', g => { g.techniques.bought.push(id); g.techniques.ready = [id]; g.ui.touched = true; change(g); }), hp = game.ui.hp; combatAction(game, 'tech:' + id, { roll: 1 }); return hp - game.ui.hp; };
  assert.equal(after('repasser', g => { g.ui.given = 500; }), after('repasser', () => {}));
  assert.equal(after('encore', g => { g.ui.played = { encore: 2 }; }), after('encore', () => {}));
});

test('a truth said to your face hurts all the more when you are in a bad way', () => {
  const taken = share => { const game = facing('franc', 'candid', g => { g.ui.touched = true; }); game.player.hp = Math.round(stats(game).maxHp * share); const life = game.player.hp;
    assert.match(intent(game), /VÉRITÉ/); combatAction(game, 'attack', { roll: 1 }); return life - game.player.hp; };
  assert.ok(taken(0.6) > taken(1) * 1.4, [taken(1), taken(0.6)].join());
});

test('whoever is forewarned strikes harder while the foe winds up', () => {
  const dealt = plan => { const game = facing('franc', plan, g => { for (const id of ['franc.lair.prize', 'franc.lair2.prize', 'promesse', 'dragee']) g.bag[id] = 1;
    Object.assign(g.player, { weapon: 'franc.lair.prize', armor: 'franc.lair2.prize' }); g.worn.rings = ['promesse']; g.worn.charm = 'dragee'; g.ui.touched = true; g.ui.struck = true; }), hp = game.ui.hp;
    combatAction(game, 'attack', { roll: 1 }); return hp - game.ui.hp; };
  assert.ok(dealt('heavy') > dealt('attack') * 1.15, [dealt('attack'), dealt('heavy')].join());
});

test('cutting somebody off works best while they are still looking for their words', () => {
  const dealt = plan => { const game = facing('franc', plan, g => { g.techniques.bought.push('couper'); g.techniques.ready = ['couper']; g.ui.touched = true; }), hp = game.ui.hp;
    assert.ok(combatAction(game, 'tech:couper', { roll: 1 }) !== false); return hp - game.ui.hp; };
  assert.ok(dealt('gather') > dealt('attack') * 1.4, [dealt('attack'), dealt('gather')].join());
});

test('a word on the tip of the tongue: whoever guards keeps it, whoever does not finds no technique', () => {
  const after = (choice, change = () => {}) => { const game = facing('appel', 'tip', g => { g.ui.touched = true; change(g); });
    assert.match(intent(game), /BOUT DE LA LANGUE/); combatAction(game, choice, { roll: 1 }); game.player.mana = stats(game).maxMana; return game; };
  const lost = after('attack');
  assert.equal(techniqueState(lost, 'entaille').blocked, 'le nom ne vous revient pas');
  assert.match(intent(lost), /LE NOM VOUS ÉCHAPPE/);
  assert.equal(techniqueState(after('guard'), 'entaille').blocked, '');
  // Found again the turn after, and the whole set of the country never loses it.
  combatAction(lost, 'guard', { roll: 1 }); assert.equal(techniqueState(lost, 'entaille').blocked, '');
  const named = after('attack', g => { for (const id of ['appel.lair.prize', 'appel.lair2.prize', 'chevaliere', 'hochet']) g.bag[id] = 1;
    Object.assign(g.player, { weapon: 'appel.lair.prize', armor: 'appel.lair2.prize' }); g.worn.rings = ['chevaliere']; g.worn.charm = 'hochet'; });
  assert.equal(techniqueState(named, 'entaille').blocked, '');
});

test('the roll call presses harder the more different things were called before it', () => {
  const dealt = played => { const game = facing('appel', 'attack', g => { g.techniques.bought.push('faireappel'); g.techniques.ready = ['faireappel']; g.ui.touched = true; g.ui.played = played; }), hp = game.ui.hp;
    assert.ok(combatAction(game, 'tech:faireappel', { roll: 1 }) !== false); return hp - game.ui.hp; };
  const none = dealt({}), two = dealt({ entaille: 1, ardente: 3 }), four = dealt({ entaille: 1, ardente: 1, parade: 1, encore: 1 });
  assert.ok(two > none * 1.3 && four > two * 1.2, [none, two, four].join());
  assert.equal(dealt({ entaille: 1, ardente: 1, parade: 1, encore: 1, couper: 1, repasser: 1 }), four);
  assert.equal(dealt({ faireappel: 4 }), none, 'Calling one name over and over calls nobody');
});
