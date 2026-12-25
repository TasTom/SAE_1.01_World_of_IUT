// Everything a tale brings has a body, in every state it can be in: nothing may stop the drawing of a place.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, ENEMIES } from '../src/world.mjs';
import { createGame, closeDialog } from '../src/engine.mjs';
import { ZONE_REGIONS } from '../src/regions/index.mjs';
import { entityLook } from '../src/gfx/actors.mjs';
import { ModelLibrary } from '../src/gfx/models.mjs';
import { ORDEALS } from '../src/ordeals/index.mjs';

test('what a tale brings can be drawn', () => {
  const library = new ModelLibrary(), fresh = createGame(), told = createGame(); closeDialog(fresh); closeDialog(told);
  for (const { story, tale, errands } of ZONE_REGIONS.filter(region => region.tale)) {
    const area = WORLD[story.id + '.wild'], steps = errands.filter(quest => quest.tale), done = steps.flatMap(quest => quest.needs.filter(need => need.event).map(need => need.event));
    told.townQuests.accepted.push(...steps.map(quest => quest.id)); told.townQuests.events.push(...done); told.area = fresh.area = area.id;
    for (const game of [fresh, told]) for (const e of area.entities.filter(one => one.look || one.type === 'townsfolk' || one.type === 'enemy' && one.id.includes('.tale-'))) {
      const look = entityLook(library, e, { game, enemy: ENEMIES[e.enemy] }); assert.ok(look.parts.length && look.tall > 0, tale + ' ' + e.id);
      for (const part of look.live ? look.live({ t: 1 }) : look.parts) assert.ok([part.dx || 0, part.y || 0, part.dz || 0, ...[part.scale].flat(), ...(part.tint || [])].every(Number.isFinite), e.id + ' ' + part.model);
    }
  }
});

test('the act of the Registry can be drawn, in the well and above it', () => {
  const library = new ModelLibrary(), fresh = createGame(), told = createGame(); closeDialog(fresh); closeDialog(told); told.townQuests.trial = { quest: 'act.tale4', state: ORDEALS['act.tale4'].begin() };
  const mine = ['village', 'crossroads', 'in-village-maison', 'act.road'].flatMap(id => [...WORLD[id].entities, ...(WORLD[id].crew || [])].filter(e => /alban|greffier|margelle|village\.fond|ligne$|^act\./.test(e.id)).map(e => [id, e])); assert.ok(mine.length >= 15);
  for (const game of [fresh, told]) for (const [area, e] of mine) { game.area = area; const look = entityLook(library, e, { game, enemy: ENEMIES[e.enemy] }); assert.ok((look.live ? look.live({ t: 1 }) : look.parts).length && look.tall > 0, e.id); }
});
