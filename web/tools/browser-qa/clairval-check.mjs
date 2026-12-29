// Isolated Chrome, real game renderer, no access to the player's save.
import { chromium } from 'playwright';
import { readFileSync, mkdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
const probe=createServer().listen(0,'127.0.0.1');
await once(probe,'listening');
const port=probe.address().port;
probe.close();
const server=spawn(process.execPath,[process.env.CLAIRVAL_SERVER || fileURLToPath(new URL('../serve.mjs',import.meta.url))],{env:{...process.env,PORT:String(port)}});
let browser;
try {
  await once(server.stdout,'data');
  const config=JSON.parse(readFileSync(new URL('cli.config.json',import.meta.url))).browser;
  browser=await chromium.launch({...config.launchOptions,args:['--enable-unsafe-swiftshader']});
  const page=await browser.newPage({...config.contextOptions,viewport:{width:1100,height:680}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404'))errors.push(m.text())});
  const url='http://127.0.0.1:'+port;
  if(process.argv[3]==='dressing'){
    const out='output/playwright/clairval-continu/'+process.argv[2];
    mkdirSync(out,{recursive:true});
    const {checkDressing}=await import('./hero-check.mjs');
    await checkDressing(page,url,out);
    if(errors.length)throw Error(errors.join(';'));
  }else if(process.argv[3]==='dialogue'){
    const out='output/playwright/clairval-continu/'+process.argv[2];
    mkdirSync(out,{recursive:true});
    // Inject only into this isolated QA context. Actual interaction, modal
    // layout, dialogue contents and renderer come from the production app.
    await page.route('**/src/app.mjs',async route=>{
      const r=await route.fetch();
      await route.fulfill({response:r,body:(await r.text())+`
        window.talkTo=(id,mood,story)=>{
          game=createGame();game.ui=null;overlay=null;tale=null;
          if(story==='ember')game.bag.ember=1;
          const place=id==='tisserands'?'in-village-tisserands':'village';
          game.area=place;
          const e=areaFor(game).entities.find(p=>p.id===id||id==='tisserands'&&p.type==='keeper');
          game.x=e.x;game.y=e.y+1;speaker=e;
          if(!interact(game))throw Error('dialogue '+id);
          if(mood)game.ui.emotion=mood;
          view?.pause(true);renderModal();window.qaStage=stage;
        };`});
    });
    await page.goto(url);
    await page.waitForFunction(()=>window.talkTo);
    if(process.argv[4]==='portraits'){
      const {checkPortraits}=await import('./duo-dialogue-check.mjs');
      await checkPortraits(page,out,process.argv[5]);
      if(errors.length)throw Error(errors.join(';'));
    }else if(process.argv[4]==='lys'){
      const {checkLys}=await import('./lys-dialogue-check.mjs');
      await checkLys(page,out);
      if(errors.length)throw Error(errors.join(';'));
    }else{
    const reel=process.argv[4]==='reel';
    const duo=process.argv[4]==='duo';
    for(const id of duo?['orren','lys','orren-mobile','lys-mobile']:['mira','orren','lys','tisserands','joy','anger','sadness','worry','mobile']){
      if(id.endsWith('mobile')) await page.setViewportSize({width:390,height:844});
      const mood=['joy','anger','sadness','worry'].includes(id);
      await page.evaluate(([id,mood])=>window.talkTo(mood||id==='mobile'?'mira':id.replace('-mobile',''),mood?id:undefined),[id,mood]);
      await page.waitForFunction(()=>window.qaStage?.renderer && qaStage.fade===1 && document.querySelector('dialog[open] .bust canvas')?.width>0,null,{timeout:90000}).catch(async e=>{
        console.log(errors.slice(0,3),await page.evaluate(()=>[document.querySelector('dialog')?.innerText.slice(0,130),qaStage?.supported,qaStage?.paused,qaStage?.fade,qaStage?.element.hidden,qaStage?.canvas.width]));
        throw e;
      });
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
      const panel=page.locator('dialog[open]');
      if(duo){
        const loaded=await page.evaluate(()=>qaStage.figures.foe.look.parts[0].model);
        if(loaded!==id.split('-')[0]+'-body')throw Error('Unexpected fallback '+loaded);
        await panel.screenshot({path:out+'/'+id+'.png'});
        if(!id.endsWith('mobile')){
          await page.evaluate(()=>{window.frameT=0;Object.defineProperty(qaStage,'spokenAt',{configurable:true,get(){return this.time-window.frameT}})});
          const box=await panel.locator('.bust').boundingBox();
          for(let i=0;i<36;i++){
            await page.evaluate(t=>{window.frameT=t;return new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())))},i/12);
            await page.screenshot({clip:box,path:out+'/'+id+'-'+String(i).padStart(3,'0')+'.png'});
          }
          await page.evaluate(()=>{delete qaStage.spokenAt;qaStage.spokenAt=qaStage.time});
        }
        continue;
      }
      if(reel && id==='mira'){
        // Keep rendering the real stage. Only freeze its dialogue clock.
        await page.evaluate(()=>{
          window.reelTime=0;
          Object.defineProperty(qaStage,'spokenAt',{configurable:true,get(){return this.time-window.reelTime}});
        });
        const box=await panel.locator('.bust').boundingBox();
        for(let i=0;i<48;i++){
          await page.evaluate(t=>{window.reelTime=t;return new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())))},i/12);
          await page.screenshot({clip:box,path:out+'/frame-'+String(i).padStart(3,'0')+'.png'});
        }
        await page.evaluate(()=>{delete qaStage.spokenAt;qaStage.spokenAt=qaStage.time;});
      }
      if(mood){
        await page.evaluate(()=>{qaStage.spokenAt=qaStage.time-100});
        await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
        await panel.locator('.bust').screenshot({path:out+'/'+id+'.png'});
        continue;
      }
      console.log(id,await panel.evaluate(el=>[el.innerText.slice(0,42),el.clientWidth,el.scrollWidth,el.clientHeight,el.scrollHeight]));
      await panel.screenshot({path:out+'/'+id+'.png'});
      if(id==='mira'){
        await page.waitForFunction(t=>qaStage.time>t+.55,await page.evaluate(()=>qaStage.time));
        await panel.screenshot({path:out+'/mira-2.png'});
      }
    }
    if(errors.length)throw Error(errors.join(';'));
    }
  }else{
  await page.goto(url+'/game.css');
  await page.evaluate(async()=>{
    document.body.replaceChildren();
    const css=document.createElement('link');css.rel='stylesheet';css.href='/game.css';document.head.append(css);
    const {GameView}=await import('/src/gfx/game-view.mjs');
    const {createGame}=await import('/src/engine.mjs');
    window.v=new GameView({onError:e=>console.error(String(e))});
    document.body.append(v.element);
    window.g=createGame();
    v.configure({motion:true,night:false,lightPlus:true});
    window.show=(area,x,y)=>{Object.assign(g,{area,x,y});v.hero=null;v.camera=null;v.update(g)};
    show('village',30,16);
  });
  const out='output/playwright/clairval-continu/'+(process.argv[2]||'after');
  mkdirSync(out,{recursive:true});
  await page.waitForFunction(()=>window.v?.renderer && v.camera,null,{timeout:60000}).catch(e=>{throw Error(errors.join(';')||e.message)});
  if(process.argv[3]==='hero'){
    const {checkHero}=await import('./hero-check.mjs');
    await checkHero(page,out,process.argv[4]);
    if(errors.length)throw Error(errors.join(';'));
  }else if(process.argv[3]==='silhouettes'){
    await page.evaluate(async()=>{
      const {variants,stylize}=await import('/tools/browser-qa/mira-silhouettes.mjs');
      const figure=[...v.figures.values()].find(f=>f.entity.id==='mira');
      const live=v.library.get('mira-body'),base=figure.look,meta=live.meta;
      const data=await (await fetch('/assets/models/mira-b-body.bin')).arrayBuffer();
      const src={meta,colors:new Uint8Array(data,0,meta.vertices*4),positions:new Int16Array(data,meta.vertices*4)};
      v.library.models.set('study-original',src);
      const draw=v.renderer.draw.bind(v.renderer);
      v.renderer.draw=frame=>draw({...frame,actors:frame.actors.map(actor=>
        actor.id===figure.id?{...actor,yaw:window.studyTurn?-.52:.12,clip:'idle',clipTime:window.studyTurn?1.4:0}:actor)});
      for(const preset of variants)v.library.models.set('study-'+preset.name,stylize(src,preset));
      window.study=key=>{
        const preset=variants.find(p=>p.name===key);
        figure.look=key==='detail'?base:{...base,tall:2.45*(preset?.height||1)+.32,
          parts:[{model:'study-'+key,scale:1,...(preset?{cls:9,glow:1.14}:{})}]};
        v.configure({motion:false});
      };
    });
    for(const key of process.argv[4]==='pair'?['A','detail']:['original','A','B','C','detail']){
      await page.evaluate(key=>window.study(key),key);
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
      console.log(key,await page.evaluate(()=>[v.camera.x,v.camera.z,[...v.figures.values()].find(f=>f.entity.id==='mira').look.parts[0].model]));
      await page.screenshot({path:out+'/'+key+'.png'});
      if(key==='detail' && process.argv[4]==='adaptive'){
        await page.evaluate(()=>{
          window.studyTurn=true;
          v.configure({motion:false});
        });
        await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
        await page.screenshot({path:out+'/turn.png'});
      }
    }
    if(errors.length)throw Error(errors.join(';'));
  }else if(process.argv[3]==='studio'){
    await page.evaluate(async()=>{
      const {entityLook,heroLook}=await import('/src/gfx/actors.mjs');
      const {WORLD}=await import('/src/world.mjs');
      const {farmPose}=await import('/src/gfx/wildlife.mjs');
      const {upright}=await import('/src/gfx/game-view.mjs');
      const draw=v.renderer.draw.bind(v.renderer);
      v.labels.style.display='none';
      v.configure({motion:false});
      window.plate=0;
      v.renderer.draw=frame=>{
        const sets=[['hero','mira','orren','lys'],['fours','tisserands','cloches','verger'],['horse','dog','cat','hen'],
          ['halles','relais','cierges','teintures'],['moulin','arpenteurs','refuge','ruches'],['traveler','scout','guard','mystic']];
        const actors=[],soles=[],x0=30.5,z=15.6;
        const animals=plate===2, spacing=animals?1.93:1.7;
        sets[plate].forEach((key,i)=>{
          const x=x0+(i-1.5)*spacing+(animals?(i===0?.24:.55):0),id=1100+i;
          soles.push([x,z,.53,1]);
          if(animals){
            const parts=farmPose({kind:key,x:0,y:0,u:4,v:0,speed:1,offset:0},0,0,id);
            for(const p of parts){
              const a=-.58,dx=p.x-.5,dz=p.z-.5;
              actors.push({...p,x:x+dx*Math.cos(a)+dz*Math.sin(a),z:z+dz*Math.cos(a)-dx*Math.sin(a),yaw:p.yaw+a});
            }
          }else{
            const e=plate===0||plate===5?WORLD.village.entities.find(p=>p.id===key):WORLD['in-village-'+key].entities.find(p=>p.type==='keeper');
            const look=plate===5?heroLook(v.library,key):key==='hero'?heroLook(v.library,'traveler'):entityLook(v.library,e,{game:g});
            for(const p of look.parts) actors.push({...upright(p,.75),x,y:p.y||0,z,id,yaw:(i%2?-.39:.39)+(p.yaw||0),clip:'idle',clipTime:1.25,rim:.52});
          }
        });
        draw({...frame,actors,soles,statics:[],lights:[],time:1.25,fade:1,hero:[0,0,0],wind:false,shafts:0,
          camera:{x:x0,y:animals?.86:1.19,z,pitch:.31,unitsPerPixel:(animals?9.04:7.2)/v.canvas.width}});
      };
    });
    for(const [i,name] of ['personnages','artisans','animaux','marche','metiers','heros'].entries()){
      await page.evaluate(i=>{window.plate=i;v.configure({motion:false})},i);
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
      await page.screenshot({path:out+'/'+name+'.png'});
    }
    if(errors.length)throw Error(errors.join(';'));
  }else{
  const views=[['centre','village',30,16],['salle','in-village-auberge',32,21],['crypte','fen.lair',5,33],['veille','fen.lair',23,33]];
  if(process.argv[3]==='vault') views.splice(0,2);
  if(process.argv[2]!=='before') views.push(['marche','village',30,46],['rive','village',83,44],['bois','village',108,75],['atelier','in-village-tisserands',32,16]);
  if(process.argv[3]==='people')views.splice(0,views.length,
    ['orren','village',12,20],['lys','village',45,20],['bard','village',42,12]);
  if(process.argv[3]==='life') views.splice(0,views.length,
    ['fontaine','village',30,48],['relais','village',17,60],['potager','village',25,81],
    ['metier','in-village-tisserands',31,16],['four','in-village-fours',32,16],
    ['facade','village',71,40],['quai','village',47,45]);
  for(const [name,id,x,y] of views){
    await page.evaluate(([id,x,y])=>show(id,x,y),[id,x,y]);
    await page.waitForFunction(id=>v.plantArea?.id===id && v.camera && performance.now()-v.enteredAt>1250,id);
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
    await page.screenshot({path:out+'/'+name+'.png'});
    console.log(name,await page.evaluate(()=>[v.scene.width,v.scene.height,v.camera.x,v.camera.z,v.wild?.homes.length]));
    if(['bois','veille','marche','fontaine','relais','potager','metier','quai','orren','lys','bard'].includes(name)){
      await page.waitForFunction(t=>v.time>t+.55,await page.evaluate(()=>v.time));
      await page.screenshot({path:out+'/'+name+'-motion.png'});
    }
  }
  if(errors.length) throw Error(errors.join(';'));
  }
  }
}finally{await browser?.close();server.kill()}
