import { ACTOR_POSES } from './actor-poses.mjs';
import { convertedMapFrame } from './converted-map-art.mjs';
import { alignSpriteFrames } from './sprite-anchors.mjs';
import { HERO_WALK_POSES,playableTravelerFrame } from './playable-traveler.mjs';

// Converted traveler poses; the other inhabitants still use authored prototypes.
// Every frame is anchored at the feet, not the head.
const convertedFrames=new Map();
export function actorPoseForStep(id,step,stride=null){
  const t=Math.max(0,Math.min(1,step));
  // A single tile movement is one stride, not a complete two-leg cycle.
  // Keep its pose visible for most of the movement; return to frame zero
  // at either end. Callers without a stride retain the study's full cycle.
  if(stride===1||stride===2)return t<.1||t>=.9?0:stride;
  if(ACTOR_POSES[id])return t<.15||t>=.85||(t>=.45&&t<.55)?0:t<.5?1:2;
  return Math.floor(t*2)%2+1;
}
export const ACTOR_WIDTH=29,ACTOR_HEIGHT=24;
export const ACTOR_DIRECTIONS=['down','right','up','left'];
export function actorPoseCount(id='hero',facing='down'){
  if(id==='hero')return HERO_WALK_POSES;
  return historicalActorPoseCount(id,facing);
}
export function historicalActorPoseCount(id='hero',facing='down'){
  if(ACTOR_POSES[id])return ACTOR_POSES[id].poses[facing]?.length||1;
  return 3;
}
export const ACTORS={
  hero:{name:'Voyageur',title:'Sur les routes de Valombre',description:'Une cape bleue retenue par une agrafe de cuivre, une tunique cousue, une sacoche de cuir et une lame au fourreau. Cette tenue de voyage ne definit aucune classe.',details:['Capuche et agrafe de cuivre','Bandouliere, ceinture et sacoche','Fourreau et bottes renforcees'],colors:['#152327','#3d6679','#87b9c6','#e6bb91','#44382f','#b9c6c2','#99704c','#e4b86d']},
  mira:{name:'Mira',title:'Veilleuse du feu',description:'Une veilleuse agee sous une capuche de laine. Sa tresse grise tombe sur son manteau et sa lanterne cuivree accompagne la derniere braise de Clairval.',details:['Capuche de laine et cheveux gris','Manteau borde de fil clair','Lanterne de cuivre et braise doree'],colors:['#28252b','#77667f','#b6a6b3','#e2b99b','#c6c8bb','#c1b4a1','#896447','#ffd18a']},
  orren:{name:'Orren',title:'Forgeron de Clairval',description:'Des epaules larges, une barbe rousse et les manches retroussees. Son tablier porte des coutures et des rivets ; son marteau reste a portee de main.',details:['Barbe rousse et manches retroussees','Tablier de cuir, coutures et rivets','Marteau de fer et ceinture d outils'],colors:['#29211c','#79634d','#b39a71','#d4a47a','#a96e43','#c9d0cb','#9b6d46','#e8bc72']},
  lys:{name:'Lys',title:'Herboriste de Clairval',description:'Deux tresses encadrent son visage. Une surrobe verte couvre une robe de lin ; une bourse de feuilles et une fiole sont accrochees a sa ceinture.',details:['Deux tresses et col de lin','Surrobe verte et ourlet brode','Bourse de feuilles et fiole claire'],colors:['#1c2c24','#5a815c','#b4c59a','#e2ba94','#685344','#d1ded0','#99805c','#a5d1c3']},
  bard:{name:'Le musicien',title:'De passage a Clairval',description:'Un chapeau a plume, une veste couleur de rouille et une echarpe claire. Son luth de bois possede une caisse ronde, une rosace et des cordes visibles.',details:['Chapeau a plume et echarpe','Veste de laine et ceinture','Luth, rosace et cordes'],colors:['#2d2420','#a06548','#d5ab76','#e0b492','#593f30','#d2c9ac','#aa8052','#e4c48a']},
};

export function actorFrame(id='hero',facing='down',step=0,appearance='traveler'){
  return id==='hero'?playableTravelerFrame(facing,step,appearance):historicalActorFrame(id,facing,step);
}

export function historicalActorFrame(id='hero',facing='down',step=0){
  if(ACTOR_POSES[id]){
    const sheet=ACTOR_POSES[id],direction=sheet.poses[facing]?facing:'down';
    const pose=Number.isInteger(step)&&step>=0&&step<sheet.poses[direction].length?step:0;
    const key=id+':'+direction+':'+pose;
    if(!convertedFrames.has(key)){
      // All poses share the sheet coordinates: keep a common ground and panel
      // center so changing feet doesn't move the whole body.
      const frames=alignSpriteFrames(sheet.poses[direction].map(convertedMapFrame));
      frames.forEach((frame,index)=>convertedFrames.set(id+':'+direction+':'+index,
        {...frame,scale:sheet.scale,backing:'#080f0e',converted:true}));
    }
    return convertedFrames.get(key);
  }
  const profile=ACTORS[id]||ACTORS.hero,w=ACTOR_WIDTH,h=ACTOR_HEIGHT;
  const glyphs=new Uint8Array(w*h).fill(32),inks=new Uint8Array(w*h);
  const put=(x,y,rows,ink)=>rows.forEach((row,dy)=>[...row].forEach((ch,dx)=>{
    const xx=x+dx,yy=y+dy;if(ch!==' '&&xx>=0&&xx<w&&yy>=0&&yy<h){glyphs[yy*w+xx]=ch.charCodeAt(0);inks[yy*w+xx]=ink;}
  }));
  const clear=(x,y,width,height)=>{for(let yy=y;yy<y+height;yy++)for(let xx=x;xx<x+width;xx++){glyphs[yy*w+xx]=32;inks[yy*w+xx]=0;}};
  const side=facing==='left'||facing==='right',back=facing==='up',walk=step!==0;
  // Boots have two independent strides. The idle pose remains stable when motion is paused.
  if(side){
    put(11,19,walk?(step===1?[' /||','/###>','     \\##>']:['  ||\\',' <###\\','<##/']):[' ||||',' |##|',' <###>'],6);
    put(9,8,[' .======.','/###::##|','|###::##|','|###::##|','|###::##|','|###::##|','|###::##|','|###::##|',' \\##::##|','  \\====/'],1);
    put(16,9,['/||',' ||',' ||',' ||'],2);put(18,13,['()'],3);
    put(12,15,['===O==='],6);put(9,10,['\\',' \\','  \\','   \\','    \\'],6);
    put(12,2,[' .----.','/######\\','|####|.\\','|####|o >',' \\###|_/','  \\==/'],id==='orren'?4:1);
    put(17,5,['.\\','o >','_/'],3);put(10,3,['/##','|##',' \\#'],2);
    put(10,16,['+---+','|::o|','+---+'],6);
  }else{
    put(10,19,walk?(step===1?['/||   ||','|##   ||','<##>  |##>']:[' ||   ||\\',' ||   ##|','<##| <##>']):[' ||   ||','|##   ##|','<##> <##>'],6);
    put(7,8,['   .=======.','  /##:::::##\\',' /###:::::###\\',' |###:::::###|',' |###:::::###|',' |###:::::###|',' |###:::::###|','  |##:::::##|','  /##:::::##\\',' /###:::::###\\',' \\==========/'],1);
    put(7,9,[' /|         |\\',' ||         ||',' ||         ||',' ||         ||'],2);
    put(7,13,walk&&step===1?[' ()',' |:|']:['()'],3);put(20,13,walk&&step===2?[' ()',' |:|']:['()'],3);
    put(10,15,['====[+]===='],6);put(8,18,['/::::::::::\\'],2);
    if(back){
      put(10,2,[' .-------.','/#########\\','|##:::::##|','|##:::::##|',' \\#######/','  \\=====/'],1);
      put(11,3,['.:::::.','|:::::|',' \\:::/'],2);
      put(10,9,['|:  |  :|','|:  |  :|','|:  |  :|','|:  |  :|','|:  |  :|'],2);
      put(10,8,['\\',' \\','  \\','   \\','    \\','     \\'],6);put(17,14,['+---+','|::o|','+---+'],6);
    }else{
      put(10,2,[' .-------.','/#########\\','|# .---. #|','|# |o o| #|','|# | ^ | #|',' \\#\\_=_/#/','  \\=====/'],1);
      put(13,4,['.---.','|o o|','| ^ |','\\_=/'],3);put(10,3,['/##','|#'],2);put(18,3,['##\\',' #|'],2);
      put(12,9,['\\  *  /',' \\ | /','  \\|/','   |'],2);put(13,10,['*'],7);
      put(10,10,['\\',' \\','  \\','   \\','    \\'],6);put(18,15,['+---+','|::o|','+---+'],6);
    }
  }
  // Identity layers carry each inhabitant's silhouette and equipment in every direction.
  if(id==='hero'){
    put(side?7:5,12,[' +','-+-',' |',' |',' |',' |',' |',' v'],5);
    put(side?7:5,15,['|','|','|','v'],6);
  }else if(id==='mira'){
    if(!back)put(side?12:10,6,['%','%','%','%'],4);
    put(side?22:24,10,[' _','/ \\','| |','+-+','|*|','|#|','+-+'],6);
    put(side?23:25,14,['*','#'],7);put(side?19:21,11,['---'],3);
    if(!side)put(9,17,['/|:::::::|\\',' |:::::::|'],2);
  }else if(id==='orren'){
    clear(9,1,14,8);
    if(side){put(12,2,['.^^^^^.','|%%%%%%\\','|%%%|. \\',' \\%%|o  >','  |%|___/','  |%%%#/','   \\##/'],4);put(17,4,['. \\','o  >','___/'],3);}
    else if(back)put(10,2,[' .^^^^^^^.','/%%%%%%%%%\\','|%%%%%%%%%|','|%%%%%%%%%|',' \\%%%%%%%/','  |%%%%%|','  |=====|'],4);
    else {put(10,2,[' .^^^^^^^.','/%%%%%%%%%\\','|% _____ %|','|%|     |%|',' \\|     |/','  |#####|','  \\#####/'],4);put(13,4,['_____','o _ o','| ^ |'],3);put(12,7,['\\#####/',' \\###/'],4);}
    put(side?13:10,10,side?['+====|','|o:::|','|::::|','|::::|','|::::|','|o:::|','+====+']:['|o=======o|','|:::::::::|','|: .---. :|','|: |:::| :|','|: \\___/ :|','|:::::::::|','+=========+'],6);
    put(23,10,['[###]','[###]','  |','  |','  |','  |'],5);put(25,13,['|','|','|','|'],6);
    put(21,13,['--()'],3);
    if(!side)put(7,11,['||','||'],3);
  }else if(id==='lys'){
    clear(9,1,14,8);
    if(side){put(12,2,[' .----.','/%%%%%%\\','|%%%%|.\\','|%%%%|o >','|%%%%|_/',' \\%%%/'],4);put(17,4,['.\\','o >','_/'],3);put(11,5,['%','%','%','%','%','%'],4);}
    else if(back){put(10,2,[' .-------.','/%%\'|\'%%%\\','|%%:|:%%%|','|%%:|:%%%|',' \\%:|:%%/','  %%|%%%','  %%|%%%'],4);}
    else{put(10,2,[' .-------.','/%%%\'\'%%%%\\','|%%     %%|','|%|     |%|','|%|     |%|',' % \\___/ %',' %       %',' %       %'],4);put(13,4,['.---.','|. .|','| ^ |','\\_-_/'],3);put(10,5,['%','%','%','%','%','%'],4);put(20,5,['%','%','%','%','%','%'],4);}
    put(side?20:22,15,['.v.','{*}','{v}','`-\''],1);put(side?21:23,15,['v'],2);
    put(side?8:7,14,[' _','|:|','|*|','`-\''],7);
    if(!side)put(9,18,['/v:v:v:v:v\\'],2);
  }else if(id==='bard'){
    clear(9,1,14,8);
    if(side){put(13,4,['%%%|.\\','%%%|o >',' %%|_/','  %%/'],4);put(17,4,['.\\','o >','_/'],3);}
    else if(back)put(11,4,['%%%%%%%%%','|%%%%%%%|',' \\%%%%%/','  %%%%%'],4);
    else{put(11,4,['%%     %%','%|     |%','%|     |%','  \\___/'],4);put(13,4,['.---.','|. .|','| ^ |','\\_-_/'],3);}
    put(10,1,['     /','    /',' .-===-.','/#######\\','=========='],6);put(14,1,['/','/'],7);
    if(!back){if(side)put(17,6,['o >','__/'],3);else put(13,6,['|. .|','| ^ |','\\_-_/'],3);}
    if(!back)put(side?17:12,8,['==','||','||'],5);
    put(side?21:23,9,['|','|','|','|','|'],6);
    put(side?18:20,13,[' .-|- .','/::|::\\','|:-O-:|','|::|::|','\\::|::/',' `---\''],6);
    put(side?21:23,13,['|','|','O','|','|'],7);
  }
  if(facing==='left'){
    const swap={'/':'\\','\\':'/','(' :')',')':'(','<':'>','>':'<','{':'}','}':'{'};
    for(let y=0;y<h;y++)for(let x=0;x<Math.floor(w/2);x++){
      const a=y*w+x,b=y*w+w-1-x,ga=String.fromCharCode(glyphs[a]),gb=String.fromCharCode(glyphs[b]);
      [glyphs[a],glyphs[b]]=[(swap[gb]||gb).charCodeAt(0),(swap[ga]||ga).charCodeAt(0)];[inks[a],inks[b]]=[inks[b],inks[a]];
    }
    for(let y=0;y<h;y++){const i=y*w+Math.floor(w/2),ch=String.fromCharCode(glyphs[i]);glyphs[i]=(swap[ch]||ch).charCodeAt(0);}
  }
  return {width:w,height:h,glyphs,inks,colors:profile.colors,anchor:{x:14,y:22}};
}

// Tiny glyphs have little ink coverage on the map. Lift display colors
// without changing the original palettes or the ASCII artwork.
export function actorDisplayPalette(colors){
  return colors.map(color=>'#'+[1,3,5].map(offset=>{
    const channel=parseInt(color.slice(offset,offset+2),16);
    return Math.round(255*(channel/255)**.78).toString(16).padStart(2,'0');
  }).join(''));
}

export function drawActor(context,frame,cw,ch,colors=frame.colors){
  context.font=`600 ${ch*.87}px Consolas, "Liberation Mono", monospace`;
  const originalAlpha=context.globalAlpha;
  for(let y=0;y<frame.height;y++)for(let x=0;x<frame.width;x++){
    const i=y*frame.width+x,code=frame.glyphs[i];if(code===32)continue;
    if(frame.coverage)context.globalAlpha=originalAlpha*frame.coverage[i]/255;
    // A dark backing belongs only to occupied glyph cells; silhouette gaps remain transparent.
    context.fillStyle=frame.backing||frame.colors[0];context.fillRect(x*cw,y*ch,cw+.25,ch+.25);
    context.fillStyle=colors[frame.inks[i]];context.fillText(String.fromCharCode(code),x*cw,(y+.79)*ch);
  }
  if(frame.coverage)context.globalAlpha=originalAlpha;
}
