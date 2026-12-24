// The three great regions: a story in chapters, and foes with habits of their own.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, ENEMIES, REGION_BY_ID } from '../src/world.mjs';
import { createGame, closeDialog, interact, choose, combatAction, stats, intent, foePlan, crushLimit, techniqueState, entities, objective } from '../src/engine.mjs';
import { CHAPTERS, TOWN_QUEST_BY_ID, townQuestFor } from '../src/town-quests.mjs';
import { questStatus } from '../src/campaign.mjs';
import { QUESTS } from '../src/campaign-content.mjs';
import { ZONE_REGIONS } from '../src/regions/index.mjs';
import { encode, decode } from '../src/save.mjs';

const GREAT = ['quilt', 'ink', 'feast'];
// Before the keeper of a region, at the very turn when it does `plan`.
function facing(region, plan, change = () => {}) {
  const enemyId = region + '.boss', foe = ENEMIES[enemyId], game = createGame(); closeDialog(game);
  Object.assign(game.player, { level: 75, skills: { blade: 200, ember: 200, guard: 100 }, armor: region + '.armor', weapon: region + '.weapon' });
  game.bag[region + '.armor'] = game.bag[region + '.weapon'] = 1;
  game.techniques = { bought: ['rapiecage', 'postscriptum', 'fourchette'], ready: ['entaille', 'ardente', 'parade'], uses: {} };
  game.ui = { kind: 'combat', entityId: region + '.keep.foe', enemyId, affix: null, hp: foe.hp, turn: foe.pattern.indexOf(plan) + 1, title: 'Essai', art: 'sentinel', scale: 0, rest: {},
    burn: 0, bleed: 0, poison: 0, sunder: 0, spores: 0, weaken: 0, chill: 0, wall: 0, might: 0, aim: 0, sight: 0, text: [] };
  change(game);
  const s = stats(game); game.player.hp = s.maxHp; game.player.mana = s.maxMana;
  assert.equal(foePlan(game), plan);
  return game;
}
// Nothing can be put on in the middle of a fight: these were worn before.
const wear = (game, kind, id) => { game.bag[id] = 1; if (kind === 'ring') game.worn.rings = [id]; else game.worn.charm = id; };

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
  const requests = region => region.errands.length;
  const most = Math.max(...ZONE_REGIONS.filter(region => !GREAT.includes(region.story.id)).map(requests));
  for (const id of GREAT) {
    const region = ZONE_REGIONS.find(entry => entry.story.id === id), zone = WORLD[id + '.wild'], hamlet = WORLD[id + '.hamlet'];
    assert.ok(requests(region) > most, id);
    assert.ok(zone.width * zone.height > WORLD['hour.wild'].width * WORLD['hour.wild'].height, id + ' is larger');
    assert.ok(hamlet.safe && hamlet.entities.some(e => e.type === 'camp') && hamlet.folk.length === 3);
    assert.ok(WORLD[id + '.lair'].dungeon && WORLD[id + '.lair2'].dungeon);
    assert.ok(TOWN_QUEST_BY_ID[id + '.lair2.quest'].giver.startsWith(id + '.hamlet.'));
    const habits = [0, 1, 2, 3].map(k => ENEMIES[id + '.foe' + k].pattern).concat([ENEMIES[id + '.boss'].pattern]);
    assert.ok(habits.filter(pattern => pattern.some(move => ['bind', 'erase', 'gather'].includes(move))).length >= 4 && habits[4].filter(move => ['bind', 'erase', 'gather'].includes(move)).length === 2, id + ' has habits of its own');
  }
});
