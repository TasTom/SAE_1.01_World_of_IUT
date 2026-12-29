import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, ENEMIES, ITEMS } from '../src/world.mjs';
import { REGIONS, ALL_REGIONS, QUESTS, RECIPES } from '../src/campaign-content.mjs';
import { regionBand, bandXp, XP_SHARE, GREAT_SHARE, isGreat, foeLevel, bossLevel, xpShare, priceAt } from '../src/region-balance.mjs';
import { CHAPTERS } from '../src/town-quests.mjs';
import { TALES } from '../src/town-quests.mjs';
import { teachesAt, xpToNext } from '../src/progression.mjs';
import { createGame, stats, potionInfo } from '../src/engine.mjs';

test('regions follow each other by level from the end of Valombre', () => {
  assert.equal(regionBand(1).from, 10);
  for (let i = 1; i < ALL_REGIONS.length; i++) assert.equal(regionBand(ALL_REGIONS[i].rank).from, regionBand(ALL_REGIONS[i - 1].rank).to);
  for (const region of ALL_REGIONS) {
    const levels = regionBand(region.rank).from + ' à ' + regionBand(region.rank).to;
    for (const place of Object.values(WORLD).filter(a => a.region === region.id && !a.interior && !a.generated && !a.lair && !a.hamlet)) assert.equal(place.levels, levels);
  }
});

test('the story of a region is worth exactly its levels', () => {
  for (const region of ALL_REGIONS) {
    const quests = ['main', 'memory', 'supplies'].map(kind => QUESTS[region.id + '.' + kind].xp);
    const fights = ['boss', 'foe0', 'foe1'].map(id => ENEMIES[region.id + '.' + id].xp);
    // A great region is told in chapters, and its two dungeons are part of the story.
    if (isGreat(region.rank)) {
      assert.equal(CHAPTERS[region.id].length, 4, region.id);
      quests.push(...CHAPTERS[region.id].map(quest => xpShare(region.rank, quest.share)));
      fights.push(...['lair', 'lair2'].flatMap(key => ['warden', 'boss'].map(who => ENEMIES[region.id + '.' + key + '.' + who].xp)));
    }
    const total = [...quests, ...fights].reduce((sum, xp) => sum + xp, 0);
    assert.ok(Math.abs(total - bandXp(region.rank)) <= 4, region.id + ': ' + total + ' / ' + bandXp(region.rank));
  }
  assert.equal(XP_SHARE.main + XP_SHARE.memory + XP_SHARE.supplies + XP_SHARE.boss + 2 * XP_SHARE.foe, 1);
  const g = GREAT_SHARE;
  assert.ok(Math.abs(g.main + g.memory + g.supplies + g.boss + 2 * g.foe + 4 * g.chapter + 2 * g.lair + 2 * g.warden - 1) < 1e-9);
});

// A region played from `level`: what it holds comes little by little, the story and the rest together.
function played(region, level, xp, extra) {
  const { to } = regionBand(region.rank), whole = bandXp(region.rank) * (1 + extra), parts = 40;
  for (let i = 0; i < parts; i++) { xp += whole / parts * teachesAt(level, to); while (xp >= xpToNext(level)) xp -= xpToNext(level++); }
  return [level, xp];
}
test('the story alone keeps the pace, and doing everything gives about two levels of advance', () => {
  const s = XP_SHARE, tale = 5 * s.tale + 3 * s.delveFoe, rest = 4 * s.errand + s.oath + s.lair + 2 * s.warden + 28 * s.delveFoe;
  assert.ok(Object.entries(TALES).every(([id, one]) => id === 'act' || one.road || one.steps.length === 5));
  let alone = [10, 0], all = [10, 0];
  for (const region of ALL_REGIONS.filter(one => !isGreat(one.rank))) {
    const { to } = regionBand(region.rank);
    alone = played(region, ...alone, 0.0001); all = played(region, ...all, rest + tale + 0.1);
    assert.equal(alone[0], to, region.id); assert.ok(all[0] >= to + 1 && all[0] <= to + 2, `${region.id} : ${all[0]} / ${to}`);
  }
});

test('the ten great regions take eight levels each, from 55 to 135', () => {
  const great = ALL_REGIONS.filter(region => isGreat(region.rank));
  assert.deepEqual(great.map(region => [region.id, regionBand(region.rank).from, regionBand(region.rank).to]), [['quilt', 55, 63], ['ink', 63, 71], ['feast', 71, 79], ['mimic', 79, 87], ['lune', 87, 95], ['cache', 95, 103], ['quai', 103, 111], ['murmure', 111, 119], ['rebours', 119, 127], ['housse', 127, 135], ['savoir', 135, 143], ['bravo', 143, 151], ['accord', 151, 159], ['coque', 159, 167], ['seuil', 167, 175], ['craie', 175, 183], ['franc', 183, 191], ['appel', 191, 199]]);
  for (const { id, rank } of great) {
    const band = regionBand(rank), levels = [0, 1, 2, 3].map(i => foeLevel(rank, i));
    assert.ok(levels.every((level, i) => level >= band.from && level < band.to && (!i || level > levels[i - 1])), id);
    assert.equal(bossLevel(rank), band.to - 1);
    // Four kinds of creatures, each stronger than the one before of its sort.
    for (let i = 2; i < 4; i++) assert.ok(ENEMIES[id + '.foe' + i].attack > ENEMIES[id + '.foe' + (i - 2)].attack, id + i);
  }
});

test('each region is stronger than the one before, its keeper above its creatures', () => {
  for (let i = 0; i < REGIONS.length; i++) {
    const id = REGIONS[i].id, boss = ENEMIES[id + '.boss'], foe = ENEMIES[id + '.foe0'];
    assert.ok(boss.hp > foe.hp * 2 && boss.tier > foe.tier, id);
    if (!i) continue;
    const before = ENEMIES[REGIONS[i - 1].id + '.boss'];
    assert.ok(boss.hp > before.hp && boss.attack > before.attack && boss.xp > before.xp, id);
  }
});

test('a flask keeps its worth as a traveller grows', () => {
  const game = createGame();
  game.player.hp = 1;
  assert.equal(potionInfo(game).healing, 18);
  game.player.level = 30;
  assert.ok(potionInfo(game).healing >= stats(game).maxHp * 0.19);
});

test('the blade stays a choice, and a forged one beats the abbey reward', () => {
  for (const region of ALL_REGIONS) {
    const game = createGame();
    Object.assign(game.player, { level: regionBand(region.rank).from + 1, weapon: region.id + '.weapon' });
    const s = stats(game), boss = ENEMIES[region.id + '.boss'];
    assert.ok(s.attack - boss.armor >= 0.4 * (s.magic - boss.ward), region.id);
    assert.ok(ITEMS[region.id + '.weapon'].power > ITEMS.cinderblade.power, region.id);
  }
});

test('a region pays for its forge, and little more', () => {
  for (const region of ALL_REGIONS) {
    const rank = region.rank;
    const quests = ['main', 'memory', 'supplies'].reduce((sum, kind) => sum + QUESTS[region.id + '.' + kind].gold, 0);
    const fights = ['boss', 'foe0', 'foe1'].reduce((sum, id) => sum + ENEMIES[region.id + '.' + id].gold, 0);
    const chests = Object.values(WORLD).filter(a => a.region === region.id && !a.interior && !a.lair)
      .flatMap(a => a.entities).filter(e => e.type === 'chest').reduce((sum, e) => sum + (e.gold || 0), 0);
    const income = quests + fights + chests;
    const forge = RECIPES[region.id + '.weapon'].gold + RECIPES[region.id + '.armor'].gold;
    assert.ok(forge > income * 0.4 && forge < income * 0.75, region.id + ': ' + forge + ' / ' + income);
  }
});

test('flasks and materials cost more as they give more, never below level 10', () => {
  assert.equal(priceAt(18, 1), 18);
  assert.equal(priceAt(18, 10), 18);
  assert.equal(priceAt(18, 30), 108);
});
