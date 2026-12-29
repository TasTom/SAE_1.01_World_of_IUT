// Model library: baked Blender exports (tools/export-models.py) plus a few
// procedural solids. Every model is an unindexed triangle soup with int16
// positions per animation frame and one RGBA byte quad (colour + tag) per vertex.
import { CLS } from './materials.mjs';
import { swollen } from './wardrobe.mjs';
import { loadHeroSurfaces } from './hero-blender.mjs';
import { loadAnatomy } from './hero-anatomy.mjs';

const BASE = new URL('../../assets/models/', import.meta.url);

// 128 is the neutral value of the tint: an instance colour is then literal.
function procedural(triangles, tag, shade = () => 128) {
  const vertices = triangles.length * 3;
  const colors = new Uint8Array(vertices * 4);
  const positions = new Int16Array(vertices * 3);
  const quantum = 1 / 16000;
  let low = [Infinity, Infinity, Infinity], high = [-Infinity, -Infinity, -Infinity];
  triangles.flat().forEach((point, i) => {
    const value = shade(point);
    colors.set([value, value, value, tag], i * 4);
    point.forEach((c, axis) => {
      positions[i * 3 + axis] = Math.round(c / quantum);
      low[axis] = Math.min(low[axis], c); high[axis] = Math.max(high[axis], c);
    });
  });
  return { meta: { vertices, frames: 1, quantum, clips: { idle: [0, 1, 1] }, min: low, max: high, kind: 'static' }, colors, positions };
}

const quad = (a, b, c, d) => [[a, b, c], [a, c, d]];

// Unit solids sit on y = 0 and span one unit in x and z, so an instance scale is
// directly a size in map tiles.
function box(top = 1, bottom = 1) {
  const b = bottom / 2, t = top / 2;
  const p = [[-b, 0, b], [b, 0, b], [b, 0, -b], [-b, 0, -b], [-t, 1, t], [t, 1, t], [t, 1, -t], [-t, 1, -t]];
  return [
    ...quad(p[0], p[1], p[5], p[4]), ...quad(p[1], p[2], p[6], p[5]), ...quad(p[2], p[3], p[7], p[6]),
    ...quad(p[3], p[0], p[4], p[7]), ...quad(p[4], p[5], p[6], p[7]),
  ];
}

function spike(sides, waist, height = 1) {
  const ring = Array.from({ length: sides }, (_, i) => {
    const a = (i / sides) * Math.PI * 2;
    return [Math.cos(a) * 0.5, waist, Math.sin(a) * 0.5];
  });
  const tip = [0, height, 0], foot = [0, 0, 0];
  return ring.flatMap((p, i) => {
    const q = ring[(i + 1) % sides];
    return [[p, q, tip], [q, p, foot]];
  });
}

// A lumpy boulder: a subdivided octahedron pushed out by a fixed hash.
function boulder(seed) {
  const jitter = p => {
    const n = Math.sin(p[0] * 12.9898 + p[1] * 78.233 + p[2] * 37.719 + seed) * 43758.5453;
    const k = 0.82 + (n - Math.floor(n)) * 0.36;
    const length = Math.hypot(...p);
    return [p[0] / length * 0.55 * k, Math.max(0, p[1] / length * 0.8 * k + 0.22), p[2] / length * 0.55 * k];
  };
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  const v = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  let faces = [[0, 2, 4], [4, 2, 1], [1, 2, 5], [5, 2, 0], [0, 4, 3], [4, 1, 3], [1, 5, 3], [5, 0, 3]]
    .map(f => f.map(i => v[i]));
  faces = faces.flatMap(([a, b, c]) => {
    const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a);
    return [[a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]];
  });
  return faces.map(f => f.map(jitter));
}

// A hewn stone: a box with a chamfered top and corners knocked out of true.
function stone(seed) {
  const nudge = (x, y, z) => {
    const n = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719 + seed) * 43758.5453;
    const k = n - Math.floor(n) - 0.5;
    return [x + k * 0.14, y === 0 ? 0 : y + k * 0.16, z - k * 0.12];
  };
  const ring = (half, y) => [nudge(-half, y, half), nudge(half, y, half), nudge(half, y, -half), nudge(-half, y, -half)];
  const low = ring(0.5, 0), mid = ring(0.5, 0.76), top = ring(0.36, 1);
  const sides = (a, b) => [0, 1, 2, 3].flatMap(i => quad(a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]));
  return [...sides(low, mid), ...sides(mid, top), ...quad(...top)];
}

// A great rib: rises from its foot and bends over towards +x, tapering.
function rib() {
  const at = i => {
    const a = i / 9 * 1.75, thick = 0.1 * (1 - i / 12);
    const x = 1 - Math.cos(a), y = Math.sin(a), nx = Math.cos(a), ny = -Math.sin(a);
    return [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([s, z]) => [x + nx * s * thick, Math.max(0, y + ny * s * thick), z * thick]);
  };
  const faces = [];
  for (let i = 0; i < 9; i++) {
    const a = at(i), b = at(i + 1);
    for (let k = 0; k < 4; k++) faces.push(...quad(a[k], a[(k + 1) % 4], b[(k + 1) % 4], b[k]));
  }
  return [...faces, ...quad(...at(9))];
}

// The cap of a giant mushroom: a dome over a shallow gilled cone.
function dome(sides = 9, rings = 3) {
  const at = (ring, i) => {
    const up = ring / rings * Math.PI / 2, a = i / sides * Math.PI * 2, wave = 1 + 0.07 * Math.sin(a * 3 + 1);
    return [Math.cos(a) * Math.cos(up) * 0.5 * wave, 0.18 + Math.sin(up) * 0.82, Math.sin(a) * Math.cos(up) * 0.5 * wave];
  };
  const faces = [];
  for (let i = 0; i < sides; i++) {
    faces.push([at(0, i), at(0, i + 1), [0, 0.3, 0]]);
    for (let r = 0; r < rings; r++) faces.push(...quad(at(r, i + 1), at(r, i), at(r + 1, i), at(r + 1, i + 1)));
  }
  return faces;
}

// A branching coral: a short foot, arms that fork twice, blunt tips.
function coral() {
  const faces = [];
  const limb = (from, to, wide, thin) => {
    const ring = (p, r) => [[-r, 0, r], [r, 0, r], [r, 0, -r], [-r, 0, -r]].map(([x, y, z]) => [p[0] + x, Math.max(0, p[1] + y), p[2] + z]);
    const a = ring(from, wide), b = ring(to, thin);
    for (let k = 0; k < 4; k++) faces.push(...quad(a[k], a[(k + 1) % 4], b[(k + 1) % 4], b[k]));
    faces.push(...quad(...b));
  };
  for (let i = 0; i < 6; i++) {
    const a = i * 1.05 + 0.3, c = Math.cos(a), s = Math.sin(a), out = 0.2 + (i % 2) * 0.08, up = 0.42 + (i % 3) * 0.09;
    const elbow = [c * out, up, s * out];
    limb([c * 0.05, 0, s * 0.05], elbow, 0.085, 0.065);
    for (const turn of [-0.7, 0.45]) {
      const b = a + turn, tip = [elbow[0] + Math.cos(b) * 0.17, up + 0.24 + (i % 2) * 0.12, elbow[2] + Math.sin(b) * 0.17];
      limb(elbow, tip, 0.06, 0.055);
    }
  }
  limb([0, 0, 0], [0.02, 1, 0], 0.1, 0.06);
  return faces;
}

// A conch lying on its side: whorls that shrink from the open mouth to the tip.
function conch() {
  const ring = (x, r) => Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2; return [x, Math.max(0, r * 0.92 + Math.sin(a) * r), Math.cos(a) * r]; });
  const rings = [[-0.5, 0.2], [-0.42, 0.42], [-0.2, 0.5], [-0.08, 0.38], [0, 0.4], [0.14, 0.26], [0.2, 0.28], [0.32, 0.15], [0.37, 0.16], [0.5, 0.02]].map(([x, r]) => ring(x, r));
  const faces = [];
  for (let j = 1; j < rings.length; j++) for (let i = 0; i < 8; i++) faces.push(...quad(rings[j - 1][(i + 1) % 8], rings[j - 1][i], rings[j][i], rings[j][(i + 1) % 8]));
  return faces;
}

// Four windmill sails on a cross, facing the viewer, one unit from hub to tip.
function sails(from, to, near, far, z) {
  return [0, 1, 2, 3].flatMap(i => {
    const a = i * Math.PI / 2 + Math.PI / 4 + 0.12, c = Math.cos(a), s = Math.sin(a);
    const p = (along, side) => [c * along - s * side, s * along + c * side, z];
    return quad(p(from, near), p(to, near), p(to, far), p(from, far));
  });
}

// A handful of ripe stalks, each bending under its ear.
function corn() {
  return Array.from({ length: 6 }, (_, i) => {
    const a = i * 2.4, r = 0.12 + (i % 3) * 0.13, x = Math.cos(a) * r, z = Math.sin(a) * r;
    const lean = 0.16 + (i % 2) * 0.1, top = 0.8 + (i % 3) * 0.1, tip = [x + lean, top, z];
    return [...quad([x - 0.035, 0, z], [x + 0.035, 0, z], [x + lean * 0.6 + 0.03, top * 0.72, z], [x + lean * 0.6 - 0.03, top * 0.72, z]),
      ...quad([x + lean * 0.6 - 0.09, top * 0.74, z + 0.01], [x + lean * 0.7 + 0.08, top * 0.68, z + 0.01], [tip[0] + 0.08, top, z + 0.01], [tip[0] - 0.04, top + 0.06, z + 0.01])];
  }).flat();
}

// Shapes turned on a lathe, from [height, radius] pairs: the flesh and bones of the beasts.
function turned(profile, sides) {
  const ring = ([y, r]) => Array.from({ length: sides }, (_, i) => { const a = i / sides * Math.PI * 2; return [Math.cos(a) * r, y, Math.sin(a) * r]; }), rings = profile.map(ring);
  return rings.slice(1).flatMap((b, j) => b.flatMap((p, i) => { const k = (i + 1) % sides; return quad(rings[j][k], rings[j][i], p, b[k]); }));
}
// A thin sheet, thick in z, from its front edge up and its back edge down: [height, side].
function leaf(front, back) {
  const edge = [...front, ...back].map(([y, x]) => [x, y]), n = edge.length, faces = [], middle = [0.02, 0.42];
  for (let i = 0; i < n; i++) { const [a, b] = [edge[i], edge[(i + 1) % n]]; for (const z of [0.5, -0.5]) faces.push([[...a, z], [...b, z], [...middle, z]]); faces.push(...quad([...a, 0.5], [...a, -0.5], [...b, -0.5], [...b, 0.5])); }
  return faces;
}

export function proceduralModels() {
  return {
    cap: procedural(dome(), 255),
    coral: procedural(coral(), 255, p => 92 + p[1] * 60),
    conch: procedural(conch(), 255, p => 118 + Math.sin(p[0] * 40) * 14),
    sailspar: procedural(sails(0, 1, -0.035, 0.035, 0.03), 255),
    sailcloth: procedural(sails(0.2, 0.98, 0.03, 0.3, 0), 255),
    corn: procedural(corn(), 255),
    rib: procedural(rib(), 255),
    ball: procedural(turned([[0, 0.04], [0.13, 0.33], [0.36, 0.48], [0.64, 0.48], [0.87, 0.33], [1, 0.04]], 9), 255),
    tube: procedural(turned([[0, 0], [0.001, 0.5], [0.999, 0.5], [1, 0]], 8), 255),
    taper: procedural(turned([[0, 0], [0.04, 0.5], [0.96, 0.36], [1, 0]], 7), 255),
    cone: procedural(turned([[0, 0], [0.001, 0.5], [1, 0.02]], 6), 255),
    vane: procedural(leaf([[0, 0.42], [0.55, 0.5], [0.9, 0.34], [1, 0.1]], [[1, -0.12], [0.86, -0.5], [0.72, -0.36], [0.56, -0.62], [0.42, -0.42], [0.24, -0.62], [0, -0.4]]), 255),
    sail: procedural(leaf([[0, 0.16], [1, 0.16]], [[1, -0.84], [0.72, -0.62], [0.4, -0.78], [0, -0.5]]), 255),
    web: procedural(leaf([[0, 0.16], [0.5, 0.2], [1, 0.02]], [[0.86, -0.3], [0.7, -0.62], [0.52, -0.42], [0.3, -0.98], [0.14, -0.66], [0, -0.84]]), 255),
    block: procedural(box(1, 1), 255),
    pillar: procedural(box(0.86, 1), 255),
    stoneA: procedural(stone(3), 255),
    stoneB: procedural(stone(11), 255),
    rockA: procedural(boulder(1), 255),
    rockB: procedural(boulder(7), 255),
    rockC: procedural(boulder(13), 255),
    crystal: procedural(spike(5, 0.3), CLS.CRYSTAL, p => (p[1] > 0.6 ? 150 : 100)),
    flame: procedural(spike(4, 0.28), CLS.EMISSIVE),
    marker: procedural(spike(4, 0.5), CLS.EMISSIVE),
    disc: procedural(Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2, b = ((i + 1) / 10) * Math.PI * 2;
      return [[0, 0.02, 0], [Math.cos(b) * 0.5, 0.02, Math.sin(b) * 0.5], [Math.cos(a) * 0.5, 0.02, Math.sin(a) * 0.5]];
    }), CLS.EMISSIVE),
  };
}

export class ModelLibrary {
  constructor() {
    this.models = new Map(Object.entries(proceduralModels()));
    this.manifest = null;
  }

  async load(fetcher = url => fetch(url)) {
    const response = await fetcher(new URL('models.json', BASE));
    if (!response.ok) throw new Error('Modèles introuvables');
    this.manifest = await response.json();
    const bones = await fetcher(new URL('rig.json', BASE)); if (!bones.ok) throw new Error('Squelette introuvable');
    this.rig = await bones.json();
    const loadModel = async ([name, meta], target=this.models) => {
      const file = await fetcher(new URL((meta.file || name) + '.bin', BASE));
      if (!file.ok) throw new Error('Modèle introuvable : ' + name);
      const buffer = await file.arrayBuffer();
      const colorBytes = meta.vertices * 4;
      if(meta.layers && (meta.layers.some(l=>l.count<=0||l.count%3) ||
          meta.layers.reduce((sum,l)=>sum+l.count,0)!==meta.vertices ||
          buffer.byteLength!==colorBytes+meta.vertices*6*meta.frames)){
        throw Error('Couches 3D incompatibles : '+name);
      }
      target.set(name, {
        meta,
        colors: new Uint8Array(buffer, 0, colorBytes),
        positions: new Int16Array(buffer, colorBytes, meta.vertices * 3 * meta.frames),
      });
    };
    const optional = async id => {
      const response = await fetcher(new URL(id+'.json', BASE));
      if (!response.ok) return;
      const entries = await response.json();
      const pair=new Map();
      await Promise.all(Object.entries(entries).map(e=>loadModel(e,pair)));
      const head=pair.get(id+'-head');
      if(!head || !pair.has(id+'-body'))throw Error('Paire 3D incomplète : '+id);
      if(head.meta.file){
        const shapes=await fetcher(new URL(head.meta.file.replace(/-head$/,'-face')+'.bin', BASE));
        if(!shapes.ok) throw Error('Expressions introuvables : '+id);
        head.morphs=new Int8Array(await shapes.arrayBuffer());
        if(head.morphs.length!==8*head.meta.vertices) throw Error('Expressions incompatibles : '+id);
      }
      for(const [name,model] of pair) this.models.set(name,model);
      Object.assign(this.manifest,entries);
    };
    await Promise.all([...Object.entries(this.manifest).map(e=>loadModel(e)),
      loadHeroSurfaces(fetcher,BASE,this.rig).then(data=>{this.heroSurfaces=data;}),
      loadAnatomy(fetcher,BASE,this.rig).then(data=>{this.anatomy=data;}),
      ...['mira','orren','lys'].map(id=>optional(id).catch(error=>console.warn(id+' : modèle de secours',error)))]);
    for (const [name, model] of this.models) if (name === 'human' || name.startsWith('hood-')) this.models.set(name, swollen(this.rig, model));
    return this;
  }

  get(name) { return this.models.get(name); }

  size(name) {
    const model = this.models.get(name);
    return model ? model.meta.max.map((v, i) => v - model.meta.min[i]) : [1, 1, 1];
  }
}

let shared = null;
export function sharedLibrary() {
  shared ??= new ModelLibrary().load().catch(error => { shared = null; throw error; });
  return shared;
}
