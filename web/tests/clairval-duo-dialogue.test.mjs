import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {portraitOf} from '../src/gfx/expressive-busts.mjs';
import {hasPortrait,loadPortrait,readPortrait,dialoguePose,PortraitSlot,expressions} from '../src/gfx/dialogue-art.mjs';
test('le portrait dépend du locuteur et non de son costume',async()=>{
  assert.deepEqual(['lys','mira','orren','bard','in-village-moulin-keeper','constructor'].map(hasPortrait),[true,true,true,false,false,false]);
  let requests=0;
  const request=async()=>{requests++;return {ok:false}};
  assert.equal(await loadPortrait('bard',request),null);
  assert.equal(requests,0);
  assert.equal(await loadPortrait('mira',request),null);
  assert.equal(requests,1);
});
test('aucun portrait précédent ne revient après une réponse tardive',async()=>{
  const pending={};
  const slot=new PortraitSlot(id=>new Promise(resolve=>pending[id]=resolve),v=>v);
  const mira=slot.select('mira'),orren=slot.select('orren');
  pending.mira({id:'mira'});await mira;
  assert.equal(slot.active,null);
  pending.orren({id:'orren',reset(){},canvas:{remove(){}}});await orren;
  assert.equal(slot.active.id,'orren');
  await slot.select('bard');
  assert.equal(slot.active,null);
});
test('les indications de la forge ne sont pas des paroles du forgeron',()=>{
  for(const line of ['Votre bourse est trop légère pour cet achat.','Épée de fer rejoint votre sac. Bourse : 3 or.','Vous possédez déjà cet équipement.']){
    const p=portraitOf('orren',null,[line]);
    for(let i=0;i<40;i++)assert.equal(dialoguePose(p,i/20,true).lips,'rest');
  }
  const p=portraitOf('orren',null,['"Tant que le feu tient, mon marteau aussi."','Acheter ne consomme pas de tour.']);
  assert.equal(dialoguePose(p,.05,true).lips,'open');
});
test('une erreur de chargement ne condamne pas les autres portraits',async()=>{
  let requests=0;
  const slot=new PortraitSlot(async id=>{requests++;return id==='mira'?null:{id}},a=>a);
  await slot.select('mira');assert.equal(slot.active,null);
  await slot.select('orren');assert.equal(slot.active.id,'orren');
  await slot.select('orren');assert.equal(requests,2);
});
for(const id of ['mira','orren']){
  test(id+' : huit expressions, pause, clignement et fin de parole',()=>{
    for(const mood of expressions){
      const p=portraitOf(id,null,['"Merci, aventurier."'],mood);
      assert.equal(dialoguePose(p,0,false).mood,mood);
      assert.deepEqual(dialoguePose(p,.8,false),dialoguePose(p,5,false));
      assert.equal(dialoguePose(p,12,true).lips,'rest');
      const poses=Array.from({length:300},(_,i)=>dialoguePose(p,i/40,true));
      assert.equal(poses.some(f=>f.eyes==='closed'),mood!=='laugh');
    }
  });
  test(id+' : atlas spécifique, expressions uniques, glyphes et mouvements',async()=>{
    const bytes=readFileSync(new URL('../assets/'+id+'/dialogue.bin',import.meta.url));
    const atlas=readPortrait(bytes,id);
    assert.ok(atlas.cells>150*96&&atlas.cells<300*192);
    assert.equal(atlas.id,id);
    assert.throws(()=>readPortrait(bytes,id==='mira'?'orren':'mira'));
    assert.throws(()=>readPortrait(bytes.subarray(0,-1),id));
    assert.equal(new Set(expressions.map(m=>Buffer.from(atlas.faces[m].rest).toString('base64'))).size,8);
    for(const mood of expressions){
      const f=atlas.faces[mood];
      assert.notDeepEqual(f.soft,f.open);
      if(mood!=='laugh')assert.notDeepEqual(f.left,f.right);
    }
    const loaded=await loadPortrait(id,async url=>({ok:true,arrayBuffer:()=>readFileSync(url)}));
    assert.equal(loaded.id,id);
  });
}
