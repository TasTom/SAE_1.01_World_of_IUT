import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD } from '../src/world.mjs';
import { CLS } from '../src/gfx/materials.mjs';
import { buildScene } from '../src/gfx/world-scene.mjs';
import { horizonScene } from '../src/gfx/horizons.mjs';
import { regionalAir } from '../src/gfx/regional-air.mjs';
import { plantScene } from '../src/gfx/vegetation.mjs';

const maps=['mimic','lune','cache','quai'];
const terrain={heightAt:()=>0};
const blank={statics:[],lights:[]};
const library=()=>({models:new Map(),get(name){return this.models.get(name)},size:()=>[1,1,1]});
function models(){
  const lib=library();
  for(const id of maps)horizonScene(blank,WORLD[id+'.wild'],terrain,lib);
  return lib.models;
}
test('Dream landmarks: deterministic, finite meshes within packed storage',()=>{
  const all=models();
  assert.equal(all.size,34);
  assert.deepEqual(all,models());
  const tags=new Set(Object.values(CLS));
  for(const [name,{meta,positions,colors}] of all.entries()){
    assert.ok([...meta.min,...meta.max].every(n=>Math.abs(n/meta.quantum)<32767),name+' overflow');
    assert.ok(meta.vertices>0 && meta.vertices<13000 && meta.vertices%3===0,name+' verts '+meta.vertices);
    assert.equal(positions.length,meta.vertices*3);
    assert.equal(colors.length,meta.vertices*4);
    for(let i=3;i<colors.length;i+=4)assert.ok(tags.has(colors[i]),name+' bad tag '+colors[i]);
  }
});
for(const [i,id] of maps.entries())test(id+': only owned primitives change; keep roads, actors and classic lights',()=>{
  const area=WORLD[id+'.wild'],lib=library();
  const state=JSON.stringify([area.entities,area.blocked,area.flora]);
  const orig=buildScene(area,lib,{regionTheme:id});
  const base=plantScene(orig,area,area.entities,lib);
  const prop=area.flora.find(o=>o.model===['petalmill','crescent','blanketfort','carriage'][i]);
  const before=orig.statics.filter(o=>o.propOrigin===prop);
  assert.ok(before.length>1);
  const next=horizonScene(base,area,orig.ground,lib);
  assert.equal(next.horizon.zone,19+i);
  assert.ok(next.statics.some(o=>o.x===prop.x&&o.z===prop.z&&o.model==='dream:'+prop.model));
  assert.ok(!next.statics.some(o=>o.propOrigin===prop));
  assert.ok(!next.lights.some(o=>o.propOrigin===prop));
  assert.deepEqual(orig.statics.filter(o=>o.propOrigin===prop),before);
  const [x,y]=prop.cells[0];
  const reserved=horizonScene(base,area,orig.ground,lib,[{x,y}]);
  assert.ok(reserved.statics.some(o=>o.propOrigin===prop));
  assert.equal(horizonScene(next,area,orig.ground,lib),next);
  assert.equal(horizonScene(blank,WORLD[id+'.town'],terrain,lib),blank);
  const air=regionalAir({...orig,grove:next},area,next.statics,prop,3,1,{cloud:0,rain:0},null);
  assert.ok(air.sites.length>0&&air.sites.length<=8);
  assert.equal(JSON.stringify([area.entities,area.blocked,area.flora]),state);
  if(id==='lune'){
    assert.equal(orig.sunless,'stars');
    assert.ok(next.statics.some(o=>o.orbit));
  }
  if(id==='mimic'){
    assert.equal(next.statics.filter(o=>o.turning).length,3);
    for(const m of ['nostairs','wrongmoon'])assert.ok(next.statics.some(o=>o.model==='dream:'+m),m);
  }
  if(id==='lune'){
    assert.equal(orig.sunless,'stars');
    assert.ok(next.statics.some(o=>o.orbit));
    for(const m of ['skyladder','starnet','skyslab','dancelamp'])assert.ok(next.statics.some(o=>o.model==='dream:'+m),m);
  }
  if(id==='cache'){
    for(const m of ['cartons','sheetline','searchlamp','keytree','giftpile'])assert.ok(next.statics.some(o=>o.model==='dream:'+m),m);
  }
  if(id==='quai'){
    assert.equal(next.statics.filter(o=>o.model==='dream:shunter').length,1);
    assert.equal(next.statics.filter(o=>o.model==='dream:tender').length,1);
    for(const m of ['bufferstop','awning','watertower','hankyline','luggage'])assert.ok(next.statics.some(o=>o.model==='dream:'+m),m);
    const rails=s=>s.statics.filter(o=>o.propOrigin?.model==='track');
    assert.ok(rails(base).length>0);
    assert.deepEqual(rails(next),rails(base));
  }
});
