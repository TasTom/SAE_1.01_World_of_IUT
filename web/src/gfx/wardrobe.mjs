// What a traveller wears, built on the skeleton exported by tools/export-hero.py.
// An outfit is a list of small solids, each fixed to a bone; they are baked, pose by
// pose, into one model with the clips of the human figure. Nothing here knows the
// rules: outfits.mjs says what each object looks like.
import { CLS } from './materials.mjs';

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = v => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const quad = (a, b, c, d) => [[a, b, c], [a, c, d]];

// --- Solids of its own, on top of those of the library ----------------------------
// Everything stands on y = 0, one unit high unless it says otherwise.
const ringOf = (n, r, y, squash = 1) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [Math.cos(a) * r, y, Math.sin(a) * r * squash]; });
const skin = (a, b) => a.flatMap((p, i) => { const j = (i + 1) % a.length; return quad(p, a[j], b[j], b[i]); });
const lathe = (profile, n = 8, squash = 1) => profile.slice(1).flatMap(([y, r], i) => skin(ringOf(n, profile[i][1], profile[i][0], squash), ringOf(n, r, y, squash)));
// A flat shape cut in a plate: points in (y, z), thick in x.
function plate(points, thick = 1) {
  const near = points.map(([y, z]) => [thick / 2, y, z]), far = points.map(([y, z]) => [-thick / 2, y, z]), middle = points.reduce((s, p) => [s[0] + p[0] / points.length, s[1] + p[1] / points.length], [0, 0]);
  return points.flatMap((_, i) => { const j = (i + 1) % points.length; return [[near[i], near[j], [thick / 2, ...middle]], [far[j], far[i], [-thick / 2, ...middle]], ...quad(near[i], far[i], far[j], near[j])]; });
}
// A curved blade: from angle a to b around the origin, widest in the middle.
function sickle(a, b, r, wide, steps = 9) {
  const faces = [];
  const at = i => { const k = i / steps, t = a + (b - a) * k, w = wide * Math.sin(Math.PI * (0.18 + k * 0.82)) ; return [r + w * 0.25, r - w * 0.75].map(q => [Math.cos(t) * q, Math.sin(t) * q]); };
  for (let i = 0; i < steps; i++) { const [p, q] = at(i), [s, u] = at(i + 1); for (const x of [0.5, -0.5]) faces.push(...quad([x, ...p], [x, ...q], [x, ...u], [x, ...s])); faces.push(...quad([0.5, ...p], [-0.5, ...p], [-0.5, ...s], [0.5, ...s]), ...quad([0.5, ...q], [-0.5, ...q], [-0.5, ...u], [0.5, ...u])); }
  return faces;
}
// Cut cloth follows the hips and shoulders. A fluted hem casts its own
// alternating highlights; the collar parts in a shallow V at the throat.
function tailoring(profile,cut){
  const rings=profile.map(([y,w,d,fold])=>Array.from({length:24},(_,i)=>{
    const a=i*Math.PI/12, front=Math.max(0,Math.sin(a));
    const r=1+fold*Math.cos(a*8);
    return [w*Math.cos(a)*r,y-cut*front**6+.038*fold*Math.sin(a*3),d*Math.sin(a)*r];
  }));
  return rings.slice(1).flatMap((b,i)=>skin(rings[i],b));
}
const SOLIDS = {
  pleats:tailoring([[0,.51,.5,.102],[.055,.5,.49,.109],[.48,.42,.4,.085],[.83,.33,.32,.05],[1,.28,.27,0]],.025),
  mantle:tailoring([[0,.52,.46,.036],[.12,.51,.46,.034],[.6,.425,.403,.03],[.93,.28,.29,.01],[1,.235,.236,0]],.23),
  braid:lathe([[0,.22],[.15,.44],[.47,.51],[.8,.31],[1,.01]],7),
  coif:tailoring([[0,.5,.43,.067],[.21,.55,.46,.08],[.62,.47,.39,.051],[.88,.32,.24,.04],[1,.03,.03,0]],.045),
  // A skirt or a shawl: narrow at the waist, wide at the hem.
  gown: lathe([[0, 0.5], [0.06, 0.52], [0.55, 0.39], [1, 0.26], [1.001, 0]], 10),
  // A blade with a point: wide along z, thin along x.
  blade: plate([[0, -0.5], [0.8, -0.42], [1, 0], [0.8, 0.42], [0, 0.5]]),
  sabre: plate([[0, -0.4], [0.45, -0.62], [0.8, -0.5], [1, 0.3], [0.7, 0.32], [0.35, 0.2], [0, 0.4]]),
  shard: plate([[0, -0.4], [0.3, -0.62], [0.55, -0.3], [0.78, -0.5], [1, 0.1], [0.62, 0.55], [0.4, 0.28], [0.15, 0.6], [0, 0.42]]),
  leafy: plate([[0, 0], [0.25, -0.5], [0.6, -0.42], [1, 0], [0.6, 0.42], [0.25, 0.5]]),
  tube: lathe([[0, 0.5], [1, 0.5]], 7),
  cone: lathe([[0, 0.5], [1, 0.02]], 8),
  bell: lathe([[0, 0.5], [0.12, 0.46], [0.5, 0.3], [0.85, 0.24], [1, 0.05]], 9),
  ball: lathe([[0, 0.05], [0.15, 0.36], [0.5, 0.5], [0.85, 0.36], [1, 0.05]], 8),
  helm: lathe([[0, 0.5], [0.45, 0.52], [0.8, 0.38], [1, 0.06]], 9),
  brim: lathe([[0, 0.5], [0.1, 0.5], [0.16, 0.05]], 10),
  hoop: Array.from({ length: 12 }, (_, i) => { const p = k => { const a = k / 12 * Math.PI * 2; return [[Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5], [Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5]]; }; const [a, b] = p(i), [c, d] = p(i + 1); return quad(a, c, d, b); }).flat(),
  scythe: sickle(-0.1, 1.9, 1, 0.42), hook: sickle(-0.4, 2.4, 1, 0.34), moon: sickle(-1.25, 1.25, 1, 0.75),
  bowlimb: sickle(-1.2, 1.2, 1, 0.3, 10),
  canopy: lathe([[0, 0.12], [0.75, 0.3], [0.92, 0.2], [1, 0.03]], 8),
};
const trianglesOf = (library, name) => {
  if (SOLIDS[name]) return SOLIDS[name];
  const model = library.get(name); if (!model) throw new Error('Solide inconnu : ' + name);
  const { vertices, quantum } = model.meta, at = i => [0, 1, 2].map(a => model.positions[i * 3 + a] * quantum);
  return Array.from({ length: vertices / 3 }, (_, i) => [at(i * 3), at(i * 3 + 1), at(i * 3 + 2)]);
};

// --- Where a piece is fixed -------------------------------------------------------
// Each frame gives an origin and three axes: x to the left of the body, y along the
// bone, z to its front. Bones of the trunk hang upwards, those of the limbs downwards.
const read = (rig, bone, f) => { const row = rig.bones[bone], i = f * 9; return { at: row.slice(i, i + 3), y: row.slice(i + 3, i + 6), z: row.slice(i + 6, i + 9) }; };
const framed = (at, y, z) => { const Y = unit(y), Z = unit(sub(z, Y.map(v => v * dot(z, Y)))); return { at, x: cross(Y, Z), y: Y, z: Z }; };
export function boneFrame(rig,bone,f) {
  const b=read(rig,bone,f);
  return framed(b.at,b.y,b.z);
}
const clipOf = (rig, f) => Object.keys(rig.clips).find(name => f >= rig.clips[name][0] && f < rig.clips[name][0] + rig.clips[name][1]);

// How an arm is held while nothing happens: standing, then running.
export const HOLDS = {
  blade: { idle: [-0.5, 0.64, 0.58], run: [-0.45, 0.8, -0.35] },
  heavy: { idle: [0.05, 0.86, -0.5], run: [0.05, 0.75, -0.65] },
  long: { idle: [-0.05, 1, 0.12], run: [-0.1, 0.75, 0.55] },
};
function gripAt(rig, f, hold) {
  const hand = read(rig, 'RightHand', f), clip = clipOf(rig, f);
  const aim = unit(rig.aim[f] || HOLDS[hold][clip === 'run' ? 'run' : 'idle']);
  // Long arms are lifted by the same gestures, only less thrown about.
  const at = hand.at.map((v, i) => v + hand.y[i] * 0.3), side = Math.abs(aim[0]) > 0.94 ? [0, 0, 1] : [1, 0, 0];
  return framed(at, aim, cross(side, aim));
}
function bowAt(rig, f) {
  const hand = read(rig, 'LeftHand', f), clip = clipOf(rig, f), at = hand.at.map((v, i) => v + hand.y[i] * 0.3);
  if (rig.bowAim?.[f]) return framed(at, rig.bowAim[f], [0.22, 0, 1]);
  // Upright in front while shooting, slanting beside the leg the rest of the time.
  const up = clip === 'shoot' ? [0.12, 1, 0] : clip === 'run' ? [0.2, 0.7, -0.6] : [-0.12, 1, 0.1];
  return framed(at, up, clip === 'shoot' ? [0.1, 0, 1] : [0.95, 0.1, 0.3]);
}
const PLACES = {
  grip: (rig, f, hold) => gripAt(rig, f, hold), bow: bowAt,
  offhand: (rig, f) => { const h = read(rig, 'LeftHand', f), aim = unit(rig.aim[f] ? [-rig.aim[f][0], rig.aim[f][1], rig.aim[f][2]] : [0.25, 0.4, 0.88]); return framed(h.at.map((v, i) => v + h.y[i] * 0.3), aim, cross([1, 0, 0], aim)); },
};
for (const [place, bone] of Object.entries({ head: 'Head', chest: 'Spine2', hips: 'Hips', rshoulder: 'RightArm', lshoulder: 'LeftArm', rarm: 'RightForeArm', larm: 'LeftForeArm', rhand: 'RightHand', lhand: 'LeftHand', rthigh: 'RightUpLeg', lthigh: 'LeftUpLeg', rshin: 'RightLeg', lshin: 'LeftLeg' }))
  PLACES[place] = (rig, f) => boneFrame(rig,bone,f);
export const PLACE_IDS = Object.keys(PLACES);

export const spin = ([x, y, z], [ax = 0, ay = 0, az = 0]) => {
  const r = Math.PI / 180;
  let c = Math.cos(ax * r), s = Math.sin(ax * r); [y, z] = [y * c - z * s, y * s + z * c];
  c = Math.cos(ay * r); s = Math.sin(ay * r); [x, z] = [x * c + z * s, z * c - x * s];
  c = Math.cos(az * r); s = Math.sin(az * r); return [x * c - y * s, x * s + y * c, z];
};
const channel = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

// A shared ring where the arrow is nocked. Only this ring follows the
// drawing hand; the two tips stay attached to the bow in the other palm.
const STRING = [0, .5].flatMap(h => skin(ringOf(7, .5, h), ringOf(7, .5, h + .5)));
const DRAW = [0, 0, .94, 1, 1, 1, 0, 0, 0];
const STRING_BACK = .79;
function stringPull(rig, f, bow) {
  const draw = DRAW[f - rig.clips.shoot[0]];
  if (!draw) return null;
  const hand = read(rig, 'RightHand', f);
  return hand.at.map((v, k) => draw * (v + .3 * hand.y[k] - bow.at[k] + STRING_BACK * bow.z[k]));
}

/** One model out of many pieces: { on, shape, at, size, turn, color, cls }. */
export function bake(library, pieces, hold = 'blade') {
  const { rig } = library, solid = [], colors = [], places = [], runningString = [], nock = [];
  for (const { on, shape, at = [0, 0, 0], size = [1, 1, 1], turn = [0, 0, 0], socketTurns=[], color, cls = CLS.METAL } of pieces) {
    const [r, g, b] = channel(color);
    const cord = on === 'bow' && shape === 'tube';
    const faces = cord ? STRING : trianglesOf(library, shape);
    for (const triangle of faces) for (const p of triangle) {
      const q = socketTurns.reduce(spin,spin([p[0] * size[0], p[1] * size[1], p[2] * size[2]], turn));
      // The arc is exported across Z. Align it along local Y in every pose.
      let point = [q[0] + at[0], q[1] + at[1], q[2] + at[2]];
      if (on === 'bow' && shape === 'bowlimb') point = [q[0], p[2] * 1.52, (p[1] - 1) * 1.24];
      if (on === 'bow' && shape === 'leafy') point = [q[0], Math.sign(at[1]) * (1.3 + 0.58 * q[1]), -0.72 + q[2]];
      if (cord) {
        // While running the nock coincides with the top ring. The lower
        // span is exactly the old straight string, the upper one folds flat.
        runningString[solid.length] = [q[0], at[1] + (p[1] ? size[1] : 0), q[2] - STRING_BACK];
        point = [q[0] * 1.36, point[1], q[2] * 1.36 - STRING_BACK];
        if (p[1] === .5) nock[solid.length] = true;
      }
      solid.push(point); places.push(on);
      // A little light from above, so that a small thing keeps its volume.
      const height = cord && p[1] === .5 && triangle.some(v => v[1] === 0) ? 1 : p[1];
      const lit = 0.86 + 0.2 * height; colors.push(Math.min(255, r * lit), Math.min(255, g * lit), Math.min(255, b * lit), cls);
    }
  }
  const quantum = 14 / 32000, positions = new Int16Array(solid.length * 3 * rig.frames), wanted = [...new Set(places)];
  // Each held object must move as one piece, even when its tip is above
  // the shoulders. Retain only its vertex interval and the grip track.
  const grips = [];
  for (let i = 0; i < places.length;) {
    const place = places[i], start = i++;
    while (i < places.length && places[i] === place) i++;
    if (place === 'grip' || place === 'bow' || place === 'offhand')
      grips.push({ place, start, end: i, origins: [] });
  }
  let low = [9, 9, 9], high = [-9, -9, -9];
  for (let f = 0; f < rig.frames; f++) {
    const frames = Object.fromEntries(wanted.map(place => [place, PLACES[place](rig, f, hold)]));
    // Both hands cast; only the left drinks. Sling the occupied weapon
    // behind the shoulder, leaving the draw, attacks and guard untouched.
    const clip = clipOf(rig, f);
    if (clip === 'drink' || clip === 'cast' || clip === 'call') {
      const [x, y, z] = read(rig, 'Spine2', f).at;
      if (frames.bow) frames.bow = framed([x, y - .58, z - .86], [.65, 1, .15], [0, 0, -1]);
      if (frames.offhand) frames.offhand = framed([x + .54, y - .64, z - .73], [-.6, 1, -.08], [0, 0, 1]);
      if (clip !== 'drink' && frames.grip) frames.grip = framed([x - .54, y - .78, z - .83], [.66, 1, -.08], [0, 0, 1]);
    }
    const pull = frames.bow && stringPull(rig, f, frames.bow);
    const running = rig.bowAim?.[f];
    for (const grip of grips) grip.origins.push(frames[grip.place].at);
    for (let i = 0; i < solid.length; i++) {
      const a = frames[places[i]], p = places[i] === 'head' ? solid[i].map(v => v * HEAD)
        : running && runningString[i] ? runningString[i] : solid[i];
      for (let k = 0; k < 3; k++) {
        const v = a.at[k] + a.x[k] * p[0] + a.y[k] * p[1] + a.z[k] * p[2] + (pull && nock[i] ? pull[k] : 0);
        positions[(f * solid.length + i) * 3 + k] = Math.round(v / quantum);
        if (!f) { low[k] = Math.min(low[k], v); high[k] = Math.max(high[k], v); }
      }
    }
  }
  return { meta: { vertices: solid.length, balanced:!!rig.balanced, frames: rig.frames, quantum, clips: rig.clips, min: low, max: high, kind: 'gear', yaw: 0 }, colors: new Uint8Array(colors), positions, grips };
}

// Seen from above at a dozen characters tall, a head of true size has no face. Those of
// the figures are a little larger than life, and what is worn on them follows.
export const HEAD = 1.18;
const near = v => { const t = Math.max(0, Math.min(1, (v + 0.12) / 0.3)); return t * t * (3 - 2 * t); };
/** Swells the head of a model of the figure, pose by pose, from the neck upwards. */
export function swollen(rig, model) {
  const { meta, positions } = model, n = meta.vertices, quantum = meta.quantum * 1.12, out = new Int16Array(positions.length);
  // Told once, on the resting pose: a hand raised beside the ear later is not a head.
  const rest = read(rig, 'Head', 0), share = Float32Array.from({ length: n }, (_, i) => {
    const d = [0, 1, 2].map(k => positions[i * 3 + k] * meta.quantum - rest.at[k]), up = dot(d, rest.y);
    return Math.hypot(...sub(d, rest.y.map(v => v * up))) < 0.95 ? near(up) : 0;
  });
  for (let f = 0; f < meta.frames; f++) {
    const { at } = read(rig, 'Head', f);
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) {
      const j = (f * n + i) * 3 + k, v = positions[j] * meta.quantum;
      out[j] = Math.round((v + (v - at[k]) * (HEAD - 1) * share[i]) / quantum);
    }
  }
  return { ...model, meta: { ...meta, quantum }, positions: out };
}

// Outfits are kept as long as they may come back: the last few of them.
const KEPT = 24;
export function dressed(library, key, pieces, hold) {
  const name = 'gear:' + key;
  if (!library.get(name)) {
    library.models.set(name, bake(library, pieces(), hold));
    const old = [...library.models.keys()].filter(id => id.startsWith('gear:')); for (const id of old.slice(0, Math.max(0, old.length - KEPT))) library.models.delete(id);
  }
  return name;
}
