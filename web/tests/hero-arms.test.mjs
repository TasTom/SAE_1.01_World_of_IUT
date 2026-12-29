import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ModelLibrary} from '../src/gfx/models.mjs';
import {heroLook} from '../src/gfx/actors.mjs';
import {heroView} from '../src/gfx/hero-balance.mjs';
import {boneFrame} from '../src/gfx/wardrobe.mjs';
import {fitSleeves} from '../src/gfx/hero-sleeves.mjs';

const lib=await new ModelLibrary().load(async url=>{
  const b=readFileSync(url);
  return {ok:true,json:()=>JSON.parse(b),arrayBuffer:()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
});
const {rig}=heroView(lib);
const local=(model,bone,f)=>{
  const {vertices,quantum}=model.meta,b=boneFrame(rig,bone,f);
  const result=[];
  for(let j=f*vertices*3;j<(f+1)*vertices*3;j+=3){
    const x=model.positions[j]*quantum-b.at[0],y=model.positions[j+1]*quantum-b.at[1],z=model.positions[j+2]*quantum-b.at[2];
    result.push([b.x,b.y,b.z].map(v=>v[0]*x+v[1]*y+v[2]*z));
  }
  return result;
};
test('Resting wrists fall inward from the elbows and shoulders settle with breathing',()=>{
  for(const [s,side] of [[-1,'Right'],[1,'Left']]){
    const height=[];
    for(let f=0;f<rig.clips.idle[1];f++){
      const at=name=>boneFrame(rig,name,f).at;
      const chest=at('Spine2'),arm=at(side+'Arm'),elbow=at(side+'ForeArm'),wrist=at(side+'Hand');
      height.push(arm[1]-chest[1]);
      assert.ok(s*(wrist[0]-elbow[0])<-.009);
      assert.ok(s*(wrist[0]-chest[0])>.635&&s*(wrist[0]-chest[0])<.755);
      assert.ok(wrist[2]>elbow[2]+.17);
    }
    assert.ok(Math.max(...height)-Math.min(...height)>.015);
  }
});
for(const [id,body] of [['traveler','masculine'],['scout','feminine']]){
  test(id+': both sleeve caps are closed across duplicated UV boundaries',()=>{
    const {p,f}=fitSleeves(lib.heroSurfaces[body]);
    const count=new Map();
    for(const [a,b,c,col] of f){
      if(col!==3)continue;
      for(const [u,v] of [[a,b],[b,c],[c,a]]){
        if(Math.max(p[u][2],p[v][2])>=-.054)continue;
        const key=[p[u].slice(0,4).join(','),p[v].slice(0,4).join(',')].sort().join(';');
        count.set(key,(count.get(key)||0)+1);
      }
    }
    assert.ok(count.size>40);
    assert.equal([...count.values()].filter(n=>n!==2).length,0);
  });
  const layers=(sleeves,shirt='auto')=>Object.fromEntries(heroLook(lib,id,null,{body,outer:'none',cape:'none',gloves:'none',sleeves,shirt})
    .parts.map(p=>lib.get(p.model)).map(m=>[m.meta.layer,m]));
  test(id+': the shoulder slopes from collar to deltoid on both sides',()=>{
    const {arms,yoke}=layers('auto');
    const top=[arms,yoke].flatMap(m=>local(m,'Spine2',0));
    for(const side of [-1,1]){
      const high=(l,h)=>Math.max(...top.filter(([x])=>side*x>=l&&side*x<h).map(p=>p[1]));
      // Stay outside the turned collar, whose trim reaches x=.249.
      const drop=high(.305,.37)-high(.60,.68);
      assert.ok(drop>.065&&drop<.23,'shoulder drop '+drop);
    }
  });
  test(id+': the bare thumb folds in towards the palm, without stretching the wrist',()=>{
    const {hands}=layers('short');
    for(const side of ['Left','Right']){
      const palm=local(hands,side+'Hand',0).filter(([x])=>Math.abs(x)<.34);
      assert.ok(Math.max(...palm.map(p=>p[2]))<.174);
      assert.ok(Math.max(...palm.map(p=>p[1]))>.395);
    }
  });
  test(id+': a rolled sleeve clears the elbow and covers the start of the bare arm',()=>{
    const full=layers('auto'),short=layers('short');
    assert.notEqual(short.arms===full.arms,true);
    assert.equal(layers('short','wine').forearms,short.forearms);
    assert.equal(layers('auto').arms,full.arms);
    for(const side of ['Left','Right']){
      const span=mesh=>local(mesh,side+'Arm',0).filter(([x,y,z])=>Math.hypot(x,z)<.32).map(p=>p[1]);
      const end=Math.max(...span(short.arms)),start=Math.min(...span(short.forearms));
      assert.ok(end>.50&&end<.74,'hem '+end);
      assert.ok(start<end-.06&&start>.18,'overlap '+start);
      assert.ok(Math.max(...span(full.arms))>end+.19);
    }
  });
}
