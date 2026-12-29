import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ModelLibrary} from '../src/gfx/models.mjs';
import {heroLook} from '../src/gfx/actors.mjs';
import {boneFrame} from '../src/gfx/wardrobe.mjs';
import {heroView} from '../src/gfx/hero-balance.mjs';
const load=name=>JSON.parse(readFileSync(new URL('../assets/models/'+name+'.json',import.meta.url)));
const lib=await new ModelLibrary().load(async url=>{
  const b=readFileSync(url);
  return {ok:true,json:()=>JSON.parse(b),arrayBuffer:()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
});
for(const [id,body,cut] of [['traveler','masculine','hero-wavy'],['scout','feminine','hero-elane-hair']]){
  test(id+': the two eyes have matching apertures, shaded irises and a single light direction',()=>{
    const eyes=load('hero-head-'+body).eyes;
    assert.equal(eyes.apertures?.length,2);
    const ranges=eyes.apertures.map(([start,end])=>{
      const coords=eyes.p.slice(start,end);
      assert.ok(coords.every(p=>p[0]===2));
      const colors=eyes.rgb.slice(start,end);
      const high=coords.filter((p,i)=>colors[i].every(v=>v>224));
      const iris=colors.filter(([r,g,b])=>body==='feminine'?g>r*1.6&&g>55:r>g*1.4&&g>45&&b<58);
      assert.ok(new Set(iris.map(c=>c.join(','))).size>16);
      assert.ok(high.length>2);
      const x=coords.map(p=>p[1]),y=coords.map(p=>p[2]);
      const centre=(Math.max(...x)+Math.min(...x))/2;
      assert.ok(high.every(p=>p[1]<centre));
      return [Math.max(...x)-Math.min(...x),Math.max(...y)-Math.min(...y)];
    });
    for(let i=0;i<2;i++)assert.ok(Math.abs(ranges[0][i]-ranges[1][i])<.001);
  });
  test(id+': hair roots stay attached, tips trail in the run only and never move the face',()=>{
    const raw=load(cut);
    assert.equal(raw.flex?.length,raw.p.length);
    assert.ok(raw.flex.every(w=>Number.isFinite(w)&&w>=0&&w<=1));
    assert.ok(raw.flex.filter(w=>w>.6).length>25);
    const look=hair=>heroLook(lib,id,null,{body,hair}).parts;
    const hair=lib.get(look('auto').find(p=>p.model.includes(':hair:')).model);
    const face=parts=>lib.get(parts.find(p=>p.model.includes(':eyes:')).model);
    assert.ok(face(look('auto'))===face(look('none')));
    const {meta,positions}=hair;
    const weights=raw.f.flatMap(t=>t.slice(0,3).map(i=>raw.flex[i]));
    assert.equal(weights.length,meta.vertices);
    const {rig}=heroView(lib);
    const coord=(f,j)=>{
      const a=boneFrame(rig,'Head',f);
      const d=a.at.map((v,k)=>positions[(f*meta.vertices+j)*3+k]*meta.quantum-v);
      return [a.x,a.y,a.z].map(axis=>axis.reduce((s,x,k)=>s+x*d[k],0));
    };
    const motion=(j,clip='run')=>{
      const [start,n]=meta.clips[clip];
      const first=coord(start,j);
      return Math.max(...Array.from({length:n},(_,i)=>Math.hypot(...coord(start+i,j).map((v,k)=>v-first[k]))));
    };
    assert.ok(motion(weights.indexOf(0))<.001);
    const tip=weights.findIndex(w=>w>.85);
    assert.ok(motion(tip,'idle')<.001);
    const swing=motion(tip);
    assert.ok(swing>.008&&swing<.074);
  });
}
