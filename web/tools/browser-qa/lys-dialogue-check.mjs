// Existing isolated profile only. The emotion override is QA input, never
// written into authored lines. The canvas, choice buttons and clock are live.
import assert from 'node:assert/strict';
export async function checkLys(page,out){
  const talk=async (id,mood)=>page.evaluate(([id,mood])=>window.talkTo(id,mood),[id,mood]);
  const panel=page.locator('dialog[open]');
  const portrait=panel.locator('.lys-portrait');
  const draw=async (t,motion=true)=>{
    await page.evaluate(({t,motion})=>{
      window.frameT=t;
      qaStage.setOptions({motion});
      return new Promise(res=>requestAnimationFrame(()=>requestAnimationFrame(res)));
    },{t,motion});
  };
  const expectMood=async mood=>page.waitForFunction(m=>document.querySelector('.lys-portrait')?.dataset.mood===m,mood,{timeout:12000});
  await talk('lys');
  await portrait.waitFor({state:'visible',timeout:90000});
  await expectMood('calm');
  await page.evaluate(()=>{
    window.frameT=0;
    Object.defineProperty(qaStage,'spokenAt',{configurable:true,get(){return this.time-window.frameT},set(){}});
  });
  await draw(8);
  await panel.screenshot({path:out+'/herboristerie.png'});
  await panel.getByRole('button',{name:/Accepter.*remèdes de Lys/}).click();
  await draw(8);
  await expectMood('joy');
  await draw(8.3);
  assert.equal(await page.evaluate(()=>qaStage.dialogueArt.active.previous),null);
  await panel.screenshot({path:out+'/merci.png'});
  await panel.getByRole('button',{name:/Reprendre la route/}).click();
  await panel.waitFor({state:'hidden'});
  await talk('orren');
  await page.waitForFunction(()=>qaStage.portrait?.id==='orren'&&!document.querySelector('.lys-portrait'));
  await panel.locator('.orren-portrait').waitFor({state:'visible'});
  await talk('lys');
  await expectMood('calm');
  await draw(1,false);
  const paused=await portrait.evaluate(c=>c.toDataURL());
  await draw(2,false);
  assert.equal(paused===await portrait.evaluate(c=>c.toDataURL()),true,'portrait moves when motion is disabled');
  const moods=['calm','joy','anger','sadness','worry','surprise','suspicion','laugh'];
  for(const mood of moods){
    await talk('lys',mood);
    await draw(0,false);
    await expectMood(mood);
    await portrait.screenshot({path:out+'/'+mood+'.png'});
  }
  await talk('lys');
  await draw(0);
  await expectMood('calm');
  await draw(.25);
  await draw(0);
  const box=await portrait.boundingBox(),states=new Set();
  const count=96;
  for(let i=0;i<count;i++){
    await draw(i/16);
    const attrs=await portrait.evaluate(c=>({...c.dataset}));
    states.add(attrs.eyes);states.add(attrs.lips);
    await page.screenshot({clip:box,path:out+'/lys-'+String(i).padStart(3,'0')+'.png'});
  }
  for(const state of ['closed','half','open','round','soft','left','right'])assert.ok(states.has(state),state);
  console.log('Captured frames',count,'poses',...states);
  await page.setViewportSize({width:390,height:844});
  await draw(1.3);
  await panel.screenshot({path:out+'/mobile.png'});
  assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await page.keyboard.press('Escape');
  await panel.waitFor({state:'hidden'});
  await page.route('**/assets/lys/dialogue.bin',route=>route.fulfill({status:200,body:'truncated'}));
  await page.reload();
  await page.waitForFunction(()=>window.talkTo);
  await talk('lys');
  await page.waitForFunction(()=>qaStage?.portrait?.id==='lys'&&qaStage.fade===1,null,{timeout:90000});
  await page.evaluate(()=>qaStage.dialogueArt.ready);
  assert.equal(await portrait.count(),0);
  assert.equal(await panel.locator('.view-canvas').isVisible(),true);
  console.log('Eight moods, shop choice, motion off, speaker switch, Escape, mobile, fallback OK');
}
