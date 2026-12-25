import { smooth } from './creature-motion.mjs';
import { kit } from './fauna.mjs';
import { CLS } from './materials.mjs';

export const fieldKinds = new Set(['camp','chest','herb','device','lever','brazier']);
export function fieldPose(kind, t) {
  if (!fieldKinds.has(kind) || t < 0) return null;
  const camp = kind === 'camp', end = kind === 'herb' ? 1.24 : 1.68;
  if (!camp && t >= end) return null;
  const u = t / end;
  const stow = smooth(u, 0, .22) * (1 - smooth(u, .78, 1));
  const reach = smooth(u, .22, .46) * (1 - smooth(u, .57, .78));
  const pull = smooth(u, .46, .59);
  // Settle uses fractional frame indices. During a reach, blend between
  // stowed and a chosen pose, not through poses belonging to other actions.
  const target = camp ? 7.5 + .46 * Math.sin(t * 2.4) : kind === 'herb' ? 4 :
    kind === 'chest' ? 3 + .48 * (1 - pull) : 5 + pull;
  const blend = camp ? smooth(t, .37, 1.12) : reach;
  return { clip: 'settle', clipTime: blend ? target : stow * 2, once: true,
    fieldBlend: blend ? 1 - blend : 0, rest: blend ? 0 : 1 - stow, idleTime: t,
    pull, yaw: .13 * stow - .22 * blend };
}

// A hinged lid and brass bands. The hinge stays on the rear edge through
// the full lift. This chest is only a prop in the replay, never a loot source.
export function openChest(pull) {
  const k = kit(), a = pull * 1.21, c = Math.cos(a), s = Math.sin(a);
  k.lump([0,.24,0], [.79,.48,.83], '#834724', 1, CLS.WOOD, 'block');
  k.lump([0,.482,0], [.72,.025,.71], '#2d1719', 1, CLS.WOOD, 'block');
  for (const z of [-.29,.29]) k.lump([0,.25,z], [.82,.5,.066], '#dc9b45', 1, CLS.METAL, 'block');
  for (const [z,w,h,tint] of [[0,.84,.145,'#a96332'],[-.29,.068,.165,'#edb552'],[.29,.068,.165,'#edb552']])
    k.limb([.39,.51,z], [.39-.81*c,.51+.81*s,z], [h,w], tint, 1, CLS.WOOD, 'block', [s,c,0]);
  for (const z of [-.16,0,.16]) k.lump([-.06,.48 + pull * .066,z], [.2,.11,.16], '#ffc75b', 1, CLS.EMISSIVE);
  return k.parts;
}

export function leverParts(pull) {
  const k = kit(), hinge = [0,.28,0], a = -.31 + pull * 1.34;
  const knob = [-Math.sin(a) * .92, .28 + Math.cos(a) * .92, 0];
  k.lump([0,.15,0], [.68,.3,.64], '#776660', 1, CLS.STONE, 'block');
  k.limb(hinge, knob, .117, '#b69562', 1, CLS.METAL, 'tube');
  k.eye(knob, .235, pull > .9 ? '#85ecaa' : '#ffa233');
  return k.parts;
}
