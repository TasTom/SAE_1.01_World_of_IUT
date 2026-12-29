import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {portraitActors,portraitOf} from '../src/gfx/expressive-busts.mjs';
for(const id of ['lys','orren']){
  const meta=JSON.parse(readFileSync(new URL('../assets/models/'+id+'.json',import.meta.url)))[id+'-head'];
  test(id+' : portrait F, surfaces sculptées et mèches',()=>{
    const b=readFileSync(new URL('../assets/'+id+'/head.glb',import.meta.url));
    const doc=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
    for(const key of ['Nose','Ear.L','Ear.R','Lids','Wisp.L','Wisp.R',id==='orren'?'Whiskers':'Plaits']){
      const m=doc.meshes.find(m=>m.name===key);
      assert.ok(m,key);
      assert.equal(m.primitives[0].targets.length,6);
      assert.ok(meta.layers.some(l=>l.name===key&&l.count>=120));
    }
    assert.ok(meta.oralGeometry && meta.sculpted);
    assert.equal(meta.layers.reduce((n,l)=>n+l.count,0),meta.vertices);
  });
  test(id+' : jeu du visage pendant la parole, pas de dérive en pause',()=>{
    const models=new Map([[id+'-head',{meta,morphs:true}]]);
    const p=portraitOf(id,null,['Bonjour, merci pour les plantes !'],'joy');
    const pose=(t,motion=true)=>portraitActors({models},p,t,motion)[0];
    assert.notEqual(pose(.24).face[2],pose(.53).face[2]);
    assert.deepEqual(pose(.24,false),pose(9,false));
    assert.equal(pose(30).face[0],0);
    assert.equal(pose(30).face[2],.1);
  });
}
