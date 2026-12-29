// Choreography for the duel, never part of the saved character.
import { CLS } from './materials.mjs';
import { TONES } from './spell-fx.mjs';
import { travellerPositions } from './hero-motion.mjs';

function ease(t, a, b) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
const mix = (a, b, k) => a + (b - a) * k;
const pulse = (t, a, b, c, d) => ease(t, a, b) * (1 - ease(t, c, d));
function lean(angle, sink) {
  const c = Math.cos(angle), s = Math.sin(angle);
  return [1, 0, 0, 0, c * (1 - sink), s, 0, -s, c];
}

// The first two tenths are the wind-up: the bolt leaves at .20 and
// the existing effect still owns its destination, damage and impact time.
export function actionPose(act, t) {
  if (!act || t < 0 || t >= .8) return null;
  const rest = 1 - pulse(t, 0, .105, .65, .8);
  if (act.clip === 'drink') {
    const sip = pulse(t, .20, .36, .48, .61);
    const frame = ease(t, 0, .135) + 1.3 * ease(t, .135, .29)
      + 3.3 * ease(t, .29, .48) + 1.4 * ease(t, .48, .58) + ease(t, .58, .735);
    return { clip: 'drink', clipTime: frame / 18, rest, yaw: -.24 * (1 - rest),
      dx: 0, dy: 0, turn: lean(-.066 * sip, 0), t };
  }
  if (act.clip !== 'cast' && act.clip !== 'call') return null;
  const charge = pulse(t, 0, .136, .14, .265), thrust = pulse(t, .135, .244, .34, .72);
  const sweep = pulse(t, 0, .265, .31, .76);
  let clip, frame, angle, yaw, dx = 0, dy = 0, sink = 0;
  switch (act.element) {
    case 'feu': // Pull back, then punch the palm forward.
      clip = 'cast'; angle = -.10 * charge + .135 * thrust; yaw = .21 * charge - .21 * thrust;
      dx = .19 * thrust - .09 * charge;
      frame = 3 * ease(t, 0, .14) + 2 * ease(t, .14, .225) + 3 * ease(t, .32, .73);
      break;
    case 'eau': // Scoop low, opening both arms in a long, continuous arc.
      clip = 'call'; angle = .09 * charge - .065 * sweep; yaw = -.84 * sweep;
      sink = .083 * charge;
      frame = 2.6 * ease(t, 0, .29) + 3.4 * ease(t, .29, .49) + 2 * ease(t, .49, .76);
      break;
    case 'terre': // Lift the weight, plant the feet and drive both hands down.
      clip = 'call'; angle = -.08 * charge + .155 * thrust; yaw = -.4 * thrust;
      sink = .138 * thrust;
      frame = 3 * ease(t, 0, .16) + 4.47 * ease(t, .16, .345) + .53 * ease(t, .5, .75);
      break;
    case 'air': // A rising turn, then an open-handed flick on the way down.
      clip = 'cast'; angle = -.095 * sweep; yaw = -.92 * charge + .48 * thrust;
      dy = .245 * pulse(t, .05, .28, .31, .625);
      frame = 3 * ease(t, 0, .19) + 2.9 * ease(t, .19, .32) + 2.1 * ease(t, .32, .69);
      break;
    default: return null;
  }
  return { clip, clipTime: frame / 18, dx, dy, yaw, turn: lean(angle, sink), rest, element: act.element, t };
}

// Same sample pair, pitch, scale and yaw as the skinned model. The flask
// stays with the palm until the lip of the bottle touches the mouth.
function joint(rig, pose, bone, offset, { x, y, z, yaw, scale }) {
  const [first, count, fps] = rig.clips[pose.clip], row = rig.bones[bone];
  const f = pose.clipTime * fps, i = Math.floor(f);
  const at = n => {
    const j = (first + Math.min(n, count - 1)) * 9;
    return [0, 1, 2].map(k => row[j + k] + row[j + k + 3] * offset);
  };
  const b = at(i + 1), [u, v, w] = at(i).map((a, k) => mix(a, b[k], f - i) * scale);
  const m = pose.turn, h = m[4] * v + m[7] * w, d = m[5] * v + m[8] * w;
  return [x + Math.cos(yaw) * u + Math.sin(yaw) * d, y + h, z - Math.sin(yaw) * u + Math.cos(yaw) * d];
}

export function actionFx(rig, pose, origin) {
  const parts = [], { t, element } = pose;
  const add = (model, x, y, z, scale, tint, turn) => parts.push({ model, id: 2091, x, y, z, scale, turn,
    cls: CLS.EMISSIVE, tint: [...tint, 1], yaw: 0, radius: 3, clip: 'idle', clipTime: 0 });
  const [x, y, z] = joint(rig, pose, 'LeftHand', .30, origin);
  if (pose.clip === 'drink') {
    const size = pulse(t, .046, .122, .659, .738), contact = pulse(t, .175, .292, .518, .63);
    const [hx, hy, hz] = joint(rig, pose, 'Head', 0, origin);
    const angle = 1.18 * contact + .97 * pulse(t, .26, .423, .48, .576);
    const s = Math.sin(angle), c = Math.cos(angle), turn = [c, s, 0, -s, c, 0, 0, 0, 1];
    const bx = mix(x + .043, hx + .22 + .29 * s, contact);
    const by = mix(y + .04, hy + .057 - .29 * c, contact);
    const bz = mix(z + .095, hz + .11, contact);
    const glass = (model, a, h, w, color, front = 0) => add(model, bx - s * a * size, by + c * a * size,
      bz + front * size, [w * size, h * size, w * size], color, turn);
    if (size > .02) {
      glass('ball', -.153, .294, .29, [.035, .85, .57]);
      glass('tube', .1, .17, .099, [.6, 1, .93]);
      glass('tube', .224, .063, .16, [1, .75, .25]);
      glass('ball', .017, .079, .074, [.92, 1, .98], .116);
    }
    for (let i = 0; i < 6; i++) {
      const k = ease(t, .422 + i * .031, .67 + i * .024);
      if (k > 0 && k < 1) add('crystal', origin.x + (i % 2 ? .66 : -.64) + .09 * Math.sin(i + k * 3),
        .84 + i * .13 + .58 * k, .43, .144 * Math.sin(k * Math.PI), TONES.soin);
    }
  } else {
    const color = TONES[element], k = pulse(t, .035, .158, .212, .385);
    if (k > 0) for (let i = 0; i < 7; i++) {
      const a = i * .8976 + t * 12, r = .25 * k;
      if (element === 'terre') add('rockA', origin.x + .75 + .45 * Math.cos(a), .48 * k, Math.sin(a) * .43, .105 * k, color);
      else if (element === 'air') add('block', origin.x + .93 * Math.cos(a), .42 + t * 4 + i * .13, .84 * Math.sin(a), [.39 * k, .035, .04], color);
      else add(element === 'feu' ? 'flame' : 'ball', x + r * Math.cos(a), y + r * Math.sin(a), z + .09,
        [.10 * k, (element === 'feu' ? .24 : .11) * k, .10 * k], color);
    }
  }
  return parts;
}

// Last poses are derived from the travelling idle, not the T-pose. Legs bend
// about the knees, then the torso folds over the hips. Rigid grips follow
// their own palm rather than bending with the cloth.
const poses = [
  // knee, torso pitch, shoulder drop, wrist pitch
  [0, 0, 0, 0], [0, -.064, -.14, -.22], [.09, .17, .24, .92],
  [.024, .022, .16, .87], [.49, .46, .34, .96], [1, .76, .41, 1.06], [.09, .07, .24, -.68],
];
function fold([x, y, z], [knee, pitch, drop, , reach = 0]) {
  const arm = ease(Math.abs(x), .61, .98) * ease(y, 1.95, 2.4) * (1 - ease(y, 3.5, 4.17));
  const hips = ease(y, 0, 2.58), shin = pulse(y, .1, 1.32, 1.32, 2.55);
  const a = pitch * ease(y, 1.96, 3.31), c = Math.cos(a), s = Math.sin(a);
  return [x, 2.55 + (y - 2.55) * c - z * s - drop * arm - 1.11 * hips * knee,
    z * c + (y - 2.55) * s + knee * (.61 * shin - .45 * hips) + reach * arm];
}

// Independent from the seven original ending samples; never overwrite a
// combat frame or deform a blade along with the wrist.
const fieldPoses = [
  [0, 0, 0, 0], [.04, .10, -.30, -.72, -.16], [.14, .17, .16, 0, -.26],
  [.53, .49, .29, -1.84, .66], [.92, .67, .53, -1.84, .72],
  [.22, .27, -.21, -1.84, .90], [.44, .38, .2, -1.84, .44],
  [1.04, .24, .03, -1.84, .75], [1.06, .32, -.02, -1.84, .83],
];
export function closingModel(library, name, field = false, keeper = false) {
  const key = (keeper ? 'keeper:' : field ? 'field:' : 'closing:') + name;
  if (library.get(key)) return key;
  const samples = field ? fieldPoses : poses;
  const model = library.get(name), { meta, grips = [] } = model;
  const { vertices, quantum, clips } = meta, stride = vertices * 3;
  const idle = clips.idle[1], frames = idle + samples.length;
  const positions = new Int16Array(stride * frames);
  positions.set((keeper ? model.positions : travellerPositions(model)).subarray(0, stride * idle));
  for (const [f, pose] of samples.entries()) {
    let group = 0, held;
    for (let i = 0; i < vertices; i++) {
      const j = i * 3, grip = grips[group];
      if (i === grip?.start) {
        const base = grip.origins[0], wrist = grip.place==='hips'?pose[1]*.5:grip.place==='chest'?pose[1]:grip.place === 'bow' ? .12 : pose[3];
        const [px, py, pz] = fold(base, pose);
        const c = Math.cos(wrist), s = Math.sin(wrist);
        held = ([x, y, z]) => [px + x - base[0], py + c * (y - base[1]) - s * (z - base[2]),
          pz + s * (y - base[1]) + c * (z - base[2])];
      }
      const p = [0, 1, 2].map(k => positions[j + k] * quantum);
      const q = held ? held(p) : fold(p, pose);
      if (field && held && !['hips','chest'].includes(grip.place) && f >= 2 && clips.cast) {
        // Use the exact back mount already built for two-handed casting.
        // A rigid rotation around the waist keeps both ends on the same axis.
        const off = clips.cast[0] * stride + j;
        const [x,y,z] = [0,1,2].map(k => model.positions[off + k] * quantum);
        const [knee,a] = pose, c = Math.cos(a), s = Math.sin(a);
        q[0] = x;
        q[1] = 2.55 + (y - 2.55) * c - z * s - 1.11 * knee;
        q[2] = z * c + (y - 2.55) * s - knee * .45;
      }
      // Feet, palms and the tip of a long weapon stop at the ground plane.
      if (!field && f === 6) q[2] = Math.min(q[2], .61 + .07 * q[1]);
      for (let k = 0; k < 3; k++) positions[(idle + f) * stride + j + k] = Math.round(q[k] / quantum);
      if (i + 1 === grip?.end) { group++; held = null; }
    }
  }
  library.models.set(key, { colors: model.colors, positions, meta: { ...meta, frames,
    clips: { idle: clips.idle, settle: [idle, samples.length, 1] } } });
  return key;
}

export function endingPose(result, t) {
  if (t < 0) return null;
  const rest = 1 - ease(t, 0, .14);
  if (result === 'victory') {
    const breathe = pulse(t, .17, .58, .6, 1.15);
    return { clip: 'settle', clipTime: ease(t, 0, .23) + ease(t, .23, .63) + ease(t, .63, 1.16),
      rest, dx: 0, dy: 0, yaw: -.51 * ease(t, 0, .94), turn: lean(.034 * breathe, 0) };
  }
  const buckle = ease(t, .18, .54), fall = ease(t, .51, .918), bounce = pulse(t, .918, .968, .97, 1.1);
  const flat = ease(t, .69, .95);
  return { clip: 'settle', clipTime: 3 + buckle + ease(t, .54, .69) + flat, rest,
    dx: -.15 * buckle + .09 * fall, dy: .31 * fall + .044 * bounce, yaw: -.16 * buckle + .29 * fall,
    turn: lean(.91 * fall + .59 * flat - .045 * bounce, 0) };
}
