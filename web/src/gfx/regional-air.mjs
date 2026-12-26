// Regional light is an exploration layer, never a change to the time of day,
// glyph ramp or map. Store source positions with the cached static geometry.
import { smooth } from './creature-motion.mjs';
import { CLS } from './materials.mjs';

const banks = {
  marsh:[.39,.87,.74,.37], moor:[.65,.64,.86,.30], wild:[.57,.85,.48,.22],
  darkwood:[.46,.78,.68,.26], fungal:[.37,.62,1,.33], crystal:[.65,.56,1,.32],
  volcanic:[1,.32,.12,.19], coast:[.51,.82,.92,.23], reef:[.29,.84,.87,.23],
  snow:[.57,.79,1,.13], desert:[1,.67,.29,.12], mountain:[.6,.76,.94,.23],
  abbey:[.46,.59,.9,.21], ink:[.51,.51,1,.27], autumn:[1,.55,.25,.18],
  harvest:[1,.75,.36,.14], ossuary:[.96,.72,.47,.19], quilt:[.98,.51,.76,.15],
};
const sources = new WeakMap();
const maxSites=8;

// One short event per six-minute circuit. The existing 104-second squall
// clock is independent: the cloud cover attenuates the aurora, not the snow.
export function rareSky(biome,time,night,squall=0) {
  const t=time%360;
  const band=(a,b,c,d)=>smooth(t,a,b)*(1-smooth(t,c,d));
  const aurora=biome==='snow' ? band(179,191,205,221)*night*(1-squall) : 0;
  const sand=biome==='desert' ? band(78,90,98,109)*(1-.63*night) : 0;
  return {aurora,sand};
}

function collect(scene,area,statics) {
  const sites=[];
  const put=(x,y,z,r,color,beam=false)=>sites.push({x,y,z,r,color,beam});
  for(const o of statics) {
    const key=o.model, w=o.scale?.[0]??1;
    if(o.halos) {
      for(const s of o.halos)put(s.x,s.y,s.z,s.r,s.color);
    } else if(key==='ford:beacon') {
      put(o.x,o.y+1.78*o.scale,o.z,4.73,[1,.54,.18]);
    } else if(key==='ford:porcelain') {
      put(o.x,o.y+3.44*o.scale,o.z,2.64,[.87,.76,.56]);
    } else if(key==='ford:fire') {
      put(o.x,o.y+.38*o.scale,o.z,5.93*o.scale,[1,.44,.085]);
    } else if(key==='atlas:shell') {
      put(o.x,o.y+1.15,o.z+.63,4.51,[.21,.93,.86]);
    } else if(key==='atlas:clock') {
      put(o.x,o.y+3.11*o.scale,o.z+2.45*o.scale,6.12,[1,.66,.22]);
    } else if(key==='atlas:lantern') {
      put(o.x,o.y+2.41,o.z,3.52,[1,.54,.21]);
    } else if(key==='atlas:pot') {
      put(o.x,o.y+2.96*o.scale,o.z,4.41,[.43,.31,1]);
    } else if(key==='field:stone') {
      put(o.x,o.y+2.68*o.scale,o.z+.49,3.21,[.32,.74,.79]);
    } else if(key==='field:skull') {
      put(o.x,o.y+1.41,o.z+1.57,5.52,[.11,1,.84]);
    } else if(key==='field:rib') {
      put(o.x+o.scale*(2.83*Math.cos(o.yaw)+.34*Math.sin(o.yaw)),o.y+1.84*o.scale,
        o.z+o.scale*(.34*Math.cos(o.yaw)-2.83*Math.sin(o.yaw)),3.26,[.12,.97,.86]);
    } else if(key==='field:amber'||key==='field:russet') {
      put(o.x,o.y+2.36,o.z+.91,5.13,key==='field:amber'?[1,.61,.12]:[1,.24,.047]);
    } else if(key==='upper:giant') {
      put(o.x-1.17,o.y+4.05*o.scale,o.z+.58,5.8,[1,.84,.39]);
    } else if(key==='upper:arcade') {
      put(o.x,3.81,o.z,4.75,[.24,.78,1]);
    } else if(key==='upper:bloom' || key==='upper:azure') {
      put(o.x,2.22*o.scale,o.z,4.6,key==='upper:azure'?[.09,1,.88]:[1,.24,.82]);
    } else if(key==='vista:beacon') {
      put(o.x,o.y+4.28*o.scale,o.z,15,[1,.77,.32]);
    } else if(key==='vista:forge') {
      put(o.x,o.y+1.31,o.z+1.2,5.6,[1,.31,.044]);
    } else if(key==='vista:prism') {
      put(o.x,o.y+1.03,o.z,3.58,[.09,.82,.91]);
    } else if(key==='east:lancet') {
      put(o.x,3.13,o.z+.45,3.58,[.85,.59,.32],true);
    } else if(key.endsWith(':apse') && !['ash','peaks'].includes(area.region)) {
      put(o.x,3.36,o.z+.56,4.7,
        ['dunes','gold'].includes(area.region)?[1,.66,.19]:
        area.region==='fen'?[.26,.97,.78]:[.46,.68,1],true);
    } else if(key.endsWith(':geode')) {
      const lamp=scene.grove?.lights?.find(l=>Math.abs(l.x-o.x)<.02 && Math.abs(l.z-o.z-1.19)<.03);
      put(o.x,1.7,o.z+.32,4.35,lamp?lamp.color.map(v=>v/1.62):[.32,.8,1]);
    } else if((key==='veilCap' || (key==='cap' && o.cls===CLS.CRYSTAL)) && w>=1.15 && scene.biome==='fungal') {
      const c=o.tint || [.26,.74,.88];
      put(o.x,o.y+.24,o.z,Math.min(4,w+1.55),c[0]>c[1]?[.91,.28,.78]:[.19,.88,.82]);
    } else if(key==='crystal' && o.cls===CLS.CRYSTAL && w>.46 && scene.biome==='crystal') {
      put(o.x,o.y+.7,o.z,3.5,[.53,.33,1]);
    }
  }
  // Only the bank facing real lava glows. Keep sparse, even on a large lake.
  if(scene.biome==='volcanic' || area.region==='peaks') {
    const a=area.colors;
    for(let z=1;z<a.length-1;z++) for(let x=1;x<a[z].length-1;x++) {
      if(a[z][x]!=='lava' || (x+z*2)%3) continue;
      if([a[z-1][x],a[z+1][x],a[z][x-1],a[z][x+1]].some(v=>v!=='lava'))
        put(x+.5,.22,z+.5,3.75,[1,.23,.035]);
    }
  }
  return sites;
}

// The two sides of each road share the same material falloff. Coordinates
// come from the actual doors, including late maps with an east-side arrival.
const roads=new WeakMap();
export function approach(area,camera) {
  if(!area?.entities || !/\.(town|wild)$/.test(area.id))return null;
  if(!roads.has(area)) {
    const wild=area.id.endsWith('.wild');
    const target=area.id.split('.')[0]+(wild?'.town':'.wild');
    const points=area.entities.filter(e=>e.type==='portal'&&e.to===target).map(e=>[e.x+.5,e.y+.5]);
    if(points.length && area.entry && wild && Math.hypot(points[0][0]-area.entry[0],points[0][1]-area.entry[1])>32)
      points.push([area.entry[0]+.5,area.entry[1]+.5]);
    roads.set(area,points);
  }
  let best=null,min=Infinity;
  for(const [x,z] of roads.get(area)){
    const d=Math.hypot(x-camera.x,z-camera.z);
    if(d<min){best=[x,z,camera.z,area.id.endsWith('.wild')?1:-1];min=d;}
  }
  return best;
}
export function regionalAir(scene,area,statics,camera,time,night,sky,climate) {
  if(!area || scene.indoor || area.plain || area.overview || area.id.startsWith('court.')) return null;
  const biome=area.id==='forest'?'darkwood':scene.biome;
  let bank=scene.grove?.horizon?.zone===14?[.52,.64,.92,.24]:banks[biome];
  if(scene.grove?.horizon?.bank) bank=scene.grove.horizon.bank;
  const crossing=scene.cave?null:approach(area,camera);
  if(area.id==='feast.wild'||area.id==='feast.town')bank=[.92,.68,.39,area.id==='feast.wild'?.135:.001];
  const dawn=area.id==='prelude';
  if(dawn) bank=[.98,.88,.64,.08];
  if(!bank) return null;
  // Fade between local climates across the continuous Valombre map.
  const east=area.id==='forest',ash=east?smooth(camera.x,147,157):0;
  const mire=east?(1-ash)*smooth(camera.z,90,98)*smooth(camera.x,55,73):0;
  const ridge=east?(1-ash)*(1-smooth(camera.z,21,30)):0;
  if(ash+mire+ridge>0) bank=bank.map((v,i)=>v*(1-ash-mire-ridge)+
    ash*[.9,.47,.28,.32][i]+mire*[.31,.92,.73,.51][i]+ridge*[.62,.75,.91,.27][i]);
  const {aurora,sand}=scene.cave || scene.sunless ? {aurora:0,sand:0}
    : rareSky(biome,time,night,climate?.squall);
  if(!sources.has(statics)) sources.set(statics,collect(scene,area,statics));
  const nearby=[];
  for(const site of sources.get(statics)) {
    const d=Math.hypot(site.x-camera.x,site.z-camera.z);
    if(d<23) nearby.push({site,d});
  }
  nearby.sort((a,b)=>a.d-b.d);
  const edge=nearby[maxSites]?.d??23;
  const sites=nearby.slice(0,maxSites).map(({site,d})=>({...site,power:smooth(edge-d,0,2.2)}));
  const flies=scene.grove?.horizon?.zone===17 ? .69 : mire;
  return {bank,sites,aurora,sand,biome,ash,crossing,dawn,upper:scene.grove?.horizon?.zone||0,flies:flies*night*(1-sky.rain),daylight:scene.cave||scene.sunless?0:(1-night)*(1-sky.cloud),
    magic:['crystal','fungal','ink'].includes(biome),density:(1-.62*sky.rain)*(scene.cave ? .72 : 1)};
}

// Tiny world-space points wrap outside the camera. Never spend the rain
// or torch budget: this pass is appended after all existing emitters.
export function airMotes(air,time,camera,halfX,halfZ,put) {
  const frac=x=>x-Math.floor(x);
  const wrap=(p,c,r)=>c+(frac((p-c)/r+.5)-.5)*r;
  const n=air.magic?78:air.aurora>0?42:air.sand>0?134:0;
  const sand=air.sand, span=halfX*2+6, depth=halfZ*2+8;
  if(air.dawn) {
    // Soft golden dawn pollen drifting gently across Le Sentier de l'Aube.
    for(let j=0;j<36;j++) {
      const k=j*12.91,a=k+time*.4;
      const x=wrap(k*3.2+time*.24+.3*Math.sin(a),camera.x,span);
      const z=wrap(k*4.77+.2*Math.cos(a),camera.z,depth);
      if(Math.hypot(x-camera.x,z-camera.z)<1.55) continue;
      const y=.28+3.6*frac(k-time*.035);
      const hue=j%3===0?[1,.92,.58]:j%3===1?[.98,.96,.82]:[1,.84,.46];
      const glow=(.32+.28*Math.sin(a*1.4))*air.density;
      if(glow>.1) put(x,y,z,hue,CLS.EMISSIVE,glow);
    }
  }
  if(air.upper===23) {
    // Slow lullaby dust around nightlamps, cradle and crib mobiles, plus lazy floating down.
    for(const s of air.sites) {
      if(Math.abs(s.r-3.85)<.01 || Math.abs(s.r-5.15)<.01 || Math.abs(s.r-4.45)<.01) {
        for(let i=0;i<16;i++) {
          const k=i*2.17+s.x*.7+s.z*.3,age=frac(k*.37+time*.095);
          const a=k*3.1+time*.21,rad=.55+1.45*frac(i*.523);
          const x=s.x+Math.cos(a)*rad,z=s.z+Math.sin(a)*rad;
          if(Math.hypot(x-camera.x,z-camera.z)<1.45) continue;
          const y=.55+age*2.9+.18*Math.sin(time*.8+k);
          const pulse=s.power*Math.sin(Math.PI*age)*(.55+.45*Math.sin(time*.9+k*2));
          if(pulse>.08) put(x,y,z,s.r===4.45?[.78,.86,1.15]:[1.18,.94,.56],CLS.EMISSIVE,pulse);
        }
      }
    }
    for(let j=0;j<42;j++) {
      const k=j*13.719,a=k+time*.55;
      const x=wrap(k*3.1+time*.32+.45*Math.sin(a),camera.x,span);
      const z=wrap(k*5.13+.38*Math.cos(a),camera.z,depth);
      if(Math.hypot(x-camera.x,z-camera.z)<1.55) continue;
      const y=.28+3.6*frac(k-time*.055);
      const hue=j%3===0?[.98,.86,.9]:j%3===1?[.94,.93,1]:[1,.91,.74];
      const glow=(.38+.34*Math.sin(a*1.7))*air.density;
      if(glow>.12) put(x,y,z,hue,CLS.FLOWER,glow);
    }
  }
  if(air.upper===24) {
    // Rising oven embers, upward-climbing waterfall spray, and flour specks floating skyward.
    for(const s of air.sites) {
      if(Math.abs(s.r-5.45)<.01 || Math.abs(s.r-4.15)<.01) {
        const water=Math.abs(s.r-4.15)<.01;
        for(let i=0;i<16;i++) {
          const k=i*2.31+s.x*.5+s.z*.4,age=frac(k*.43+time*(water?.32:.21));
          const rad=.35+(water?1.1:.95)*frac(i*.613);
          const a=k*2.9+(water?0:time*.35);
          const x=s.x+Math.cos(a)*rad,z=s.z+Math.sin(a)*(water?.55:rad*.85);
          if(Math.hypot(x-camera.x,z-camera.z)<1.45) continue;
          const y=(water?.4:.9)+age*(water?5.2:3.1);
          const pulse=s.power*Math.sin(Math.PI*age)*(.6+.4*Math.sin(time*1.8+k));
          if(pulse>.08) put(x,y,z,water?[.72,.92,1.18]:[1.3,.74,.28],water?CLS.CRYSTAL:CLS.EMISSIVE,pulse);
        }
      }
    }
    for(let j=0;j<38;j++) {
      const k=j*11.97,a=k+time*.48;
      const x=wrap(k*3.7-time*.22+.36*Math.sin(a),camera.x,span);
      const z=wrap(k*4.83+.28*Math.cos(a),camera.z,depth);
      if(Math.hypot(x-camera.x,z-camera.z)<1.55) continue;
      const y=.25+3.9*frac(k+time*.075);
      const hue=j%3===0?[1,.96,.88]:j%3===1?[.98,.88,.68]:[.94,.96,1];
      const glow=(.34+.32*Math.sin(a*1.9))*air.density;
      if(glow>.1) put(x,y,z,hue,CLS.SNOW,glow);
    }
  }
  if(air.upper===25) {
    // Still afternoon attic dust and crisp glass sparkles around belljars and the yellow dress.
    for(const s of air.sites) {
      if(Math.abs(s.r-3.55)<.01 || Math.abs(s.r-3.85)<.01) {
        const glass=Math.abs(s.r-3.55)<.01;
        for(let i=0;i<14;i++) {
          const k=i*2.13+s.x*.6+s.z*.3,age=frac(k*.39+time*.07);
          const a=k*2.7+time*.18,rad=.45+1.05*frac(i*.537);
          const x=s.x+Math.cos(a)*rad,z=s.z+Math.sin(a)*rad;
          if(Math.hypot(x-camera.x,z-camera.z)<1.45) continue;
          const y=.65+age*2.8+.14*Math.sin(time*.7+k);
          const pulse=s.power*Math.sin(Math.PI*age)*(.55+.45*Math.sin(time*1.3+k*2));
          if(pulse>.08) put(x,y,z,glass?[.9,.96,1.2]:[1.18,1.02,.52],glass?CLS.CRYSTAL:CLS.EMISSIVE,pulse);
        }
      }
    }
    for(let j=0;j<40;j++) {
      const k=j*14.31,a=k+time*.36;
      const x=wrap(k*3.2+time*.14+.28*Math.sin(a),camera.x,span);
      const z=wrap(k*4.71+.24*Math.cos(a),camera.z,depth);
      if(Math.hypot(x-camera.x,z-camera.z)<1.55) continue;
      const y=.35+3.7*frac(k-time*.035);
      const hue=j%3===0?[1,.94,.76]:j%3===1?[.98,.95,.88]:[.96,.9,.92];
      const glow=(.3+.28*Math.sin(a*1.4))*air.density;
      if(glow>.1) put(x,y,z,hue,CLS.SNOW,glow);
    }
  }
  if(air.upper===26) {
    // Floating chalk dust and gilt flecks around slates, globes and telescopes.
    for(const s of air.sites) {
      if(Math.abs(s.r-4.65)<.01 || Math.abs(s.r-3.75)<.01 || Math.abs(s.r-3.6)<.01) {
        const star=Math.abs(s.r-4.65)>=.01;
        for(let i=0;i<14;i++) {
          const k=i*2.19+s.x*.5+s.z*.3,age=frac(k*.41+time*.08);
          const a=k*2.8+time*.22,rad=.45+1.1*frac(i*.541);
          const x=s.x+Math.cos(a)*rad,z=s.z+Math.sin(a)*rad;
          if(Math.hypot(x-camera.x,z-camera.z)<1.45) continue;
          const y=.65+age*2.9+.15*Math.sin(time*.8+k);
          const pulse=s.power*Math.sin(Math.PI*age)*(.55+.45*Math.sin(time*1.2+k*2));
          if(pulse>.08) put(x,y,z,star?[.78,.92,1.18]:[1.14,1.06,.78],star?CLS.CRYSTAL:CLS.SNOW,pulse);
        }
      }
    }
    for(let j=0;j<38;j++) {
      const k=j*13.91,a=k+time*.4;
      const x=wrap(k*3.4+time*.18+.32*Math.sin(a),camera.x,span);
      const z=wrap(k*4.9+.26*Math.cos(a),camera.z,depth);
      if(Math.hypot(x-camera.x,z-camera.z)<1.55) continue;
      const y=.35+3.8*frac(k-time*.04);
      const hue=j%3===0?[1,.96,.88]:j%3===1?[.96,.88,.62]:[.86,.92,.98];
      const glow=(.32+.28*Math.sin(a*1.5))*air.density;
      if(glow>.1) put(x,y,z,hue,CLS.SNOW,glow);
    }
  }
  if(air.upper===27) {
    // Festive fairground confetti drifting gently and golden sparkles around tombolas and cups.
    for(const s of air.sites) {
      if(Math.abs(s.r-4.65)<.01 || Math.abs(s.r-3.9)<.01) {
        for(let i=0;i<14;i++) {
          const k=i*2.27+s.x*.5+s.z*.4,age=frac(k*.38+time*.12);
          const a=k*2.9+time*.3,rad=.5+1.15*frac(i*.57);
          const x=s.x+Math.cos(a)*rad,z=s.z+Math.sin(a)*rad;
          if(Math.hypot(x-camera.x,z-camera.z)<1.45) continue;
          const y=.7+age*2.9+.14*Math.sin(time*1.2+k);
          const pulse=s.power*Math.sin(Math.PI*age)*(.58+.42*Math.sin(time*1.8+k*2));
          if(pulse>.08) put(x,y,z,[1.2,.98,.42],CLS.EMISSIVE,pulse);
        }
      }
    }
    const conf=[[.98,.34,.28],[1,.86,.32],[.98,.94,.82],[.46,.82,.42],[.82,.42,.74]];
    for(let j=0;j<42;j++) {
      const k=j*12.73,a=k+time*.62;
      const x=wrap(k*3.2+time*.28+.48*Math.sin(a),camera.x,span);
      const z=wrap(k*4.63+.34*Math.cos(a),camera.z,depth);
      if(Math.hypot(x-camera.x,z-camera.z)<1.55) continue;
      const y=.25+3.9*frac(k-time*.09);
      const glow=(.4+.32*Math.sin(a*1.8))*air.density;
      if(glow>.12) put(x,y,z,conf[j%conf.length],CLS.FLOWER,glow);
    }
  }
  if(air.upper===28) {
    // Unanimous east-drifting cream ballot slips and soft steam/hearth motes.
    for(const s of air.sites) {
      if(Math.abs(s.r-4.45)<.01 || Math.abs(s.r-3.65)<.01) {
        const steam=Math.abs(s.r-3.65)<.01;
        for(let i=0;i<14;i++) {
          const k=i*2.17+s.x*.4+s.z*.3,age=frac(k*.37+time*(steam?.16:.09));
          const a=k*2.6+time*.2,rad=(steam?.28:.48)+.85*frac(i*.53);
          const x=s.x+Math.cos(a)*rad,z=s.z+Math.sin(a)*rad;
          if(Math.hypot(x-camera.x,z-camera.z)<1.45) continue;
          const y=(steam?.95:.6)+age*(steam?2.2:2.6);
          const pulse=s.power*Math.sin(Math.PI*age)*(.55+.45*Math.sin(time*1.4+k*2));
          if(pulse>.08) put(x,y,z,steam?[.98,.96,.9]:[1.15,.92,.5],steam?CLS.SNOW:CLS.EMISSIVE,pulse);
        }
      }
    }
    for(let j=0;j<38;j++) {
      const k=j*13.27,a=k+time*.42;
      const x=wrap(k*3.3+time*.55+.24*Math.sin(a),camera.x,span);
      const z=wrap(k*4.79+.18*Math.cos(a),camera.z,depth);
      if(Math.hypot(x-camera.x,z-camera.z)<1.55) continue;
      const y=.3+3.7*frac(k-time*.035);
      const hue=j%3===0?[.98,.94,.82]:j%3===1?[.86,.94,.76]:[.96,.88,.72];
      const glow=(.32+.28*Math.sin(a*1.4))*air.density;
      if(glow>.1) put(x,y,z,hue,CLS.SNOW,glow);
    }
  }
  if(air.upper===29) {
    // Steady golden incubator warmth, glass glints and soft drifting straw/down flecks.
    for(const s of air.sites) {
      if(Math.abs(s.r-4.75)<.01 || Math.abs(s.r-3.65)<.01) {
        const glass=Math.abs(s.r-3.65)<.01;
        for(let i=0;i<14;i++) {
          const k=i*2.23+s.x*.45+s.z*.35,age=frac(k*.39+time*.08);
          const a=k*2.7+time*.18,rad=.45+1.05*frac(i*.57);
          const x=s.x+Math.cos(a)*rad,z=s.z+Math.sin(a)*rad;
          if(Math.hypot(x-camera.x,z-camera.z)<1.45) continue;
          const y=.65+age*2.7+.14*Math.sin(time*.8+k);
          const pulse=s.power*Math.sin(Math.PI*age)*(.56+.44*Math.sin(time*1.3+k*2));
          if(pulse>.08) put(x,y,z,glass?[.78,.94,1.18]:[1.18,.98,.48],glass?CLS.CRYSTAL:CLS.EMISSIVE,pulse);
        }
      }
    }
    for(let j=0;j<40;j++) {
      const k=j*14.11,a=k+time*.38;
      const x=wrap(k*3.2+time*.16+.3*Math.sin(a),camera.x,span);
      const z=wrap(k*4.71+.22*Math.cos(a),camera.z,depth);
      if(Math.hypot(x-camera.x,z-camera.z)<1.55) continue;
      const y=.32+3.7*frac(k-time*.03);
      const hue=j%3===0?[1,.96,.84]:j%3===1?[.96,.84,.48]:[.86,.94,.98];
      const glow=(.32+.28*Math.sin(a*1.3))*air.density;
      if(glow>.1) put(x,y,z,hue,CLS.SNOW,glow);
    }
  }
  if(air.upper===30) {
    // Brisk east-sweeping sunlight specks through open doorframes and window frames.
    for(const s of air.sites) {
      if(Math.abs(s.r-4.55)<.01 || Math.abs(s.r-4.15)<.01) {
        for(let i=0;i<14;i++) {
          const k=i*2.19+s.x*.42+s.z*.33,age=frac(k*.37+time*.16);
          const a=k*2.5+time*.24,rad=.45+1.0*frac(i*.55);
          const x=s.x+Math.cos(a)*rad+age*.7,z=s.z+Math.sin(a)*rad;
          if(Math.hypot(x-camera.x,z-camera.z)<1.45) continue;
          const y=.55+age*2.5+.16*Math.sin(time*1.3+k);
          const pulse=s.power*Math.sin(Math.PI*age)*(.58+.42*Math.sin(time*1.7+k*2));
          if(pulse>.08) put(x,y,z,[1.16,1.02,.72],CLS.EMISSIVE,pulse);
        }
      }
    }
    for(let j=0;j<42;j++) {
      const k=j*13.73,a=k+time*.55;
      const x=wrap(k*3.4+time*1.05+.32*Math.sin(a),camera.x,span);
      const z=wrap(k*4.81+.2*Math.cos(a),camera.z,depth);
      if(Math.hypot(x-camera.x,z-camera.z)<1.55) continue;
      const y=.3+3.8*frac(k-time*.035);
      const hue=j%3===0?[.98,.98,.92]:j%3===1?[.82,.92,1]:[1,.92,.66];
      const glow=(.34+.28*Math.sin(a*1.6))*air.density;
      if(glow>.1) put(x,y,z,hue,CLS.SNOW,glow);
    }
  }
  if(air.upper===31) {
    // Lingering chalk dust (white, rose, sky) clinging lazily around slates and drifting slowly.
    for(const s of air.sites) {
      if(Math.abs(s.r-4.35)<.01) {
        for(let i=0;i<14;i++) {
          const k=i*2.23+s.x*.37+s.z*.29,age=frac(k*.41+time*.07);
          const a=k*2.4+time*.18,rad=.48+1.02*frac(i*.56);
          const x=s.x+Math.cos(a)*rad,z=s.z+Math.sin(a)*rad;
          if(Math.hypot(x-camera.x,z-camera.z)<1.45) continue;
          const y=.65+age*2.4+.12*Math.sin(time*.8+k);
          const hue=i%4===0?[.98,.78,.82]:i%4===1?[.78,.9,1]:[1,.99,.94];
          const pulse=s.power*Math.sin(Math.PI*age)*(.52+.42*Math.sin(time*1.2+k*2));
          if(pulse>.08) put(x,y,z,hue,CLS.SNOW,pulse);
        }
      }
    }
    for(let j=0;j<40;j++) {
      const k=j*13.87,a=k+time*.35;
      const x=wrap(k*3.2+time*.18+.28*Math.sin(a),camera.x,span);
      const z=wrap(k*4.83+.22*Math.cos(a),camera.z,depth);
      if(Math.hypot(x-camera.x,z-camera.z)<1.55) continue;
      const y=.32+3.7*frac(k-time*.028);
      const hue=j%3===0?[.98,.98,.94]:j%3===1?[.96,.8,.82]:[.78,.88,.98];
      const glow=(.3+.26*Math.sin(a*1.3))*air.density;
      if(glow>.1) put(x,y,z,hue,CLS.SNOW,glow);
    }
  }
  if(air.upper===32) {
    // Crisp sunlit mirror glints around cheval mirrors and sparse clear air specks.
    for(const s of air.sites) {
      if(Math.abs(s.r-4.1)<.01) {
        for(let i=0;i<14;i++) {
          const k=i*2.17+s.x*.41+s.z*.33,age=frac(k*.39+time*.11);
          const a=k*2.6+time*.22,rad=.42+.96*frac(i*.58);
          const x=s.x+Math.cos(a)*rad,z=s.z+Math.sin(a)*rad;
          if(Math.hypot(x-camera.x,z-camera.z)<1.45) continue;
          const y=.65+age*2.3+.14*Math.sin(time*1.2+k);
          const pulse=s.power*Math.sin(Math.PI*age)*(.58+.4*Math.sin(time*1.9+k*2));
          if(pulse>.08) put(x,y,z,[.88,.96,1.18],CLS.CRYSTAL,pulse);
        }
      }
    }
    for(let j=0;j<32;j++) {
      const k=j*14.07,a=k+time*.42;
      const x=wrap(k*3.3+time*.22+.24*Math.sin(a),camera.x,span);
      const z=wrap(k*4.77+.2*Math.cos(a),camera.z,depth);
      if(Math.hypot(x-camera.x,z-camera.z)<1.55) continue;
      const y=.34+3.6*frac(k-time*.032);
      const hue=j%3===0?[.98,.99,1]:j%3===1?[.86,.94,1]:[1,.93,.72];
      const glow=(.28+.24*Math.sin(a*1.4))*air.density;
      if(glow>.1) put(x,y,z,hue,CLS.SNOW,glow);
    }
  }
  if(air.upper===33) {
    // Lost syllables rising softly around unchristened bells and open registry books.
    for(const s of air.sites) {
      if(Math.abs(s.r-4.1)<.01 || Math.abs(s.r-3.9)<.01) {
        const bell=Math.abs(s.r-4.1)<.01;
        for(let i=0;i<14;i++) {
          const k=i*2.21+s.x*.39+s.z*.31,age=frac(k*.37+time*.09);
          const a=k*2.5+time*.2,rad=.46+1.02*frac(i*.57);
          const x=s.x+Math.cos(a)*rad,z=s.z+Math.sin(a)*rad;
          if(Math.hypot(x-camera.x,z-camera.z)<1.45) continue;
          const y=.65+age*2.6+.14*Math.sin(time*.9+k);
          const hue=bell?[.88,.8,1.15]:[1.14,.98,.72];
          const pulse=s.power*Math.sin(Math.PI*age)*(.54+.42*Math.sin(time*1.3+k*2));
          if(pulse>.08) put(x,y,z,hue,CLS.EMISSIVE,pulse);
        }
      }
    }
    for(let j=0;j<38;j++) {
      const k=j*13.61,a=k+time*.36;
      const x=wrap(k*3.2+time*.18+.28*Math.sin(a),camera.x,span);
      const z=wrap(k*4.81+.24*Math.cos(a),camera.z,depth);
      if(Math.hypot(x-camera.x,z-camera.z)<1.55) continue;
      const y=.32+3.7*frac(k-time*.03);
      const hue=j%3===0?[.95,.92,1]:j%3===1?[.98,.94,.82]:[.86,.8,1];
      const glow=(.3+.25*Math.sin(a*1.3))*air.density;
      if(glow>.1) put(x,y,z,hue,CLS.SNOW,glow);
    }
  }
  if(air.upper===14) for(const s of air.sites) {
    // The rain stopped in midair. Fixed glints belong to the lamp, not
    // the camera or the simulation clock. Leave a gap around the traveller.
    for(let i=0;i<28;i++) {
      const a=i*2.4+s.x,d=.72+2.33*frac(i*.419+s.z);
      const x=s.x+d*Math.cos(a),z=s.z+d*Math.sin(a);
      if(Math.hypot(x-camera.x,z-camera.z)<1.5) continue;
      const y=.53+3.91*frac(i*.612+s.x);
      put(x,y,z,[.64,.83,1],CLS.CRYSTAL,s.power*.71);
      if(i%3===0) put(x,y+.11,z,[.91,.92,1],CLS.EMISSIVE,s.power*.51);
    }
  }
  if(air.upper===11) for(const s of air.sites) {
    if(s.r!==3.26 && s.r!==5.52) continue;
    for(let j=0;j<18;j++) {
      const seed=j*3.21+s.x,age=frac(time*.71+seed);
      const x=s.x+.26*Math.sin(seed*8+time*3)*(1-age)+.22*age,z=s.z+.22*Math.cos(seed+time);
      if(Math.hypot(x-camera.x,z-camera.z)<1.34) continue;
      put(x,s.y+age*1.42,z,s.color,CLS.EMISSIVE,s.power*(1-age)*1.14);
    }
  }
  if(air.upper===9 || air.upper===10 || air.upper===12) {
    const autumn=air.upper===12,moor=air.upper===9;
    for(let j=0;j<(autumn?132:87);j++) {
      const k=j*17.319,a=k+time*(1.87+.38*Math.sin(j));
      const x=wrap(k*2.7+time*(moor?3.8:1.22)+.84*Math.sin(a),camera.x,span);
      const z=wrap(k*4.27+.58*Math.cos(a),camera.z,depth);
      if(Math.hypot(x-camera.x,z-camera.z)<1.61) continue;
      const y=autumn?.07+4.13*frac(k-time*.21):.42+.98*frac(k)+.28*Math.sin(a);
      const c=moor?[.88,.77,.96]:autumn && j%2?[1.48,.291,.052]:[1.53,.94,.19];
      const intensity=(.62+.36*Math.sin(2*a))*air.density;
      put(x,y,z,c,CLS.FLOWER,intensity);
      if(autumn) put(x+.074*Math.cos(a),y+.082*Math.sin(a),z,c,CLS.FLOWER,intensity);
    }
  }
  if(air.upper===6 || air.upper===8) for(const s of air.sites) {
    if(Math.abs(s.x-camera.x)>halfX+2 || Math.abs(s.z-camera.z)>halfZ+3) continue;
    const hot=air.upper===6;
    if(!hot && s.r!==4.6) continue;
    for(let i=0;i<(hot?11:34);i++) {
      const k=i*1.79+s.z*1.3+s.x,age=frac(k+time*(hot?.67:.16));
      const r=hot?.37+age*.63:1.28+.83*Math.sin(k+time*.54);
      const a=k*4.7+time*(hot?.25:.47),x=s.x+Math.cos(a)*r,z=s.z+Math.sin(a)*r;
      if(Math.hypot(x-camera.x,z-camera.z)<1.54) continue;
      const y=hot?-.11+4*age*(1-age)*(1.1+.51*Math.sin(k)):1.51+2.71*age;
      const glow=s.power*Math.sin(Math.PI*age)*(.67+.31*Math.sin(k+3*time));
      if(glow>.07) put(x,y,z,hot?[1.68,.54,.075]:s.color,CLS.EMISSIVE,glow);
    }
  }
  if(air.ash || air.flies) for(let i=0;i<(air.ash?82:84);i++) {
    const seed=i*7.683, wind=!!air.ash;
    const x=wrap(i*7.89+(wind?time*1.31:.62*Math.sin(seed+time*1.17)),camera.x,span);
    const z=wrap(i*11.36+.69*Math.cos(seed*.46+time*.88),camera.z,depth);
    if(Math.hypot(x-camera.x,z-camera.z)<1.43) continue;
    if(wind) {
      const y=3.83*frac(seed-time*.126);
      put(x,y,z,i%6?[.76,.66,.59]:[1,.39,.11],i%6?CLS.SOIL:CLS.EMISSIVE,air.ash*.78);
    } else {
      const glow=air.flies*(.52+.48*Math.sin(seed+time*2.37))**2;
      if(glow>.12) put(x,.58+.38*Math.sin(seed*3+time*1.6),z,[1.1,1.43,.29],CLS.EMISSIVE,glow);
    }
  }
  for(let i=0;i<n;i++) {
    const a=frac(i*.61803399+.28), b=frac(i*.75487767+.37), k=frac(i*.41421356+.12);
    const x=wrap(span*a+(sand?time*(4.8+3*k):.58*Math.sin(i+time*.64)),camera.x,span);
    const z=wrap(depth*b+(sand?-.85*time:.45*Math.cos(time*.43+i)),camera.z,depth);
    const y=.17+(sand?1.86*k+.15*Math.sin(i+time*4):3.28*frac(k+time*.089));
    if(Math.abs(x-camera.x)<1.15 && Math.abs(z-camera.z)<2.45) continue;
    if(sand) {
      const glow=sand*(.39+.47*k);
      if(glow<.085) continue;
      put(x,y,z,[1,.7,.36],CLS.SAND,glow);
      put(x-.13,y,z+.025,[1,.65,.27],CLS.SAND,glow*.61);
    } else {
      const pulse=Math.max(0,Math.sin(time*1.73+i*4.1))**2;
      const glow=pulse*(air.magic?1:air.aurora);
      if(glow>.06) put(x,y,z,i%3?[.34,1,.9]:[.91,.57,1],CLS.CRYSTAL,glow);
    }
  }
  for(const s of air.sites) if(s.beam) for(let i=0;i<19;i++) {
    const t=frac(i*.371+time*.076);
    const spread=(.16+.48*t)*Math.sin(i*4.15+time*.69);
    const strength=s.power*Math.sin(t*Math.PI)*(.54+.44*Math.sin(i*3.5+time));
    if(strength>.06) put(s.x+2.75*t+spread,s.y*(1-t),s.z+4.55*t,s.color,CLS.CRYSTAL,strength);
  }
}

export function bindRegionalAir(gl,program,air) {
  gl.uniform4fv(program.at('uBank'),air?.bank??[0,0,0,0]);
  if(!air) return;
  gl.uniform4f(program.at('uCrossing'),...(air.crossing??[0,0,0,0]));
  gl.uniform4f(program.at('uPhenomena'),air.aurora,air.sand,air.density,air.daylight);
  gl.uniform1i(program.at('uSiteCount'),air.sites.length);
  for(const [i,s] of air.sites.entries()) {
    gl.uniform4f(program.at('uSite['+i+']'),s.x,s.y,s.z,s.beam?-s.r:s.r);
    gl.uniform4f(program.at('uHue['+i+']'),...s.color,s.power);
  }
}
