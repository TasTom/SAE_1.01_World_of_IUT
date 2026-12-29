import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD, walkable } from '../src/world.mjs';
import { wildlife } from '../src/gfx/wildlife.mjs';
import * as life from '../src/gfx/ambient-life.mjs';
import { buildScene } from '../src/gfx/world-scene.mjs';
import { vaultScene } from '../src/gfx/vaults.mjs';
import { createGame, interact, closeDialog } from '../src/engine.mjs';
import { encode, decode } from '../src/save.mjs';

const town = WORLD.village;
test('streets survive old town painting and distant doors round-trip through a save',()=>{
  assert.equal(town.colors[46][30],'cobble');
  assert.equal(town.colors[44][55],'wood');
  assert.equal(town.colors[60][55],'water');
  for(const h of town.houseLabels.slice(4)){
    const g=createGame();closeDialog(g);
    Object.assign(g,{x:h.x+2,y:h.y+3});
    const restored=decode(encode(g)).game;
    assert.equal(interact(restored),true);
    assert.equal(restored.area,'in-village-'+h.court.slug);
    assert.equal(interact(restored),true);
    assert.deepEqual([restored.area,restored.x,restored.y],['village',h.x+4,h.y+3]);
  }
});
test('market stalls reserve real footprints; a waylight identifies the exit of the first vault',()=>{
  assert.equal(town.stalls.length,6);
  for(const {x,z} of town.stalls) for(let i=x-1;i<=x+1;i++) assert.equal(town.blocked[z][i],true);
  const lib={models:new Map(),size:()=>[1,1,1],get(k){return this.models.get(k)}};
  const a=WORLD['fen.lair'];
  const v=vaultScene(buildScene(a,lib,{entities:a.entities}),a,lib,a.entities);
  assert.ok(v.statics.some(s=>s.model.endsWith(':waylight')));
});
test('field sentries brace at close range, never lunge or slide when paused',()=>{
  assert.deepEqual(life.sentry(3,2,false),{walk:0,hit:0,turn:0});
  assert.equal(life.sentry(3,9,true).hit,0);
  const frames=Array.from({length:100},(_,i)=>life.sentry(i/10,2,true));
  assert.ok(frames.some(p=>p.hit<-.15));
  assert.ok(frames.every(p=>p.hit<=0 && p.turn===0 && p.walk===0));
});
test('Clairval: every district and return pavement connects to the old fire', () => {
  assert.deepEqual([town.width,town.height],[140,100]);
  assert.equal(town.houseLabels.length, 16);
  const queue=[[31,19]], seen=new Set(['31,19']);
  for(const [x,y] of queue) for(const [a,b] of [[x+1,y],[x-1,y],[x,y-1],[x,y+1]]) {
    const key=a+','+b;
    if (!seen.has(key) && walkable('village',a,b)) { seen.add(key); queue.push([a,b]); }
  }
  for (const e of [...town.doors,...town.entities,...town.folk]) assert.ok(seen.has(e.x+','+e.y),e.id);
  const halls=new Set();
  for(const h of town.houseLabels.slice(4)) {
    const door=town.doors.find(d=>d.x===h.x+2 && d.y===h.y+3);
    const hall=WORLD[door.to];
    assert.ok(hall.entities.some(e=>e.type==='keeper'));
    assert.ok(seen.has(hall.doors[0].tx+','+hall.doors[0].ty));
    halls.add(hall.id);
  }
  assert.equal(halls.size,12);
});

test('Clairval: wildlife nests off the roads in both banks',()=>{
  const homes=wildlife(town,null)?.homes || [];
  for(const kind of ['hare','jay','stag']) assert.ok(homes.some(h=>h.kind===kind),kind);
  for(const h of homes) assert.equal(town.colors[Math.floor(h.z)][Math.floor(h.x)],'grass');
});
