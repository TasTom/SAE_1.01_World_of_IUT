// Duel choreography only. The engine has already resolved the turn.
import { FX_LANDS, TONES } from './spell-fx.mjs';
import { CLS } from './materials.mjs';

const land = FX_LANDS.slash, release = land - 0.12;
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
function ease(t, a, b) {
  const u = clamp((t - a) / (b - a), 0, 1);
  return u * u * (3 - 2 * u);
}

// Timing of the nine authored poses. Keep the blade moving through the
// downswing; let the hammer settle longer. The bow releases BEFORE contact.
const swings = {
  slash:  { times: [0, .067, .14, .20, .262, land, .413, .51, .65], hold: .034, load: .14, reach: 2.34, high: 1.47 },
  smash:  { times: [0, .063, .15, .22, .263, land, .44, .555, .71], hold: .062, load: .19, reach: 1.99, high: 1.21 },
  thrust: { times: [0, .058, .124, .20, .26, land, .38, .46, .61], hold: .028, load: .22, reach: 2.98, high: 1.79 },
  shoot:  { times: [0, .04, .08, .11, .15, release, .24, .43, .59], hold: 0, load: 0, reach: 0, high: 0 },
};

export function weaponBlow(act) {
  return act?.fx === 'slash' && Object.hasOwn(swings, act.clip);
}

// Aim at the leading shoulder, not the centre of a long creature.
function contact(to) {
  return { x: to.x - Math.min(1.65, (to.ahead || 0.55) * .61), y: clamp(to.tall * .73, .92, 1.82) };
}

export function attackPose(clip, t, from, to) {
  const { times, hold, load, reach, high } = swings[clip], end = times[8];
  if (t < 0 || t >= end) return null;
  let i = 0;
  while (i < 7 && t >= times[i + 1]) i++;
  const start = times[i] + (i === 5 ? hold : 0);
  const frame = i + clamp((t - start) / (times[i + 1] - start), 0, 1);
  const rest = 1 - ease(t, 0, .085) + ease(t, times[7], end);
  const pose = { clip, clipTime: frame / 18, rest, dx: 0, dz: 0 };
  if (!reach) return pose;
  const aim = contact(to), push = ease(t, times[2], land), back = ease(t, land + hold + .025, end - .02);
  const weight = push * (1 - back);
  const angle = clamp((high - aim.y) / reach, -.07, .20) * weight;
  const c = Math.cos(angle), s = Math.sin(angle);
  // Turn the entire dressed figure together, including the weapon and shadow.
  pose.turn = [1, 0, 0, 0, c, s, 0, -s, c];
  const distance = clamp(aim.x - from.x - reach - high * s, .38, 2.25);
  pose.dx = distance * weight - load * ease(t, 0, times[2]) * (1 - push);
  pose.dz = (to.z - from.z) * weight;
  return pose;
}

// One impulse and a damped return instead of shaking through the target.
export function recoil(t, clip) {
  const amount = clip === 'smash' ? .25 : clip === 'shoot' ? .10 : .16;
  return amount * ease(t, 0, .067) * (1 - ease(t, .067, .32));
}

// Only confirmed damage gets a camera cue. A soft push, no noise or
// oscillation; keep every target and its clickable area fixed in groups.
export function focusAt(age, crowd, enabled) {
  if (!enabled || crowd !== 1) return 0;
  return ease(age, -.24, .015) * (1 - ease(age, .015, .37));
}

export function fragments(age, target, direction, tint, weak) {
  if (age < 0 || age >= .39) return [];
  const u = age / .39, size = .084 * (1 - u * u);
  const start = direction === 1 ? contact(target).x : target.x + .32;
  const pieces = [];
  for (let i = 0; i < (weak ? 12 : 7); i++) {
    const a = i * 2.4, hot = weak && i % 2 === 0;
    pieces.push({ model: hot ? 'crystal' : 'rockA', clip: 'idle', clipTime: 0, radius: 2, id: 2400 + i,
      x: start + direction * u * (.36 + .98 * Math.cos(a)), y: .055 + (.78 + .46 * Math.sin(a)) * 4 * u * (1 - u),
      z: target.z + .37 + .61 * u * Math.sin(a), yaw: a + u * 5, scale: [size,size * (hot ? 2.1 : .76),size],
      tint: hot ? [1,.79,.34,1] : [...tint,1], cls: hot ? CLS.EMISSIVE : CLS.STONE });
  }
  return pieces;
}

// Thin strokes rendered by the same ASCII pass as the actors. Z here is
// relative to the line between ranks, as in drawFx.
export function weaponFx(act, t, from, to) {
  const parts = [], { clip, hits = 1, element } = act;
  const { x, y } = contact(to), tone = TONES[element] || TONES.none;
  const hot = [1, .96, .78], gold = element ? tone : [1, .61, .21];
  let intensity = 0;
  const mark = (px, py, length, width, angle, color, depth = .82) => {
    const c = Math.cos(angle), s = Math.sin(angle);
    parts.push({ model: 'block', clip: 'idle', clipTime: 0, radius: 3, yaw: 0,
      cls: CLS.EMISSIVE, x: px, y: py, z: depth, tint: [...color, 1],
      scale: [length, width, .055], turn: [c, s, 0, -s, c, 0, 0, 0, 1] });
  };
  const gap = Math.min(.14, .42 / Math.max(1, hits));
  for (let n = 0; n < Math.max(1, hits); n++) {
    const at = land + n * gap, age = t - at;
    // Keep the spacing of repeated blows but clear the stage for the reply.
    const life = Math.min(.19, .79 - at);
    if (age < (clip === 'shoot' ? swings.shoot.times[2] : release) - land || age >= life) continue;
    if (clip === 'shoot' && age < 0) {
      // Draw the nock back to the cheek before sending the same shaft
      // into flight. The arrow stays in the plane of the hands, not the sparks.
      const u = clamp((age + land - release) / (land - release), 0, 1);
      const drawn = ease(age + land, .085, release);
      const a = (.24 - .15 * drawn) * (1 - u) + u * Math.atan2(y - 2.08, x - from.x - 1.5);
      const length = 1.53, c = Math.cos(a), s = Math.sin(a);
      const x0 = from.x + .68 - .69 * drawn + length * c, y0 = 1.89 + .11 * drawn + length * s;
      const px = x0 + (x - x0) * u, py = y0 + (y - y0) * u * u;
      mark(px - length * .5 * c, py - length * .5 * s, length, .036, a, [.93, .73, .42], .18);
      for (const side of [-1, 1]) {
        mark(px - .07 * c, py - .07 * s, .18, .053, a + side * .42, hot, .18);
        mark(px - 1.42 * c, py - 1.42 * s, .19, .048, a + side * .32, [.54, .82, .28], .18);
      }
    } else if (clip === 'slash' && age >= -.06 && age < .105) {
      const head = (age + .06) / .105;
      for (let i = 0; i < 16; i++) {
        const u = i / 15, trail = head - u;
        if (trail < 0 || trail > .54) continue;
        const a = (u - .57) * 1.45, dir = n % 2 ? -1 : 1;
        mark(x + 1.2 * (Math.cos(a) - 1), y - dir * 1.2 * Math.sin(a),
          .15, .037 + .058 * (1 - trail / .54), -dir * (Math.PI / 2 + a), trail < .24 ? hot : gold);
      }
    } else if (clip === 'thrust' && age > -.05 && age < .06) {
      mark(x - .31 + age * 5, y + .06, .68, .052, -.13, tone);
    }
    if (age < 0) continue;
    const k = age / life, heavy = clip === 'smash';
    intensity = Math.max(intensity, (heavy ? 1.12 : .82) * (1 - k) ** 2);
    const count = heavy ? 11 : 7;
    for (let i = 0; i < count; i++) {
      const a = i * 2 * Math.PI / count + .36, r = .06 + (1 - (1 - k) ** 2) * (.48 + i % 3 * .15);
      mark(x + r * Math.cos(a), y + r * Math.sin(a) - (heavy ? .34 : .17) * k * k,
        (heavy ? .34 : .24) * (1 - k), (heavy ? .092 : .078) * (1 - k), a, i % 2 ? hot : gold);
    }
    if (k < .45) mark(x, y, .38 * (1 - k / .45), .38 * (1 - k / .45), 0, hot, .85);
    if (heavy) {
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + k * .4, r = .24 + (1 - (1 - k) ** 2) * 1.05;
        mark(to.x + r * Math.cos(a), .06 + Math.abs(Math.sin(a)) * .08, .28 * (1 - k), .08 * (1 - k), a, i % 2 ? gold : hot, to.z + .3);
      }
    }
  }
  return { parts, light: intensity ? { x, y, z: to.z + 1, color: tone.map(v => v * intensity), radius: 4 } : null };
}
