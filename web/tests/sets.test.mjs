import test from 'node:test';
import assert from 'node:assert/strict';
import { PIECES } from '../src/trades.mjs';
import { WORLD, ITEMS, ALL_ENTITIES, areaFor as expeditionOf } from '../src/world.mjs';
import { ALL_REGIONS } from '../src/campaign-content.mjs';
import { SETS, SET_BY_ID, SET_OF, setsWorn, setTraits, wholeSet, stepLines, heldOf } from '../src/sets.mjs';
import { TRAITS, TRINKETS, leftIn, traitLines } from '../src/gear.mjs';
import { CRESTS, outfitPieces, outfitOf, outfitKey } from '../src/gfx/outfits.mjs';
import { PLACE_IDS } from '../src/gfx/wardrobe.mjs';
import { packSize } from '../src/packs.mjs';
import { createGame, closeDialog, interact, choose, choosePath, equip, wearSet, wornItems, perks, stats, combatAction, combatEnemy, foesOf, foeBlow, aimAt, potionInfo, sparkCost, plainBlow, crushLimit, wideOf, beastState, isCovered, powerOf } from '../src/engine.mjs';
import { encode, decode } from '../src/save.mjs';
import { HINTS } from '../src/hints.mjs';
import { STRAYS } from '../src/strays.mjs';

const dress = (id, change = () => {}) => { const game = createGame(); closeDialog(game); for (const piece of SET_BY_ID[id].pieces) game.bag[piece] = 1; change(game); wearSet(game, id); return game; };
// A traveller of level 40 facing a real troop of the map.
function meet(game, size = 3, level = 40) {
  const area = Object.values(WORLD).find(a => a.region && a.entities.some(e => e.type === 'enemy' && packSize(e) === size)), foe = area.entities.find(e => e.type === 'enemy' && packSize(e) === size);
  Object.assign(game, { area: area.id, x: foe.x, y: foe.y, ui: null }); game.player.level = level;
  game.player.hp = stats(game).maxHp; game.player.mana = stats(game).maxMana; interact(game); assert.equal(game.ui.kind, 'combat'); assert.equal(foesOf(game).length, size); return game;
}
// A troop that nothing kills, whose blows are light: what each move does can be read in full.
function brawl(game, roles = ['healer', 'brute'], life = 5000) {
  game.player.level = 40; game.player.hp = stats(game).maxHp; game.player.mana = stats(game).maxMana;
  const each = { enemyId: 'fen.foe0', scale: 0, affix: null, level: 1, weak: 0, debt: 0, minor: null, enraged: false, burn: 0, bleed: 0, spores: 0, weaken: 0, chill: 0, hp: life };
  Object.assign(game, { area: 'valombre' }); game.ui = { kind: 'combat', entityId: 'nobody', turn: 1, rest: {}, title: 'x', text: [], poison: 0, sunder: 0, wall: 0, might: 0, aim: 0, sight: 0, struck: false, ...each, part: [90, 0.1], role: null, beat: 0, target: 0,
    foes: [{}, ...roles.map((role, n) => ({ ...each, part: [90, 0.1], role, beat: n }))] };
  return game;
}
const without = (id, does) => { const set = SET_BY_ID[id], { steps } = set; set.steps = steps.map(() => ({})); try { return does(); } finally { set.steps = steps; } };
const lives = game => foesOf(game).map(foe => foe.hp);

test('every set is made of real objects, one per place, and none serves twice', () => {
  const all = SETS.flatMap(set => set.pieces);
  assert.equal(new Set(all).size, all.length); assert.equal(new Set(SETS.map(set => set.name)).size, SETS.length);
  for (const set of SETS) {
    const kinds = set.pieces.map(id => ITEMS[id].kind), count = kind => kinds.filter(k => k === kind).length;
    assert.ok(count('weapon') <= 1 && count('armor') <= 1 && count('charm') === 1 && count('ring') <= 2, set.id);
    assert.ok(set.pieces.length === 4 || set.pieces.length === 3 && !count('weapon') && !count('armor'), set.id);
    assert.equal(set.steps.length, set.pieces.length - 1, set.id);
    assert.match(set.name + set.text + stepLines(set).flatMap(step => step.lines).join(''), /^[ -~À-ÿŒœ]+$/, set.id);
    for (const step of set.steps) for (const [key, value] of Object.entries(step)) assert.ok(TRAITS[key] && value > 0, set.id + ' ' + key);
  }
  for (const region of ALL_REGIONS) assert.equal(SETS.filter(set => set.region === region.id).length, 1, region.id);
  // The last step is a rule no single object, and no other set, can give.
  const rules = SETS.map(set => Object.keys(set.steps.at(-1))[0]);
  assert.equal(new Set(rules).size, rules.length);
  for (const item of Object.values(ITEMS)) for (const rule of rules) assert.ok(!item.trait?.[rule], rule);
});

test('every piece can be found, and the missing one waits in the depths of its region', () => {
  const crafted = /^\w+\.(weapon|armor)$/, prize = /^\w+\.lair2?\.prize$/;
  for (const set of SETS) for (const id of set.pieces) {
    if (TRINKETS[id] || crafted.test(id) && ALL_REGIONS.some(r => id.startsWith(r.id + '.')) || prize.test(id) || id === 'cinderblade' || PIECES[id]?.master) continue;
    assert.ok(ALL_ENTITIES.some(e => e.loot?.[id]), id);
  }
  const left = ALL_REGIONS.map(r => leftIn(r.id)).filter(Boolean); assert.ok(left.length >= 10);
  for (const piece of left) assert.equal(SET_OF[piece.id]?.region, piece.from.delve, piece.id);
  const game = createGame(); closeDialog(game);
  const delve = run => {
    game.campaign.expedition = { region: 'gold', seed: run * 7919, run, completed: run - 1, rewarded: false, defeated: [1, 2, 3].flatMap(d => [1, 2, 3, 4, 5].map(i => `rift-${d}.enemy${i}`)), looted: [] };
    game.area = 'rift-3'; game.ui = null; const stairs = expeditionOf(game).entities.find(e => e.type === 'rift-stairs');
    Object.assign(game, { x: stairs.x, y: stairs.y }); interact(game); return game.ui.text.join(' ');
  };
  const told = delve(1); assert.equal(game.bag.gerbe, 1); assert.match(told, /Panoplie : Les Derniers Moissonneurs, 1 sur 4/);
  delve(2); assert.equal(game.bag.gerbe, 1, 'Given once; the next one gives something else');
});

test('two, three, then four pieces add up; taking one off takes its step away', () => {
  const game = dress('fen'); assert.equal(wholeSet(wornItems(game)).id, 'fen'); assert.equal(perks(game).gourd, 1);
  assert.equal(setsWorn(wornItems(game))[0].count, 4);
  equip(game, 'oeuf'); assert.ok(!perks(game).gourd); assert.equal(perks(game).flask, 0.25 + 0.3 + 0.15); assert.equal(wholeSet(wornItems(game)), null);
  equip(game, 'etain'); assert.equal(perks(game).hp, undefined); assert.equal(perks(game).flask, 0.3 + 0.15);
  game.bag.coat = 1; equip(game, 'coat'); assert.deepEqual(setTraits(wornItems(game)), [], 'One piece alone gives nothing');
});

test('a whole set goes on at once, keeps a ring that has room, and never during a fight', () => {
  const game = dress('gold', g => { g.bag.ronce = 1; equip(g, 'ronce'); });
  assert.deepEqual(game.worn.rings, ['gerbe', 'ronce']); assert.equal(game.player.weapon, 'gold.lair.prize'); assert.equal(game.worn.charm, 'poids');
  assert.equal(wearSet(createGame(), 'gold'), false, 'Nothing owned');
  meet(game); game.bag['fen.weapon'] = 1; assert.equal(wearSet(game, 'fen'), false);
  const jewels = dress('veilleurs', g => { g.bag['gold.lair.prize'] = g.bag['gold.armor'] = 1; equip(g, 'gold.lair.prize'); equip(g, 'gold.armor'); });
  assert.deepEqual(setsWorn(wornItems(jewels)).map(one => [one.set.id, one.count]), [['veilleurs', 3], ['gold', 2]], 'Two sets can live together');
});

test('a worn set survives a save, and a workshop can reforge its plain pieces', () => {
  const game = dress('gold', g => { g.bag['bone.material'] = 20; g.player.gold = 99999; }); game.player.level = 45;
  const shop = WORLD['bone.town'].entities.find(e => e.type === 'workshop'); Object.assign(game, { area: 'bone.town', x: shop.x, y: shop.y }); game.visited.push('bone.town'); interact(game);
  const at = game.ui.choices.findIndex(c => c.action === 'temper' && c.item === 'gold.armor'); assert.ok(at >= 0, 'No trait of its own, but a set'); choose(game, at);
  assert.ok(powerOf(game, 'gold.armor') > ITEMS['gold.armor'].power); closeDialog(game);
  const back = decode(encode(game)).game; assert.deepEqual([back.worn, back.tempers], [game.worn, game.tempers]); assert.equal(wholeSet(wornItems(back)).id, 'gold');
  const plain = createGame(); plain.bag.ironblade = 1; plain.tempers = { ironblade: 4 }; plain.ui = null; assert.throws(() => { const r = decode(encode(plain)); if (r.ok === false || r.error) throw new Error(r.error); });
});

test('each whole set has its own crest on the figure, and only when nothing is missing', () => {
  assert.deepEqual(Object.keys(CRESTS).sort(), SETS.map(set => set.id).sort()); const looks = new Set();
  for (const set of SETS) {
    const game = dress(set.id), worn = outfitOf(game), pieces = CRESTS[set.id]();
    for (const piece of pieces) assert.ok(PLACE_IDS.includes(piece.on) && piece.size.every(v => v > 0) && /^#[0-9a-f]{6}$/.test(piece.color), set.id);
    looks.add(JSON.stringify(pieces)); const whole = outfitPieces(worn).length, key = outfitKey(worn);
    equip(game, game.worn.charm); assert.ok(outfitPieces(outfitOf(game)).length <= whole - pieces.length, set.id); assert.notEqual(outfitKey(outfitOf(game)), key);
  }
  assert.equal(looks.size, SETS.length);
});

test('what a whole set brings to the first turn', () => {
  const coast = meet(dress('coast')); assert.equal(foeBlow(coast).bare, 0); const { hp } = coast.player; combatAction(coast, 'guard'); assert.ok(coast.player.hp >= hp, 'What is announced is what happens');
  assert.ok(foesOf(coast).some(foe => foe.blow?.bare > 0), 'The mist lifts'); assert.ok(foesOf(meet(createGame())).some(foe => foe.blow?.bare > 0));
  assert.ok(foesOf(meet(dress('frost'))).every(foe => foe.chill === 3 && !['heavy', 'crush'].includes(foe.plan)));
  assert.equal(meet(dress('veil')).ui.free, 1); assert.ok(!meet(createGame()).ui.free);
  const moor = meet(dress('moor')); assert.equal(moor.ui.shield, Math.round(stats(moor).maxHp * 0.12)); assert.equal(foeBlow(moor).bare, Math.max(0, foesOf(moor).reduce((n, foe) => n + (foe.blow?.bare || 0), 0) - moor.ui.shield));
});

test('what a whole set changes in a move', () => {
  assert.equal(sparkCost(dress('valombre')), 0);
  assert.equal(potionInfo(brawl(dress('fen', g => { g.bag.elixir = 9; }))).count, 4); assert.equal(potionInfo(brawl(Object.assign(createGame(), { bag: { elixir: 9 } }))).count, 3);
  // The bell is heard by the neighbours, at the measure that is written.
  const peaks = brawl(dress('peaks')), rung = plainBlow(peaks, 'attack'); combatAction(peaks, 'attack'); assert.ok(Math.abs(5000 - lives(peaks)[1] - rung * 0.3) <= 2 && lives(peaks)[2] < 5000);
  const dunes = brawl(dress('dunes'), []); dunes.ui.foes = undefined; const blow = plainBlow(dunes, 'magic'); combatAction(dunes, 'magic'); assert.deepEqual(foesOf(dunes)[0].due.map(d => [d.kind, d.damage]), [['glint', Math.round(blow * 0.3)]]);
  const kept = foesOf(dunes)[0].hp; combatAction(dunes, 'guard'); assert.ok(kept - foesOf(dunes)[0].hp >= Math.round(blow * 0.3)); assert.match(dunes.ui.text.join(' '), /Reflet : \d+ dégâts/);
  // The beast comes back sooner and hits harder.
  const friend = STRAYS[0].id, called = g => { g.strays.home = [friend]; g.strays.friend = friend; };
  const wild = beastState(brawl(dress('wild', called))), before = without('wild', () => beastState(brawl(dress('wild', called))));
  assert.equal(wild.rest, Math.max(1, before.rest - 2)); assert.ok(!before.damage || wild.damage > before.damage);
  const spore = brawl(dress('spore')); spore.player.skills.ember = 16; combatAction(spore, 'magic'); assert.ok(foesOf(spore).every(foe => foe.burn > 0));
  const alone = brawl(createGame()); alone.player.skills.ember = 16; combatAction(alone, 'magic'); assert.ok(!foesOf(alone)[1].burn);
  assert.equal(wideOf(dress('reef'), { wide: 0.6 }).toFixed(2), '0.90'); assert.equal(wideOf(dress('reef'), { wide: 0.9 }), 1); assert.equal(wideOf(createGame(), { wide: 0.6 }), 0.6);
  const hour = brawl(dress('hour')); hour.ui.rest = { entaille: 5, sangclair: 99 }; combatAction(hour, 'guard'); assert.deepEqual(hour.ui.rest, { entaille: 3, sangclair: 98 });
  const visit = brawl(dress('visite')); visit.player.hp = 60; combatAction(visit, 'guard'); assert.match(visit.ui.text[0], new RegExp(`\\+${Math.round(stats(visit).maxHp * 0.06)} PV`));
});

test('what a whole set changes in the strength of a blow', () => {
  const gain = (id, change = () => {}, roles) => { const strike = () => { const g = brawl(dress(id), roles); change(g); return plainBlow(g, 'attack'); }; return strike() / without(id, strike); };
  assert.ok(gain('ash') > 1.17 && gain('ash') < 1.23, 'Two others: +20 %');
  const fifth = turn => { const g = brawl(dress('rust')); g.ui.turn = turn; return plainBlow(g, 'magic'); }; assert.ok(fifth(5) > fifth(4) * 1.7); assert.equal(fifth(6), fifth(4));
  const slow = turn => { const g = brawl(dress('veilleurs')); g.ui.turn = turn; g.ui.struck = true; return plainBlow(g, 'magic'); }; assert.ok(slow(3) > slow(1) && slow(6) > slow(3)); assert.equal(slow(30), slow(6), 'It has an end');
  const under = brawl(dress('dessous')), whole = plainBlow(under, 'attack'); under.player.hp = 1; assert.ok(plainBlow(under, 'attack') > whole * 1.2);
  const limit = id => crushLimit(brawl(dress(id))); assert.ok(Math.abs(limit('bone') / without('bone', () => limit('bone')) - 0.6) < 0.05);
  // A bodyguard does not stop the one who reads between the lines.
  assert.ok(isCovered(brawl(createGame(), ['guard', 'healer']))); assert.ok(gain('ink', () => {}, ['guard', 'healer']) > 1.5);
});

test('what falls passes on, feeds, or falls at midnight', () => {
  const gold = brawl(dress('gold')); gold.ui.hp = 5; const blow = plainBlow(gold, 'attack'); combatAction(gold, 'attack'); assert.equal(5000 - lives(gold)[1], blow - 5); assert.match(gold.ui.text[0], new RegExp(`encore ${blow - 5} dégâts`));
  const plain = brawl(createGame()); plain.ui.hp = 5; combatAction(plain, 'attack'); assert.equal(lives(plain)[1], 5000);
  const feast = brawl(dress('feast')); feast.ui.hp = 1; feast.player.hp = 100; combatAction(feast, 'attack'); assert.match(feast.ui.text[0], new RegExp(`Vous vous servez : \\+${Math.round(stats(feast).maxHp * 0.08)} PV`)); assert.equal(feast.ui.fed, 1);
  const night = brawl(dress('minuit')), { hp } = combatEnemy(night); night.ui.hp = plainBlow(night, 'attack') + Math.floor(hp * 0.05); combatAction(night, 'attack'); assert.equal(lives(night)[0], 0); assert.match(night.ui.text[0], /Minuit sonne/);
  const early = brawl(dress('minuit')); early.ui.hp = plainBlow(early, 'attack') + Math.ceil(hp * 0.3); combatAction(early, 'attack'); assert.ok(lives(early)[0] > 0);
});

test('a seam keeps the healing in excess, up to its measure', () => {
  const heal = (id, missing) => { const g = brawl(dress(id, x => { x.bag.elixir = 3; })); g.player.hp = stats(g).maxHp - missing; g.ui.foes.forEach((foe, i) => { if (i) foe.part = [90, 0.0001]; }); g.ui.part = [90, 0.0001]; combatAction(g, 'potion'); return [g.ui.shield || 0, Math.round(stats(g).maxHp * 0.2)]; };
  const [kept, most] = heal('quilt', 3); assert.ok(kept > most * 0.5 && kept <= most, `${kept} sur ${most}`); assert.equal(heal('ink', 3)[0], 0); assert.equal(heal('quilt', 9999)[0], 0);
});

test('the advice speaks once two pieces wait together, and lets a set be worn in peace', () => {
  const hint = HINTS.find(h => h.id === 'set'), gear = HINTS.find(h => h.id === 'gear'), game = createGame(); closeDialog(game);
  assert.ok(!hint.when(game)); game.bag.ronce = game.bag.plume = 1; assert.ok(hint.when(game)); wearSet(game, 'valombre'); assert.ok(!hint.when(game));
  const kept = dress('valombre', g => { g.bag['feast.weapon'] = 1; }); assert.ok(!gear.when(kept)); equip(kept, 'ronce'); equip(kept, 'plume'); equip(kept, 'mail'); game.bag['feast.weapon'] = 1;
  game.worn = { rings: [], charm: null }; game.player.weapon = 'rustblade'; assert.ok(gear.when(game));
  assert.equal(heldOf(SET_BY_ID.valombre, game.bag).length, 2); assert.ok(traitLines(SET_BY_ID.valombre.steps[2]).length);
});
