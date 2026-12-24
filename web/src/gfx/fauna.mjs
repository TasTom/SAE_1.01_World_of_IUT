// The living beasts. Each one is drawn anew at every instant from its pose, so that legs
// bend, wings beat and tails lash: a list of simple solids set between two points.
// Everything is written for a height of about one, facing south (+z).
// pose: { t: seconds, hit: -0.4 (gathering) to 1 (the blow lands), hurt: 0 to 1 }
import { CLS } from './materials.mjs';

const { CLOTH, METAL, CRYSTAL, EMISSIVE, WOOD, SOIL, GRASS, SNOW, STONE } = CLS;
const memo = new Map();
export const shade = (hex, v = 1) => {
  const key = hex + v; let c = memo.get(key);
  if (!c) { if (memo.size > 4000) memo.clear(); c = [...[1, 3, 5].map(i => Math.min(1, parseInt(hex.slice(i, i + 2), 16) / 255 * v)), 1]; memo.set(key, c); }
  return c;
};
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = v => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** The turn that lays the height of a solid along `up`, its width toward `wide`. */
export function turnTo(up, wide = [1, 0, 0]) {
  const y = unit(up); let x = sub(wide, y.map(v => v * dot(wide, y))); if (Math.hypot(...x) < 0.05) x = cross(y, [0, 0, 1]); if (Math.hypot(...x) < 0.05) x = [1, 0, 0];
  x = unit(x); return [...x, ...y, ...cross(x, y)];
}
const sin = Math.sin, cos = Math.cos, PI = Math.PI;

export function kit() {
  const parts = [], add = (model, [dx, y, dz], scale, tint, cls, more) => { const piece = { model, dx, y, dz, scale, tint, cls, ...more }; parts.push(piece); return piece; };
  return {
    parts,
    // A round mass, by its middle.
    lump: (at, size, hex, v = 1, cls = CLOTH, model = 'ball') => add(model, [at[0], at[1] - size[1] / 2, at[2]], size, shade(hex, v), cls),
    // A solid from one point to another: bones, horns, blades.
    limb: (a, b, wide, hex, v = 1, cls = CLOTH, model = 'taper', wideTo) => { const d = sub(b, a), w = Array.isArray(wide) ? wide : [wide, wide]; return add(model, a, [w[0], Math.hypot(...d), w[1]], shade(hex, v), cls, { turn: turnTo(d, wideTo) }); },
    // An eye, or anything that shines by itself.
    eye: (at, size, hex, v = 1) => add('ball', [at[0], at[1] - size / 2, at[2]], [size, size, size * 0.8], shade(hex, v), EMISSIVE, { flat: true }),
    fire: (at, size, hex, v = 1, sway = 0.1) => add('flame', at, size, shade(hex, v), EMISSIVE, { flat: true, sway }),
    add, tint: shade,
  };
}
// A limb of several bones, thinner and thinner.
export const chain = (k, points, from, to, hex, v = 1, cls = CLOTH) => points.slice(1).forEach((p, i) => k.limb(points[i], p, from + (to - from) * i / (points.length - 1), hex, v * (i % 2 ? 1.1 : 0.94), cls));
export const both = f => { f(-1); f(1); };
export const clampHit = p => Math.max(0, p.hit || 0);

// --- Four legs --------------------------------------------------------------------
export function beast(pose, o) {
  const k = kit(), { t = 0 } = pose, hit = pose.hit || 0, hot = clampHit(pose);
  const { coat, dark = coat, pale = coat, eye = '#ffd860', hip = 0.52, long = 0.34, chest = [0.36, 0.4, 0.46], rump = [0.3, 0.34, 0.42], leg = 0.1, head = [0.25, 0.23, 0.27], snout = [0.13, 0.12, 0.2], neck = 0.2, reach = 0.26, spread = 0.13, cls = CLOTH, sprawl = 0 } = o;
  const breath = sin(t * 1.9) * 0.008, z0 = hot * 0.1 - Math.min(0, hit) * -0.12;
  const C = [0, hip + breath + (chest[1] - 0.36) * 0.3, long * 0.6 + z0], R = [0, hip + breath * 0.5, -long * 0.72 + z0 * 0.5];
  k.lump(C, chest, coat, 1, cls); k.lump(R, rump, coat, 0.86, cls); k.limb([0, R[1], R[2]], [0, C[1], C[2]], [rump[0] * 0.86, rump[1] * 0.86], coat, 0.92, cls, 'tube');
  k.lump([0, C[1] - chest[1] * 0.3, C[2] + 0.03], [chest[0] * 0.7, chest[1] * 0.5, chest[2] * 0.8], pale, 1.05, cls);
  both(s => {
    // Front: shoulder, elbow, paw. Back: hip, knee, hock, paw.
    const out = s * (spread + sprawl), fz = C[2] + 0.06, bz = R[2] - 0.03, lift = s > 0 ? hot * 0.16 : 0;
    chain(k, [[s * spread * 0.9, C[1] - 0.03, fz], [out, hip * 0.5 + sprawl * 0.4 + lift, fz - 0.05 + lift * 0.5], [out * 1.04, 0.05 + lift, fz + 0.02 + lift]], leg * 1.25, leg * 0.8, coat, 0.8, cls);
    k.lump([out * 1.04, 0.035 + lift, fz + 0.05 + lift], [leg * 1.25, 0.07, leg * 1.7], dark, 0.75, cls);
    chain(k, [[s * spread * 0.9, R[1] + 0.02, bz], [out, hip * 0.55 + sprawl * 0.4, bz + 0.09], [out, hip * 0.26, bz - 0.07], [out * 1.04, 0.04, bz - 0.01]], leg * 1.6, leg * 0.75, coat, 0.72, cls);
    k.lump([out * 1.04, 0.035, bz + 0.03], [leg * 1.2, 0.07, leg * 1.6], dark, 0.7, cls);
    if (o.claws) for (const c of [-1, 0, 1]) k.limb([out * 1.04 + c * 0.04, 0.05 + lift, fz + 0.07 + lift], [out * 1.1 + c * 0.07, 0.01 + lift, fz + 0.07 + o.claws + lift], 0.045, o.clawTone || '#e8dcc0', 1, SNOW, 'cone');
  });
  // Neck, head, a jaw that opens on the blow.
  const nod = sin(t * 1.1) * 0.012, H = [sin(t * 0.7) * 0.015, C[1] + neck + nod - hot * 0.05 + (hit < 0 ? 0.05 : 0), C[2] + chest[2] * 0.3 + reach + hot * 0.12], jaw = 0.02 + hot * 0.09;
  k.limb([0, C[1] + 0.04, C[2] + 0.06], [H[0], H[1] - 0.02, H[2] - 0.05], [head[0] * 0.95, head[1] * 1.15], coat, 1, cls, 'tube');
  k.lump(H, head, coat, 1.12, cls);
  const S = [H[0], H[1] - head[1] * 0.14, H[2] + head[2] * 0.3], tip = [H[0], S[1] - 0.02, S[2] + snout[2]];
  k.limb([S[0], S[1] + 0.02, S[2]], [tip[0], tip[1] + 0.025, tip[2]], [snout[0], snout[1]], pale, 1, cls); k.limb([S[0], S[1] - 0.05, S[2]], [tip[0], tip[1] - 0.04 - jaw, tip[2] - 0.03], [snout[0] * 0.85, snout[1] * 0.5], dark, 0.8, cls);
  k.lump([tip[0], tip[1] + 0.035, tip[2]], [snout[0] * 0.6, 0.05, 0.05], o.nose || '#181418', 1, CRYSTAL);
  if (!o.toothless) both(s => { k.limb([tip[0] + s * snout[0] * 0.3, tip[1], tip[2] - 0.03], [tip[0] + s * snout[0] * 0.3, tip[1] - 0.07, tip[2] - 0.03], 0.03, '#f4ecd8', 1, SNOW, 'cone'); });
  if (eye) both(s => k.eye([H[0] + s * head[0] * 0.27, H[1] + head[1] * 0.17, H[2] + head[2] * 0.4], 0.05, eye));
  o.more?.(k, { H, C, R, tip, t, hot, head, chest });
  if (o.ears) both(s => { const twitch = sin(t * 0.9 + s) > 0.96 ? 0.02 : 0; o.ears === 'drop' ? k.limb([H[0] + s * head[0] * 0.42, H[1] + head[1] * 0.32, H[2] - 0.02], [H[0] + s * head[0] * 0.66, H[1] - head[1] * 0.5, H[2] + 0.02], [0.1, 0.04], dark, 0.9, cls, 'tube') : k.limb([H[0] + s * head[0] * 0.3, H[1] + head[1] * 0.3, H[2] - 0.03], [H[0] + s * (head[0] * 0.42 + twitch), H[1] + head[1] * 0.3 + o.ears, H[2] - 0.06], [0.09, 0.05], dark, 1, cls, 'cone'); });
  if (o.tail) { const w = sin(t * 2.1) * 0.06, [len, up, thick] = o.tail; chain(k, [0, 1, 2, 3].map(i => [w * i * i / 3, R[1] + 0.06 + up * i / 3 - (i === 3 ? 0.02 : 0), R[2] - rump[2] * 0.4 - len * i / 3]), thick * 0.8, thick, coat, 0.95, cls); k.limb([w * 3, R[1] + 0.04 + up, R[2] - rump[2] * 0.4 - len], [w * 4, R[1] + 0.02 + up * 1.15, R[2] - rump[2] * 0.4 - len * 1.35], thick, o.tailTip || pale, 1, cls, 'cone'); }
  return k.parts;
}
export const spine = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1), i));

// --- Wings --------------------------------------------------------------------------
// One wing in two sails: `a` how high the arm is raised, `fold` how the hand follows.
function wing(k, side, root, span, chord, a, hex, cls = CLOTH, model = 'web', bone = hex, tone = 1.18) {
  const elbow = [root[0] + side * cos(a) * span * 0.46, root[1] + sin(a) * span * 0.46, root[2] + span * 0.04], b = a * 0.45 - 0.22, tip = [elbow[0] + side * cos(b) * span * 0.56, elbow[1] + sin(b) * span * 0.56, elbow[2] - span * 0.1];
  k.limb(root, elbow, [chord, 0.03], hex, 1, cls, model === 'web' ? 'sail' : 'vane', [0, 0, 1]); k.limb(elbow, tip, [chord * 1.02, 0.03], hex, tone, cls, model, [0, 0, 1]);
  k.limb(root, elbow, 0.05 * Math.max(0.6, span), bone, 0.8, cls); k.limb(elbow, tip, 0.04 * Math.max(0.6, span), bone, 0.9, cls);
  return tip;
}

export function bird(pose, o) {
  const k = kit(), { t = 0 } = pose, hot = clampHit(pose), { coat, pale = coat, beak = '#d8a040', eye = '#ffe070', span = 0.72, bald } = o, beat = sin(t * (o.pace || 5)), y = 0.5 - beat * 0.025, z = hot * 0.14;
  k.limb([0, y + 0.03, -0.2 + z], [0, y + 0.1, 0.17 + z], [0.27, 0.27], coat, 0.95, SOIL, 'ball'); k.lump([0, y + 0.02, 0.02 + z], [0.3, 0.28, 0.42], coat, 0.9, SOIL); k.lump([0, y + 0.0, 0.1 + z], [0.22, 0.22, 0.24], pale, 1.1, SOIL);
  const H = [0, y + 0.27 - hot * 0.1, 0.3 + z * 1.6];
  if (bald) { chain(k, [[0, y + 0.1, 0.14 + z], [0, y + 0.18, 0.27 + z], [H[0], H[1] - 0.03, H[2]]], 0.1, 0.08, bald, 1); k.lump([0, y + 0.13, 0.15 + z], [0.25, 0.13, 0.2], '#f0e8dc', 1, SNOW); } else k.limb([0, y + 0.1, 0.12 + z], [H[0], H[1] - 0.02, H[2] - 0.03], 0.16, coat, 1, SOIL, 'tube');
  k.lump(H, [0.17, 0.16, 0.19], bald || coat, 1.15, SOIL); k.limb([0, H[1] + 0.0, H[2] + 0.07], [0, H[1] - 0.035, H[2] + 0.25], [0.075, 0.08], beak, 1.1, SNOW, 'cone'); k.limb([0, H[1] - 0.045, H[2] + 0.06], [0, H[1] - 0.06 - hot * 0.07, H[2] + 0.2], [0.05, 0.04], beak, 0.8, SNOW, 'cone');
  both(s => { k.eye([s * 0.065, H[1] + 0.03, H[2] + 0.065], 0.045, eye); wing(k, s, [s * 0.1, y + 0.09, 0.02 + z], span, 0.34, 0.28 + beat * 0.5 - hot * 0.3, coat, SOIL, 'vane', coat, 0.62); chain(k, [[s * 0.07, y - 0.1, -0.02 + z], [s * 0.09, y - 0.22, 0.03 + z + hot * 0.12]], 0.05, 0.04, beak, 0.9); for (const c of [-1, 0, 1]) k.limb([s * 0.09, y - 0.22, 0.03 + z + hot * 0.12], [s * 0.09 + c * 0.04, y - 0.28, 0.09 + z + hot * 0.16], 0.03, beak, 1, SNOW, 'cone'); });
  for (const s of [-1, 0, 1]) k.limb([0, y + 0.03, -0.18 + z], [s * 0.12, y + 0.0 + beat * 0.02, -0.46 + z], [0.12, 0.03], coat, 0.8 + (s ? 0 : 0.25), SOIL, 'tube', [1, 0, 0]);
  o.more?.(k, { H, y, z, t });
  return k.parts;
}

// --- Legs in number -----------------------------------------------------------------
export function legs(k, side, i, root, foot, high, w, hex, t, cls) {
  // One foot at a time feels the ground, slowly.
  const feel = Math.max(0, sin(t * 1.3 + i * 1.9 + side)) ** 6 * 0.05, knee = [(root[0] + foot[0]) * 0.56, high, (root[2] + foot[2]) * 0.52];
  k.limb(root, knee, w * 1.25, hex, 0.85, cls); k.limb(knee, [foot[0], foot[1] + feel, foot[2]], w, hex, 1.08, cls, 'cone');
}
function claw(k, side, at, size, open, hex, cls, dir = [0, 0.1, 1]) {
  k.lump(at, [size * 0.8, size * 0.62, size], hex, 1.05, cls);
  const d = unit([dir[0] * side, dir[1], dir[2]]), end = q => [at[0] + d[0] * size * 1.25 + side * q * size, at[1] + d[1] * size * 1.25, at[2] + d[2] * size * 1.25];
  k.limb([at[0] + side * size * 0.22, at[1], at[2] + size * 0.25], end(0.28 + open), size * 0.42, hex, 1.25, cls, 'cone'); k.limb([at[0] - side * size * 0.2, at[1], at[2] + size * 0.25], end(-0.1 - open), size * 0.34, hex, 1.12, cls, 'cone');
}

const WALKERS = {
  wolf: (skin, glow, p, o) => beast(p, { coat: skin, dark: o.dark || '#2c262c', pale: o.pale || '#a89c94', eye: glow, ears: 0.13, tail: [0.24, -0.2, 0.12], more: (k, { C, R, t, H }) => {
    // The ruff that makes a wolf of a dog.
    k.limb([0, C[1] + 0.02, C[2] - 0.06], [0, H[1] + 0.02, H[2] - 0.08], [0.33, 0.34], skin, 0.78, CLOTH, 'ball');
    for (const x of spine(5, a => a)) k.limb([0, C[1] + 0.13 - x * 0.05, C[2] - x * 0.42], [0, C[1] + 0.24 - x * 0.07, C[2] - 0.07 - x * 0.42], [0.09, 0.07], o.mane || o.dark || '#2c262c', 1, o.maneCls ?? CLOTH, 'cone');
    if (o.briar) for (const [i, a] of [0, 1, 2, 3, 4, 5].entries()) { const z = C[2] - 0.02 - a * 0.085, y = C[1] + 0.17 - a * 0.012, s = i % 2 ? 1 : -1; k.limb([s * 0.02, y, z], [s * 0.15, y - 0.03, z - 0.09], 0.035, '#5c7a34', 1, GRASS); k.limb([s * 0.1, y, z - 0.05], [s * 0.15, y + 0.09, z - 0.05], 0.035, '#8fae50', 1, GRASS, 'cone'); }
    if (o.ice) for (const [x, y, z, h] of [[0, 0.16, 0, 0.26], [0.09, 0.13, -0.1, 0.2], [-0.09, 0.13, -0.08, 0.22], [0.03, 0.1, -0.24, 0.2], [-0.05, 0.1, -0.33, 0.15]]) k.limb([x, C[1] + y - 0.04, C[2] + z], [x * 1.8, C[1] + y + h - 0.04, C[2] + z - 0.1], 0.085, '#a8dcff', 1.2, CRYSTAL, 'crystal');
    if (o.slag) { for (const [i, z] of [0.1, -0.05, -0.2, -0.35].entries()) { k.fire([i % 2 * 0.05 - 0.02, C[1] + 0.1, C[2] + z], [0.13, 0.24 - i * 0.03, 0.13], i % 2 ? '#ffb040' : '#ff6a20'); both(s => k.eye([s * 0.165, C[1] - 0.05 - (i % 2) * 0.07, C[2] + z + 0.02], 0.055, '#ff7a28')); } }
    if (o.wool) for (const [i, z] of [0.08, -0.04, -0.16, -0.28, -0.4].entries()) both(s => k.lump([s * 0.1, C[1] + 0.08 - (i % 2) * 0.03, C[2] + z], [0.19, 0.17, 0.17], skin, 1.05 + (i % 2) * 0.14, SNOW));
  }, ...o.build }),
  hound: (skin, glow, p, o) => beast(p, { coat: skin, dark: '#4a3a28', pale: '#d8c49a', eye: glow, ears: 'drop', hip: 0.58, chest: [0.28, 0.36, 0.42], rump: [0.22, 0.25, 0.36], leg: 0.075, snout: [0.11, 0.1, 0.25], tail: [0.32, 0.12, 0.05], more: (k, { C }) => { for (const [i, z] of [0.02, -0.12, -0.26].entries()) k.lump([0, C[1] + 0.13 - i * 0.02, C[2] + z], [0.17, 0.09, 0.13], i % 2 ? '#8a5a9a' : '#6a7a44', 1, GRASS); }, ...o.build }),
  boar: (skin, glow, p) => beast(p, { coat: skin, dark: '#3a241c', pale: '#a87860', eye: glow, hip: 0.46, long: 0.32, chest: [0.46, 0.52, 0.52], rump: [0.34, 0.36, 0.42], leg: 0.1, neck: 0.02, reach: 0.24, head: [0.31, 0.32, 0.34], snout: [0.17, 0.16, 0.2], nose: '#e0988a', ears: 0.11, tail: [0.12, 0.08, 0.03], toothless: true, more: (k, { C, tip }) => {
    both(s => { k.limb([s * 0.07, tip[1] - 0.02, tip[2] - 0.05], [s * 0.15, tip[1] + 0.05, tip[2] + 0.04], 0.06, '#f6ecd0', 1, SNOW, 'tube'); k.limb([s * 0.15, tip[1] + 0.05, tip[2] + 0.04], [s * 0.13, tip[1] + 0.19, tip[2] + 0.03], 0.055, '#fff6e0', 1.1, SNOW, 'cone'); });
    for (const x of spine(7, a => a)) k.limb([0, C[1] + 0.21 - x * 0.12, C[2] + 0.12 - x * 0.6], [0, C[1] + 0.37 - x * 0.14, C[2] + 0.02 - x * 0.62], [0.05, 0.1], '#2e1c18', 1.2, WOOD, 'cone');
  } }),
  mole: (skin, glow, p) => beast(p, { coat: skin, dark: '#e89aa0', pale: skin, eye: null, cls: CLOTH, hip: 0.3, long: 0.3, chest: [0.5, 0.46, 0.54], rump: [0.46, 0.42, 0.52], leg: 0.13, neck: 0.02, reach: 0.17, head: [0.33, 0.3, 0.34], snout: [0.16, 0.13, 0.2], nose: '#ff9aa8', spread: 0.2, sprawl: 0.09, claws: 0.17, clawTone: '#fff0e0', toothless: true, tail: [0.14, 0.02, 0.05], more: (k, { tip, H }) => {
    // It has no eyes, and a star for a nose.
    for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; k.limb([tip[0], tip[1] + 0.02, tip[2] + 0.01], [tip[0] + cos(a) * 0.12, tip[1] + 0.02 + sin(a) * 0.12, tip[2] + 0.05], 0.04, '#ff8a9c', 1.1, CRYSTAL, 'cone'); }
    both(s => k.limb([s * 0.06, H[1] + 0.05, H[2] + 0.13], [s * 0.12, H[1] + 0.04, H[2] + 0.13], 0.025, '#5a3a40', 1));
  } }),
  salamander: (skin, glow, p) => beast(p, { coat: skin, dark: '#3a1c18', pale: '#ffc070', eye: glow, cls: CRYSTAL, hip: 0.24, long: 0.42, chest: [0.32, 0.26, 0.5], rump: [0.3, 0.24, 0.5], leg: 0.09, neck: 0.05, reach: 0.2, head: [0.32, 0.19, 0.32], snout: [0.24, 0.1, 0.16], spread: 0.15, sprawl: 0.15, toothless: true, claws: 0.06, more: (k, { C, R, t, H }) => {
    for (const [i, x] of spine(6, a => a).entries()) k.fire([0, C[1] + 0.07, C[2] + 0.08 - x * 0.72], [0.12, 0.3 - Math.abs(x - 0.4) * 0.22, 0.14], i % 2 ? '#ffd050' : '#ff6418');
    for (const [i, z] of [0.05, -0.18, -0.42, -0.62].entries()) both(s => k.lump([s * 0.12, C[1] + 0.04, C[2] + z], [0.08, 0.06, 0.1], '#2a1214', 1 + i * 0.1, CRYSTAL));
    const tail = spine(6, (x) => [sin(t * 1.6 + x * 4) * 0.13 * x, R[1] - x * 0.13, R[2] - 0.18 - x * 0.56]); chain(k, tail, 0.18, 0.05, '#ff8a3c', 1, CRYSTAL); k.fire([tail[5][0], tail[5][1] - 0.02, tail[5][2]], [0.16, 0.28, 0.16], '#ffb040', 1, 0.16);
    both(s => k.lump([s * 0.11, H[1] + 0.08, H[2] + 0.06], [0.11, 0.1, 0.11], '#ff8a3c', 1, CRYSTAL));
  } }),
  // It eats the backbone of the dead dragon, one link a day.
  gnawer: (skin, glow, p) => beast(p, { coat: skin, dark: '#7a6450', pale: '#fff0d8', eye: glow, hip: 0.5, long: 0.4, chest: [0.4, 0.44, 0.5], rump: [0.42, 0.46, 0.5], leg: 0.11, neck: 0.04, reach: 0.24, head: [0.29, 0.27, 0.34], snout: [0.17, 0.15, 0.24], nose: '#e08a80', claws: 0.08, toothless: true, more: (k, { C, R, H, tip, t }) => {
    both(s => { k.lump([H[0] + s * 0.16, H[1] + 0.15, H[2] - 0.05], [0.18, 0.2, 0.07], '#e0a898', 1); k.limb([tip[0] + s * 0.032, tip[1] - 0.02, tip[2]], [tip[0] + s * 0.032, tip[1] - 0.17, tip[2] + 0.02], [0.06, 0.04], '#fff4c8', 1.1, SNOW, 'tube'); });
    for (const x of spine(8, a => a)) { const y = C[1] + 0.2 - x * 0.03, z = C[2] + 0.12 - x * 0.78; k.lump([0, y, z], [0.17, 0.13, 0.1], '#fff0d0', 1, SNOW); k.limb([0, y, z], [0, y + 0.24 - x * 0.1, z - 0.1], [0.05, 0.1], '#fff8e4', 1, SNOW, 'cone'); both(s => k.limb([s * 0.04, y, z], [s * 0.19, y + 0.04, z - 0.04], 0.05, '#e8d4b0', 1, SNOW, 'cone')); }
    chain(k, spine(7, x => [sin(t * 1.5 + x * 4) * 0.16 * x, R[1] - 0.05 - x * 0.3, R[2] - 0.2 - x * 0.62]), 0.09, 0.03, '#d89a88', 1);
  } }),
  // A lion that wears a king, and looks at you with somebody else's face.
  sphinx: (skin, glow, p) => beast(p, { coat: skin, dark: '#a8743c', pale: '#ffe8c0', eye: glow, hip: 0.5, long: 0.38, chest: [0.38, 0.44, 0.48], rump: [0.34, 0.38, 0.46], leg: 0.12, neck: 0.3, reach: 0.12, head: [0.27, 0.32, 0.26], snout: [0.07, 0.09, 0.05], nose: '#e8b880', toothless: true, claws: 0.06, tail: [0.3, 0.16, 0.05], tailTip: '#7a4a28', more: (k, { C, H, t, hot }) => {
    k.lump([H[0], H[1] + 0.05, H[2] - 0.05], [0.37, 0.36, 0.3], '#2f6ac0', 1, METAL); both(s => { for (let i = 0; i < 4; i++) k.lump([H[0] + s * (0.19 + i * 0.012), H[1] - 0.02 - i * 0.085, H[2] - 0.0], [0.13, 0.09, 0.17], i % 2 ? '#2f6ac0' : '#ffd860', 1, METAL); }); k.limb([H[0], H[1] + 0.15, H[2] + 0.09], [H[0], H[1] + 0.32, H[2] + 0.14], 0.08, '#ffd860', 1.1, METAL, 'cone'); k.limb([H[0], H[1] - 0.12, H[2] + 0.1], [H[0], H[1] - 0.27, H[2] + 0.13], 0.07, '#ffd860', 0.9, METAL, 'tube');
    both(s => wing(k, s, [s * 0.15, C[1] + 0.13, C[2] - 0.1], 0.66, 0.42, 0.85 + sin(t * 1.3) * 0.08 - hot * 0.45, '#e8f4ff', CRYSTAL, 'vane', '#ffd860'));
    for (let i = 0; i < 7; i++) { const a = t * 0.35 + i * 0.898, r = 0.72, y = 0.5 + (i % 3) * 0.16; k.limb([cos(a) * r, y, sin(a) * r], [cos(a) * r, y + 0.26, sin(a) * r], [0.17, 0.03], '#d8a850', 1, METAL, 'block', [-sin(a), 0, cos(a)]); k.limb([cos(a) * r * 1.03, y + 0.03, sin(a) * r * 1.03], [cos(a) * r * 1.03, y + 0.23, sin(a) * r * 1.03], [0.12, 0.03], '#c8f4ff', i % 2 ? 1 : 0.8, EMISSIVE, 'block', [-sin(a), 0, cos(a)]).flat = true; }
  } }),
  // Roots for legs, a trap for a head: it was a hedge.
  bramble: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hot = clampHit(p), open = 0.16 + hot * 0.22 + sin(t * 1.5) * 0.015;
    both(s => { chain(k, [[s * 0.1, 0.34, 0.12], [s * 0.3, 0.42, 0.2], [s * 0.34, 0.16, 0.26], [s * 0.42, 0, 0.36]], 0.1, 0.05, '#5a4028', 1, WOOD); chain(k, [[s * 0.1, 0.34, -0.14], [s * 0.32, 0.4, -0.24], [s * 0.36, 0.16, -0.32], [s * 0.44, 0, -0.42]], 0.1, 0.05, '#5a4028', 0.85, WOOD); });
    k.lump([0, 0.38, -0.04], [0.42, 0.36, 0.56], skin, 0.7, GRASS); k.lump([0, 0.42, 0.06], [0.3, 0.28, 0.34], skin, 0.95, GRASS);
    for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 0.17, x = cos(a) * r, z = -0.06 + sin(a) * 0.22; k.limb([x, 0.46, z], [x * 1.9, 0.62 + (i % 3) * 0.05, z * 1.5], 0.045, i % 3 ? '#c8d878' : '#8a5a40', 1, WOOD, 'cone'); }
    const n = [0, 0.62, 0.24 + hot * 0.14]; chain(k, [[0, 0.44, 0.12], [0.04, 0.58, 0.1], n], 0.12, 0.09, '#6a8a3a', 1, GRASS);
    for (const s of [1, -1]) { const tip = [0, n[1] + s * open + 0.06, n[2] + 0.36]; k.limb(n, tip, [0.34, 0.1], s > 0 ? skin : '#8a3a48', 1.2, GRASS, 'ball'); for (let i = -2; i <= 2; i++) k.limb([i * 0.065, tip[1] - s * 0.01, tip[2] - 0.06 - Math.abs(i) * 0.05], [i * 0.07, tip[1] - s * 0.11, tip[2] - 0.02 - Math.abs(i) * 0.05], 0.035, '#fff0c8', 1, SNOW, 'cone'); }
    k.lump([0, n[1] + 0.02, n[2] + 0.12], [0.2, 0.12, 0.2], '#d8405a', 1, SOIL); both(s => k.eye([s * 0.12, n[1] + open * 0.75 + 0.08, n[2] + 0.12], 0.055, glow)); return k.parts; },
  spider: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hot = clampHit(p), y = 0.36 + sin(t * 1.6) * 0.012 + hot * 0.06, z = hot * 0.12;
    k.lump([0, y + 0.14, -0.34], [0.56, 0.5, 0.6], skin, 0.85, SOIL); k.lump([0, y + 0.22, -0.36], [0.32, 0.36, 0.42], skin, 1.25, SOIL); k.lump([0, y, 0.08 + z], [0.34, 0.24, 0.36], skin, 1.1, SOIL); k.limb([0, y + 0.06, -0.12], [0, y, 0.05 + z], 0.14, skin, 0.7, SOIL, 'tube');
    both(s => { for (let i = 0; i < 4; i++) { const a = 0.95 - i * 0.62, raise = i === 0 ? hot : 0; legs(k, s, i, [s * 0.12, y, 0.14 - i * 0.07 + z], [s * (0.56 + (i % 3 ? 0.1 : 0)), raise * 0.5, sin(a) * 0.62 + raise * 0.12], 0.66 + (i % 2) * 0.05 + raise * 0.2, 0.055, skin, t, SOIL); }
      k.limb([s * 0.06, y - 0.06, 0.23 + z], [s * 0.05, y - 0.2 - hot * 0.05, 0.3 + z], 0.06, '#f0dcb8', 1, SNOW, 'cone'); for (const [x, up, w] of [[0.05, 0.05, 0.06], [0.11, 0.08, 0.042], [0.05, 0.12, 0.036]]) k.eye([s * x, y + up, 0.24 + z - up * 0.5], w, glow); });
    for (const [x, zz, h] of [[0, -0.3, 0.3], [0.13, -0.42, 0.22], [-0.14, -0.38, 0.24], [0.06, -0.54, 0.18], [-0.05, -0.18, 0.16]]) k.limb([x, y + 0.32, zz], [x * 1.9, y + 0.32 + h, zz - 0.06], 0.1, '#e88a48', 1.1, METAL, 'crystal'); return k.parts; },
  scorpion: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), y = 0.2 + sin(t * 1.7) * 0.008;
    for (let i = 0; i < 5; i++) k.lump([0, y, 0.2 - i * 0.12], [0.36 - Math.abs(i - 1.5) * 0.035, 0.19, 0.17], skin, i % 2 ? 1.15 : 0.85, CRYSTAL);
    both(s => { for (let i = 0; i < 3; i++) legs(k, s, i, [s * 0.14, y, 0.12 - i * 0.15], [s * 0.48, 0, 0.2 - i * 0.26], 0.36, 0.05, skin, t, CRYSTAL); const grab = [s * (0.42 - hot * 0.1), 0.26 + hot * 0.06, 0.52 + hot * 0.16]; k.limb([s * 0.13, y + 0.02, 0.24], [s * 0.4, 0.32, 0.3], 0.08, skin, 0.9, CRYSTAL); k.limb([s * 0.4, 0.32, 0.3], grab, 0.08, skin, 1.05, CRYSTAL); claw(k, s, grab, 0.19, 0.12 + Math.max(0, sin(t * 1.2 + s)) * 0.08 - hot * 0.1, skin, CRYSTAL); k.eye([s * 0.06, y + 0.09, 0.27], 0.05, glow); });
    // The tail arches over the back; on the blow it comes down in front.
    const tail = spine(7, x => { const a = -0.2 + x * (2.5 + hot * 0.9 - Math.min(0, hit) * -0.9) + sin(t * 1.3) * 0.05, r = 0.44; return [sin(t * 0.8) * 0.04 * x, y + 0.02 + (1 - cos(a)) * r * 0.98, -0.34 - sin(a) * r * 0.66 + x * x * (0.6 + hot * 0.42)]; });
    tail.slice(1).forEach((q, i) => { k.limb(tail[i], q, 0.13 - i * 0.009, skin, i % 2 ? 1.2 : 0.95, CRYSTAL, 'tube'); }); const e = tail[6]; k.lump(e, [0.16, 0.15, 0.16], skin, 1.3, CRYSTAL); k.limb(e, [e[0], e[1] - 0.05 - hot * 0.08, e[2] + 0.2], 0.09, glow, 1.1, EMISSIVE, 'cone'); return k.parts; },
  wreckcrab: (skin, glow, p, o) => { const k = kit(), { t = 0 } = p, hot = clampHit(p), y = 0.34 + sin(t * 1.5) * 0.012;
    k.lump([0, y, 0], [0.92, 0.36, 0.64], skin, 1, CRYSTAL); k.lump([0, y + 0.09, -0.03], [0.68, 0.28, 0.48], skin, 1.28, CRYSTAL); k.lump([0, y - 0.09, 0.09], [0.66, 0.2, 0.5], '#e8c8a8', 0.9, CRYSTAL);
    both(s => { for (let i = 0; i < 3; i++) legs(k, s, i, [s * 0.36, y - 0.02, 0.08 - i * 0.14], [s * (0.72 - i * 0.03), 0, 0.14 - i * 0.24], 0.44, 0.07, skin, t, CRYSTAL);
      const big = s > 0 ? 0.34 : 0.24, up = 0.42 + sin(t * 1.1 + s) * 0.02 + hot * 0.12, g = [s * (0.52 - hot * 0.2), up, 0.42 + hot * 0.18]; k.limb([s * 0.36, y, 0.2], [s * 0.62, y + 0.06, 0.28], 0.11, skin, 0.9, CRYSTAL); k.limb([s * 0.62, y + 0.06, 0.28], g, 0.1, skin, 1, CRYSTAL); claw(k, s, g, big, 0.1 + Math.max(0, sin(t * 0.9 + s * 2)) * 0.1 - hot * 0.08, skin, CRYSTAL, [-0.25, 0.75, 0.7]);
      k.limb([s * 0.11, y + 0.1, 0.25], [s * 0.13, y + 0.27, 0.31], 0.045, skin, 1.1, CRYSTAL); k.eye([s * 0.13, y + 0.29, 0.31], 0.085, glow); });
    const top = y + 0.2;
    if (o.back === 'pearl') { k.lump([0, top + 0.06, -0.05], [0.44, 0.14, 0.38], '#f0d0d8', 1, CRYSTAL); k.lump([0, top + 0.18, -0.03], [0.24, 0.24, 0.24], '#fff4ff', 1.1, CRYSTAL); }
    else if (o.back === 'shell') spine(4, x => k.lump([0, top + 0.02 + x * 0.2, -0.06 - x * 0.03], [0.52 - x * 0.34, 0.2, 0.46 - x * 0.3], x * 3 % 2 < 1 ? '#7a9a70' : '#c8b878', 1, CRYSTAL));
    else if (o.back === 'chapel') { // It wears a chapel, and thinks it is the other way round.
      const wall = '#d8c8b8', roof = '#8a5a88'; k.limb([0, top - 0.04, -0.06], [0, top + 0.2, -0.06], [0.4, 0.36], wall, 1, STONE, 'block'); both(s => { k.limb([s * 0.24, top + 0.19, -0.06], [0, top + 0.4, -0.06], [0.07, 0.42], roof, 1 + s * 0.12, STONE, 'block', [1, s, 0]); k.lump([s * 0.21, top + 0.08, 0.02], [0.03, 0.13, 0.08], glow, 1, EMISSIVE); }); k.limb([0, top - 0.03, 0.125], [0, top + 0.1, 0.125], [0.13, 0.03], '#5a3424', 1, WOOD, 'block'); k.lump([0, top + 0.24, 0.125], [0.12, 0.12, 0.04], glow, 1, EMISSIVE);
      k.limb([0, top + 0.3, -0.12], [0, top + 0.52, -0.12], [0.16, 0.16], wall, 1.1, STONE, 'block'); k.limb([0, top + 0.52, -0.12], [0, top + 0.76, -0.12], 0.24, roof, 1.1, STONE, 'cone'); const b = sin(t * 1.7) * 0.03; k.limb([b, top + 0.39, -0.03], [b * 0.3, top + 0.48, -0.03], 0.1, '#ffd870', 1, METAL, 'cone'); }
    else if (o.back === 'moor') { // Bollard, coils and a chain: whole islands are tied to it.
      k.limb([0, top - 0.04, -0.06], [0, top + 0.3, -0.06], 0.24, '#6a4a34', 1, WOOD, 'tube'); k.limb([0, top + 0.28, -0.06], [0, top + 0.36, -0.06], 0.32, '#4a4a58', 1.1, METAL, 'tube'); for (const [i, y] of [0.03, 0.09, 0.15, 0.21].entries()) for (let j = 0; j < 8; j++) { const a = j / 8 * PI * 2, b = (j + 1) / 8 * PI * 2, r = 0.19 - i * 0.012; k.limb([cos(a) * r, top + y, -0.06 + sin(a) * r], [cos(b) * r, top + y + 0.01, -0.06 + sin(b) * r], 0.065, '#d8b878', i % 2 ? 0.85 : 1.1, CLOTH, 'tube'); }
      const w = sin(t * 1.2) * 0.03, an = [0.42 + w, top - 0.12, 0.1]; chain(k, [[0.12, top + 0.2, -0.02], [0.3, top + 0.14, 0.06], [an[0], an[1] + 0.08, an[2]]], 0.05, 0.05, '#d8b878', 1, CLOTH); k.limb([an[0], an[1] + 0.08, an[2]], [an[0], an[1] - 0.18, an[2]], 0.05, '#5a5a6a', 1.2, METAL, 'tube'); both(s => k.limb([an[0], an[1] - 0.18, an[2]], [an[0], an[1] - 0.09, an[2] + s * 0.14], 0.055, '#5a5a6a', 1.3, METAL, 'cone')); k.lump([0, top + 0.44, -0.06], [0.13, 0.13, 0.13], glow, 1, EMISSIVE); }
    else if (o.back === 'caulk') { k.limb([-0.3, top + 0.02, -0.05], [0.3, top + 0.04, -0.05], [0.34, 0.24], '#8a5a34', 1, WOOD, 'tube'); both(s => k.limb([s * 0.17, top + 0.02, -0.05], [s * 0.2, top + 0.02, -0.05], [0.37, 0.27], '#a8a0a8', 1, METAL, 'tube')); }
    else { for (const [i, z] of [0.1, -0.05, -0.2].entries()) k.limb([-0.32 + i * 0.05, top - 0.02 + i * 0.015, z], [0.34 - i * 0.03, top + 0.07 - i * 0.02, z - 0.02], [0.12, 0.05], '#7a5636', 0.8 + i * 0.2, WOOD, 'tube', [0, 0, 1]); k.limb([0.05, top, -0.08], [0.1, top + 0.46, -0.13], 0.055, '#8a6440', 1, WOOD); k.limb([0.1, top + 0.4, -0.13], [0.36 + sin(t * 1.4) * 0.02, top + 0.3, -0.17], [0.2, 0.03], '#d8d0c0', 0.9, CLOTH, 'tube', [0, 1, 0]); }
    return k.parts; },
  leech: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hot = clampHit(p), pts = spine(9, x => { const up = Math.max(0, x - 0.35) / 0.65; return [sin(t * 1.4 + x * 5) * 0.1 * (1 - up * 0.5), 0.13 + up * up * (0.62 - hot * 0.12), -0.6 + x * 0.86 - up * up * 0.12 + up * hot * 0.34]; });
    pts.forEach((q, i) => { const w = 0.16 + sin((i + 1.2) / 9.5 * PI) * 0.24; k.lump(q, [w * 1.05, w * 0.9, w], skin, i % 2 ? 1.2 : 0.8, CRYSTAL); if (i && i < 8) k.lump([q[0], q[1] + w * 0.34, q[2] - w * 0.1], [w * 0.4, w * 0.3, w * 0.6], '#d8c850', i % 2 ? 1 : 0.7, CRYSTAL); });
    const m = pts[8], r = 0.12 + hot * 0.05, f = m[2] + 0.12; k.lump([m[0], m[1] + 0.02, f - 0.04], [0.32 + hot * 0.08, 0.32 + hot * 0.08, 0.16], '#a83848', 1, SOIL); k.lump([m[0], m[1] + 0.02, f + 0.02], [0.2, 0.2, 0.08], '#280812', 1, SOIL);
    for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; k.limb([m[0] + cos(a) * r, m[1] + 0.02 + sin(a) * r, f + 0.02], [m[0] + cos(a) * r * 0.45, m[1] + 0.02 + sin(a) * r * 0.45, f + 0.08], 0.045, '#fff0d0', 1, SNOW, 'cone'); }
    both(s => k.eye([m[0] + s * 0.12, m[1] + 0.2, m[2] + 0.04], 0.055, glow)); return k.parts; },
};

const FLYERS = {
  crow: (skin, glow, p) => bird(p, { coat: skin, pale: '#5a5470', beak: '#e0a038', eye: glow, span: 0.68, more: (k, { H }) => k.limb([0.0, H[1] - 0.04, H[2] + 0.17], [0.2, H[1] - 0.06, H[2] + 0.18], 0.035, '#f0c850', 1, GRASS) }),
  vulture: (skin, glow, p) => bird(p, { coat: skin, pale: '#c8b090', beak: '#e8d090', eye: glow, span: 0.92, bald: '#e08878', pace: 3.4 }),
  moth: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hot = clampHit(p), beat = sin(t * 4.2), y = 0.5 - beat * 0.02, z = hot * 0.12;
    chain(k, [[0, y + 0.12, 0.16 + z], [0, y + 0.02, -0.05 + z], [0, y - 0.12, -0.26 + z], [0, y - 0.24, -0.38 + z]], 0.24, 0.12, skin, 1.1, SNOW); k.lump([0, y + 0.13, 0.12 + z], [0.29, 0.27, 0.27], '#f0e4c8', 1.05, SNOW); k.lump([0, y + 0.18, 0.28 + z], [0.19, 0.18, 0.17], skin, 1, SNOW);
    both(s => { const a = 0.35 + beat * 0.42 - hot * 0.2; const tip = wing(k, s, [s * 0.09, y + 0.15, 0.08 + z], 0.72, 0.42, a, skin, SOIL, 'vane'); k.limb([s * 0.08, y + 0.04, -0.06 + z], [s * (0.1 + cos(a * 0.7) * 0.42), y + sin(a * 0.7) * 0.34, -0.24 + z], [0.36, 0.03], skin, 0.8, SOIL, 'vane', [0, 0, 1]); const m = [(s * 0.09 + tip[0]) * 0.55, (y + 0.15 + tip[1]) * 0.5 + 0.03, z - 0.02]; k.eye(m, 0.13, '#b04838'); k.eye([m[0], m[1] + 0.03, m[2] + 0.02], 0.065, '#ffe8a0');
      k.eye([s * 0.07, y + 0.19, 0.35 + z], 0.075, glow); chain(k, [[s * 0.04, y + 0.25, 0.3 + z], [s * 0.13, y + 0.38, 0.38 + z], [s * 0.25, y + 0.42, 0.42 + z]], 0.05, 0.05, '#c89a60', 1.1, WOOD); for (let i = 0; i < 2; i++) chain(k, [[s * 0.07, y + 0.03, 0.12 - i * 0.12 + z], [s * 0.16, y - 0.1, 0.16 - i * 0.14 + z], [s * 0.12, y - 0.22, 0.18 - i * 0.14 + z + hot * 0.1]], 0.035, 0.03, '#8a6a48', 1); }); return k.parts; },
  mosquito: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hot = clampHit(p), y = 0.56 + sin(t * 2) * 0.02, z = hot * 0.16;
    k.lump([0, y + 0.08, 0.02 + z], [0.24, 0.25, 0.27], skin, 1, SOIL); chain(k, [[0, y + 0.06, -0.06 + z], [0, y - 0.02, -0.22 + z], [0, y - 0.14, -0.38 + z]], 0.17, 0.15, skin, 0.85, SOIL); k.lump([0, y - 0.12, -0.36 + z], [0.25, 0.25, 0.3], glow, 1, EMISSIVE).flat = true;
    k.lump([0, y + 0.08, 0.2 + z], [0.16, 0.16, 0.15], skin, 1.15, SOIL); k.limb([0, y + 0.05, 0.26 + z], [0, y - 0.12 + hot * 0.08, 0.6 + z], 0.045, '#e8e0f0', 1, METAL, 'cone');
    both(s => { k.eye([s * 0.065, y + 0.11, 0.25 + z], 0.08, '#ff7080'); const a = 0.5 + sin(t * 16) * 0.3; k.limb([s * 0.05, y + 0.18, z], [s * (0.05 + cos(a) * 0.62), y + 0.18 + sin(a) * 0.62, -0.12 + z], [0.19, 0.02], '#c8e8ff', 1, CRYSTAL, 'vane', [0, 0, 1]); for (let i = 0; i < 3; i++) chain(k, [[s * 0.07, y, 0.1 - i * 0.1 + z], [s * 0.3, y + 0.08, 0.16 - i * 0.18 + z], [s * 0.36, y - 0.36 + sin(t * 2 + i) * 0.02, 0.2 - i * 0.22 + z]], 0.035, 0.025, skin, 1.2); }); return k.parts; },
  // What is left of someone: a hood, two eyes, hands. The rest is torn cloth.
  shade: (skin, glow, p, o) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), y = 0.62 + sin(t * 1.4) * 0.02, z = hot * 0.12;
    k.limb([0, y - 0.22, -0.02 + z * 0.5], [0, y + 0.1, z], [0.4, 0.32], skin, 0.8, CLOTH); k.lump([0, y + 0.08, z], [0.46, 0.22, 0.32], skin, 1.05, CLOTH);
    for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2, wave = sin(t * 1.8 + i * 1.7) * 0.045, x = cos(a) * 0.17, zz = sin(a) * 0.13, d = 0.15 + (i % 3) * 0.055, m = [x * 1.45 + wave, y - 0.42, zz * 1.4 - 0.05]; k.limb([x, y - 0.12, zz + z * 0.5], m, [0.17, 0.07], skin, 0.62 + (i % 2) * 0.24, CLOTH, 'tube'); k.limb(m, [x * 1.7 + wave * 2.4, y - 0.42 - d, zz * 1.5 - 0.12], [0.17, 0.05], skin, 0.75 + (i % 2) * 0.24, CLOTH, 'cone'); }
    const H = [0, y + 0.27, 0.05 + z * 1.4]; k.lump([H[0], H[1], H[2] - 0.05], [0.34, 0.36, 0.34], skin, 1.15, CLOTH); k.limb([0, H[1] + 0.08, H[2] - 0.12], [sin(t) * 0.02, H[1] + 0.21, H[2] - 0.3], [0.22, 0.2], skin, 0.95, CLOTH, 'cone'); k.lump([0, H[1] - 0.01, H[2] + 0.055], [0.23, 0.26, 0.2], '#08060e', 1, SOIL); both(s => k.eye([s * 0.056, H[1] + 0.02, H[2] + 0.15], 0.055, glow));
    both(s => { const reach = s > 0 ? hot : hot * 0.6, sh = [s * 0.21, y + 0.08, z], el = [s * (0.36 - reach * 0.08), y - 0.08 + reach * 0.2 + (hit < 0 ? 0.24 : 0), 0.12 + z], ha = [s * (0.32 - reach * 0.18), y - 0.02 + sin(t * 1.5 + s) * 0.02 + reach * 0.02 + (hit < 0 ? 0.34 : 0), 0.3 + z + reach * 0.22]; k.limb(sh, el, 0.16, skin, 0.95, CLOTH, 'tube'); k.limb(el, ha, 0.13, skin, 1.1, CLOTH, 'tube');
      for (const c of [-1, 0, 1]) k.limb(ha, [ha[0] + c * 0.055 - s * 0.02, ha[1] - 0.06, ha[2] + 0.15], 0.036, o.nails || '#d8c8f8', 1.1, SNOW, 'cone'); });
    if (o.holds === 'pages') for (let i = 0; i < 5; i++) { const a = t * 0.5 + i * 1.257; k.limb([cos(a) * 0.44, y - 0.12 + (i % 2) * 0.24, sin(a) * 0.36], [cos(a) * 0.46, y + 0.06 + (i % 2) * 0.24, sin(a) * 0.38], [0.15, 0.02], '#f4e8cc', 1, SNOW, 'block', [-sin(a), 0, cos(a)]); }
    if (o.holds === 'frame') { const f = [0, y - 0.1, 0.36 + z]; for (const [a, b] of [[[-0.15, -0.12], [0.15, -0.12]], [[-0.15, 0.14], [0.15, 0.14]], [[-0.15, -0.12], [-0.15, 0.14]], [[0.15, -0.12], [0.15, 0.14]]]) k.limb([a[0], f[1] + a[1], f[2]], [b[0], f[1] + b[1], f[2]], 0.05, '#d8a850', 1, METAL, 'tube'); k.limb([0, f[1] - 0.1, f[2]], [0, f[1] + 0.12, f[2]], [0.26, 0.03], glow, 0.8, EMISSIVE, 'block'); }
    if (o.holds === 'stones') for (let i = 0; i < 5; i++) { const a = -t * 0.4 + i * 1.257; k.lump([cos(a) * 0.46, y - 0.2 + sin(t + i) * 0.04, sin(a) * 0.4], [0.15, 0.13, 0.14], '#9a948a', 0.8 + (i % 2) * 0.3, STONE, 'rockA'); }
    if (o.holds === 'crown') for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; k.limb([cos(a) * 0.13, H[1] + 0.14, H[2] - 0.05 + sin(a) * 0.13], [cos(a) * 0.16, H[1] + 0.3, H[2] - 0.05 + sin(a) * 0.16], 0.05, '#ffd868', 1, METAL, 'cone'); }
    return k.parts; },
  shard: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hot = clampHit(p), y = 0.5 + sin(t * 1.5) * 0.025, z = hot * 0.2, turn = t * 0.5;
    k.limb([0, y - 0.34, z], [0, y + 0.42, z], [0.36, 0.3], skin, 1.15, CRYSTAL, 'crystal'); both(s => { k.limb([s * 0.1, y - 0.2, z], [s * 0.26, y + 0.28, z - 0.04], 0.17, skin, 0.85, CRYSTAL, 'crystal'); }); k.lump([0, y + 0.04, 0.12 + z], [0.24, 0.2, 0.12], '#f8f0ff', 1, EMISSIVE).flat = true; k.eye([sin(t * 0.8) * 0.03, y + 0.04, 0.2 + z], 0.1, glow);
    for (let i = 0; i < 7; i++) { const a = turn + i * 0.898, r = 0.42 - hot * 0.12, x = cos(a) * r, zz = sin(a) * r * 0.8, up = y - 0.1 + sin(i * 2.1 + t) * 0.1; k.limb([x, up - 0.1, zz + z], [x * 1.15, up + 0.14 + (i % 2) * 0.06, zz * 1.15 + z], 0.1, skin, 1 + (i % 2) * 0.35, CRYSTAL, 'crystal'); } return k.parts; },
  // A minute that got lost: a watch with a key in its back and no pocket.
  minute: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hot = clampHit(p), y = 0.56 + sin(t * 2) * 0.02, z = hot * 0.16, r = 0.27;
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; k.lump([cos(a) * r, y + sin(a) * r, z], [0.16, 0.16, 0.2], '#d0a050', i % 3 ? 0.9 : 1.3, METAL); } k.limb([0, y, -0.06 + z], [0, y, 0.06 + z], [0.5, 0.5], '#fff6e0', 0.95, EMISSIVE, 'tube'); both(s => k.lump([s * 0.09, y + 0.08, 0.08 + z], [0.075, 0.11, 0.05], '#241a30', 1, SOIL));
    for (const [w, l, thick] of [[-t * 1.1, 0.19, 0.04], [-t * 0.12 + 1, 0.13, 0.055]]) k.limb([0, y, 0.1 + z], [cos(w) * l, y + sin(w) * l, 0.1 + z], thick, '#8a2c40', 1, METAL, 'tube'); k.limb([0, y + r, z], [0, y + r + 0.12, z], 0.09, '#d0a050', 1, METAL, 'tube'); k.lump([0, y + r + 0.15, z], [0.16, 0.1, 0.1], '#e8c070', 1.1, METAL);
    both(s => { wing(k, s, [s * r, y + 0.06, -0.04 + z], 0.52, 0.24, 0.35 + sin(t * 6) * 0.42, skin, CRYSTAL, 'vane'); chain(k, [[s * 0.12, y - 0.26, z], [s * 0.15, y - 0.38, z + 0.03], [s * 0.14, y - 0.5, z + 0.08]], 0.05, 0.04, '#a87838', 1, METAL); k.lump([s * 0.14, y - 0.51, z + 0.11], [0.09, 0.05, 0.14], '#5a3a30', 1); }); return k.parts; },
};

// --- Dragons ------------------------------------------------------------------------
function dragon(skin, glow, p, o) {
  const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), belly = o.pale || '#e8b070', dark = o.dark || '#4a1c18', br = sin(t * 1.2) * 0.008, cub = !!o.cub, y = cub ? 0.34 : 0.4;
  k.lump([0, y + br, 0.08], [0.36, 0.36, 0.42], skin, 1, SOIL); k.lump([0, y - 0.01, -0.18], [0.32, 0.3, 0.4], skin, 0.85, SOIL); for (let i = 0; i < 4; i++) k.lump([0, y - 0.09 + br + i * 0.025, 0.02 + i * 0.075], [0.24, 0.13, 0.1], belly, i % 2 ? 1.1 : 0.9, SNOW);
  both(s => {
    chain(k, [[s * 0.14, y, 0.16], [s * 0.25, y * 0.55, 0.12], [s * 0.24, 0.04, 0.2]], 0.13, 0.08, skin, 0.85, SOIL); chain(k, [[s * 0.13, y, -0.2], [s * 0.27, y * 0.62, -0.1], [s * 0.25, 0.2 * y, -0.26], [s * 0.26, 0.03, -0.16]], 0.18, 0.08, skin, 0.75, SOIL);
    for (const z of [0.22, -0.13]) for (const c of [-1, 0, 1]) k.limb([s * 0.25 + c * 0.035, 0.05, z], [s * 0.26 + c * 0.055, 0.0, z + 0.1], 0.04, '#f4e6c4', 1, SNOW, 'cone');
    // Wings always half open; they beat once, wide, when it strikes.
    wing(k, s, [s * 0.11, y + 0.14, 0], cub ? 0.46 : 0.94, cub ? 0.32 : 0.56, (cub ? 0.5 : 0.62) + sin(t * 1.6) * 0.1 + (hit < 0 ? 0.35 : 0) - hot * 0.55, o.sail || dark, CLOTH, 'web', skin);
  });
  const back = spine(8, x => [sin(t * 1.1 + x * 3) * 0.11 * x, y - 0.02 - x * (y - 0.08) + (x > 0.8 ? (x - 0.8) * 0.5 : 0), -0.32 - x * 0.66 + x * x * 0.12]); chain(k, back, 0.22, 0.05, skin, 0.9, SOIL); k.limb(back[7], [back[7][0], back[7][1] + 0.09, back[7][2] - 0.16], [0.17, 0.04], glow, 0.8, SOIL, 'cone');
  const up = cub ? 0.66 : 0.8, neck = spine(6, x => [sin(t * 0.8 + x * 2) * 0.03 * x, y + 0.08 + x * (up - y) - sin(x * PI) * 0.02 - hot * x * 0.14 + (hit < 0 ? 0.05 * x : 0), 0.2 + sin(x * PI) * 0.12 + x * 0.12 + hot * x * 0.26 - (hit < 0 ? 0.12 * x : 0)]); chain(k, neck, 0.23, 0.14, skin, 1, SOIL);
  neck.slice(0, 5).forEach((q, i) => k.lump([q[0], q[1] - 0.01, q[2] + 0.07], [0.12, 0.09, 0.08], belly, i % 2 ? 1.1 : 0.9, SNOW));
  const H = neck[5], big = cub ? 1.25 : 1, open = 0.015 + hot * 0.12 + Math.max(0, sin(t * 0.6)) * 0.012; k.lump([H[0], H[1] + 0.03, H[2] + 0.03], [0.21 * big, 0.18 * big, 0.25 * big], skin, 1.15, SOIL); k.limb([H[0], H[1] + 0.03, H[2] + 0.08], [H[0], H[1] + 0.01, H[2] + 0.32], [0.17, 0.11], skin, 1.2, SOIL); k.limb([H[0], H[1] - 0.04, H[2] + 0.06], [H[0], H[1] - 0.05 - open, H[2] + 0.28], [0.14, 0.06], dark, 1.2, SOIL);
  k.eye([H[0], H[1] - 0.015 - open * 0.3, H[2] + 0.14], 0.07 + hot * 0.07, glow); if (hot > 0.25) { k.limb([H[0], H[1] - 0.03, H[2] + 0.28], [H[0], H[1] - 0.12, H[2] + 0.28 + hot * 0.4], [0.22 * hot, 0.22 * hot], '#ff8020', 1.1, EMISSIVE, 'crystal').flat = true; k.limb([H[0], H[1] - 0.03, H[2] + 0.26], [H[0], H[1] - 0.09, H[2] + 0.26 + hot * 0.26], [0.12 * hot, 0.12 * hot], '#ffe890', 1, EMISSIVE, 'crystal').flat = true; }
  both(s => { k.eye([H[0] + s * 0.075 * big, H[1] + 0.07, H[2] + 0.12], 0.05, glow); chain(k, [[H[0] + s * 0.07, H[1] + 0.1, H[2] - 0.02], [H[0] + s * 0.13, H[1] + 0.2 * (cub ? 0.7 : 1), H[2] - 0.12], [H[0] + s * 0.12, H[1] + 0.32 * (cub ? 0.65 : 1), H[2] - 0.17]], 0.07, 0.04, '#f0dcb0', 1, SNOW); for (const z of [0.2, 0.27]) k.limb([H[0] + s * 0.055, H[1] - 0.0, H[2] + z], [H[0] + s * 0.055, H[1] - 0.055, H[2] + z], 0.026, '#fff4dc', 1.1, SNOW, 'cone'); });
  for (const [i, q] of [...neck.slice(0, 5).reverse().map(q => [q[0], q[1] + 0.04, q[2] - 0.09]), [0, y + 0.17, 0.04], [0, y + 0.16, -0.1], [0, y + 0.13, -0.24], ...back.slice(1, 6).map(q => [q[0], q[1] + 0.05, q[2]])].entries()) { const h = 0.13 - Math.abs(i - 6) * 0.009; k.limb(q, [q[0], q[1] + h, q[2] - h * 0.55], [0.04, 0.09], o.spikes || glow, 0.85, SOIL, 'cone', [1, 0, 0]); }
  if (o.crown) { k.limb([H[0], H[1] + 0.11, H[2] + 0.02], [H[0], H[1] + 0.15, H[2] + 0.01], [0.2, 0.2], '#ffd050', 1, METAL, 'tube'); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; k.limb([H[0] + cos(a) * 0.09, H[1] + 0.14, H[2] + 0.01 + sin(a) * 0.09], [H[0] + cos(a) * 0.11, H[1] + 0.25, H[2] + sin(a) * 0.11], 0.045, '#ffe078', 1.1, METAL, 'cone'); } k.eye([H[0], H[1] + 0.15, H[2] + 0.12], 0.05, '#ff4060'); }
  if (o.ribs) for (const z of [0.16, 0.06, -0.04, -0.14, -0.24]) both(s => chain(k, [[0, y + 0.17, z], [s * 0.19, y + 0.09, z + 0.01], [s * 0.19, y - 0.06, z + 0.03]], 0.05, 0.035, '#fff4dc', 1, SNOW));
  return k.parts;
}

// --- Walking machines ------------------------------------------------------------------
function golem(skin, glow, p, o) {
  const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), br = sin(t * 1.1) * 0.008, brass = !!o.brass, cls = brass ? METAL : STONE, block = brass ? 'tube' : 'stoneA';
  both(s => { k.limb([s * 0.15, 0.36, 0], [s * 0.18, 0.17, 0.03], 0.16, skin, 0.7, cls, 'tube'); k.limb([s * 0.18, 0.19, 0.03], [s * 0.18, 0.02, 0], 0.18, skin, 0.9, cls, 'tube'); k.limb([s * 0.18, 0, 0.04], [s * 0.18, 0.09, 0.04], [0.23, 0.31], skin, 0.6, cls, block); });
  k.limb([0, 0.3, 0], [0, 0.42 + br, 0], [0.36, 0.27], skin, 0.72, cls, block); k.limb([0, 0.4 + br, 0], [0, 0.75 + br, 0], [0.58, 0.4], skin, 1, cls, block); k.eye([0, 0.57 + br, 0.18], 0.15, glow); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + (brass ? t * 0.6 : 0); k.lump([cos(a) * 0.12, 0.57 + br + sin(a) * 0.12, 0.2], [0.07, 0.07, 0.07], brass ? '#7a4a28' : '#c8783c', 1, METAL, 'block'); }
  const H = [0, 0.86 + br, 0.06 + hot * 0.05]; k.limb([0, 0.72, 0.02], H, 0.15, skin, 0.6, cls, 'tube'); k.limb([0, H[1] - 0.05, H[2]], [0, H[1] + 0.13, H[2]], [0.27, 0.27], skin, 1.35, cls, block); k.limb([-0.09, H[1] + 0.04, H[2] + 0.13], [0.09, H[1] + 0.04, H[2] + 0.13], [0.045, 0.04], glow, 1, EMISSIVE, 'block').flat = true; k.limb([0, H[1] + 0.09, H[2] + 0.1], [0, H[1] + 0.09, H[2] + 0.16], [0.27, 0.05], skin, 0.8, cls, 'block');
  both(s => { const work = s > 0 ? 1 : 0.25, raise = (hit < 0 ? -hit * 2 : 0) * work, sh = [s * 0.35, 0.68 + br, 0], el = [s * 0.46, 0.5 + raise * 0.38 + hot * work * 0.08, 0.05 + hot * 0.16 * work], ha = [s * 0.46, 0.3 + raise * 0.75 + hot * work * 0.02 + sin(t * 1.1 + s) * 0.024, 0.14 + hot * 0.34 * work - raise * 0.1]; k.lump(sh, [0.24, 0.2, 0.27], skin, 1.12, cls, brass ? 'ball' : 'rockA'); k.limb(sh, el, 0.14, skin, 0.8, cls, 'tube'); k.limb(el, ha, 0.18, skin, 1, cls, 'tube');
    if (s > 0 && !o.bare) { const d = unit([0.35 * (1 - hot), hit < 0 ? 1 : 0.9 - hot * 1.3, 0.25 + hot]), at = q => [ha[0] + d[0] * q, ha[1] + d[1] * q, ha[2] + d[2] * q]; k.limb(at(-0.12), at(0.36), 0.05, '#7a5230', 1, WOOD, 'tube'); k.limb([at(0.36)[0] - 0.17, at(0.36)[1], at(0.36)[2]], [at(0.36)[0] + 0.17, at(0.36)[1], at(0.36)[2]], [0.17, 0.17], '#d0d0dc', 1, METAL, 'block'); } else k.lump(ha, [0.2, 0.19, 0.21], skin, 0.85, cls, brass ? 'ball' : 'rockB'); });
  if (brass) { k.limb([0, 0.55, -0.2], [0, 0.55, -0.34], 0.06, '#d8b060', 1, METAL, 'tube'); const a = t * 0.9; both(s => k.lump([cos(a) * 0.1 * s, 0.55 + sin(a) * 0.1 * s, -0.36], [0.15, 0.15, 0.05], '#ffd880', 1, METAL)); k.limb([0.08, H[1] + 0.12, H[2]], [0.08, H[1] + 0.24, H[2]], 0.07, skin, 0.8, METAL, 'tube'); }
  else for (const [x, y, z, w] of [[-0.3, 0.79, -0.02, 0.2], [0.32, 0.78, -0.05, 0.16], [0, 0.72, -0.16, 0.24]]) k.lump([x, y + br, z], [w, w * 0.4, w], '#7a8a4a', 1, GRASS);
  return k.parts;
}

export const FAUNA = { ...WALKERS, ...FLYERS, dragon, golem };
