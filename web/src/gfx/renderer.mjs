// WebGL2 ASCII renderer. Orthographic 3/4 camera, snapped to the character grid
// so glyphs never shimmer while the view scrolls smoothly.
import { CLS, RAMPS, RAMP_LENGTH, SHAPES } from './materials.mjs';
import * as glsl from './shaders.mjs';

const CONTOURS = '|/\\_-';
const SHADOW_SIZE = 2048;
const MAX_LIGHTS = 24;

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
      modelShadow: this.#program(glsl.MODEL_VS, glsl.SHADOW_FS),
      ground: this.#program(glsl.GROUND_VS, glsl.GROUND_FS),
      groundShadow: this.#program(glsl.GROUND_VS, glsl.SHADOW_FS),
      point: this.#program(glsl.POINT_VS, glsl.POINT_FS),
      ascii: this.#program(glsl.SCREEN_VS, glsl.ASCII_FS),
      glyph: this.#program(glsl.SCREEN_VS, glsl.GLYPH_FS),
    };
    this.meshes = new Map();
    this.cell = [7, 11];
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
    const [w, h] = this.cell;
    const canvas = document.createElement('canvas');
    canvas.width = w * SHAPES.length;
    canvas.height = h * 20;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `bold ${Math.round(h * 1.08)}px "Cascadia Mono", Consolas, "DejaVu Sans Mono", Menlo, monospace`;
    const advance = ctx.measureText('M').width || w;
    const rows = [...RAMPS, CONTOURS.padEnd(RAMP_LENGTH, ' '), SHAPES];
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
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  }

  #mesh(name) {
    let mesh = this.meshes.get(name);
    if (mesh) return mesh;
    const model = this.library.get(name);
    if (!model) return null;
    const gl = this.gl;
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const positions = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, positions);
    gl.bufferData(gl.ARRAY_BUFFER, model.positions, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.enableVertexAttribArray(1);
    const colors = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, colors);
    gl.bufferData(gl.ARRAY_BUFFER, model.colors, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 0, 0);
    mesh = { vao, positions, colors, meta: model.meta };
    this.meshes.set(name, mesh);
    return mesh;
  }

  // ground: { colors, kinds, width, height, rect:[x,z,w,d], heightAt(x,z) }
  setGround(ground) {
    const gl = this.gl;
    if (this.ground) {
      gl.deleteTexture(this.ground.color);
      gl.deleteTexture(this.ground.kind);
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
      vao, buffer, chunks, rect: ground.rect,
      color: this.#texture(ground.width, ground.height, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, ground.colors, gl.LINEAR),
      kind: this.#texture(ground.width, ground.height, gl.R8, gl.RED, gl.UNSIGNED_BYTE, ground.kinds, gl.NEAREST),
    };
  }

  #drawModel(program, item, id, time, piece = 0) {
    const gl = this.gl;
    const mesh = this.#mesh(item.model);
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
    gl.uniform3f(program.at('uPos'), item.x, item.y || 0, item.z);
    const scale = item.scale ?? 1;
    if (Array.isArray(scale)) gl.uniform3f(program.at('uScale'), scale[0], scale[1], scale[2]);
    else gl.uniform3f(program.at('uScale'), scale, scale, scale);
    const turn = item.turn || UPWARD;
    if (said.turn !== turn) { said.turn = turn; gl.uniformMatrix3fv(program.at('uTurn'), false, turn); }
    say('uYaw', (item.yaw || 0) + ((meta.yaw || 0) * Math.PI) / 180);
    say('uMix', mix); say('uQuantum', meta.quantum); say('uTime', time); say('uSway', item.sway || 0);
    say('uHeight', meta.max[1] - meta.min[1]); say('uClass', item.cls ?? -1);
    const human = meta.kind === 'human';
    if (said.human !== human) { said.human = human; gl.uniform1i(program.at('uPaletted'), human ? 1 : 0); }
    // A shadow has no colour.
    if (!program.shadow) {
      const tint = item.tint || UNTINTED;
      gl.uniform4f(program.at('uTint'), tint[0], tint[1], tint[2], tint[3]);
      if (human) gl.uniform4fv(program.at('uPalette'), item.palette || NO_PALETTE);
      say('uPlain', /^(rock|stone)/.test(item.model) ? 1 : 0); say('uObject', id); say('uPiece', piece);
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
    const count = frame.lightCount;
    gl.uniform1i(program.at('uLightCount'), count);
    if (count) {
      gl.uniform4fv(program.at('uLightPos'), frame.lightPos);
      gl.uniform3fv(program.at('uLightColor'), frame.lightColor);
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
    const lightViewProj = orthoBasis(lightRight, lightUp, lightForward, [camera.x, 0, camera.z], reach, reach, 60);

    const visible = item => {
      const dx = item.x - camera.x;
      const sy = (item.y || 0) * basis.up[1] + (item.z - camera.z) * basis.up[2];
      const margin = item.radius ?? 4;
      return Math.abs(dx) < (columns * cellW) / 2 + margin && Math.abs(sy) < (rows * cellH) / 2 + margin + 3;
    };
    const statics = frame.statics.filter(visible);
    const actors = frame.actors.filter(visible);

    const lights = nearestLights(frame.lights, camera, time);
    this.lightPos ??= new Float32Array(MAX_LIGHTS * 4);
    this.lightColor ??= new Float32Array(MAX_LIGHTS * 3);
    lights.forEach(({ l, power }, i) => {
      this.lightPos.set([l.x, l.y, l.z, l.radius], i * 4);
      this.lightColor.set(l.color.map(c => c * power), i * 3);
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
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.ground.color);
    gl.uniform1i(ground.at('uGroundColor'), 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.ground.kind);
    gl.uniform1i(ground.at('uGroundKind'), 1);
    gl.uniform4fv(ground.at('uGroundRect'), this.ground.rect);
    gl.uniform1f(ground.at('uTime'), frame.wind ? time : 0);
    gl.uniform1f(ground.at('uMoonX'), frame.moonX ?? camera.x);
    gl.uniform1f(ground.at('uNight'), frame.night ? 1 : 0);
    gl.bindVertexArray(this.ground.vao);
    for (const piece of this.ground.chunks) if (visible(piece)) gl.drawArrays(gl.TRIANGLES, piece.start, piece.count);

    const model = this.programs.model;
    gl.useProgram(model.program);
    this.bound = null;
    gl.uniformMatrix4fv(model.at('uViewProj'), false, viewProj);
    gl.uniformMatrix4fv(model.at('uLightViewProj'), false, lightViewProj);
    this.#lightUniforms(model, frame);
    gl.uniform3f(model.at('uViewDir'), -basis.forward[0], -basis.forward[1], -basis.forward[2]);
    gl.uniform3fv(model.at('uRimColor'), frame.night ? [0.42, 0.62, 1.2] : [0.6, 0.55, 0.4]);
    let id = 1;
    gl.uniform1f(model.at('uCut'), frame.hero ? 1 : 0);
    if (frame.hero) gl.uniform3f(model.at('uFocus'), frame.hero[0], 1.15, frame.hero[2]);
    for (const item of statics) this.#drawModel(model, item, item.id ?? id++, time);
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
      gl.drawArrays(gl.POINTS, 0, frame.particles.length / 7);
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
    bind(ascii, { uColor: this.gbuffer.color, uId: this.gbuffer.id, uDepth: this.gbuffer.depth });
    gl.uniform2f(ascii.at('uCell'), cw, ch);
    gl.uniform2f(ascii.at('uOffset'), offset[0], offset[1]);
    gl.uniform2f(ascii.at('uView'), width, height);
    gl.uniform2i(ascii.at('uOrigin'), origin[0], origin[1]);
    const hero = frame.hero || [1e6, 0, 1e6];
    gl.uniform2f(ascii.at('uHero'), dot(hero, basis.right) / cellW - origin[0], dot(hero, basis.up) / cellH - origin[1]);
    gl.uniform1f(ascii.at('uTime'), time);
    gl.uniform1f(ascii.at('uWind'), frame.wind ? 1 : 0);
    gl.uniform1f(ascii.at('uMist'), frame.mist ?? 0);
    gl.uniform3fv(ascii.at('uVoid'), frame.environment.void);
    gl.uniform3fv(ascii.at('uMistColor'), frame.environment.mist);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // Pass 3: stamp the glyphs at screen resolution.
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, width, height);
    const glyph = this.programs.glyph;
    gl.useProgram(glyph.program);
    bind(glyph, { uFront: this.cells.front, uBack: this.cells.back, uAtlas: this.atlas });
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
