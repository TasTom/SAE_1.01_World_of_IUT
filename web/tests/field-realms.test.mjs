import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD } from '../src/world.mjs';
import { horizonScene } from '../src/gfx/horizons.mjs';
import { fieldModels } from '../src/gfx/field-realms.mjs';
import { regionalAir,airMotes } from '../src/gfx/regional-air.mjs';
import { CLS } from '../src/gfx/materials.mjs';
const lib={models:new Map()},ground={heightAt:()=>0};
const original={statics:[],lights:[],emitters:[]};
const render=(id,entities=[],base=original)=>horizonScene(base,WORLD[id+'.wild'],ground,lib,entities);
test('Field sculpts stay within static buffer limits and use existing ramps',()=>{
  const meshes=fieldModels();
  assert.equal(Object.keys(meshes).length,12);
  assert.deepEqual(meshes,fieldModels());
  const allowed=new Set(Object.values(CLS));
  for(const {meta,positions,colors} of Object.values(meshes)) {
    assert.ok(meta.vertices>0 && meta.vertices<10000 && meta.vertices%3===0);
    assert.equal(meta.vertices*3,positions.length);
    assert.equal(meta.vertices*4,colors.length);
    assert.ok([...meta.min,...meta.max].every(n=>Math.abs(n/meta.quantum)<32767));
    for(let i=3;i<colors.length;i+=4) assert.ok(allowed.has(colors[i]));
  }
});
const regions=[
  ['moor',9,['stone','tor','heathPatch'],'moor',98,17],
  ['gold',10,['mill','vanes','terrace'],'harvest',20,29],
  ['bone',11,['rib','skull'],'ossuary',50,61],
  ['rust',12,['russet','amber','drift'],'autumn',28,56]
];
for(const [id,zone,models,biome,x,z] of regions) {
  test(id+' reuses map anchors and keeps the original scene intact',()=>{
    const a=WORLD[id+'.wild'],before=JSON.stringify([a.blocked,a.entities,a.colors,a.flora]);
    const cache=render(id);
    assert.equal(cache.horizon.zone,zone);
    assert.equal(render(id,[],cache),cache);
    assert.ok(cache.statics.length<=160);
    for(const name of models) assert.ok(cache.statics.some(o=>o.model==='field:'+name));
    for(const o of cache.statics) {
      assert.ok(lib.models.has(o.model));
      assert.ok([o.x,o.y,o.z,o.scale,o.yaw].every(Number.isFinite));
      if(!['field:vanes','field:heathPatch'].includes(o.model)) {
        const col=Math.floor(o.x),row=Math.floor(o.z);
        assert.ok(a.blocked[row][col]);
        assert.ok(!a.entities.some(e=>e.x===col && e.y===row));
      }
    }
    assert.equal(before,JSON.stringify([a.blocked,a.entities,a.colors,a.flora]));
    assert.deepEqual(original,{statics:[],lights:[],emitters:[]});
    assert.equal(render(id,[],false),false);
    for(const suffix of ['.town','.lair']) assert.equal(horizonScene(original,WORLD[id+suffix],ground,lib),original);
    assert.equal(horizonScene(original,{...a,overview:true},ground,lib),original);
  });
  test(id+' particles move on the simulation clock, not while paused',()=>{
    const area=WORLD[id+'.wild'],grove=render(id),camera={x:x+.5,z:z+.5};
    const air=regionalAir({biome,grove},area,grove.statics,camera,8.2,0,{rain:0,cloud:0},null);
    assert.equal(air.upper,zone);
    const sample=t=>{
      const ps=[];airMotes(air,t,camera,9,7,(...p)=>ps.push(p));return ps;
    };
    const pts=sample(8.2);
    assert.ok(pts.length && pts.length<=264);
    assert.ok(pts.every(p=>[...p.slice(0,3),...p[3],p[5]].every(Number.isFinite)));
    assert.ok(pts.every(p=>Math.hypot(p[0]-camera.x,p[2]-camera.z)>1.28));
    assert.deepEqual(pts,sample(8.2));
    assert.notDeepEqual(pts,sample(8.7));
  });
}
test('Only outlying mills turn and any occupied footprint keeps its old mill',()=>{
  const oldMill={x:115,z:15,model:'pillar'},spar={x:115,z:17.52,model:'sailspar'};
  const base={...original,statics:[oldMill,spar]};
  const open=render('gold',[],base),vanes=open.statics.filter(o=>o.model==='field:vanes');
  assert.equal(vanes.length,4);
  assert.equal(vanes.filter(v=>v.turning).length,3);
  assert.equal(vanes.find(v=>v.x===115).turning,false);
  assert.ok(!open.statics.includes(oldMill)&&!open.statics.includes(spar));
  const busy=render('gold',[{x:113,y:13}],base);
  assert.ok(busy.statics.includes(oldMill)&&busy.statics.includes(spar));
  assert.equal(busy.lights.length,open.lights.length-1);
  assert.equal(busy.statics.filter(o=>o.model==='field:vanes').length,3);
});
test('Grain keeps bending and position, unrelated clumps remain untouched',()=>{
  const map=WORLD['gold.wild'],z=map.colors.findIndex(row=>row.includes('wheat'));
  const x=map.colors[z].indexOf('wheat');
  const stem={model:'corn',x:x+.5,z:z+.5,plant:1},other={...stem,x:.5,z:.5};
  const view=render('gold',[],{...original,statics:[stem,other]});
  assert.equal(view.statics[0].model,'field:grain');
  assert.equal(view.statics[0].plant,1);
  assert.equal(view.statics[0].x,stem.x);
  assert.equal(view.statics[1],other);
  assert.equal(stem.model,'corn');
});
