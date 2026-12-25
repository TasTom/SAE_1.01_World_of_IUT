import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD } from '../src/world.mjs';
import { eastModels, eastScene } from '../src/gfx/landmarks-east.mjs';
import { regionalAir, airMotes } from '../src/gfx/regional-air.mjs';
import { CLS } from '../src/gfx/materials.mjs';

const ground={heightAt:()=>0}, library={models:new Map()};
const empty={statics:[],lights:[]}, forest=WORLD.forest;
test('Eastern scenery: deterministic meshes fit one packed frame each',()=>{
  const models=eastModels();
  assert.deepEqual(models,eastModels());
  for(const {meta,positions,colors} of Object.values(models)) {
    assert.equal(meta.vertices*3,positions.length);
    assert.equal(meta.vertices*4,colors.length);
    assert.ok(meta.vertices>0 && meta.vertices<9000);
    assert.ok([...meta.min,...meta.max].every(n=>Math.abs(n/meta.quantum)<32767));
    for(let j=3;j<colors.length;j+=4) assert.ok(Object.values(CLS).includes(colors[j]));
  }
});
test('No decoration in classic scenes or other regions, no duplicates on revisit',()=>{
  assert.equal(eastScene(false,forest,ground,library),false);
  assert.equal(eastScene(empty,WORLD.village,ground,library),empty);
  const v=eastScene(empty,forest,ground,library);
  assert.equal(eastScene(v,forest,ground,library),v);
  assert.deepEqual(empty,{statics:[],lights:[]});
});
test('Waterline, quarry and graves respect occupied cells and leave the map untouched',()=>{
  const snapshot=JSON.stringify([forest.blocked,forest.entities,forest.tiles]);
  const {statics}=eastScene(empty,forest,ground,library);
  const named=k=>statics.filter(o=>o.model==='east:'+k);
  assert.equal(named('boat').length,4);
  assert.equal(named('winch').length,1);
  assert.ok(named('pine').length && named('bluff').length);
  assert.equal(named('guardian').length,6);
  for(const o of statics) {
    const x=Math.floor(o.x),z=Math.floor(o.z);
    assert.ok(!forest.entities.some(e=>e.x===x && e.y===z));
    if(o.y<0) {
      assert.ok(forest.blocked[z][x]);
      assert.ok(forest.colors[z][x].startsWith('water'));
    }
  }
  assert.equal(JSON.stringify([forest.blocked,forest.entities,forest.tiles]),snapshot);
});
test('Abbey windows flank the existing rose over blocked walls, not doorways',()=>{
  const rose={model:'vault:abbey:apse',x:27.5,z:5.39};
  const v=eastScene({statics:[rose,{model:'column',x:30,z:30}],lights:[]},WORLD.abbey,ground,library);
  const panels=v.statics.filter(o=>o.model==='east:lancet');
  assert.equal(panels.length,2);
  assert.equal(v.statics[0],rose);
  for(const o of panels) assert.ok(WORLD.abbey.blocked[Math.floor(o.z)][Math.floor(o.x)]);
  assert.ok(v.statics.some(o=>o.model==='east:banner' && o.plant===3));
  assert.ok(v.lights.length>=3);
});
const sample=(x,z,night=1,rain=0)=>regionalAir({biome:'meadow'},forest,[],{x,z},8,night,{rain,cloud:0},null);
test('Reed marsh and ash plain fade in locally without a map-wide tint',()=>{
  assert.equal(sample(92,99).flies,1);
  assert.equal(sample(92,99,0).flies,0);
  assert.equal(sample(92,99,1,1).flies,0);
  assert.equal(sample(20,90).flies,0);
  assert.equal(sample(168,71).ash,1);
  assert.ok(sample(151,71).ash>0 && sample(151,71).ash<1);
  assert.notDeepEqual(sample(113,11).bank,sample(113,60).bank);
});
test('Fireflies and cinders freeze at constant time, always clear the traveller',()=>{
  for(const [x,z] of [[92,99],[168,71]]) {
    const frame=t=>{
      const all=[];
      airMotes(sample(x,z),t,{x,z},7,6,(...p)=>all.push(p));
      return all;
    };
    const pts=frame(8);
    assert.ok(pts.length>0 && pts.length<=84);
    assert.ok(pts.every(p=>Math.hypot(p[0]-x,p[2]-z)>1.42));
    assert.deepEqual(pts,frame(8));
    assert.notDeepEqual(pts,frame(9));
  }
});
