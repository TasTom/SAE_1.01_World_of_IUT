import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { WORLD } from '../src/world.mjs';
import { ModelLibrary } from '../src/gfx/models.mjs';
import { buildScene } from '../src/gfx/world-scene.mjs';
import { hallScene } from '../src/gfx/halls.mjs';
import { regionalHomes, villageEmitters } from '../src/gfx/clairval.mjs';
import { errand, onDuty } from '../src/gfx/ambient-life.mjs';
import { Footfall, scatter } from '../src/gfx/footfall.mjs';
import { CLS } from '../src/gfx/materials.mjs';

const lib=await new ModelLibrary().load(async url=>{
  const data=await readFile(url);
  return {ok:true,json:()=>JSON.parse(data.toString()),arrayBuffer:()=>Uint8Array.from(data).buffer};
});
function checkMesh(key) {
  const {meta,positions,colors}=lib.get(key);
  assert.equal(positions.length,meta.vertices*3,key);
  assert.equal(colors.length,meta.vertices*4,key);
  assert.ok(meta.vertices>0 && [...meta.min,...meta.max].every(n=>Math.abs(n)*6000<32767),key);
}

test('local workshops keep paired thresholds, fit the packed mesh and vent smoke on the stack',()=>{
  const seen=new Set();
  for(const a of Object.values(WORLD)) {
    if(!a.houseLabels?.length || a.id==='village') continue;
    const lots=a.houseLabels.flatMap(h=>[2,6].map(dx=>({x:h.x+dx,z:h.y+1.45,model:'townhouse'})));
    const before=structuredClone(lots), houses=regionalHomes(lots,a,lib);
    assert.deepEqual(lots,before);
    for(const [i,o] of houses.entries()) {
      assert.equal(o.x,lots[i].x);
      assert.equal(o.z,lots[i].z);
      assert.equal(o.scale[1],1.4);
      assert.ok(o.detail.startsWith('province:'+a.region+':'));
      checkMesh(o.detail);
      if(i%2===0) {
        const smoke=villageEmitters([{type:'smoke',x:o.x+.9,y:1,z:o.z-.4}],houses);
        assert.equal(smoke[0].y,o.stack);
        const {positions}=lib.get(o.detail);
        let cap=0;
        for(let n=0;n<positions.length;n+=3)
          if(Math.abs(positions[n]/6000-.9)<.34 && Math.abs(positions[n+2]/6000+.4)<.34)
            cap=Math.max(cap,positions[n+1]/6000*1.4);
        assert.ok(Math.abs(cap-o.stack)<.06,o.detail);
      }
    }
    seen.add(a.region);
  }
  assert.ok(seen.size>=18);
});

test('hall fittings leave base scenes, doors, stateful furniture and collision grids alone',()=>{
  const visited=new Set();
  for(const a of Object.values(WORLD)) {
    if(!a.interior || a.cabin) continue;
    const type=a.id.split('-').at(-1);
    if(visited.has(type)) continue;
    visited.add(type);
    const before=JSON.stringify([a.blocked,a.doors,a.entities]);
    const scene=buildScene(a,lib,{entities:a.entities});
    const prev=JSON.stringify([scene.statics,scene.lights,scene.emitters]);
    const plus=hallScene(scene,a,lib);
    assert.equal(JSON.stringify([a.blocked,a.doors,a.entities]),before);
    assert.equal(JSON.stringify([scene.statics,scene.lights,scene.emitters]),prev);
    assert.ok(plus.lights.length>scene.lights.length,type);
    const extra=plus.statics.slice(scene.statics.length);
    assert.ok(extra.length>0);
    for(const o of extra) checkMesh(o.model);
    if(['forge','auberge'].includes(type)) assert.equal(extra.filter(o=>o.model==='hall:'+type).length,1);
    if(a.home) assert.deepEqual(plus.emitters,scene.emitters);
  }
  assert.ok(visited.size>=7);
});

test('short local errands never enter blocked cells or shift dialogue anchors',()=>{
  let village=0;
  for(const area of Object.values(WORLD)) {
    if(!area.houseLabels?.length && !area.interior) continue;
    const list=[...area.entities,...(area.folk||[])];
    for(const e of list) {
      const route=errand(area,list,e);
      if(!route) continue;
      if(area.id==='village') village++;
      for(let n=1;n<=Math.abs(route);n++) {
        const x=e.x+Math.sign(route)*n;
        assert.equal(area.blocked[e.y][x],false);
        assert.ok(!area.doors?.some(o=>o.x===x && o.y===e.y));
      }
      for(const night of [0,.5,1]) for(let t=0;t<15;t+=.25) {
        const p=onDuty(e,route,t,.62,7,night);
        assert.ok(Math.abs(p.dx)<=Math.abs(route) && Number.isFinite(p.turn));
        assert.equal(onDuty(e,route,t,.62,2,night).dx,0);
      }
    }
  }
  assert.ok(village>=6);
  assert.ok(onDuty({type:'smith'},1,4,0,6,0).dx>onDuty({type:'smith'},1,4,0,6,1).dx);
  assert.ok(onDuty({type:'bard'},1,4,0,6,0).dx<onDuty({type:'bard'},1,4,0,6,1).dx);
});

function trace(surface,kind,n=32,wet=0) {
  const row=x=>[Array(80).fill(x)];
  const a={colors:row(surface),blocked:row(false)};
  const s={plan:row([kind]),ground:{heightAt:()=>0}};
  const f=new Footfall();
  for(let j=0;j<=n;j++) f.advance({x:1+j*8/n,z:.5},j/n,a,s,wet,true);
  return {f,a,s};
}
test('shoe contacts are spaced by distance not FPS and reset on area jumps and pause',()=>{
  const {f,a,s}=trace('snowground',CLS.SNOW);
  const fast=trace('snowground',CLS.SNOW,120).f;
  assert.ok(f.steps.length>=7);
  assert.equal(f.steps.length,fast.steps.length);
  f.steps.forEach((p,i)=>{
    assert.ok(Math.abs(p.x-fast.steps[i].x)<1e-6);
    assert.ok(Math.abs(p.born-fast.steps[i].born)<1e-6);
    if(i) assert.ok((p.z-.5)*(f.steps[i-1].z-.5)<0);
  });
  f.advance({x:29,z:.5},1.2,a,s,0,true);
  assert.equal(f.steps.length,0);
  for(let i=0;i<35;i++) f.advance({x:29+i,z:.5},1.3+i*.05,a,s,0,true);
  assert.equal(f.steps.length,12);
  f.advance({x:63,z:.5},3.1,a,s,0,false);
  assert.equal(f.steps.length,0);
});
test('wet land splashes, dry paths dust, grass tosses leaves, dry stone and planks stay clean',()=>{
  for(const [name,kind,wet,splash] of [['wetground',CLS.SOIL,0,true],['cobble',CLS.PAVING,1,true],
    ['grass',CLS.GRASS,0,false],['sand',CLS.SAND,0,false]]) {
    const {f,a,s}=trace(name,kind,60,wet),particles=[];
    assert.ok(f.steps.length>0 && f.steps.every(p=>p.water===splash));
    scatter(f.steps,1,(...point)=>particles.push(point));
    assert.ok(particles.length>0 && particles.every(p=>p.flat().every(Number.isFinite)));
    f.advance({x:9,z:.5},9,a,s,0,true);
    assert.equal(f.steps.length,0);
  }
  for(const [name,kind] of [['cobble',CLS.PAVING],['wood',CLS.WOOD],['ice',CLS.SNOW]])
    assert.equal(trace(name,kind).f.steps.length,0);
});
