import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { turnTo } from '../src/gfx/fauna.mjs';
import { FACED, spin, swung } from '../src/gfx/oddities.mjs';
import { STRAYS } from '../src/strays.mjs';
import { ZONE_REGIONS } from '../src/regions/index.mjs';
import { SPECIES, speciesOf } from '../src/gfx/species.mjs';
import { alive, LIVING } from '../src/gfx/beasts.mjs';
import { ELITE_IDS, eliteLook, foeLook, partLook, shadowLook, strayLook } from '../src/gfx/actors.mjs';
import { ModelLibrary } from '../src/gfx/models.mjs';
import { EXTRA_IDS } from '../src/gfx/people.mjs';
import { LOOKED } from '../src/gfx/outfits.mjs';
import { upright, UPRIGHT } from '../src/gfx/game-view.mjs';
import { striking } from '../src/gfx/stage-view.mjs';
import { ENEMIES, WORLD } from '../src/world.mjs';
import { BESTIARY, blowsOf, chapterAt, faceOf, homeOf } from '../src/bestiary.mjs';
import { framed, plateSpan } from '../src/gfx/plates.mjs';

const library = await new ModelLibrary().load(async url => { const data = await readFile(url); return { ok: true, json: async () => JSON.parse(data), arrayBuffer: async () => data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength), text: async () => String(data) }; });
const moments = [{ t: 0 }, { t: 3.7 }, { t: 41.3 }, { t: 2, hit: -0.4 }, { t: 2, hit: 0.5 }, { t: 2, hit: 1 }];
const DRESSED = ZONE_REGIONS.flatMap(({ story: { id }, look, lair, lair2 }) => [...(look?.boss?.body ? [[id + '.boss', look.boss]] : []), ...(look?.foes || []).map((foe, i) => [id + '.foe' + i, foe]), ...[[lair, 'lair'], [lair2, 'lair2']].flatMap(([one, part]) => (one ? [[`${id}.${part}.warden`, one.warden.look], [`${id}.${part}.boss`, one.boss.look]] : []))]);
const LOOKS = [...new Map([...STRAYS.map(one => [one.id, one.look]), ...DRESSED, ...Object.entries(SPECIES)]).entries()].filter(([, look]) => look.body);

test('every creature stands on solids that exist, in every pose', () => {
  for (const [id, enemy] of Object.entries(ENEMIES)) {
    const look = foeLook(library, enemy, id);
    assert.ok(look.parts.length && look.tall > 0, id);
    for (const pose of look.live ? moments : [{ t: 0 }]) for (const part of alive(look, pose)) {
      assert.ok(library.get(part.model), `${id}: ${part.model}`);
      assert.ok([part.dx || 0, part.y || 0, part.dz || 0, ...[part.scale].flat(), ...(part.tint || []), ...(part.turn || [])].every(Number.isFinite), `${id}: ${part.model}`);
    }
  }
});

test('a wild creature is no longer a repainted wolf, bat or skeleton', () => {
  for (const [id, enemy] of Object.entries(ENEMIES)) for (const part of foeLook(library, enemy, id).parts) assert.ok(!['wolf', 'bat', 'skeleton', 'dragon'].includes(part.model), id);
});

test('those of one country never share a silhouette with those of another', () => {
  const seen = new Map();
  for (const [id, enemy] of Object.entries(ENEMIES)) {
    if (!/^(?!court)[a-z]+\.foe\d$|^wolf$|^shade$|^watcher$/.test(id)) continue;
    const { parts } = foeLook(library, enemy, id), shape = parts.map(p => p.model + [p.scale].flat().map(v => v.toFixed(2))).join() + (parts[0].palette ? [...parts[0].palette].map(v => v.toFixed(2)) : '');
    assert.ok(!seen.has(shape), `${id} is ${seen.get(shape)}`); seen.set(shape, id);
  }
  assert.ok(seen.size > 30);
});

test('a beast moves without ever jumping, and keeps the same pieces from one instant to the next', () => {
  for (const [id, look] of LOOKS) for (const hit of [0, 0.3]) for (const t of [0.4, 7.1, 33]) {
    const [a, b] = [t, t + 1 / 60].map(at => LIVING[look.body](look.tint, look.glow, { t: at, hit }, look));
    assert.equal(a.length, b.length, id);
    a.forEach((part, i) => { assert.equal(part.model, b[i].model, id); assert.ok(Math.hypot(part.dx - b[i].dx, part.y - b[i].y, part.dz - b[i].dz) < 0.03, `${id}: ${part.model} jumps`); });
  }
  for (const [id, look] of LOOKS) { const [a, b] = [0, 1].map(hit => LIVING[look.body](look.tint, look.glow, { t: 2, hit }, look)); assert.ok(a.some((part, i) => Math.hypot(part.dx - b[i].dx, part.y - b[i].y, part.dz - b[i].dz) > 0.05), id + ' strikes'); }
});

test('nothing sinks into the ground nor leaves the creature', () => {
  for (const [id, look] of LOOKS) for (const pose of moments) for (const part of LIVING[look.body](look.tint, look.glow, pose, look)) {
    if (part.model === 'disc') continue; // flat, whatever its height says
    const top = part.turn ? part.turn[4] * part.scale[1] : part.scale[1];
    assert.ok(Math.min(part.y, part.y + top) > -0.12, `${id}: ${part.model} ${part.y.toFixed(2)} under the ground`);
    assert.ok(Math.hypot(part.dx, part.dz) < 1.35 && part.y + top < 1.45, `${id}: ${part.model} too far`);
  }
});

test('a limb points where it is told, and stretches with the figure', () => {
  for (const up of [[0, 1, 0], [1, 0, 0], [0, 0, 1], [1, 2, -3], [0, -1, 0]]) {
    const turn = turnTo(up), l = Math.hypot(...up);
    up.forEach((v, i) => assert.ok(Math.abs(turn[3 + i] - v / l) < 1e-9));
    for (const a of [0, 3, 6]) assert.ok(Math.abs(Math.hypot(...turn.slice(a, a + 3)) - 1) < 1e-9);
  }
  const part = upright({ scale: [1, 2, 3], turn: turnTo([1, 0, 0]) });
  assert.deepEqual(part.scale, [1, 2, 3]); assert.ok(Math.abs(part.turn[4]) < 1e-9);
  assert.ok(Math.abs(upright({ scale: [1, 1, 1], turn: turnTo([0, 1, 0]) }).turn[4] - UPRIGHT) < 1e-9);
});

test('people of the wild wear what exists, and the depths wear the country above', () => {
  for (const [id, look] of Object.entries(SPECIES)) if (look.human) {
    for (const extra of look.human.extras) assert.ok(EXTRA_IDS.includes(extra), `${id}: ${extra}`);
    if (look.human.arm) assert.ok(LOOKED.weapon[look.human.arm], id); if (look.human.armor) assert.ok(LOOKED.armor[look.human.armor], id);
    assert.equal(look.human.colors.length, 8, id);
  }
  assert.equal(speciesOf('peaks.delve2').body, 'spider');
  assert.deepEqual(speciesOf('ash.delve3').wears, ['chains']);
  assert.ok(speciesOf('ash.delve3').tall > speciesOf('ash.delve1').tall);
  assert.equal(speciesOf('nobody'), null);
  assert.ok(strayLook(library, 'bete.dernier', true).tall < 1.5);
});

test('an elite is taller and circled, a reflection and a rank keep the living body', () => {
  const plain = foeLook(library, ENEMIES['peaks.foe0'], 'peaks.foe0');
  assert.equal(eliteLook(plain, null), plain);
  for (const id of ELITE_IDS) for (const kind of ['peaks.foe0', 'watcher']) {
    const before = foeLook(library, ENEMIES[kind], kind), look = eliteLook(before, id);
    assert.ok(look.tall > before.tall && look.parts.length === before.parts.length + 5 && look.light, id);
    assert.ok(look.live({ t: 3 }).every(p => [p.dx || 0, p.y || 0, p.dz || 0, ...[p.scale].flat()].every(Number.isFinite)));
  }
  const healer = partLook(library, plain, 'healer');
  assert.ok(healer.live({ t: 2 }).length > plain.parts.length && healer.tall < plain.tall);
  const like = Object.entries(ENEMIES).find(([, e]) => SPECIES[e.like]?.body);
  assert.ok(like, 'the Court reflects at least one beast');
  assert.ok(foeLook(library, like[1], like[0]).live, like[0]);
});

test('a blow is drawn back, lands, and comes to rest', () => {
  assert.equal(striking(-1), 0); assert.equal(striking(5), 0);
  assert.ok(Math.abs(striking(0.125) + 0.4) < 0.01); assert.ok(striking(0.275) > 0.98);
  let before = 0; for (let t = 0; t < 0.8; t += 1 / 120) { const now = striking(t); assert.ok(Math.abs(now - before) < 0.13); before = now; }
});

test('no body is left standing still: each one is worn, and each one moves', () => {
  const worn = new Set([...LOOKS.map(([, look]) => look.body), ...Object.values(ENEMIES).map(enemy => enemy.body)]);
  for (const body of Object.keys(LIVING)) assert.ok(worn.has(body), body + ' has nobody');
  for (const [id, look] of LOOKS) {
    const [a, b] = [1, 2.3].map(t => LIVING[look.body](look.tint, look.glow, { t }, look));
    // More than breathing: some of it turns or travels on its own.
    const steps = a.map((part, i) => Math.hypot(part.dx - b[i].dx, part.y - b[i].y, part.dz - b[i].dz) + (part.turn ? Math.hypot(...part.turn.map((v, j) => v - (b[i].turn?.[j] ?? v))) * 0.1 : 0));
    assert.ok(Math.max(...steps) - Math.min(...steps) > 0.012, `${id} moves all of a piece`);
  }
  for (const body of FACED) assert.ok(LIVING[body], body);
});

test('a hinge turns a whole solid without stretching it', () => {
  const parts = [{ dx: 0, y: 1, dz: 0, scale: [1, 1, 1] }, { dx: 0.5, y: 2, dz: 0.3, scale: [1, 2, 1], turn: turnTo([1, 1, 0]) }], far = ([a, b]) => Math.hypot(a.dx - b.dx, a.y - b.y, a.dz - b.dz), pivot = [0.2, 0.4, 0];
  const now = swung(parts, pivot, [0.4, -0.9, 0.2]); assert.ok(Math.abs(far(now) - far(parts)) < 1e-9);
  const edge = swung([{ dx: 0.2, y: 0.4, dz: 0, scale: [1, 1, 1] }], pivot, [1, 2, 3])[0]; assert.ok(Math.hypot(edge.dx - 0.2, edge.y - 0.4, edge.dz) < 1e-9);
  // To nod is to bow toward the south, where everybody looks.
  assert.ok(swung([parts[0]], [0, 0, 0], [0.3, 0, 0])[0].dz > 0.2);
  for (const turn of [spin(0.4, -0.9, 0.2), now[1].turn]) for (const a of [0, 3, 6]) assert.ok(Math.abs(Math.hypot(...turn.slice(a, a + 3)) - 1) < 1e-9);
});

test('every page of the bestiary has a face, a home and blows with a name', () => {
  for (const id of Object.keys(BESTIARY)) {
    const face = faceOf(id), look = foeLook(library, ENEMIES[face], face);
    assert.ok(look.parts.length && plateSpan(look) > 0, id);
    assert.ok(WORLD[homeOf(id)], `${id}: ${homeOf(id)}`);
    const blows = blowsOf(id); assert.ok(blows.length && blows.every(([name, plan]) => name && plan), id);
  }
  const chapters = new Set(Object.values(BESTIARY).map(entry => entry.region));
  for (const area of [...Object.keys(WORLD), 'rift-1']) assert.ok(chapters.has(chapterAt(area)), area);
  assert.equal(chapterAt('in-fen-atelier'), 'Les Marches noyées'); assert.equal(chapterAt('isle.ice'), 'Les Dents de givre');
});

test('a creature not met yet shows its shape and nothing of its colours', () => {
  const looks = [...Object.entries(ENEMIES).map(([id, enemy]) => [id, foeLook(library, enemy, id)]), ...STRAYS.map(one => [one.id, strayLook(library, one.id)])];
  for (const [id, look] of looks) {
    const shadow = shadowLook(look), before = alive(look, { t: 1 }), after = alive(shadow, { t: 1 });
    assert.equal(after.length, before.length, id); assert.equal(shadow.light, undefined, id);
    assert.equal(new Set(after.map(part => part.tint.join())).size, 1, id);
    assert.ok(after.every((part, i) => !part.flat && part.model === before[i].model && part.y === before[i].y), id);
    if (look.parts[0].palette) assert.notDeepEqual([...after[0].palette], [...before[0].palette], id);
  }
});

test('a plate is framed on what is drawn, and keeps its margin', () => {
  const size = 100, data = new Uint8Array(size * size * 4), wide = { x: 0, y: 1, span: 10 };
  assert.deepEqual(framed(wide, data, size), wide);
  for (let y = 10; y < 30; y++) for (let x = 60; x < 100; x++) data.fill(200, (y * size + x) * 4, (y * size + x) * 4 + 3);
  const view = framed(wide, data, size);
  assert.ok(Math.abs(view.x - 3) < 1e-9 && view.y > 3.9 && view.y < 4.2);
  assert.ok(view.span > 4.4 && view.span < 5);
});
