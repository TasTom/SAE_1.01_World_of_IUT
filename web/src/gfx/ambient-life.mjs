import { smooth } from './creature-motion.mjs';
import { CLS } from './materials.mjs';
import { environment } from './biomes.mjs';

// One six-minute circuit, expressed entirely in simulation time. Moonlight
// takes over gradually; keep the light above the horizon for shadow sampling.
const day=environment(false), moon=environment(true);
export function solarTime(time) {
  const angle=(time%360-25)*Math.PI/180;
  const altitude=Math.cos(angle), east=Math.sin(angle);
  const night=1-smooth(altitude,-.31,.34);
  const edge=1-smooth(Math.abs(altitude),0,.55);
  const dusk=.5+.5*east;
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  const sky={};
  for (const key of ['sun','sky','bounce','mist','void']) sky[key]=mix(day[key],moon[key],night);
  sky.sun=mix(sky.sun,mix([1.46,.84,.58],[1.71,.66,.26],dusk),edge);
  sky.sky=mix(sky.sky,mix([.65,.64,.78],[.65,.48,.56],dusk),edge*.88);
  sky.bounce=mix(sky.bounce,[.52,.29,.24],edge*.85);
  sky.mist=mix(sky.mist,mix([1,.72,.65],[.99,.53,.24],dusk),edge);
  const axis=[east*.95-.18,.37+.68*altitude*altitude,.42+.12*altitude];
  const len=Math.hypot(...axis);
  sky.sunDir=axis.map(c=>c/len);
  return {night,sky,edge};
}

// A small flock crosses the street instead of tracking the traveller.
// Each pair of wings shares a pivot. The tails trail behind the body.
export function swallows(actors,time,camera,night,rain) {
  const size=(1-smooth(night,.15,.73))*(1-smooth(rain,.04,.44));
  if(size<.015) return;
  for(let i=0;i<4;i++) {
    const t=time+i*.39, x=(t*3.56+1.1)%77-6, z=13.2+i*1.48+Math.sin(t*.68)*3.62;
    if(Math.abs(x-camera.x)>18 || Math.abs(z-camera.z)>18) continue;
    const y=3.92+i*.31+.43*Math.sin(t*1.33);
    const yaw=-Math.atan2(2.46*Math.cos(t*.68),3.56);
    const bird={model:'town:swallow',x,y,z,yaw,flat:true,id:1830+i,radius:1,scale:size};
    const flap=.16+Math.sin(12.7*t)*(.26+.57*(.5+.5*Math.cos(t*3)));
    actors.push(bird);
    for(const side of [-1,1]) {
      const c=Math.cos(flap),s=Math.sin(flap)*side;
      actors.push({...bird,model:'town:wing',scale:[size,size,side*size],turn:[1,0,0,0,c,-s,0,s,c]});
    }
  }
}

// Analytical envelopes rather than a frame accumulator: revisiting a region,
// pausing or dropping frames cannot change how wet the ground is.
export function fieldWeather(scene,time,active,sky) {
  if(!active || scene.indoor || scene.cave || scene.sunless) return null;
  const t=time%104, snow=scene.biome==='snow';
  const squall=snow ? smooth(t,19,39)*(1-smooth(t,55,78)) : 0;
  const drift=snow ? smooth(t,28,56)*(1-smooth(t,73,102)) : 0;
  const humid=['meadow','darkwood','coast','marsh','moor','mountain'].includes(scene.biome);
  const soak=humid ? smooth(t,30,50)*(1-smooth(t,63,101)) : 0;
  const gust=(.5+.5*Math.sin(time*1.64+.74*Math.sin(time*.77)))**2;
  const wind=(sky.rain*.57+sky.storm*.43+squall)*(.34+.66*gust);
  return {wind,squall,drift,wet:Math.max(sky.rain*.58,soak),rain:sky.rain};
}

// A single, softened sheet of lightning behind the clouds. No rapid repeats
// or white screen overlay. The rain clock and its 104-second loop are unchanged.
export function weather(scene, time, motion) {
  const still = { rain: 0, storm: 0, cloud: 0, lightning: 0, mist: scene.mist };
  if (!motion || scene.indoor || scene.cave || scene.sunless) return still;
  const t = time % 104;
  const wet = ['meadow','darkwood','coast','marsh','moor','mountain'].includes(scene.biome);
  const rain = wet ? smooth(t, 26, 40) * (1 - smooth(t, 58, 75)) : 0;
  const storm = rain * smooth(t, 39, 46) * (1 - smooth(t, 49, 58));
  const cloud = wet ? smooth(t, 15, 36) * (1 - smooth(t, 61, 85)) : 0;
  const lightning = storm * smooth(t,46.92,47.25) * (1-smooth(t,47.25,48.62));
  return { rain, storm, cloud, lightning, mist: scene.mist * (1 + .14 * Math.sin(t * Math.PI / 26)) + rain * .22 };
}

// A visual trip from a service tile to the next free work station.
// Keep the two tiles nearest another resident out of our route.
export function errand(area,entities,e) {
  if(e.walks || e.boat || !['smith','bard','elder','healer','townsfolk','innkeeper','market','workshop','keeper'].includes(e.type)) return 0;
  if(!area.houseLabels?.length && !area.interior) return 0;
  const first=(e.x+e.y)%2 ? 1 : -1;
  const others=[...entities,...(area.doors||[])].filter(t=>t.id!==e.id && Math.abs(t.y-e.y)<2);
  let route=0;
  for(const sign of [first,-first]) {
    for(let n=1;n<=(e.type==='townsfolk'||e.type==='innkeeper'?2:1);n++) {
      const x=e.x+sign*n;
      if(area.blocked[e.y]?.[x]!==false || ['water','waterdeep','lava'].includes(area.colors[e.y][x])
        || others.some(t=>Math.abs(x-t.x)<2 || t.type==='townsfolk' && Math.abs(x-t.x)<3)) break;
      if(n>Math.abs(route)) route=n*sign;
    }
  }
  return route;
}

// Scan at a distance, plant the feet and lower the shoulders near a traveller.
// Negative anticipation only: a hostile idle must never look like a landed hit.
export function sentry(t,reach,moving) {
  if(!moving) return {walk:0,hit:0,turn:0};
  const far=smooth(reach,3,6), inhale=.5+.5*Math.sin(t*2.16);
  return {walk:.16*far*Math.max(0,Math.sin(t*1.24))**4,
    hit:far===1?0:-(1-far)*(.06+.19*inhale**3),turn:far*.32*Math.sin(t*.84)*(.6+.4*Math.cos(t*1.3))};
}

// Duration, reach, torso pitch and lateral sweep for each work cycle.
const HANDS={
  fours:['smash',2.42,.41,.19,.12],halles:['call',3.6,.27,.08,.4],
  relais:['call',2.8,.21,.16,.26],cierges:['cast',3.2,.35,.14,.12],
  tisserands:['call',1.68,.31,.095,.43],teintures:['cast',4.3,.48,.21,.28],
  moulin:['smash',3.5,.38,.13,.38],cloches:['smash',1.93,.52,.23,.09],
  arpenteurs:['call',4.95,.34,.06,.54],refuge:['call',4.42,.22,.11,.49],
  verger:['cast',3.84,.32,.16,.21],ruches:['cast',5.3,.39,.12,.19],
};
export function onDuty(e,route,time,phase,reach,night) {
  const clock=time+phase*2.21;
  const job=e.type==='keeper' ? ({orren:'smith',lys:'healer',mira:'elder'})[e.art]||e.type : e.type;
  const near=1-smooth(reach,2.68,4.8);
  const tavern=e.type==='innkeeper'||e.type==='bard';
  const work=tavern?.48+.52*night:1-.94*night;
  const period=tavern?9:job==='townsfolk'?11:14;
  const t=clock%period, leg=1.1+.52*Math.abs(route);
  const progress=u=>smooth(u,0,leg)-smooth(u,period*.55,period*.55+leg);
  const span=route*work*(1-near);
  const dx=span*progress(t),speed=span*(progress(t+.02)-progress(t-.02))*25;
  const gait=smooth(Math.abs(speed),.04,.81);
  const task=resident(job,clock,reach,true);
  if(e.craft && HANDS[e.craft] && reach>=2.7 && gait===0){
    const [clip,period,amplitude,bend,sweep]=HANDS[e.craft], a=clock*2*Math.PI/period;
    const active=(1-near)*work, beat=.5-.5*Math.cos(a), bow=bend*beat*active;
    const c=Math.cos(bow),s=Math.sin(bow);
    return {dx,turn:sweep*Math.sin(a)*active,pose:{clip,once:true,clipTime:amplitude*beat,
      rest:1-active*(.27+.69*beat),idleTime:clock,turn:[1,0,0,0,c,s,0,-s,c]}};
  }
  if(near===1) {
    // A second, smaller nod follows the greeting; rotate the whole outfit.
    const u=clock%5.8, nod=(at,w)=>Math.sin(Math.PI*Math.max(0,Math.min(1,(u-at)/w)))**2;
    const angle=.116*nod(.2,.83)+.064*nod(1.08,.61);
    const c=Math.cos(angle),s=Math.sin(angle);
    task.pose.turn=[1,0,0,0,c,s,0,-s,c];
    return {...task,dx:0};
  }
  const rest=task.pose.rest;
  task.pose.rest=1-(1-rest)*(work+(1-work)*near);
  task.turn*=.24+.76*work;
  if(gait>0) {
    task.pose={clip:'idle',clipTime:clock,gait,stride:(Math.abs(dx)/1.56)%1};
    if(speed*route<0) task.pose.stride=(1-task.pose.stride)%1;
    task.facing=Math.sign(speed)*1.48;
    task.turn=0;
  }
  return {...task,dx};
}

export function resident(type, time, distance,street=false) {
  const talking = distance < 2.7, smith = type === 'smith' || type === 'workshop';
  if(street && !talking && ['bard','healer','elder','townsfolk'].includes(type)) {
    const bard=type==='bard', healer=type==='healer', elder=type==='elder';
    const t=time*(bard?3.6:healer?1.72:elder?.79:1.13);
    const duty=.5-.5*Math.cos(t), bend=(healer?.21:bard?.076:.09)*duty;
    return {dx:(type==='townsfolk'?.28:bard?.11:0)*Math.sin(t)*smooth(distance,2.7,3.8),
      turn:(bard?.32:elder?.51:.18)*Math.sin(t*.5),pose:{
        clip:healer?'cast':'call',clipTime:(healer?.42:.24)*duty,once:true,
        rest:1-(bard?.77:.64)*duty,idleTime:time,
        turn:[1,0,0,0,Math.cos(bend),Math.sin(bend),0,-Math.sin(bend),Math.cos(bend)]}};
  }
  const period = talking ? 3.7 : smith ? 2.88 : 7.5, beat = time % period;
  const duty = smooth(beat, 0, .67) * (1 - smooth(beat, .82, 1.65));
  const turn = talking ? .063 * Math.sin(beat * 2 * Math.PI / period) : .39 * Math.sin(time * .82);
  const dx = type === 'townsfolk' ? .29 * Math.sin(time * .82) * smooth(distance, 2.1, 3.4) : 0;
  const bend = duty * (talking ? .054 : smith ? .15 : .09);
  const task = !talking && smith ? 'smash' : type === 'healer' ? 'cast' : 'call';
  return { dx, turn, pose: { clip: task, clipTime: task === 'smash' ? .43 * smooth(beat, .05, 1.13) : .15 * duty,
    once: true, rest: 1 - duty * (talking ? .44 : .72), idleTime: time,
    turn: [1,0,0,0,Math.cos(bend),Math.sin(bend),0,-Math.sin(bend),Math.cos(bend)] } };
}

// Only actual flower clumps can host butterflies. Their paths are rooted
// in world space; turning the camera never resets the beat of their wings.
export function butterflies(flowers, camera, time, actors) {
  let count = 0;
  for (const flower of flowers) {
    if (Math.abs(flower.x - camera.x) > 9 || Math.abs(flower.z - camera.z) > 7) continue;
    const t = time + flower.x * 3.3 + flower.z, a = .76 + .47 * Math.sin(t * 13);
    const x = flower.x + .74 * Math.cos(t * 1.25), z = flower.z + .46 * Math.sin(t * 2.5);
    for (const side of [-1,1]) actors.push({ model: 'ball', x: x + side * .077, z, y: .76 + .18 * Math.sin(t * 2.1),
      scale: [.095,.18,.046], yaw: Math.sin(t), radius: 1, id: 1800 + count, cls: CLS.FLOWER, flat: true,
      tint: [1,.73,.27,1], turn: [Math.cos(a),-side*Math.sin(a),0,side*Math.sin(a),Math.cos(a),0,0,0,1] });
    if (++count === 3) break;
  }
}
