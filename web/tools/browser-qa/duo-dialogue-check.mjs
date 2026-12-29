// Isolated production renderer. Only override local adventure state and clock.
import assert from 'node:assert/strict';
import {expressions} from '../../src/gfx/dialogue-art.mjs';
export async function checkPortraits(page,out,only){
  const dialog=page.locator('dialog[open]');
  const canvas=dialog.locator('.dialogue-portrait');
  const talk=async(id,mood=null,story=null)=>{
    await page.evaluate(args=>window.talkTo(...args),[id,mood,story]);
    const target=dialog.locator('[data-speaker="'+id+'"]');
    await target.waitFor({state:'visible',timeout:90000});
    assert.equal(await canvas.count(),1);
  };
  async function draw(t,motion){
    await page.evaluate(({t,motion})=>{
      window.frameT=t;
      if(!Object.getOwnPropertyDescriptor(qaStage,'spokenAt')?.get){
        Object.defineProperty(qaStage,'spokenAt',{configurable:true,get(){return this.time-window.frameT},set(){}});
      }
      qaStage.setOptions({motion});
      return new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
    },{t,motion});
  }
  const save=async name=>dialog.screenshot({path:out+'/'+name+'.png'});
  const ids=only?[only]:['mira','orren'];
  for(const id of ids){
    await talk(id);
    await draw(0,false);
    const expected=id==='mira'?'worry':'calm';
    assert.equal(await canvas.getAttribute('data-mood'),expected);
    await save(id);
    const still=await canvas.evaluate(c=>c.toDataURL());
    await draw(2,false);
    assert.ok(still===await canvas.evaluate(c=>c.toDataURL()));
    if(id==='mira'){
      await talk(id,null,'ember');
      await draw(0,false);
      assert.equal(await canvas.getAttribute('data-mood'),'joy');
      await save(id+'-ember');
    }else{
      await dialog.getByRole('button',{name:/Épée de fer/}).click();
      await dialog.getByText(/sac|bourse|déjà cet équipement/i).first().waitFor();
      assert.equal(await canvas.getAttribute('data-speaker'),id);
      await save('apres-choix');
    }
    for(const mood of expressions){
      await talk(id,mood);
      await draw(0,false);
      assert.equal(await canvas.getAttribute('data-mood'),mood);
      await canvas.screenshot({path:out+'/'+id+'-'+mood+'.png'});
    }
    await talk(id);
    await draw(0,false);
    await draw(0,true);
    const clip=await canvas.boundingBox();
    const seen=new Set();
    for(let i=0;i<96;i++){
      await draw(i/16,true);
      const info=await canvas.evaluate(c=>({...c.dataset}));
      seen.add(info.lips);seen.add(info.eyes);
      await page.screenshot({clip,path:out+'/'+id+'-'+String(i).padStart(3,'0')+'.png'});
    }
    for(const pose of ['closed','half','soft','rest','left','right','open','round'])assert.ok(seen.has(pose),id+': '+pose);
    await draw(100,true);
    assert.equal(await canvas.getAttribute('data-lips'),'rest');
    await page.setViewportSize({width:390,height:844});
    await draw(1.05,true);
    assert.ok(await dialog.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
    await save(id+'-mobile');
    await page.keyboard.press('Escape');
    await dialog.waitFor({state:'hidden'});
    await page.setViewportSize({width:1100,height:680});
    console.log(id,'8 emotions, pause, real dialogue, 96 frames, mobile, exit',...seen);
  }
  await talk('lys');
  await draw(0,false);
  assert.equal(await canvas.getAttribute('data-speaker'),'lys');
  await page.evaluate(()=>window.talkTo('tisserands'));
  await dialog.locator('.view-canvas').waitFor({state:'visible'});
  assert.equal(await canvas.count(),0);
  // Missing data in a new page must keep the ordinary 3D actor.
  await page.route('**/assets/*/dialogue.bin',route=>route.fulfill({status:200,body:'bad data'}));
  await page.reload();
  await page.waitForFunction(()=>window.talkTo);
  for(const id of ids){
    await page.evaluate(id=>window.talkTo(id),id);
    await page.waitForFunction(id=>qaStage?.portrait?.id===id&&qaStage.fade===1,id,{timeout:90000});
    await page.evaluate(()=>qaStage.dialogueArt.ready);
    await dialog.locator('.view-canvas').waitFor({state:'visible'});
    assert.equal(await canvas.count(),0);
  }
  console.log('Lys intact; 3D character and malformed data fallback OK');
}
