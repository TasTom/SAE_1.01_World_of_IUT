import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { WORLD, REGION_BY_ID } from '../src/world.mjs';
import { ModelLibrary } from '../src/gfx/models.mjs';
import { buildScene } from '../src/gfx/world-scene.mjs';
import { CLS } from '../src/gfx/materials.mjs';
import { plantScene, bendPlant, brushedLeaves, footprints } from '../src/gfx/vegetation.mjs';
import { regionalAir } from '../src/gfx/regional-air.mjs';
import { oldTree, treeForm, understorey, seedUnderstorey } from '../src/gfx/old-growth.mjs';

const lib=await new ModelLibrary().load(async url=>{
  const data=await readFile(url);
  return {ok:true,json:()=>JSON.parse(data.toString()),arrayBuffer:()=>Uint8Array.from(data).buffer};
});
const models=understorey();
for(const [key,model] of Object.entries(models)) lib.models.set(key,model);

test('old woodland forms are bounded, deterministic and fit static packing',()=>{
  const check=({positions,colors,meta})=>{
    assert.ok(meta.vertices>0 && meta.vertices<9000);
    assert.equal(meta.vertices%3,0);
    assert.equal(positions.length,meta.vertices*3);
    assert.equal(colors.length,meta.vertices*4);
    assert.ok([...meta.min,...meta.max].every(v=>Number.isFinite(v) && Math.abs(v/meta.quantum)<32767));
    for(let i=3;i<colors.length;i+=4) assert.ok(Object.values(CLS).includes(colors[i]));
  };
  for(const kind of ['elder','oak','snag']) for(let v=0;v<4;v++){
    const m=oldTree(kind,v);
    assert.deepEqual(m,oldTree(kind,v));
    check(m);
    assert.equal(m.colors.some((b,i)=>i%4===3 && b===CLS.FOLIAGE),kind!=='snag');
  }
  for(const m of Object.values(models)) check(m);
  assert.deepEqual(models,understorey());
});

test('Roncenoire gets the elders but the village, meadows and overview do not',()=>{
  const o={model:'ancient',x:100,z:47};
  assert.equal(treeForm(o,WORLD.forest,'darkwood',.1),'elder');
  assert.equal(treeForm({...o,x:20},WORLD.forest,'darkwood',.1),null);
  for(const area of [WORLD.village,{id:'wild.wild',overview:true},{id:'wild.wild',plain:true},{id:'wild.town'}])
    assert.equal(treeForm(o,area,'wild',.1),null);
});

test('real groves preserve roots and fit C bounds, with no new blocking or occupied tiles',()=>{
  for(const id of ['forest','wild.wild','spore.wild','fen.wild']) {
    const a=WORLD[id], state=()=>JSON.stringify([a.blocked,a.colors,a.entities,a.doors]);
    const before=state();
    const s=buildScene(a,lib,{entities:a.entities,regionTheme:REGION_BY_ID[a.region]?.theme});
    const base=JSON.stringify(s.statics), g=plantScene(s,a,a.entities,lib);
    assert.equal(state(),before);
    assert.equal(JSON.stringify(s.statics),base);
    const occupied=new Set([...a.entities,...(a.doors||[])].map(e=>e.y*s.width+e.x));
    assert.ok(g.brush.length>0 && g.brush.length<2000,id);
    for(const p of g.brush) {
      const x=Math.floor(p.x),z=Math.floor(p.z),key=z*s.width+x;
      assert.equal(a.blocked[z][x],false);
      assert.equal(s.plan[z][x][0],CLS.GRASS);
      assert.ok(!occupied.has(key));
      occupied.add(key);
      assert.ok(Number.isFinite(p.y) && lib.get(p.model));
    }
    let count=0;
    s.statics.forEach((o,i)=>{
      const d=g.statics[i];
      if(!d.oldForm) return;
      count++;
      assert.deepEqual([o.x,o.y,o.z],[d.x,d.y,d.z]);
      assert.deepEqual(lib.size(d.detail),lib.size(o.model));
    });
    if(id!=='spore.wild') assert.ok(count>0);
    else {
      const cap=g.statics.find(o=>o.model==='veilCap');
      assert.ok(cap);
      const air=regionalAir(s,a,g.statics,cap,4,0,{cloud:0,rain:0},null);
      assert.ok(air.sites.some(p=>p.x===cap.x && p.z===cap.z));
      assert.equal(air.aurora+air.sand,0);
    }
  }
});

test('a reserved field of grass, a road and a pool cannot spawn understory',()=>{
  const row=()=>Array.from({length:9},(_,i)=>[i<3?CLS.PATH:i<6?CLS.WATER:CLS.GRASS]);
  const s={width:9,ground:{boardSalt:9,heightAt:()=>0},plan:Array.from({length:9},row)};
  const a={id:'forest',blocked:Array.from({length:9},()=>Array(9).fill(false))};
  const statics=[{model:'oak',oldForm:'elder',x:4,z:4}];
  seedUnderstorey(s,a,statics,new Set(Array.from({length:81},(_,i)=>i).filter(i=>i%9>=6)));
  assert.equal(statics.length,1);
});

test('brushing leaves uses the trail, stops at rest and clears on teleport and reduced motion',()=>{
  const b=Object.freeze({model:'hazel',plant:1,brush:true,x:1,y:0,z:1,yaw:.6});
  const trail=[], emit=(t,n=1)=>{
    const actors=[];
    brushedLeaves({brush:Array(n).fill(b)},trail,t,actors);
    return actors;
  };
  footprints(trail,{x:-.1,z:1},0,true);
  footprints(trail,{x:.3,z:1},.08,true);
  assert.equal(emit(.17).length,2);
  assert.equal(emit(.17,90).length,8);
  assert.deepEqual(emit(.17),emit(.17));
  assert.ok(bendPlant(b,trail,.17).bend[2]>0);
  assert.equal(bendPlant({...b,plant:2},trail,.17).bend,undefined);
  footprints(trail,{x:.3,z:1},.7,true);
  assert.deepEqual(emit(.71),[]);
  footprints(trail,{x:27,z:2},.8,true);
  assert.deepEqual(emit(.81),[]);
  footprints(trail,b,.9,false);
  assert.deepEqual(trail,[]);
});
