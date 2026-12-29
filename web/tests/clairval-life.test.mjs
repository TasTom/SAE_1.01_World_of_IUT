import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD,walkable } from '../src/world.mjs';
import { createGame,closeDialog } from '../src/engine.mjs';
import { validateState } from '../src/save.mjs';
import { onDuty } from '../src/gfx/ambient-life.mjs';
import * as districts from '../src/clairval-districts.mjs';
import * as fauna from '../src/gfx/wildlife.mjs';
import { wildlifeModels } from '../src/gfx/wildlife-models.mjs';
const town=WORLD.village;

test('market furniture has solid, non-overlapping bases, not on a door or a resident',()=>{
  const cells=new Set();
  assert.equal(town.fixtures.filter(f=>f.kind==='fontaine').length,1);
  for(const {x,y,w,h} of town.fixtures) for(let i=x;i<x+w;i++) for(let j=y;j<y+h;j++){
    assert.ok(town.blocked[j][i]);
    assert.ok(!cells.has(i+','+j));
    cells.add(i+','+j);
    assert.ok(![...town.folk,...town.entities,...town.doors].some(e=>e.x===i&&e.y===j));
  }
});
test('legacy positions on new fixtures step aside, unrelated invalid saves remain invalid',()=>{
  const g=createGame();closeDialog(g);
  g.x=30.13;g.y=44;g.campaign.checkpoint={area:'village',x:30,y:44};
  const loaded=validateState(g);
  assert.notEqual(loaded.y,44);
  for(const p of [loaded,loaded.campaign.checkpoint]) assert.ok(walkable(p.area,p.x,p.y));
  assert.throws(()=>validateState({...g,x:0,y:0}));
});
test('the deliveries and farm animals travel along clear streets with no diagonal cuts',()=>{
  const kinds=new Set();
  for(const lane of districts.LANES){
    kinds.add(lane.kind);
    let previous;
    for(let n=0;n<1600;n++){
      const p=districts.lanePose(lane,n/10);
      assert.ok(walkable('village',Math.floor(p.x),Math.floor(p.z)),lane.kind+' '+p.x+','+p.z);
      if(previous) assert.ok(Math.hypot(p.x-previous.x,p.z-previous.z)<.35);
      previous=p;
    }
  }
  for(const k of ['dog','cat','hen','horse','porter']) assert.ok(kinds.has(k));
});
test('twelve new interiors have distinct workstations and hand gestures that stop at greeting distance',()=>{
  const rooms=town.houseLabels.slice(4).map(h=>WORLD['in-village-'+h.court.slug]);
  assert.equal(new Set(rooms.map(a=>a.station?.kind)).size,12);
  const beats=new Set();
  for(const a of rooms){
    const keeper=a.entities.find(e=>e.type==='keeper');
    assert.equal(keeper.craft,a.station.kind);
    const pose=t=>onDuty(keeper,0,t,.27,8,0).pose;
    beats.add(JSON.stringify([pose(.2),pose(1.1)]));
    assert.notDeepEqual(pose(.2),pose(1.1));
    assert.equal(onDuty(keeper,1,1,.27,2,0).dx,0);
  }
  assert.equal(beats.size,12);
});
test('farm animals have grounded limbs, moving heads and shared packed meshes',()=>{
  const lib=wildlifeModels();
  for(const species of ['horse','cat','dog','hen']){
    const lane=districts.LANES.find(l=>l.kind===species);
    const parts=t=>fauna.farmPose(lane,t,0,1);
    const frame=parts(1);
    assert.ok(frame.every(p=>lib[p.model]&&[p.x,p.y,p.z,p.yaw].every(Number.isFinite)));
    assert.equal(frame.filter(p=>p.model.endsWith('Foot')).length,species==='hen'?2:4);
    assert.notDeepEqual(frame,parts(1.31));
    assert.deepEqual(frame,parts(1));
  }
});
