import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD } from '../src/world.mjs';

const doors = id => [...WORLD[id].entities, ...(WORLD[id].doors || [])].filter(e => e.to && WORLD[e.to]);

// Going through a door and straight back must work: a whole map, or a gate, in between would trap the traveller.
// The doors inside one place are puzzles, and the doors that lead home are one-way roads: neither counts.
test('where a door leads to another place, the way back is at hand', () => {
  for (const id of Object.keys(WORLD)) for (const door of doors(id)) {
    if (door.to === id || door.tx === undefined || door.id.endsWith('.home')) continue;
    const backs = doors(door.to).filter(back => back.to === id);
    if (!backs.length) continue;
    assert.ok(backs.some(back => Math.abs(back.x - door.tx) <= 12 && Math.abs(back.y - door.ty) <= 12),
      `${door.id} : on arrive en ${door.tx},${door.ty}, le retour est en ${backs.map(back => back.x + ',' + back.y).join(' ou ')}`);
  }
});

test('one can walk from where a town opens on its land straight back to it', () => {
  for (const id of Object.keys(WORLD).filter(one => one.endsWith('.town'))) {
    const wild = id.replace(/town$/, 'wild');
    for (const out of doors(id).filter(door => door.to === wild)) {
      const area = WORLD[wild], solid = new Set(area.entities.filter(e => e.type !== 'door' && e.to !== id).map(e => e.x + ',' + e.y));
      const backs = doors(wild).filter(back => back.to === id), seen = new Set([out.tx + ',' + out.ty]), queue = [[out.tx, out.ty, 0]];
      let found = false;
      for (const [x, y, far] of queue) {
        if (backs.some(back => Math.max(Math.abs(back.x - x), Math.abs(back.y - y)) <= 1)) { found = true; break; }
        if (far < 40) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const a = x + dx, b = y + dy, key = a + ',' + b;
          if (!seen.has(key) && area.blocked[b]?.[a] === false && !solid.has(key)) { seen.add(key); queue.push([a, b, far + 1]); }
        }
      }
      assert.ok(found, `${wild} : pas de retour à pied depuis ${out.tx},${out.ty}`);
    }
  }
});
