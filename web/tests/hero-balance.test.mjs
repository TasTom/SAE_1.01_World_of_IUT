import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ModelLibrary} from '../src/gfx/models.mjs';
import {heroLook} from '../src/gfx/actors.mjs';
import {heroView} from '../src/gfx/hero-balance.mjs';
import {travellerPositions} from '../src/gfx/hero-motion.mjs';
import {boneFrame} from '../src/gfx/wardrobe.mjs';
const lib=await new ModelLibrary().load(async url=>{
  const b=readFileSync(url);
  return {ok:true,json:()=>JSON.parse(b),arrayBuffer:()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
});
const original=structuredClone(lib.rig);
const {rig}=heroView(lib);
const diff=(a,b)=>a.map((x,k)=>x-b[k]);
const len=v=>Math.hypot(...v);
const angle=(a,b)=>180/Math.PI*Math.acos(a.reduce((s,x,i)=>s+x*b[i],0)/len(a)/len(b));
const frames=Array.from({length:rig.clips.idle[1]},(_,i)=>rig.clips.idle[0]+i);
test('Resting skeleton: soft knees, level pelvis and planted feet with constant bone lengths',()=>{
  const knees=[],back=[];
  for(const f of frames){
    const at=b=>boneFrame(rig,b,f).at;
    back.push(angle(diff(at('Head'),at('Hips')),[0,1,0]));
    for(const side of ['Left','Right']){
      const [a,b,c]=['UpLeg','Leg','Foot'].map(n=>at(side+n));
      knees.push(angle(diff(b,a),diff(c,b)));
      assert.deepEqual(c,boneFrame(rig,side+'Foot',0).at);
      assert.ok((side==='Left'?1:-1)*c[0]>.30);
      for(const [p,q] of [['UpLeg','Leg'],['Leg','Foot'],['Arm','ForeArm'],['ForeArm','Hand']]){
        const old=n=>boneFrame(original,side+n,0).at;
        assert.ok(Math.abs(len(diff(at(side+p),at(side+q)))-len(diff(old(p),old(q))))<.0001);
      }
    }
  }
  console.log('Flexion',Math.min(...knees),Math.max(...knees),'Inclinaison',Math.min(...back),Math.max(...back));
  assert.ok(Math.min(...knees)>4&&Math.max(...knees)<14);
  assert.ok(Math.max(...back)<4);
  assert.deepEqual(lib.rig,original);
  for(const bone of Object.keys(rig.bones))if(!/Leg|Foot/.test(bone))
    assert.deepEqual(rig.bones[bone].slice(90),original.bones[bone].slice(90));
});
test('Ground contact: both feet clear the floor without stretching or shifting the attack roots',()=>{
  for(const body of ['masculine','feminine']){
    const look=heroLook(lib,'traveler',null,{body});
    const boot=lib.get(look.parts.find(p=>lib.get(p.model).meta.layer==='boots').model);
    const {vertices,quantum}=boot.meta,pos=travellerPositions(boot),stride=3*vertices;
    const minima=[];
    for(let f=10;f<rig.frames;f++){
      let min=Infinity;
      for(let j=f*stride+1;j<(f+1)*stride;j+=3)min=Math.min(min,pos[j]*quantum);
      minima.push(min);
      for(const side of ['Left','Right']){
        const at=(r,n)=>boneFrame(r,side+n,f).at;
        for(const [a,b] of [['UpLeg','Leg'],['Leg','Foot']]){
          const distance=r=>len(diff(at(r,a),at(r,b)));
          assert.ok(Math.abs(distance(rig)-distance(original))<.0002,'leg length '+f);
        }
        for(const k of [0,2])assert.equal(at(rig,'Foot')[k],at(original,'Foot')[k]);
      }
    }
    console.log(body,'run min',Math.min(...minima.slice(0,14)),'all clips min',Math.min(...minima));
    assert.ok(Math.min(...minima)>-.012);
    assert.ok(minima.slice(0,14).some(v=>v>.065));
  }
});
test('Both silhouettes: the soles do not skate or sink during breathing',()=>{
  for(const body of ['masculine','feminine'])for(const boots of ['auto','low']){
    const look=heroLook(lib,'traveler',null,{body,boots});
    const m=lib.get(look.parts.find(p=>lib.get(p.model).meta.layer==='boots').model);
    const pos=travellerPositions(m),stride=m.meta.vertices*3;
    const sole=Math.min(...pos.slice(0,stride).filter((v,i)=>i%3===1))*m.meta.quantum;
    assert.ok(Math.abs(sole)<.038,body+' '+sole);
    for(const f of frames)for(let j=0;j<stride;j+=3)if(pos[j+1]*m.meta.quantum<.1)
      for(let k=0;k<3;k++)assert.ok(Math.abs(pos[f*stride+j+k]-pos[j+k])<=1);
  }
});
test('Layer removal restores the matching underlayer; equipment follows its parent',()=>{
  for(const body of ['masculine','feminine']){
    const choose=(style={},weapon='rustblade',armor='coat')=>heroLook(lib,'traveler',{weapon,armor,rings:[]},{body,...style});
    const layers=look=>new Set(look.parts.map(p=>lib.get(p.model).meta.layer));
    const full=choose({shoulders:'steel'}),plain=choose({outer:'none',gloves:'none',sleeves:'short',boots:'low',belt:'none',shoulders:'steel'});
    for(const part of ['coat','skirt','belt','pouch','scabbard','shoulders','boots','gloves','pants','shirt'])assert.ok(layers(full).has(part),part);
    for(const part of ['coat','skirt','belt','pouch','scabbard','shoulders','gloves'])assert.ok(!layers(plain).has(part),part);
    for(const part of ['hands','forearms','boots','pants','shirt'])assert.ok(layers(plain).has(part),part);
    assert.ok(layers(choose({outer:'none'},'wild.weapon')).has('quiver'));
    assert.ok(!layers(choose({carrier:'none'},'wild.weapon')).has('quiver'));
    assert.ok(!layers(choose({carrier:'none'})).has('scabbard'));
    const short=layers(choose({outer:'short'}));
    assert.ok(short.has('coat')&&!short.has('skirt'));
    const boot=pants=>choose({boots:'low',pants}).parts.find(p=>p.model.startsWith('hero-d:boots:')).model;
    assert.equal(boot('dark'),boot('umber'));
    assert.equal(lib.get(boot('dark')),lib.get(boot('umber')));
    assert.ok(!layers(choose({},'wild.weapon')).has('scabbard'));
    assert.ok(!layers(choose({},'rustblade','mail')).has('coat'));
    assert.deepEqual(choose({shoulders:'steel'}).parts.map(p=>p.model),full.parts.map(p=>p.model));
  }
});
test('Bare fingers stay at the hilt or the bow on each frame where the weapon is held',()=>{
  for(const body of ['masculine','feminine'])for(const weapon of ['rustblade','wild.weapon']){
    const look=heroLook(lib,'traveler',{weapon,armor:'coat',rings:[]},{body,gloves:'none',sleeves:'short'});
    const models=look.parts.map(p=>lib.get(p.model)),hand=models.find(m=>m.meta.layer==='hands');
    const grip=models.at(-1).grips[0],{vertices,quantum}=hand.meta;
    for(const [clip,[first,count]] of Object.entries(rig.clips)){
      if(['cast','call','drink'].includes(clip))continue;
      for(let f=first;f<first+count;f++){
        const [x,y,z]=grip.origins[f],v=hand.positions;
        let closest=Infinity;
        for(let j=f*vertices*3;j<(f+1)*vertices*3;j+=3){
          closest=Math.min(closest,(v[j]*quantum-x)**2+(v[j+1]*quantum-y)**2+(v[j+2]*quantum-z)**2);
        }
        assert.ok(closest<.035**2,body+' '+weapon+' '+clip+' '+f);
      }
    }
  }
});
