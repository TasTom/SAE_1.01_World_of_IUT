import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {portraitOf} from '../src/gfx/expressive-busts.mjs';
import {lysPose,readLys,lysMood,loadLys,lysMoods} from '../src/gfx/lys-dialogue.mjs';
const expected=['calm','joy','anger','sadness','worry','surprise','suspicion','laugh'];
test('Lys 01 : les huit expressions sont sélectionnables sans changer les autres personnages',()=>{
  assert.deepEqual(lysMoods,expected);
  for(const mood of expected){
    const p=portraitOf('lys',null,['Merci !'],mood);
    assert.equal(lysPose(p,0,false).mood,mood);
    assert.deepEqual(lysPose(p,0,false),lysPose(p,11,false));
  }
  assert.equal(lysMood(['"Vraiment ? Je me méfie."']),'suspicion');
  assert.equal(lysMood(['"Quelle surprise !"']),'surprise');
  assert.equal(lysMood(['"Ha ha !"']),'laugh');
  assert.equal(lysMood(['"Grâce à vous, les enfants dormiront sans fièvre."']),'joy');
  assert.equal(lysMood(['"Trois feuilles de lune suffiraient pour mes remèdes."','Attention !']),'calm');
  assert.equal(portraitOf('mira',null,['"Ha ha !"']).track.base,'calm');
});
test('Lys 01 : regard animé, arrêt de parole, pause et rire',()=>{
  const p=portraitOf('lys',null,['"Papa, vous êtes ici !"']);
  const poses=Array.from({length:300},(_,i)=>lysPose(p,i/40,true));
  for(const shape of ['open','soft','round','rest'])assert.ok(poses.some(p=>p.lips===shape),shape);
  assert.ok(poses.some(p=>p.eyes==='closed'));
  assert.ok(poses.some(p=>p.eyes==='half'));
  assert.equal(lysPose(p,30,true).lips,'rest');
  assert.equal(lysPose(p,2,false).eyes,'rest');
  assert.equal(lysPose(p,2,false).lips,'rest');
  assert.equal(lysPose(portraitOf('lys',null,['Ha ha !'],'laugh'),2,true).eyes,'rest');
});
test('Lys 01 : chaque expression contient des glyphes ASCII adaptatifs',()=>{
  const data=readFileSync(new URL('../assets/lys/dialogue.bin',import.meta.url));
  const atlas=readLys(data);
  assert.equal(atlas.cells,29589);
  assert.equal(atlas.base.length,29589*4);
  for(const mood of expected){
    const face=atlas.faces[mood];
    for(const key of ['rest','half','closed','left','right','open','soft','round']){
      assert.ok(face[key].length>0,key);
      for(let i=0;i<face[key].length;i+=4)assert.ok(face[key][i]>=32&&face[key][i]<=126);
    }
  }
  assert.equal(new Set(expected.map(k=>Buffer.from(atlas.faces[k].rest).toString('base64'))).size,8);
  assert.throws(()=>readLys(data.subarray(0,data.length-1)));
  assert.throws(()=>readLys(new Uint8Array(345)));
});
test('Lys 01 : un chargement absent ou incomplet doit laisser le rendu de secours',async()=>{
  assert.equal(await loadLys(async()=>({ok:false})),null);
  assert.equal(await loadLys(async()=>({ok:true,arrayBuffer:()=>new ArrayBuffer(12)})),null);
  assert.equal(await loadLys(async()=>{throw Error('offline')}),null);
});
