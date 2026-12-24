import { INKS, SCALE_X, SCALE_Y, hash, cameraFor } from './ascii-scene.mjs';
import { actorFrame, actorPoseForStep, drawActor, actorDisplayPalette } from './pilot-actors.mjs';
import { WALK_CYCLE_MS, strideForStep, walkPoseForPhase } from './movement.mjs';
import { ENEMY_SPRITES, enemySpriteFor, enemyIsBoss, enemyCreatureFor } from './pilot-enemies.mjs';
import { heroIdlePose } from './playable-traveler.mjs';
import { creatureFrame } from './playable-creatures.mjs';
import { propFrame } from './playable-props.mjs';
import { propDisplayColors, propOcclusionAlpha, propVariation } from './prop-variation.mjs';
import { DEFAULT_TRAVELER_APPEARANCE } from './traveler-appearance.mjs';
import { gridFrame } from './grid-sprite.mjs';

const rgb=INKS.map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)));
const BACKGROUNDS=['#101a13','#090f10'];

// Label coordinates are in world pixels, while the visible interval follows
// the camera. Prefer a clear side of the actor and keep text in the viewport.
export function actorLabelLeft(left,width,textWidth,viewLeft,viewWidth,preferLeft=false){
  const inset=4,gap=5,lo=viewLeft+inset,hi=viewLeft+viewWidth-inset-textWidth;
  const before=left-gap-textWidth,after=left+width+gap;
  const fits=value=>value>=lo&&value<=hi;
  const preferred=preferLeft?before:after,alternate=preferLeft?after:before;
  const target=fits(preferred)?preferred:fits(alternate)?alternate:preferred;
  return Math.max(lo,Math.min(Math.max(lo,hi),target));
}
export class PilotCanvas {
  constructor(canvas,scene,{frameForActor=actorFrame,propFrameFor=propFrame}={}){
    this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});this.scene=scene;
    this.frameForActor=frameForActor;
    this.propFrameFor=propFrameFor;
    this.fontSize=6.5;this.night=true;this.overview=false;this.caches=new Map();this.camera={x:0,y:0};
    this.width=1;this.height=1;this.dpr=1;this.dirty=true;this.actorCaches=new Map();this.propCaches=new Map();this.puffs=[];this.lastHeroStride=0;
  }
  resize(width,height,dpr=1){this.width=Math.max(1,width);this.height=Math.max(1,height);this.dpr=Math.min(2,dpr);this.canvas.width=Math.round(this.width*this.dpr);this.canvas.height=Math.round(this.height*this.dpr);this.dirty=true;}
  dimensions(){
    const c=this.ctx;c.font='600 10px Consolas, "Liberation Mono", monospace';const aspect=c.measureText('M').width/10;
    const size=this.overview?Math.min(this.width/(this.scene.width*aspect),this.height/(this.scene.height*aspect*2)):this.fontSize;
    return {size,cw:size*aspect,ch:size*aspect*2};
  }
  colors(ink,x,y,phase=0,extra=0){
    const source=rgb[ink],night=this.night;let warm=extra;
    // A cheap bump response keeps each flame and lantern readable as a light source.
    const relief=Math.sin(x*.72+phase*.12)+Math.cos(y*.88-phase*.1);
    if(night)for(const light of this.scene.lights){const d=Math.hypot(x-light.x,(y-light.y)*2)/light.r;if(d<1)warm+=((1-d)**2)*light.power*(1+.06*Math.sin(phase*.8))*(1+.1*relief);}
    warm=Math.min(.88,warm);
    const moon=night?.035+.018*Math.sin(phase*.25+x*.035+y*.028):0;
    const lit=night?Math.min(1,warm*2.2+moon*3+(this.scene.ambient??.18)):1;
    const dim=.45+.55*lit;
    const out=source.map((v,i)=>Math.min(255,Math.round(Math.min(255,v*(night?[.82,.9,.96][i]:1)*dim+(night?[116,73,24][i]:[16,10,0][i])*warm+(night?[-9,5,13][i]:[0,0,0][i])*moon)/17)*17));
    const shade=ink>=16&&ink<=19?.16:ink>=8&&ink<=12?.15:0;
    const bg=source.map((v,i)=>Math.round(Math.min(255,((shade?v*shade:[9,15,16][i])+(night?[37,23,6][i]*warm:0))*dim)));
    if(this.scene.ground[y*this.scene.width+x]===1)return {fg:'rgb('+out.join(',')+')',bg:this.night?'#0a1a20':'#142d32'};
    return {fg:'rgb('+out.join(',')+')',bg:'rgb('+bg.join(',')+')'};
  }
  prepareAtlas(){
    const key=[this.cells.size.toFixed(3),this.dpr].join(':');if(this.atlasKey===key)return;
    this.atlasKey=key;this.atlas=document.createElement('canvas');this.atlas.width=2048;this.atlas.height=2048;
    this.atlasCtx=this.atlas.getContext('2d');this.atlasCtx.font=`600 ${this.cells.size*this.dpr}px Consolas, "Liberation Mono", monospace`;
    this.slotW=Math.ceil(this.cells.cw*this.dpr)+2;this.slotH=Math.ceil(this.cells.ch*this.dpr)+2;
    this.slotColumns=Math.floor(2048/this.slotW);this.slots=new Map();this.environment=null;
  }
  cell(ctx,x,y,code,ink,phase=0,extra=0,erase=true){
    const {cw,ch}=this.cells;
    const colors=this.colors(ink,x,y,phase,extra);
    if(erase){ctx.fillStyle=colors.bg;ctx.fillRect(x*cw,y*ch,cw+.4,ch+.4);}
    if(code===32){if(extra>.15&&hash(x,y)%3===0)code=46;else return;}
    const color=colors.fg,key=code+':'+color;let slot=this.slots.get(key);
    if(!slot){
      const n=this.slots.size,sx=(n%this.slotColumns)*this.slotW,sy=Math.floor(n/this.slotColumns)*this.slotH;
      if(sy+this.slotH>2048){ctx.fillStyle=color;ctx.fillText(String.fromCharCode(code),x*cw,(y+.79)*ch);return;}
      this.atlasCtx.fillStyle=color;this.atlasCtx.fillText(String.fromCharCode(code),sx+1,sy+1+.79*ch*this.dpr);
      slot={x:sx+1,y:sy+1};this.slots.set(key,slot);
    }
    ctx.drawImage(this.atlas,slot.x,slot.y,this.slotW-2,this.slotH-2,x*cw,y*ch,(this.slotW-2)/this.dpr,(this.slotH-2)/this.dpr);
  }
  baseLayer(){
    const {size,cw,ch}=this.cells,key=[size.toFixed(3),this.night,this.dpr].join(':');
    if(this.caches.has(key))return this.caches.get(key);
    const cache=document.createElement('canvas');cache.width=Math.ceil(this.scene.width*cw*this.dpr);cache.height=Math.ceil(this.scene.height*ch*this.dpr);
    const c=cache.getContext('2d',{alpha:false});c.scale(this.dpr,this.dpr);c.font=`600 ${size}px Consolas, "Liberation Mono", monospace`;
    c.fillStyle=BACKGROUNDS[this.night?1:0];c.fillRect(0,0,cache.width,cache.height);
    const s=this.scene;
    for(let y=0;y<s.height;y++)for(let x=0;x<s.width;x++){const i=y*s.width+x;this.cell(c,x,y,s.glyphs[i],s.inks[i],0,0,true);}
    if(this.caches.size>=4){const oldest=this.caches.keys().next().value;this.caches.get(oldest).width=0;this.caches.delete(oldest);}
    this.caches.set(key,cache);return cache;
  }
  paint(state,visual,time,animate=true,snap=false){
    const started=performance.now(),c=this.ctx,s=this.scene;this.cells=this.dimensions();this.prepareAtlas();const {cw,ch,size}=this.cells;
    const worldWidth=s.width*cw,worldHeight=s.height*ch;
    const target=cameraFor((visual.x+.5)*SCALE_X*cw,(visual.y+.5)*SCALE_Y*ch,worldWidth,worldHeight,this.width,this.height);
    if(snap||this.dirty)this.camera=target;else{this.camera.x+=(target.x-this.camera.x)*.28;this.camera.y+=(target.y-this.camera.y)*.28;}
    const marginX=Math.max(0,(this.width-worldWidth)/2),marginY=Math.max(0,(this.height-worldHeight)/2);
    c.setTransform(this.dpr,0,0,this.dpr,0,0);c.imageSmoothingEnabled=false;c.fillStyle='#080f0e';c.fillRect(0,0,this.width,this.height);
    c.save();c.translate(marginX-this.camera.x,marginY-this.camera.y);
    const base=this.baseLayer();
    c.font=`600 ${size}px Consolas, "Liberation Mono", monospace`;
    const left=Math.floor(this.camera.x/cw)-2,right=Math.ceil((this.camera.x+this.width)/cw)+2,top=Math.floor(this.camera.y/ch)-2,bottom=Math.ceil((this.camera.y+this.height)/ch)+2;
    const visible=(x,y)=>x>=left&&x<right&&y>=top&&y<bottom;
    const phase=animate?Math.floor(time/140):0;
    const waterAt=(x,y)=>{if(hash(x,phase>>1)%41===0)return {code:42,ink:21};const wave=Math.sin(x*.2-phase*.3)+Math.cos(y*.27+phase*.2);return {code:wave>1.1?126:wave<-.7?45:46,ink:wave>1.4?15:wave>.15?14:13};};
    // Water, reflections, drifting air, foliage and grass share a cached frame at seven phases/s.
    // The main camera and actors can move at 30 frames/s without repainting the world.
    const inView=(x,y)=>x>=left-4&&x<right+4&&y>=top-4&&y<bottom+4;
    const wrap=(value,max)=>((Math.round(value)%max)+max)%max;
    const echoAt=(echo)=>{
      const ripple=Math.round(Math.sin(echo.y*.72+phase*.45)+Math.sin(echo.x*.22-phase*.3));
      const x=echo.x+ripple;
      if(!inView(x,echo.y)||s.ground[echo.y*s.width+x]!==1)return null;
      return {x,y:echo.y,code:echo.code,ink:echo.ink};
    };
    const foamAt=(mark)=>{
      const code=mark.open[0]||mark.open[1]?(phase%2===0?126:45):mark.open[2]||mark.open[3]?(phase%2===0?124:33):(phase%2===0?111:46);
      return {code,ink:15};
    };
    const moonAt=(cell)=>{
      if(cell.shape<=.34)return {code:hash(cell.x,phase>>2)%2===0?79:48,ink:21};
      if(cell.shape<=.7)return {code:phase%2===0?111:46,ink:15};
      return {code:cell.x<s.moon.x?40:41,ink:14};
    };
    if(animate){
      if(!this.environment||this.environment.base!==base){const layer=document.createElement('canvas');layer.width=base.width;layer.height=base.height;this.environment={layer,base,phase:-1};}
      const env=this.environment;
      if(env.phase!==phase){
        const ec=env.layer.getContext('2d',{alpha:false});ec.setTransform(1,0,0,1,0,0);ec.drawImage(base,0,0);ec.setTransform(this.dpr,0,0,this.dpr,0,0);ec.imageSmoothingEnabled=false;ec.font=c.font;
        for(const i of s.water){const x=i%s.width,y=Math.floor(i/s.width);if(!inView(x,y))continue;const a=waterAt(x,y);this.cell(ec,x,y,a.code,a.ink,phase);}
        for(const echo of s.echoes||[]){const reflected=echoAt(echo);if(reflected)this.cell(ec,reflected.x,reflected.y,reflected.code,reflected.ink,phase,.08);}
        if(s.moon){
          for(const cell of s.moon.cells){if(!inView(cell.x,cell.y))continue;const disc=moonAt(cell);this.cell(ec,cell.x,cell.y,disc.code,disc.ink,phase,.12);}
          for(const drop of s.moon.streak){
            if(!inView(drop.x,drop.y))continue;
            const sway=Math.round(Math.sin(phase*.5+drop.distance*.35));
            const x=drop.x+sway;
            if(s.ground[drop.y*s.width+x]!==1)continue;
            this.cell(ec,x,drop.y,phase%3===0?124:phase%3===1?33:58,15,phase,.12);
          }
        }
        for(const mark of s.foam||[]){if(!inView(mark.x,mark.y))continue;const edge=foamAt(mark);this.cell(ec,mark.x,mark.y,edge.code,edge.ink,phase,.1);}
        for(const mote of s.drift?.items||[]){
          const style=s.drift.style;
          const x=wrap(mote.x+phase*style.dx*mote.speed,s.width),y=wrap(mote.y+phase*style.dy*mote.speed,s.height);
          if(!inView(x,y))continue;
          this.cell(ec,x,y,mote.code,mote.ink,phase);
        }
        for(const i of s.lava||[]){const x=i%s.width,y=Math.floor(i/s.width);if(!inView(x,y))continue;const ember=Math.sin(x*.31+phase*.35)+Math.cos(y*.43-phase*.28);this.cell(ec,x,y,ember>1.15?94:ember<-.35?126:42,ember>1.15?27:35,phase);}
        for(const i of s.grass){const x=i%s.width,y=Math.floor(i/s.width);if(!inView(x,y))continue;if(Math.sin(x*.08+y*.2-phase*.2)>.7)this.cell(ec,x,y,phase%4<2?47:92,s.inks[i]+(phase%3===0?1:0),phase);}
        for(const i of s.foliage){const x=i%s.width,y=Math.floor(i/s.width);if(!inView(x,y))continue;if(hash(x,phase>>2)%4===0)this.cell(ec,x,y,s.glyphs[i],s.inks[i],phase,phase%3===0?.18:0);}
        for(const i of s.rims||[]){const x=i%s.width,y=Math.floor(i/s.width);if(!inView(x,y))continue;if(phase%2===0)this.cell(ec,x,y,s.glyphs[i],s.inks[i],phase,.3);}
        env.phase=phase;
      }
      c.drawImage(env.layer,0,0,base.width/this.dpr,base.height/this.dpr);
    }else c.drawImage(base,0,0,base.width/this.dpr,base.height/this.dpr);
    const lightPatch=(cx,cy,r,power)=>{
      for(let y=Math.max(0,Math.floor(cy-r/2));y<Math.min(s.height,cy+r/2);y++)for(let x=Math.max(0,Math.floor(cx-r));x<Math.min(s.width,cx+r);x++){
        if(!visible(x,y))continue;const d=Math.hypot(x-cx,(y-cy)*2)/r;if(d>=1)continue;
        const i=y*s.width+x,a=s.ground[i]===1&&animate?waterAt(x,y):{code:s.glyphs[i],ink:s.inks[i]};
        const relief=Math.sin(x*.72+phase*.12)+Math.cos(y*.88-phase*.1);
        this.cell(c,x,y,a.code,a.ink,phase,Math.max(0,power*((1-d)**2)*(1+.1*relief)));
      }
    };
    if(this.night){const fires=s.fires||(s.fire?[s.fire]:[]);for(const fire of fires)if(animate)lightPatch(fire.x,fire.y,19,.12+.08*Math.sin(phase+fire.x));lightPatch((visual.x+.5)*SCALE_X,(visual.y+.5)*SCALE_Y,22,.55);}
    // Complete houses replace the authored facade art. Clear every covered 8x3
    // block before the sprites are painted so no old roof glyph shows through
    // the transparent pixels of the pair.
    const houseCovers=[];
    for(const prop of s.props||[]){
      const b=prop.building;
      if(!b||houseCovers.some(cover=>cover.x===b.x&&cover.y===b.y&&cover.width===b.width&&cover.height===b.height))continue;
      houseCovers.push(b);
    }
    for(const b of houseCovers)for(let y=Math.max(0,b.y);y<Math.min(s.height,b.y+b.height);y++)for(let x=Math.max(0,b.x);x<Math.min(s.width,b.x+b.width);x++)this.cell(c,x,y,32,s.inks[y*s.width+x],phase,0,true);
    const stamp=(x,y,rows,ink)=>rows.forEach((r,dy)=>[...r].forEach((g,dx)=>{if(g!==' ')this.cell(c,Math.round(x)+dx,Math.round(y)+dy,g.charCodeAt(0),ink,phase,0,false);}));
    const stampSprite=(x,y,sprite)=>{sprite.rows.forEach((row,dy)=>[...row].forEach((g,dx)=>{const ink=sprite.palette[g];if(ink===undefined)return;this.cell(c,Math.round(x)+dx,Math.round(y)+dy,g.charCodeAt(0),ink,phase,0,false);}));};
    const plate=(text,x,y,font,color,align='left')=>{
      c.save();c.font=font;const width=c.measureText(text).width;
      const left=align==='center'?x-width/2:x;
      c.fillStyle='rgba(3,6,6,.72)';c.fillRect(left-4,y-size-7,width+8,size+8);
      c.fillStyle=color;c.fillText(text,left,y);c.restore();
      return width;
    };
    const nearestLight=(x,y)=>{
      let best=null,distance=Infinity;
      for(const light of this.scene.lights||[]){const d=Math.hypot(x-light.x,(y-light.y)*2);if(d<distance){distance=d;best=light;}}
      return best||{x,y:y-24};
    };
    const actorShadow=(ax,ay)=>{
      const light=nearestLight(ax,ay),dx=ax-light.x,dy=(ay-light.y)*2,length=Math.hypot(dx,dy)||1;
      const reach=Math.min(7,2+length*.025);
      const shadowX=ax+dx/length*reach,shadowY=ay+dy/length*.8+1;
      stamp(shadowX-5,shadowY,['  ....... ',' ......... ','  ....... '],4);
    };
    const fireFrames=[['   .   ','  .|.  ',' /#|\\ ','<*##*>',' \\++/ '],[' . :   ','   !   ',' /+|\\ ','<##*#>',' \\++/ '],['    .  ','  :|.  ',' /#|\\ ','<*++*>',' \\##/ ']];
    for(const fire of s.fires||(s.fire?[s.fire]:[])){
      stamp(fire.x-3,fire.y-4,fireFrames[phase%3],20);stamp(fire.x-1,fire.y-1,['+*+'],21);
      if(animate)for(let i=0;i<6;i++)stamp(fire.x+(hash(i+fire.x,phase>>3)%13)-6,fire.y-3-(phase+i*3)%11,[phase%2?'.':"'"],20);
    }
    for(const vent of s.smoke||[]){
      if(!animate)continue;
      for(let k=0;k<3;k++){
        const age=(phase+k*2)%6,yy=Math.round(vent.y-2-age),xx=Math.round(vent.x+Math.sin(phase*.5+k)*1.5);
        if(!inView(xx,yy))continue;
        this.cell(c,xx,yy,age<2?39:age<4?59:46,24,phase,0,false);
      }
    }
    const actor=(x,y,id,name,hero=false)=>{
      const facing=hero?state.facing:'down',stride=hero?(visual.walking?(visual.stride||strideForStep(visual.step||0)):0):0;
      const appearance=hero?(visual.appearance??state.appearance??DEFAULT_TRAVELER_APPEARANCE):null;
      if(hero){if(visual.walking&&animate&&stride!==this.lastHeroStride){this.lastHeroStride=stride;this.puffs.push({x:(x+.5)*SCALE_X,y:(y+.5)*SCALE_Y+1,until:time+220});}else if(!visual.walking)this.lastHeroStride=0;}
      const pose=hero?(visual.walking?(visual.pose??actorPoseForStep(id,visual.poseStep??visual.step??0,visual.stride)):(visual.idlePose??(animate?heroIdlePose(time):0))):0;
      const key=[id,appearance,facing,pose,size.toFixed(3),this.dpr].join(':');let sprite=this.actorCaches.get(key);
      if(!sprite){
        const frame=this.frameForActor(id,facing,pose,appearance),scale=frame.scale??.4;
        // One display character per sprite cell: the silhouette stays, the art
        // stops dissolving into sub-pixel moire.
        const art=gridFrame(frame,frame.width*scale,frame.height*scale);
        const layer=document.createElement('canvas');
        layer.width=Math.ceil(art.width*cw*this.dpr);layer.height=Math.ceil(art.height*ch*this.dpr);
        const sc=layer.getContext('2d');sc.scale(this.dpr,this.dpr);
        const colors=actorDisplayPalette(art.colors);
        drawActor(sc,art,cw,ch,colors);
        sprite={layer,frame:art,acw:cw,ach:ch};
        if(this.actorCaches.size>=60){const oldest=this.actorCaches.keys().next().value;this.actorCaches.get(oldest).layer.width=0;this.actorCaches.delete(oldest);}
        this.actorCaches.set(key,sprite);
      }
      const ax=(x+.5)*SCALE_X,ay=(y+.5)*SCALE_Y+1;
      actorShadow(ax,ay);
      const breathe=!hero&&animate?Math.sin(time/700+x*1.7+y)*0.8:0;
      const gait=hero&&visual.walking?(visual.gaitPhase??0):0;
      const bob=hero&&visual.walking?-Math.abs(Math.sin(gait*2*Math.PI/WALK_CYCLE_MS))*ch*.025:0;
      const left=ax*cw-sprite.frame.anchor.x*sprite.acw,top=ay*ch-sprite.frame.anchor.y*sprite.ach+breathe+bob;
      c.drawImage(sprite.layer,left,top,sprite.layer.width/this.dpr,sprite.layer.height/this.dpr);
      const font=`600 ${Math.max(9,size*1.1)}px Consolas, "Liberation Mono", monospace`;
      const label=hero?'VOUS':name;
      if(hero)plate(label,ax*cw,top-5,font,INKS[21],'center');
      else{
        const nearLeft=x<=visual.x&&Math.abs(x-visual.x)+Math.abs(y-visual.y)<3;
        c.save();c.font=font;const labelWidth=c.measureText(label).width;c.restore();
        const labelX=actorLabelLeft(left,sprite.frame.width*sprite.acw,labelWidth,
          this.camera.x-marginX,this.width,nearLeft);
        plate(label,labelX,(ay-2)*ch,font,INKS[20]);
      }
    };
    c.save();c.font=`600 ${Math.max(10,size*1.2)}px Consolas, "Liberation Mono", monospace`;c.fillStyle=INKS[10];
    for(const label of s.labels||[])plate(label.text,label.x*cw,label.y*ch,`600 ${Math.max(10,size*1.2)}px Consolas, "Liberation Mono", monospace`,INKS[label.ink||10],'center');
    const actors=[],questLabels=[];
    const guardedFoeVisible=s.relic?.guarded&&s.area.entities.some(e=>e.enemy==='sentinel'&&visible(e.x*SCALE_X,e.y*SCALE_Y));
    if(s.relic){
      const cx=54.5*SCALE_X,cy=12*SCALE_Y;
      if(s.relic.guarded){if(this.night)lightPatch(cx,cy,15,.5);stamp(cx-2,cy-2,[' .|. ','< * >',' \\_/ '],27);}
      else stamp(cx-2,cy-1,[' ___ ','( . )'],12);
      if(!guardedFoeVisible)questLabels.push({text:s.relic.guarded?'BRAISE GARDEE':'BRAISE EMPORTEE',x:cx*cw,y:(cy-(s.relic.guarded?7:5))*ch,ink:s.relic.guarded?21:12});
    }
    const beacons=[];
    for(const fire of s.fires||(s.fire?[s.fire]:[]))beacons.push({x:(fire.x-.5)/SCALE_X,y:(fire.y-.5)/SCALE_Y,ink:20});
    const liveEntityIds=new Set(s.area.entities.map(entity=>entity.id));
    const props=(s.props||[]).filter(prop=>!prop.entityId||liveEntityIds.has(prop.entityId));
    const propEntityIds=new Set(props.filter(prop=>prop.entityId).map(prop=>prop.entityId));
    const actorSprites={elder:'mira',smith:'orren',healer:'lys',bard:'bard',questgiver:'mira',storychoice:'bard',worldguide:'mira'};
    for(const e of s.area.entities){
      if(!visible(e.x*SCALE_X,e.y*SCALE_Y))continue;
      const sprite=e.art||actorSprites[e.type];
      if(sprite)actors.push({x:e.x,y:e.y,id:sprite,name:e.id==='bard'?'Musicien':e.name.split(',')[0].split(' ')[0]});
      else if(e.type==='chest'&&!propEntityIds.has(e.id))stamp(e.x*SCALE_X,e.y*SCALE_Y,['+====+','|:[]:|','+----+'],10);
      else if(e.type==='portal'){stamp(e.x*SCALE_X,(e.y+.5)*SCALE_Y,['> >'],7);beacons.push({x:e.x,y:e.y,ink:15});}
      else if(['rift','rift-stairs','rift-exit','puzzle'].includes(e.type)){stamp(e.x*SCALE_X,(e.y+.5)*SCALE_Y,[e.type==='rift-exit'?'< <':'&'],29);beacons.push({x:e.x,y:e.y,ink:29});}
      else if(e.type==='runes'){
        const cx=(e.x+.5)*SCALE_X,cy=(e.y+.5)*SCALE_Y,awake=s.runes?.awake||0;
        if(this.night)for(let rune=0;rune<awake;rune++)lightPatch(cx-1+rune*3,cy,4,.35);
        for(let rune=0;rune<3;rune++){
          const ink=rune<awake?[28,29,27][rune]:12,x=cx-2+rune*3;
          stamp(x,cy-2,['.-.','|'+['Y','O','*'][rune]+'|',"'-'"],ink);
        }
        stamp(cx+1,cy+2,[' & '],awake===3?21:28);
        questLabels.push({text:s.runes?.complete?'SCEAU OBTENU':`RUNES ${awake}/3`,x:(cx+2)*cw,y:(cy+5)*ch,ink:awake===3?21:28});
      }
      else if(e.type==='enemy'){
        actors.push({x:e.x,y:e.y,foe:{sprite:enemySpriteFor(e),enemy:e.enemy,boss:enemyIsBoss(e),elite:e.elite||null,name:String(e.name||'INCONNU').split(',')[0].trim().split(' ')[0].toUpperCase()}});
      }
      else if(e.type==='door'){stamp(e.x*SCALE_X+3,e.y*SCALE_Y+1,['__','||'],e.name.startsWith('Sortie')?21:10);}
      else if(e.type==='notice'){
        stamp(e.x*SCALE_X,(e.y+.5)*SCALE_Y,['[?]'],31);
        questLabels.push({text:'A LIRE',x:(e.x+.5)*SCALE_X*cw,y:(e.y+1.7)*SCALE_Y*ch,ink:31});
      }
      else if(e.type==='lore')stamp(e.x*SCALE_X,(e.y+.5)*SCALE_Y,[' ? '],29);
      else if(e.type==='inscription'){
        stamp(e.x*SCALE_X,(e.y+.5)*SCALE_Y,['[?]'],31);
        questLabels.push({text:'INSCRIPTION',x:(e.x+.5)*SCALE_X*cw,y:(e.y+1.7)*SCALE_Y*ch,ink:31});
      }
      else if(['resource','herb'].includes(e.type))stamp(e.x*SCALE_X,(e.y+.5)*SCALE_Y,[' ! '],20);
      else if(e.type==='delve-altar'){
        stamp(e.x*SCALE_X,(e.y+.5)*SCALE_Y,[' _ ','[&]',"'-'"],28);
        questLabels.push({text:'AUTEL',x:(e.x+.5)*SCALE_X*cw,y:(e.y+2)*SCALE_Y*ch,ink:28});
      }
      else if(e.type==='delve-trap'){
        stamp(e.x*SCALE_X,(e.y+.5)*SCALE_Y,['/\\/','\\/\\'],15);
        questLabels.push({text:'DALLE',x:(e.x+.5)*SCALE_X*cw,y:(e.y+2)*SCALE_Y*ch,ink:15});
      }
      else if(e.type==='delve-echo'){
        stamp(e.x*SCALE_X,(e.y+.5)*SCALE_Y,['[?]'],29);
        questLabels.push({text:'GRAVURE',x:(e.x+.5)*SCALE_X*cw,y:(e.y+1.7)*SCALE_Y*ch,ink:29});
      }
      else if(e.type==='worldending')stamp(e.x*SCALE_X,(e.y+.5)*SCALE_Y,['[*]'],21);
    }
    for(const prop of props){
      if(visible(prop.x*SCALE_X,prop.y*SCALE_Y))actors.push({x:prop.x,y:prop.y,id:prop.id,prop});
    }
    actors.push({x:visual.x,y:visual.y,id:'hero',name:'',hero:true});
    const heroOccluder={x:(visual.x+.5)*SCALE_X,y:(visual.y+.5)*SCALE_Y+1};
    const drawProp=(entry)=>{
      const prop=entry.prop,frame=this.propFrameFor(prop.asset,prop.facing),variation=propVariation(prop);
      const scale=(prop.scale??frame.scale)*variation.scale;
      const key=['static-prop',prop.asset,prop.facing,variation.key,scale.toFixed(3),size.toFixed(3),this.dpr].join(':');
      let cached=this.propCaches.get(key);
      if(!cached){
        const art=gridFrame(frame,frame.width*scale,frame.height*scale);
        const layer=document.createElement('canvas');
        layer.width=Math.ceil(art.width*cw*this.dpr);layer.height=Math.ceil(art.height*ch*this.dpr);
        const context=layer.getContext('2d');context.scale(this.dpr,this.dpr);
        if(variation.mirror){context.translate(art.width*cw,0);context.scale(-1,1);}
        drawActor(context,art,cw,ch,propDisplayColors(actorDisplayPalette(art.colors),variation));
        if(variation.mirror)context.setTransform(this.dpr,0,0,this.dpr,0,0);
        cached={layer,acw:cw,ach:ch,frame:art,occluderFrame:frame};
        if(this.propCaches.size>=240){const oldest=this.propCaches.keys().next().value;this.propCaches.get(oldest).layer.width=0;this.propCaches.delete(oldest);}
        this.propCaches.set(key,cached);
      }
      const ax=prop.x*SCALE_X+variation.offsetTiles*SCALE_X,ay=prop.y*SCALE_Y;
      actorShadow(ax,ay);
      const previousAlpha=c.globalAlpha;
      c.globalAlpha=propOcclusionAlpha(prop,cached.occluderFrame,scale,heroOccluder,{x:prop.x*SCALE_X,y:prop.y*SCALE_Y});
      c.drawImage(cached.layer,ax*cw-cached.frame.anchor.x*cached.acw,ay*ch-cached.frame.anchor.y*cached.ach,
        cached.layer.width/this.dpr,cached.layer.height/this.dpr);
      c.globalAlpha=previousAlpha;
    };
    const drawFoe=(entry)=>{
      const ax=(entry.x+.5)*SCALE_X,ay=(entry.y+.5)*SCALE_Y+1;
      actorShadow(ax,ay);
      let top;
      const creature=enemyCreatureFor(entry.foe);
      if(creature){
        const dx=visual.x-entry.x,dy=visual.y-entry.y;
        const facing=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');
        const flying=creature==='bat'||creature==='dragon';
        const pose=flying&&animate?walkPoseForPhase(time+(entry.x*137+entry.y*71),9):0;
        const frame=creatureFrame(creature,facing,pose),factor=frame.scale||.22;
        const key=['creature-foe',creature,facing,pose,size.toFixed(3),this.dpr].join(':');let cached=this.actorCaches.get(key);
        if(!cached){
          const art=gridFrame(frame,frame.width*factor,frame.height*factor);
          const layer=document.createElement('canvas');
          layer.width=Math.ceil(art.width*cw*this.dpr);layer.height=Math.ceil(art.height*ch*this.dpr);
          const context=layer.getContext('2d');context.scale(this.dpr,this.dpr);drawActor(context,art,cw,ch);cached={layer,acw:cw,ach:ch,frame:art};
          if(this.actorCaches.size>=60){const oldest=this.actorCaches.keys().next().value;this.actorCaches.get(oldest).layer.width=0;this.actorCaches.delete(oldest);}
          this.actorCaches.set(key,cached);
        }
        const bob=flying&&animate?Math.sin(time/240+entry.x*1.7+entry.y)*ch*.08:0;
        top=ay*ch-cached.frame.anchor.y*cached.ach+bob;
        c.drawImage(cached.layer,ax*cw-cached.frame.anchor.x*cached.acw,top,cached.layer.width/this.dpr,cached.layer.height/this.dpr);
      }else{
        const sprite=ENEMY_SPRITES[entry.foe.sprite];
        top=(ay-sprite.anchor.y)*ch;
        if(sprite.glyphs){
          const factor=sprite.scale||1,key=['converted-foe',entry.foe.sprite,size.toFixed(3),this.dpr].join(':');let cached=this.actorCaches.get(key);
          if(!cached){
            const art=gridFrame(sprite,sprite.width*factor,sprite.height*factor);
            const layer=document.createElement('canvas');
            layer.width=Math.ceil(art.width*cw*this.dpr);layer.height=Math.ceil(art.height*ch*this.dpr);
            const context=layer.getContext('2d');context.scale(this.dpr,this.dpr);drawActor(context,art,cw,ch);cached={layer,acw:cw,ach:ch,frame:art};
            if(this.actorCaches.size>=60){const oldest=this.actorCaches.keys().next().value;this.actorCaches.get(oldest).layer.width=0;this.actorCaches.delete(oldest);}
            this.actorCaches.set(key,cached);
          }
          top=ay*ch-cached.frame.anchor.y*cached.ach;
          c.drawImage(cached.layer,ax*cw-cached.frame.anchor.x*cached.acw,top,cached.layer.width/this.dpr,cached.layer.height/this.dpr);
        }else stampSprite(ax-sprite.anchor.x,ay-sprite.anchor.y,sprite);
      }
      beacons.push({x:entry.x,y:entry.y,ink:entry.foe.boss?21:26});
      const label=(entry.foe.boss?'BOSS / '+entry.foe.name:entry.foe.name)+(entry.foe.sprite==='sentinel'&&s.relic?.guarded?' / BRAISE GARDEE':'');
      plate((entry.foe.elite?label+'*':label),(entry.x+.5)*SCALE_X*cw,top-ch,`600 ${Math.max(9,size)}px Consolas, "Liberation Mono", monospace`,INKS[entry.foe.boss?21:26],'center');
      if(entry.foe.boss)stamp(ax,top/ch-6,[phase%2===0?'*':'+'],21);
    };
    actors.sort((a,b)=>a.y-b.y||a.x-b.x).forEach(a=>{
      if(a.prop){drawProp(a);return;}
      if(a.foe){drawFoe(a);return;}
      beacons.push({x:a.x,y:a.y,ink:a.hero?21:20});
      actor(a.x,a.y,a.id,a.name,a.hero);
    });
    for(const label of questLabels)plate(label.text,label.x,label.y,`600 ${Math.max(10,size)}px Consolas, "Liberation Mono", monospace`,INKS[label.ink],'center');
    if(animate){
      const now=time;
      this.puffs=this.puffs.filter(p=>p.until>now);
      for(const p of this.puffs){
        const age=1-(p.until-now)/220;
        stamp(p.x-1+Math.sin(p.y+age*4),p.y-1-age*3,[age<.5?',':'.'],24);
      }
    }else this.puffs=[];
    for(const b of beacons){
      const bx=(b.x+.5)*SCALE_X,by=(b.y+.5)*SCALE_Y+1;
      for(let d=2;d<=10;d++){
        const yy=Math.round(by+d),xx=Math.round(bx+Math.sin(phase*.5+(by+d)*.35)*1.5);
        if(!inView(xx,yy))continue;
        if(s.ground[yy*s.width+xx]!==1)continue;
        this.cell(c,xx,yy,d%3===0?124:d%3===1?33:58,b.ink,phase,.12);
      }
    }
    c.restore();this.dirty=false;
    return {ms:performance.now()-started,columns:Math.min(s.width,Math.floor(this.width/cw)),rows:Math.min(s.height,Math.floor(this.height/ch)),cameraMoving:Math.abs(this.camera.x-target.x)>.2||Math.abs(this.camera.y-target.y)>.2};
  }
}
