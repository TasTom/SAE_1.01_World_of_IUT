import test from 'node:test';
import assert from 'node:assert/strict';
import { CRIT, FORMS, GRADES, MODES, TRIALS, breathAt, gradeAt, gradeBeat, gradeBeats, gradeBreath, gradeTrace, markAt, setUp, settle, trialLine, worthOf } from '../src/trials.mjs';
import { ARTS, isSpell } from '../src/techniques.mjs';
import { PATHS } from '../src/paths.mjs';
import { createGame, combatAction, combatEnemy, trialFor, plainBlow, techniqueState } from '../src/engine.mjs';

const fight = ready => {
  const game = createGame(); game.player.level = 60; game.player.hp = 5000; game.player.mana = 9999;
  game.techniques.bought = [...ready]; game.techniques.ready = [...ready]; game.player.skills.blade = 7;
  game.ui = { kind: 'combat', title: 'Essai', entityId: 'forest.none', enemyId: 'wolf', hp: 0, turn: 1, text: [], rest: {} };
  game.ui.hp = combatEnemy(game).hp = combatEnemy(game).hp; return game;
};

test('only spells that strike have a trial, and every way has easy and hard ones', () => {
  for (const [id, { form, hard }] of Object.entries(TRIALS)) {
    const t = ARTS[id]; assert.ok(t && (t.blade || t.ember || t.plant), id); assert.ok(FORMS[form]); assert.ok([1, 2, 3].includes(hard));
    assert.ok(t.rest >= 3, `${id} is not played every turn`); assert.match(trialLine(id), /^Geste (simple|difficile|redoutable) : /);
  }
  for (const path of PATHS) { const mine = Object.keys(TRIALS).filter(id => id.startsWith(path.id + '.')); assert.ok(mine.length >= 3, path.id); assert.ok(new Set(mine.map(id => TRIALS[id].hard)).size > 1); }
  for (const id of ['entaille', 'estoc', 'brandon']) assert.equal(trialLine(id), '');
  assert.deepEqual(new Set(Object.values(TRIALS).map(one => one.form)), new Set(Object.keys(FORMS)));
  assert.ok(Object.keys(TRIALS).some(id => !isSpell(ARTS[id])));
});

test('a better gesture is always worth more, and a harder one more still', () => {
  for (const hard of [1, 2, 3]) {
    const of = GRADES.map(grade => worthOf({ hard }, grade));
    for (let n = 1; n < of.length; n++) assert.ok(of[n].factor > of[n - 1].factor && of[n].chance > of[n - 1].chance);
    assert.deepEqual(worthOf({ hard }, 'ok'), { factor: 1, chance: CRIT.chance }); assert.equal(worthOf({ hard }, 'miss').chance, 0);
    if (hard > 1) { assert.ok(worthOf({ hard }, 'perfect').factor > worthOf({ hard: hard - 1 }, 'perfect').factor); assert.ok(worthOf({ hard }, 'miss').factor < worthOf({ hard: hard - 1 }, 'miss').factor); }
  }
  assert.deepEqual(worthOf(undefined, 'perfect'), { factor: 1, chance: CRIT.chance });
});

test('each trial can be done perfectly, and missed', () => {
  for (const mode of ['full', 'soft']) for (const hard of [1, 2, 3]) for (const seed of [0, 0.3, 0.72, 0.999]) {
    const random = () => (seed + (n += 0.37)) % 1; let n = 0;
    const instant = setUp({ form: 'instant', hard }, mode, random), times = Array.from({ length: 4000 }, (_, i) => i);
    assert.ok(times.some(time => time < instant.limit && gradeAt(instant, markAt(instant, time)) === 'perfect')); assert.equal(gradeAt(instant, 0), 'miss');
    const hold = setUp({ form: 'hold', hard }, mode, random), good = times.filter(time => gradeBreath(hold, time) === 'perfect');
    assert.ok(good.length >= 45, `${hard} ${mode} : ${good.length} ms`); assert.equal(gradeBreath(hold, 0), 'miss'); assert.equal(gradeBreath(hold, hold.fill), 'miss'); assert.equal(breathAt(hold, 99999), 1);
    const trace = setUp({ form: 'trace', hard }, mode, random), done = trace.signs.length;
    assert.ok(!trace.signs.some((one, i) => one === trace.signs[i + 1] && one === trace.signs[i + 2]));
    assert.equal(gradeTrace(trace, { done, errors: 0, spent: trace.limit * 0.5 }), 'perfect'); assert.equal(gradeTrace(trace, { done, errors: 0, spent: trace.limit * 0.9 }), 'good');
    assert.equal(gradeTrace(trace, { done, errors: 2, spent: 100 }), 'ok'); assert.equal(gradeTrace(trace, { done: done - 1, errors: 0, spent: trace.limit }), 'miss');
    const beats = setUp({ form: 'beats', hard }, mode, random);
    for (const [i, at] of beats.beats.entries()) if (i) assert.ok(at - beats.beats[i - 1] > beats.windows[2] * 2, 'Two beats never share a moment');
    assert.equal(gradeBeat(beats, 10), 'perfect'); assert.equal(gradeBeat(beats, -beats.windows[2] - 1), 'miss');
  }
  assert.equal(gradeBeats(['perfect', 'perfect', 'good']), 'perfect'); assert.equal(gradeBeats(['miss', 'miss', 'miss']), 'miss');
  assert.equal(settle('miss', 'soft'), 'ok'); assert.equal(settle('miss', 'full'), 'miss'); assert.deepEqual(Object.keys(MODES), ['full', 'soft', 'off']);
});

test('the soft way is slower and wider', () => {
  for (const form of Object.keys(FORMS)) { const soft = setUp({ form, hard: 3 }, 'soft', () => 0.4), full = setUp({ form, hard: 3 }, 'full', () => 0.4);
    if (soft.zone) assert.ok(soft.zone[0] > full.zone[0]); if (soft.windows) assert.ok(soft.windows[0] > full.windows[0]); if (soft.signs) assert.ok(soft.signs.length < full.signs.length && soft.limit > full.limit); }
});

test('in a fight: the grade and the luck change this blow, and only this one', () => {
  const game = fight(['comptes']); game.ui.hp = 1e6;
  assert.equal(trialFor(game, 'tech:comptes'), TRIALS.comptes); assert.equal(trialFor(game, 'attack'), null); game.ui.rest.comptes = 3; assert.equal(trialFor(game, 'tech:comptes'), null);
  const shot = (choice, how) => { const one = fight(['comptes']); one.ui.hp = 1e6; const said = plainBlow(one, 'attack'), promised = techniqueState(one, 'comptes').damage; combatAction(one, choice, how); return { hit: one.ui.film.main[0], text: one.ui.text[0], next: plainBlow(one, 'attack'), said, promised, film: one.ui.film }; };
  const plain = shot('attack'), lucky = shot('attack', { roll: 0.01 }), unlucky = shot('attack', { roll: 0.06, grade: 'perfect' });
  assert.equal(plain.hit, plain.said); assert.equal(unlucky.hit, plain.hit); assert.ok(Math.abs(lucky.hit - plain.hit * CRIT.force) <= 1); assert.match(lucky.text, /^COUP CRITIQUE !/); assert.ok(lucky.film.critical); assert.equal(lucky.next, plain.next);
  const ok = shot('tech:comptes'), perfect = shot('tech:comptes', { grade: 'perfect' }), miss = shot('tech:comptes', { grade: 'miss', roll: 0 }), both = shot('tech:comptes', { grade: 'perfect', roll: 0.34 });
  assert.equal(ok.hit, ok.promised); assert.ok(Math.abs(perfect.hit - ok.hit * 1.22) <= 1); assert.ok(Math.abs(miss.hit - ok.hit * 0.85) <= 1); assert.ok(Math.abs(both.hit - ok.hit * 1.22 * 1.5) <= 2);
  assert.match(both.text, /^Geste parfait\. COUP CRITIQUE ! L'heure des comptes/); assert.match(miss.text, /^Geste manqué\. L'heure/); assert.doesNotMatch(ok.text, /Geste/);
  const guard = shot('guard', { roll: 0 }); assert.doesNotMatch(guard.text, /CRITIQUE/);
});
