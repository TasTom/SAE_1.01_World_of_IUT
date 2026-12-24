import { WORLD, areaFor } from './world.mjs';
import { TileCanvas } from './tile-canvas.mjs';
import { buildTileScene } from './tile-scene.mjs';
import { RasterCanvas } from './raster-canvas.mjs';
import { PerspectiveCanvas } from './perspective-canvas.mjs';
import { buildRasterScene } from './raster-scene.mjs';
import { detailedMapState } from './game-map-state.mjs';
import { buildDetailedScene } from './detailed-scene.mjs';
import { WALK_CONTINUITY_MS, WALK_STEP_MS, facingFor, walkPoseForPhase, easeInOut } from './movement.mjs';
import { actorPoseCount } from './pilot-actors.mjs';

export class GameMapCanvas{
  constructor(){
    this.element=document.createElement('div');this.element.className='game-map-canvas';this.element.tabIndex=0;
    this.element.setAttribute('aria-label','Carte de jeu. ZQSD ou fleches pour marcher ; combinez deux directions pour aller en diagonale. E pour interagir.');
    this.canvas=document.createElement('canvas');this.canvas.setAttribute('role','img');this.element.append(this.canvas);
    // Read-only handle for the headless visual checks and the browser console.
    this.canvas.__gameMap=this;
    // Elevated 3/4 view: world-anchored ASCII ground with converted low-poly
    // actors and props. The authored tilemap remains the gameplay geometry.
    this.areaKey='village';this.options={motion:true,fontSize:11,night:true,renderer:'perspective'};
    this.scene=null;this.painter=null;this.area=WORLD.village;
    this.setScene(this.area,this.areaKey);
    this.position=null;this.origin=null;this.facing='down';this.started=0;this.stride=0;this.gaitStarted=0;this.lastMovementAt=0;this.raf=0;this.lastPaint=0;this.dirty=true;this.paused=false;this.motion=true;this.visible=true;
    this.reduced=matchMedia('(prefers-reduced-motion: reduce)');
    this.onReduced=()=>{this.dirty=true;this.wake();};this.reduced.addEventListener('change',this.onReduced);
    this.onVisibility=()=>{cancelAnimationFrame(this.raf);this.raf=0;if(!document.hidden)this.wake();};document.addEventListener('visibilitychange',this.onVisibility);
    this.resize=new ResizeObserver(()=>{const r=this.element.getBoundingClientRect();if(r.width&&r.height&&(r.width!==this.painter.width||r.height!==this.painter.height||Math.min(2,devicePixelRatio||1)!==this.painter.dpr)){this.painter.resize(r.width,r.height,devicePixelRatio||1);this.dirty=true;this.wake();}});this.resize.observe(this.element);
    this.intersection=new IntersectionObserver(entries=>{this.visible=entries[0].isIntersecting;if(this.visible)this.wake();else{cancelAnimationFrame(this.raf);this.raf=0;}});this.intersection.observe(this.element);
  }
  update(game,at=performance.now()){
    const next=detailedMapState(game);if(!next)return;
    const area=areaFor(game);if(!area)return;
    if(this.areaKey!==next.areaKey)this.setScene(area,next.areaKey);
    const now=at,previous=this.position;
    if(!previous||previous.x!==next.x||previous.y!==next.y){
      const adjacent=previous&&Math.max(Math.abs(previous.x-next.x),Math.abs(previous.y-next.y))===1;
      const continuing=adjacent&&this.lastMovementAt>0&&now-this.lastMovementAt<=WALK_CONTINUITY_MS;
      this.origin=adjacent?this.visual(now):{x:next.x,y:next.y};this.started=now;
      if(adjacent){
        this.lastMovementAt=now;
        if(!continuing)this.gaitStarted=now;
      }else{
        this.lastMovementAt=0;this.gaitStarted=now;
      }
      this.stride=adjacent?(this.stride===1?2:1):0;
      if(!adjacent)this.painter.dirty=true;
    }
    this.position=next;this.scene.area={...this.scene.area,entities:next.entities};
    this.canvas.setAttribute('aria-label',next.label);this.element.dataset.position=next.x+','+next.y;
    this.dirty=true;this.wake();
  }
  setScene(area,key){
    if(this.painter)this.painter.dispose();
    const detail=buildDetailedScene(area);
    const lights=(detail.lights||[]).map(light=>({x:light.x/8,y:light.y/4,r:light.r/8,power:light.power}));
    const labels=(detail.labels||[]).map(label=>({text:label.text,x:label.x/8,y:label.y/4}));
    this.area=area;
    // The raster renderer samples the plan at the resolution of the glyphs; the
    // atlas stays reachable for the review pages and for a quick fallback.
    if(this.options.renderer==='atlas'){
      this.scene=buildTileScene(area,{lights,labels});
      this.painter=new TileCanvas(this.canvas,this.scene);
    }else if(this.options.renderer==='perspective'){
      // The same plan and height field, painted as persistent world patches.
      this.scene=buildRasterScene(area,{lights,labels});
      this.painter=new PerspectiveCanvas(this.canvas,this.scene);
    }else{
      this.scene=buildRasterScene(area,{lights,labels});
      this.painter=new RasterCanvas(this.canvas,this.scene);
    }
    this.painter.fontSize=this.options.fontSize;this.painter.night=this.options.night;
    this.areaKey=key;this.supported=!!this.painter.ctx;
    this.position=null;this.origin=null;this.stride=0;this.gaitStarted=0;this.lastMovementAt=0;this.dirty=true;
    const r=this.element.getBoundingClientRect();
    if(r.width&&r.height)this.painter.resize(r.width,r.height,devicePixelRatio||1);
  }
  visual(time){
    if(!this.position)return {x:0,y:0,walking:false};
    const p=this.position,raw=this.reduced.matches||this.paused||!this.motion?1:Math.max(0,Math.min(1,(time-this.started)/WALK_STEP_MS)),origin=this.origin||p;
    const walking=raw<1&&(origin.x!==p.x||origin.y!==p.y),gaitPhase=walking?Math.max(0,time-this.gaitStarted):0;
    const poseCount=actorPoseCount('hero',this.facing);
    // Eased tile interpolation (easeInOut) avoids a full stop at every tile
    // boundary and makes the walk fluid, like Ansenjeo's character controller.
    const eased=easeInOut(raw);
    return {x:origin.x+(p.x-origin.x)*eased,y:origin.y+(p.y-origin.y)*eased,walking,step:raw,poseStep:raw,gaitPhase,pose:walking?walkPoseForPhase(gaitPhase,poseCount):0,stride:this.stride,appearance:p.appearance};
  }
  turn(direction){const facing=facingFor(direction);if(facing)this.facing=facing;this.dirty=true;this.wake();}
  pause(value){if(this.paused!==value){this.paused=value;this.dirty=true;this.wake();}}
  configure(options){
    if('motion' in options)this.options.motion=options.motion;
    if('fontSize' in options)this.options.fontSize=options.fontSize;
    if('night' in options)this.options.night=options.night;
    if('renderer' in options&&options.renderer!==this.options.renderer){
      this.options.renderer=options.renderer;
      this.setScene(this.area,this.areaKey);
      return;
    }
    this.motion=this.options.motion;this.painter.fontSize=this.options.fontSize;this.painter.night=this.options.night;
    this.painter.dirty=true;this.dirty=true;this.wake();
  }
  wake(){if(!this.raf&&this.supported&&this.position&&!document.hidden&&this.visible)this.raf=requestAnimationFrame(time=>this.tick(time));}
  tick(time){
    this.raf=0;if(!this.element.isConnected||document.hidden||!this.visible||!this.position)return;
    const animate=this.motion&&!this.reduced.matches&&!this.paused,visual=this.visual(time);
    if((this.dirty||animate||visual.walking)&&time-this.lastPaint>=1000/30){
      const result=this.painter.paint({facing:this.facing},visual,time,animate,this.reduced.matches);
      this.lastPaint=time-((time-this.lastPaint)%(1000/30));this.dirty=visual.walking||result.cameraMoving;
    }
    if(this.dirty||animate||visual.walking)this.wake();
  }
  destroy(){
    cancelAnimationFrame(this.raf);this.raf=0;this.resize.disconnect();this.intersection.disconnect();
    document.removeEventListener('visibilitychange',this.onVisibility);this.reduced.removeEventListener('change',this.onReduced);
    if(this.painter)this.painter.dispose();
    this.position=null;
  }
}
