import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD } from '../src/world.mjs';
import { CLS } from '../src/gfx/materials.mjs';
import { atlasModels, driftingLetter, stoppedHands } from '../src/gfx/atlas-realms.mjs';
import { horizonScene } from '../src/gfx/horizons.mjs';
import { regionalAir, airMotes } from '../src/gfx/regional-air.mjs';
const lib={models:new Map()},ground={heightAt:()=>0};
const plain={statics:[],lights:[],emitters:[]};
const draw=(id,entities=[],base=plain)=>horizonScene(base,WORLD[id+'.wild'],ground,lib,entities);
test('Atlas meshes: deterministic quantization, triangles and ASCII material tags',()=>{
  const m=atlasModels(),tags=new Set(Object.values(CLS));
  assert.deepEqual(m,atlasModels());
  assert.equal(Object.keys(m).length,24);
  for(const {meta,positions,colors} of Object.values(m)) {
    assert.ok(meta.vertices>0 && meta.vertices<10000 && meta.vertices%3===0);
    assert.ok([...meta.min,...meta.max].every(n=>Math.abs(n/meta.quantum)<32767));
    assert.equal(positions.length,3*meta.vertices);
    assert.equal(colors.length,4*meta.vertices);
    for(let i=3;i<colors.length;i+=4) assert.ok(tags.has(colors[i]));
  }
});
for(const [id,zone,types,model] of [
  ['reef',13,['mast','ribs','shell','pink','teal','violet','orange'],'conch'],
  ['hour',14,['clock','lantern'],'clocktower'],
  ['quilt',15,['spool0','needle0','button'],'needle'],
  ['ink',16,['quill','parchment','pot','A','K','V'],'inkwell']
]) {
  test(id+': preserve scene, impassable geometry and interactions',()=>{
    const a=WORLD[id+'.wild'],before=JSON.stringify([a.blocked,a.flora,a.entities,a.colors]);
    const view=draw(id);
    assert.equal(view.horizon.zone,zone);
    assert.equal(draw(id,[],view),view);
    assert.ok(view.statics.length<140);
    for(const t of types) assert.ok(view.statics.some(o=>o.model==='atlas:'+t),t);
    for(const o of view.statics) {
      assert.ok(lib.models.has(o.model));
      assert.ok([o.x,o.y,o.z,o.scale,o.yaw].every(Number.isFinite));
      const x=Math.floor(o.x),z=Math.floor(o.z);
      assert.ok(a.blocked[z][x]);
      assert.ok(!a.entities.some(e=>e.x===x && e.y===z));
    }
    assert.deepEqual(plain,{statics:[],lights:[],emitters:[]});
    assert.equal(before,JSON.stringify([a.blocked,a.flora,a.entities,a.colors]));
    assert.equal(draw(id,[],false),false);
    assert.equal(horizonScene(plain,{...a,overview:true},ground,lib),plain);
    for(const s of ['.town','.lair']) assert.equal(horizonScene(plain,WORLD[id+s],ground,lib),plain);
  });
  test(id+': reserving the edge of a monument prevents the entire replacement',()=>{
    const f=WORLD[id+'.wild'].flora.find(o=>o.model===model),[x,y]=f.cells[0];
    const busy=draw(id,[{x,y}]);
    const anchor=f.z-(id==='hour'?1.42:0);
    assert.ok(draw(id).statics.some(o=>o.x===f.x && o.z===anchor));
    assert.ok(!busy.statics.some(o=>o.x===f.x && o.z===anchor));
    if(id==='ink') assert.ok(!busy.statics.some(o=>o.x===f.x && o.z===f.z+.32));
    if(id==='reef') assert.equal(busy.lights.length,draw(id).lights.length-1);
  });
}
test('Hour: exactly ten past four, rain positions do not advance with the clock',()=>{
  assert.equal(Math.round(stoppedHands[0]*360/Math.PI),250);
  assert.equal(Math.round(stoppedHands[1]*360/Math.PI),120);
  const grove=draw('hour'),camera={x:104.5,z:56.5},area=WORLD['hour.wild'];
  const air=regionalAir({biome:'city',grove},area,grove.statics,camera,8,0,{cloud:0,rain:0},null);
  const drops=t=>{const p=[];airMotes(air,t,camera,7,6,(...q)=>p.push(q));return p};
  assert.ok(drops(8).length>0 && drops(8).length<=304);
  assert.deepEqual(drops(8),drops(180));
  assert.ok(drops(8).every(p=>Math.hypot(p[0]-camera.x,p[2]-camera.z)>=1.5));
});
test('Ink: each pot has three letters, no mutation or drift in pause',()=>{
  const view=draw('ink'),letters=view.statics.filter(o=>o.letterPhase!==undefined);
  assert.equal(letters.length,3*view.statics.filter(o=>o.model==='atlas:pot').length);
  const a=letters[0],before={...a},p=driftingLetter(a,8.5);
  assert.notDeepEqual(p,driftingLetter(a,9.3));
  assert.deepEqual(p,driftingLetter(a,8.5));
  assert.deepEqual(a,before);
});
test('Clock: old dial is retired without deleting an adjacent scene prop',()=>{
  const dial={model:'block',x:104.5,z:56.3},near={model:'block',x:105.5,z:56.3};
  const view=draw('hour',[],{...plain,statics:[dial,near]});
  assert.ok(view.statics.includes(near));
  assert.ok(!view.statics.includes(dial));
});
