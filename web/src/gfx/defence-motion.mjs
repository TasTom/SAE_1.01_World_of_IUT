// Visual playback only. All times are the same StageView clock as the
// floating numbers; each opponent gets its own contact, including in a pack.
import { CLS } from './materials.mjs';

function ease(t, a, b) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}

export function defenceTrack(hero, start) {
  return { guard: hero?.clip === 'guard' && hero.fx === 'shield', parry: !!hero?.parry, start, blows: [] };
}

export function receive(track, one, at) {
  if (one.missed || ['heal', 'aura', 'smoke'].includes(one.fx)) return false;
  if (!(one.dealt > 0 || (track.guard && one.dealt === 0))) return false;
  track.blows.push({ at, damage: one.dealt, heavy: one.fx === 'burst' || one.fx === 'spikes' });
  return true;
}

// A bite reaches the raised guard earlier in space than an unprotected chest.
// Peak at the instant of contact, not halfway through the strike.
export function approach(t, land, end, distance, ahead, guarded, rankOffset = 0) {
  // Cap the lunge itself, not the extra ground from the second rank.
  const reach = Math.max(1.3, Math.min(2.35 + rankOffset, distance - (ahead || .65) - (guarded ? 1.13 : .55)));
  return reach * ease(t, .035, land) * (1 - ease(t, land, end));
}

// Lean from the boots, not the waist of the model alone: cloak, weapon and
// shadow use the same matrix. A small vertical compression settles the stance.
function lean(angle, sink) {
  const c = Math.cos(angle), s = Math.sin(angle);
  return [1, 0, 0, 0, c * (1 - sink), s, 0, -s, c];
}

export function defencePose(track, now) {
  if (!track || now < track.start) return null;
  const { start, guard, parry, blows } = track;
  let i = blows.length - 1;
  while (i >= 0 && blows[i].at > now) i--;
  const last = blows[i], age = last ? now - last.at : Infinity;
  if (guard) {
    // Hold through the last incoming blow, but do not wait for an enemy
    // that is healing, stunned or absent.
    const release = blows.length ? blows.at(-1).at + .16 : start + .43;
    if (now >= release + .31) return null;
    const ready = ease(now, start, start + .23), lower = ease(now, release, release + .31);
    const brace = ready * (1 - lower);
    const press = ease(age, 0, .055) * (1 - ease(age, .055, .18));
    const answer = parry ? ease(age, .06, .18) * (1 - ease(age, .18, .40)) : 0;
    const frame = 3 * ready + 2 * ease(now, start + .23, release) + 3 * lower;
    return { clip: 'guard', clipTime: frame / 18, rest: 1 - ease(now, start, start + .1) + ease(now, release + .12, release + .31),
      dx: .055 * brace - .105 * press + .16 * answer,
      turn: lean(.085 * brace - .065 * press + .115 * answer, .047 * brace + .034 * press),
      yaw: -.17 * brace + .10 * press - .22 * answer, brace, age, parry,
      flash: last?.damage ? .18 * (1 - ease(age, 0, .12)) : 0 };
  }
  if (!last) return null;
  // A second hit cannot erase the first one or snap the body upright.
  const end = Math.min(last.heavy ? .56 : .49, (blows[i + 1]?.at ?? Infinity) - last.at);
  if (age >= end) return null;
  const peak = Math.min(.09, end * .25), recover = ease(age, peak + .025, end);
  const drive = ease(age, 0, peak), force = drive * (1 - recover);
  return { clip: 'hurt', clipTime: (3 * drive + 5 * recover) / 18,
    rest: 1 - ease(age, 0, peak * .55) + ease(age, end * .64, end),
    dx: -(last.heavy ? .36 : .235) * force, yaw: -.15 * force,
    turn: lean(-(last.heavy ? .105 : .055) * force, .035 * force),
    age, brace: 0, flash: .50 * (1 - ease(age, 0, .22)) };
}

// Thin ASCII strokes in front of the weapon, never a solid shell over the face.
export function defenceFx(pose, seat) {
  const parts = [], { brace, age, parry } = pose, block = pose.clip === 'guard';
  const white = [1, .95, .76], blue = [.42, .82, 1], gold = [1, .64, .22];
  const stroke = (x, y, angle, length, width, color) => {
    const c = Math.cos(angle), s = Math.sin(angle);
    parts.push({ model: 'block', id: 2090, x, y, z: seat.z + .56, yaw: 0, radius: 3,
      clip: 'idle', clipTime: 0, cls: CLS.EMISSIVE, tint: [...color, 1],
      scale: [length, width, .055], turn: [c, s, 0, -s, c, 0, 0, 0, 1] });
  };
  const x = seat.x + (block ? 1.13 : .42) + pose.dx, y = 1.45;
  if (brace > .1) {
    for (let i = -6; i <= 6; i++) {
      const a = i * .13, r = 1.29 * brace;
      stroke(x + (Math.cos(a) - 1) * r, y + Math.sin(a) * r, Math.PI / 2 + a,
        .165 * brace, (.068 - .005 * Math.abs(i)) * brace, Math.abs(i) === 6 ? white : blue);
    }
  }
  if (age < .19) {
    const k = age / .19, reach = .08 + .59 * (1 - (1 - k) ** 2);
    for (let i = 0; i < 7; i++) {
      const a = i * Math.PI * 2 / 7 + .26, radius = reach * (i % 2 ? 1 : .68);
      stroke(x + Math.cos(a) * radius, y + Math.sin(a) * radius - .12 * k * k, a,
        (parry ? .32 : .22) * (1 - k), .075 * (1 - k), i % 2 ? white : block && !parry ? blue : gold);
    }
  }
  return parts;
}
