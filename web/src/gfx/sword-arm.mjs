import { ARM_OF } from '../elements.mjs';
import {heroView} from './hero-balance.mjs';

// One running arm per balance point, not one mesh per weapon. Angles
// are relative to the exported resting pose. X is the weapon side.
const styles = {
  sword: { upper: -0.40, lower: -0.69, hand: -0.08, swing: 0.16, flex: 0.18, roll: 0.115 },
  heavy: { upper: -0.46, lower: -1.29, hand: -0.34, swing: 0.045, flex: 0.055, roll: 0.038 },
  pole:  { upper: -0.32, lower: -0.94, hand: -0.19, swing: 0.075, flex: 0.085, roll: 0.055 },
  bow:   { upper: -0.38, lower: -0.33, hand: 0.38, swing: 0.10, flex: 0.105, roll: 0.085 },
};
// Direction from the fist towards the head of the weapon. Broad heads
// trail the shoulder, spear tips lead the stride, staves stay steeper.
const families = {
  sword: ['sword', [-0.36, 0.32, 1]],
  hammer: ['heavy', [-0.19, 0.85, -1.25]],
  axe: ['heavy', [-0.24, 0.86, -1.05]],
  flail: ['heavy', [-0.36, 0.42, 1]],
  scythe: ['pole', [-0.24, 0.54, -1.28]],
  spear: ['pole', [-0.13, 0.39, 1]],
  fork: ['pole', [-0.15, 0.47, 1]],
  staff: ['pole', [-0.13, 1, 0.44]],
  quill: ['pole', [-0.12, 0.78, 1]],
  umbrella: ['pole', [-0.18, 0.89, 0.6]],
  shovel: ['pole', [-0.18, 0.66, 1]],
  sickle: ['sword', [-0.32, 0.54, 1]],
  shears: ['sword', [-0.26, 0.38, 1]],
  bow: ['bow', [0.09, 0.36, 1]],
};
const cache = new WeakMap();
const add = (a, b) => a.map((v, k) => v + b[k]);
const sub = (a, b) => a.map((v, k) => v - b[k]);
function pitch([x, y, z], angle) {
  const c = Math.cos(angle), s = Math.sin(angle);
  return [x, y * c - z * s, y * s + z * c];
}

function buildArm(library, style) {
  const source = library.get('human'), rig = library.rig;
  if (!source?.positions || !rig?.clips?.run) return null;
  const left = style === 'bow', side = left ? 'Left' : 'Right';
  const arm = ['Arm', 'ForeArm', 'Hand'].map(bone => side + bone);
  const profile = styles[style];
  const { vertices, quantum } = source.meta;
  const [first, count] = rig.clips.run, rest = rig.clips.idle[0];
  const bones = { ...rig.bones }, rolls = [];
  for (const id of arm) bones[id] = bones[id].slice();
  const origin = (id, f) => rig.bones[id].slice(9 * f, 9 * f + 3);
  const reference=rig.source||rig;
  const anchors = arm.map(id => reference.bones[id].slice(9*rest,9*rest+3));
  const positions = source.positions.slice();
  // The exported mesh has rings at the elbow and wrist, not skin weights.
  // Identify them once in the resting pose, never from an animated frame.
  const points = [];
  for (let i = 0; i < vertices; i++) {
    const j = 3 * (rest * vertices + i);
    const p = [0, 1, 2].map(k => positions[j + k] * quantum);
    const elbow = sub(p, anchors[1]), wrist = sub(p, anchors[2]);
    if (Math.hypot(...elbow) < 0.29) points.push({ i, joint: 1, offset: elbow });
    else if (Math.hypot(...wrist) < 0.72 && (left ? wrist[0] > -0.24 : wrist[0] < 0.24))
      points.push({ i, joint: 2, offset: wrist });
  }
  // Use the original hand's forward swing as the beat. Filter across the
  // loop boundary; the blade settles a fraction later than the elbow.
  const swing = i => origin(arm[2], first + (i + count) % count)[2] - 0.3;
  for (let i = 0; i < count; i++) {
    const f = first + i, beat = (swing(i - 1) + 2 * swing(i) + swing(i + 1)) / 4;
    const lag = (swing(i - 1) + swing(i)) / 2;
    const wrist = -profile.roll * lag;
    const angles = [profile.upper - profile.swing * beat, profile.lower - profile.flex * beat, profile.hand + wrist];
    const at = [origin(arm[0], f)];
    for (let b = 0; b < arm.length; b++) {
      if (b) at.push(add(at[b - 1], pitch(sub(anchors[b], anchors[b - 1]), angles[b - 1])));
      const row = bones[arm[b]], base = rest * 9;
      const axis = k => pitch(reference.bones[arm[b]].slice(base + k, base + k + 3), angles[b]);
      row.splice(f * 9, 9, ...at[b], ...axis(3), ...axis(6));
    }
    // A fixed angle in the fist: the guard and the knuckles turn together.
    rolls[f] = wrist;
    for (const { i: vertex, joint, offset } of points) {
      const p = add(at[joint], pitch(offset, angles[joint]));
      const j = 3 * (f * vertices + vertex);
      for (let k = 0; k < 3; k++) positions[j + k] = Math.round(p[k] / quantum);
    }
  }
  const model = 'human:' + style;
  library.models.set(model, { ...source, positions });
  return { model, bones, rolls };
}

export function weaponCarry(library, weapon) {
  library=heroView(library);
  const family = ARM_OF[weapon]?.family;
  if (!families[family]) return null;
  if (!cache.has(library)) cache.set(library, { arms: new Map(), holds: new Map() });
  const { arms, holds } = cache.get(library);
  if (holds.has(family)) return holds.get(family);
  const [style, direction] = families[family];
  if (!arms.has(style)) arms.set(style, buildArm(library, style));
  const arm = arms.get(style);
  if (!arm) return null;
  const rig = { ...library.rig, bones: arm.bones, aim: library.rig.aim.slice() };
  if (style === 'bow') rig.bowAim = [];
  arm.rolls.forEach((angle, f) => { (rig.bowAim || rig.aim)[f] = pitch(direction, angle); });
  const result = { model: arm.model, rig };
  holds.set(family, result);
  return result;
}
