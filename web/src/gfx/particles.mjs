// Small moving lights and flakes, drawn as points: each one lands on a single
// glyph. Layout per particle: x, y, z, r, g, b, class / 255.
import { CLS } from './materials.mjs';
import { scatter } from './footfall.mjs';
import { airMotes } from './regional-air.mjs';

const AIR = {
  fireflies: { count: 46, color: [0.85, 1, 0.45], cls: CLS.EMISSIVE, fall: 0, drift: 0.35, low: 0.4, high: 2.4, blink: true },
  snow: { count: 420, color: [0.86, 0.92, 1], cls: CLS.SNOW, fall: 1.1, drift: 0.5, low: 0, high: 7 },
  ash: { count: 160, color: [0.7, 0.55, 0.5], cls: CLS.SNOW, fall: 0.35, drift: 0.55, low: 0, high: 5 },
  spores: { count: 110, color: [0.65, 0.95, 0.85], cls: CLS.CRYSTAL, fall: -0.16, drift: 0.3, low: 0.2, high: 3.5, blink: true },
  // Red, orange and gold leaves that never stop coming down.
  leaves: { count: 150, colors: [[0.86, 0.25, 0.12], [0.95, 0.5, 0.14], [0.95, 0.74, 0.25], [0.6, 0.16, 0.2]], cls: CLS.SNOW, fall: 0.6, drift: 0.7, low: 0, high: 6 },
  bubbles: { count: 60, color: [0.6, 0.95, 1], cls: CLS.CRYSTAL, fall: -0.45, drift: 0.25, low: 0, high: 5 },
  // A shower that stopped between two instants: drops hang where they were.
  still: { count: 260, color: [0.72, 0.78, 0.95], cls: CLS.CRYSTAL, fall: 0, drift: 0, low: 0.2, high: 5, still: true },
  dust: { count: 40, color: [0.55, 0.55, 0.62], cls: CLS.SNOW, fall: 0.06, drift: 0.45, low: 0.2, high: 3 },
};
const SOURCES = {
  ember: { count: 16, color: [1, 0.55, 0.15], cls: CLS.EMISSIVE, rise: 1.5, spread: 0.5, life: 1.6 },
  smoke: { count: 14, color: [0.3, 0.32, 0.38], cls: CLS.SOIL, rise: 0.7, spread: 0.7, life: 3.4 },
  spark: { count: 14, color: [0.72, 0.55, 1], cls: CLS.CRYSTAL, rise: 1, spread: 1.3, life: 2 },
  treasure: { count: 7, color: [1, 0.86, 0.36], cls: CLS.EMISSIVE, rise: 0.68, spread: 0.44, life: 2.2 },
  hearth: { count: 9, color: [1, 0.62, 0.22], cls: CLS.EMISSIVE, rise: 0.92, spread: 0.48, life: 1.9 },
  beacon: { count: 8, color: [0.56, 0.92, 1], cls: CLS.CRYSTAL, rise: 0.84, spread: 0.5, life: 2.0 },
};

const fract = v => v - Math.floor(v);
const rnd = (i, k) => fract(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453);

export class Particles {
  reset(scene) {
    this.air = AIR[scene.air] || AIR.dust;
    this.heightAt = scene.ground?.heightAt;
    this.emitters = scene.emitters;
    this.buffer = new Float32Array((this.air.count + 40 * 16 + 720) * 7);
    this.length = 0;
  }

  step(_delta, time, camera, halfX, halfZ, figures, rain = 0, climate = null, steps = [], regionAir = null, indoorMode = null) {
    let at = 0;
    const out = this.buffer;
    const put = (x, y, z, color, cls, glow = 1) => {
      if (at + 7 > out.length) return;
      out[at++] = x; out[at++] = y; out[at++] = z;
      out[at++] = color[0] * glow; out[at++] = color[1] * glow; out[at++] = color[2] * glow;
      out[at++] = cls / 255;
    };
    scatter(steps,time,put);
    const air = this.air;
    const spanX = halfX * 2 + 6, spanZ = halfZ * 2 + 6;
    const snow = air === AIR.snow ? climate?.squall || 0 : 0;
    const wind = climate?.wind || 0;
    for (let i = 0; i < air.count + 170 * snow; i++) {
      // World anchored: particles wrap around the view instead of following it.
      const sweep = snow * (1.25 * Math.sin(time * .85 + i * .37) + .47 * Math.sin(time * 1.64 + i * .018));
      const baseX = rnd(i, 1) * spanX + Math.sin(time * air.drift + i) * 0.8 + sweep;
      const baseZ = rnd(i, 2) * spanZ + Math.cos(time * air.drift * 0.8 + i * 1.7) * 0.6;
      const x = camera.x - spanX / 2 + fract((baseX - camera.x) / spanX + 0.5) * spanX;
      const z = camera.z - spanZ / 2 + fract((baseZ - camera.z) / spanZ + 0.5) * spanZ;
      const rise = air.high - air.low;
      const y = air.low + fract(rnd(i, 3) - (time * air.fall) / rise + (air.fall || air.still ? 0 : Math.sin(time * 0.7 + i) * 0.06)) * rise;
      const glow = air.blink ? Math.max(0, Math.sin(time * 1.8 + i * 3.1)) : 1;
      if (glow > 0.15) put(x + (snow ? wind * (1-y*.22) : 0), y, z, air.colors ? air.colors[i % air.colors.length] : air.color, air.cls, glow * (1 - rain * .8));
    }
    for (let i = 0; i < 260 * rain; i++) {
      const y = fract(rnd(i, 14) - time * .95) * 7;
      const landing = camera.x + spanX * (fract(rnd(i, 11) - camera.x / spanX) - .5);
      const slope = .12 + wind * .19;
      const x = landing - slope * y;
      const z = camera.z + spanZ * (fract(rnd(i, 12) - camera.z / spanZ) - .5);
      const blue = [.54,.72,.87];
      const floor = climate && this.heightAt ? this.heightAt(landing,z) : 0;
      put(x,y+floor,z,blue,CLS.SNOW,.87);
      put(x-(climate ? slope*.124 : .014),y+floor+.124,z,blue,CLS.SNOW,.51);
      // The same drop has just wrapped to the top. Keep its splash at
      // the landing point, even while the next drop leans in the wind.
      if (climate && y > 5.8 && floor >= -.05) {
        const age = (7-y)/1.2, hop = .04 + .42*age*(1-age);
        for (const side of [-1,1])
          put(landing+side*(.035+.16*age),floor+hop,z,blue,CLS.SNOW,1.26*(1-age*age));
      }
    }
    const emit = (kind, x, y, z) => {
      const source = SOURCES[kind];
      if (!source || Math.abs(x - camera.x) > halfX + 2 || Math.abs(z - camera.z) > halfZ + 3) return;
      for (let i = 0; i < source.count; i++) {
        const age = fract(time / source.life + rnd(i, x + 7));
        if (climate && kind==='smoke') {
          const curl=age*(.36+age*.42), puff=.76+.31*Math.sin(3*time+x-6*age);
          const u=x+curl*(.85+wind*2.4+.48*Math.sin(3.1*time+x-age*6));
          const v=z+curl*.39*Math.cos(2.1*time+z-age*3);
          for(let j=0;j<3;j++) put(u+(rnd(i,j+17)-.5)*curl,y+age*source.rise*source.life,
            v+(rnd(i,j+82)-.5)*curl,[.59,.56,.54],CLS.SOIL,puff*(1-age*.74));
          continue;
        }
        const sway = Math.sin(time * 2 + i * 2.3) * source.spread * age;
        put(x + sway + (rnd(i, z) - 0.5) * source.spread * 0.5, y + age * source.rise * source.life, z + (rnd(i, x) - 0.5) * 0.4, source.color, source.cls, 1 - age * 0.7);
      }
    };
    for (const e of this.emitters) {
      if(e.type==='spring'){
        if(Math.abs(e.x-camera.x)>halfX+2||Math.abs(e.z-camera.z)>halfZ+2) continue;
        for(let i=0;i<64;i++){
          const a=i*Math.PI/4,t=fract(time*1.44+rnd(i,29)),r=.76+.36*t+.044*Math.sin(i*8);
          put(e.x+r*Math.sin(a),e.y+.19*t-1.51*t*t,e.z+r*Math.cos(a),[.68,.95,1],CLS.SNOW,.85);
        }
        continue;
      }
      if (e.type !== 'cascade') { emit(e.type, e.x, e.y, e.z); continue; }
      if (Math.abs(e.x - camera.x) > halfX + 2 || Math.abs(e.z - camera.z) > halfZ + 2) continue;
      for (let i = 0; i < 36; i++) {
        const fall = fract(time * 1.54 + rnd(i,e.x)), x = e.x + (rnd(i,7) - .5) * .86;
        put(x,e.y - fall * fall * (e.y + .33),e.z + .43 * fall,[.62,.88,1],CLS.SNOW);
        if (i % 3 === 0) put(x,-.26,e.z + .6 + fall * .63,[.8,.91,1],CLS.SNOW,1 - .6 * fall);
      }
    }
    for (const figure of figures) {
      const at = figure.at || figure.entity;
      if (figure.look.emitter) {
        emit(figure.look.emitter, at.x + 0.5, 0.7 * (figure.effectScale ?? 1), at.y + 0.5);
      } else if (indoorMode) {
        const t = figure.entity?.type;
        if (t === 'chest' || t === 'delve-coffer') emit('treasure', at.x + 0.5, 0.45, at.y + 0.5);
        else if (t === 'fire' || t === 'campfire' || t === 'delve-brazier') emit('hearth', at.x + 0.5, 0.62, at.y + 0.5);
        else if (t === 'delve-shrine' || t === 'delve-altar' || t === 'delve-oracle' || t === 'rift-stairs' || t === 'portal') emit('beacon', at.x + 0.5, 0.58, at.y + 0.5);
      }
    }
    if (indoorMode === 'indoor' || indoorMode === 'dungeon') {
      const indoorCount = indoorMode === 'dungeon' ? 28 : 22;
      const col = indoorMode === 'dungeon' ? [0.58, 0.86, 1.0] : [1.0, 0.82, 0.46];
      const cls = indoorMode === 'dungeon' ? CLS.CRYSTAL : CLS.EMISSIVE;
      for (let i = 0; i < indoorCount; i++) {
        const bx = (rnd(i, 41) - 0.5) * (halfX * 1.9) + Math.sin(time * 0.45 + i * 1.7) * 0.55;
        const bz = (rnd(i, 42) - 0.5) * (halfZ * 1.9) + Math.cos(time * 0.38 + i * 2.1) * 0.45;
        const y = 0.3 + fract(rnd(i, 43) + time * (indoorMode === 'dungeon' ? 0.08 : 0.05)) * 2.8;
        const pulse = 0.32 + 0.55 * (0.5 + 0.5 * Math.sin(time * 1.9 + i * 2.9));
        put(camera.x + bx, y, camera.z + bz, col, cls, pulse * 0.72);
      }
    }
    if (regionAir) airMotes(regionAir,time,camera,halfX,halfZ,put);
    this.length = at;
  }

  data() { return this.buffer.subarray(0, this.length); }
}
