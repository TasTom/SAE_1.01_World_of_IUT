import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD } from '../src/world.mjs';
import { horizonScene } from '../src/gfx/horizons.mjs';
import { upperModels } from '../src/gfx/upper-realms.mjs';
import { regionalAir, airMotes } from '../src/gfx/regional-air.mjs';
import { CLS } from '../src/gfx/materials.mjs';

const origin={statics:[],lights:[],emitters:[]};
const lib={models:new Map()},ground={heightAt:()=>0};
const cache=(id,entities=[])=>horizonScene(origin,WORLD[id+'.wild'],ground,lib,entities);
test('Upper realms: deterministic geometry, material tags and packed coordinates',()=>{
  const meshes=upperModels();
  assert.deepEqual(meshes,upperModels());
  for(const {meta,colors,positions} of Object.values(meshes)) {
    assert.equal(meta.vertices*3,positions.length);
    assert.equal(meta.vertices*4,colors.length);
    assert.ok(meta.vertices>0 && meta.vertices<10000 && meta.vertices%3===0);
    assert.ok([...meta.min,...meta.max].every(v=>Math.abs(v/meta.quantum)<32767));
    for(let i=3;i<colors.length;i+=4) assert.ok(Object.values(CLS).includes(colors[i]));
  }
});
const regions=[
  ['wild',5,['giant','archRoot']],['ash',6,['vent','needles']],
  ['veil',7,['arcade','fall','broken']],['spore',8,['bloom','azure','garden']]
];
for(const [id,zone,types] of regions) test(id+': anchors, cache and map stay independent',()=>{
  const a=WORLD[id+'.wild'],before=JSON.stringify([a.blocked,a.entities,a.flora,a.colors]);
  const v=cache(id);
  assert.equal(v.horizon.zone,zone);
  assert.equal(horizonScene(v,a,ground,lib),v);
  assert.ok(v.statics.length>0 && v.statics.length<150);
  for(const t of types) assert.ok(v.statics.some(o=>o.model==='upper:'+t));
  for(const o of v.statics) {
    const x=Math.floor(o.x),z=Math.floor(o.z);
    assert.ok(a.blocked[z][x]);
    assert.ok(!a.entities.some(e=>e.x===x && e.y===z));
    assert.equal(a.colors[z][x]==='lava',zone===6);
    assert.equal(a.colors[z][x]==='water',zone===7);
    assert.ok(lib.models.has(o.model));
  }
  assert.equal(before,JSON.stringify([a.blocked,a.entities,a.flora,a.colors]));
  assert.deepEqual(origin,{statics:[],lights:[],emitters:[]});
});
test('No accents in classic mode, towns, dungeons or small overviews',()=>{
  for(const [id] of regions) {
    const a=WORLD[id+'.wild'];
    assert.equal(horizonScene(false,a,ground,lib),false);
    assert.equal(horizonScene(origin,a,ground,null),origin);
    assert.equal(horizonScene(origin,{...a,overview:22},ground,lib),origin);
    for(const suffix of ['.town','.lair']) assert.equal(horizonScene(origin,WORLD[id+suffix],ground,lib),origin);
  }
});
test('Waterfalls start on a shelf, blocked by any new contact along with its light',()=>{
  const v=cache('veil'),other=cache('veil',[{x:70,y:62}]);
  for(const e of v.emitters.filter(e=>e.type==='cascade')) {
    assert.ok(v.statics.some(o=>o.model==='upper:arcade' && o.x===e.x && Math.abs(e.z-o.z-1.43)<.001));
    assert.ok(e.y>3);
  }
  assert.equal(v.emitters.length-other.emitters.length,1);
  assert.equal(v.lights.length-other.lights.length,1);
  assert.ok(!other.statics.some(o=>o.x===70.5 && o.z===62.5));
});
test('Embers originate at a lava rim, spores at a luminous cap, no time drift in pause',()=>{
  for(const [id,biome,x,z] of [['ash','volcanic',113.5,57.5],['spore','fungal',23.5,89.5]]) {
    const area=WORLD[id+'.wild'],grove=cache(id),camera={x,z};
    const air=regionalAir({biome,grove},area,grove.statics,camera,8.2,0,{rain:0,cloud:0},null);
    assert.ok(air.sites.length>0 && air.sites.length<=8);
    const sample=t=>{
      const pts=[];
      airMotes(air,t,camera,8,6,(...p)=>{if(p[4]===CLS.EMISSIVE) pts.push(p)});
      return pts;
    };
    const points=sample(8.2);
    assert.ok(points.length>0 && points.length<=272);
    assert.ok(points.every(p=>Math.hypot(p[0]-x,p[2]-z)>=1.54));
    assert.deepEqual(points,sample(8.2));
    assert.notDeepEqual(points,sample(9.3));
  }
});
