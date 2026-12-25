import { CLS } from './materials.mjs';

// One record per contact, not per frame. Limit the data sent to the
// ground shader even at high movement speed on long, straight roads.
export class Footfall {
  constructor() {
    this.uniforms=new Float32Array(12*4);
    this.clear();
  }
  clear() {
    this.steps=[];
    this.origin=null;
    this.until=.53;
    this.side=1;
  }
  advance(hero,time,area,scene,wet,active) {
    if(!active) { if(this.origin) this.clear(); return; }
    const {x,z}=hero,last=this.origin;
    if(last) {
      const dx=x-last.x,dz=z-last.z,d=Math.hypot(dx,dz);
      if(d>2.1 || time<last.time) this.clear();
      else if(d>.00001) {
        const a=dx/d,b=dz/d;
        while(this.until<=d) {
          const u=last.x+a*this.until+b*this.side*.143;
          const v=last.z+b*this.until-a*this.side*.143;
          this.side=-this.side;
          const i=Math.floor(u),j=Math.floor(v),surface=area.colors[j]?.[i];
          const ground=scene.plan[j]?.[i]?.[0];
          const water=['water','wetground','marshfloor'].includes(surface)
            || (wet>.47 && [CLS.SOIL,CLS.PATH,CLS.PAVING].includes(ground));
          const snow=ground===CLS.SNOW&&surface!=='ice';
          const grass=ground===CLS.GRASS;
          const soft=ground===CLS.SAND || ['path','shore','ash'].includes(surface);
          if(area.blocked[j]?.[i]===false && (water||snow||grass||soft)) {
            const born=last.time+(time-last.time)*this.until/d;
            const life=water?.58:snow?5.8:grass?.51:2.7;
            this.steps.push({x:u,z:v,y:scene.ground.heightAt(u,v),a,b,water,snow,grass,born,life});
            if(this.steps.length>12) this.steps.shift();
          }
          this.until+=1.2;
        }
        this.until-=d;
      }
    }
    this.origin={x,z,time};
    let k=0;
    for(const p of this.steps) {
      const age=(time-p.born)/p.life;
      if(age>=1 || age<0) continue;
      this.steps[k]=p;
      const at=4*k++;
      this.uniforms[at]=p.x;
      this.uniforms[at+1]=p.z;
      this.uniforms[at+2]=Math.atan2(p.a,p.b);
      this.uniforms[at+3]=p.water?-1-age:p.grass?2+age:age;
    }
    this.steps.length=k;
  }
}

export function scatter(steps,time,put) {
  for(const p of steps) {
    const age=(time-p.born)/(p.water?.45:p.grass?.41:.54);
    if(age<0 || age>=1) continue;
    const c=p.water?[.58,.88,1]:p.snow?[.88,.95,1]:p.grass?[.57,.76,.27]:[.94,.73,.46];
    for(let j=0;j<(p.water?18:p.grass?6:12);j++) {
      const t=age*(1+(j%5)*.085);
      if(t>=1) continue;
      const dir=j*2.4+p.x,spread=.074+t*(.26+(j%4)*.13);
      const h=t*(1-t)*(p.water?2.36:p.grass?1.86:1.18)*(.66+.17*(j%4));
      const x=p.x+spread*Math.cos(dir)-p.a*t*.37,z=p.z+spread*Math.sin(dir)-p.b*t*.37;
      put(x,p.y+h+.064,z,c,p.grass?CLS.FOLIAGE:CLS.SNOW,(1-t*t)*(p.water?1.4:1));
    }
  }
}
