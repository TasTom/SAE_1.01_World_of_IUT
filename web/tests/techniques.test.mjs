import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, closeDialog, interact, choose, combatAction, stats, intent, foePlan, techniqueState, prepareTechnique, canPrepare, sparkCost } from '../src/engine.mjs';
import { TECHNIQUES, TECHNIQUE_BY_ID, READY_MAX, knownTechniques, lessonAt, rankOf, restOf, costOf } from '../src/techniques.mjs';
import { WORLD, ENEMIES } from '../src/world.mjs';
import { encode, decode } from '../src/save.mjs';

const MASTERED = TECHNIQUES.filter(t => t.learn.master).map(t => t.id);
const KEEPERS = TECHNIQUES.filter(t => t.learn.foe).map(t => t.learn.foe);
// A traveller who knows everything, facing a long-lived foe with a chosen rhythm.
function duel(ready, plan = 'attack', change = () => {}) {
  const game = createGame(); closeDialog(game);
  Object.assign(game.player, { level: 40, skills: { blade: 200, ember: 200, guard: 100 } });
  game.techniques = { bought: [...MASTERED], ready: [...ready], uses: {} };
  game.defeated.push(...KEEPERS);
  const s = stats(game); game.player.hp = s.maxHp; game.player.mana = s.maxMana;
  const id = 'veil.boss', pattern = ENEMIES[id].pattern;
  const turn = pattern.indexOf(plan) + 1;
  game.ui = { kind: 'combat', entityId: 'veil.keep.foe', enemyId: id, affix: null, hp: ENEMIES[id].hp, turn: turn || 1, title: 'Essai', art: 'sentinel', scale: 0, rest: {},
    burn: 0, bleed: 0, poison: 0, sunder: 0, spores: 0, weaken: 0, chill: 0, wall: 0, might: 0, aim: 0, sight: 0, text: [] };
  change(game);
  return { game, play: ids => { for (const t of [].concat(ids)) assert.equal(combatAction(game, t), true, t + ': ' + game.ui?.text); return game; }, planned: turn > 0 };
}
// Finds a foe whose rhythm holds the wanted action.
function against(plan, ready, change = () => {}) {
  const id = Object.keys(ENEMIES).find(key => ENEMIES[key].boss && !ENEMIES[key].rage && ENEMIES[key].pattern?.includes(plan) && ENEMIES[key].hp > 400);
  assert.ok(id, 'A keeper does ' + plan);
  const d = duel(ready, 'attack', game => { Object.assign(game.ui, { enemyId: id, hp: Math.floor(ENEMIES[id].hp * 0.8), turn: ENEMIES[id].pattern.indexOf(plan) + 1 }); change(game); });
  assert.equal(foePlan(d.game), plan);
  return d;
}

test('every technique is well formed and can really be learned', () => {
  assert.equal(new Set(TECHNIQUES.map(t => t.id)).size, TECHNIQUES.length);
  assert.equal(new Set(TECHNIQUES.map(t => t.name)).size, TECHNIQUES.length);
  for (const t of TECHNIQUES) {
    assert.match(t.name + t.text + (t.lesson || ''), /^[ -~À-ÿŒœ]+$/, t.id);
    assert.ok(['blade', 'ember', 'guard'].includes(t.school) && t.rest >= 1 && t.share >= 0, t.id);
    assert.equal(Object.keys(t.learn).length, 1, t.id);
    if (t.learn.master) {
      const keepers = WORLD[t.learn.master[0]].entities.filter(e => ['keeper', 'innkeeper'].includes(e.type));
      assert.equal(keepers.length, 1, t.id + ' has a master');
      assert.ok(t.lesson && lessonAt(t.learn.master[0]) === t, t.id);
    }
    if (t.learn.foe) assert.ok(Object.values(WORLD).some(a => a.entities.some(e => e.id === t.learn.foe && e.enemy)), t.id + ' has a keeper');
  }
});

test('practice teaches the first technique in a fight, says so and carries it', () => {
  const game = createGame(); closeDialog(game);
  game.player.skills.blade = 9;
  game.ui = { kind: 'combat', entityId: 'wolf-1', enemyId: 'wolf', affix: null, hp: 200, turn: 1, title: 'Loup', art: 'wolf', scale: 0, text: [] };
  assert.deepEqual(knownTechniques(game), []);
  combatAction(game, 'attack');
  assert.deepEqual(game.techniques.ready, ['entaille']);
  assert.match(game.ui.text.join(' '), /Nouvelle technique : Entaille/);
});

test('a keeper teaches its technique once beaten', () => {
  const { game } = duel([], 'attack', g => { g.defeated = []; g.ui.entityId = 'sentinel'; g.ui.enemyId = 'sentinel'; g.ui.hp = 1; });
  combatAction(game, 'attack');
  assert.ok(game.defeated.includes('sentinel') && knownTechniques(game).some(t => t.id === 'avide'));
  assert.ok(game.log.some(line => line.includes('Braise avide')));
});

test('a master teaches for gold, once', () => {
  for (const t of TECHNIQUES.filter(t => t.learn.master)) {
    const [hall, gold] = t.learn.master, game = createGame(); closeDialog(game);
    const master = WORLD[hall].entities.find(e => ['keeper', 'innkeeper'].includes(e.type));
    Object.assign(game, { area: hall, x: master.x, y: master.y }); game.player.gold = gold - 1;
    assert.equal(interact(game), true, hall);
    const lesson = () => game.ui.choices.findIndex(c => c.action === 'learn');
    assert.ok(lesson() >= 0, hall);
    assert.equal(choose(game, lesson()), false, 'Too poor');
    assert.equal(game.player.gold, gold - 1);
    game.player.gold = gold;
    assert.equal(choose(game, lesson()), true, hall);
    assert.equal(game.player.gold, 0);
    assert.ok(knownTechniques(game).includes(t));
    closeDialog(game); interact(game);
    assert.equal(lesson(), -1, 'Only once');
  }
});

test('techniques are chosen near a fire, four at most, never in a fight', () => {
  const { game } = duel([]);
  assert.equal(canPrepare(game), false, 'Not in a fight');
  game.ui = null;
  const camp = WORLD.village.entities.find(e => e.type === 'camp');
  Object.assign(game, { area: 'village', x: camp.x + 20, y: camp.y + 20 });
  assert.equal(prepareTechnique(game, 'estoc'), false, 'Not on the road');
  Object.assign(game, { x: camp.x + 1, y: camp.y });
  for (const id of ['estoc', 'parade', 'gel', 'viser']) assert.equal(prepareTechnique(game, id), true);
  assert.equal(game.techniques.ready.length, READY_MAX);
  assert.equal(prepareTechnique(game, 'cloche'), false, 'No fifth');
  assert.equal(prepareTechnique(game, 'gel'), true, 'Put down');
  assert.equal(prepareTechnique(game, 'cloche'), true);
  game.techniques.ready = []; game.defeated = [];
  assert.equal(prepareTechnique(game, 'cloche'), false, 'Unknown');
});

test('a technique costs ember, rests, and cannot be played unprepared', () => {
  const { game } = duel(['brandon']);
  const before = game.player.mana, { cost } = techniqueState(game, 'brandon');
  assert.equal(combatAction(game, 'tech:estoc'), false);
  combatAction(game, 'tech:brandon');
  assert.equal(game.player.mana, before - cost);
  const turn = game.ui.turn;
  assert.equal(combatAction(game, 'tech:brandon'), false, 'Resting');
  assert.equal(game.ui.turn, turn, 'A refused action costs nothing');
  for (let i = 0; i < TECHNIQUE_BY_ID.brandon.rest; i++) { assert.ok(techniqueState(game, 'brandon').blocked); game.player.hp = stats(game).maxHp; combatAction(game, 'guard'); }
  assert.equal(techniqueState(game, 'brandon').blocked, '');
  game.player.mana = 0;
  assert.match(techniqueState(game, 'brandon').blocked, /braise/);
});

test('a wound can be opened, then set on fire', () => {
  const { game, play } = duel(['entaille', 'ardente']);
  assert.match(techniqueState(game, 'ardente').blocked, /plaie/);
  play('tech:entaille');
  const { damage } = techniqueState(game, 'ardente');
  assert.ok(game.ui.bleed > 0 && damage > stats(game).magic, 'Stronger than a spark');
  play('tech:ardente');
  assert.ok(game.ui.burn > 0); assert.equal(game.ui.bleed, 0);
});

test('a parry turns a heavy blow against its author', () => {
  const plain = against('heavy', []), parry = against('heavy', ['parade']);
  const hp = parry.game.ui.hp;
  plain.play('guard'); parry.play('tech:parade');
  assert.ok(parry.game.player.hp >= plain.game.player.hp);
  assert.ok(hp - parry.game.ui.hp > stats(parry.game).attack);
});

test('a thrust breaks a healing, a veil makes a blow miss, a bell steals the turn', () => {
  const thrust = against('mend', ['estoc']), hp = thrust.game.ui.hp, { damage } = techniqueState(thrust.game, 'estoc');
  thrust.play('tech:estoc');
  assert.equal(thrust.game.ui.hp, hp - damage, 'No healing');
  for (const id of ['voile', 'cloche']) {
    const d = against('heavy', [id]), life = d.game.player.hp;
    d.play('tech:' + id);
    assert.equal(d.game.player.hp, life, id);
  }
});

test('frost tames heavy blows, and the announced intent says so', () => {
  const { game, play } = against('heavy', ['gel']);
  game.ui.turn += ENEMIES[game.ui.enemyId].pattern.length - 1;
  play('tech:gel');
  assert.ok(!intent(game).startsWith('COUP LOURD'));
});

test('the blow that falls is the one announced', () => {
  for (const enemyId of Object.keys(ENEMIES).filter(id => ENEMIES[id].boss && ENEMIES[id].rage)) {
    const { game } = duel([], 'attack', g => { Object.assign(g.ui, { enemyId, hp: Math.floor(ENEMIES[enemyId].hp / 2) + 1, turn: 1 }); });
    game.ui.turn = (ENEMIES[enemyId].pattern?.indexOf('attack') ?? 0) + 1 || 1;
    const planned = foePlan(game), life = game.player.hp;
    combatAction(game, 'attack');
    if (planned === 'attack') assert.ok(life - game.player.hp < ENEMIES[enemyId].attack * 1.7, enemyId + ' does not double an announced plain blow');
  }
});

test('aim, oath and wall change the numbers shown', () => {
  const base = techniqueState(duel(['estoc']).game, 'estoc').damage;
  assert.ok(techniqueState(duel(['viser', 'estoc']).play('tech:viser'), 'estoc').damage > base * 2);
  const sworn = duel(['serment', 'estoc']).play('tech:serment');
  assert.ok(techniqueState(sworn, 'estoc').damage > base * 1.3);
  const open = duel([]), walled = duel(['rempart']);
  open.play('attack'); walled.play('tech:rempart');
  assert.ok(walled.game.player.hp > open.game.player.hp);
});

test('one minute more stops the foe, readies everything, once per fight', () => {
  const { game, play } = duel(['cloche', 'minute']);
  play('tech:cloche'); const life = game.player.hp;
  play('tech:minute');
  assert.equal(game.player.hp, life);
  assert.equal(techniqueState(game, 'cloche').wait, 0);
  assert.equal(techniqueState(game, 'minute').blocked, 'une fois par combat');
});

test('practice of a technique lowers its cost, then its rest', () => {
  const { game } = duel(['brandon']), t = TECHNIQUE_BY_ID.brandon, max = stats(game).maxMana;
  const cost = costOf(game, t, max), rest = restOf(game, t);
  game.techniques.uses.brandon = 19; combatAction(game, 'tech:brandon');
  assert.equal(rankOf(game, 'brandon'), 2); assert.ok(costOf(game, t, max) < cost); assert.equal(restOf(game, t), rest);
  assert.match(game.ui.text.join(' '), /rang 2/);
  game.techniques.uses.brandon = 80;
  assert.equal(restOf(game, t), rest - 1);
});

test('nothing changes for a beginner spark; it grows dearer later', () => {
  const game = createGame();
  assert.equal(sparkCost(game), 2);
  game.player.level = 55;
  assert.ok(sparkCost(game) > 2);
});

test('techniques survive a save; an old save starts with those it earned; a forged one is refused', () => {
  const { game } = duel(['entaille', 'cloche'], 'attack', g => { g.techniques.uses = { cloche: 21 }; });
  game.ui = null; game.defeated = ['sentinel', 'peaks.lair.boss'];
  const read = decode(encode(game));
  const state = read.state || read.game || read;
  assert.deepEqual(state.techniques, game.techniques);

  const old = structuredClone(game); delete old.techniques;
  const back = decode(encode(old)), restored = back.state || back.game || back;
  assert.equal(restored.techniques.ready.length, READY_MAX);
  assert.ok(restored.techniques.ready.every(id => knownTechniques(restored).some(t => t.id === id)));

  for (const techniques of [{ bought: ['cloche'], ready: [], uses: {} }, { bought: [], ready: ['gel'], uses: {} }, { bought: [], ready: ['entaille', 'entaille'], uses: {} }, { bought: [], ready: [], uses: { rien: 3 } }, { bought: [], ready: ['entaille', 'brandon', 'parade', 'estoc', 'moisson'], uses: {} }])
    assert.throws(() => decode(encode({ ...structuredClone(game), techniques })), JSON.stringify(techniques));
});

test('every region has a master of its own', () => {
  const regions = Object.keys(WORLD).filter(id => id.endsWith('.lair')).map(id => id.slice(0, -5));
  assert.equal(regions.length, 18);
  for (const region of regions) assert.ok(TECHNIQUES.some(t => t.learn.master?.[0].startsWith(`in-${region}-`) && WORLD[t.learn.master[0]]), region);
});

test('what is sent now arrives later: the undertow next turn, the seed three turns on', () => {
  const wave = duel(['ressac']);
  const { damage } = techniqueState(wave.game, 'ressac');
  let before = wave.game.ui.hp; wave.play('tech:ressac');
  assert.equal(before - wave.game.ui.hp, damage, 'Only the blow falls at first');
  before = wave.game.ui.hp;
  const [due] = wave.game.ui.due; wave.play('guard');
  assert.ok(before - wave.game.ui.hp >= due.damage && due.damage === Math.round(damage * 0.8));
  assert.equal(wave.game.ui.due.length, 0);

  const seed = duel(['semis']); before = seed.game.ui.hp;
  seed.play('tech:semis'); assert.equal(seed.game.ui.hp, before, 'Planting does not hurt');
  const planted = seed.game.ui.due[0]; let grew = 0;
  while (seed.game.ui.due.length) { seed.play('guard'); grew++; seed.game.player.hp = stats(seed.game).maxHp; }
  assert.equal(grew, 3); assert.ok(before - seed.game.ui.hp >= planted.damage);
});

test('a late blow can win the fight', () => {
  const { game, play } = duel(['ressac']);
  play('tech:ressac'); game.ui.hp = 1; play('guard');
  assert.notEqual(game.ui?.kind, 'combat'); assert.ok(game.defeated.includes('veil.keep.foe'));
});

test('bone skin takes the blows until it is worn through', () => {
  const { game, play } = duel(['peau']), full = stats(game).maxHp;
  play('tech:peau'); assert.equal(game.player.hp, full, 'The first blow is held');
  const left = game.ui.shield; assert.ok(left > 0 && left < Math.round(full * 0.3));
  game.ui.shield = 1; play('attack');
  assert.equal(game.ui.shield, 0); assert.ok(game.player.hp < full);
});

test('the second sound plays the last technique again, resting or not', () => {
  const { game, play } = duel(['secondson', 'entaille']);
  assert.equal(combatAction(game, 'tech:secondson'), false, 'Nothing to repeat yet');
  play('tech:entaille');
  assert.ok(techniqueState(game, 'entaille').blocked);
  const before = game.ui.hp, { damage, t } = techniqueState(game, 'secondson');
  assert.match(t.name, /Entaille/); game.ui.bleed = 0;
  play('tech:secondson'); assert.ok(before - game.ui.hp >= damage && damage > 0);
  assert.equal(game.techniques.uses.secondson, 1); assert.equal(game.techniques.uses.entaille, 1);
  assert.ok(techniqueState(game, 'secondson').wait > 0);
});

test('a taunt calls the heavy blow, and the announcement knows it', () => {
  const { game, play } = duel(['bravade', 'parade']);
  play('tech:bravade'); assert.equal(foePlan(game), 'heavy'); assert.match(intent(game), /COUP LOURD/);
});

test('the four seasons ripen, the wave empties the ember, the bill is paid once', () => {
  const year = duel(['saisons']).game, blows = [1, 2, 3, 4, 5].map(turn => { year.ui.turn = turn; return techniqueState(year, 'saisons').damage; });
  assert.ok(blows[0] < blows[1] && blows[1] < blows[2] && blows[2] < blows[3]); assert.equal(blows[4], blows[0]);

  const wave = duel(['fond']), strong = techniqueState(wave.game, 'fond').damage;
  wave.game.player.mana = Math.ceil(stats(wave.game).maxMana / 2); assert.ok(techniqueState(wave.game, 'fond').damage < strong);
  wave.play('tech:fond'); assert.ok(wave.game.player.mana < stats(wave.game).maxMana / 4);

  const bill = duel(['comptes']), bare = techniqueState(bill.game, 'comptes').damage;
  bill.play('attack'); const owed = bill.game.ui.owed; assert.ok(owed > 0);
  assert.ok(techniqueState(bill.game, 'comptes').damage >= bare + Math.round(owed * 0.9));
  bill.play('tech:comptes'); assert.ok(bill.game.ui.owed <= owed + 200 && techniqueState(bill.game, 'comptes').t.id === 'comptes');
});

test('the waking nap gives life back turn after turn', () => {
  const { game, play } = duel(['sieste']); game.player.hp = 40; game.ui.shield = 9999;
  play('tech:sieste'); const once = game.player.hp; play('guard');
  assert.ok(once > 40 && game.player.hp > once);
});
