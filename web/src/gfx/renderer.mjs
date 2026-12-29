// WebGL2 ASCII renderer. Orthographic 3/4 camera, snapped to the character grid
// so glyphs never shimmer while the view scrolls smoothly.
import { CLS, RAMPS, RAMP_LENGTH, SHAPES, CUTS } from './materials.mjs';
import * as glsl from './shaders.mjs';
import { travellerPositions } from './hero-motion.mjs';
import { fieldRegions } from './field-ink.mjs';
import { heroFont,heroGrid,inkGroup } from './hero-ascii.mjs';
import { buildOrganicAtlas } from './organic-atlas.mjs';
import { bendPlant } from './vegetation.mjs';
import { bindRegionalAir } from './regional-air.mjs';
import { driftingLetter } from './atlas-realms.mjs';

const CONTOURS = '|/\\_-';
const SHADOW_SIZE = 2048;
const MAX_LIGHTS = 24;
const LAMP_SIZE = 256;
const SHADOW_LAMPS = 3;

// Experimental comparison only. The game always starts on the original C atlas.
export let relief = false;
export function setRelief(enabled) { relief = Boolean(enabled); }

// Profile C. Keep the same logical grid on the map, stage and bestiary.
// Only the raster dimensions change with the device pixel ratio.
export function cellSize(ratio = 1) {
  return [Math.max(3, Math.round(3 * ratio)), Math.max(5, Math.round(5 * ratio))];
}

// The same WOOD tag is used on trees, beams, doors and furniture. Classify
// the mesh once, not each draw. A birch has horizontal marks, not deep furrows.
export function barkType(name) {
  if (name === 'birch') return 2;
  return /^(?:oak|ancient|pine|willow|dead|stump)\d*$/.test(name) ? 1 : 0;
}

// Two channels in map space: a soft humid neighbourhood and the denser
// crown itself. Only build this once per ground, never from the camera crop.
export function canopyField(statics, rect) {
  const [x0,z0,w,d] = rect;
  const width = Math.ceil(w*2), height = Math.ceil(d*2);
  const data = new Uint8Array(width*height*2);
  let trees = 0;
  for (const o of statics) {
    if (!/^(oak|birch|pine|ancient|willow)\d*$/.test(o.model)) continue;
    const scale = Array.isArray(o.scale) ? o.scale[0] : o.scale || 1;
    const radius = Math.min(2.4,Math.max(.6,scale*(o.model.startsWith('pine') ? 1.1 : 1.65)));
    const cx=(o.x-x0)*2-.5, cz=(o.z-z0)*2-.5, reach=2*(radius+3.2);
    trees++;
    for (let j=Math.max(0,Math.ceil(cz-reach)); j<=Math.min(height-1,cz+reach); j++)
      for (let i=Math.max(0,Math.ceil(cx-reach)); i<=Math.min(width-1,cx+reach); i++) {
        const r2=(i-cx)**2+(j-cz)**2;
        if (r2>=reach*reach) continue;
        const k=(j*width+i)*2;
        const f=1-r2/(reach*reach);
        data[k]=Math.min(255,data[k]+Math.round(155*f*f));
        data[k+1]=Math.max(data[k+1],Math.round(255*(1-r2/(4*radius*radius))));
      }
  }
  return {width,height,data,trees};
}

// Keep the canopy RG contract. Blue stores a ground-space contact mask
// independent of sun direction, camera bounds and time of day.
export function fieldAtlas(statics, rect) {
  const canopy = canopyField(statics, rect);
  const {width,height,trees} = canopy, data = new Uint8Array(width*height*4);
  for (let k=0;k<width*height;k++) {
    data[4*k]=canopy.data[2*k]; data[4*k+1]=canopy.data[2*k+1];
  }
  for (const o of statics) {
    const tree=barkType(o.model), house=/^(townhouse|cottage|forge|herbalist)$/.test(o.model);
    if (!tree && !house) continue;
    const [sx,,sz]=Array.isArray(o.scale) ? o.scale : Array(3).fill(o.scale||1);
    const radius=house ? .86 : Math.min(1.65,.54+.56*sx);
    const hx=house ? 1.79*sx : 0, hz=house ? 1.13*sz : 0;
    const cx=(o.x-rect[0])*2-.5, cz=(o.z-rect[1])*2-.5;
    const reach=2*(Math.hypot(hx,hz)+radius), c=Math.cos(o.yaw||0), s=Math.sin(o.yaw||0);
    for(let j=Math.max(0,Math.ceil(cz-reach));j<=Math.min(height-1,cz+reach);j++)
      for(let i=Math.max(0,Math.ceil(cx-reach));i<=Math.min(width-1,cx+reach);i++) {
        const x=(i-cx)*.5, z=(j-cz)*.5;
        const r=Math.hypot(Math.max(0,Math.abs(c*x-s*z)-hx),Math.max(0,Math.abs(s*x+c*z)-hz));
        const k=4*(j*width+i)+2, a=Math.max(0,1-r/radius);
        data[k]=Math.max(data[k],Math.round(255*a*a*(3-2*a)));
      }
  }
  return {width,height,trees,data};
}

// One diffuse ground bounce, estimated from the actual baked colours below
// the source. Sample four sides to avoid jumps at a board or paving seam.
export function reflectedLight(ground, lamp, power) {
  const {colors,width,height,rect:[x,z,w,d]} = ground;
  const tint = [0,0,0];
  for (const [dx,dz] of [[-.31,0],[.31,0],[0,-.31],[0,.31]]) {
    const i=Math.floor((lamp.x+dx-x)*width/w), j=Math.floor((lamp.z+dz-z)*height/d);
    if (i<0 || j<0 || i>=width || j>=height) continue;
    const k=4*(j*width+i);
    for (let c=0;c<3;c++) tint[c]+=colors[k+c]/1020;
  }
  return tint.map((v,c)=>v*lamp.color[c]*power);
}

// Decorative cloth, printed pages and puzzle seams share the soil tag.
// Only known landscapes receive the new earth treatment.
export function surfaceProfile({ biome, indoor, cave }) {
  const damp = ['darkwood','wild','marsh','moor','fungal'].includes(biome);
  const moss = indoor ? 0 : damp ? (cave ? .55 : 1) :
    ['meadow','coast','abbey'].includes(biome) ? (cave ? .18 : .82) : 0;
  const earth = !indoor && (damp || ['meadow','coast','abbey','mountain','desert','snow','volcanic','crystal'].includes(biome));
  return { moss, earth };
}

/** The lights that count here, and how strongly each one burns at this instant. A flame
    keeps its own beat whatever its rank, and a far lamp fades before it is left out:
    nothing may jump because the camera moved. */
export function nearestLights(all, camera, time, most = MAX_LIGHTS) {
  const ranked = all.map(l => ({ l, d: Math.hypot(l.x - camera.x, l.z - camera.z) })).sort((a, b) => a.d - b.d);
  const limit = ranked.length > most ? ranked[most].d : Infinity;
  return ranked.slice(0, most).map(({ l, d }) => {
    const phase = l.x * 0.7 + l.z * 1.3;
    const beat = l.flicker ? 1 + Math.sin(time * 9 + phase * 2.3) * 0.08 + Math.sin(time * 23 + phase) * 0.05 : 1;
    return { l, power: beat * Math.min(1, (limit - d) / 2.5) };
  });
}

const normalise = v => { const l = Math.hypot(...v) || 1; return v.map(c => c / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

// Column-major orthographic matrix for an arbitrary orthonormal basis.
function orthoBasis(right, up, forward, centre, halfW, halfH, halfD) {
  const [cr, cu, cf] = [dot(right, centre), dot(up, centre), dot(forward, centre)];
  return new Float32Array([
    right[0] / halfW, up[0] / halfH, forward[0] / halfD, 0,
    right[1] / halfW, up[1] / halfH, forward[1] / halfD, 0,
    right[2] / halfW, up[2] / halfH, forward[2] / halfD, 0,
    -cr / halfW, -cu / halfH, -cf / halfD, 1,
  ]);
}

export function cameraBasis(pitch) {
  return {
    right: [1, 0, 0],
    up: [0, Math.cos(pitch), -Math.sin(pitch)],
    forward: [0, -Math.sin(pitch), -Math.cos(pitch)],
  };
}

// Reflect the world, not the screen. The projection keeps the same snapped
// origin and depth order as the camera reflected beneath y = 0.
export function mirrorMatrix(viewProj) {
  const matrix = new Float32Array(viewProj);
  for (let i = 4; i < 8; i++) matrix[i] = -matrix[i];
  return matrix;
}

// One byte per 2x2 world block. Built once per map, including ragged banks.
// Bit 1: permanent water. Bit 2: paving or timber that can take the rain.
export function reflectiveGround({ kinds, width, height, rect: [x,z,w,d] }) {
  const cols = Math.ceil(w/2), rows = Math.ceil(d/2), flags = new Uint8Array(cols * rows);
  for (let j = 0; j < height; j++) {
    const row = Math.floor(j*d/(2*height))*cols;
    for (let i = 0; i < width; i++) {
      const k = kinds[j*width+i];
      if (k === CLS.WATER || k === CLS.PAVING || k === CLS.WOOD)
        flags[row+Math.floor(i*w/(2*width))] |= k === CLS.WATER ? 1 : 2;
    }
  }
  return (left,top,right,bottom,wet) => {
    const first = Math.max(0, Math.floor((left-x)/2)), last = Math.min(cols-1, Math.floor((right-x)/2));
    const end = Math.min(rows-1, Math.floor((bottom-z)/2));
    for (let j = Math.max(0, Math.floor((top-z)/2)); j <= end; j++)
      for (let i = first; i <= last; i++) if (flags[j*cols+i] & (wet ? 3 : 1)) return true;
    return false;
  };
}

// Coordinates in the snapped pass, not CSS pixels. Match the depth range
// of the orthographic world projection so nearer surfaces can hide the glow.
export function projectLamp(l, basis, origin, cellW, cellH, depth) {
  const p = [l.x, l.y, l.z];
  return [dot(p, basis.right) / cellW - origin[0], dot(p, basis.up) / cellH - origin[1],
    .5 + (dot(p, basis.forward) - depth) / 120, Math.min(2.1, l.radius * .34)];
}

// Downward perspective for a ground receiver. A wide frustum keeps the
// whole lit footprint, from a low camp fire to a tall bridge lantern.
export function lampMatrix(l) {
  const near = .09, far = Math.max(12, l.y + 4);
  const scale = Math.min(.7, Math.max(.1, l.y * .94 / l.radius));
  const a = (far + near) / (far - near), b = -2 * far * near / (far - near);
  return new Float32Array([
    scale, 0, 0, 0, 0, 0, -a, -1, 0, scale, 0, 0,
    -l.x * scale, -l.z * scale, a * l.y + b, l.y,
  ]);
}

// Fading the third torch before it leaves the budget prevents abrupt swaps.
// A flame's instantaneous brightness never influences the order.
export function shadowLamps(lights, camera) {
  const lamps = lights.filter(({l}) => l.y > .2 && l.radius > 1 && Math.max(...l.color) >= 1.3)
    .map(({l, power}) => ({l, power, d: Math.hypot(l.x - camera.x, l.z - camera.z)}))
    .filter(({l,d}) => d < l.radius + 5).sort((a,b) => a.d - b.d);
  const limit = lamps[SHADOW_LAMPS]?.d ?? Infinity;
  return lamps.slice(0, SHADOW_LAMPS).map(({l,power,d}) => ({
    l, weight: power * Math.min(1, (limit - d) / 1.4, (l.radius + 5 - d) / 2),
  })).filter(lamp => lamp.weight > 0);
}

export function supportsAscii3d(document = globalThis.document) {
  try { return !!document?.createElement('canvas').getContext('webgl2'); } catch { return false; }
}

export class AsciiRenderer {
  constructor(canvas, library) {
    this.canvas = canvas;
    this.library = library;
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 indisponible');
    this.gl = gl;
    this.programs = {
      model: this.#program(glsl.MODEL_VS, glsl.MODEL_FS),
      mirror: this.#program(glsl.MODEL_VS, glsl.MIRROR_FS),
      modelShadow: this.#program(glsl.MODEL_VS, glsl.SHADOW_FS),
      ground: this.#program(glsl.GROUND_VS, glsl.GROUND_FS),
      groundShadow: this.#program(glsl.GROUND_VS, glsl.SHADOW_FS),
      point: this.#program(glsl.POINT_VS, glsl.POINT_FS),
      ascii: this.#program(glsl.SCREEN_VS, glsl.ASCII_FS),
      glyph: this.#program(glsl.SCREEN_VS, glsl.GLYPH_FS),
    };
    this.meshes = new Map();
    this.cell = cellSize();
    this.gbuffer = null;
    this.ground = null;
    this.screenVao = gl.createVertexArray();
    this.#shadowTarget();
    this.pointVao = gl.createVertexArray();
    this.pointBuffer = gl.createBuffer();
    gl.bindVertexArray(this.pointVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.pointBuffer);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 12);
    gl.bindVertexArray(null);
    this.atlas = gl.createTexture();
    const font=heroFont();
    this.heroAtlas=this.#texture(font.width,font.height,gl.R8,gl.RED,gl.UNSIGNED_BYTE,font.data,gl.NEAREST);
    this.programs.modelShadow.shadow = true;
    this.#buildAtlas();
  }

  #program(vs, fs) {
    const gl = this.gl;
    const compile = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error('Shader : ' + gl.getShaderInfoLog(shader));
      return shader;
    };
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vs));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Programme : ' + gl.getProgramInfoLog(program));
    const cache = new Map();
    return {
      program, said: {},
      at(name) {
        if (!cache.has(name)) cache.set(name, gl.getUniformLocation(program, name));
        return cache.get(name);
      },
    };
  }

  #texture(width, height, internal, format, type, data, filter) {
    const gl = this.gl;
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, width, height, 0, format, type, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  }

  #shadowTarget() {
    const gl = this.gl;
    const depth = this.#texture(SHADOW_SIZE, SHADOW_SIZE, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null, gl.NEAREST);
    const framebuffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
    this.shadow = { framebuffer, depth };
  }

  #lampShadows(lamps, statics, actors, time) {
    if (!lamps.length) return;
    const gl = this.gl, program = this.programs.modelShadow;
    if (!this.lampAtlas) {
      const depth = this.#texture(LAMP_SIZE * SHADOW_LAMPS, LAMP_SIZE, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null, gl.NEAREST);
      const framebuffer = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
      gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
      this.lampAtlas = { depth, framebuffer, matrices: new Float32Array(16 * SHADOW_LAMPS), data: new Float32Array(4 * SHADOW_LAMPS) };
    }
    const atlas = this.lampAtlas;
    gl.bindFramebuffer(gl.FRAMEBUFFER, atlas.framebuffer);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    // The solar shadow program, poses and current animation phase are reused.
    lamps.forEach(({l,weight}, slot) => {
      const projection = lampMatrix(l);
      atlas.matrices.set(projection, 16 * slot);
      atlas.data.set([l.x, l.z, l.radius, weight * Math.min(1, Math.max(...l.color) * .56)], 4 * slot);
      gl.viewport(slot * LAMP_SIZE, 0, LAMP_SIZE, LAMP_SIZE);
      gl.uniformMatrix4fv(program.at('uViewProj'), false, projection);
      for (const group of [statics, actors]) for (const item of group) {
        if (item.flat || item.y >= l.y || item.cls === CLS.EMISSIVE) continue;
        const dx = item.x - l.x, dz = item.z - l.z, r2 = dx * dx + dz * dz;
        // Do not let the lamp shade or the fire's own brazier black out the floor.
        if (r2 > (l.radius + 1) ** 2 || (r2 < .36 && item.id !== 1999)) continue;
        this.#drawModel(program, item, 0, time);
      }
    });
  }

  #reflect(frame, projection, columns, rows, statics, actors, rain) {
    const { camera } = frame;
    const dx = columns*this.cell[0]*camera.unitsPerPixel*.5 + 1;
    const dz = rows*this.cell[1]*camera.unitsPerPixel*.5/Math.sin(camera.pitch) + 1;
    const near = (x0,z0,x1,z1,wet)=>{
      if(this.ground.reflective(x0,z0,x1,z1,wet)) return true;
      if(frame.horizon?.zone!==4) return false;
      const {width,height,data}=frame.horizon.mask;
      for(let z=Math.max(0,Math.floor(z0));z<Math.min(height,z1);z++)
        for(let x=Math.max(0,Math.floor(x0));x<Math.min(width,x1);x++)
          if(data[z*width+x]) return true;
      return false;
    };
    if (!near(camera.x-dx,camera.z-dz,camera.x+dx,camera.z+dz,rain)) return false;
    const gl = this.gl, program = this.programs.mirror;
    // Two samples along each glyph axis, clamped for large displays.
    const width = Math.min(1536, columns*2), height = Math.min(1024, rows*2);
    if (this.mirror?.width !== width || this.mirror.height !== height) {
      if (this.mirror) {
        gl.deleteFramebuffer(this.mirror.framebuffer);
        gl.deleteTexture(this.mirror.color);
        gl.deleteRenderbuffer(this.mirror.depth);
      }
      const color = this.#texture(width,height,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,null,gl.LINEAR);
      const framebuffer = gl.createFramebuffer(), depth = gl.createRenderbuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,color,0);
      gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
      gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,width,height);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
      gl.bindRenderbuffer(gl.RENDERBUFFER,null);
      this.mirror = { width,height,color,depth,framebuffer };
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.mirror.framebuffer);
    gl.viewport(0,0,width,height);
    gl.clearBufferfv(gl.COLOR,0,[0,0,0,0]);
    gl.clearBufferfv(gl.DEPTH,0,[1]);
    gl.useProgram(program.program);
    this.bound = null;
    gl.uniformMatrix4fv(program.at('uViewProj'),false,mirrorMatrix(projection));
    gl.uniform1f(program.at('uNight'),Number(frame.night || 0));
    for (const group of [statics,actors]) for (const item of group) {
      if (item.flat && item.cls !== CLS.EMISSIVE) continue;
      const r = item.radius ?? 2.5;
      if (!near(item.x-r,item.z-r,item.x+r,item.z+r+5,rain)) continue;
      this.#drawModel(program,item,0,frame.time);
    }
    return true;
  }

  #target(columns, rows) {
    const gl = this.gl, width = columns * glsl.SAMPLES, height = rows * glsl.SAMPLES;
    if (this.gbuffer?.width === width && this.gbuffer.height === height) return;
    if (this.gbuffer) {
      for (const t of [this.gbuffer.color, this.gbuffer.id, this.gbuffer.depth, this.cells.front, this.cells.back]) gl.deleteTexture(t);
      gl.deleteFramebuffer(this.gbuffer.framebuffer);
      gl.deleteFramebuffer(this.cells.framebuffer);
    }
    const color = this.#texture(width, height, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null, gl.NEAREST);
    const id = this.#texture(width, height, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null, gl.NEAREST);
    const depth = this.#texture(width, height, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null, gl.NEAREST);
    const framebuffer = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, color, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, id, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    this.gbuffer = { framebuffer, color, id, depth, width, height };
    // One texel per character cell: its two colours, its glyph.
    const front = this.#texture(columns, rows, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null, gl.NEAREST);
    const back = this.#texture(columns, rows, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null, gl.NEAREST);
    const cells = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, cells);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, front, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, back, 0);
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    this.cells = { framebuffer: cells, front, back };
  }

  setCell(width, height) {
    if (this.cell[0] === width && this.cell[1] === height) return;
    this.cell = [width, height];
    this.#buildAtlas();
  }

  #buildAtlas() {
    const gl = this.gl;
    this.atlasRelief = relief;
    const scale = relief ? 6 : 1;
    const [w, h] = this.cell.map(n => n * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w * SHAPES.length;
    canvas.height = h * (20 + (relief ? CUTS.length : 0));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `bold ${Math.round(h * 1.08)}px "Cascadia Mono", Consolas, "DejaVu Sans Mono", Menlo, monospace`;
    const advance = ctx.measureText('M').width || w;
    const rows = [...RAMPS, CONTOURS.padEnd(RAMP_LENGTH, ' '), SHAPES];
    if (relief) rows.push(...CUTS);
    rows.forEach((ramp, row) => [...ramp.padEnd(RAMP_LENGTH, ramp.at(-1))].forEach((glyph, column) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(column * w, row * h, w, h);
      ctx.clip();
      ctx.translate(column * w + w / 2, row * h + h / 2);
      ctx.scale(Math.min(1.25, (w * 1.02) / advance), 1);
      ctx.fillText(glyph, 0, 0);
      ctx.restore();
    }));
    gl.bindTexture(gl.TEXTURE_2D, this.atlas);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    // Box-filter each glyph independently, without bleeding across atlas cells.
    // Build once per size/profile, never on the animation path.
    if (relief) {
      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      const width = canvas.width / scale, height = canvas.height / scale;
      const small = new Uint8Array(width * height * 4);
      for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
        let sum = 0;
        for (let j = 0; j < scale; j++) for (let i = 0; i < scale; i++)
          sum += pixels[((y * scale + j) * canvas.width + x * scale + i) * 4 + 3];
        small[(y * width + x) * 4 + 3] = Math.min(255, Math.max(0, (sum / (scale * scale) - 10) * 1.35));
      }
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, small);
    } else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    this.#buildOrganicAtlas();
  }

  #buildOrganicAtlas() {
    const gl = this.gl;
    if (this.organicAtlas) gl.deleteTexture(this.organicAtlas);
    const ratio = Math.max(1, this.cell[0] / 3);
    const built = buildOrganicAtlas(ratio);
    this.organicLayout = built;
    this.organicAtlas = this.#texture(built.width, built.height, gl.R8, gl.RED, gl.UNSIGNED_BYTE, built.data, gl.NEAREST);
  }

  clearPortrait(){
    // Expressions are cached for the current conversation, not for every
    // character ever met. Only this stage owns its WebGL buffer handles.
    for(const [key,mesh] of this.meshes){
      if(!key.startsWith('conversation:'))continue;
      this.gl.deleteBuffer(mesh.positions);
      this.gl.deleteBuffer(mesh.colors);
      this.gl.deleteVertexArray(mesh.vao);
      this.meshes.delete(key);
      this.library.models.delete(key);
    }
    this.bound=null;
  }

  #mesh(name, traveller) {
    const key = traveller ? 'traveller:' + name : name;
    let mesh = this.meshes.get(key);
    if (mesh) return mesh;
    const model = this.library.get(name);
    if (!model) return null;
    const gl = this.gl;
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const positions = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positions);
    gl.bufferData(gl.ARRAY_BUFFER, traveller ? travellerPositions(model) : model.positions, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.enableVertexAttribArray(1);
    const colors = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, colors);
    gl.bufferData(gl.ARRAY_BUFFER, model.colors, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 0, 0);
    mesh = { vao, positions, colors, meta: model.meta, bark: barkType(name.split(':')[0]) };
    const regions=fieldRegions(name,model);
    if(regions){
      mesh.regions=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,mesh.regions);
      gl.bufferData(gl.ARRAY_BUFFER,regions,gl.STATIC_DRAW);
      gl.enableVertexAttribArray(7);
      gl.vertexAttribPointer(7,1,gl.UNSIGNED_BYTE,false,0,0);
    }
    if(model.morphs){
      mesh.morphs=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,mesh.morphs);
      gl.bufferData(gl.ARRAY_BUFFER,model.morphs,gl.STATIC_DRAW);
      for(const slot of [5,6]){
        gl.enableVertexAttribArray(slot);
        gl.vertexAttribPointer(slot,4,gl.BYTE,false,8,(slot-5)*4);
      }
    }
    this.meshes.set(key, mesh);
    return mesh;
  }

  // ground: { colors, kinds, width, height, rect:[x,z,w,d], heightAt(x,z) }
  setGround(ground) {
    const gl = this.gl;
    if (this.ground) {
      gl.deleteTexture(this.ground.color);
      gl.deleteTexture(this.ground.kind);
      if(this.ground.regionMask) gl.deleteTexture(this.ground.regionMask);
      if (this.ground.canopy) gl.deleteTexture(this.ground.canopy);
      gl.deleteBuffer(this.ground.buffer);
      gl.deleteVertexArray(this.ground.vao);
    }
    const [x0, z0, w, d] = ground.rect;
    // Built in square chunks so only the ground in view is drawn. A block of
    // level ground is a single quad; only the banks need the fine mesh.
    const step = 0.25, block = 2, chunk = 16;
    const vertices = [], chunks = [];
    const quad = (x, z, sx, sz) => {
      for (const [dx, dz] of [[0, 0], [0, sz], [sx, sz], [0, 0], [sx, sz], [sx, 0]]) vertices.push(x + dx, ground.heightAt(x + dx, z + dz), z + dz);
    };
    for (let cz = 0; cz < d; cz += chunk) for (let cx = 0; cx < w; cx += chunk) {
      const start = vertices.length / 3, endX = Math.min(w, cx + chunk), endZ = Math.min(d, cz + chunk);
      for (let bz = cz; bz < endZ; bz += block) for (let bx = cx; bx < endX; bx += block) {
        const sx = Math.min(block, endX - bx), sz = Math.min(block, endZ - bz);
        const level = ground.heightAt(x0 + bx, z0 + bz);
        let flat = true;
        for (let dz = 0; flat && dz <= sz; dz += step) for (let dx = 0; dx <= sx; dx += step) {
          if (Math.abs(ground.heightAt(x0 + bx + dx, z0 + bz + dz) - level) > 1e-3) { flat = false; break; }
        }
        if (flat) { quad(x0 + bx, z0 + bz, sx, sz); continue; }
        for (let dz = 0; dz < sz; dz += step) for (let dx = 0; dx < sx; dx += step) quad(x0 + bx + dx, z0 + bz + dz, step, step);
      }
      chunks.push({ x: x0 + (cx + endX) / 2, z: z0 + (cz + endZ) / 2, radius: chunk / 2 + 1, start, count: vertices.length / 3 - start });
    }
    const data = new Float32Array(vertices);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    this.ground = {
      vao, buffer, chunks, source:ground, rect: ground.rect, reflective: reflectiveGround(ground), boardSalt: ground.boardSalt ?? 0,
      color: this.#texture(ground.width, ground.height, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, ground.colors, gl.LINEAR),
      kind: this.#texture(ground.width, ground.height, gl.R8, gl.RED, gl.UNSIGNED_BYTE, ground.kinds, gl.NEAREST),
    };
  }

  #drawModel(program, item, id, time, piece = 0) {
    const gl = this.gl;
    const mesh = this.#mesh(item.detail || item.model, item.traveller);
    if (!mesh) return;
    const { meta } = mesh;
    const [start, count, fps] = meta.clips[item.clip] || meta.clips.idle || Object.values(meta.clips)[0];
    let a = 0, b = 0, mix = 0;
    if (count > 1) {
      let t = Math.max(0, item.clipTime || 0) * fps;
      t = item.once ? Math.min(t, count - 1) : t % count;
      a = Math.floor(t);
      b = item.once ? Math.min(a + 1, count - 1) : (a + 1) % count;
      mix = t - a;
    }
    // A beast is sixty small pieces: whatever has not changed since the last one is not said again.
    const stride = meta.vertices * 6, from = start + a, to = start + b;
    if (this.bound !== mesh) { gl.bindVertexArray(mesh.vao); this.bound = mesh; }
    if (mesh.from !== from || mesh.to !== to) {
      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.positions);
      gl.vertexAttribPointer(0, 3, gl.SHORT, false, 0, from * stride);
      gl.vertexAttribPointer(1, 3, gl.SHORT, false, 0, to * stride);
      mesh.from = from; mesh.to = to;
    }
    const { said } = program, say = (name, value) => { if (said[name] !== value) { said[name] = value; gl.uniform1f(program.at(name), value); } };
    // Reuse the stride blend for entering and leaving a blow. Both passes
    // sample the same travelling or breathing pose, clothes included.
    const second = item.fieldBlend ? meta.clips.settle : item.rest ? meta.clips.idle : meta.clips.run;
    const gait = second ? item.fieldBlend || item.rest || item.gait || 0 : 0;
    say('uGait', gait);
    if (gait) {
      const [first, length, rate] = second;
      const frame = item.fieldBlend ? 2 : item.rest ? (item.idleTime * rate) % length : item.stride * length;
      const step = Math.floor(frame);
      if (mesh.step !== first + step) {
        gl.bindBuffer(gl.ARRAY_BUFFER, mesh.positions);
        gl.enableVertexAttribArray(3); gl.enableVertexAttribArray(4);
        gl.vertexAttribPointer(3, 3, gl.SHORT, false, 0, (first + step) * stride);
        gl.vertexAttribPointer(4, 3, gl.SHORT, false, 0, (first + (step + 1) % length) * stride);
        mesh.step = first + step;
      }
      say('uStrideMix', frame - step);
    }
    gl.uniform3f(program.at('uPos'), item.x, item.y || 0, item.z);
    if (item.face || said.face) {
      if(item.face) gl.uniform4fv(program.at('uFace'),item.face);
      else gl.uniform4f(program.at('uFace'),0,0,0,0);
      if(item.gaze)gl.uniform4fv(program.at('uGaze'),item.gaze);
      else gl.uniform4f(program.at('uGaze'),0,0,0,0);
      gl.uniform1f(program.at('uLocks'),item.hair||0);
      gl.uniform1f(program.at('uLayered'),item.layered?1:0);
      gl.uniform1f(program.at('uOralGeometry'),item.oralGeometry?1:0);
      gl.uniform2f(program.at('uMouthCenter'),item.mouthCenter?.[0]??.023,item.mouthCenter?.[1]??-.19);
      said.face=!!item.face;
    }
    const build=item.build||null;
    if(said.build!==build){
      if(build)gl.uniform3fv(program.at('uBuild'),build);
      else gl.uniform3f(program.at('uBuild'),0,0,0);
      said.build=build;
    }
    const scale = item.scale ?? 1;
    if (Array.isArray(scale)) gl.uniform3f(program.at('uScale'), scale[0], scale[1], scale[2]);
    else gl.uniform3f(program.at('uScale'), scale, scale, scale);
    const turn = item.turn || UPWARD;
    if (said.turn !== turn) { said.turn = turn; gl.uniformMatrix3fv(program.at('uTurn'), false, turn); }
    say('uYaw', (item.yaw || 0) + ((meta.yaw || 0) * Math.PI) / 180);
    say('uMix', mix); say('uQuantum', meta.quantum); say('uTime', time); say('uSway', item.sway || 0);
    say('uPlant', item.plant || 0);
    if (item.plant === 1 && said.bend !== item.bend) {
      said.bend = item.bend;
      const bend = item.bend;
      gl.uniform3f(program.at('uBend'), bend?.[0] || 0, bend?.[1] || 0, bend?.[2] || 0);
    }
    say('uHeight', meta.max[1] - meta.min[1]); say('uClass', item.cls ?? -1);
    say('uFieldRig',item.fieldRig?1:0);
    const human = meta.kind === 'human';
    const dyeMode=human?(meta.painted?3:meta.source==='Pixal3D/Blender'?2:1):0;
    if (said.dyeMode !== dyeMode) { said.dyeMode = dyeMode; gl.uniform1i(program.at('uPaletted'),dyeMode); }
    // A shadow has no colour.
    if (!program.shadow) {
      if (program === this.programs.model) {
        say('uHeroInk',inkGroup(meta));
        say('uBark', mesh.bark);
        say('uGlass', item.glass ? 1 : 0);
      }
      const tint = item.tint || UNTINTED;
      gl.uniform4f(program.at('uTint'), tint[0], tint[1], tint[2], tint[3]);
      if (human) gl.uniform4fv(program.at('uPalette'), item.palette || NO_PALETTE);
      say('uPlain', /^(rock|stone)/.test(item.model) ? 1 : 0); say('uObject', id); say('uPiece', item.fineInk ? -1 : piece);
      say('uFlash', item.flash || 0); say('uGlow', item.glow ?? 1); say('uRim', item.rim || 0);
    }
    gl.drawArrays(gl.TRIANGLES, 0, meta.vertices);
  }

  #lightUniforms(program, frame) {
    const gl = this.gl;
    const env = frame.environment;
    gl.uniform3fv(program.at('uSunDir'), env.sunDir);
    gl.uniform3fv(program.at('uSunColor'), env.sun);
    gl.uniform3fv(program.at('uSkyColor'), env.sky);
    gl.uniform3fv(program.at('uBounceColor'), env.bounce);
    gl.uniform1f(program.at('uLocalGain'), frame.lightPlus ? .38+.62*Number(frame.night || 0) : 0);
    const count = frame.lightCount;
    gl.uniform1i(program.at('uLightCount'), count);
    if (count) {
      gl.uniform4fv(program.at('uLightPos'), frame.lightPos);
      gl.uniform3fv(program.at('uLightColor'), frame.lightColor);
      if (frame.lightPlus) gl.uniform3fv(program.at('uGroundBounce'), this.bounceColor);
    }
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.shadow.depth);
    gl.uniform1i(program.at('uShadow'), 2);
  }

  /**
   * frame: { camera:{x,y,z,pitch,unitsPerPixel}, time, environment, statics, actors,
   *          lights, particles:Float32Array, hero:[x,y,z], mist, wind, night, moonX, fade }
   */
  draw(frame) {
    const gl = this.gl;
    const width = this.canvas.width, height = this.canvas.height;
    if (!width || !height || !this.ground) return;
    if (this.atlasRelief !== relief) this.#buildAtlas();
    const [cw, ch] = this.cell;
    const { camera, time } = frame;
    const basis = cameraBasis(camera.pitch);
    const upp = camera.unitsPerPixel;
    const cellW = cw * upp, cellH = ch * upp;
    const columns = Math.ceil(width / cw) + 3, rows = Math.ceil(height / ch) + 3;
    this.#target(columns, rows);

    // Snap the view to whole cells; the remainder is applied when compositing.
    const target = [camera.x, camera.y, camera.z];
    const screenX = dot(target, basis.right), screenY = dot(target, basis.up);
    const snappedX = Math.floor(screenX / cellW), snappedY = Math.floor(screenY / cellH);
    const halfColumns = Math.floor(columns / 2), halfRows = Math.floor(rows / 2);
    const origin = [snappedX - halfColumns, snappedY - halfRows];
    const offset = [
      Math.round((screenX - snappedX * cellW) / upp + halfColumns * cw - width / 2),
      Math.round((screenY - snappedY * cellH) / upp + halfRows * ch - height / 2),
    ];
    const depth = dot(target, basis.forward);
    const centre = [0, 1, 2].map(i =>
      basis.right[i] * (origin[0] + columns / 2) * cellW +
      basis.up[i] * (origin[1] + rows / 2) * cellH +
      basis.forward[i] * depth);
    const viewProj = orthoBasis(basis.right, basis.up, basis.forward, centre, (columns * cellW) / 2, (rows * cellH) / 2, 60);

    const sunDir = frame.environment.sunDir;
    const lightForward = sunDir.map(c => -c);
    const lightRight = normalise(cross(lightForward, [0, 0, -1]));
    const lightUp = cross(lightRight, lightForward);
    const reach = Math.max(columns * cellW, (rows * cellH) / Math.sin(camera.pitch)) * 0.62 + 4;
    const lightCentre = [camera.x, 0, camera.z];
    const climate = frame.lightPlus && frame.outdoors && frame.wind ? frame.climate : null;
    if (frame.lightPlus && frame.outdoors) {
      const step = 2*reach/SHADOW_SIZE;
      for(const axis of [lightRight,lightUp]) {
        const u=dot(axis,lightCentre), shift=Math.round(u/step)*step-u;
        for(let i=0;i<3;i++) lightCentre[i]+=axis[i]*shift;
      }
    }
    const lightViewProj = orthoBasis(lightRight, lightUp, lightForward, lightCentre, reach, reach, 60);

    const visible = item => {
      const dx = item.x - camera.x;
      const sy = (item.y || 0) * basis.up[1] + (item.z - camera.z) * basis.up[2];
      const margin = item.radius ?? 4;
      return Math.abs(dx) < (columns * cellW) / 2 + margin && Math.abs(sy) < (rows * cellH) / 2 + margin + 3;
    };
    const statics = frame.statics.filter(visible);
    const horizon=frame.lightPlus && frame.horizon;
    if(frame.wind) for(let i=0;i<statics.length;i++) {
      const o=statics[i];
      if(o.spinZ) {
        const angle=time*o.spinZ+(o.phase||0),c=Math.cos(angle),s=Math.sin(angle);
        statics[i]={...o,turn:[c,s,0,-s,c,0,0,0,1]};
      }
    }
    if(horizon?.zone===16) for(let i=0;i<statics.length;i++) {
      const o=statics[i];
      if(o.letterPhase!==undefined) statics[i]=driftingLetter(o,frame.wind?time:0);
    }
    if((horizon?.zone===10 || horizon?.zone===19 || horizon?.zone===20 || horizon?.zone===23) && frame.wind) for(let i=0;i<statics.length;i++) {
      const o=statics[i];
      if(o.orbit) {
        statics[i]={...o,yaw:o.yaw+time*(horizon.zone===23?.16:.28)};
        continue;
      }
      if(!o.turning) continue;
      const angle=horizon.zone===23 ? time*.28+.05*Math.sin(time*.7+o.x) : horizon.zone===19 ? time*.43+.06*Math.sin(time+o.x) : time*.51+.09*Math.sin(time*.83+o.x);
      const c=Math.cos(angle),s=Math.sin(angle);
      statics[i]={...o,turn:[c,s,0,-s,c,0,0,0,1]};
    }
    if(horizon?.zone===24 && frame.wind) for(let i=0;i<statics.length;i++) {
      const o=statics[i];
      if(o.bob) statics[i]={...o,y:o.y+Math.sin(time*1.45+o.phase)*o.bobAmp};
      else if(o.riseLoop) {
        const u=((time*.36+o.phase)%1+1)%1;
        statics[i]={...o,y:o.y+u*o.riseSpan};
      }
    }
    if(horizon?.zone===25 && frame.wind) for(let i=0;i<statics.length;i++) {
      const o=statics[i];
      if(o.swayYaw) statics[i]={...o,yaw:o.yaw+Math.sin(time*.95+o.phase)*.075};
    }
    if(horizon?.zone===26 && frame.wind) for(let i=0;i<statics.length;i++) {
      const o=statics[i];
      if(o.spin) statics[i]={...o,yaw:o.yaw+time*.24};
      else if(o.bob) statics[i]={...o,y:o.y+Math.sin(time*1.35+o.phase)*o.bobAmp};
    }
    if(horizon?.zone===27 && frame.wind) for(let i=0;i<statics.length;i++) {
      const o=statics[i];
      if(o.turning) {
        const angle=time*.52+o.phase;
        const c=Math.cos(angle),s=Math.sin(angle);
        statics[i]={...o,turn:[c,s,0,-s,c,0,0,0,1]};
      } else if(o.swayYaw) statics[i]={...o,yaw:o.yaw+Math.sin(time*1.05+o.phase)*.065};
    }
    if(horizon?.zone===28 && frame.wind) for(let i=0;i<statics.length;i++) {
      const o=statics[i];
      if(o.swayYaw) statics[i]={...o,yaw:o.yaw+Math.sin(time*.85+o.phase)*.055};
      else if(o.bob) statics[i]={...o,y:o.y+Math.sin(time*1.35+o.phase)*o.bobAmp};
    }
    if(horizon?.zone===30 && frame.wind) for(let i=0;i<statics.length;i++) {
      const o=statics[i];
      if(o.swayYaw) statics[i]={...o,yaw:o.yaw+Math.sin(time*1.5+o.phase)*.09};
      else if(o.bob) statics[i]={...o,y:o.y+Math.sin(time*1.65+o.phase)*o.bobAmp};
    }
    if(horizon?.zone===31 && frame.wind) for(let i=0;i<statics.length;i++) {
      const o=statics[i];
      if(o.swayYaw) statics[i]={...o,yaw:o.yaw+Math.sin(time*1.1+o.phase)*.06};
    }
    if(horizon?.zone===32 && frame.wind) for(let i=0;i<statics.length;i++) {
      const o=statics[i];
      if(o.swayYaw) statics[i]={...o,yaw:o.yaw+Math.sin(time*1.35+o.phase)*.07};
    }
    if(horizon?.zone===33 && frame.wind) for(let i=0;i<statics.length;i++) {
      const o=statics[i];
      if(o.swayYaw) statics[i]={...o,yaw:o.yaw+Math.sin(time*1.2+o.phase)*.07};
    }
    if(horizon?.zone===2 && frame.wind) for(let i=0;i<statics.length;i++) {
      const o=statics[i];
      if(o.model==='vista:cutter') statics[i]={...o,y:o.y+.078*Math.sin(time*2.33+o.x),yaw:o.yaw+.044*Math.sin(time*1.38+o.z)};
    }
    if (climate?.wind) for (let i=0;i<statics.length;i++) {
      const item=statics[i];
      if (item.sway) statics[i]={...item,sway:item.sway*(1+climate.wind*(item.plant===2 ? .87 : 1.6))};
    }
    if (frame.trail?.length) for (let i=0; i<statics.length; i++)
      statics[i] = bendPlant(statics[i],frame.trail,time);
    const actors = frame.actors.filter(visible);

    const lights = nearestLights(frame.lights, camera, time);
    this.lightPos ??= new Float32Array(MAX_LIGHTS * 4);
    this.lightColor ??= new Float32Array(MAX_LIGHTS * 3);
    this.bounceColor ??= new Float32Array(MAX_LIGHTS * 3);
    lights.forEach(({ l, power }, i) => {
      this.lightPos.set([l.x, l.y, l.z, l.radius], i * 4);
      this.lightColor.set(l.color.map(c => c * power), i * 3);
      if (frame.lightPlus) this.bounceColor.set(Math.max(...l.color) >= 1.3 ?
        reflectedLight(this.ground.source,l,power) : [0,0,0], i*3);
    });
    frame.lightCount = lights.length;
    frame.lightPos = this.lightPos;
    frame.lightColor = this.lightColor;

    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);

    // Pass 0: shadow map.
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadow.framebuffer);
    gl.viewport(0, 0, SHADOW_SIZE, SHADOW_SIZE);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    const shadowProgram = this.programs.modelShadow;
    gl.useProgram(shadowProgram.program);
    this.bound = null;
    gl.uniformMatrix4fv(shadowProgram.at('uViewProj'), false, lightViewProj);
    gl.uniformMatrix4fv(shadowProgram.at('uLightViewProj'), false, lightViewProj);
    for (const item of statics) if (!item.flat) this.#drawModel(shadowProgram, item, 0, time);
    // Buttons, claws and berries throw no shadow anybody could see.
    for (const item of actors) if (!item.flat && !(item.id >= 1000 && Array.isArray(item.scale) && Math.max(...item.scale) < 0.24)) this.#drawModel(shadowProgram, item, 0, time);
    const lamps = frame.lightPlus ? shadowLamps(lights, camera) : [];
    this.#lampShadows(lamps, statics, actors, time);
    const rain = frame.outdoors && frame.lightPlus ? (frame.rain || 0) : 0;
    const wet = climate?.wet ?? rain;
    const mirrored = frame.lightPlus && this.#reflect(frame,viewProj,columns,rows,statics,actors,wet);

    // Pass 1: G-buffer.
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.gbuffer.framebuffer);
    gl.viewport(0, 0, this.gbuffer.width, this.gbuffer.height);
    gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]);
    gl.clearBufferfv(gl.COLOR, 1, [0, 0, 0, 1]);
    gl.clearBufferfv(gl.DEPTH, 0, [1]);

    const ground = this.programs.ground;
    gl.useProgram(ground.program);
    gl.uniformMatrix4fv(ground.at('uViewProj'), false, viewProj);
    gl.uniformMatrix4fv(ground.at('uLightViewProj'), false, lightViewProj);
    this.#lightUniforms(ground, frame);
    const surface = frame.lightPlus && frame.surface;
    gl.uniform1i(ground.at('uMaterials'), surface ? 1 : 0);
    gl.uniform1i(ground.at('uEarth'), surface?.earth ? 1 : 0);
    gl.uniform1ui(ground.at('uBoardSalt'), this.ground.boardSalt >>> 0);
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D,mirrored ? this.mirror.color : this.ground.color);
    gl.uniform1i(ground.at('uMirror'),4);
    gl.uniform1f(ground.at('uRain'),rain);
    const count=climate ? frame.footfall?.steps.length || 0 : 0;
    gl.uniform1i(ground.at('uTrackCount'),count);
    if(count) gl.uniform4fv(ground.at('uTrack[0]'),frame.footfall.uniforms);
    gl.uniform2f(ground.at('uDeposit'),wet,climate?.drift || 0);
    gl.uniform1i(ground.at('uReflect'),mirrored ? 1 : 0);
    gl.uniform1i(ground.at('uHorizon'),horizon?.zone||0);
    gl.activeTexture(gl.TEXTURE5);
    const mask=horizon?.mask;
    if(mask && !this.ground.regionMask)
      this.ground.regionMask=this.#texture(mask.width,mask.height,gl.R8,gl.RED,gl.UNSIGNED_BYTE,mask.data,gl.LINEAR);
    gl.bindTexture(gl.TEXTURE_2D,this.ground.regionMask||this.ground.kind);
    gl.uniform1i(ground.at('uRegionMask'),5);
    gl.uniform4fv(ground.at('uPond'),frame.pond || [0,0,-1,-1]);
    gl.uniform1i(ground.at('uCastCount'), lamps.length);
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, lamps.length ? this.lampAtlas.depth : this.shadow.depth);
    gl.uniform1i(ground.at('uCastDepth'), 3);
    if (lamps.length) {
      gl.uniformMatrix4fv(ground.at('uCastMatrix'), false, this.lampAtlas.matrices);
      gl.uniform4fv(ground.at('uCastData'), this.lampAtlas.data);
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.ground.color);
    gl.uniform1i(ground.at('uGroundColor'), 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.ground.kind);
    gl.uniform1i(ground.at('uGroundKind'), 1);
    gl.uniform4fv(ground.at('uGroundRect'), this.ground.rect);
    gl.uniform1f(ground.at('uTime'), frame.wind ? time : 0);
    gl.uniform1f(ground.at('uMoonX'), frame.moonX ?? camera.x);
    if (frame.lightPlus && frame.hero) gl.uniform2f(ground.at('uFeet'), frame.hero[0], frame.hero[2]);
    const dim = Number(frame.night || 0);
    gl.uniform1f(ground.at('uNight'), dim);
    gl.bindVertexArray(this.ground.vao);
    for (const piece of this.ground.chunks) if (visible(piece)) gl.drawArrays(gl.TRIANGLES, piece.start, piece.count);

    const model = this.programs.model;
    gl.useProgram(model.program);
    this.bound = null;
    gl.uniformMatrix4fv(model.at('uViewProj'), false, viewProj);
    gl.uniformMatrix4fv(model.at('uLightViewProj'), false, lightViewProj);
    this.#lightUniforms(model, frame);
    gl.uniform1i(model.at('uMaterials'), surface ? 1 : 0);
    gl.uniform2f(model.at('uDeposit'),wet,climate?.drift || 0);
    gl.uniform1f(model.at('uMoss'), surface?.moss || 0);
    gl.uniform1i(model.at('uRelief'), relief ? 1 : 0);
    gl.uniform3f(model.at('uViewDir'), -basis.forward[0], -basis.forward[1], -basis.forward[2]);
    gl.uniform3f(model.at('uRimColor'),.6-.18*dim,.55+.07*dim,.4+.8*dim);
    let id = 1;
    const underCanopy=frame.lightPlus && statics.some(o=>o.oldForm || o.brush || o.model==='veilCap');
    gl.uniform1f(model.at('uCut'), frame.hero ? (underCanopy ? 2 : 1) : 0);
    if (frame.hero) gl.uniform3f(model.at('uFocus'), frame.hero[0], 1.15, frame.hero[2]);
    for (const item of statics) this.#drawModel(model, item, item.id ?? id++, time);
    // A cloak or a creature may reuse a scenery material tag. Never texture it.
    gl.uniform1i(model.at('uMaterials'), 0);
    gl.uniform1f(model.at('uCut'), 0);
    let actorId = 2000, piece = 0, thin = 0;
    for (const item of actors) {
      // A giant thins out like a wall when the traveller stands behind it.
      const cut = frame.hero && item.giant ? 1 : 0;
      if (cut !== thin) gl.uniform1f(model.at('uCut'), thin = cut);
      this.#drawModel(model, item, item.id ?? actorId++, time, piece++ % 17);
    }
    gl.uniform1f(model.at('uCut'), 0);

    if (frame.particles?.length) {
      const point = this.programs.point;
      gl.useProgram(point.program);
      gl.uniformMatrix4fv(point.at('uViewProj'), false, viewProj);
      gl.bindVertexArray(this.pointVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.pointBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, frame.particles, gl.DYNAMIC_DRAW);
      // Rain and motes are tested against the scene, but are not solid
      // occluders for the next pass's contact shadows or fog integration.
      if (frame.lightPlus || frame.organic) gl.depthMask(false);
      gl.drawArrays(gl.POINTS, 0, frame.particles.length / 7);
      if (frame.lightPlus || frame.organic) gl.depthMask(true);
    }

    // Pass 2: choose a glyph and two colours for every cell.
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.cells.framebuffer);
    gl.viewport(0, 0, columns, rows);
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(this.screenVao);
    const bind = (program, textures) => Object.entries(textures).forEach(([name, texture], unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(program.at(name), unit);
    });
    const ascii = this.programs.ascii;
    gl.useProgram(ascii.program);
    const air = frame.lightPlus && frame.outdoors;
    if (air && !this.ground.canopy) {
      const field = fieldAtlas(frame.statics,this.ground.rect);
      this.ground.canopy = this.#texture(field.width,field.height,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,field.data,gl.LINEAR);
      this.ground.trees = field.trees;
    }
    bind(ascii, { uColor: this.gbuffer.color, uId: this.gbuffer.id, uDepth: this.gbuffer.depth,
      uSolarDepth: this.shadow.depth, uCanopy: this.ground.canopy || this.ground.kind });
    gl.uniform1i(ascii.at('uContact'),frame.lightPlus ? 1 : 0);
    bindRegionalAir(gl,ascii,frame.lightPlus ? frame.regionAir : null);
    gl.uniform1i(ascii.at('uHorizon'),horizon?.zone||0);
    gl.uniform1f(ascii.at('uAir'), air ? Math.min(1, .44 + (frame.mist || 0) * 1.7) : 0);
    gl.uniform1i(ascii.at('uReflect'),mirrored ? 1 : 0);
    if (frame.lightPlus) {
      gl.uniform3f(ascii.at('uRay'), basis.up[1], basis.up[2], depth);
      gl.uniform2f(ascii.at('uWorldCell'), cellW, cellH);
    }
    if (air) {
      const soles=frame.soles || [], count=Math.min(24,soles.length);
      this.soles ??= new Float32Array(24*4);
      for(let i=0;i<count;i++) this.soles.set(soles[i],4*i);
      gl.uniform1i(ascii.at('uFootCount'),count);
      if(count) gl.uniform4fv(ascii.at('uFoot'),this.soles);
      gl.uniform1f(ascii.at('uSquall'),climate?.squall || 0);
      gl.uniform4fv(ascii.at('uForestRect'),this.ground.rect);
      gl.uniform3fv(ascii.at('uSunAxis'),sunDir);
      gl.uniform3f(ascii.at('uWeather'), frame.wind ? frame.cloud || 0 : 0,
        frame.wind ? frame.storm || 0 : 0, frame.wind ? frame.lightning || 0 : 0);
      gl.uniform1f(ascii.at('uShafts'), this.ground.trees ? frame.shafts || 0 : 0);
      gl.uniformMatrix4fv(ascii.at('uSolarMatrix'), false, lightViewProj);
    }
    gl.uniform2f(ascii.at('uCell'), cw, ch);
    gl.uniform2f(ascii.at('uOffset'), offset[0], offset[1]);
    gl.uniform2f(ascii.at('uView'), width, height);
    gl.uniform2i(ascii.at('uOrigin'), origin[0], origin[1]);
    const hero = frame.hero || [1e6, 0, 1e6];
    gl.uniform2f(ascii.at('uHero'), dot(hero, basis.right) / cellW - origin[0], dot(hero, basis.up) / cellH - origin[1]);
    gl.uniform1f(ascii.at('uTime'), time);
    gl.uniform1f(ascii.at('uWind'), frame.wind ? 1 : 0);
    gl.uniform1i(ascii.at('uRelief'), relief ? 1 : 0);
    gl.uniform1f(ascii.at('uNight'), dim);
    gl.uniform1f(ascii.at('uMist'), frame.mist ?? 0);
    let lampCount = 0;
    if (frame.lightPlus) {
      this.lampPos ??= new Float32Array(MAX_LIGHTS * 4);
      this.lampColor ??= new Float32Array(MAX_LIGHTS * 3);
      for (const { l, power } of lights) {
        // Ignore the diffuse fill following the player, and keep the cut-off
        // independent of the flicker phase so lamps never switch on and off.
        if (Math.max(...l.color) < 1.3) continue;
        const p = projectLamp(l, basis, origin, cellW, cellH, depth);
        if (p[0] * cellW < -p[3] || p[1] * cellH < -p[3] ||
            (p[0] - columns) * cellW > p[3] || (p[1] - rows) * cellH > p[3]) continue;
        this.lampPos.set(p, lampCount * 4);
        this.lampColor.set(l.color.map(c => c * power), lampCount * 3);
        lampCount++;
      }
      if (lampCount) {
        gl.uniform4fv(ascii.at('uLampPos'), this.lampPos);
        gl.uniform3fv(ascii.at('uLampColor'), this.lampColor);
        gl.uniform2f(ascii.at('uWorldCell'), cellW, cellH);
      }
    }
    gl.uniform1i(ascii.at('uLampCount'), lampCount);
    gl.uniform3fv(ascii.at('uVoid'), frame.environment.void);
    gl.uniform1i(ascii.at('uConversation'),frame.conversation?1:0);
    gl.uniform3fv(ascii.at('uMistColor'), frame.environment.mist);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // Pass 3: stamp the glyphs at screen resolution.
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
    const glyph = this.programs.glyph;
    gl.useProgram(glyph.program);
    bind(glyph, { uFront: this.cells.front, uBack: this.cells.back, uAtlas: this.atlas,
      uFineId:this.gbuffer.id,uFineColor:this.gbuffer.color,uHeroAtlas:this.heroAtlas,
      uFineDepth:this.gbuffer.depth,uOrganicAtlas:this.organicAtlas });
    const [iw,ih]=heroGrid(cw,ch,upp);
    const orgOn = Boolean((frame.lightPlus || frame.organic) && !frame.conversation && !relief && globalThis.document?.documentElement?.dataset?.ascii !== 'grid');
    gl.uniform1i(glyph.at('uOrganic'), orgOn ? 1 : 0);
    if (this.organicLayout) {
      const { fine, mid, ground, offsets } = this.organicLayout;
      gl.uniform2f(glyph.at('uOrgFine'), fine[0], fine[1]);
      gl.uniform2f(glyph.at('uOrgMid'), mid[0], mid[1]);
      gl.uniform2f(glyph.at('uOrgGround'), ground[0], ground[1]);
      gl.uniform3f(glyph.at('uOrgY'), offsets[0], offsets[1], offsets[2]);
    }
    gl.uniform1f(glyph.at('uOrgTime'), time);
    gl.uniform1f(glyph.at('uOrgWind'), frame.wind ? 1 : 0);
    gl.uniform1f(glyph.at('uOrgWet'), wet);
    gl.uniform2f(glyph.at('uInkCell'),iw,ih);
    gl.uniform2f(glyph.at('uInkAnchor'),origin[0]*cw,origin[1]*ch);
    gl.uniform1i(glyph.at('uPlayer'),actors.some(a=>a.traveller||this.library.get(a.model)?.meta.balanced)?1:0);
    gl.uniform1i(glyph.at('uFine'),actors.some(a=>a.fineInk)?1:0);
    gl.uniform2f(glyph.at('uCell'), cw, ch);
    gl.uniform2f(glyph.at('uOffset'), offset[0], offset[1]);
    gl.uniform1f(glyph.at('uFade'), frame.fade ?? 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);

    this.view = { basis, upp, screenX, screenY, width, height };
  }

  // World point to canvas device pixels, origin top left.
  project(x, y, z) {
    if (!this.view) return null;
    const { basis, upp, screenX, screenY, width, height } = this.view;
    const point = [x, y, z];
    return [width / 2 + (dot(point, basis.right) - screenX) / upp, height / 2 - (dot(point, basis.up) - screenY) / upp];
  }

  destroy() {
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
    this.meshes.clear();
    this.ground = null;
    this.gbuffer = null;
    this.cells = null;
  }
}

const UPWARD = new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]);
const UNTINTED = [0.5, 0.5, 0.5, 0];
const NO_PALETTE = new Float32Array(32);

export { CLS };
