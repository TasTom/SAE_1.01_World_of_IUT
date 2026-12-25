import test from 'node:test';
import assert from 'node:assert/strict';
import { airMotes, bindRegionalAir, rareSky, regionalAir } from '../src/gfx/regional-air.mjs';
import { CLS } from '../src/gfx/materials.mjs';
import { Particles } from '../src/gfx/particles.mjs';

const camera={x:0,z:0}, sky={cloud:0,rain:0};
const sample=(scene,area={id:'wild'},objects=[],time=194,night=1)=>
  regionalAir(scene,area,objects,camera,time,night,sky,null);

test('polar light needs night and clears in a squall; sand is local to dunes',()=>{
  assert.equal(rareSky('snow',194,1).aurora,1);
  assert.equal(rareSky('snow',194,0).aurora,0);
  assert.equal(rareSky('snow',194,1,1).aurora,0);
  assert.equal(rareSky('desert',93,0).sand,1);
  assert.equal(rareSky('marsh',93,0).sand,0);
  assert.equal(rareSky('marsh',194,1).aurora,0);
  assert.equal(sample({biome:'snow',cave:true}).aurora,0);
  assert.equal(sample({biome:'desert',sunless:true},undefined,[],93,0).sand,0);
});

test('events loop without steps, with a short peak and a long rest',()=>{
  for(const [biome,key,night] of [['snow','aurora',1],['desert','sand',0]]) {
    let active=0, prev=0;
    for(let i=0;i<3600;i++){
      const v=rareSky(biome,i/10,night)[key];
      assert.ok(v>=0 && v<=1 && Math.abs(v-prev)<.015);
      assert.ok(Math.abs(v-rareSky(biome,i/10+360,night)[key])<1e-10);
      if(v>0) active++;
      prev=v;
    }
    assert.ok(active>250 && active<450 && prev===0);
  }
});

test('interiors, plain maps, Court, overview and ordinary meadows opt out',()=>{
  for(const area of [null,{id:'x',plain:true},{id:'x',overview:true},{id:'court.hall'}])
    assert.equal(sample({biome:'snow'},area),null);
  assert.equal(sample({biome:'snow',indoor:true}),null);
  assert.equal(sample({biome:'meadow'}),null);
  assert.equal(sample({biome:'meadow'},{id:'forest'}).biome,'darkwood');
});

test('at most eight nearby lights; selection fades and never writes to the map',()=>{
  const objects=Object.freeze(Array.from({length:16},(_,i)=>Object.freeze({
    model:'crystal',cls:CLS.CRYSTAL,x:i,y:0,z:0
  })));
  const scene=Object.freeze({biome:'crystal'}), area=Object.freeze({id:'veil.wild'});
  const a=sample(scene,area,objects);
  assert.deepEqual(a.sites.map(s=>s.x),[0,1,2,3,4,5,6,7]);
  assert.ok(a.sites[7].power>0 && a.sites[7].power<1);
  assert.equal(regionalAir(scene,area,objects,{x:50,z:0},194,1,sky,null).sites.length,0);
  assert.deepEqual(sample(scene,area,objects),a);
});

test('windows, glowing fungi and lava banks must have an actual source',()=>{
  const apse=[{model:'vault:apse',x:2,z:1}];
  assert.equal(sample({biome:'abbey'},undefined,apse).sites[0].beam,true);
  const caps=[{model:'cap',x:1,z:2,y:0,scale:[1.3],cls:CLS.CRYSTAL},
    {model:'cap',x:1,z:2,y:0,scale:[1.3],cls:CLS.FOLIAGE}];
  assert.equal(sample({biome:'fungal'},undefined,caps).sites.length,1);
  const colors=Array.from({length:3},()=>Array(3).fill('lava'));
  assert.equal(sample({biome:'volcanic'},{id:'ash',colors}).sites.length,0);
  colors[0][1]='stone';
  assert.equal(sample({biome:'volcanic'},{id:'ash',colors}).sites.length,1);
});

test('motes repeat when frozen, clear the traveller and preserve existing particles',()=>{
  const air=sample({biome:'desert'},undefined,[],93,0);
  const points=t=>{const out=[];airMotes(air,t,camera,8,8,(...p)=>out.push(p));return out;};
  const batch=points(93);
  assert.ok(batch.length>0 && batch.length<=268);
  assert.ok(batch.every(([x,y,z])=>Math.abs(x)>=1.15 || Math.abs(z)>=2.45));
  assert.deepEqual(points(93),batch);
  assert.notDeepEqual(points(94),batch);
  const particles=new Particles();
  particles.reset({air:'dust',emitters:[]});
  const step=a=>particles.step(0,93,camera,8,8,[],0,null,[],a);
  step(null);
  const base=particles.buffer.slice(0,particles.length);
  step(air);
  assert.deepEqual(particles.buffer.slice(0,base.length),base);
  assert.equal(particles.length,base.length+7*batch.length);
  assert.ok(particles.length<=particles.buffer.length);
});

test('disabling the layer clears the shader gate even after a lit scene',()=>{
  const calls=[], gl={uniform4fv:(...v)=>calls.push(v),uniform4f:()=>{},uniform1i:()=>{}};
  const p={at:name=>name};
  bindRegionalAir(gl,p,sample({biome:'snow'}));
  bindRegionalAir(gl,p,null);
  assert.ok(calls[0][1][3]>0);
  assert.deepEqual(calls.at(-1),['uBank',[0,0,0,0]]);
});
