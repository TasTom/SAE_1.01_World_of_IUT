import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLD } from '../src/world.mjs';
import * as busts from '../src/gfx/expressive-busts.mjs';
test('Clairval: distinct three-quarter poses and articulated hair preserve the eye line',()=>{
  const lib={models:new Map()},angles=new Set();
  for(const id of ['mira','lys','in-village-tisserands-keeper']){
    const p=portraitOf(id,null,['Merci !']);
    const frame=t=>portraitActors(lib,p,t,true),idle=frame(0);
    const part=(list,key)=>list.find(a=>a.model.endsWith(':'+key));
    const face=part(idle,'head');
    angles.add(face.yaw);
    assert.ok(Math.abs(face.yaw)>.16 && Math.abs(face.yaw)<.5);
    assert.notEqual(face.yaw,part(idle,'coat').yaw);
    assert.notDeepEqual(part(idle,'locks').turn,part(frame(.7),'locks').turn);
    assert.deepEqual(face.turn,idle.find(a=>a.model.includes(':gaze:')).turn);
    assert.deepEqual(portraitActors(lib,p,0,false),portraitActors(lib,p,4,false));
  }
  assert.equal(angles.size,3);
});
test('silhouettes vary by shoulders, waist and hips rather than a whole-body stretch',()=>{
  const forge=busts.proportions('orren'),herbalist=busts.proportions('lys');
  assert.ok(forge[0]>herbalist[0] && herbalist[1]<forge[1] && herbalist[2]>forge[2]);
  assert.notDeepEqual(busts.proportions('mira'),herbalist);
  assert.deepEqual(busts.proportions('village.folk0'),busts.proportions('village.folk0'));
});
import { moodOf,speechTrack,performanceAt,portraitOf,portraitActors } from '../src/gfx/expressive-busts.mjs';

test('dialogue carries emotion with explicit direction taking precedence',()=>{
  for(const [line,mood] of [['Je suis furieux !','anger'],['Merci, aventurier.','joy'],['Il me manque.','sadness'],['Nos nuits s’allongent.','worry'],['Voici la clé.','calm']])
    assert.equal(moodOf(line),mood);
  assert.equal(moodOf('Merci.','sadness'),'sadness');
});
test('speech is finite, pauses on punctuation and respects motion off',()=>{
  const s=speechTrack(['Bonjour, vous !','Conseil : appuyez sur E.']);
  assert.ok(s.frames.some(f=>f.shape==='round'));
  assert.ok(s.frames.some(f=>f.shape==='closed'&&f.duration>.18));
  assert.equal(performanceAt(s,99,true).mouth,'closed');
  assert.deepEqual(performanceAt(s,.2,false),performanceAt(s,35,false));
});
test('the four named busts have distinct head profiles, clothes and safe mesh bounds',()=>{
  const lib={models:new Map()},heads=new Set(),clothes=new Set();
  for(const e of [...WORLD.village.entities.slice(0,3),WORLD['in-village-tisserands'].entities.find(e=>e.type==='keeper')]){
    const p=portraitOf(e.id,new Float32Array(32),['Merci !']);
    heads.add(p.jaw+':'+p.width);clothes.add(p.costume);
    for(const t of [0,.1,.33,1.5,4,8]){
      const parts=portraitActors(lib,p,t,true);
      assert.ok(parts.length>=4);
      for(const a of parts){
        const m=lib.models.get(a.model);
        assert.ok([...m.meta.min,...m.meta.max].every(v=>Number.isFinite(v)&&Math.abs(v)<5.45));
        assert.ok(m.meta.vertices>0 && a.id===2001);
      }
    }
  }
  assert.equal(heads.size,4);assert.equal(clothes.size,4);
});
