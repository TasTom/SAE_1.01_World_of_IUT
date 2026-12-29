// Use the actual app and its change handlers in a fresh browser context.
export async function checkDressing(page,url,out){
  await page.route('**/src/app.mjs',async route=>{
    const r=await route.fetch();
    await route.fulfill({response:r,body:(await r.text())+`
      window.dress=()=>{
        game=createGame();game.ui=null;tale=null;overlay='appearance';
        settings.motion=false;render();
        window.figure=()=>stage?.figures?.foe?.look?.parts[0].model;
        window.partsOfHero=()=>stage?.figures?.foe?.look?.parts.map(p=>p.model)||[];
        window.previewRatio=()=>stage.ratio;
      };`});
  });
  await page.goto(url);
  await page.waitForFunction(()=>window.dress);
  await page.evaluate(()=>window.dress());
  const picker=page.getByRole('combobox',{name:'Silhouette'});
  for(const [width,height,body] of [[1100,680,'feminine'],[390,844,'masculine']]){
    await page.setViewportSize({width,height});
    await picker.selectOption(body);
    await page.waitForFunction(body=>window.figure()?.startsWith('hero-d:body:'+body),body,{timeout:60000});
    const status=await page.evaluate(()=>({
      model:figure(),ratio:previewRatio(),saved:JSON.parse(localStorage.getItem('kavok.cosmetics.v1')).body,
      overflow:document.querySelector('dialog[open]').scrollWidth-document.querySelector('dialog[open]').clientWidth,
    }));
    if(status.overflow>1||status.saved!==body||status.ratio!==2)throw Error(JSON.stringify(status));
    console.log(width,status);
    await page.getByRole('button',{name:'Face',exact:true}).click();
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    await page.screenshot({path:out+'/tenue-'+width+'.png'});
    const choose=async(name,key)=>page.getByRole('combobox',{name,exact:true}).selectOption(key);
    await choose('Coiffure','none');
    await choose('Ceinture','none');
    await page.waitForFunction(()=>partsOfHero().length>2&&!partsOfHero().some(p=>/hero-slot:|hero-d:hair/.test(p)));
    if(!await page.getByRole('combobox',{name:'Sacoche',exact:true}).isDisabled())throw Error('Sacoche sans ceinture');
    await page.screenshot({path:out+'/sans-'+width+'.png'});
    await choose('Ceinture','auto');
    await page.waitForFunction(()=>partsOfHero().some(p=>p.startsWith('hero-slot:pouch:')));
    await choose('Sacoche','none');
    await page.waitForFunction(()=>partsOfHero().some(p=>p.startsWith('hero-slot:belt:'))&&!partsOfHero().some(p=>p.startsWith('hero-slot:pouch:')));
    await choose('Sacoche','auto');
    await choose('Coiffure','wavy');
    await page.waitForFunction(()=>partsOfHero().some(p=>p.endsWith(':wavy'))&&partsOfHero().some(p=>p.startsWith('hero-slot:pouch:')));
    await choose('Coiffure','auto');
    await choose('Épaulières','steel');
    await page.waitForFunction(()=>partsOfHero().some(p=>p.startsWith('hero-slot:shoulders:')));
    await choose('Manteau','none');
    await choose('Manches','short');
    await choose('Gants','none');
    await choose('Chemise','wine');
    await choose('Bottes','low');
    await choose('Pantalon','umber');
    await choose('Ourlet','tucked');
    await choose('Coupe','loose');
    await page.waitForFunction(()=>partsOfHero().some(p=>p.startsWith('hero-d:shirt:')&&p.endsWith(':tucked'))
      &&partsOfHero().some(p=>p.startsWith('hero-d:pants:')&&p.endsWith(':long:loose'))
      &&partsOfHero().some(p=>p.startsWith('hero-d:boots:')&&p.endsWith(':low')));
    const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('kavok.cosmetics.v1')));
    if(saved.legCut!=='loose'||saved.shirtCut!=='tucked'||saved.boots!=='low')throw Error('Coupe non enregistrée');
    await page.waitForFunction(()=>[':forearms:',':hands:',':boots:',':pants:',':shirt:'].every(k=>partsOfHero().some(p=>p.includes(k)))
      &&!partsOfHero().some(p=>/:(shoulders|coat|gloves|skirt):/.test(p)));
    if(!await page.getByRole('combobox',{name:'Épaulières',exact:true}).isDisabled())throw Error('Épaulières flottantes');
    await page.screenshot({path:out+'/leger-'+width+'.png'});
    await choose('Manteau','short');
    await page.waitForFunction(()=>partsOfHero().some(p=>p.startsWith('hero-slot:shoulders:'))&&!partsOfHero().some(p=>p.startsWith('hero-d:skirt:')));
    for(const name of ['Épaulières','Manteau','Manches','Gants','Chemise','Bottes','Pantalon','Ourlet','Coupe'])await choose(name,'auto');
  }
}

// Real map and repeatable turntable using the field renderer. No save access.
export async function checkHero(page,out,mode){
  await page.evaluate(async()=>{
    const {heroLook}=await import('/src/gfx/actors.mjs');
    const {entityLook}=await import('/src/gfx/actors.mjs');
    const {WORLD}=await import('/src/world.mjs');
    const {upright}=await import('/src/gfx/game-view.mjs');
    const {travelPose}=await import('/src/gfx/hero-motion.mjs');
    const walking={clock:0,gait:0,stride:0};
    v.labels.style.display='none';
    v.configure({motion:false});
    const draw=v.renderer.draw.bind(v.renderer);
    const ids=['traveler','scout','guard','mystic'];
    const weapons=['rustblade','wild.weapon','peaks.weapon','frost.weapon'];
    window.sample={};
    v.renderer.draw=frame=>{
      const {kind,t=0}=sample;
      if(!kind||kind==='map')return draw({...frame,time:1.25,wind:false});
      const actors=[],soles=[],x0=30.5,z=15.6;
      const detail=kind==='detail',arms=kind==='arms',sleeves=kind==='sleeves';
      const layers=kind==='modules',movie=kind==='movie'||detail||arms, pair=movie||kind==='gear'||sleeves;
      const rest=kind==='posture',kit=kind==='kit',face=kind==='face',dress=kind==='dress';
      if(movie&&walking.last!==t){
        walking.clock=t;walking.last=t;
        walking.pose=travelPose(walking,1/18,t>=2&&t<3.77?4.8/18:0,true);
      }
      const n=kind==='mira'?3:pair||face?2:4;
      for(let i=0;i<n;i++){
        const x=x0+(i-(n-1)/2)*(face||detail?.943:arms||sleeves?1.76:kind==='mira'?2.16:pair?3.45:1.7);
        const equipped=pair||kind==='back'||kit;
        const outfit=equipped?{weapon:weapons[kit?Math.floor(i/2):i],armor:kind==='gear'?'mail':'coat',rings:[]}:null;
        const look=kind==='mira'&&i===1?entityLook(v.library,WORLD.village.entities.find(p=>p.id==='mira'),{game:g})
          :arms||sleeves?heroLook(v.library,ids[i],sleeves?t>=3?outfit:null:t>=2?outfit:null,
            {outer:sleeves&&t===4?'auto':'none',cape:'none',belt:'none',carrier:'none',
             shirt:i?'wine':'auto',sleeves:(sleeves?t===1||t===2:t<2||i===1)?'short':'auto',
             gloves:(sleeves?t===1||t===2:t<2||i===1)?'none':'auto',shoulders:t===4&&sleeves?'steel':'none'})
          :face?heroLook(v.library,ids[i],null,{outer:'none',cape:'none',hair:t===3?'none':'auto'})
          :movie?heroLook(v.library,ids[i],outfit,{outer:'none',cape:'none',shirt:i?'wine':'auto',shirtCut:i?'tucked':'auto',legCut:i?'loose':'auto',boots:i?'low':'auto'})
          :dress?heroLook(v.library,i<2?'traveler':'scout',null,{outer:'none',cape:'none',belt:'none',boots:i%2?'low':'auto',shirt:i%2?'wine':'auto',pants:i%2?'umber':'dark',shirtCut:i%2?'tucked':'auto',legCut:i%2?'loose':'auto'})
          :rest?heroLook(v.library,i<2?'traveler':'scout',null,{cape:'none'})
          :kit?heroLook(v.library,i<2?'traveler':'scout',outfit,i%2?{shoulders:'steel',cape:'none'}:{outer:'none',cape:'none',gloves:'none',boots:'low',belt:'none',sleeves:'short',pants:'dark',shirt:'pine'})
          :layers?heroLook(v.library,i<2?'traveler':'scout',null,i%2?{hair:i===3?'plaits':'wavy'}:{hair:'none',belt:'none',cape:'none'})
          :heroLook(v.library,kind==='mira'&&i===2?'scout':ids[i],outfit);
        soles.push([x,z,.53,1]);
        const ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
        const hit=detail?0:ease((t-4)/.16)*ease((5-t)/.19);
        const pose=(face&&t===4)||(sleeves&&t===3)?{clip:'run',clipTime:.19}:!movie?{clip:'idle',clipTime:1.25}:hit>0?{clip:i?'shoot':'slash',clipTime:(t-4)*.44,once:true,rest:1-hit,idleTime:t}:walking.pose;
        const yaw=sleeves?[0,0,.89,.44,.32][t]*(i?-1:1):arms?(i?-1:1)*(t<2?1.22*Math.sin(t*Math.PI/2):t<4?.64*Math.sin((t-2)*Math.PI/2):.82*hit):
          detail?(i?-1:1)*(t<2?.94*Math.sin(t*Math.PI/2):t<4?.36*Math.sin((t-2)*Math.PI):-1.33*Math.sin((t-4)*Math.PI/2)):
          movie?(t<2?t*Math.PI:t<4?.95*Math.sin((t-2)*Math.PI):(i?-.85:.85)*hit) :
          face?[0,.71,1.57,.34,.23][t]:dress?(i%2?.44:0):rest?(i%2?Math.PI/2:0):kit?([.22,.47,-.27,2.48][i]):layers?(i<2?.3:-.3):(kind==='back'?Math.PI:0)+(i%2?-.39:.39);
        for(const p of look.parts)actors.push({...upright(p,.75),x,y:p.y||0,z,id:1100+i,
          yaw:(kind==='mira'?[.13,0,-.16][i]:yaw)+(p.yaw||0),...pose,rim:.52});
      }
      draw({...frame,actors,soles,statics:[],lights:[],time:1.25,fade:1,hero:[0,0,0],wind:false,shafts:0,
        camera:{x:x0,y:arms||sleeves?1.78:detail?2.23:face?(t===4?2.12:2.30):1.19,z,pitch:arms||sleeves?.105:face||detail?.065:rest?.055:.31,unitsPerPixel:(arms||sleeves?3.58:face||detail?1.93:7.2)/v.canvas.width}});
    };
  });
  async function shot(kind,file,t){
    await page.evaluate(async sample=>{
      window.sample=sample;
      v.configure({motion:false});
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    },{kind,t});
    await page.screenshot({path:out+'/'+file+'.png'});
  }
  if(mode==='ink'){
    for(const key of ['map','heros','mira','face','dress'])await shot(key,key,0);
    await shot('face','angle',1);
    await shot('face','portrait-run',4);
    await shot('map','map-still',0);
    const diagnostics=await page.evaluate(()=>{
      const {gl,heroAtlas}=v.renderer;
      return {atlas:gl.isTexture(heroAtlas),error:gl.getError(),cell:v.renderer.cell};
    });
    console.log('Ink',diagnostics);
    if(!diagnostics.atlas||diagnostics.error)throw Error(JSON.stringify(diagnostics));
  }else if(mode==='arms'||mode==='sleeves'){
    for(let t=0;t<5;t++)await shot('sleeves',['long','short','side','run','steel'][t],t);
    if(mode==='arms')for(let i=0;i<108;i++)await shot('arms','frame-'+String(i).padStart(3,'0'),i/18);
    const error=await page.evaluate(()=>v.renderer.gl.getError());
    if(error)throw Error('WebGL '+error);
  }else if(mode==='movie'||mode==='detail'){
    for(let i=0;i<108;i++)await shot(mode,'frame-'+String(i).padStart(3,'0'),i/18);
  }else if(mode==='face'){
    for(let t=0;t<5;t++)await shot('face','face-'+t,t);
    await shot('dress','dress');
  }else if(mode==='rest')await shot('posture','posture');
  else for(const key of ['posture','kit','modules','heros','map','back','gear','mira'])await shot(key,key);
}
