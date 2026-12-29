// Things that got up and walked: furniture, kitchenware, ink, snow, and the keepers of the
// lairs. Drawn from a pose like the beasts of fauna.mjs, one tall, facing south (+z), and
// jointed: a lid lifts, a blade closes, a pendulum swings, each about its own hinge.
import { CLS } from './materials.mjs';
import { beast, bird, both, chain, clampHit, kit, legs, spine } from './fauna.mjs';

const { CLOTH, METAL, CRYSTAL, EMISSIVE, WOOD, SOIL, GRASS, SNOW, STONE } = CLS;
const { sin, cos, PI, max, min, abs, sign } = Math, TAU = PI * 2;
const round = (n, f) => { for (let i = 0; i < n; i++) f(i / n * TAU, i); };

/** The turn of a hinge: nod (forward), look (to its left), lean (to its left). Columns, like turnTo. */
export function spin(nod = 0, look = 0, lean = 0) {
  const [a, b, c, d, e, f] = [cos(nod), sin(nod), cos(look), sin(look), cos(lean), sin(lean)];
  return [c * e + d * b * f, a * f, -d * e + c * b * f, -c * f + d * b * e, a * e, d * f + c * b * e, d * a, -b, c * a];
}
const turned = (m, x, y, z) => [m[0] * x + m[3] * y + m[6] * z, m[1] * x + m[4] * y + m[7] * z, m[2] * x + m[5] * y + m[8] * z];
/** Pieces turned together about a hinge: they stay one solid. */
export function swung(parts, [x, y, z], angles, move = [0, 0, 0]) {
  const m = spin(...angles);
  return parts.map(part => {
    const [dx, dy, dz] = turned(m, part.dx - x, part.y - y, part.dz - z), t = part.turn;
    return { ...part, dx: dx + x + move[0], y: dy + y + move[1], dz: dz + z + move[2], turn: t ? [...turned(m, t[0], t[1], t[2]), ...turned(m, t[3], t[4], t[5]), ...turned(m, t[6], t[7], t[8])] : m };
  });
}
// A figure that grew past its frame, brought back inside it.
const shrunk = (parts, f) => parts.map(part => ({ ...part, dx: part.dx * f, y: part.y * f, dz: part.dz * f, scale: part.scale.map(v => v * f) }));
// What `draw` adds to the kit hangs from the hinge.
const hinge = (k, pivot, angles, draw, move) => { const from = k.parts.length; draw(); k.parts.push(...swung(k.parts.splice(from), pivot, angles, move)); };
// Two eyes with a pupil that wanders, slowly.
const stare = (k, [x, y, z], apart, size, glow, t = 0, pupil = '#120c14') => both(s => {
  k.eye([x + s * apart, y, z], size, glow); if (pupil) k.lump([x + s * apart + sin(t * 0.6) * size * 0.16, y, z + size * 0.36], [size * 0.42, size * 0.55, size * 0.3], pupil, 1, CRYSTAL);
});
// A small foot that lifts now and then.
const sqrtOf = v => Math.sqrt(max(0, v));
const foot = (k, s, x, z, size, hex, t, cls = WOOD) => k.lump([s * x, size * 0.32 + max(0, sin(t * 1.5 + s * 1.6)) ** 4 * 0.03, z], [size, size * 0.62, size * 1.5], hex, 0.9, cls);
const ring = (k, at, r, wide, hex, v, cls, n = 9, tilt = 0) => { for (let i = 0; i < n; i++) { const [a, b] = [i / n * TAU, (i + 1) / n * TAU], p = q => [at[0] + cos(q) * r, at[1] + sin(q) * r * sin(tilt), at[2] + sin(q) * r * cos(tilt)]; k.limb(p(a), p(b), wide, hex, v, cls, 'tube'); } };

export const ODDITIES = {
  // --- Hooves and shells --------------------------------------------------------------
  // An old stag, antlers wide as a tree that lost its leaves, but one. Or a doe, without.
  stag: (skin, glow, p, o) => beast(p, { coat: skin, dark: o.dark || '#2c2020', pale: o.pale || '#e8d2a8', eye: glow, hip: 0.46, long: 0.33, chest: [0.27, 0.32, 0.38], rump: [0.25, 0.28, 0.36], leg: 0.062, neck: 0.22, reach: 0.12, spread: 0.095, head: [0.17, 0.17, 0.21], snout: [0.1, 0.09, 0.17], ears: 0.13, toothless: true, tail: [0.07, 0.05, 0.06], cls: SOIL, more: (k, { C, R, H, t }) => {
    k.limb([0, C[1] - 0.02, C[2] + 0.1], [H[0], H[1] - 0.04, H[2] - 0.06], [0.2, 0.2], o.mane || skin, 0.85, SOIL, 'tube');
    if (o.doe) { for (let i = 0; i < 9; i++) both(s => k.lump([s * (0.1 + (i % 3) * 0.012), C[1] + 0.09 - (i % 3) * 0.06, C[2] - 0.02 - i * 0.062], [0.05, 0.04, 0.05], '#ffe8c0', 1.1, SNOW)); return; }
    const horn = o.horn || '#f0dcb4';
    const firstHorn = k.parts.length;
    both(s => {
      const a = [H[0] + s * 0.05, H[1] + 0.07, H[2] - 0.02], b = [s * 0.17, H[1] + 0.2, H[2] - 0.1], c = [s * 0.31, H[1] + 0.31, H[2] - 0.09], d = [s * 0.37, H[1] + 0.47, H[2] - 0.02];
      chain(k, [a, b, c, d], 0.062, 0.04, horn, 1, WOOD); k.limb(a, [s * 0.1, H[1] + 0.17, H[2] + 0.12], 0.04, horn, 1.1, WOOD, 'cone'); k.limb(b, [s * 0.15, H[1] + 0.37, H[2] - 0.05], 0.045, horn, 1.1, WOOD, 'cone'); k.limb(c, [s * 0.26, H[1] + 0.49, H[2] - 0.1], 0.045, horn, 1.1, WOOD, 'cone'); k.limb(c, [s * 0.46, H[1] + 0.36, H[2] - 0.02], 0.04, horn, 1, WOOD, 'cone');
      if (o.crown) for (const [i, [x, y, z]] of [[0.17, 0.24, -0.08], [0.15, 0.38, -0.05], [0.3, 0.35, -0.08], [0.26, 0.5, -0.1], [0.46, 0.38, -0.02], [0.37, 0.5, -0.02]].entries()) k.lump([s * x, H[1] + y + sin(t * 1.1 + i) * 0.008, H[2] + z], [0.14, 0.11, 0.13], o.crown[i % o.crown.length], 1, o.lit ? EMISSIVE : GRASS);
    });
    // The one leaf that never fell.
    if (!o.crown) k.lump([0.46, H[1] + 0.33 + sin(t * 1.3) * 0.012, H[2] - 0.02], [0.13, 0.12, 0.07], glow, 1, EMISSIVE);
    if (p.keeper?.nod) k.parts.push(...swung(k.parts.splice(firstHorn),H,[p.keeper.nod,0,0]));
    for (const [i, x] of spine(6, v => v).entries()) k.lump([(i % 2 - 0.5) * 0.1, C[1] + 0.13 - x * 0.05, C[2] + 0.04 - x * 0.62], [0.17, 0.09, 0.16], o.back || '#6f8a44', 1 + (i % 2) * 0.2, GRASS);
    if (o.beard) for (const x of [-0.04, 0, 0.04]) k.limb([x, C[1] - 0.08, C[2] + 0.17], [x + sin(t * 1.2) * 0.015, C[1] - 0.27 + abs(x), C[2] + 0.17], 0.05, o.back || '#6f8a44', 1, GRASS, 'cone');
  } }),

  // --- The quilt ----------------------------------------------------------------------
  // Two blades on their rings: it walks the way one cuts.
  scissors: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), open = max(0.05, 0.3 + sin(t * 1.4) * 0.06 - hot * 0.26 - min(0, hit) * 0.5);
    hinge(k, [0, 0.02, 0], [hot * 0.6 + min(0, hit) * 0.4, 0, sin(t * 0.7) * 0.03], () => both(s => hinge(k, [0, 0.44, 0], [0, 0, s * open], () => {
      const z = s * 0.028; k.limb([0, 0.4, z], [s * 0.012, 0.86, z], [0.15, 0.045], skin, 0.95, METAL, 'block'); k.limb([s * 0.012, 0.85, z], [-s * 0.045, 1.04, z], [0.15, 0.045], skin, 1.05, METAL, 'cone'); k.limb([-s * 0.055, 0.5, z], [-s * 0.052, 0.97, z], [0.03, 0.055], skin, 1.45, METAL, 'block');
      k.limb([0, 0.46, z], [s * 0.02, 0.24, z], [0.1, 0.06], skin, 0.75, METAL, 'tube'); round(10, (a, i) => k.lump([s * 0.05 + cos(a) * 0.105, 0.14 + sin(a) * 0.115, z], [0.08, 0.085, 0.09], glow, 0.7 + (i % 2) * 0.12, CRYSTAL));
      k.eye([-s * 0.005, 0.62, s > 0 ? 0.06 : 0.055], 0.085, glow); k.lump([-s * 0.005, 0.62, 0.09], [0.035, 0.05, 0.03], '#180c10', 1, CRYSTAL);
    })));
    k.lump([0, 0.45 + hot * 0.0, 0.05 + hot * 0.22], [0.1, 0.1, 0.07], '#ffe8b0', 1, METAL); return k.parts; },
  // A cushion that has kept every pin.
  pincushion: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), squash = 1 + sin(t * 1.7) * 0.02 - min(0, hit) * -0.16 + hot * 0.06, y = 0.07 + hot * 0.1;
    both(s => foot(k, s, 0.2, 0.2 + hot * 0.06, 0.17, '#6a3040', t, CLOTH)); round(8, (a, i) => k.lump([cos(a) * 0.23, y + 0.27 * squash, sin(a) * 0.2], [0.44, 0.52 * squash, 0.42], skin, i % 2 ? 0.86 : 1.08, CLOTH)); k.lump([0, y + 0.3 * squash, 0], [0.62, 0.56 * squash, 0.6], skin, 0.8, CLOTH);
    round(6, a => k.limb([0, y + 0.55 * squash, 0], [cos(a) * 0.23, y + 0.5 * squash, sin(a) * 0.21], 0.1, '#5a9a4c', 1, GRASS, 'cone')); k.limb([0, y + 0.52 * squash, 0], [0.03, y + 0.66 * squash, 0], 0.06, '#7ab85c', 1, GRASS);
    for (let i = 0; i < 12; i++) { const a = i * 2.4 + 0.4, up = 0.45 + (i % 4) * 0.24, r = cos(up) * 0.36, out = 1.55 + hot * 0.5 + sin(t * 1.3 + i) * 0.03, q = [cos(a) * r, y + 0.27 + sin(up) * 0.22, sin(a) * r * 0.95 - 0.03], e = [q[0] * out, y + 0.27 + (q[1] - y - 0.27) * 1.0 + sin(up) * 0.24 * out, q[2] * out]; k.limb(q, e, 0.026, '#e4e8f0', 1.1, METAL, 'tube'); k.lump(e, [0.09, 0.09, 0.09], ['#ff6058', '#ffd048', '#60c0f0', '#90e070'][i % 4], 1.1, CRYSTAL); }
    stare(k, [0, y + 0.32, 0.41], 0.13, 0.12, glow, t); k.limb([-0.12, y + 0.17, 0.42], [0.12, y + 0.17, 0.42], [0.05 + hot * 0.1, 0.05], '#2a0c18', 1, CLOTH, 'tube'); for (const x of [-0.08, 0, 0.08]) k.limb([x, y + 0.13 - hot * 0.03, 0.44], [x, y + 0.21 + hot * 0.03, 0.44], 0.02, '#ffe8d0', 1, SNOW, 'tube'); return k.parts; },
  // A dressmaker's form. `dress`: bare, gown, seller, paper or fitter.
  mannequin: (skin, glow, p, o) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), dress = o.dress || 'bare', br = sin(t * 1.5) * 0.008, lean = sin(t * 0.8) * 0.03;
    if (dress === 'bare' || dress === 'fitter') { round(3, a => { const q = a + 0.52; k.limb([0, 0.14, 0], [cos(q) * 0.25, 0.03, sin(q) * 0.22], 0.06, '#5a3a28', 1.1, WOOD); k.lump([cos(q) * 0.25, 0.03, sin(q) * 0.22], [0.08, 0.07, 0.08], '#c8a060', 1, METAL); }); k.limb([0, 0.1, 0], [0, 0.42, 0], 0.065, '#7a5236', 1, WOOD, 'tube'); }
    hinge(k, [0, 0.1, 0], [hot * 0.3 + min(0, hit) * 0.25, 0, lean], () => {
      const fabric = CLOTH, neck = 0.86 + br;
      if (dress === 'gown' || dress === 'seller') { // A skirt in pleats, each with its own sway.
        const wide = dress === 'gown' ? 0.42 : 0.31, waist = [0, 0.56, 0]; k.limb([0, 0.03, 0], [0, 0.56, 0], [wide * 1.7, wide * 1.6], skin, 0.7, fabric, 'cone');
        round(13, (a, i) => { const w = sin(t * 1.3 + i * 0.9) * 0.02 + hot * 0.03, e = [cos(a) * (wide + w), 0.035 + (i % 2) * 0.012, sin(a) * (wide * 0.94 + w) - (dress === 'gown' && sin(a) < 0 ? 0.16 : 0)]; k.limb(e, [cos(a) * 0.09, waist[1], sin(a) * 0.08], [0.19, 0.12], skin, i % 2 ? 1.12 : 0.88, fabric, 'cone'); if (dress === 'gown') k.lump([e[0], 0.05, e[2]], [0.17, 0.06, 0.14], '#ffffff', 1, SNOW); });
        k.limb([0, 0.53, 0], [0, 0.585, 0], [0.24, 0.2], glow, 0.9, fabric, 'tube');
      } else { k.lump([0, 0.46, 0], [0.36, 0.25, 0.29], skin, 0.86, fabric); }
      k.limb([0, 0.48, 0], [0, 0.7 + br, 0], [0.23, 0.19], skin, 0.95, fabric, 'tube'); k.lump([0, 0.69 + br, 0.01], [0.38, 0.29, 0.27], skin, 1.1, fabric); both(s => k.lump([s * 0.08, 0.69 + br, 0.1], [0.16, 0.15, 0.13], skin, 1.16, fabric)); k.limb([0, 0.78, 0], [0, neck, 0], 0.115, skin, 1, fabric, 'tube');
      const arms = dress === 'fitter' ? [[0.74, 0.5, 0], [0.64, 0.12, 1]] : [[0.74, 0.3, 0]], wood = dress === 'gown' ? null : '#b98a5c';
      both(s => { for (const [y, out, n] of arms) { const own = s > 0 || dress === 'gown' ? 1 : 0.6, sh = [s * 0.18, y + br, 0], el = [s * (0.3 + out * 0.16), y - 0.12 + sin(t * 1.2 + s + n) * 0.02 - min(0, hit) * 0.3 * own, 0.06 + hot * 0.12 * own], ha = [s * (0.3 + out * 0.1 - hot * 0.1), y - 0.2 + (n ? 0.16 : 0.06) + sin(t * 1.2 + s * 1.7 + n) * 0.03 - min(0, hit) * 0.5 * own + hot * 0.06, 0.2 + hot * 0.3 * own];
        if (wood) { k.lump(sh, [0.09, 0.09, 0.09], wood, 1.2, WOOD); k.limb(sh, el, 0.065, wood, 0.9, WOOD, 'tube'); k.lump(el, [0.075, 0.075, 0.075], wood, 1.2, WOOD); k.limb(el, ha, 0.055, wood, 1, WOOD, 'tube'); k.lump(ha, [0.08, 0.08, 0.09], wood, 1.15, WOOD); }
        else { k.lump(sh, [0.17, 0.15, 0.16], skin, 1.2, fabric); k.limb(sh, el, 0.1, skin, 1, fabric); k.limb(ha, el, 0.17, skin, 1.12, fabric, 'cone'); k.lump(ha, [0.18, 0.05, 0.16], '#ffffff', 1, SNOW); }
        if (dress === 'fitter') { const e = [ha[0] + s * 0.02, ha[1] + 0.06, ha[2] + 0.24]; k.limb(ha, e, 0.025, '#f0f4ff', 1.2, METAL, 'cone'); k.lump(ha, [0.11, 0.1, 0.1], ['#d84858', '#f0c040'][n], 1, CLOTH); for (const x of [-0.03, 0.03]) k.limb(ha, [ha[0] + x, ha[1] + 0.13, ha[2] - 0.02], 0.018, '#f0f4ff', 1, METAL, 'tube'); }
        if (dress === 'bare') for (const c of [-1, 0, 1]) k.limb(ha, [ha[0] + c * 0.03, ha[1] - 0.01, ha[2] + 0.1], 0.028, wood, 1.25, WOOD);
        if (dress === 'paper' && s > 0) { const tip = [ha[0] - 0.03, ha[1] + 0.26 - hot * 0.2, ha[2] + 0.2 + hot * 0.12]; both(b => { k.limb(ha, [tip[0] + b * (0.05 * (1 - hot)), tip[1], tip[2]], [0.06, 0.025], '#d8e0ec', 1 + b * 0.15, METAL, 'cone'); ring(k, [ha[0] + b * 0.05, ha[1] - 0.05, ha[2] - 0.02], 0.045, 0.03, '#e05050', 1, CRYSTAL, 6, 1.4); }); }
      } });
      if (dress === 'paper') { // Sheets of the pattern, pinned all round, with the red line that cuts countries.
        round(8, (a, i) => { const r = 0.27 + sin(t * 1.1 + i * 1.3) * 0.015, low = 0.06 + (i % 2) * 0.05, w = [sin(a), 0, cos(a)], at = (q, y, x = 0) => [cos(a) * q - sin(a) * x, y, sin(a) * q * 0.9 + cos(a) * x]; k.limb(at(r + 0.03, low), at(0.14, 0.62), [0.23, 0.02], skin, i % 2 ? 1.12 : 0.92, SNOW, 'block', [-w[0], 0, w[2]]); for (const q of [0.12, 0.35, 0.58, 0.8]) { const m = r + 0.045 - (r - 0.11) * q, y = low + (0.62 - low) * q; k.limb(at(m, y - 0.028), at(m - 0.012, y + 0.028), [0.03, 0.02], glow, 1, EMISSIVE, 'block').flat = true; } });
        both(s => { k.limb([s * 0.12, 0.78, 0], [s * 0.36, 0.86 + sin(t * 1.4 + s) * 0.015, -0.03], [0.24, 0.03], skin, 1.1, SNOW, 'block', [0, 0, 1]); }); const y = 1 + br; k.limb([-0.13, y - 0.12, 0.03], [-0.1, y + 0.13, -0.01], [0.17, 0.02], skin, 1.1, SNOW, 'block'); k.limb([0.1, y - 0.12, 0.03], [0.09, y + 0.16, 0.0], [0.17, 0.02], skin, 1.22, SNOW, 'block'); k.limb([0, y - 0.14, 0], [0, y + 0.08, 0.02], [0.2, 0.05], skin, 0.95, SNOW, 'block'); stare(k, [0, y + 0.01, 0.055], 0.06, 0.06, glow, t); for (const x of [-0.09, -0.045, 0, 0.045, 0.09]) k.lump([x, y - 0.07, 0.055], [0.03, 0.02, 0.02], glow, 1, EMISSIVE);
      } else if (dress === 'seller') { const H = [0, 0.97 + br, 0.02]; k.lump(H, [0.19, 0.22, 0.2], '#f8ece0', 1, CRYSTAL); k.lump([0, H[1] + 0.05, H[2] - 0.03], [0.22, 0.19, 0.2], '#3a2430', 1, CLOTH); k.lump([0, H[1] + 0.17, H[2] - 0.05], [0.13, 0.12, 0.13], '#3a2430', 1.2, CLOTH); k.limb([-0.09, H[1] + 0.13, H[2] - 0.02], [0.13, H[1] + 0.21, H[2] - 0.08], 0.02, '#e4e8f0', 1.2, METAL); stare(k, [0, H[1] - 0.005, 0.115], 0.045, 0.045, glow, t, null); k.lump([0, H[1] - 0.07, 0.11], [0.05, 0.018, 0.02], '#c83848', 1, CLOTH);
      } else { const none = dress === 'gown'; k.limb([0, neck - 0.01, 0], [0, neck + 0.03, 0], 0.15, none ? '#ffffff' : '#8a5a38', 1, none ? SNOW : WOOD, 'tube'); if (none) k.lump([0, neck + 0.03, 0], [0.12, 0.05, 0.12], '#100c18', 1, CLOTH); else { k.limb([0, neck + 0.02, 0], [0, neck + 0.09, 0], 0.09, '#a87048', 1, WOOD, 'cone'); k.lump([0, neck + 0.1, 0], [0.06, 0.06, 0.06], '#d8b070', 1, METAL); } }
      if (dress === 'seller' || dress === 'fitter') { const tape = '#ffd850'; both(s => { chain(k, [[s * 0.07, 0.84 + br, -0.02], [s * 0.1, 0.72 + br, 0.15], [s * 0.1, 0.52, 0.17], [s * (0.12 + sin(t * 1.1) * 0.015), 0.34, 0.2]], 0.045, 0.045, tape, 1, CLOTH); for (const y of [0.66, 0.58, 0.48, 0.4]) k.lump([s * 0.1, y, 0.19], [0.05, 0.014, 0.02], '#4a3020', 1, CLOTH); }); }
      if (dress === 'gown') { for (const [i, y] of [0.62, 0.7, 0.78].entries()) k.lump([0, y + br, 0.15 - i * 0.012], [0.05, 0.05, 0.04], glow, 1, EMISSIVE); both(s => { k.lump([s * 0.08, 0.56, -0.13], [0.16, 0.12, 0.08], glow, 0.9, CLOTH); chain(k, [[s * 0.03, 0.55, -0.14], [s * 0.1, 0.36, -0.28], [s * (0.13 + sin(t * 1.2) * 0.02), 0.16, -0.4]], 0.06, 0.05, glow, 0.85, CLOTH); }); }
      else if (dress === 'bare') { for (const y of [0.46, 0.54, 0.62, 0.7, 0.78]) k.lump([0, y, 0.155 + (y > 0.6 ? 0.02 : 0)], [0.02, 0.05, 0.02], glow, 1, EMISSIVE); k.lump([-0.1, 0.72, 0.15], [0.09, 0.1, 0.05], '#d84858', 1, CLOTH); }
      if (dress === 'bare' || dress === 'fitter' || dress === 'gown') stare(k, [0, 0.73 + br, 0.165], 0.085, 0.055, glow, t);
    }); return k.parts; },
  // It pricks, it advances, it pricks.
  machine: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), stitch = sin(t * 3.2) * 0.045 - hot * 0.05, a = t * 0.9, bed = 0.4;
    both(s => { for (const z of [0.15, -0.15]) { k.limb([s * 0.36, bed - 0.03, z], [s * 0.42, 0.02, z * 1.35], 0.05, '#2c2a34', 1.2, METAL, 'tube'); k.lump([s * 0.42, 0.03, z * 1.35], [0.1, 0.06, 0.12], glow, 0.7, METAL); } k.limb([s * 0.38, 0.18, 0.18], [s * 0.38, 0.3, -0.18], 0.03, glow, 0.7, METAL, 'tube'); }); k.limb([-0.36, 0.14, 0.02], [0.36, 0.14, 0.02], [0.05, 0.2], '#3a3844', 1, METAL, 'block');
    k.limb([-0.48, bed, 0], [0.48, bed, 0], [0.08, 0.4], '#8a5a34', 1, WOOD, 'block', [0, 1, 0]); k.limb([-0.38, bed + 0.06, 0], [0.4, bed + 0.06, 0], [0.06, 0.24], skin, 0.9, METAL, 'block', [0, 1, 0]);
    // The cloth goes by, and comes out sewn.
    for (let i = 0; i < 6; i++) { const z = 0.34 - i * 0.12, y = q => bed + 0.1 - max(0, abs(q) - 0.18) ** 1.2 * 1.6 + sin(t * 1.6 + q * 9) * 0.012; k.limb([-0.26, y(z), z], [-0.26, y(z - 0.12), z - 0.12], [0.3, 0.03], '#d05870', i % 2 ? 1.1 : 0.9, CLOTH, 'block'); k.lump([-0.26, y(z - 0.06) + 0.02, z - 0.06], [0.025, 0.02, 0.06], '#fff0c0', 1, EMISSIVE); }
    hinge(k, [0.3, bed + 0.06, 0], [hot * 0.12, hot * 0.25, hot * 0.16 + min(0, hit) * 0.3], () => {
      k.limb([0.3, bed + 0.05, 0], [0.3, 0.88, 0], [0.19, 0.19], skin, 1, METAL, 'tube'); k.limb([0.36, 0.86, 0], [-0.34, 0.86, 0], [0.19, 0.19], skin, 1.12, METAL, 'tube'); k.limb([-0.26, 0.94, 0], [-0.26, 0.64, 0], [0.18, 0.2], skin, 1, METAL, 'tube'); k.limb([-0.26, 0.68 + stitch, 0.0], [-0.26, 0.56 + stitch, 0], 0.045, '#c8ccd8', 1.1, METAL, 'tube'); k.limb([-0.26, 0.58 + stitch, 0], [-0.26, 0.44 + stitch, 0], 0.028, '#ffffff', 1.2, METAL, 'cone');
      round(8, (q, i) => { const b = q + a; k.lump([0.45, 0.82 + cos(b) * 0.15, sin(b) * 0.15], [0.07, 0.11, 0.11], glow, i % 2 ? 0.95 : 0.7, METAL); }); both(s => k.limb([0.45, 0.82 + cos(a) * 0.13 * s, sin(a) * 0.13 * s], [0.45, 0.82, 0], 0.04, glow, 0.9, METAL)); k.limb([0.36, 0.82, 0], [0.49, 0.82, 0], 0.07, '#f0e0b0', 1, METAL, 'tube');
      k.limb([0.12, 0.94, 0], [0.12, 1.08, 0], 0.11, '#e8505c', 1, CLOTH, 'tube'); for (const y of [0.95, 1.07]) k.limb([0.12, y, 0], [0.12, y + 0.02, 0], 0.14, '#c89858', 1, WOOD, 'tube'); chain(k, [[0.12, 1.02, 0.05], [-0.1, 0.99, 0.09], [-0.26, 0.9, 0.11], [-0.26, 0.62 + stitch, 0.03]], 0.014, 0.014, '#ff7080', 1, CLOTH);
      stare(k, [-0.02, 0.87, 0.105], 0.085, 0.095, glow, t); for (const x of [-0.16, -0.1, 0.06, 0.13]) k.lump([x, 0.79, 0.09], [0.045, 0.02, 0.02], glow, 0.8, METAL);
    }); return k.parts; },

  // --- Ink ----------------------------------------------------------------------------
  // A drop that fell on purpose. `dot`: the full stop at the end of everything.
  blot: (skin, glow, p, o) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), at = y => sin(t * 1.5 - y * 2.4) * 0.05 * y, fwd = y => (hot * 0.34 + min(0, hit) * 0.25) * y * y;
    if (o.dot) { const y = 0.56 + sin(t * 0.9) * 0.02, z = hot * 0.2; k.lump([0, y, z], [0.86, 0.86, 0.86], skin, 0.9, CRYSTAL); k.lump([-0.12, y + 0.16, z + 0.1], [0.5, 0.42, 0.5], skin, 1.5, CRYSTAL); k.lump([-0.2, y + 0.27, z + 0.24], [0.13, 0.09, 0.08], '#ffffff', 0.9, CRYSTAL);
      // One eye. It has read everything, and disagrees with the end.
      const w = 0.3 + hot * 0.1; k.lump([0, y - 0.02, z + 0.36], [w, w * 0.8, 0.2], glow, 1, EMISSIVE); k.lump([sin(t * 0.5) * 0.04, y - 0.02, z + 0.46], [0.13, 0.17, 0.08], '#08060c', 1, CRYSTAL); round(18, (a, i) => { const b = a + t * 0.12; k.lump([cos(b) * 0.6, y + sin(b * 2) * 0.05 + sin(b) * 0.16, z + sin(b) * 0.5], [0.09, 0.05, 0.05], i % 3 ? '#e8e4f0' : skin, 1, SNOW); });
      both(s => { const b = [s * (0.52 + sin(t * 0.8) * 0.02), 0.16 + sin(t * 1.1 + s) * 0.02, 0.2 + hot * 0.2]; k.lump(b, [0.2, 0.2, 0.2], skin, 1, CRYSTAL); k.lump([b[0] - 0.03, b[1] + 0.05, b[2] + 0.07], [0.05, 0.04, 0.03], '#ffffff', 0.8, CRYSTAL); }); round(7, (a, i) => k.lump([cos(a) * 0.22, 0.03, sin(a) * 0.18], [0.24, 0.05, 0.2], skin, 0.8 + (i % 2) * 0.3, CRYSTAL)); return k.parts; }
    round(7, (a, i) => { const r = 0.36 + sin(t * 1.1 + i * 1.7) * 0.03 + (i % 3) * 0.05; k.lump([cos(a) * r, 0.045, sin(a) * r * 0.9], [0.32 - (i % 3) * 0.06, 0.11, 0.28 - (i % 3) * 0.05], skin, 0.8 + (i % 2) * 0.2, CRYSTAL); k.limb([cos(a) * r * 1.0, 0.04, sin(a) * r * 0.9], [cos(a) * r * 1.55, 0.02, sin(a) * r * 1.4], 0.08, skin, 0.9, CRYSTAL); });
    for (const [y, w] of [[0.1, 0.78], [0.24, 0.62], [0.38, 0.5], [0.5, 0.38], [0.6, 0.27]]) k.lump([at(y), y, fwd(y)], [w * (1 + sin(t * 1.5 + y * 5) * 0.03), 0.3, w * 0.92], skin, 0.85 + y * 0.7, CRYSTAL); k.limb([at(0.62), 0.6, fwd(0.62)], [at(0.95) + 0.04, 0.92 - hot * 0.12, fwd(0.95) - 0.03], 0.22, skin, 1.35, CRYSTAL, 'cone');
    both(s => { const h = [s * (0.44 - hot * 0.2), 0.4 + sin(t * 1.3 + s) * 0.03 - min(0, hit) * 0.3, 0.16 + hot * 0.42]; chain(k, [[s * 0.2 + at(0.3), 0.32, 0.05 + fwd(0.32)], [s * 0.36, 0.28, 0.1 + hot * 0.12], h], 0.13, 0.08, skin, 1.1, CRYSTAL); for (const c of [-1, 0, 1]) k.limb(h, [h[0] + c * 0.055, h[1] + 0.03, h[2] + 0.12], 0.045, skin, 1.3, CRYSTAL, 'cone'); k.lump([h[0], h[1] - 0.12 - sin(t * 0.9 + s) * 0.02, h[2]], [0.05, 0.08, 0.05], skin, 1.2, CRYSTAL); });
    k.lump([at(0.45) - 0.07, 0.6, fwd(0.6) + 0.11], [0.09, 0.07, 0.05], '#ffffff', 0.9, CRYSTAL); stare(k, [at(0.42), 0.43, fwd(0.42) + 0.23], 0.105, 0.16, glow, t); k.lump([at(0.27), 0.25 - hot * 0.02, fwd(0.27) + 0.28], [0.22, 0.05 + hot * 0.13, 0.05], glow, 0.7, EMISSIVE); return k.parts; },
  // A line crossed out so many times that it got up. One single stroke, still being drawn.
  scribble: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hot = clampHit(p), hit = p.hit || 0, n = 34, at = i => { const x = i / n, w = 0.13 + sin(x * PI) * 0.22; return [sin(i * 2.35 + t * 0.35) * w, 0.17 + x * 0.76 + sin(i * 4.1) * 0.035, cos(i * 1.72 + t * 0.27) * w * 0.55 + (hot * 0.3 + min(0, hit) * 0.2) * x * x]; };
    for (let i = 0; i < n; i++) k.limb(at(i), at(i + 1), 0.045 + (i % 3) * 0.008, skin, 0.75 + (i % 4) * 0.22, METAL, 'tube');
    both(s => { chain(k, [[s * 0.07, 0.22, 0], [s * 0.15, 0.12, 0.05], [s * 0.12, 0.01, 0.02], [s * 0.2, 0.01, 0.1]], 0.05, 0.04, skin, 1, METAL); const h = [s * (0.46 - hot * 0.2), 0.48 + sin(t * 1.4 + s * 2) * 0.04 - min(0, hit) * 0.4, 0.14 + hot * 0.46]; chain(k, [[s * 0.18, 0.62, 0.02], [s * 0.4, 0.62, 0.0], [s * 0.34, 0.5, 0.1 + hot * 0.2], h], 0.05, 0.035, skin, 1.2, METAL); for (const c of [-1, 0, 1]) k.limb(h, [h[0] + s * 0.03 + c * 0.05, h[1] - 0.06 + abs(c) * 0.03, h[2] + 0.12], 0.028, skin, 1.4, METAL, 'cone'); });
    // Struck out twice, in red.
    for (const y of [0.5, 0.57]) k.limb([-0.3, y - 0.04, 0.2 + hot * 0.1], [0.3, y + 0.05, 0.2 + hot * 0.1], 0.028, glow, 0.9, EMISSIVE, 'tube').flat = true; stare(k, [0, 0.75, 0.2 + hot * 0.18], 0.1, 0.12, glow, t); return k.parts; },
  // A pen that remembers the goose.
  quillbird: (skin, glow, p) => bird(p, { coat: skin, pale: '#fffaf0', beak: '#3a3a50', eye: glow, span: 0.7, pace: 4.2, more: (k, { H, y, z, t }) => {
    const w = sin(t * 1.4) * 0.03; k.limb([0, y + 0.06, -0.16 + z], [w, y + 0.62, -0.44 + z], [0.24, 0.03], skin, 1.1, SNOW, 'vane', [0, 0, 1]); k.limb([0, y + 0.06, -0.16 + z], [w, y + 0.62, -0.44 + z], [0.24, 0.03], skin, 0.9, SNOW, 'vane', [0, 0, -1]); k.limb([0, y - 0.02, -0.12 + z], [w, y + 0.6, -0.43 + z], 0.03, '#d8b878', 1, WOOD);
    both(s => k.limb([0, y + 0.05, -0.18 + z], [s * 0.2, y + 0.36, -0.44 + z], [0.16, 0.03], skin, 0.82, SNOW, 'vane', [0, 0, s])); for (const [i, a] of [0.5, 0.25, 0].entries()) k.limb([0, H[1] + 0.06, H[2] - 0.02 - i * 0.03], [0, H[1] + 0.2 - i * 0.03, H[2] - 0.08 - i * 0.06 + a * 0.05], [0.05, 0.08], skin, 1.15, SNOW, 'cone');
    // The beak is a nib: slit, gold, and never quite dry.
    k.limb([0, H[1] + 0.01, H[2] + 0.07], [0, H[1] - 0.07, H[2] + 0.36], [0.1, 0.07], '#e0b048', 1, METAL, 'cone'); k.lump([0, H[1] - 0.075, H[2] + 0.35], [0.05, 0.06, 0.05], '#24243f', 1.2, CRYSTAL); k.lump([0, H[1] - 0.16 - sin(t * 1.2) * 0.02, H[2] + 0.36], [0.045, 0.07, 0.045], '#24243f', 1.2, CRYSTAL);
  } }),
  // It is not closed. It is waiting. `stack`: the complete edition. `dog`: the one that barks.
  book: (skin, glow, p, o) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), page = '#f0e4c4', base = o.stack ? 0.42 : o.dog ? 0.2 : 0.1, open = (1 - (p.keeper?.drop || 0)) * max(0.1, 0.72 + sin(t * 1.2) * 0.05 - min(0, hit) * 0.9 - hot * 0.42), z = hot * 0.16;
    if (o.stack) for (const [i, [y, w, a, hex]] of [[0.01, 0.9, 0.12, '#3a4a78'], [0.15, 0.84, -0.16, '#6a7a3a'], [0.29, 0.88, 0.05, '#8a5a2c']].entries()) hinge(k, [0, 0, 0], [0, a + sin(t * 0.7 + i) * 0.02, 0], () => { k.limb([0, y, 0], [0, y + 0.13, 0], [w, 0.62], hex, 1, WOOD, 'block'); k.limb([0, y + 0.025, 0.02], [0, y + 0.105, 0.02], [w * 1.01 - 0.06, 0.62], page, 1, SNOW, 'block'); for (const x of [-0.25, 0.25]) k.limb([x, y - 0.002, 0.0], [x, y + 0.132, 0.0], [0.06, 0.64], '#e0b048', 1, METAL, 'block'); });
    else both(s => { if (o.dog) for (const q of [0.2, -0.2]) { chain(k, [[s * 0.26, 0.2, q], [s * 0.28, 0.1, q + 0.03], [s * 0.28, 0.02, q]], 0.1, 0.07, skin, 0.8, CLOTH); k.lump([s * 0.28, 0.03, q + 0.04], [0.11, 0.06, 0.14], page, 1, SNOW); } else for (const q of [0.2, -0.18]) foot(k, s, 0.3, q, 0.14, '#4a2028', t + q * 9); });
    const y0 = base, leaf = 0.62; hinge(k, [0, 0, 0], [0, sin(t * 0.8) * 0.03, 0], () => {
      k.limb([0, y0, 0], [0, y0 + 0.05, 0], [0.88, 0.7], skin, 0.8, WOOD, 'block'); k.limb([0, y0 + 0.05, 0.01], [0, y0 + 0.16, 0.01], [0.8, 0.64], page, 1, SNOW, 'block'); k.limb([-0.44, y0 + 0.13, -0.33], [0.44, y0 + 0.13, -0.33], 0.16, skin, 1.1, WOOD, 'tube'); for (const x of [-0.26, 0, 0.26]) k.limb([x - 0.03, y0 + 0.13, -0.33], [x + 0.03, y0 + 0.13, -0.33], 0.19, glow, 0.8, METAL, 'tube');
      // Loose leaves, between the two halves.
      for (let i = 1; i < 5; i++) { const a = open * i / 5 + sin(t * 1.9 + i * 1.4) * 0.03; hinge(k, [0, y0 + 0.15, -0.3], [-a, 0, 0], () => { k.limb([0, y0 + 0.15, -0.3], [0, y0 + 0.15, 0.24 + (i % 2) * 0.03], [0.76, 0.014], page, 0.86 + (i % 2) * 0.2, SNOW, 'block'); for (const x of [-0.2, 0.2]) k.limb([x, y0 + 0.165, -0.1], [x, y0 + 0.165, 0.16], [0.22, 0.012], '#8a7a68', 1, SNOW, 'block'); }); }
      hinge(k, [0, y0 + 0.17, -0.3], [-open, 0, 0], () => {
        k.limb([0, y0 + 0.17, 0], [0, y0 + 0.28, 0], [0.8, leaf], page, 1.05, SNOW, 'block'); k.limb([0, y0 + 0.28, 0], [0, y0 + 0.33, 0], [0.88, 0.7], skin, 1, WOOD, 'block'); both(s => { for (const q of [-0.28, 0.28]) k.limb([s * 0.38, y0 + 0.325, q], [s * 0.38, y0 + 0.345, q], [0.14, 0.14], glow, 0.9, METAL, 'block'); }); k.limb([0, y0 + 0.325, 0], [0, y0 + 0.34, 0], [0.34, 0.3], glow, 0.7, METAL, 'block');
        for (const x of [-0.33, -0.2, -0.07, 0.07, 0.2, 0.33]) k.limb([x, y0 + 0.2, 0.31], [x, y0 + 0.04, 0.33], [0.09, 0.05], '#fffbe8', 1.1, SNOW, 'cone'); both(s => { k.lump([s * 0.21, y0 + 0.37, 0.24], [0.2, 0.17, 0.17], skin, 1.25, CLOTH); k.eye([s * 0.21, y0 + 0.37, 0.31], 0.13, glow); k.lump([s * 0.21 + sin(t * 0.6) * 0.015, y0 + 0.36, 0.36], [0.05, 0.09, 0.04], '#180810', 1, CRYSTAL); if (o.dog) k.limb([s * 0.34, y0 + 0.35, -0.02], [s * (0.48 + sin(t * 1.3) * 0.01), y0 + 0.2, 0.06], [0.15, 0.03], '#d84050', 1, CLOTH, 'block'); }); if (o.dog) k.lump([0, y0 + 0.27, 0.37], [0.14, 0.1, 0.09], '#1c1418', 1, CRYSTAL);
      });
      for (const x of [-0.27, -0.13, 0, 0.13, 0.27]) k.limb([x, y0 + 0.13, 0.31], [x, y0 + 0.28, 0.34], [0.085, 0.05], '#fffbe8', 1, SNOW, 'cone'); chain(k, [[0.03, y0 + 0.17, 0.0], [0.03, y0 + 0.19, 0.3], [0.05 + sin(t * 1.5) * 0.02, y0 + 0.13 + hot * 0.1, 0.44 + hot * 0.14], [0.06 + sin(t * 1.5) * 0.04, y0 + 0.02 + hot * 0.14, 0.5 + hot * 0.26]], 0.15, 0.1, '#e04858', 1, CLOTH);
      if (o.dog) chain(k, [[0, y0 + 0.1, -0.38], [sin(t * 4) * 0.05, y0 + 0.2, -0.5], [sin(t * 4) * 0.11, y0 + 0.34, -0.54]], 0.07, 0.05, '#d84050', 1, CLOTH);
      if (o.stack) both(s => { const h = [s * (0.56 - hot * 0.16), y0 + 0.06 + sin(t * 1.2 + s) * 0.03 - min(0, hit) * 0.4, 0.3 + hot * 0.36]; chain(k, [[s * 0.42, y0 + 0.1, 0], [s * 0.62, y0 - 0.02, 0.1], h], 0.06, 0.05, '#e0b048', 0.9, METAL); for (let i = -1; i < 2; i++) k.limb(h, [h[0] + i * 0.05, h[1] + 0.02, h[2] + 0.17], [0.045, 0.02], page, 1, SNOW, 'cone'); });
    }); if (z) for (const part of k.parts) if (part.y > base * 0.7) part.dz += z; return k.parts; },
  // Eight arms, all of them writing. `helmet`: the one that went down to read the bottom.
  octopus: (skin, glow, p, o) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), y = 0.34 + sin(t * 1.2) * 0.012;
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + PI / 8, c = cos(a), s = sin(a), front = s > 0.7, wave = q => sin(t * 1.3 + i * 1.1 - q * 3) * 0.045 * q;
      const { load = 0, sink = 0, drop = 0 } = p.keeper || {};
      const pts = spine(6, q => {
        const lash = p.keeper && front ? sin(q*PI)*q*.37*hot : 0;
        const r = .16 + q*(.42 + .17*sink) - q*q*.21*drop;
        const lift = front ? q*q*(.34+hot*.12-min(0,hit)*.3+load*.27) : max(0,q-.7)*.4;
        return [c*r-s*wave(q)*1.4 + q*q*drop*.19*s,
          max(.04,.24-q*.36+lift) + (front ? wave(q)*.5 : 0) + lash,
          s*r*.92 + c*wave(q)*1.4 + (front ? hot*.34*q : 0) - c*drop*q*q*.23];
      });
      chain(k, pts, 0.17, 0.05, skin, 0.9, CRYSTAL); for (const j of [1, 2, 3, 4]) k.lump([pts[j][0], pts[j][1] - 0.02, pts[j][2] + 0.05 * (front ? 1 : s)], [0.07 - j * 0.008, 0.055, 0.05], '#f0c8d0', 1, CRYSTAL);
      if (front && !o.helmet) { const e = pts[5]; k.limb([e[0], e[1] - 0.1, e[2] + 0.07], [e[0] - c * 0.12, e[1] + 0.32, e[2] - 0.06], [0.15, 0.02], '#fff4e0', 1, SNOW, 'vane', [c, 0, 0]); k.limb([e[0], e[1] - 0.04, e[2] + 0.04], [e[0] + c * 0.02, e[1] - 0.2, e[2] + 0.13], 0.045, '#e0b048', 1, METAL, 'cone'); k.lump([e[0] + c * 0.02, e[1] - 0.2, e[2] + 0.13], [0.05, 0.06, 0.05], '#ff4848', 1, EMISSIVE); }
      if (front && o.helmet) { const e = pts[5]; k.limb([e[0], e[1] - 0.08, e[2]], [e[0], e[1] + 0.2, e[2] + 0.1], 0.03, '#8a6a44', 1, WOOD, 'tube'); if (c > 0) for (const q of [-1, 0, 1]) k.limb([e[0] + q * 0.045, e[1] + 0.2, e[2] + 0.1], [e[0] + q * 0.05, e[1] + 0.36, e[2] + 0.15], 0.03, '#d8dce8', 1, METAL, 'cone'); else k.lump([e[0], e[1] + 0.22, e[2] + 0.1], [0.13, 0.17, 0.13], '#ffe0a0', 1, EMISSIVE); } }
    k.lump([0, y - 0.03, 0.02], [0.46, 0.28, 0.44], skin, 0.85, CRYSTAL); const sway = sin(t * 0.8) * 0.02;
    if (o.helmet) { const b = '#d09848', c = [0, y + 0.3, 0]; k.lump(c, [0.58, 0.56, 0.56], b, 1, METAL); ring(k, [0, y + 0.06, 0], 0.25, 0.07, b, 0.75, METAL, 10); round(5, a => k.lump([cos(a) * 0.28, y + 0.08, sin(a) * 0.28], [0.05, 0.05, 0.05], '#ffe0a0', 1, METAL)); k.lump([0, c[1], 0.18], [0.36, 0.34, 0.22], '#12243a', 1.1, CRYSTAL); round(10, (a, i) => k.lump([cos(a) * 0.19, c[1] + sin(a) * 0.18, 0.24], [0.07, 0.07, 0.07], b, i % 2 ? 1.3 : 1.05, METAL)); both(s => { k.lump([s * 0.27, c[1] + 0.02, 0.05], [0.09, 0.2, 0.2], b, 1.2, METAL); k.lump([s * 0.3, c[1] + 0.02, 0.05], [0.06, 0.12, 0.12], '#7ad0ff', 0.8, CRYSTAL); }); stare(k, [0, c[1] + 0.01, 0.27], 0.075, 0.095, glow, t); chain(k, [[0, c[1] + 0.27, -0.08], [0.06, c[1] + 0.4, -0.2], [0.2 + sway, c[1] + 0.36, -0.36], [0.3 + sway * 2, c[1] + 0.12, -0.46]], 0.075, 0.075, '#6a4a3a', 1.1, CLOTH); return k.parts; }
    for (const [q, w] of [[0.1, 0.56], [0.26, 0.6], [0.42, 0.5], [0.54, 0.34]]) k.lump([sway * q * 3, y + q, -q * 0.22 + hot * 0.05], [w, 0.34, w * 0.94], skin, 0.9 + q * 0.5, CRYSTAL); for (const [x, q, z] of [[-0.16, 0.42, 0.1], [0.13, 0.5, 0.05], [0.2, 0.32, 0.08], [-0.05, 0.6, 0.0]]) k.lump([x + sway, y + q, z], [0.1, 0.07, 0.09], skin, 1.6, CRYSTAL);
    // Spectacles, for the small mistakes.
    both(s => { k.lump([s * 0.15, y + 0.17, 0.2], [0.2, 0.2, 0.15], skin, 1.25, CRYSTAL); k.eye([s * 0.15, y + 0.18, 0.28], 0.15, glow); k.lump([s * 0.15 + sin(t * 0.5) * 0.02, y + 0.175, 0.345], [0.11, 0.04, 0.04], '#0c0810', 1, CRYSTAL); round(9, a => k.lump([s * 0.15 + cos(a) * 0.115, y + 0.18 + sin(a) * 0.11, 0.33], [0.045, 0.045, 0.03], '#ffe8b0', 1, METAL)); }); k.limb([-0.05, y + 0.2, 0.34], [0.05, y + 0.2, 0.34], 0.03, '#ffe8b0', 1, METAL, 'tube'); return k.parts; },
  // A shard of voice with a ring of books around it. When it strikes, it points.
  index: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hot = clampHit(p), y = 0.55 + sin(t * 1.1) * 0.02;
    hinge(k, [0, y, 0], [hot * 0.35, t * 0.3, 0], () => { k.limb([0, y - 0.02, 0], [0, y + 0.48, 0], [0.32, 0.32], glow, 0.85, CRYSTAL, 'cone'); k.limb([0, y + 0.0, 0], [0, y - 0.44, 0], [0.32, 0.32], glow, 0.65, CRYSTAL, 'cone'); round(4, a => k.limb([cos(a) * 0.13, y - 0.1, sin(a) * 0.13], [cos(a) * 0.2, y + 0.2, sin(a) * 0.2], 0.08, glow, 1.15, CRYSTAL, 'crystal')); });
    stare(k, [0, y + 0.08, 0.17], 0.075, 0.085, '#ffe9a0', t); k.limb([0, y - 0.05, 0.15], [0, y - 0.05 - hot * 0.02, 0.22 + hot * 0.7], [0.05 + hot * 0.06, 0.05 + hot * 0.06], '#ffffff', 1, EMISSIVE, 'cone').flat = true;
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * 0.22, r = 0.52 - hot * 0.06, c = [cos(a) * r, y - 0.06 + sin(i * 2.3 + t * 0.6) * 0.16, sin(a) * r * 0.92], flap = 0.45 + sin(t * 1.2 + i * 1.3) * 0.22, n = [cos(a), 0, sin(a)], s = [-sin(a), 0, cos(a)];
      both(b => { const e = [c[0] + s[0] * b * cos(flap) * 0.16, c[1] + sin(flap) * 0.16, c[2] + s[2] * b * cos(flap) * 0.16]; k.limb(c, e, [0.2, 0.035], skin, 0.8 + (i % 3) * 0.3, WOOD, 'block', n); k.limb([c[0], c[1] + 0.03, c[2]], [e[0], e[1] + 0.025, e[2]], [0.17, 0.03], '#f0e4c4', 1, SNOW, 'block', n); }); k.lump([c[0], c[1] + 0.13, c[2]], [0.035, 0.05, 0.035], glow, 1, EMISSIVE); }
    ring(k, [0, y - 0.2, 0], 0.3, 0.022, glow, 0.9, EMISSIVE, 12, 0.3); return k.parts; },

  // --- The feast ----------------------------------------------------------------------
  // Six legs, one idea: the crumb. It pulls it on a cart.
  ant: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hot = clampHit(p), y = 0.36 + sin(t * 1.7) * 0.01, z = hot * 0.12;
    k.lump([0, y + 0.06, -0.3], [0.38, 0.34, 0.46], skin, 0.85, CRYSTAL); for (const q of [-0.18, -0.3, -0.42]) k.lump([0, y + 0.075, q], [0.4 - abs(q + 0.3) * 0.5, 0.35 - abs(q + 0.3) * 0.5, 0.045], skin, 1.6, CRYSTAL); k.lump([0, y, 0.02 + z * 0.5], [0.22, 0.2, 0.3], skin, 1.05, CRYSTAL);
    const H = [0, y + 0.09 - hot * 0.04, 0.32 + z]; k.limb([0, y, 0.1], H, 0.1, skin, 0.7, CRYSTAL); k.lump(H, [0.32, 0.28, 0.28], skin, 1.2, CRYSTAL); both(s => { for (let i = 0; i < 3; i++) legs(k, s, i, [s * 0.09, y - 0.03, 0.1 - i * 0.08 + z * 0.5], [s * 0.42, 0, 0.28 - i * 0.3], 0.44, 0.045, skin, t, CRYSTAL);
      const w = sin(t * 1.8 + s) * 0.03; chain(k, [[s * 0.07, H[1] + 0.11, H[2] + 0.05], [s * 0.17, H[1] + 0.27 + w, H[2] + 0.09], [s * 0.23, H[1] + 0.2 + w, H[2] + 0.27]], 0.035, 0.025, skin, 1.1, CRYSTAL); k.lump([s * 0.23, H[1] + 0.2 + w, H[2] + 0.28], [0.05, 0.05, 0.05], glow, 1, EMISSIVE); const open = 0.03 + hot * 0.07; k.limb([s * 0.08, H[1] - 0.07, H[2] + 0.1], [s * (0.09 + open), H[1] - 0.09, H[2] + 0.2], 0.06, '#e8a050', 1, CRYSTAL); k.limb([s * (0.09 + open), H[1] - 0.09, H[2] + 0.2], [s * (0.01 + open), H[1] - 0.09, H[2] + 0.29], 0.05, '#ffc870', 1, CRYSTAL, 'cone'); k.eye([s * 0.11, H[1] + 0.04, H[2] + 0.1], 0.1, glow); k.lump([s * 0.115, H[1] + 0.04, H[2] + 0.145], [0.04, 0.055, 0.03], '#1a0c08', 1, CRYSTAL); });
    // A slice of cake, tied down.
    k.limb([0, y + 0.22, -0.3], [0, y + 0.3, -0.3], [0.36, 0.36], '#e8c078', 1, SOIL, 'block'); k.limb([0, y + 0.3, -0.3], [0, y + 0.35, -0.3], [0.37, 0.37], '#fff0dc', 1, SNOW, 'block'); k.limb([0, y + 0.35, -0.3], [0, y + 0.43, -0.3], [0.36, 0.36], '#e8c078', 0.95, SOIL, 'block'); k.limb([0, y + 0.43, -0.3], [0, y + 0.48, -0.3], [0.38, 0.38], '#f08098', 1, SNOW, 'block'); k.lump([0, y + 0.54, -0.3], [0.13, 0.13, 0.13], '#e02838', 1, CRYSTAL); both(s => k.limb([s * 0.19, y + 0.1, -0.3], [s * 0.05, y + 0.5, -0.3], 0.022, '#c8b088', 1, CLOTH, 'tube')); return k.parts; },
  // A bread knife that nobody holds, with a fork and a spoon for arms.
  cutlery: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p);
    both(s => { const lift = max(0, sin(t * 1.6 + s * 1.6)) ** 4 * 0.03; k.limb([s * 0.05, 0.16, 0], [s * 0.1, 0.03 + lift, 0.02], 0.045, '#5a3420', 1, WOOD); k.lump([s * 0.1, 0.03 + lift, 0.06], [0.11, 0.06, 0.19], '#5a3420', 1.2, WOOD); });
    hinge(k, [0, 0.14, 0], [hot * 0.75 + min(0, hit) * 0.5, 0, sin(t * 1.1) * 0.05], () => {
      k.limb([0, 0.12, 0], [0, 0.4, 0], [0.17, 0.13], '#7a4a2c', 1, WOOD, 'tube'); for (const y of [0.18, 0.26, 0.34]) k.lump([0, y, 0.06], [0.045, 0.045, 0.03], '#f0c868', 1, METAL); k.limb([0, 0.385, 0], [0, 0.43, 0], [0.26, 0.15], '#f0c868', 0.95, METAL, 'tube'); k.limb([0, 0.42, 0], [0, 0.88, 0], [0.21, 0.04], skin, 1, METAL, 'block'); k.limb([-0.085, 0.42, 0], [-0.085, 0.93, 0], [0.045, 0.06], skin, 0.75, METAL, 'block'); k.limb([-0.0, 0.87, 0], [-0.07, 1.1, 0], [0.21, 0.045], skin, 1.1, METAL, 'cone');
      for (let i = 0; i < 6; i++) k.limb([0.08, 0.45 + i * 0.075, 0], [0.155, 0.485 + i * 0.075, 0], [0.075, 0.035], skin, 1.5, METAL, 'cone'); stare(k, [0.0, 0.7, 0.035], 0.055, 0.075, glow, t); k.limb([-0.05, 0.59 + hot * 0.01, 0.03], [0.05, 0.6, 0.03], [0.022 + hot * 0.05, 0.02], '#2a1014', 1, CRYSTAL, 'tube'); });
    both(s => { const h = [s * (0.32 - hot * 0.12), 0.36 + sin(t * 1.3 + s) * 0.03 - min(0, hit) * 0.3, 0.1 + hot * 0.36], up = [h[0] + s * 0.06, h[1] + 0.36 - hot * 0.2, h[2] + 0.02 + hot * 0.24], mid = q => h.map((v, i) => v + (up[i] - v) * q); k.limb([s * 0.08, 0.32, 0.02 + hot * 0.12], h, 0.04, '#5a3420', 1.2, WOOD); k.limb(mid(-0.35), mid(0.6), 0.04, skin, 1, METAL, 'tube');
      if (s > 0) { k.limb([mid(0.62)[0] - 0.07, mid(0.62)[1], mid(0.62)[2]], [mid(0.62)[0] + 0.07, mid(0.62)[1], mid(0.62)[2]], 0.05, skin, 1.1, METAL, 'tube'); for (const c of [-1, 0, 1]) k.limb([mid(0.62)[0] + c * 0.055, mid(0.62)[1], mid(0.62)[2]], [up[0] + c * 0.055, up[1], up[2]], 0.032, skin, 1.35, METAL, 'cone'); } else { k.lump(mid(0.86), [0.16, 0.22, 0.06], skin, 1.2, METAL); k.lump([mid(0.86)[0], mid(0.86)[1], mid(0.86)[2] + 0.025], [0.1, 0.15, 0.04], skin, 0.75, METAL); } }); return k.parts; },
  // It trembles. That is not fear.
  pudding: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), x = y => sin(t * 2.6 - y * 3) * 0.06 * y, z = y => (hot * 0.42 + min(0, hit) * 0.35 + sin(t * 2.1) * 0.02) * y * y, wide = y => 0.8 - y * 0.42, high = 1 + sin(t * 2.6) * 0.012, brown = '#8a4016';
    k.limb([0, 0.0, 0], [0, 0.035, 0], [1.02, 0.98], '#f0ece4', 0.9, CRYSTAL, 'tube'); k.limb([0, 0.03, 0], [0, 0.05, 0], [0.88, 0.84], '#7aa0d0', 1, CRYSTAL, 'tube');
    for (let i = 0; i < 6; i++) { const y = 0.05 + i * 0.088, w = wide(y); k.limb([x(y), y * high, z(y)], [x(y + 0.09), (y + 0.095) * high, z(y + 0.09)], [w, w * 0.94], i > 4 ? brown : skin, i > 4 ? 1.1 : 0.92 + (i % 2) * 0.16, CRYSTAL, 'tube'); }
    const top = 0.58; k.lump([x(top), top * high, z(top)], [0.58, 0.13, 0.54], brown, 1.25, CRYSTAL); round(9, (a, i) => { const drip = 0.16 + (i * 7 % 5) * 0.055, low = top - drip, r = wide(low) * 0.5; k.limb([x(top) + cos(a) * 0.27, top, z(top) + sin(a) * 0.25], [x(low) + cos(a) * r, low, z(low) + sin(a) * r * 0.94], [0.12, 0.06], brown, 1.15, CRYSTAL, 'tube'); k.lump([x(low) + cos(a) * r, low, z(low) + sin(a) * r * 0.94], [0.13, 0.11, 0.09], brown, 1.4, CRYSTAL); });
    for (const [y, w] of [[0.66, 0.3], [0.73, 0.21], [0.79, 0.12]]) k.lump([x(y), y, z(y)], [w, 0.12, w], '#fff8ec', 1, SNOW); k.lump([x(0.86) + 0.01, 0.88, z(0.86)], [0.15, 0.15, 0.15], '#e82840', 1.1, CRYSTAL); k.limb([x(0.86) + 0.01, 0.94, z(0.86)], [x(1) + 0.08, 1.07, z(0.9)], 0.02, '#6a8a3a', 1, GRASS, 'tube');
    const f = 0.36, face = z(f) + wide(f) * 0.47; stare(k, [x(f), f, face], 0.13, 0.12, glow, t); both(s => k.limb([x(f) + s * 0.05, f + 0.075, face + 0.03], [x(f) + s * 0.2, f + 0.12, face], 0.035, brown, 1, CRYSTAL, 'tube')); k.lump([x(0.2), 0.2, z(0.2) + wide(0.2) * 0.475], [0.24, 0.05 + hot * 0.14, 0.05], '#4a1410', 1, CRYSTAL); for (const q of [-0.06, 0.06]) k.lump([x(0.2) + q, 0.215 + hot * 0.04, z(0.2) + wide(0.2) * 0.49], [0.05, 0.04, 0.04], '#fff8ec', 1, SNOW);
    k.limb([x(0.5) + 0.2, 0.45, z(0.5) - 0.1], [x(0.9) + 0.42, 0.98, z(0.8) - 0.22], 0.04, '#d8dce8', 1.1, METAL, 'tube'); k.lump([x(0.9) + 0.42, 0.98, z(0.8) - 0.22], [0.09, 0.12, 0.05], '#d8dce8', 1.2, METAL); return k.parts; },
  // Short, stout, about to whistle.
  teapot: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), boil = 0.012 + max(0, sin(t * 2.3)) * 0.02 + hot * 0.14 - min(0, hit) * 0.1;
    both(s => { for (const q of [0.16, -0.16]) foot(k, s, 0.2, q, 0.13, '#e0b048', t + q * 7, METAL); });
    hinge(k, [0, 0.12, 0], [hot * 0.42 + min(0, hit) * 0.4, 0, sin(t * 1.3) * 0.025], () => {
      k.lump([0, 0.37, 0], [0.72, 0.56, 0.68], skin, 1, CRYSTAL); k.lump([0, 0.3, 0], [0.66, 0.36, 0.62], skin, 0.85, CRYSTAL); k.limb([0, 0.1, 0], [0, 0.16, 0], [0.42, 0.4], '#e0b048', 0.9, METAL, 'tube'); k.limb([0, 0.6, 0], [0, 0.65, 0], [0.44, 0.42], '#e0b048', 1.1, METAL, 'tube');
      // Spout in front, handle behind: it pours when it bows.
      const sp = [[0.0, 0.28, 0.3], [0.0, 0.3, 0.46], [0.0, 0.46, 0.54], [0.0, 0.62, 0.62]]; chain(k, sp, 0.2, 0.1, skin, 1.1, CRYSTAL); k.limb(sp[3], [0, 0.66, 0.65], 0.14, '#e0b048', 1, METAL, 'tube'); chain(k, [[0, 0.56, -0.26], [0, 0.62, -0.44], [0, 0.5, -0.56], [0, 0.32, -0.52], [0, 0.22, -0.32]], 0.09, 0.08, '#e0b048', 1, METAL);
      both(s => { const c = [s * 0.29, 0.31, 0.19]; round(5, a => k.lump([c[0] + cos(a) * 0.035 * s, c[1] + sin(a) * 0.055, c[2] - cos(a) * 0.035], [0.065, 0.065, 0.065], '#f07888', 1, CRYSTAL)); k.lump([c[0] + s * 0.02, c[1], c[2] + 0.02], [0.05, 0.05, 0.05], '#ffe890', 1, CRYSTAL); k.lump([s * 0.19, 0.17 + 0.03, 0.2], [0.12, 0.05, 0.08], '#6ab070', 1, GRASS); });
      both(s => { k.eye([s * 0.17, 0.48, 0.27], 0.13, glow); k.lump([s * 0.165 + sin(t * 0.6) * 0.012, 0.48, 0.32], [0.05, 0.075, 0.04], '#1a1018', 1, CRYSTAL); k.limb([s * 0.08, 0.545, 0.29], [s * 0.24, 0.6, 0.22], 0.035, skin, 0.5, CRYSTAL, 'tube'); });
      hinge(k, [0, 0.65, -0.16], [-boil * 1.8, 0, sin(t * 2.3) * 0.03], () => { k.lump([0, 0.66, 0], [0.4, 0.17, 0.38], skin, 1.12, CRYSTAL); k.lump([0, 0.785, 0], [0.12, 0.12, 0.12], glow, 1, METAL); }, [0, boil * 0.4, 0]);
      for (let i = 0; i < 3; i++) k.lump([sin(t * 0.9 + i * 2) * 0.03, 0.72 + i * 0.09 + sin(t * 1.1 + i) * 0.02, 0.69 + i * 0.03 + cos(t * 0.8 + i) * 0.02], [0.08 + i * 0.03, 0.075 + i * 0.025, 0.08 + i * 0.03], '#f4f8ff', 1 - i * 0.12, SNOW);
      if (hot > 0.3) { const w = 0.14 * hot; k.limb([0, 0.62, 0.66], [0, 0.5, 0.66 + hot * 0.34], [w, w], '#ffe0a0', 1, EMISSIVE, 'cone').flat = true; }
    }); return k.parts; },
  // Four tiers, and somebody inside. The upper two are the lid.
  cake: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), tier = (y, w, icing, i) => hinge(k, [0, y, 0], [0, sin(t * 0.5 + i * 1.4) * 0.12, 0], () => {
        k.limb([0, y, 0], [0, y + 0.15, 0], [w, w * 0.95], '#e0b070', 1, SOIL, 'tube'); k.limb([0, y + 0.055, 0], [0, y + 0.085, 0], [w * 1.015, w * 0.965], '#e05068', 1, CRYSTAL, 'tube'); k.limb([0, y + 0.135, 0], [0, y + 0.18, 0], [w * 1.06, w], icing, 1, SNOW, 'tube');
        const n = 8 + (3 - i) * 2; round(n, (a, j) => { const r = w * 0.5; k.limb([cos(a) * r, y + 0.16, sin(a) * r * 0.95], [cos(a) * r * 1.02, y + 0.09 - (j % 2) * 0.03, sin(a) * r * 0.97], 0.06, icing, 0.95, SNOW, 'tube'); if (j % 2) k.lump([cos(a) * r * 0.86, y + 0.2, sin(a) * r * 0.82], [0.08, 0.08, 0.08], j % 4 === 1 ? '#f02c44' : '#fff4e4', 1.1, CRYSTAL); }); });
    tier(0.0, 0.92, '#fff4e4', 0); tier(0.18, 0.72, skin, 1); k.lump([0, 0.42, 0], [0.5, 0.16 + hot * 0.12, 0.46], '#2c0c1c', 1, CLOTH); stare(k, [0, 0.42 + hot * 0.03, 0.22], 0.1, 0.1, glow, t);
    hinge(k, [0, 0.42, -0.24], [-(0.1 + sin(t * 1.2) * 0.025 + hot * 0.4 - min(0, hit) * 0.2), 0, 0], () => { tier(0.47, 0.54, '#fff4e4', 2); for (const x of [-0.15, -0.05, 0.05, 0.15]) k.limb([x, 0.48, 0.24 - abs(x) * 0.3], [x, 0.38, 0.25 - abs(x) * 0.3], 0.06, '#fff8f0', 1.1, SNOW, 'cone'); tier(0.65, 0.36, skin, 3);
      for (const x of [-0.1, 0.1]) { k.limb([x, 0.82, 0], [x, 0.96, 0], 0.045, '#e8e0ff', 1, SNOW, 'tube'); k.fire([x, 0.955, 0], [0.09, 0.15, 0.09], glow, 1, 0.08); } k.limb([0, 0.82, 0.02], [0, 0.94, 0.02], [0.1, 0.09], '#ffffff', 1, SNOW, 'cone'); k.lump([0, 0.97, 0.02], [0.07, 0.07, 0.07], '#f0c8a0', 1, CLOTH); });
    both(s => { const h = [s * (0.52 - hot * 0.2), 0.38 + sin(t * 1.3 + s) * 0.03 - min(0, hit) * 0.35, 0.22 + hot * 0.38]; chain(k, [[s * 0.33, 0.3, 0.05], [s * 0.52, 0.24, 0.1], h], 0.12, 0.1, '#fff4e4', 1, SNOW); k.lump(h, [0.16, 0.14, 0.16], skin, 1.1, SNOW); k.limb(h, [h[0], h[1] + 0.2 - hot * 0.1, h[2] + 0.1 + hot * 0.16], 0.05, '#f8f0ff', 1, CRYSTAL, 'tube'); for (const q of [0.3, 0.65]) k.lump([h[0], h[1] + (0.2 - hot * 0.1) * q, h[2] + (0.1 + hot * 0.16) * q], [0.06, 0.03, 0.06], '#f04058', 1, CRYSTAL); }); return k.parts; },

  // --- Snow, sea and earth --------------------------------------------------------------
  // A fish of the great deep with a lamp of its own. `gaze`: all of it is one eye.
  angler: (skin, glow, p, o) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), y = 0.42 + sin(t * 1.3) * 0.015, z = hot * 0.16, jaw = 0.32 + sin(t * 1.0) * 0.04 + hot * 0.34 - min(0, hit) * -0.25;
    k.lump([0, y, -0.1 + z], [0.62, 0.62, 0.74], skin, 0.85, CRYSTAL); k.lump([0, y + 0.08, -0.06 + z], [0.5, 0.56, 0.62], skin, 1.1, CRYSTAL); k.limb([0, y + 0.02, -0.3 + z], [0, y + 0.03, -0.6], [0.36, 0.38], skin, 0.85, CRYSTAL, 'taper');
    hinge(k, [0, y, -0.55], [0, sin(t * 1.9) * 0.3, 0], () => { for (const [a, l] of [[0.75, 0.3], [0.25, 0.24], [-0.25, 0.24], [-0.75, 0.3]]) k.limb([0, y + 0.03, -0.55], [0, y + 0.03 + sin(a) * l, -0.55 - cos(a) * l], [0.13, 0.03], skin, 1.35 - abs(a) * 0.2, CRYSTAL, 'tube', [0, 1, 0]); });
    const M = [0, y - 0.02, 0.18 + z]; k.lump([0, M[1] - 0.02, M[2] + 0.02], [0.46, 0.3, 0.2], '#30101c', 1, CLOTH); k.limb([-0.25, M[1] + 0.08, M[2] + 0.02], [0.25, M[1] + 0.08, M[2] + 0.02], 0.13, skin, 1.25, CRYSTAL, 'tube'); for (const [i, x] of [-0.21, -0.13, -0.045, 0.045, 0.13, 0.21].entries()) k.limb([x, M[1] + 0.05, M[2] + 0.07], [x * 0.96, M[1] - 0.06 - (i % 2) * 0.05, M[2] + 0.1], 0.045, '#fff4d8', 1.1, SNOW, 'cone');
    hinge(k, [0, M[1] - 0.05, M[2] - 0.2], [jaw * 0.6, 0, 0], () => { k.lump([0, M[1] - 0.17, M[2] - 0.02], [0.54, 0.22, 0.44], skin, 0.95, CRYSTAL); k.limb([-0.25, M[1] - 0.1, M[2] + 0.12], [0.25, M[1] - 0.1, M[2] + 0.12], 0.11, skin, 1.2, CRYSTAL, 'tube'); for (const [i, x] of [-0.2, -0.12, -0.04, 0.04, 0.12, 0.2].entries()) k.limb([x, M[1] - 0.08, M[2] + 0.15], [x * 0.96, M[1] + 0.06 + (i % 2) * 0.05, M[2] + 0.18], 0.045, '#fff4d8', 1.1, SNOW, 'cone'); });
    both(s => { const flap = sin(t * 1.6 + s) * 0.05; k.limb([s * 0.27, y - 0.05, z], [s * 0.54, y - 0.1 + flap, -0.12 + z], [0.2, 0.03], skin, 1.35, CRYSTAL, 'vane', [0, 0, 1]); chain(k, [[s * 0.16, y - 0.24, -0.02 + z * 0.5], [s * 0.24, 0.12, 0.04], [s * 0.24, 0.03, 0.12]], 0.12, 0.09, skin, 0.75, CRYSTAL); for (const c of [-1, 0, 1]) k.limb([s * 0.24, 0.04, 0.1], [s * 0.24 + c * 0.08, 0.02, 0.23], 0.05, skin, 1.2, CRYSTAL, 'cone'); for (const [q, v] of [[-0.02, 0.1], [-0.14, 0], [-0.26, 0.09], [-0.36, 0]]) k.eye([s * (0.29 - abs(q + 0.14) * 0.16), y + v, q + z], 0.05, glow); });
    for (const [i, q] of [0.06, -0.06, -0.18, -0.3].entries()) k.limb([0, y + 0.31 - i * 0.02, q + z], [0, y + 0.47 - i * 0.03, q - 0.1 + z], [0.03, 0.09], skin, 1.4, CRYSTAL, 'cone');
    if (o.gaze) { const e = [0, y + 0.27, 0.2 + z]; k.lump(e, [0.44, 0.4, 0.3], '#f8f4ec', 1, CRYSTAL); round(12, (a, i) => k.lump([cos(a) * 0.21, e[1] + sin(a) * 0.19, e[2] + 0.06], [0.11, 0.09, 0.12], skin, i % 2 ? 1.35 : 1.1, CRYSTAL)); const g = sin(t * 0.5) * 0.035; k.lump([g, e[1], e[2] + 0.12], [0.24, 0.25, 0.09], glow, 1, EMISSIVE); k.lump([g * 1.2, e[1], e[2] + 0.16], [0.08 + hot * 0.06, 0.2, 0.06], '#0c1420', 1, CRYSTAL); k.lump([g - 0.05, e[1] + 0.06, e[2] + 0.18], [0.05, 0.05, 0.03], '#ffffff', 1, EMISSIVE); }
    else { const w = sin(t * 1.1) * 0.05; const l = [[0, y + 0.32, 0.08 + z], [w * 0.3, y + 0.52, 0.16 + z], [w * 0.7, y + 0.58, 0.34 + z], [w, y + 0.48 - hot * 0.06, 0.5 + z + hot * 0.1]]; chain(k, l, 0.055, 0.035, skin, 1.4, CRYSTAL); k.lump(l[3], [0.17, 0.17, 0.17], glow, 1, EMISSIVE); k.lump([l[3][0], l[3][1] + 0.08, l[3][2]], [0.1, 0.06, 0.1], skin, 1.3, CRYSTAL); round(4, a => k.limb([l[3][0], l[3][1] - 0.05, l[3][2]], [l[3][0] + cos(a) * 0.08, l[3][1] - 0.16, l[3][2] + sin(a) * 0.08], 0.025, glow, 0.8, EMISSIVE)); stare(k, [0, y + 0.2, 0.2 + z], 0.17, 0.1, '#f4fff0', t); }
    return k.parts; },
  // Three balls of old snow, a scarf, and too many winters alone.
  snowman: (skin, glow, p, o) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), scarf = o.scarf || '#d03c30', y = sin(t * 1.4) * 0.006, twig = '#6a4830';
    round(9, (a, i) => k.lump([cos(a) * 0.29, 0.04, sin(a) * 0.27], [0.24, 0.11, 0.22], skin, i % 2 ? 0.85 : 1, SNOW)); k.lump([0, 0.22, 0], [0.62, 0.46, 0.58], skin, 0.9, SNOW);
    hinge(k, [0, 0.3, 0], [hot * 0.35 + min(0, hit) * 0.3, 0, sin(t * 0.9) * 0.03], () => {
      k.lump([0, 0.5 + y, 0], [0.47, 0.38, 0.44], skin, 1, SNOW); for (const [v, q] of [[0.42, 0.2], [0.5, 0.22], [0.58, 0.2]]) k.lump([0, v, q], [0.055, 0.055, 0.04], '#201c24', 1, STONE); k.lump([-0.1, 0.56, 0.1], [0.22, 0.12, 0.2], '#ffffff', 1, SNOW);
      hinge(k, [0, 0.66, 0], [0, sin(t * 0.55) * 0.22, sin(t * 0.8) * 0.05], () => { const h = 0.8 + y; k.lump([0, h, 0.01], [0.34, 0.32, 0.33], skin, 1.05, SNOW); k.limb([0, h - 0.0, 0.15], [0, h - 0.03, 0.37], 0.075, '#f08a30', 1.1, SOIL, 'cone'); both(s => { k.eye([s * 0.075, h + 0.06, 0.15], 0.065, o.lost && s > 0 ? '#3a3a48' : glow); k.limb([s * 0.03, h + 0.115, 0.15], [s * 0.13, h + 0.14, 0.12], 0.03, twig, 1, WOOD); }); for (const [x, v] of [[-0.08, 0.02], [-0.045, 0], [0, -0.008], [0.045, 0], [0.08, 0.02]]) k.lump([x, h - 0.09 + v, 0.145 - abs(x) * 0.2], [0.03, 0.03, 0.03], '#201c24', 1, STONE);
        const cap = o.hat || '#3a3448'; k.limb([0, h + 0.13, 0], [0, h + 0.16, 0], [0.38, 0.37], cap, 1, CLOTH, 'tube'); k.limb([0, h + 0.15, 0], [0.015, h + 0.33, -0.02], [0.24, 0.23], cap, 1.1, CLOTH, 'tube'); k.limb([0, h + 0.16, 0], [0, h + 0.2, 0], [0.255, 0.245], scarf, 1, CLOTH, 'tube'); if (o.lost) for (const [x, v] of [[0.13, 0.22], [-0.1, 0.3]]) k.limb([x, h + v, 0.09], [x * 1.4, h + v + 0.08, 0.12], [0.09, 0.02], '#d07828', 1, GRASS, 'ball'); else k.limb([0.1, h + 0.17, 0.05], [0.18, h + 0.34, 0.03], [0.05, 0.03], '#80c8f0', 1, CRYSTAL, 'cone'); });
      ring(k, [0, 0.675, 0.005], 0.155, 0.085, scarf, 1, CLOTH, 9); chain(k, [[0.09, 0.66, 0.16], [0.12, 0.54, 0.22], [0.13 + sin(t * 1.4) * 0.02, 0.42, 0.24 + sin(t * 1.1) * 0.015]], 0.09, 0.08, scarf, 0.95, CLOTH); k.lump([0.13 + sin(t * 1.4) * 0.02, 0.41, 0.24 + sin(t * 1.1) * 0.015], [0.1, 0.05, 0.05], '#ffe8c0', 1, CLOTH);
      both(s => { const own = s > 0 ? 1 : 0.4, e = [s * 0.42, 0.56 - min(0, hit) * 0.3 * own + sin(t * 1.2 + s) * 0.015, 0.06 + hot * 0.14 * own], h = [s * (0.5 - hot * 0.16), 0.7 - min(0, hit) * 0.5 * own - hot * 0.16 * own + sin(t * 1.2 + s) * 0.03, 0.14 + hot * 0.36 * own]; k.limb([s * 0.18, 0.54, 0], e, 0.045, twig, 1, WOOD); k.limb(e, h, 0.038, twig, 1.1, WOOD); for (const c of [-1, 0, 1]) k.limb(h, [h[0] + s * 0.03 + c * 0.05, h[1] + 0.09, h[2] + 0.04], 0.026, twig, 1.25, WOOD, 'cone');
        if (s > 0 && o.lost) { k.limb([h[0] + 0.02, h[1] - 0.52, h[2] - 0.02 - hot * 0.2], [h[0], h[1] + 0.2, h[2] + 0.03 + hot * 0.1], 0.035, '#a87c4a', 1, WOOD, 'tube'); for (const c of [-2, -1, 0, 1, 2]) k.limb([h[0], h[1] + 0.18, h[2] + 0.03 + hot * 0.1], [h[0] + c * 0.055, h[1] + 0.4, h[2] + 0.05 + hot * 0.18], 0.05, '#d8a850', 0.9 + (c % 2) * 0.15, GRASS, 'cone'); } else if (s > 0) k.lump([h[0], h[1] + 0.09, h[2] + 0.05], [0.16, 0.16, 0.16], skin, 1.1, SNOW); });
      for (const [i, x] of [-0.16, -0.06, 0.05, 0.15].entries()) k.limb([x, 0.4, 0.17 - abs(x) * 0.3], [x, 0.24 + (i % 2) * 0.05, 0.19 - abs(x) * 0.3], 0.045, '#b8e4ff', 1.1, CRYSTAL, 'cone');
    }); return k.parts; },
  // Rings that remember water. `hold`: carries a floe. `brood`: carries her own. `bookish`: the small one.
  worm: (skin, glow, p, o) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), n = 12, small = !!o.bookish, pts = spine(n, x => { const up = max(0, x - 0.42) / 0.58; return [sin(x * 5.2 - t * 0.9) * 0.17 * (1 - up * 0.75), 0.15 + up ** 1.5 * (0.58 - hot * 0.16 - min(0, hit) * 0.12), -0.62 + x * 0.92 - up * up * 0.12 + hot * 0.32 * up * up + min(0, hit) * 0.2 * up]; });
    pts.forEach((q, i) => { const w = 0.15 + sin((i + 1.1) / (n + 1.2) * PI) ** 0.7 * (small ? 0.2 : 0.23) + sin(t * 1.8 - i * 0.7) * 0.01; k.lump(q, [w, w * 0.95, w * 0.92], skin, i % 2 ? 1.22 : 0.86, small ? CLOTH : CRYSTAL); if (i % 2 === 0 && i < n - 1) k.lump([q[0], q[1] - w * 0.12, q[2] + 0.03], [w * 0.8, w * 0.78, w * 0.8], o.belly || '#e8c8a0', 0.85, SNOW); if (!small && i > 0 && i < n - 1) both(s => k.limb([q[0] + s * w * 0.42, q[1] - w * 0.1, q[2]], [q[0] + s * w * 0.72, q[1] - w * 0.32 + sin(t * 2 + i) * 0.01, q[2] + 0.03], 0.045, skin, 1.5, CRYSTAL, 'cone')); });
    const H = pts[n - 1], f = H[2] + 0.1; k.lump([H[0], H[1] + 0.02, H[2] + 0.02], small ? [0.32, 0.3, 0.3] : [0.36, 0.34, 0.28], skin, 1.15, small ? CLOTH : CRYSTAL);
    if (small) { both(s => { k.eye([H[0] + s * 0.085, H[1] + 0.06, f + 0.04], 0.1, '#fffbe8'); k.lump([H[0] + s * 0.085 + sin(t * 0.6) * 0.012, H[1] + 0.055, f + 0.09], [0.045, 0.06, 0.03], '#1a1218', 1, CRYSTAL); round(9, a => k.lump([H[0] + s * 0.085 + cos(a) * 0.075, H[1] + 0.06 + sin(a) * 0.075, f + 0.08], [0.032, 0.032, 0.025], '#e0b048', 1, METAL)); chain(k, [[H[0] + s * 0.06, H[1] + 0.14, H[2]], [H[0] + s * 0.1, H[1] + 0.25, H[2] + 0.02], [H[0] + s * (0.16 + sin(t * 1.6 + s) * 0.015), H[1] + 0.31, H[2] + 0.06]], 0.035, 0.025, skin, 1.1, CLOTH); k.lump([H[0] + s * (0.16 + sin(t * 1.6 + s) * 0.015), H[1] + 0.32, H[2] + 0.06], [0.07, 0.07, 0.07], glow, 1, EMISSIVE); }); k.limb([H[0] - 0.05, H[1] - 0.06, f + 0.07], [H[0] + 0.05, H[1] - 0.06, f + 0.07], [0.022, 0.03], '#7a3a3a', 1, CLOTH, 'tube'); k.limb([H[0] - 0.12, H[1] - 0.17, f + 0.08], [H[0] + 0.12, H[1] - 0.17, f + 0.08], [0.02, 0.18], '#fff8e4', 1, SNOW, 'block', [0, 1, 0.3]); return k.parts; }
    const r = 0.13 + hot * 0.05; k.lump([H[0], H[1] + 0.01, f], [r * 2.5, r * 2.4, 0.14], '#a03850', 1, CLOTH); k.lump([H[0], H[1] + 0.01, f + 0.05], [r * 1.7, r * 1.65, 0.08], '#1c0810', 1, CLOTH); for (const [m, q, s] of [[10, 1, 0.075], [7, 0.66, 0.055]]) round(m, a => { const b = a + (q === 1 ? 1 : -1) * t * 0.15; k.limb([H[0] + cos(b) * r * q, H[1] + 0.01 + sin(b) * r * q, f + 0.05], [H[0] + cos(b) * r * q * 0.5, H[1] + 0.01 + sin(b) * r * q * 0.5, f + 0.1], s * 0.75, '#fff4d8', 1.1, SNOW, 'cone'); }); both(s => { k.eye([H[0] + s * 0.15, H[1] + 0.16, H[2] + 0.07], 0.065, glow); k.eye([H[0] + s * 0.19, H[1] + 0.08, H[2] + 0.05], 0.045, glow); });
    if (o.brood) for (const [i, j] of [1, 2, 3, 4, 5, 6].entries()) { const q = pts[j]; for (const x of [-0.09, 0.09]) { const e = [q[0] + x, q[1] + 0.17 + (i % 2) * 0.02, q[2]]; k.lump(e, [0.14, 0.15, 0.14], '#e8f0a0', 1, CRYSTAL); k.lump([e[0], e[1] + 0.02, e[2] + 0.03], [0.07, 0.08, 0.06], glow, 0.8 + sin(t * 1.2 + i) * 0.08, EMISSIVE); if (i % 3 === 0) chain(k, [[e[0], e[1] + 0.05, e[2]], [e[0] + sin(t * 1.8 + i) * 0.03, e[1] + 0.15, e[2] + 0.02], [e[0] + sin(t * 1.8 + i) * 0.06, e[1] + 0.2, e[2] + 0.07]], 0.05, 0.04, skin, 1.4, CRYSTAL); } }
    if (o.hold) { const top = H[1] + 0.25; both(s => { const e = [s * 0.42, H[1] + 0.02, H[2] - 0.05]; k.limb([s * 0.12, H[1] - 0.12, H[2]], e, 0.12, skin, 0.9, CRYSTAL); k.limb(e, [s * 0.36, top + 0.01, H[2] - 0.02], 0.11, skin, 1.1, CRYSTAL); for (const c of [-1, 0, 1]) k.limb([s * 0.36, top, H[2] - 0.02], [s * 0.38 + c * 0.05, top + 0.05, H[2] + 0.18], 0.045, skin, 1.4, CRYSTAL, 'cone'); });
      k.limb([-0.52, top + 0.06, H[2] - 0.05], [0.52, top + 0.08, H[2] - 0.05], [0.14, 0.6], '#a8dcf8', 0.95, CRYSTAL, 'block', [0, 1, 0]); k.limb([-0.44, top + 0.14, H[2] - 0.05], [0.46, top + 0.16, H[2] - 0.05], [0.05, 0.52], '#ffffff', 1, SNOW, 'block', [0, 1, 0]); for (const [x, z, h] of [[-0.4, 0.18, 0.2], [-0.15, 0.22, 0.13], [0.2, 0.22, 0.24], [0.42, 0.14, 0.16]]) k.limb([x, top + 0.02, H[2] + z], [x, top - h, H[2] + z], 0.07, '#d0f0ff', 1.1, CRYSTAL, 'cone'); for (const [x, z, h] of [[-0.28, -0.12, 0.2], [0.05, -0.2, 0.28], [0.3, -0.05, 0.17]]) k.limb([x, top + 0.14, H[2] + z], [x * 1.15, top + 0.14 + h, H[2] + z], 0.13, '#c0ecff', 1.15, CRYSTAL, 'crystal'); }
    return k.parts; },
  // The train of a wedding dress, twenty years long: folds of lace that rear up, a wreath, and nobody inside.
  train: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), n = 13, pts = spine(n, x => { const up = max(0, x - 0.36) / 0.64; return [sin(x * 6.4 - t * 0.8) * 0.26 * (1 - up * 0.7), 0.09 + up ** 1.35 * (0.74 - hot * 0.14 - min(0, hit) * 0.1), -0.56 + x * 0.8 - up * up * 0.1 + hot * 0.3 * up * up + min(0, hit) * 0.16 * up]; });
    pts.forEach((q, i) => { const x = i / (n - 1), w = 0.46 - x * 0.24 + sin(t * 1.4 - i * 0.8) * 0.018; if (i) k.limb(pts[i - 1], q, [w, 0.1], skin, i % 2 ? 1.12 : 0.9, CLOTH, 'block', [0, x > 0.4 ? 0.3 : 1, x > 0.4 ? 1 : 0.1]); k.lump(q, [w * 0.62, 0.12 + x * 0.05, w * 0.4], skin, 1.05, CLOTH);
      both(s => { const e = [q[0] + s * w * 0.56, q[1] + sin(t * 1.6 + i + s) * 0.012, q[2]]; k.lump(e, [0.1, 0.07, 0.1], '#ffffff', 1.1, SNOW); if (i % 3 === 1) k.lump([e[0] - s * 0.03, e[1] + 0.045, e[2]], [0.055, 0.055, 0.055], glow, 1, CLOTH); }); });
    const H = pts[n - 1], open = 0.02 + hot * 0.03; k.lump([H[0], H[1] + 0.05, H[2] - 0.02], [0.4, 0.38, 0.32], skin, 1.12, CLOTH); k.lump([H[0], H[1] + 0.03, H[2] + 0.1], [0.26, 0.27 + open, 0.16], '#241c3a', 1, CLOTH); both(s => { k.eye([H[0] + s * 0.06, H[1] + 0.05, H[2] + 0.18], 0.045, glow);
      chain(k, [[H[0] + s * 0.17, H[1] + 0.02, H[2]], [H[0] + s * (0.26 + sin(t * 1.1 + s) * 0.02), H[1] - 0.18, H[2] + 0.04], [H[0] + s * (0.2 + hot * 0.12), H[1] - 0.36 + hot * 0.18, H[2] + 0.12 + hot * 0.24]], 0.15, 0.07, skin, 1.05, CLOTH); });
    round(9, (a, i) => k.lump([H[0] + cos(a) * 0.17, H[1] + 0.2 + sin(a) * 0.03, H[2] - 0.02 + sin(a) * 0.15], [0.085, 0.08, 0.085], i % 3 ? '#fff4dc' : glow, 1, CLOTH)); return k.parts; },
  // A wave that stood up and never came down: a wall of water that curls over a hollow face, foam all along, and in it
  // everything a village left on its quay: spoons in pairs, a left shoe, a weathercock, a bell in the belly.
  wave: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), back = min(0, hit), n = 9;
    const at = (i, s) => { const side = Math.abs(i - 4) / 4, lean = sin(t * 0.9 - i * 0.5) * 0.02, tall = 0.94 - side * side * 0.3 + sin(t * 1.3 + i * 0.7) * 0.018 + back * 0.1, x = (i - 4) * 0.125; return [x * (1 - s * 0.1), 0.05 + sin(min(1, s * 1.12) * 1.5) * tall * (1 - hot * 0.12) - max(0, s - 0.8) * 0.55, -0.3 + s ** 3 * (0.46 + hot * 0.3) - sin(s * 3) * 0.1 + side * side * 0.16 + lean]; };
    for (let i = 0; i < n; i++) { const run = [0, 0.2, 0.4, 0.6, 0.8, 1].map(s => at(i, s)); run.slice(1).forEach((q, j) => k.limb(run[j], q, [0.15, 0.17 - j * 0.02], skin, (i % 2 ? 1.12 : 0.88) + j * 0.05, CRYSTAL, 'block', [1, 0, 0]));
      const c = run[5]; k.lump([c[0], c[1] + sin(t * 1.7 + i) * 0.012, c[2]], [0.17, 0.13, 0.15], '#f4ffff', 1.05, SNOW); if (i % 2) k.lump([c[0] + 0.03, c[1] - 0.09, c[2] + 0.03], [0.08, 0.1, 0.08], '#d8f8ff', 1, SNOW); k.lump([(i - 4) * 0.15, 0.05, 0.22 + sin(t * 1.2 + i * 1.3) * 0.03 - ((i - 4) / 4) ** 2 * 0.12], [0.2, 0.09, 0.16], '#e4fbff', 1, SNOW); }
    k.lump([0, 0.11, 0], [1.02, 0.24, 0.5], skin, 0.78, CRYSTAL); k.lump([0, 0.43, -0.13], [0.6, 0.6, 0.2], '#143a58', 1, CLOTH);
    both(s => { k.eye([s * 0.12, 0.56 - hot * 0.04, 0.0], 0.1, glow); k.lump([s * 0.12 + sin(t * 0.6) * 0.014, 0.55 - hot * 0.04, 0.045], [0.04, 0.055, 0.03], '#10202c', 1, CRYSTAL); k.limb([s * 0.17, 0.65, 0.01], [s * 0.07, 0.68 + sin(t * 0.8) * 0.006, 0.02], 0.028, '#e4fbff', 1, SNOW, 'tube'); });
    k.limb([-0.035, 0.44, 0.0], [0.035, 0.44, 0.0], [0.03, 0.035 + hot * 0.05], '#0c1c28', 1, CLOTH, 'tube');
    // Two arms of water, that hold something out and never quite dare.
    both(s => { const up = s > 0 ? hot * 0.3 : hot * 0.1, wave = sin(t * 1.1 + s) * 0.02, hand = [s * (0.36 - hot * 0.08), 0.3 + up + wave, 0.32 + hot * 0.22]; chain(k, [[s * 0.42, 0.36, -0.02], [s * 0.5, 0.27 + up * 0.5, 0.17], hand], 0.15, 0.09, skin, 1.15, CRYSTAL); k.lump(hand, [0.13, 0.1, 0.13], '#d8f8ff', 1, SNOW);
      if (s < 0) { k.limb([hand[0], hand[1] + 0.03, hand[2]], [hand[0] + 0.02, hand[1] + 0.21, hand[2] + 0.04], 0.03, '#e8f0ff', 1, METAL, 'tube'); k.lump([hand[0] + 0.025, hand[1] + 0.25, hand[2] + 0.05], [0.09, 0.12, 0.04], '#ffffff', 1, METAL); }
      else { k.lump([hand[0], hand[1] + 0.09, hand[2] + 0.04], [0.12, 0.09, 0.24], '#8a4a2c', 1, CLOTH); k.lump([hand[0], hand[1] + 0.16, hand[2] - 0.04], [0.11, 0.12, 0.11], '#6e3820', 1, CLOTH); } });
    // What drifts inside: spoons by twos, and the bell, that swings.
    for (const [i, [x, y]] of [[-0.3, 0.72], [0.31, 0.66], [-0.33, 0.44], [0.24, 0.8]].entries()) { const a = t * 0.5 + i * 1.7, z = 0.03; for (const d of [-0.022, 0.022]) { const c = [x + d + cos(a) * 0.012, y + sin(a) * 0.02, z]; k.limb([c[0], c[1] - 0.07, z], [c[0] + sin(a) * 0.02, c[1] + 0.05, z], 0.02, '#cfe0f0', 1, METAL, 'tube'); k.lump([c[0] + sin(a) * 0.024, c[1] + 0.07, z], [0.045, 0.065, 0.03], '#f4faff', 1, METAL); } }
    const sway = sin(t * 1.5) * 0.03 + hot * 0.05; k.limb([sway, 0.16, 0.1], [0, 0.36, 0.06], 0.2, '#e8b040', 1, METAL, 'cone'); k.lump([sway, 0.17, 0.1], [0.22, 0.05, 0.2], '#c88c28', 1, METAL); k.lump([sway * 1.7, 0.13, 0.11], [0.06, 0.07, 0.06], '#4a3420', 1, METAL);
    const top = at(6, 0.8); k.limb([top[0], top[1], top[2]], [top[0] + 0.01, top[1] + 0.24, top[2]], 0.022, '#4a4a56', 1, METAL, 'tube'); k.limb([top[0] - 0.1, top[1] + 0.17, top[2]], [top[0] + 0.12, top[1] + 0.17 + sin(t) * 0.01, top[2]], 0.025, '#4a4a56', 1, METAL, 'tube'); k.lump([top[0] - 0.02, top[1] + 0.24, top[2]], [0.13, 0.1, 0.05], '#d85a34', 1, METAL); k.lump([top[0] + 0.06, top[1] + 0.29, top[2]], [0.06, 0.08, 0.05], '#f0c040', 1, METAL);
    return k.parts; },
  // A stump that pulled its own roots out of the ground. `crown`: king of what was cut down.
  stump: (skin, glow, p, o) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), br = sin(t * 1.1) * 0.008;
    round(6, (a, i) => { const q = a + 0.5, lift = max(0, sin(t * 0.9 + i * 2.1)) ** 5 * 0.04, c = cos(q), s = sin(q); chain(k, [[c * 0.16, 0.24, s * 0.15], [c * 0.32, 0.17 + lift, s * 0.29], [c * 0.4, 0.05 + lift, s * 0.37], [c * 0.52, 0.02 + lift, s * 0.48]], 0.16, 0.05, skin, 0.7, WOOD); });
    hinge(k, [0, 0.15, 0], [hot * 0.32 + min(0, hit) * 0.25, 0, sin(t * 0.7) * 0.025], () => {
      k.limb([0, 0.14, 0], [0, 0.44, 0], [0.54, 0.5], skin, 0.85, WOOD, 'taper'); k.limb([0, 0.36, 0], [0, 0.68 + br, 0], [0.46, 0.43], skin, 1, WOOD, 'tube'); round(9, (a, i) => k.limb([cos(a) * 0.23, 0.16, sin(a) * 0.215], [cos(a) * 0.215, 0.64 + (i % 3) * 0.03, sin(a) * 0.2], [0.08, 0.06], skin, i % 2 ? 0.62 : 1.22, WOOD, 'tube'));
      const top = 0.68 + br; k.limb([0, top - 0.01, 0], [0, top + 0.02, 0], [0.43, 0.4], '#e8c890', 1, WOOD, 'tube'); ring(k, [0, top + 0.025, 0], 0.13, 0.025, '#a87848', 1, WOOD, 8); ring(k, [0, top + 0.025, 0], 0.06, 0.025, '#a87848', 1, WOOD, 6); round(o.crown ? 9 : 5, (a, i) => { const h = o.crown ? 0.24 + (i % 2) * 0.12 : 0.13 + (i % 2) * 0.13; k.limb([cos(a) * 0.19, top - 0.03, sin(a) * 0.18], [cos(a) * 0.24, top + h, sin(a) * 0.23], 0.085, o.crown && i % 2 ? '#ffd050' : skin, 1.3, o.crown && i % 2 ? METAL : WOOD, 'cone'); if (o.crown && i % 2) k.lump([cos(a) * 0.24, top + h, sin(a) * 0.23], [0.075, 0.075, 0.075], glow, 1, EMISSIVE); });
      for (const [x, y, z, w] of [[-0.18, 0.66, -0.12, 0.26], [0.2, 0.56, -0.1, 0.2], [-0.22, 0.4, 0.06, 0.16], [0.1, 0.7, -0.17, 0.22]]) k.lump([x, y, z], [w, 0.12, w], '#6aa848', 1, GRASS); for (const [y, s] of [[0.34, 1], [0.44, 1], [0.5, -1]]) { k.lump([s * 0.24, y, 0.1], [0.17, 0.045, 0.14], o.crown ? '#e89048' : '#90e0d0', 1.1, CRYSTAL); }
      // A face that the axe left.
      both(s => { k.lump([s * 0.1, 0.5, 0.2], [0.14, 0.12, 0.06], '#1c100c', 1, WOOD); k.eye([s * 0.1 + sin(t * 0.5) * 0.012, 0.495, 0.225], 0.085, glow); k.limb([s * 0.02, 0.555, 0.23], [s * 0.19, 0.61, 0.18], 0.055, skin, 0.6, WOOD, 'tube'); }); k.limb([0, 0.5, 0.21], [0, 0.4, 0.29], 0.075, skin, 1.25, WOOD, 'cone'); k.lump([0, 0.31, 0.22], [0.24, 0.07 + hot * 0.12, 0.06], '#1c100c', 1, WOOD); k.lump([0, 0.3, 0.232], [0.16, 0.03 + hot * 0.08, 0.04], glow, 0.7, EMISSIVE); for (const x of [-0.08, 0.02, 0.09]) k.limb([x, 0.35 + hot * 0.05, 0.24], [x, 0.29 + hot * 0.03, 0.245], 0.04, '#e8c890', 1, WOOD, 'cone');
      both(s => { const own = s > 0 ? 1 : 0.5, e = [s * 0.42, 0.52 - min(0, hit) * 0.3 * own, 0.02 + hot * 0.12 * own], h = [s * (0.5 - hot * 0.14), 0.3 - min(0, hit) * 0.75 * own + hot * 0.12 + sin(t * 1.1 + s) * 0.02, 0.16 + hot * 0.38 * own]; k.limb([s * 0.18, 0.55, 0], e, 0.13, skin, 0.8, WOOD); k.limb(e, h, 0.1, skin, 1.05, WOOD); for (const [c, d] of [[-1, 0.12], [0, 0.17], [1, 0.14]]) k.limb(h, [h[0] + c * 0.07, h[1] - 0.06 + hot * 0.06, h[2] + d], 0.05, skin, 1.3, WOOD, 'cone'); k.limb(e, [s * 0.5, e[1] + 0.17, -0.04], 0.045, skin, 1, WOOD, 'cone'); k.lump([s * 0.5, e[1] + 0.18, -0.04], [0.13, 0.1, 0.12], '#7ab850', 1.05, GRASS); });
    }); return k.parts; },
  // The oldest mushroom of all, on two short feet. `elder`: with a beard and a stick.
  toadstool: (skin, glow, p, o) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), stem = '#efe2cc', br = sin(t * 1.5) * 0.01;
    both(s => foot(k, s, 0.13, 0.06, 0.2, stem, t, CRYSTAL)); hinge(k, [0, 0.08, 0], [hot * 0.42 + min(0, hit) * 0.3, 0, sin(t * 0.9) * 0.03], () => {
      k.limb([0, 0.05, 0], [0, 0.56, 0], [0.4, 0.37], stem, 0.95, CRYSTAL, 'taper'); k.lump([0, 0.17, 0.01], [0.44, 0.26, 0.4], stem, 1, CRYSTAL); round(10, (a, i) => k.limb([cos(a) * 0.15, 0.5, sin(a) * 0.14], [cos(a) * 0.24, 0.41 + (i % 2) * 0.02, sin(a) * 0.225], [0.12, 0.03], stem, i % 2 ? 1.1 : 0.85, CRYSTAL, 'tube', [-sin(a), 0, cos(a)]));
      // Gills, then the hat, that nods a moment after the rest.
      hinge(k, [0, 0.52, 0], [sin(t * 0.9 - 0.6) * 0.04 + hot * 0.12, sin(t * 0.4) * 0.08, sin(t * 0.7) * 0.045], () => {
        k.limb([0, 0.6, 0], [0, 0.45, 0], [0.86, 0.82], '#e8b8c8', 0.7, CRYSTAL, 'cone'); round(14, a => k.limb([cos(a) * 0.12, 0.52, sin(a) * 0.11], [cos(a) * 0.47, 0.585, sin(a) * 0.45], [0.02, 0.05], '#fff0e0', 1, CRYSTAL, 'tube')); k.add('cap', [0, 0.555 + br, 0], [1.08, 0.46, 1.04], [...k.tint(skin, 1)], CRYSTAL); round(16, (a, i) => k.lump([cos(a) * 0.5, 0.585 + br, sin(a) * 0.48], [0.14, 0.07, 0.14], skin, i % 2 ? 0.75 : 0.95, CRYSTAL));
        for (const [a, r, w] of [[0.5, 0.36, 0.17], [1.5, 0.4, 0.14], [2.6, 0.36, 0.18], [3.9, 0.38, 0.15], [5.2, 0.36, 0.17], [1.1, 0.2, 0.12], [2.2, 0.17, 0.14], [4.4, 0.18, 0.13]]) k.lump([cos(a) * r, 0.6 + br + 0.4 * Math.sqrt(1 - (r / 0.56) ** 2), sin(a) * r], [w, 0.06, w], glow, 1, EMISSIVE);
        if (o.elder) { for (const [x, z, w, h] of [[0.24, -0.06, 0.3, 0.22], [-0.27, 0.0, 0.24, 0.16], [0.02, -0.12, 0.36, 0.3]]) { k.limb([x, 0.84, z], [x, 0.9 + h * 0.5, z], w * 0.26, stem, 1, CRYSTAL, 'tube'); k.add('cap', [x, 0.88 + h * 0.4, z], [w, h * 0.6, w], [...k.tint(skin, 1.3)], CRYSTAL); } } else k.lump([0, 1.03 + br, 0], [0.16, 0.08, 0.16], glow, 1, EMISSIVE);
      });
      stare(k, [0, 0.34, 0.19], 0.085, 0.1, glow, t); both(s => k.lump([s * 0.15, 0.26, 0.17], [0.08, 0.05, 0.04], '#f090a0', 1, CRYSTAL)); k.lump([0, 0.235, 0.2], [0.12, 0.035 + hot * 0.09, 0.05], '#4a2838', 1, CRYSTAL); if (o.elder) for (const [i, x] of [-0.1, -0.05, 0, 0.05, 0.1].entries()) k.limb([x, 0.21, 0.19], [x * 1.1 + sin(t * 1.2 + i * 0.5) * 0.012, 0.07 + abs(x) * 0.7, 0.24], 0.07, '#f4f0ff', 1 - (i % 2) * 0.12, SNOW, 'cone');
      both(s => { const own = s > 0 ? 1 : 0.6, h = [s * (0.38 - hot * 0.12), 0.24 + sin(t * 1.3 + s) * 0.03 - min(0, hit) * 0.3 * own, 0.12 + hot * 0.3 * own]; k.limb([s * 0.16, 0.36, 0.02], h, 0.1, stem, 0.9, CRYSTAL); k.lump(h, [0.12, 0.11, 0.12], stem, 1.1, CRYSTAL); if (s > 0 && o.elder) { k.limb([h[0] + 0.03, h[1] - 0.14, h[2] + 0.02], [h[0] + 0.02, h[1] + 0.3, h[2]], 0.045, '#7a5a3a', 1.1, WOOD, 'tube'); k.lump([h[0] + 0.02, h[1] + 0.32, h[2]], [0.13, 0.13, 0.13], glow, 1, EMISSIVE); } });
    });
    // Spores, in no hurry.
    for (let i = 0; i < 7; i++) { const a = i * 0.9 + t * 0.18; k.eye([cos(a) * 0.62, 0.4 + (i % 4) * 0.13 + sin(t * 0.7 + i) * 0.03, sin(a) * 0.58], 0.035, glow); } return k.parts; },

  // --- Machines ------------------------------------------------------------------------
  // It breathes for the fire: two bellows, a grate, a pipe.
  bellows: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), puff = sin(t * 1.6) * 0.5 + 0.5, swell = max(0.05, 0.14 + puff * 0.1 - min(0, hit) * 0.25 - hot * 0.12), iron = '#4a4450';
    both(s => { k.limb([s * 0.15, 0.3, 0], [s * 0.22, 0.14, 0.05], 0.1, iron, 1, METAL, 'tube'); k.lump([s * 0.22, 0.15, 0.05], [0.12, 0.12, 0.12], '#d8a050', 1, METAL); k.limb([s * 0.22, 0.15, 0.05], [s * 0.21, 0.04, 0.0], 0.09, iron, 1.1, METAL, 'tube'); k.limb([s * 0.21, 0, 0.04], [s * 0.21, 0.06, 0.04], [0.17, 0.25], iron, 0.9, METAL, 'block'); });
    k.lump([0, 0.5, 0], [0.54, 0.56, 0.5], skin, 0.9, METAL); for (const y of [0.35, 0.5, 0.65]) k.limb([0, y - 0.018, 0], [0, y + 0.018, 0], [0.56 - abs(y - 0.5) * 0.5, 0.52 - abs(y - 0.5) * 0.5], '#d8a050', 0.9, METAL, 'tube'); round(8, a => k.lump([cos(a) * 0.27, 0.5, sin(a) * 0.25], [0.04, 0.04, 0.04], '#ffe0a0', 1, METAL));
    // The grate, that opens when it blows.
    k.lump([0, 0.42, 0.2], [0.3, 0.2, 0.14], '#ffb040', 0.8 + puff * 0.2, EMISSIVE); for (const x of [-0.1, -0.035, 0.035, 0.1]) k.limb([x, 0.32, 0.27], [x, 0.52, 0.27], 0.026, iron, 1, METAL, 'tube'); both(s => k.eye([s * 0.1, 0.64, 0.19], 0.09, glow)); k.limb([-0.17, 0.7, 0.19], [0.17, 0.7, 0.19], 0.05, iron, 1.1, METAL, 'tube');
    both(s => { const x = s * 0.34; for (let i = 0; i < 4; i++) { const y = 0.4 + (i - 1.5) * swell * 0.62; k.limb([x, y - swell * 0.24, -0.02], [x, y + swell * 0.24, -0.02], [0.26 - (i % 2) * 0.05, 0.4 - (i % 2) * 0.05], '#a85a38', i % 2 ? 0.7 : 1.05, CLOTH, 'tube'); } for (const e of [-1, 1]) k.limb([x, 0.4 + e * swell * 1.28 - 0.02, -0.02], [x, 0.4 + e * swell * 1.28 + 0.02, -0.02], [0.29, 0.44], '#7a5030', 1.1, WOOD, 'tube'); k.limb([x, 0.4 + swell * 1.28, -0.02], [s * 0.2, 0.74, 0], 0.05, '#d8a050', 1, METAL, 'tube'); });
    const n = [[0, 0.55, 0.2], [0, 0.58, 0.34], [0, 0.55 - hot * 0.04, 0.48 + hot * 0.12]]; chain(k, n, 0.13, 0.11, '#d8a050', 1, METAL); k.limb(n[2], [0, n[2][1] - 0.02, n[2][2] + 0.08], [0.17, 0.17], iron, 1.2, METAL, 'tube'); k.fire([0, n[2][1] - 0.03, n[2][2] + 0.1], [0.09, 0.1 + puff * 0.05, 0.09], '#ff8020'); k.limb([0, 0.74, -0.08], [0, 0.98, -0.1], 0.13, iron, 1.1, METAL, 'tube'); k.limb([0, 0.96, -0.1], [0, 1.0, -0.1], 0.18, '#d8a050', 1, METAL, 'tube'); for (let i = 0; i < 3; i++) k.lump([sin(t * 0.8 + i * 1.9) * 0.03, 1.06 + i * 0.09 + sin(t * 0.9 + i) * 0.015, -0.12 - i * 0.03], [0.12 + i * 0.03, 0.1 + i * 0.02, 0.12 + i * 0.03], '#8a848c', 1 - i * 0.14, SNOW);
    if (hot > 0.3) { for (const [w, v] of [[0.26, '#ff7018'], [0.15, '#ffe080']]) k.limb([0, n[2][1] - 0.02, n[2][2] + 0.09], [0, n[2][1] - 0.05, n[2][2] + 0.1 + hot * 0.38 * (w > 0.2 ? 1 : 0.75)], [w * hot, w * hot], v, 1, EMISSIVE, 'taper').flat = true; } return k.parts; },
  // A weevil: round back, long snout, six legs, always hungry.
  weevil: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), y = 0.36 + sin(t * 1.5) * 0.01, z = hot * 0.1, open = 0.03 + hot * 0.3 - min(0, hit) * 0.7;
    k.lump([0, y + 0.04, -0.24], [0.56, 0.46, 0.72], '#3a2418', 1, CRYSTAL); both(s => hinge(k, [s * 0.05, y + 0.12, 0.06], [-open * 0.5, s * open, s * -open * 0.4], () => { k.lump([s * 0.14, y + 0.1, -0.24], [0.36, 0.48, 0.74], skin, 1, CRYSTAL); for (const [i, q] of [0.0, -0.14, -0.28, -0.42].entries()) { k.lump([s * 0.2, y + 0.27 - i * i * 0.012, q], [0.15, 0.07, 0.06], '#ffd860', 1, METAL); k.lump([s * 0.29, y + 0.14, q - 0.05], [0.06, 0.1, 0.06], skin, 0.55, CRYSTAL); } }));
    both(s => { k.limb([s * 0.06, y + 0.2, 0.0], [s * (0.1 + open * 0.75), y + 0.24 + open * 0.25, -0.56], [0.2, 0.015], '#f0e8c0', 1, CRYSTAL, 'tube', [1, 0, 0]); for (let i = 0; i < 3; i++) legs(k, s, i, [s * 0.18, y - 0.05, 0.08 - i * 0.16 + z * 0.4], [s * 0.5, 0, 0.26 - i * 0.36], 0.4, 0.06, '#5a3a24', t, CRYSTAL); });
    const N = [0, y + 0.02, 0.2 + z]; k.lump(N, [0.4, 0.38, 0.34], skin, 0.85, CRYSTAL); const H = [0, y + 0.03 - hot * 0.03, 0.42 + z * 1.4]; k.lump(H, [0.27, 0.26, 0.26], skin, 1.1, CRYSTAL); const sn = [[0, H[1] + 0.01, H[2] + 0.08], [0, H[1] + 0.01, H[2] + 0.22], [0, H[1] - 0.08, H[2] + 0.34 + hot * 0.03], [0, H[1] - 0.2, H[2] + 0.38 + hot * 0.06]]; chain(k, sn, 0.12, 0.08, skin, 0.75, CRYSTAL); k.lump(sn[3], [0.11, 0.08, 0.11], '#2a1810', 1, CRYSTAL); both(s => { k.limb(sn[3], [s * (0.05 + hot * 0.03), sn[3][1] - 0.07, sn[3][2] + 0.03], 0.035, '#fff0d0', 1, SNOW, 'cone'); chain(k, [[s * 0.04, sn[1][1], sn[1][2]], [s * 0.2, sn[1][1] + 0.12, sn[1][2] - 0.02], [s * 0.28, sn[1][1] + 0.06 + sin(t * 1.9 + s) * 0.02, sn[1][2] + 0.14]], 0.035, 0.03, skin, 1.2, CRYSTAL); k.lump([s * 0.28, sn[1][1] + 0.06 + sin(t * 1.9 + s) * 0.02, sn[1][2] + 0.15], [0.07, 0.07, 0.09], glow, 0.9, METAL); });
    stare(k, [0, H[1] + 0.06, H[2] + 0.09], 0.095, 0.095, glow, t);
    // A crown of ears of wheat: he ate the kingdom first.
    k.limb([0, N[1] + 0.17, N[2] + 0.02], [0, N[1] + 0.22, N[2] + 0.02], [0.27, 0.25], '#ffd24a', 1, METAL, 'tube'); round(8, (a, i) => { const c = [cos(a) * 0.12, N[1] + 0.2, N[2] + 0.02 + sin(a) * 0.11], e = [cos(a) * 0.19 + sin(t * 1.1 + i) * 0.008, N[1] + 0.42 + (i % 2) * 0.05, N[2] + 0.02 + sin(a) * 0.17]; k.limb(c, e, 0.022, '#d8b048', 1, GRASS, 'tube'); k.limb([c[0] * 0.3 + e[0] * 0.7, c[1] * 0.3 + e[1] * 0.7, (c[2] * 0.3 + e[2] * 0.7)], [e[0] * 1.05, e[1] + 0.08, e[2]], 0.055, '#ffe070', 1.1, GRASS); }); return k.parts; },
  // Twelve hours of mahogany with a bell in each hand.
  clock: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), wood = '#7a4c2c', dark = '#54301c';
    both(s => { k.limb([s * 0.15, 0, 0.04], [s * 0.15, 0.06, 0.04], [0.18, 0.28], skin, 0.7, METAL, 'block'); k.limb([s * 0.15, 0.05, 0], [s * 0.14, 0.2, 0], 0.11, skin, 0.9, METAL, 'tube'); });
    hinge(k, [0, 0.1, 0], [hot * 0.22 + min(0, hit) * 0.2, 0, sin(t * 0.9) * 0.02], () => {
      k.limb([0, 0.17, 0], [0, 0.22, 0], [0.56, 0.34], dark, 1, WOOD, 'block'); k.limb([0, 0.21, -0.02], [0, 0.62, -0.02], [0.46, 0.26], wood, 0.85, WOOD, 'block'); both(s => k.limb([s * 0.2, 0.21, 0.09], [s * 0.2, 0.62, 0.09], 0.07, skin, 0.95, METAL, 'tube')); k.limb([0, 0.24, 0.1], [0, 0.6, 0.1], [0.3, 0.04], '#1c0e14', 1, CLOTH, 'block');
      hinge(k, [0, 0.6, 0.14], [0, 0, sin(t * 2) * 0.32], () => { k.limb([0, 0.6, 0.14], [0, 0.34, 0.14], 0.024, skin, 1.2, METAL, 'tube'); k.lump([0, 0.32, 0.145], [0.13, 0.13, 0.05], '#ffe08a', 1.1, METAL); }); for (const [i, x] of [-0.1, 0.1].entries()) { const y = 0.42 + sin(t * 0.3 + i * PI) * 0.05; k.limb([x, 0.58, 0.115], [x, y + 0.07, 0.115], 0.012, skin, 1, METAL, 'tube'); k.limb([x, y, 0.115], [x, y + 0.08, 0.115], 0.05, skin, 1.1, METAL, 'tube'); }
      const c = 0.77; k.limb([0, 0.6, 0], [0, 0.65, 0], [0.62, 0.36], dark, 1.2, WOOD, 'block'); k.limb([0, c, -0.14], [0, c, 0.14], [0.5, 0.5], wood, 1.1, WOOD, 'tube'); round(14, (a, i) => k.lump([cos(a) * 0.235, c + sin(a) * 0.235, 0.14], [0.085, 0.085, 0.07], skin, i % 2 ? 1.2 : 0.95, METAL)); k.limb([0, c, 0.13], [0, c, 0.155], [0.42, 0.42], glow, 1, EMISSIVE, 'tube').flat = true; round(12, (a, i) => k.lump([cos(a) * 0.17, c + sin(a) * 0.17, 0.165], i % 3 ? [0.025, 0.025, 0.02] : [0.04, 0.04, 0.02], '#2c1810', 1, WOOD));
      for (const [l, w, v] of [[0.15, 0.026, 0.35], [0.1, 0.04, 0.03]]) { const a = PI / 2 - t * v - hot * 1.5; k.limb([0, c, 0.175], [cos(a) * l, c + sin(a) * l, 0.175], [w, 0.02], '#2c1810', 1, METAL, 'cone'); } k.lump([0, c, 0.18], [0.05, 0.05, 0.03], '#2c1810', 1, METAL); both(s => { k.eye([s * 0.075, c + 0.055, 0.172], 0.055, '#5a2010'); k.limb([s * 0.03, c + 0.1, 0.172], [s * 0.13, c + 0.12, 0.172], 0.02, '#2c1810', 1, WOOD, 'tube'); }); k.lump([0, c - 0.09, 0.17], [0.1, 0.02 + hot * 0.08, 0.025], '#2c1810', 1, WOOD);
      both(s => { k.limb([s * 0.24, 1.0, 0], [0, 1.14, 0], [0.09, 0.32], dark, 1.3, WOOD, 'tube'); }); k.lump([0, 1.12, 0.05], [0.12, 0.12, 0.12], skin, 1.3, METAL);
      both(s => { const own = s > 0 ? 1 : 0.55, sh = [s * 0.27, 0.68, 0.02], e = [s * 0.44, 0.56 - min(0, hit) * 0.3 * own, 0.06 + hot * 0.14 * own], h = [s * (0.48 - hot * 0.16), 0.42 - min(0, hit) * 0.7 * own + hot * 0.12, 0.18 + hot * 0.36 * own]; k.lump(sh, [0.16, 0.16, 0.17], skin, 1.1, METAL); k.limb(sh, e, 0.075, skin, 0.85, METAL, 'tube'); k.lump(e, [0.1, 0.1, 0.1], skin, 1.2, METAL); k.limb(e, h, 0.07, skin, 1, METAL, 'tube');
        hinge(k, h, [hot * -0.7 * own, 0, sin(t * 2 + s * 0.4) * 0.22], () => { k.lump(h, [0.09, 0.09, 0.09], skin, 1.3, METAL); k.limb([h[0], h[1] - 0.24, h[2]], [h[0], h[1] - 0.02, h[2]], [0.25, 0.25], '#ffd070', 1, METAL, 'cone'); ring(k, [h[0], h[1] - 0.23, h[2]], 0.115, 0.045, '#ffe8a0', 1.1, METAL, 9); k.lump([h[0], h[1] - 0.26, h[2]], [0.07, 0.08, 0.07], dark, 1, METAL); }); });
    }); return k.parts; },
  // --- What the land without a name copies, a little wrong -----------------------------
  // A dog, from memory: a fifth paw in the middle, two tails, no nose, spots that did not stay on.
  neardog: (skin, glow, p) => beast(p, { coat: skin, dark: '#7a4c5c', pale: '#fff0dc', nose: '#fff0dc', eye: null, hip: 0.44, long: 0.3, chest: [0.36, 0.36, 0.42], rump: [0.32, 0.33, 0.4], leg: 0.1, neck: 0.13, reach: 0.14, head: [0.31, 0.3, 0.28], snout: [0.19, 0.13, 0.15], ears: 'drop', toothless: true, more: (k, { C, R, H, tip, t, hot }) => {
    k.eye([H[0] - 0.08, H[1] + 0.07, H[2] + 0.125], 0.085, glow); k.eye([H[0] + 0.075, H[1] + 0.045, H[2] + 0.13], 0.06, glow); both(s => k.lump([H[0] + s * 0.078, H[1] + (s < 0 ? 0.07 : 0.045), H[2] + 0.16], [0.034, 0.04, 0.02], '#2a1826', 1, CRYSTAL));
    k.lump([0, tip[1] - 0.075 - hot * 0.05, tip[2] - 0.01], [0.075, 0.09 + hot * 0.05, 0.03], '#e87890', 1.1, CRYSTAL); const lift = max(0, sin(t * 1.2)) ** 6 * 0.08 + hot * 0.1;
    chain(k, [[0, C[1] - 0.1, C[2] + 0.08], [0.02, 0.22 + lift, C[2] + 0.17], [0, 0.05 + lift, C[2] + 0.15]], 0.12, 0.075, skin, 1.12); k.lump([0, 0.04 + lift, C[2] + 0.19], [0.13, 0.08, 0.17], '#fff0dc');
    both(s => { const w = sin(t * 5 + s) * 0.09; chain(k, [[s * 0.06, R[1] + 0.08, R[2] - 0.15], [s * 0.13 + w * 0.4, R[1] + 0.21, R[2] - 0.23], [s * 0.18 + w, R[1] + 0.36, R[2] - 0.2]], 0.075, 0.06, skin, 1.05); k.lump([s * 0.18 + w, R[1] + 0.37, R[2] - 0.2], [0.09, 0.1, 0.09], '#fff0dc', 1.1); });
    for (const [x, y, z, w, hex] of [[0.17, C[1] + 0.05, C[2] - 0.08, 0.16, '#5a90d0'], [-0.15, R[1] + 0.09, R[2] + 0.04, 0.19, '#5a90d0'], [0.05, C[1] + 0.17, C[2] - 0.13, 0.17, '#f4c85c'], [0.14, R[1] + 0.05, R[2] - 0.06, 0.13, '#f4c85c']]) k.lump([x, y, z], [w, w * 0.8, w], hex, 1.05, CLOTH);
  } }),
  // A door with nothing to shut. Ajar, one sees the grass behind, and the grass looks back.
  falsedoor: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, frame = '#f2e2cc';
    both(s => foot(k, s, 0.2, 0.05, 0.17, '#c89a80', t)); hinge(k, [0, 0.08, 0], [hot * 0.2 + min(0, hit) * 0.22 - hurt * 0.15, 0, sin(t * 1.1) * 0.022], () => {
      k.limb([0, 0.09, -0.05], [0, 0.94, -0.05], [0.5, 0.04], '#2c5a44', 1, GRASS, 'block'); for (let i = 0; i < 7; i++) k.limb([-0.19 + i * 0.063, 0.12, -0.02], [-0.2 + i * 0.066 + sin(t + i) * 0.012, 0.27 + (i * 5 % 3) * 0.06, -0.02], 0.05, i % 2 ? '#7cd09a' : '#58b07c', 1, GRASS, 'cone'); stare(k, [0.03, 0.62, 0], 0.085, 0.1, glow, t);
      both(s => { k.limb([s * 0.29, 0.06, 0], [s * 0.29, 0.96, 0], [0.1, 0.17], frame, s > 0 ? 0.9 : 1, WOOD, 'block'); }); k.limb([0, 0.93, 0], [0, 1.03, 0], [0.76, 0.2], frame, 1.08, WOOD, 'block'); k.limb([0, 0.05, 0.01], [0, 0.11, 0.01], [0.7, 0.22], frame, 0.82, WOOD, 'block'); k.limb([-0.3, 1.0, 0], [0.26, 1.09, 0], 0.09, skin, 0.8, WOOD, 'tube');
      hinge(k, [-0.24, 0.5, 0.07], [0, -(0.42 + sin(t * 0.8) * 0.12 + hot * 1.1 - min(0, hit) * 0.5), 0], () => {
        k.limb([0, 0.11, 0.08], [0, 0.92, 0.08], [0.48, 0.07], skin, 1, WOOD, 'block'); for (const [y, h] of [[0.18, 0.26], [0.54, 0.3]]) both(s => { k.limb([s * 0.11, y, 0.115], [s * 0.11, y + h, 0.115], [0.17, 0.03], skin, 0.72, WOOD, 'block'); k.limb([s * 0.11, y + 0.03, 0.13], [s * 0.11, y + h - 0.03, 0.13], [0.12, 0.025], skin, 1.25, WOOD, 'block'); });
        k.lump([0.18, 0.49, 0.15], [0.09, 0.09, 0.09], '#ffd070', 1.2, METAL); k.lump([-0.17, 0.5, 0.15], [0.07, 0.07, 0.07], '#ffd070', 0.9, METAL); k.limb([-0.09, 0.47, 0.12], [0.09, 0.47, 0.12], [0.04, 0.03], '#fff0d0', 1.1, METAL, 'block');
      }); }); return k.parts; },
  // A cloud that was never told to stay up. It leans on the ground, and it is not at ease.
  fallencloud: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, puff = 1 + sin(t * 1.1) * 0.02 - hurt * 0.08, z = hot * 0.14;
    for (const [i, [x, y, d, w, v]] of [[-0.36, 0.3, -0.04, 0.42, 0.9], [0.35, 0.27, -0.02, 0.4, 0.88], [-0.17, 0.5, -0.06, 0.48, 1], [0.17, 0.54, -0.08, 0.5, 1.02], [0.01, 0.68, -0.1, 0.38, 1.08], [0, 0.32, 0.08, 0.58, 0.98], [-0.2, 0.2, 0.14, 0.34, 0.84], [0.22, 0.18, 0.12, 0.32, 0.82], [-0.48, 0.17, 0.02, 0.22, 0.8], [0.49, 0.16, 0.03, 0.2, 0.8]].entries()) k.lump([x * puff, y * puff + sin(t * 0.9 + i) * 0.008, d + z], [w * puff, w * 0.8 * puff, w * 0.86], skin, v, SNOW);
    for (const [x, y, w] of [[-0.3, 0.44, 0.17], [0.32, 0.42, 0.16], [0.06, 0.8, 0.14]]) k.lump([x, y, 0.06 + z], [w, w * 0.6, w * 0.6], '#ffd0dc', 1.04, SNOW); stare(k, [0, 0.45, 0.35 + z], 0.12, 0.1, '#ffffff', t, '#4a4a86'); both(s => k.limb([s * 0.06, 0.55 + hot * 0.02, 0.36 + z], [s * 0.2, 0.52 - hot * 0.03, 0.35 + z], 0.03, '#8a90c0', 1, SNOW, 'tube')); both(s => k.lump([s * 0.21, 0.36, 0.34 + z], [0.1, 0.05, 0.05], glow, 1, SNOW)); k.lump([0, 0.33, 0.37 + z], [0.09, 0.035 + hot * 0.09, 0.04], '#4a4a86', 1, SNOW);
    for (let i = 0; i < 5; i++) { const y = 0.035 + sin(t * 1.5 + i * 2.1) * 0.035, z = 0.26 + (i % 2) * 0.1; k.limb([-0.32 + i * 0.16, y, z], [-0.32 + i * 0.16, y + 0.1, z], 0.06, '#7ab8f0', 1.1, CRYSTAL, 'cone'); }
    k.limb([0.36, 0.62, 0], [0.55, 0.72, 0.02], 0.03, '#c89a80', 1, WOOD); k.lump([0.56, 0.73, 0.02], [0.1, 0.05, 0.1], '#7cc894', 1, GRASS);
    if (hot) { chain(k, [[0.1, 0.3, 0.42], [0.18, 0.24, 0.52], [0.08, 0.2, 0.56], [0.16, 0.06, 0.7]], 0.05, 0.03, '#fff0a0', 1, EMISSIVE); } return k.parts; },
  // A flight of steps on two feet, that no floor ever wanted.
  straystairs: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0;
    both(s => { foot(k, s, 0.2, 0.2, 0.16, '#8a5a6a', t); foot(k, -s, 0.2, -0.28, 0.16, '#8a5a6a', t + 1); }); hinge(k, [0, 0.08, 0.28], [hot * 0.42 + min(0, hit) * 0.2, 0, sin(t * 0.9) * 0.02 + hurt * 0.08], () => {
      for (let i = 0; i < 5; i++) { const y = 0.1 + i * 0.15, z = 0.3 - i * 0.155, w = 0.62 - (i % 2) * 0.03, slip = sin(t * 0.7 + i * 1.3) * 0.012 * (i + 1); k.limb([slip, 0.1, z], [slip, y + 0.1, z], [w * 0.9, 0.15], skin, 0.7 + i * 0.05, WOOD, 'block'); k.limb([slip, y + 0.1, z + 0.015], [slip, y + 0.145, z + 0.015], [w, 0.2], skin, 1.12 + (i % 2) * 0.1, WOOD, 'block'); k.limb([slip, y + 0.143, z + 0.015], [slip, y + 0.155, z + 0.015], [w * 0.5, 0.2], ['#e07a6c', '#e8897a'][i % 2], 1, CLOTH, 'block'); }
      stare(k, [0, 0.47, 0.095], 0.11, 0.09, glow, t); k.limb([-0.12, 0.31, 0.24], [0.12, 0.31, 0.24], [0.05 + hot * 0.06, 0.03], '#4a2830', 1, WOOD, 'block');
      both(s => { chain(k, [[s * 0.29, 0.42, 0.28], [s * 0.3, 0.74, -0.04], [s * 0.3, 1.02, -0.3]], 0.055, 0.055, '#f4e0c4', 1, WOOD); for (let i = 0; i < 4; i++) k.limb([s * 0.29, 0.28 + i * 0.15, 0.24 - i * 0.155], [s * 0.29, 0.47 + i * 0.17, 0.22 - i * 0.155], 0.028, '#f4e0c4', 0.86, WOOD, 'tube'); k.lump([s * 0.29, 0.46, 0.29], [0.11, 0.11, 0.11], '#ffd070', s > 0 ? 1.2 : 0.9, METAL); });
    }); return k.parts; },
  // Nine coats for a hall where nobody ever hung one. Somebody looks out between two of them.
  coatrack: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, brass = '#e8b850';
    round(4, (a, i) => { const q = a + 0.6, r = 0.24 + max(0, sin(t * 1.3 + i * 1.6)) ** 6 * 0.03; chain(k, [[0, 0.16, 0], [cos(q) * 0.14, 0.13, sin(q) * 0.14], [cos(q) * r, 0.02, sin(q) * r]], 0.075, 0.055, skin, 0.95, WOOD); k.lump([cos(q) * r, 0.025, sin(q) * r], [0.08, 0.05, 0.08], brass, 1, METAL); });
    hinge(k, [0, 0.12, 0], [hot * 0.3 + min(0, hit) * 0.24 - hurt * 0.1, 0, sin(t * 0.8) * 0.03], () => {
      k.limb([0, 0.1, 0], [0, 0.98, 0], 0.075, skin, 1, WOOD, 'tube'); k.lump([0, 0.72, 0], [0.13, 0.08, 0.13], skin, 1.2, WOOD); k.lump([0, 1.0, 0], [0.13, 0.13, 0.13], brass, 1.1, METAL);
      const coats = [['#5a90d0', 0.5], ['#e0705c', 1.35], ['#f0c860', 2.25], ['#6cb49a', 3.2], ['#a878b8', 4.1], ['#d89858', 5.1]];
      coats.forEach(([hex, a], i) => { const x = cos(a), z = sin(a), y = 0.86 - (i % 2) * 0.07, w = sin(t * 0.9 + i * 1.3) * 0.012; k.limb([0, y + 0.03, 0], [x * 0.17, y + 0.08, z * 0.15], 0.035, brass, 1, METAL, 'tube');
        k.limb([x * (0.23 + w), y - 0.5 + (i % 3) * 0.05, z * 0.2], [x * 0.14, y + 0.05, z * 0.12], [0.33, 0.27], hex, 0.92, CLOTH, 'cone'); k.lump([x * 0.16, y - 0.04, z * 0.14], [0.26, 0.17, 0.22], hex, 1.08, CLOTH); for (const v of [0.12, 0.22, 0.32]) k.lump([x * (0.22 + v * 0.18), y - v, z * (0.2 + v * 0.12)], [0.035, 0.035, 0.035], '#fff0d0', 1, METAL); });
      // Two empty sleeves that have learnt to reach.
      both(s => { const own = s > 0 ? 1 : 0.6, hand = [s * (0.4 - hot * 0.1), 0.4 - min(0, hit) * 0.6 * own + hot * 0.2 + sin(t * 1.1 + s) * 0.015, 0.12 + hot * 0.4 * own]; chain(k, [[s * 0.2, 0.8, 0.05], [s * 0.36, 0.63 - min(0, hit) * 0.3, 0.09 + hot * 0.14], hand], 0.14, 0.12, s > 0 ? '#5a90d0' : '#e0705c', 1, CLOTH); k.limb([hand[0], hand[1] - 0.045, hand[2]], [hand[0], hand[1], hand[2]], [0.16, 0.15], '#fbecd2', 1, CLOTH, 'tube'); });
      k.lump([0, 0.72, 0.2], [0.21, 0.15, 0.12], '#241420', 1, CLOTH); stare(k, [0, 0.73, 0.25], 0.052, 0.075, glow, t);
      k.limb([0, 1.02, 0], [0, 1.045, 0], [0.42, 0.4], '#4a3a5a', 1, CLOTH, 'tube'); k.limb([0, 1.04, 0], [0.01, 1.2, 0], [0.25, 0.24], '#4a3a5a', 1.12, CLOTH, 'tube'); k.limb([0, 1.05, 0], [0, 1.085, 0], [0.265, 0.255], '#e0705c', 1, CLOTH, 'tube');
    }); return k.parts; },
  // The very first one she made. Three arms, one smile, and it bows to whoever comes in.
  firsttry: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, dark = '#8a4a34', pale = '#f4c8a4', bow = max(0, sin(t * 0.6)) ** 4 * 0.12;
    both(s => { const lift = max(0, sin(t * 1.1 + s * 1.6)) ** 5 * 0.03; k.limb([s * 0.13, 0.3, 0], [s * (s > 0 ? 0.15 : 0.13), 0.06 + lift, 0.02], s > 0 ? 0.19 : 0.15, skin, 0.88, SOIL); k.lump([s * 0.15, 0.05 + lift, 0.07], [0.21, 0.11, 0.27], skin, 0.95, SOIL); });
    hinge(k, [0, 0.24, 0], [bow + hot * 0.34 + min(0, hit) * 0.22, 0, sin(t * 0.7) * 0.02 + hurt * 0.08], () => {
      k.lump([0, 0.37, 0], [0.5, 0.36, 0.4], skin, 0.95, SOIL); k.lump([0.01, 0.53, 0], [0.44, 0.34, 0.36], skin, 1.04, SOIL);
      // The prints of whoever pressed the clay.
      for (const [x, y, z, w] of [[0.13, 0.42, 0.185, 0.1], [-0.1, 0.33, 0.185, 0.12], [-0.17, 0.52, 0.14, 0.09], [0.04, 0.57, 0.17, 0.08]]) { k.lump([x, y, z], [w, w * 1.25, 0.05], dark, 0.95, SOIL); k.lump([x, y + 0.006, z + 0.014], [w * 0.6, w * 0.8, 0.04], pale, 0.9, SOIL); }
      const arm = (sx, sy, own, n) => { const s = sign(sx), wave = n === 2 ? sin(t * 2.2) * 0.05 : 0, e = [s * 0.36, sy - 0.05 - min(0, hit) * 0.25 * own, 0.06 + hot * 0.16 * own], h = n === 2 ? [s * (0.44 + wave), sy + 0.17 + hot * 0.05, 0.1 + hot * 0.3 * own] : [s * (0.36 - hot * 0.12), sy - 0.21 - min(0, hit) * 0.6 * own + hot * 0.14, 0.16 + hot * 0.38 * own]; chain(k, [[sx, sy, 0.02], e, h], 0.15, 0.115, skin, 1, SOIL); k.lump(h, [0.17, 0.16, 0.15], skin, 1.1, SOIL); for (const j of [-1, 0, 1]) k.limb(h, [h[0] + j * 0.05, h[1] + (n === 2 ? 0.12 : -0.1), h[2] + 0.03], 0.05, skin, 1.15, SOIL); };
      arm(-0.2, 0.57, 1, 0); arm(0.2, 0.59, 0.8, 2); arm(0.21, 0.42, 0.55, 1);
      const y = 0.81; k.lump([0, 0.68, 0], [0.2, 0.12, 0.18], skin, 0.85, SOIL); k.lump([0.015, y, 0.01], [0.42, 0.36, 0.36], skin, 1.08, SOIL); k.lump([-0.21, y + 0.02, 0], [0.08, 0.13, 0.09], skin, 0.95, SOIL); k.lump([0.225, y - 0.03, 0], [0.09, 0.1, 0.09], skin, 0.95, SOIL);
      k.eye([-0.085, y + 0.045, 0.165], 0.105, glow); k.eye([0.09, y + 0.015, 0.17], 0.08, glow); k.lump([-0.085 + sin(t * 0.6) * 0.012, y + 0.045, 0.21], [0.045, 0.055, 0.03], '#2a1418', 1, CRYSTAL); k.lump([0.09 + sin(t * 0.6) * 0.01, y + 0.015, 0.205], [0.036, 0.045, 0.03], '#2a1418', 1, CRYSTAL);
      for (let i = 0; i < 6; i++) { const x = -0.11 + i * 0.046; k.lump([x, y - 0.095 + (x + 0.02) ** 2 * 3.4 + x * 0.12, 0.17 - abs(x) * 0.1], [0.055, 0.032 + hot * 0.04, 0.04], '#6a2c28', 1, SOIL); } k.lump([0.005, y - 0.02, 0.195], [0.07, 0.06, 0.06], skin, 1.2, SOIL);
      // One tuft, and in it the clover somebody dropped on leaving.
      k.limb([0.02, y + 0.15, 0], [0.05, y + 0.27 + sin(t * 1.3) * 0.006, 0.01], 0.03, '#5a9a5c', 1, GRASS, 'tube'); for (const [a, b] of [[-0.05, 0.27], [0.12, 0.3], [0.04, 0.35], [0.1, 0.23]]) k.lump([a + sin(t * 1.3) * 0.01, y + b, 0.02], [0.09, 0.075, 0.06], '#7cc478', 1.1, GRASS);
    }); return k.parts; },
  // A house on the legs of its own chairs, with the same house inside, trying the door.
  tryhouse: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, wood = '#a8705c', cream = '#fbecd2', roof = '#5a8cc4';
    both(s => { for (const z of [0.18, -0.2]) { const lift = max(0, sin(t * 1.3 + s * 1.6 + z * 9)) ** 5 * 0.04; chain(k, [[s * 0.24, 0.24, z], [s * 0.3, 0.13 + lift, z + 0.02], [s * 0.27, 0.02 + lift, z + 0.03]], 0.075, 0.06, wood, 1, WOOD); k.lump([s * 0.27, 0.025 + lift, z + 0.04], [0.09, 0.05, 0.11], wood, 1.2, WOOD); } });
    hinge(k, [0, 0.2, 0], [hot * 0.2 + min(0, hit) * 0.22 - hurt * 0.12, 0, sin(t * 0.8) * 0.018], () => {
      k.limb([0, 0.2, 0], [0, 0.25, 0], [0.74, 0.6], wood, 0.85, WOOD, 'block'); k.limb([0, 0.25, -0.02], [0, 0.61, -0.02], [0.64, 0.5], skin, 1, STONE, 'block'); both(s => k.limb([s * 0.31, 0.25, 0.22], [s * 0.31, 0.62, 0.22], [0.06, 0.07], cream, 1, WOOD, 'block')); k.limb([0, 0.59, 0.23], [0, 0.63, 0.23], [0.66, 0.07], cream, 0.95, WOOD, 'block');
      for (let i = 0; i < 5; i++) k.limb([0, 0.61 + i * 0.062, -0.01], [0, 0.685 + i * 0.062, -0.01], [0.8 - i * 0.155, 0.62 - i * 0.05], roof, 0.82 + i * 0.09, STONE, 'block'); k.limb([-0.09, 0.92, 0], [0.09, 0.94, 0], 0.05, cream, 1, WOOD, 'tube');
      k.limb([0.19, 0.72, -0.08], [0.21, 0.95, -0.08], [0.12, 0.12], '#d88474', 1, STONE, 'block'); for (let i = 0; i < 3; i++) { const u = (t * 0.22 + i / 3) % 1; k.lump([0.22 + u * 0.12, 0.98 + u * 0.24, -0.08], [0.07 + u * 0.09, 0.06 + u * 0.08, 0.07 + u * 0.08], '#f0e8f0', 1 - u * 0.25, SNOW); }
      both(s => { const x = s * 0.2, y = 0.47; k.limb([x, y - 0.065, 0.235], [x, y + 0.075, 0.235], [0.14, 0.03], glow, 1, EMISSIVE, 'block').flat = true; k.lump([x + sin(t * 0.6) * 0.02, y, 0.256], [0.05, 0.07, 0.02], '#5a2a30', 1, CRYSTAL); k.limb([x, y - 0.08, 0.25], [x, y + 0.08, 0.25], [0.016, 0.02], cream, 1, WOOD, 'block'); k.limb([x - 0.08, y - 0.075, 0.25], [x + 0.08, y - 0.075, 0.25], 0.03, cream, 1, WOOD, 'tube');
        hinge(k, [s * 0.275, y, 0.24], [0, s * (0.5 + sin(t * 1.3 + s) * 0.1 - hot * 0.45), 0], () => k.limb([s * 0.345, y - 0.08, 0.25], [s * 0.345, y + 0.09, 0.25], [0.13, 0.03], '#6cb49a', 1, WOOD, 'block')); });
      k.limb([0, 0.25, 0.235], [0, 0.46, 0.235], [0.19, 0.02], '#4a2436', 1, CLOTH, 'block'); // the same, smaller, at its own door
      k.limb([0, 0.265, 0.25], [0, 0.34, 0.25], [0.1, 0.03], skin, 1.15, STONE, 'block'); for (let i = 0; i < 3; i++) k.limb([0, 0.34 + i * 0.022, 0.255], [0, 0.366 + i * 0.022, 0.255], [0.13 - i * 0.04, 0.04], roof, 1.1 + i * 0.1, STONE, 'block'); k.eye([0, 0.3, 0.27], 0.036, glow);
      hinge(k, [-0.095, 0.35, 0.25], [0, -(0.95 + sin(t * 2.2) * 0.3 - hot * 0.8), 0], () => { k.limb([0, 0.255, 0.26], [0, 0.455, 0.26], [0.18, 0.03], '#e86a5c', 1, WOOD, 'block'); k.lump([0.055, 0.35, 0.285], [0.035, 0.035, 0.03], '#ffd070', 1.2, METAL); }); k.limb([0, 0.215, 0.27], [0, 0.25, 0.27], [0.28, 0.14], cream, 0.8, STONE, 'block');
    }); return k.parts; },
  // --- The sky, on the ground ----------------------------------------------------------
  // Five points, two of them crossed. It was the prettiest of its street, and now one walks on it.
  sulkstar: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, y0 = 0.47;
    hinge(k, [0, 0.05, 0], [hot * 0.5 + min(0, hit) * 0.3 - hurt * 0.2, sin(t * 0.5) * 0.14, sin(t * 0.8) * 0.03], () => {
      for (let i = 0; i < 5; i++) { const a = PI / 2 + i / 5 * TAU, long = i === 0 ? 0.5 : 0.46, c = cos(a), s = sin(a); if (i === 1 || i === 4) continue; k.limb([c * 0.08, y0 + s * 0.08, 0], [c * long, y0 + s * long, 0], [0.32, 0.22], skin, i ? 0.92 : 1.08, CRYSTAL, 'cone'); k.limb([c * 0.1, y0 + s * 0.1, 0.07], [c * long * 0.8, y0 + s * long * 0.8, 0.05], [0.13, 0.1], glow, 1, EMISSIVE, 'cone').flat = true; }
      k.lump([0, y0, 0], [0.4, 0.4, 0.27], skin, 1.05, CRYSTAL);
      // The two arms, folded, until it hits.
      both(s => { const el = [s * 0.31, y0 - 0.02 + hot * 0.12 - min(0, hit) * 0.3, 0.1 + hot * 0.1], end = [s * (-0.08 + hot * 0.3), y0 - 0.07 + (s > 0 ? 0.05 : 0) + hot * 0.12, 0.22 + hot * 0.3]; k.limb([s * 0.16, y0 + 0.1, 0.02], el, 0.17, skin, 0.96, CRYSTAL); k.limb(el, end, [0.17, 0.15], skin, 1.12, CRYSTAL, 'cone'); });
      stare(k, [0, y0 + 0.12, 0.13], 0.075, 0.085, '#ffffff', t, '#4a2a18'); both(s => k.limb([s * 0.025, y0 + 0.165, 0.18], [s * 0.13, y0 + 0.2, 0.16], 0.03, '#8a5a20', 1, SOIL, 'tube')); for (const x of [-0.04, 0, 0.04]) k.lump([x, y0 + 0.035 - abs(x) * 0.5, 0.165], [0.05, 0.026 + hot * 0.03, 0.03], '#8a4a20', 1, SOIL); both(s => k.lump([s * 0.14, y0 + 0.055, 0.13], [0.07, 0.045, 0.04], '#ffa860', 1.05, SNOW));
      k.limb([0.17, y0 + 0.24, 0.1], [0.05, y0 + 0.3, 0.1], [0.055, 0.03], '#fff6e8', 1, CLOTH, 'block'); k.limb([0.08, y0 + 0.22, 0.1], [0.14, y0 + 0.32, 0.1], [0.055, 0.03], '#fff6e8', 0.95, CLOTH, 'block');
    }); return k.parts; },
  // Seven points and a good deal of nothing: the bear is what one adds. The great one keeps her saucepan.
  dotbear: (skin, glow, p, o) => { const night = o.great ? '#28346e' : '#34427e'; return beast(p, { coat: night, dark: '#1e2852', pale: '#46589c', nose: '#8aa0ff', eye: glow, hip: 0.44, long: 0.32, chest: [0.42, 0.44, 0.46], rump: [0.42, 0.44, 0.46], leg: 0.14, neck: 0.12, reach: 0.17, spread: 0.14, head: [0.28, 0.27, 0.27], snout: [0.14, 0.12, 0.16], ears: 0.08, toothless: true, tail: [0.06, 0.06, 0.06], more: (k, { C, R, H, t }) => {
    both(s => k.lump([H[0] + s * 0.1, H[1] + 0.13, H[2] - 0.03], [0.09, 0.09, 0.06], night, 1.1));
    const dot = (at, w, i) => { k.lump(at, [w, w, w], glow, 1 + sin(t * 0.9 + i * 1.7) * 0.06, EMISSIVE).flat = true; }, line = (a, b) => { k.limb(a, b, 0.018, skin, 1.1, EMISSIVE, 'tube').flat = true; };
    both(s => { const w = s * 0.225, a = [s * 0.13, H[1] + 0.05, H[2] + 0.06], b = [w, C[1] + 0.09, C[2] + 0.02], c = [w, C[1] - 0.06, (C[2] + R[2]) / 2], d = [w, R[1] + 0.1, R[2] - 0.02], e = [s * 0.2, 0.16, C[2] + 0.12], f = [s * 0.2, 0.16, R[2]]; for (const [x, y] of [[a, b], [b, c], [c, d], [b, e], [d, f]]) line(x, y); [a, b, c, d, e, f].forEach((at, i) => dot(at, i === 1 ? 0.085 : 0.062, i + s)); });
    if (!o.great) return;
    // The pan: four for the bowl, three for the handle. It floats above her back, and is always warm.
    const y = C[1] + 0.42 + sin(t * 0.7) * 0.015, pan = [[-0.2, y, 0.06], [-0.17, y - 0.17, 0.02], [0.05, y - 0.18, -0.04], [0.1, y - 0.01, -0.06], [0.24, y + 0.05, -0.12], [0.36, y + 0.04, -0.2], [0.46, y - 0.05, -0.28]];
    for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]]) k.limb(pan[i], pan[j], 0.028, skin, 1.2, EMISSIVE, 'tube').flat = true; pan.forEach((at, i) => dot(at, i === 3 ? 0.075 : 0.1, i));
  } }); },
  // It goes by every seventy-six years. It has a collar, and at the other end of the lead there is nobody.
  comet: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, y = 0.4 + sin(t * 1.2) * 0.025 - hurt * 0.08, z = 0.18 + hot * 0.3 + min(0, hit) * 0.16;
    for (const [i, [x, up, w]] of [[0, 0.44, 0.3], [-0.2, 0.32, 0.22], [0.2, 0.34, 0.22], [-0.1, 0.52, 0.18], [0.13, 0.54, 0.17], [-0.3, 0.18, 0.13], [0.31, 0.19, 0.13]].entries()) { const sway = sin(t * 0.9 + i) * 0.035; chain(k, [[x * 0.5, y + 0.03 + up * 0.12, z - 0.1], [x * 0.9 + sway * 0.4, y + up * 0.5, z - 0.38], [x * 1.25 + sway, y + up, z - 0.7 - up * 0.2]], w, w * 0.42, i % 2 ? '#c8f0ff' : skin, 1.05 - i * 0.03, SNOW); k.limb([x * 1.25 + sway, y + up, z - 0.7 - up * 0.2], [x * 1.5 + sway * 1.6, y + up * 1.28, z - 0.92 - up * 0.3], w * 0.4, '#eefaff', 1.1, SNOW, 'cone'); }
    k.lump([0, y, z], [0.44, 0.42, 0.42], skin, 1.02, CRYSTAL); for (const [x, u, w] of [[-0.14, 0.13, 0.12], [0.16, 0.08, 0.1], [0.04, 0.18, 0.1], [-0.17, -0.09, 0.09]]) k.lump([x, y + u, z + 0.12], [w, w * 0.8, w], '#e8faff', 1.1, CRYSTAL);
    stare(k, [0, y + 0.045, z + 0.185], 0.085, 0.1, glow, t, '#1c3a6a'); both(s => k.limb([s * 0.05, y + 0.13, z + 0.19], [s * 0.14, y + 0.11, z + 0.17], 0.022, '#3a6aa0', 1, SNOW, 'tube')); k.lump([0, y - 0.05, z + 0.215], [0.06, 0.045, 0.04], '#1c3a6a', 1, CRYSTAL); k.lump([0, y - 0.1 - hot * 0.03, z + 0.2], [0.07, 0.04 + hot * 0.06, 0.04], '#ff9ab0', 1, CRYSTAL);
    // The collar, its medal, and what is left of the lead.
    round(10, a => k.lump([cos(a) * 0.19, y - 0.16, z - 0.01 + sin(a) * 0.18], [0.085, 0.07, 0.085], '#e8584a', 1, CLOTH)); k.lump([0, y - 0.22, z + 0.18], [0.09, 0.09, 0.03], '#ffd070', 1.2, METAL); chain(k, [[0.12, y - 0.18, z + 0.12], [0.25, 0.13, z + 0.16], [0.3 + sin(t * 0.8) * 0.01, 0.02, z + 0.02], [0.44, 0.02, z - 0.06]], 0.032, 0.026, '#e8584a', 0.95, CLOTH); return k.parts; },
  // A moon of the time before. There is a new one every month; she would like to be asked about it.
  oldmoon: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, wool = '#6a5a9a', dark = '#b8ac90';
    both(s => { foot(k, s, 0.12, 0.08, 0.14, '#5a4a7a', t, CLOTH); k.limb([s * 0.1, 0.2, 0], [s * 0.12, 0.06, 0.03], 0.08, dark, 0.9, STONE); });
    hinge(k, [0, 0.12, 0], [0.06 + hot * 0.3 + min(0, hit) * 0.24 - hurt * 0.12, 0, sin(t * 0.7) * 0.025], () => { const y = 0.52;
      k.lump([0, y, 0], [0.68, 0.7, 0.4], skin, 1, STONE); k.lump([0.03, y + 0.02, 0.05], [0.56, 0.58, 0.36], skin, 1.12, STONE);
      // A bite of dark on one side: she never got it back.
      k.lump([-0.32, y + 0.12, 0.07], [0.25, 0.42, 0.37], '#3a3660', 1, STONE); for (const [x, u, w] of [[0.22, 0.16, 0.13], [0.26, -0.09, 0.09], [0.1, 0.26, 0.08], [-0.05, -0.27, 0.11], [0.15, -0.24, 0.07]]) { k.lump([x, y + u, 0.185 - abs(x) * 0.18], [w, w, 0.06], dark, 0.92, STONE); k.lump([x + 0.01, y + u - 0.01, 0.2 - abs(x) * 0.18], [w * 0.6, w * 0.6, 0.05], '#8a7e68', 1, STONE); }
      stare(k, [0.05, y + 0.07, 0.225], 0.09, 0.075, glow, t, '#3a2a50'); both(s => k.limb([0.05 + s * 0.045, y + 0.125, 0.23], [0.05 + s * 0.15, y + 0.115, 0.21], 0.03, '#f8f4e8', 1, SNOW, 'tube')); ring(k, [-0.04, y + 0.07, 0.262], 0.058, 0.014, '#d8a848', 1, METAL, 9, PI / 2); ring(k, [0.14, y + 0.07, 0.262], 0.058, 0.014, '#d8a848', 1, METAL, 9, PI / 2); k.limb([0.018, y + 0.07, 0.27], [0.082, y + 0.07, 0.27], 0.014, '#d8a848', 1, METAL, 'tube');
      k.lump([0.05, y - 0.01, 0.245], [0.08, 0.1, 0.09], skin, 1.2, STONE); for (const x of [-0.045, 0, 0.045]) k.lump([0.05 + x, y - 0.11 + abs(x) * 0.3, 0.225], [0.055, 0.025 + hot * 0.05, 0.03], '#6a4a48', 1, STONE);
      // The shawl, crossed, and a nightcap that kept its star.
      for (let i = 0; i < 9; i++) { const u = i / 8 * 2 - 1, q = 1 - abs(u); k.lump([u * 0.36, y - 0.2 - q * 0.05, 0.02 + q * 0.17], [0.15, 0.17, 0.15], wool, 0.92 + (i % 2) * 0.16, CLOTH); } both(s => k.limb([s * 0.07, y - 0.24, 0.23], [s * 0.1, y - 0.42, 0.21], [0.13, 0.06], wool, 1.1, CLOTH, 'block')); k.lump([0, y - 0.24, 0.24], [0.08, 0.08, 0.05], '#ffd070', 1, METAL);
      k.limb([0.02, y + 0.3, 0], [0.1, y + 0.47, -0.02], [0.32, 0.28], '#8a78c0', 1, CLOTH, 'cone'); chain(k, [[0.08, y + 0.42, -0.02], [0.23, y + 0.42, 0], [0.3 + sin(t) * 0.01, y + 0.27, 0.02]], 0.1, 0.06, '#8a78c0', 1.1, CLOTH); k.eye([0.3 + sin(t) * 0.01, y + 0.23, 0.03], 0.07, glow);
    });
    const h = [0.4 - hot * 0.12, 0.42 - min(0, hit) * 0.25, 0.2 + hot * 0.28]; chain(k, [[0.28, 0.5, 0.05], [0.4, 0.42, 0.1], h], 0.09, 0.075, wool, 1, CLOTH); k.lump(h, [0.09, 0.09, 0.09], skin, 1.1, STONE); k.limb([h[0] + 0.02, 0.02 + hot * 0.2 - min(0, hit) * 0.2, h[2] + 0.04 + hot * 0.2], [h[0], h[1] + 0.06, h[2]], 0.04, '#7a4c34', 1, WOOD, 'tube'); chain(k, [[h[0], h[1] + 0.05, h[2]], [h[0] - 0.03, h[1] + 0.12, h[2]], [h[0] - 0.1, h[1] + 0.09, h[2]]], 0.045, 0.04, '#7a4c34', 1.1, WOOD); return k.parts; },
  // An old gentleman in his ball suit, with the moon in his arms and nowhere to put it down.
  moonbearer: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, face = '#e8b894', white = '#f2f0ec', sag = sin(t * 0.8) * 0.008;
    both(s => { const step = max(0, sin(t * 0.7 + s * 1.6)) ** 6 * 0.02; chain(k, [[s * 0.075, 0.4, -0.02], [s * 0.1, 0.22, 0.03], [s * 0.1, 0.05 + step, -0.02]], 0.12, 0.09, '#2a3060', 1, CLOTH); k.lump([s * 0.1, 0.03 + step, 0.03], [0.1, 0.06, 0.19], '#1c1a2a', 1.2, CRYSTAL); k.lump([s * 0.1, 0.055 + step, 0.0], [0.09, 0.03, 0.1], white, 1, CLOTH); });
    hinge(k, [0, 0.38, 0], [-0.1 + hot * 0.5 + min(0, hit) * 0.3 - hurt * 0.12, 0, sin(t * 0.7) * 0.025], () => {
      // Tails, worn thin; a shirt that was white; the flower of that evening.
      both(s => k.limb([s * 0.07, 0.43, -0.08], [s * 0.1 + sin(t * 0.9 + s) * 0.008, 0.13, -0.15], [0.12, 0.05], skin, 0.85, CLOTH, 'block')); k.limb([0, 0.36, 0], [0, 0.69, -0.01], [0.29, 0.2], skin, 1, CLOTH, 'taper', undefined); k.lump([0, 0.6, -0.01], [0.33, 0.24, 0.22], skin, 1.06, CLOTH); k.limb([0, 0.42, 0.09], [0, 0.69, 0.085], [0.12, 0.05], white, 0.95, CLOTH, 'block'); both(s => k.limb([s * 0.03, 0.44, 0.115], [s * 0.1, 0.69, 0.09], [0.07, 0.035], skin, 1.35, CLOTH, 'block'));
      both(s => k.limb([s * 0.005, 0.7, 0.115], [s * 0.075, 0.7, 0.105], [0.06, 0.03], '#c8384a', 1.1, CLOTH, 'cone')); k.lump([0.12, 0.63, 0.12], [0.055, 0.055, 0.04], '#b87a68', 1, GRASS); k.limb([0, 0.68, 0], [0, 0.75, 0], 0.09, face, 0.9, SNOW, 'tube');
      const y = 0.83, z = 0.01; k.lump([0, y, z], [0.19, 0.23, 0.2], face, 1, SNOW); k.lump([0, y - 0.02, z + 0.115], [0.045, 0.06, 0.06], face, 1.12, SNOW); both(s => { k.lump([s * 0.1, y, z], [0.04, 0.06, 0.04], face, 0.92, SNOW); k.lump([s * 0.09, y + 0.05, z - 0.04], [0.09, 0.14, 0.14], white, 1, SNOW); k.eye([s * 0.045, y + 0.025, z + 0.095], 0.032, '#ffffff'); k.lump([s * 0.045, y + 0.02, z + 0.112], [0.018, 0.022, 0.012], '#241c30', 1, CRYSTAL); k.limb([s * 0.02, y + 0.065, z + 0.1], [s * 0.075, y + 0.055, z + 0.085], 0.024, white, 1, SNOW, 'tube'); k.limb([0, y - 0.05, z + 0.115], [s * 0.075, y - 0.065, z + 0.085], 0.035, white, 1, SNOW, 'cone'); }); k.lump([0, y + 0.08, z - 0.05], [0.15, 0.09, 0.15], white, 0.95, SNOW); for (const [a, b] of [[-0.06, 0.15], [0.0, 0.17], [0.05, 0.15]]) k.limb([a * 0.6, y + 0.08, z - 0.02], [a + sin(t * 1.1 + a * 9) * 0.008, y + b, z - 0.03], 0.03, white, 1.05, SNOW, 'cone');
    });
    // The moon. Full, warm, a little too large, and heavier every year.
    const my = 0.42 + sag + hot * 0.16 - min(0, hit) * 0.2 - hurt * 0.05, mz = 0.31 + hot * 0.24 + min(0, hit) * 0.06, r = 0.235; k.lump([0, my, mz], [r * 2, r * 2, r * 1.9], glow, 1, EMISSIVE).flat = true;
    for (const [x, u, w] of [[-0.1, 0.09, 0.1], [0.09, 0.03, 0.13], [-0.03, -0.1, 0.09], [0.12, -0.1, 0.06], [0.03, 0.15, 0.06], [-0.16, -0.04, 0.06]]) k.lump([x, my + u, mz + sqrtOf(r * r * 0.9 - x * x - u * u) - 0.01], [w, w, 0.035], '#e8c878', 1, EMISSIVE).flat = true;
    both(s => { const hand = [s * 0.15, my - 0.165 + (s > 0 ? 0.05 : 0), mz + 0.115]; chain(k, [[s * 0.17, 0.655 + min(0, hit) * 0.02, -0.01 + hot * 0.12], [s * 0.285, 0.47 + sag + hot * 0.12, 0.1 + hot * 0.16], hand], 0.105, 0.085, skin, 1.1, CLOTH); k.limb([s * 0.2, my - 0.12 + (s > 0 ? 0.05 : 0), mz + 0.06], [s * 0.17, my - 0.15 + (s > 0 ? 0.05 : 0), mz + 0.1], 0.085, white, 1, CLOTH, 'tube'); k.lump(hand, [0.09, 0.075, 0.07], '#f6f2ea', 1.05, CLOTH); }); return k.parts; },
  // Two ladders joined at the head, in case the great one should fall. It takes this very seriously.
  stepladder: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, brass = '#e8b850', open = 0.32 + sin(t * 0.8) * 0.02 + hot * 0.3 + min(0, hit) * 0.24;
    hinge(k, [0, 0.04, 0], [hot * 0.18 - hurt * 0.12, 0, sin(t * 0.9) * 0.025], () => { const top = 0.9 - (open - 0.32) * 0.26;
      for (const way of [1, -1]) { const at = (s, u) => [s * (0.16 + (1 - u) * 0.1), 0.02 + (top - 0.02) * u, way * sin(open) * 0.98 * (1 - u)]; both(s => { const lift = max(0, sin(t * 1.2 + s * 1.6 + way)) ** 6 * 0.025; k.limb([at(s, 0)[0], 0.02 + lift, at(s, 0)[2]], at(s, 1), [0.065, 0.05], skin, way > 0 ? 1 : 0.72, WOOD, 'block'); k.lump([at(s, 0)[0], 0.03 + lift, at(s, 0)[2]], [0.095, 0.06, 0.11], '#3a3040', 1.2, CLOTH); }); for (const [i, u] of [0.16, 0.34, 0.52, 0.7].entries()) if (way > 0 || i % 2) k.limb(at(-1, u), at(1, u), way > 0 ? [0.045, 0.12] : 0.035, ['#d8a878', '#b87c50', '#e0b488', '#c08a5c'][i], way > 0 ? 1.08 : 0.8, WOOD, 'block'); }
      // The tray at the top: a face under it, a pot of night-blue paint on it.
      k.limb([0, top, 0], [0, top + 0.05, 0], [0.48, 0.3], skin, 1.2, WOOD, 'block'); both(s => k.lump([s * 0.23, top - 0.02, 0.05], [0.07, 0.07, 0.07], brass, 1.1, METAL)); k.limb([0, top - 0.17, 0.1], [0, top, 0.07], [0.36, 0.05], skin, 0.92, WOOD, 'block'); stare(k, [0, top - 0.075, 0.13], 0.09, 0.095, glow, t); both(s => k.limb([s * 0.05, top - 0.005, 0.15], [s * 0.15, top - 0.02, 0.14], 0.026, '#6a4228', 1, WOOD, 'tube')); k.limb([-0.07, top - 0.145, 0.135], [0.07, top - 0.145, 0.135], [0.03 + hot * 0.04, 0.03], '#4a2a20', 1, WOOD, 'block');
      k.limb([0.1, top + 0.05, 0], [0.1, top + 0.17, 0], [0.15, 0.15], '#c8ccd8', 1, METAL, 'tube'); k.limb([0.1, top + 0.165, 0], [0.1, top + 0.175, 0], [0.13, 0.13], '#3a50b8', 1.2, CRYSTAL, 'tube'); k.limb([0.16, top + 0.02, 0.075], [0.15, top + 0.16, 0.07], [0.045, 0.03], '#3a50b8', 1.2, CRYSTAL, 'cone'); k.limb([-0.12, top + 0.06, 0.02], [-0.02, top + 0.09, 0.03], 0.035, '#e0b488', 1, WOOD, 'tube'); k.limb([-0.12, top + 0.06, 0.02], [-0.2, top + 0.045, 0.01], [0.07, 0.05], '#3a50b8', 1.1, SNOW, 'block');
      both(s => chain(k, [[s * 0.2, top * 0.45, sin(open) * 0.52], [s * 0.21, top * 0.36, 0], [s * 0.2, top * 0.45, -sin(open) * 0.52]], 0.02, 0.02, brass, 1, METAL)); }); return k.parts; },
  // The head stamp of the counter. It has refused, accepted, and refused, and it never read a line.
  stamp: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, brass = '#e0b050', up = max(0, sin(t * 0.9)) ** 6 * 0.05 - min(0, hit) * 0.18;
    k.limb([0, 0, 0.02], [0, 0.02, 0.02], [0.72, 0.62], '#f4ecd8', 1, SNOW, 'block'); for (const [x, z] of [[-0.18, 0.22], [0.02, 0.24], [0.2, 0.2]]) k.limb([x - 0.06, 0.024, z], [x + 0.06, 0.024, z], [0.02, 0.02], '#9a4a5a', 1, SNOW, 'block');
    hinge(k, [0, 0.05, -0.2], [hot * 0.4 - hurt * 0.12, 0, sin(t * 0.7) * 0.03], () => {
      k.limb([0, 0.03 + up, 0], [0, 0.09 + up, 0], [0.52, 0.4], '#c83a4a', 1, CLOTH, 'block'); k.limb([0, 0.09 + up, 0], [0, 0.22 + up, 0], [0.56, 0.44], skin, 0.85, WOOD, 'block'); k.limb([0, 0.21 + up, 0], [0, 0.25 + up, 0], [0.6, 0.48], brass, 1, METAL, 'block'); k.limb([0, 0.25 + up, 0], [0, 0.36 + up, 0], [0.3, 0.28], skin, 0.95, WOOD, 'taper'); k.limb([0, 0.34 + up, 0], [0, 0.6 + up, 0], [0.17, 0.17], skin, 1.05, WOOD, 'tube'); for (const y of [0.4, 0.56]) k.limb([0, y + up, 0], [0, y + 0.03 + up, 0], [0.22, 0.22], brass, 1.1, METAL, 'tube');
      const y = 0.75 + up; k.lump([0, y, 0], [0.42, 0.36, 0.38], skin, 1.15, WOOD); k.lump([-0.09, y + 0.11, 0.08], [0.12, 0.07, 0.1], skin, 1.6, WOOD); stare(k, [0, y + 0.02, 0.165], 0.09, 0.09, glow, t); both(s => k.limb([s * 0.03, y + 0.075, 0.195], [s * 0.15, y + 0.105, 0.16], 0.035, '#4a2018', 1, WOOD, 'tube')); k.limb([-0.06, y - 0.08, 0.17], [0.06, y - 0.08, 0.17], [0.03 + hot * 0.05, 0.03], '#4a2018', 1, WOOD, 'block');
      // The clerk's visor, and a pen behind the ear he has not got.
      for (let i = 0; i < 7; i++) { const a = PI * (0.12 + i / 6 * 0.76); k.lump([cos(a) * 0.23, y + 0.13, sin(a) * 0.23], [0.12, 0.035, 0.13], '#4a9a78', 1.1, CRYSTAL); } round(10, a => k.lump([cos(a) * 0.19, y + 0.12, sin(a) * 0.17], [0.085, 0.05, 0.085], '#2c5a48', 1, CLOTH)); k.limb([0.2, y - 0.02, -0.04], [0.22, y + 0.24, -0.1], [0.07, 0.03], '#f0f0f8', 1, SNOW, 'cone');
      both(s => { const own = s > 0 ? 1 : 0.5, h = [s * 0.34, 0.42 + up - min(0, hit) * 0.3 * own + hot * 0.05, 0.18 + hot * 0.26 * own]; chain(k, [[s * 0.1, 0.5 + up, 0.02], [s * 0.28, 0.5 + up, 0.05], h], 0.07, 0.06, '#3a3048', 1.1, CLOTH); k.lump(h, [0.1, 0.09, 0.09], '#f0dcc0', 1, SNOW); if (s < 0) for (let i = 0; i < 4; i++) k.limb([h[0] - 0.02, h[1] + 0.045 + i * 0.022, h[2] + 0.03], [h[0] - 0.02, h[1] + 0.06 + i * 0.022, h[2] + 0.03], [0.22, 0.17], i % 2 ? '#fff8e8' : '#e8dcc0', 1, SNOW, 'block'); else { k.limb([h[0], h[1], h[2]], [h[0], h[1] + 0.12, h[2] + 0.02], 0.045, skin, 1, WOOD, 'tube'); k.limb([h[0] - 0.01, h[1] - 0.06, h[2]], [h[0] - 0.01, h[1] - 0.02, h[2]], [0.13, 0.11], '#c83a4a', 1.1, CLOTH, 'block'); } }); }); return k.parts; },
  // Everybody's wish at once: a pony, a crown, no rain on Sunday, a cake, and to be as before.
  everywish: (skin, glow, p) => beast(p, { coat: skin, dark: '#8a5aa8', pale: '#fff0f8', nose: '#d878a8', eye: glow, hip: 0.4, long: 0.27, chest: [0.27, 0.29, 0.32], rump: [0.28, 0.29, 0.34], leg: 0.075, neck: 0.18, reach: 0.12, spread: 0.1, head: [0.19, 0.2, 0.21], snout: [0.13, 0.11, 0.16], ears: 0.08, toothless: true, more: (k, { C, R, H, t }) => {
    const hues = ['#ffd070', '#7ac8f0', '#a0e098', '#ff9a8a', '#c0a0f8'];
    k.limb([0, C[1], C[2] + 0.08], [H[0], H[1] - 0.03, H[2] - 0.05], [0.18, 0.18], skin, 1, CLOTH, 'tube'); for (let i = 0; i < 7; i++) { const u = i / 6; k.lump([sin(t * 0.9 + i) * 0.012, H[1] + 0.12 - u * 0.24, H[2] - 0.07 - u * 0.12], [0.09, 0.12, 0.11], hues[i % 5], 1, CLOTH); }
    chain(k, [[0, R[1] + 0.08, R[2] - 0.14], [sin(t * 1.1) * 0.03, R[1] + 0.06, R[2] - 0.27], [sin(t * 1.1) * 0.05, R[1] - 0.17, R[2] - 0.31]], 0.11, 0.06, hues[4], 1.05); chain(k, [[0.03, R[1] + 0.07, R[2] - 0.15], [0.05, R[1] + 0.02, R[2] - 0.28], [0.07, R[1] - 0.14, R[2] - 0.33]], 0.07, 0.04, hues[0], 1.05);
    k.limb([0, H[1] + 0.1, H[2] - 0.01], [0, H[1] + 0.15, H[2] - 0.01], [0.17, 0.16], '#ffd050', 1.1, METAL, 'tube'); round(6, a => k.limb([cos(a) * 0.075, H[1] + 0.14, H[2] - 0.01 + sin(a) * 0.07], [cos(a) * 0.085, H[1] + 0.21, H[2] - 0.01 + sin(a) * 0.08], 0.05, '#ffe080', 1.1, METAL, 'cone')); k.eye([0, H[1] + 0.13, H[2] + 0.08], 0.045, '#ff7a90');
    // The umbrella, for Sundays. It grows out of the saddle, since somebody asked for a saddle too.
    k.lump([0, C[1] + 0.13, 0.01], [0.26, 0.07, 0.24], '#5a78d0', 1, CLOTH); const top = C[1] + 0.62 + sin(t * 0.8) * 0.01; k.limb([0, C[1] + 0.14, 0], [0, top, -0.02], 0.026, '#e8dcc0', 1, WOOD, 'tube'); round(10, (a, i) => { k.limb([cos(a) * 0.27, top - 0.13, -0.02 + sin(a) * 0.27], [cos(a) * 0.03, top + 0.03, -0.02 + sin(a) * 0.03], [0.17, 0.035], hues[i % 5], 1.02, CLOTH, 'block'); }); k.limb([0, top, -0.02], [0, top + 0.08, -0.02], 0.03, '#ffd050', 1, METAL, 'cone');
    k.limb([0, R[1] + 0.13, R[2]], [0, R[1] + 0.21, R[2]], [0.21, 0.21], '#fff2e0', 1, SNOW, 'tube'); k.limb([0, R[1] + 0.2, R[2]], [0, R[1] + 0.225, R[2]], [0.225, 0.225], '#ff9ab0', 1, SNOW, 'tube'); round(5, (a, i) => { k.limb([cos(a) * 0.065, R[1] + 0.22, R[2] + sin(a) * 0.065], [cos(a) * 0.065, R[1] + 0.27, R[2] + sin(a) * 0.065], 0.02, hues[(i + 1) % 5], 1, SNOW, 'tube'); k.eye([cos(a) * 0.065, R[1] + 0.285, R[2] + sin(a) * 0.065], 0.03, '#ffe890'); });
    both(s => { k.lump([s * 0.15, C[1] - 0.03, 0.1], [0.05, 0.16, 0.12], hues[s > 0 ? 1 : 2], 1, CLOTH); k.eye([s * 0.165, C[1] + 0.09, C[2] + 0.02], 0.045, glow); });
  } }),
  // --- Hide and seek --------------------------------------------------------------------
  // A sheet, two holes, two feet. It says hou, and waits to see whether it worked.
  hoosheet: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, up = sin(t * 1.3) * 0.012 + hot * 0.06;
    both(s => { foot(k, s, 0.1, 0.06, 0.13, '#e2604a', t, CLOTH); k.limb([s * 0.1, 0.2, 0], [s * 0.1, 0.06, 0.02], 0.07, '#f4c4a0', 1, SNOW, 'tube'); });
    hinge(k, [0, 0.12, 0], [hot * 0.34 + min(0, hit) * 0.22 - hurt * 0.12, 0, sin(t * 0.8) * 0.03], () => {
      k.lump([0, 0.74 + up, 0], [0.4, 0.42, 0.36], skin, 1.12, SNOW); k.limb([0, 0.74 + up, 0], [0, 0.24, -0.01], [0.38, 0.6], skin, 1, SNOW, 'taper');
      round(13, (a, i) => { const r = 0.29 + (i % 2) * 0.045, sway = sin(t * 1.5 + i) * 0.012; k.limb([cos(a) * 0.17, 0.64 + up, sin(a) * 0.15], [cos(a) * r + sway, 0.13 + (i % 2) * 0.035, sin(a) * r * 0.86], [0.13, 0.17], skin, i % 2 ? 0.82 : 1.1, SNOW, 'block'); });
      // The arms, lifted under the cloth: this is the frightening part.
      both(s => { const h = [s * (0.37 + hot * 0.04), 0.58 + sin(t * 1.3 + s) * 0.02 + hot * 0.24 - min(0, hit) * 0.22, 0.16 + hot * 0.24]; k.limb([s * 0.1, 0.68 + up, 0], h, [0.2, 0.13], skin, 1.04, SNOW, 'tube'); k.lump(h, [0.14, 0.12, 0.13], skin, 1.16, SNOW); for (const c of [-1, 0, 1]) k.limb([h[0] + c * 0.03, h[1], h[2]], [h[0] + c * 0.07, h[1] - 0.2, h[2] - 0.05], [0.07, 0.05], skin, c ? 0.86 : 1.02, SNOW, 'block'); });
      both(s => { k.lump([s * 0.085, 0.77 + up, 0.155], [0.12, 0.15, 0.07], '#2a2434', 1, CLOTH); k.eye([s * 0.085 + sin(t * 0.6) * 0.012, 0.765 + up, 0.185], 0.055, glow); }); k.lump([0, 0.645 + up, 0.165], [0.075 + hot * 0.03, 0.055 + hot * 0.08, 0.06], '#2a2434', 1, CLOTH);
      k.lump([-0.13, 0.46, 0.235], [0.13, 0.13, 0.05], '#7ab0e8', 1, CLOTH); k.limb([0.09, 0.33, 0.29], [0.19, 0.33, 0.26], [0.1, 0.04], '#f0a060', 1, CLOTH, 'block');
    }); return k.parts; },
  // A box like the others. It was not there a moment ago.
  sneakbox: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, dark = '#8a6238', lift = 0.09 + max(0, sin(t * 0.8)) ** 5 * 0.09 + hot * 0.16 - min(0, hit) * -0.07 - hurt * 0.04, gape = 0.12 + hot * 0.9 + max(0, sin(t * 0.8)) ** 5 * 0.3;
    for (const [i, x] of [-0.2, -0.07, 0.08, 0.21].entries()) { const z = i % 2 ? 0.1 : -0.02, step = max(0, sin(t * 1.6 + i * 1.7)) ** 4 * 0.03; k.limb([x, lift + 0.05, z], [x, 0.04, z + 0.02], 0.07, i > 1 ? '#5a80b8' : '#d86a50', 1, CLOTH, 'tube'); k.lump([x, 0.035 + step, z + 0.06], [0.1, 0.075, 0.19], '#e8dcc8', i % 2 ? 1 : 0.86, SNOW); }
    hinge(k, [0, lift, 0], [hot * 0.3 + min(0, hit) * 0.2 - hurt * 0.12, 0, sin(t * 0.9) * 0.03], () => { const y = lift, h = 0.55;
      k.limb([0, y, 0], [0, y + h, 0], [0.74, 0.6], skin, 1, WOOD, 'block'); k.limb([0, y + 0.02, 0.3], [0, y + h - 0.02, 0.3], [0.7, 0.03], skin, 1.12, WOOD, 'block'); k.limb([0, y + 0.02, 0.32], [0, y + h, 0.32], [0.11, 0.025], '#f4e2b0', 1, SNOW, 'block'); for (const s of [-1, 1]) k.limb([s * 0.36, y + 0.01, 0.31], [s * 0.36, y + h, 0.31], [0.035, 0.035], dark, 1.1, WOOD, 'block');
      // The two holes, cut with kitchen scissors, and whoever is in there.
      both(s => { k.limb([s * 0.17, y + 0.27, 0.33], [s * 0.17, y + 0.43, 0.33], [0.17, 0.02], '#20160e', 1, CLOTH, 'block'); k.eye([s * 0.17 + sin(t * 0.7) * 0.025, y + 0.345, 0.35], 0.085, glow); k.lump([s * 0.17 + sin(t * 0.7) * 0.035, y + 0.345, 0.385], [0.035, 0.05, 0.02], '#20160e', 1, CRYSTAL); });
      k.limb([-0.09, y + 0.1, 0.33], [0.1, y + 0.13, 0.33], [0.04, 0.02], '#b83a34', 1, SNOW, 'block'); k.limb([0.22, y + 0.07, 0.33], [0.22, y + 0.17, 0.33], [0.13, 0.02], '#b83a34', 1.05, SNOW, 'block');
      both(s => hinge(k, [s * 0.36, y + h, 0], [0, 0, -s * gape], () => { k.limb([s * 0.18, y + h, 0], [s * 0.18, y + h + 0.035, 0], [0.35, 0.58], skin, 1.24, WOOD, 'block'); k.limb([s * 0.03, y + h + 0.03, 0], [s * 0.03, y + h + 0.045, 0], [0.06, 0.58], '#f4e2b0', 1, SNOW, 'block'); }));
      if (hot > 0.05) both(s => { const e = [s * 0.42, y + 0.34 + hot * 0.2, 0.3 + hot * 0.24]; k.limb([s * 0.35, y + 0.3, 0.05], e, 0.09, '#d86a50', 1, CLOTH, 'tube'); k.lump(e, [0.12, 0.12, 0.11], '#f4c4a0', 1, SNOW); });
    }); return k.parts; },
  // A curtain that holds its breath. Nobody dared mention the shoes.
  shoecurtain: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, brass = '#e8b850', puff = 1 + sin(t * 1.1) * 0.04 + hot * 0.12;
    both(s => { const step = max(0, sin(t * 1.1 + s * 1.6)) ** 6 * 0.03; k.lump([s * 0.12, 0.04 + step, 0.13], [0.15, 0.085, 0.3], '#6a3a24', 1.15, CRYSTAL); k.lump([s * 0.12, 0.065 + step, 0.23], [0.13, 0.07, 0.12], '#8a5030', 1.25, CRYSTAL); k.limb([s * 0.12, 0.08 + step, 0.05], [s * 0.12, 0.2, 0.0], 0.09, '#f0ead8', 1, SNOW, 'tube'); k.lump([s * 0.12, 0.09 + step, 0.13], [0.07, 0.03, 0.06], '#f0e0a8', 1, METAL); });
    hinge(k, [0, 0.14, 0], [hot * 0.36 + min(0, hit) * 0.24 - hurt * 0.12, 0, sin(t * 0.7) * 0.02], () => {
      k.limb([-0.42, 0.94, 0], [0.42, 0.94, 0], 0.05, brass, 1, METAL, 'tube'); both(s => k.lump([s * 0.44, 0.94, 0], [0.11, 0.11, 0.11], brass, 1.2, METAL));
      for (let i = 0; i < 9; i++) { const u = (i - 4) / 4, q = 1 - u * u, z = 0.02 + q * 0.17 * puff + (i % 2) * 0.05; k.lump([u * 0.35, 0.945, 0.01], [0.055, 0.075, 0.055], brass, 1.1, METAL); chain(k, [[u * 0.35, 0.92, 0.01], [u * 0.33, 0.6, z], [u * 0.36 + sin(t * 1.2 + i * 0.8) * 0.022, 0.16 + (i % 2) * 0.02, z * 0.85 + (i % 2) * 0.03 + sin(t * 1.05 + i * 0.8) * 0.02]], 0.115, 0.125, skin, i % 2 ? 0.78 : 1.14, CLOTH); k.lump([u * 0.36, 0.17, z * 0.85 + 0.03], [0.1, 0.045, 0.08], brass, i % 2 ? 0.8 : 1.05, CLOTH); }
      k.limb([0, 0.86, -0.05], [0, 0.2, -0.05], [0.68, 0.1], skin, 0.6, CLOTH, 'block');
      // A nose, pushed against the cloth. Two eyes in the gap.
      k.lump([0, 0.66, 0.24 * puff + 0.02], [0.085, 0.1, 0.12], skin, 1.32, CLOTH); both(s => { k.lump([s * 0.095, 0.735, 0.205], [0.11, 0.075, 0.07], '#2a1018', 1, CLOTH); k.eye([s * 0.095, 0.735, 0.235], 0.06, glow); });
      both(s => { const h = [s * (0.3 - hot * 0.06), 0.45 + hot * 0.24 - min(0, hit) * 0.26, 0.25 + hot * 0.3]; if (hot > 0.05 || hit < 0) k.limb([s * 0.22, 0.6, 0.12], h, 0.12, skin, 1.05, CLOTH, 'tube'); for (const c of [0, 1, 2]) k.lump([h[0] - s * 0.02, h[1] + c * 0.045 - 0.04, h[2] - 0.01], [0.085, 0.042, 0.06], '#f0c8a4', 1, SNOW); });
    }); return k.parts; },
  // What one put off sweeping. It has horns by now: two hairpins and a good deal of time.
  dustram: (skin, glow, p) => beast(p, { coat: skin, dark: '#5a5668', pale: '#d2cede', nose: '#4a4658', eye: glow, hip: 0.36, long: 0.24, chest: [0.44, 0.42, 0.42], rump: [0.42, 0.4, 0.42], leg: 0.07, neck: 0.1, reach: 0.17, spread: 0.13, head: [0.21, 0.2, 0.2], snout: [0.13, 0.11, 0.13], ears: 0.1, toothless: true, cls: SNOW, more: (k, { C, R, H, t }) => {
    for (let i = 0; i < 26; i++) { const a = i * 2.4, u = i / 25, z = C[2] + 0.1 - u * 0.56, r = 0.2 + (i % 3) * 0.02; if (sin(a) < -0.55) continue; k.lump([cos(a) * r, C[1] + sin(a) * r * 0.95 + sin(t * 1.1 + i) * 0.006, z], [0.17, 0.16, 0.17], skin, 0.82 + (i % 4) * 0.13, SNOW); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.lump([H[0] + cos(a) * 0.1, H[1] + 0.08 + sin(a) * 0.05, H[2] - 0.05], [0.11, 0.11, 0.1], '#cac6d6', 0.92 + (i % 2) * 0.14, SNOW); }
    both(s => chain(k, [[s * 0.09, H[1] + 0.08, H[2] - 0.02], [s * 0.21, H[1] + 0.13, H[2] - 0.07], [s * 0.27, H[1] + 0.02, H[2] - 0.05], [s * 0.22, H[1] - 0.06, H[2] + 0.03], [s * 0.16, H[1] - 0.01, H[2] + 0.07]], 0.055, 0.035, '#e0b46a', 1.1, METAL));
    // Lost things, kept warm in the wool: a button, a pencil, a blue sock, somebody's ticket.
    k.lump([0.2, C[1] + 0.1, C[2] + 0.07], [0.1, 0.1, 0.05], '#e8604e', 1.1, CRYSTAL); k.limb([-0.1, C[1] + 0.22, C[2] - 0.05], [-0.27, C[1] + 0.32, C[2] - 0.16], 0.035, '#f0c040', 1, WOOD); k.limb([0.08, R[1] + 0.21, R[2] + 0.05], [0.17, R[1] + 0.27, R[2] - 0.04], [0.1, 0.08], '#5a90e0', 1, CLOTH); k.limb([-0.17, R[1] + 0.12, R[2] + 0.12], [-0.2, R[1] + 0.21, R[2] + 0.1], [0.11, 0.02], '#fff2d0', 1, SNOW, 'block');
  } }),
  // The wardrobe of the middle of everything. Two socks stick out. It is doing its very best.
  hideout: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, brass = '#f0c060', gig = max(0, sin(t * 0.9)) ** 8, open = 0.16 + gig * 0.12 + hot * 0.95 + hurt * 0.1;
    for (const x of [-0.27, 0.27]) for (const z of [-0.13, 0.13]) { const step = max(0, sin(t * 1.3 + x * 9 + z * 7)) ** 6 * 0.03; k.limb([x, 0.16, z], [x * 1.12, 0.03 + step, z * 1.2], [0.1, 0.07], skin, 0.75, WOOD); k.lump([x * 1.12, 0.03 + step, z * 1.2 + 0.03], [0.11, 0.07, 0.14], brass, 1, METAL); }
    hinge(k, [0, 0.1, 0], [hot * 0.28 + min(0, hit) * 0.2 - hurt * 0.1, 0, sin(t * 0.8) * 0.018 + gig * sin(t * 24) * 0.008], () => {
      k.limb([0, 0.13, 0], [0, 0.19, 0], [0.72, 0.42], skin, 0.85, WOOD, 'block'); k.limb([0, 0.18, -0.17], [0, 0.9, -0.17], [0.66, 0.06], skin, 0.5, WOOD, 'block'); both(s => k.limb([s * 0.325, 0.18, 0], [s * 0.325, 0.9, 0], [0.06, 0.38], skin, 0.95, WOOD, 'block')); k.limb([0, 0.89, 0], [0, 0.94, 0], [0.8, 0.48], skin, 1.2, WOOD, 'block');
      for (let i = 0; i < 5; i++) { const u = (i - 2) / 2; k.lump([u * 0.27, 0.95, 0.08], [0.17, 0.12 - abs(u) * 0.05, 0.16], skin, 1.05 + (i % 2) * 0.12, WOOD); } k.lump([0, 1.0, 0.13], [0.09, 0.09, 0.06], glow, 1.1, EMISSIVE);
      // Inside: the light he keeps, the coats of the whole family, and a boy who holds his breath.
      k.limb([0, 0.2, -0.12], [0, 0.88, -0.12], [0.58, 0.04], glow, 0.95, EMISSIVE, 'block'); for (const [i, x] of [-0.21, -0.11, 0.13, 0.23].entries()) k.limb([x, 0.84, -0.03], [x, 0.36, -0.03], [0.1, 0.12], ['#4a68a0', '#a84a44', '#5a8a58', '#c89a48'][i], 1, CLOTH, 'block');
      const y = 0.45 + gig * 0.012, face = '#f2c49c'; k.limb([0, 0.2, 0.05], [0, y - 0.04, 0.04], [0.17, 0.14], '#5a86c8', 1, CLOTH, 'tube'); k.lump([0, y + 0.03, 0.06], [0.17, 0.17, 0.15], face, 1.05, SNOW); k.lump([0, y + 0.105, 0.04], [0.18, 0.08, 0.16], '#8a5a34', 1, SOIL); k.limb([0.01, y + 0.12, 0.05], [0.045, y + 0.2, 0.05], 0.045, '#8a5a34', 1.15, SOIL, 'cone'); both(s => { k.eye([s * 0.04, y + 0.035, 0.137], 0.036, '#ffffff'); k.lump([s * 0.04, y + 0.033, 0.155], [0.018, 0.024, 0.012], '#241a18', 1, CRYSTAL); k.lump([s * 0.035, y - 0.02, 0.14], [0.05, 0.035, 0.035], face, 0.9, SNOW); });
      both(s => { k.limb([s * 0.07, 0.22, 0.1], [s * 0.1, 0.17, 0.27], 0.07, '#f4f0e6', 1, CLOTH, 'tube'); for (const q of [0.35, 0.75]) k.lump([s * (0.07 + q * 0.03), 0.22 - q * 0.05, 0.1 + q * 0.17], [0.08, 0.08, 0.03], '#e0524a', 1, CLOTH); k.lump([s * 0.1, 0.19, 0.3], [0.08, 0.13, 0.08], s > 0 ? '#5a90e0' : '#f4f0e6', 1, CLOTH); });
      // The doors: they are its hands. A keyhole each, and through each keyhole an eye.
      both(s => hinge(k, [s * 0.325, 0.2, 0.19], [0, -s * open, 0], () => { k.limb([s * 0.165, 0.2, 0.2], [s * 0.165, 0.885, 0.2], [0.315, 0.05], skin, 1.12, WOOD, 'block'); for (const [a, b] of [[0.25, 0.5], [0.58, 0.83]]) k.limb([s * 0.165, a, 0.23], [s * 0.165, b, 0.23], [0.2, 0.025], skin, 0.8, WOOD, 'block'); k.lump([s * 0.165, 0.72, 0.255], [0.13, 0.15, 0.03], '#2a1610', 1, CLOTH); k.eye([s * 0.165 + sin(t * 0.6) * 0.012, 0.72, 0.275], 0.075, glow); k.limb([s * 0.09, 0.82 + (s > 0 ? 0.01 : 0), 0.26], [s * 0.24, 0.835, 0.26], 0.03, brass, 1, METAL, 'tube'); k.lump([s * 0.035, 0.53, 0.25], [0.055, 0.065, 0.055], brass, 1.2, METAL); }));
    }); return k.parts; },
  // The broom of every spring. It leans behind the door for a year, thinking of its entrance.
  broomer: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, red = '#c8483c', swish = sin(t * 1.4) * 0.05 + hot * 0.12;
    hinge(k, [0, 0.36, 0], [hot * 0.5 + min(0, hit) * 0.4 - hurt * 0.14, 0, sin(t * 0.7) * 0.05], () => {
      for (let i = 0; i < 15; i++) { const u = (i - 7) / 7, z = ((i % 3) - 1) * 0.07; chain(k, [[u * 0.17, 0.4, z * 0.6], [u * 0.25 + swish * 0.3, 0.2, z + 0.01], [u * 0.33 + swish, 0.03, z * 1.5 + 0.02]], 0.07, 0.045, skin, 0.8 + (i % 4) * 0.13, GRASS); }
      for (const [y, w] of [[0.33, 0.44], [0.385, 0.41]]) k.limb([-w / 2, y, 0.0], [w / 2, y, 0.0], [0.045, 0.2], red, 1, CLOTH, 'tube'); k.lump([0, 0.42, 0], [0.4, 0.15, 0.24], skin, 1, GRASS); k.limb([0, 0.45, 0], [0.01, 0.96, 0], 0.07, '#9a6238', 1, WOOD, 'tube'); k.lump([0.01, 0.97, 0], [0.09, 0.07, 0.09], red, 1.1, CRYSTAL); k.limb([0.01, 0.7, 0], [0.01, 0.74, 0], 0.085, '#e8b850', 1, METAL, 'tube');
      // A face in the straw, a moustache on it, and an apron, for authority.
      stare(k, [0, 0.45, 0.13], 0.085, 0.085, glow, t); both(s => { k.limb([s * 0.025, 0.505, 0.14], [s * 0.15, 0.53 - hot * 0.02, 0.11], 0.035, '#7a4a26', 1, WOOD, 'tube'); k.limb([0, 0.395, 0.16], [s * 0.14, 0.375 + sin(t * 1.2) * 0.005, 0.13], [0.06, 0.03], '#f4e0a8', 1.1, GRASS, 'cone'); }); k.limb([0, 0.33, 0.13], [0, 0.13, 0.17], [0.24, 0.03], '#f0eee6', 1, CLOTH, 'block'); k.limb([0, 0.15, 0.185], [0, 0.17, 0.185], [0.24, 0.03], '#6a9ad0', 1, CLOTH, 'block');
      both(s => { const h = [s * (0.33 - hot * 0.05), 0.5 + sin(t * 1.1 + s) * 0.02 - min(0, hit) * 0.3 + hot * 0.06, 0.14 + hot * 0.3]; chain(k, [[s * 0.03, 0.63, 0], [s * 0.23, 0.6, 0.02], h], 0.055, 0.05, '#9a6238', 1.05, WOOD); if (s > 0) { k.limb(h, [h[0] + 0.02, h[1] - 0.14, h[2] + 0.12], [0.24, 0.05], '#6a9ad0', 1, METAL, 'block'); k.limb([h[0], h[1] - 0.01, h[2]], [h[0] - 0.01, h[1] + 0.13, h[2] - 0.06], 0.045, '#4a70a8', 1, METAL, 'tube'); } else { k.lump(h, [0.1, 0.1, 0.09], '#f0eee6', 1, CLOTH); k.limb(h, [h[0] - 0.03, h[1] - 0.2, h[2] + 0.02], [0.13, 0.16], '#f0c870', 1, CLOTH, 'cone'); } });
    });
    for (let i = 0; i < 5; i++) { const a = t * 0.5 + i * 1.3; k.lump([cos(a) * 0.36 + swish, 0.05 + abs(sin(a * 1.7)) * 0.08, sin(a) * 0.24 + 0.08], [0.1, 0.08, 0.1], '#b8b2c0', 0.9 + (i % 2) * 0.16, SNOW); } return k.parts; },
  // The Monster from under the bed, a blanket over his head. Three eyes, all of them worried.
  underbed: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, dark = '#3c4470', quilt = ['#d85a4e', '#f0c062', '#6ab088', '#e8e0d0'], br = 1 + sin(t * 1.2) * 0.025, shiver = sin(t * 17) * 0.004;
    both(s => { k.lump([s * 0.2, 0.07, 0.12], [0.24, 0.14, 0.32], dark, 1, CLOTH); for (const c of [-1, 0, 1]) k.limb([s * 0.2 + c * 0.07, 0.05, 0.25], [s * 0.2 + c * 0.08, 0.02, 0.34], 0.055, '#f4e8c8', 1, SNOW, 'cone'); k.limb([s * 0.16, 0.26, 0], [s * 0.2, 0.09, 0.05], [0.22, 0.18], skin, 0.85, CLOTH, 'tube'); });
    hinge(k, [0, 0.16, 0], [hot * 0.3 + min(0, hit) * 0.22 - hurt * 0.12, 0, sin(t * 0.7) * 0.02 + shiver], () => {
      k.lump([0, 0.42, 0], [0.68 * br, 0.62, 0.52], skin, 1, CLOTH); k.lump([0, 0.37, 0.12], [0.46, 0.46, 0.36], '#a6b0de', 1, CLOTH); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, q = 0.32 * br; if (sin(a) > 0.75) continue; k.limb([cos(a) * q * 0.85, 0.42 + sin(a) * 0.25, -0.02], [cos(a) * q * 1.22, 0.38 + sin(a) * 0.31, -0.03], 0.1, skin, 0.8 + (i % 3) * 0.16, CLOTH, 'cone'); }
      k.lump([0, 0.71, 0.05], [0.5, 0.4, 0.42], skin, 1.06, CLOTH);
      // One eye in the middle, larger, since it has to look for the other two.
      for (const [x, y, w] of [[-0.14, 0.76, 0.1], [0, 0.8, 0.13], [0.14, 0.76, 0.1]]) { k.lump([x, y, 0.235], [w * 1.25, w * 1.25, 0.06], '#f8f6ff', 1, SNOW); k.eye([x + sin(t * 0.7) * 0.012, y - 0.006, 0.26], w * 0.8, glow); k.lump([x + sin(t * 0.7) * 0.018, y - 0.006, 0.26 + w * 0.36], [w * 0.36, w * 0.46, 0.03], '#1c1a34', 1, CRYSTAL); } both(s => k.limb([s * 0.07, 0.86, 0.24], [s * 0.2, 0.825, 0.22], 0.03, dark, 1, CLOTH, 'tube'));
      k.lump([0, 0.6 - hot * 0.03, 0.225], [0.27, 0.06 + hot * 0.14, 0.09], '#2a1c40', 1, CLOTH); for (let i = 0; i < 5; i++) k.limb([-0.1 + i * 0.05, 0.63 + hot * 0.03, 0.26], [-0.1 + i * 0.05, 0.585 + hot * 0.02, 0.265], 0.04, '#fff4dc', 1.05, SNOW, 'cone');
      // The blanket, patched, over the head and held shut under the chin.
      for (let i = 0; i < 11; i++) { const a = PI * (i / 10), x = cos(a), y = sin(a), c = quilt[i % 4]; k.limb([x * 0.27, 0.7 + y * 0.225, 0.16], [x * 0.29, 0.69 + y * 0.24, -0.18], [0.12, 0.09], c, 1.02, CLOTH, 'block'); k.limb([x * 0.28, 0.68 + y * 0.22, -0.16], [x * 0.4, 0.14 + y * 0.08, -0.3], [0.13, 0.08], quilt[(i + 1) % 4], 0.84 + (i % 2) * 0.12, CLOTH, 'block'); } both(s => { k.limb([s * 0.28, 0.72, 0.13], [s * 0.36, 0.34, 0.12], [0.13, 0.08], quilt[s > 0 ? 0 : 2], 1, CLOTH, 'block'); });
      both(s => { const h = [s * (0.3 - hot * 0.02), 0.47 + hot * 0.24 - min(0, hit) * 0.3, 0.27 + hot * 0.3]; chain(k, [[s * 0.3, 0.55, 0.02], [s * 0.42, 0.43, 0.12], h], 0.17, 0.14, skin, 0.94, CLOTH); k.lump(h, [0.17, 0.15, 0.15], skin, 1.12, CLOTH); for (const c of [-1, 0, 1]) k.limb([h[0] + c * 0.045, h[1] + 0.02, h[2] + 0.05], [h[0] + c * 0.055, h[1] - 0.04 + hot * 0.06, h[2] + 0.15], 0.045, '#f4e8c8', 1, SNOW, 'cone'); });
    }); return k.parts; },
  // An oak trunk that was once told: let nobody look. It is still at it.
  trunkjaw: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, brass = '#eabc58', open = 0.16 + max(0, sin(t * 0.8)) ** 6 * 0.12 + hot * 0.75 - min(0, hit) * 0.3, y = 0.12;
    for (const [x, z] of [[-0.3, 0.14], [0.3, 0.14], [-0.3, -0.16], [0.3, -0.16]]) { const step = max(0, sin(t * 1.4 + x * 8 + z * 9)) ** 5 * 0.03; k.lump([x, 0.06 + step, z], [0.17, 0.13, 0.2], brass, 0.95, METAL); }
    hinge(k, [0, y, 0], [hot * 0.18 + min(0, hit) * 0.16 - hurt * 0.12, 0, sin(t * 0.9) * 0.022], () => {
      k.limb([0, y, 0], [0, y + 0.4, 0], [0.88, 0.54], skin, 1, WOOD, 'block'); for (const v of [0.12, 0.27]) k.limb([0, y + v, 0.275], [0, y + v + 0.02, 0.275], [0.86, 0.02], '#5a2e1a', 1, WOOD, 'block'); for (const x of [-0.4, -0.22, 0.22, 0.4]) k.limb([x, y, 0.28], [x, y + 0.4, 0.28], [0.065, 0.035], brass, 0.9 + (abs(x) > 0.3 ? 0.14 : 0), METAL, 'block');
      k.limb([0, y + 0.38, 0], [0, y + 0.41, 0], [0.8, 0.46], '#381420', 1, CLOTH, 'block'); for (let i = 0; i < 7; i++) k.limb([-0.33 + i * 0.11, y + 0.39, 0.25], [-0.33 + i * 0.11, y + 0.475, 0.255], 0.07, '#f4ead0', 1, SNOW, 'cone');
      // The tongue is a tablecloth with lace. Somebody's best one.
      chain(k, [[0.05, y + 0.42, 0.1], [0.06, y + 0.42, 0.3 + hot * 0.1], [0.07 + sin(t * 1.2) * 0.015, y + 0.22 - hot * 0.02, 0.36 + hot * 0.14]], 0.19, 0.15, '#e06a70', 1, CLOTH); k.lump([0.07 + sin(t * 1.2) * 0.015, y + 0.18, 0.37 + hot * 0.14], [0.2, 0.05, 0.05], '#fff4ec', 1, SNOW); k.lump([-0.14, y + 0.17, 0.3], [0.16, 0.19, 0.05], brass, 1.15, METAL); k.lump([-0.14, y + 0.17, 0.335], [0.045, 0.085, 0.02], '#2a1410', 1, CLOTH);
      hinge(k, [0, y + 0.42, -0.26], [-open, 0, 0], () => { for (let i = 0; i < 7; i++) { const a = PI * (0.06 + i / 6 * 0.88); k.limb([-0.44, y + 0.43 + sin(a) * 0.2, -cos(a) * 0.23], [0.44, y + 0.43 + sin(a) * 0.2, -cos(a) * 0.23], [0.13, 0.13], skin, 0.88 + sin(a) * 0.3, WOOD, 'tube'); } both(s => { for (let i = 0; i < 6; i++) { const a = PI * (0.08 + i / 5 * 0.84); k.lump([s * 0.31, y + 0.45 + sin(a) * 0.23, -cos(a) * 0.26], [0.075, 0.1, 0.12], brass, 1.05, METAL); } }); for (let i = 0; i < 6; i++) k.limb([-0.28 + i * 0.112, y + 0.44, 0.24], [-0.28 + i * 0.112, y + 0.35, 0.25], 0.065, '#f4ead0', 0.95, SNOW, 'cone'); stare(k, [0, y + 0.55, 0.255], 0.16, 0.12, glow, t); both(s => k.limb([s * 0.05, y + 0.6, 0.27], [s * 0.26, y + 0.66, 0.22], 0.045, '#5a2e1a', 1, WOOD, 'tube'));
        k.limb([0.18, y + 0.66, -0.02], [0.2, y + 0.665, -0.02], [0.2, 0.17], '#f0e2c0', 1.05, SNOW, 'block'); k.lump([-0.2, y + 0.66, 0.02], [0.13, 0.035, 0.13], '#5a90c8', 1, SNOW); });
    }); both(s => { ring(k, [s * 0.47, y + 0.24, 0], 0.075, 0.032, brass, 1.1, METAL, 8, PI / 2); }); return k.parts; },
  // It was small at first. It grew, like everything one does not give. It has kept its bow.
  nevergift: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, gold = '#ffd668', deep = '#8a2438', lid = max(0, sin(t * 0.8)) ** 6 * 0.04 + hot * 0.16 + hurt * 0.05, y = 0.1 + abs(sin(t * 1.1)) * 0.015 + hot * 0.05;
    both(s => foot(k, s, 0.2, 0.18, 0.17, gold, t, CLOTH));
    hinge(k, [0, 0.08, 0], [hot * 0.26 + min(0, hit) * 0.22 - hurt * 0.12, 0, sin(t * 0.8) * 0.025], () => { const h = 0.52;
      k.limb([0, y, 0], [0, y + h, 0], [0.72, 0.62], skin, 1, SNOW, 'block'); for (let i = 0; i < 9; i++) { const u = (i % 3 - 1) * 0.27, v = 0.09 + Math.floor(i / 3) * 0.17; if (abs(u) < 0.1) continue; k.lump([u, y + v, 0.315], [0.075, 0.075, 0.02], '#ffe0d8', 1, SNOW); } k.limb([0, y, 0.005], [0, y + h, 0.005], [0.13, 0.63], gold, 1, CLOTH, 'block'); both(s => k.limb([s * 0.005, y + 0.21, 0], [s * 0.005, y + 0.32, 0], [0.735, 0.635], gold, 0.92, CLOTH, 'block'));
      // The paper gave way at a corner. There is something warm in there, and it is very small.
      k.limb([0.23, y + 0.02, 0.32], [0.27, y + 0.17, 0.32], [0.17, 0.02], '#2a1020', 1, CLOTH, 'block'); k.lump([0.25, y + 0.085, 0.335], [0.08, 0.08, 0.03], glow, 1.1, EMISSIVE);
      stare(k, [0, y + 0.41, 0.325], 0.17, 0.12, glow, t, '#3a1020'); both(s => k.limb([s * 0.07, y + 0.5 - hot * 0.02, 0.34], [s * 0.26, y + 0.485, 0.33], 0.035, deep, 1, CLOTH, 'tube')); k.limb([-0.1, y + 0.185 + hot * 0.01, 0.34], [0.1, y + 0.185 + hot * 0.01, 0.34], [0.035 + hot * 0.07, 0.03], deep, 0.9, CLOTH, 'block');
      hinge(k, [0, y + h, -0.3], [-lid * 2.2, 0, 0], () => { k.limb([0, y + h, 0], [0, y + h + 0.13, 0], [0.82, 0.72], skin, 1.16, SNOW, 'block'); k.limb([0, y + h - 0.003, 0], [0, y + h + 0.137, 0], [0.15, 0.73], gold, 1.08, CLOTH, 'block'); const by = y + h + 0.16;
        both(s => { for (const [w, up] of [[0.12, 0.03], [0.21, 0.12], [0.29, 0.11], [0.31, 0.02], [0.22, -0.02]]) k.lump([s * w, by + up, 0], [0.15, 0.13, 0.17], gold, 0.94 + up * 1.6, CLOTH); k.lump([s * 0.2, by + 0.045, 0.05], [0.12, 0.08, 0.1], '#c8882c', 0.8, CLOTH); }); k.lump([0, by + 0.03, 0.02], [0.14, 0.14, 0.17], gold, 1.2, CLOTH);
        k.limb([0.16, y + h + 0.02, 0.37], [0.3, y + h + 0.1, 0.38], [0.14, 0.02], '#fff6e0', 1, SNOW, 'block'); });
      // The ends of the ribbon: they have had time to become arms.
      both(s => { const e = [s * (0.46 - hot * 0.12), y + 0.2 + sin(t * 1.2 + s) * 0.03 - min(0, hit) * 0.4 + hot * 0.12, 0.24 + hot * 0.38]; chain(k, [[s * 0.36, y + 0.27, 0.02], [s * 0.52, y + 0.4 - min(0, hit) * 0.1, 0.08], e], 0.13, 0.12, gold, 1.02, CLOTH); both(q => k.limb(e, [e[0] + q * 0.075, e[1] - 0.1, e[2] + 0.1], [0.09, 0.03], gold, 1.15, CLOTH, 'cone')); });
    }); return k.parts; },
  // --- The country of the long goodbye ------------------------------------------------
  // A suitcase that was packed, unpacked and packed again until it had opinions.
  snapcase: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, brass = '#f0c260', open = 0.2 + max(0, sin(t * 0.9)) ** 5 * 0.14 + hot * 0.85 - min(0, hit) * 0.3, y = 0.1 + abs(sin(t * 1.5)) * 0.012 + hot * 0.08;
    both(s => both(q => k.lump([s * 0.31, 0.05 + max(0, sin(t * 1.5 + s * 1.6 + q)) ** 5 * 0.03, q * 0.11], [0.14, 0.11, 0.17], brass, 0.95, METAL)));
    hinge(k, [0, 0.1, -0.1], [hot * 0.24 + min(0, hit) * 0.2 - hurt * 0.12, 0, sin(t * 0.9) * 0.026], () => {
      k.limb([0, y, 0], [0, y + 0.36, 0], [0.86, 0.34], skin, 1, WOOD, 'block'); for (const x of [-0.27, 0.27]) k.limb([x, y, 0.18], [x, y + 0.36, 0.18], [0.075, 0.03], skin, 1.5, CLOTH, 'block'); both(s => both(q => k.lump([s * 0.41, y + 0.03, q * 0.15], [0.09, 0.09, 0.08], brass, 1.1, METAL)));
      k.limb([-0.1, y + 0.1, 0.18], [0.1, y + 0.22, 0.18], [0.16, 0.02], '#f6ecd2', 1, SNOW, 'block'); k.lump([0.12, y + 0.09, 0.185], [0.13, 0.13, 0.02], '#d8503c', 1, SNOW); k.lump([0.12, y + 0.09, 0.195], [0.07, 0.07, 0.02], '#ffd870', 1, SNOW);
      // Clothes, too many of them, and a tongue that used to be somebody's red sock.
      k.limb([0, y + 0.33, 0], [0, y + 0.38, 0], [0.78, 0.28], '#3a2028', 1, CLOTH, 'block'); for (let i = 0; i < 6; i++) k.lump([-0.3 + i * 0.12, y + 0.39 + (i % 2) * 0.02, 0.02 + (i % 3) * 0.03], [0.16, 0.1, 0.2], ['#f4efe4', '#5a80b8', '#e8b858', '#d85a50', '#7aa878', '#f4efe4'][i], 1, CLOTH); for (let i = 0; i < 7; i++) k.limb([-0.33 + i * 0.11, y + 0.36, 0.165], [-0.33 + i * 0.11, y + 0.44, 0.17], 0.06, brass, 1.15, METAL, 'cone');
      chain(k, [[-0.08, y + 0.4, 0.1], [-0.09, y + 0.4, 0.24 + hot * 0.12], [-0.1 + sin(t * 1.3) * 0.02, y + 0.2, 0.28 + hot * 0.16]], 0.14, 0.12, '#d8483c', 1, CLOTH); k.lump([-0.1 + sin(t * 1.3) * 0.02, y + 0.16, 0.3 + hot * 0.16], [0.14, 0.09, 0.12], '#f4efe4', 1, CLOTH);
      hinge(k, [0, y + 0.4, -0.16], [-open, 0, 0], () => { k.limb([0, y + 0.42, 0], [0, y + 0.66, 0], [0.86, 0.34], skin, 1.14, WOOD, 'block'); for (const x of [-0.27, 0.27]) k.limb([x, y + 0.42, 0.18], [x, y + 0.66, 0.18], [0.075, 0.03], skin, 1.55, CLOTH, 'block'); both(s => both(q => k.lump([s * 0.41, y + 0.63, q * 0.15], [0.09, 0.09, 0.08], brass, 1.15, METAL))); for (let i = 0; i < 6; i++) k.limb([-0.28 + i * 0.112, y + 0.43, 0.165], [-0.28 + i * 0.112, y + 0.36, 0.17], 0.055, brass, 1, METAL, 'cone');
        both(s => k.limb([s * 0.12, y + 0.66, 0.05], [s * 0.1, y + 0.76, 0.05], 0.05, brass, 1, METAL, 'tube')); k.limb([-0.12, y + 0.77, 0.05], [0.12, y + 0.77, 0.05], 0.075, skin, 0.62, CLOTH, 'tube'); stare(k, [0, y + 0.55, 0.19], 0.14, 0.115, glow, t); both(s => k.limb([s * 0.05, y + 0.61, 0.2], [s * 0.23, y + 0.65, 0.18], 0.035, '#4a2818', 1, WOOD, 'tube')); });
    }); return k.parts; },
  // An umbrella left in a rack on a fine day. It rains under it, and nowhere else.
  brolly: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, hop = abs(sin(t * 1.3)) * 0.03 + hot * 0.05, wide = 0.46 * (1 + sin(t * 1.1) * 0.03 - hot * 0.34 + hurt * 0.08), cane = '#c88a4c';
    hinge(k, [0, 0.05, 0], [hot * 0.62 + min(0, hit) * 0.36 - hurt * 0.14, 0, sin(t * 0.85) * 0.06], () => {
      // The crook is a foot. It hops.
      chain(k, [[0, 0.5 + hop, 0], [0, 0.14 + hop, 0], [0.02, 0.06 + hop, 0.03], [0.09, 0.045 + hop, 0.05], [0.14, 0.09 + hop, 0.05]], 0.075, 0.08, cane, 1.05, WOOD); k.limb([0, 0.18 + hop, 0], [0, 0.22 + hop, 0], 0.1, '#f0c260', 1.1, METAL, 'tube'); k.limb([0, 0.2 + hop, 0], [0, 0.92, 0], 0.035, '#c8ccd8', 1, METAL, 'tube');
      const top = 0.9 + hop * 0.5, rim = 0.58 + hop * 0.5 - hot * 0.1; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, c = i % 2 ? skin : '#e8dcc4', q = r => [cos(a) * wide * r, rim + (top - rim) * sqrtOf(1 - r * r), sin(a) * wide * 0.86 * r]; k.limb(q(0.05), q(0.55), [0.2, 0.06], c, 1.12, CLOTH, 'block'); k.limb(q(0.5), q(0.86), [0.25, 0.05], c, 1, CLOTH, 'block'); k.limb(q(0.82), q(1), [0.27, 0.045], c, 0.86, CLOTH, 'block'); k.lump(q(1.02), [0.045, 0.045, 0.045], '#f0c260', 1.1, METAL); }
      k.limb([0, top - 0.02, 0], [0, top + 0.1, 0], 0.05, '#c8ccd8', 1.1, METAL, 'cone'); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3; k.limb([0, rim + 0.02, 0], [cos(a) * wide * 0.8, rim + 0.08, sin(a) * wide * 0.7], 0.018, '#c8ccd8', 0.9, METAL, 'tube'); }
      // Two eyes on the front, under a fringe of cloth, and a mouth that says it was not raining.
      const f = wide * 0.86; stare(k, [0, rim + 0.13, f * 0.93], 0.12, 0.115, glow, t); both(s => k.limb([s * 0.05, rim + 0.215, f * 0.86], [s * 0.2, rim + 0.18, f * 0.84], 0.035, '#1c2438', 1, CLOTH, 'tube')); k.limb([-0.06, rim + 0.03, f * 1.02], [0.06, rim + 0.03, f * 1.02], [0.03 + hot * 0.06, 0.02], '#1c2438', 1, CLOTH, 'block');
    });
    for (let i = 0; i < 11; i++) { const u = (t * 0.5 + i * 0.37) % 1, a = i * 2.4; k.limb([cos(a) * 0.3, 0.5 - u * 0.47, sin(a) * 0.24], [cos(a) * 0.3, 0.55 - u * 0.47, sin(a) * 0.24], 0.024, '#8ac0f0', 1.1, CRYSTAL, 'cone'); } k.lump([0, 0.012, 0.04], [0.62, 0.024, 0.46], '#6a9cd0', 0.9, CRYSTAL); return k.parts; },
  // A handkerchief waved for so long that it went on growing. There are initials in a corner.
  waver: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, blue = '#5a86c8', n = 13;
    const at = i => { const u = i / (n - 1); return [sin(u * 7.2 + t * 0.9) * (0.3 - u * 0.12) * (1 - hot * 0.4), 0.06 + u * 0.66 - min(0, hit) * u * 0.12, cos(u * 5.4 + t * 0.7) * 0.15 + hot * u * u * 0.42 - hurt * u * 0.14]; };
    for (let i = 0; i < n - 1; i++) { const a = at(i), b = at(i + 1), w = 0.3 + sin(i * 0.9 + t * 0.6) * 0.03; k.limb(a, b, [w, 0.05], skin, 0.86 + (i % 3) * 0.11, CLOTH, 'block'); for (const q of [-1, 1]) k.limb([a[0] + q * w * 0.46, a[1], a[2] + 0.02], [b[0] + q * w * 0.46, b[1], b[2] + 0.02], [0.03, 0.055], blue, 1, CLOTH, 'block'); }
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + t * 0.1; k.limb([at(0)[0], 0.05, at(0)[2]], [at(0)[0] + cos(a) * 0.24, 0.02, at(0)[2] + sin(a) * 0.2], [0.17, 0.04], skin, 0.8 + (i % 2) * 0.14, CLOTH, 'block'); }
    // The head is the knot one makes so as not to forget. It forgot what.
    const h = at(n - 1), y = h[1] + 0.09; hinge(k, [h[0], h[1], h[2]], [hot * 0.3, sin(t * 0.5) * 0.12, sin(t * 0.8) * 0.08], () => {
      k.lump([h[0], y, h[2]], [0.34, 0.27, 0.28], skin, 1.04, CLOTH); k.lump([h[0], y - 0.09, h[2]], [0.26, 0.1, 0.24], blue, 0.95, CLOTH); both(s => { k.limb([h[0] + s * 0.08, y + 0.08, h[2]], [h[0] + s * 0.23, y + 0.25 + sin(t * 1.4 + s) * 0.02, h[2] - 0.03], [0.14, 0.06], skin, 1.12, CLOTH, 'cone'); k.limb([h[0] + s * 0.19, y + 0.17, h[2] + 0.02], [h[0] + s * 0.24, y + 0.26, h[2] - 0.02], [0.06, 0.05], blue, 1.1, CLOTH, 'cone'); });
      stare(k, [h[0], y + 0.02, h[2] + 0.13], 0.075, 0.075, glow, t); k.lump([h[0] + 0.1, y - 0.05, h[2] + 0.14], [0.035, 0.06, 0.03], '#7ac0ff', 1.2, CRYSTAL); k.limb([h[0] - 0.04, y - 0.055, h[2] + 0.14], [h[0] + 0.04, y - 0.055, h[2] + 0.14], [0.025 + hot * 0.04, 0.02], '#4a4a62', 1, CLOTH, 'block'); });
    // Its own two corners, held up on each side: hello, or the other one.
    const m = at(8); both(s => { const e = [m[0] + s * (0.42 - hot * 0.1), m[1] + 0.12 + sin(t * 1.7 + s) * 0.08 + hot * 0.08, m[2] + 0.1 + hot * 0.3]; chain(k, [[m[0] + s * 0.1, m[1], m[2]], [m[0] + s * 0.28, m[1] - 0.04, m[2] + 0.05], e], 0.11, 0.085, skin, 1, CLOTH); k.limb(e, [e[0] + s * 0.06, e[1] + 0.12, e[2] + 0.02], [0.13, 0.04], blue, 1.05, CLOTH, 'cone'); });
    const c = at(3); k.limb([c[0] - 0.06, c[1] - 0.03, c[2] + 0.035], [c[0] - 0.06, c[1] + 0.05, c[2] + 0.035], 0.022, '#d8483c', 1, CLOTH, 'tube'); k.limb([c[0], c[1] - 0.03, c[2] + 0.035], [c[0] + 0.05, c[1] + 0.04, c[2] + 0.035], 0.022, '#d8483c', 1, CLOTH, 'tube'); return k.parts; },
  // A cap, a uniform, a punch. Between the cap and the collar, nobody has looked for years.
  ticketman: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, brass = '#f0c260', red = '#c8443a', br = sin(t * 1.1) * 0.006;
    both(s => { const f = s * hot * 0.05; k.lump([s * 0.1, 0.035, 0.05 + f], [0.15, 0.07, 0.25], '#1e1a22', 1.1, CRYSTAL); k.limb([s * 0.085, 0.36, 0], [s * 0.1, 0.06, 0.01 + f], [0.13, 0.13], skin, 0.72, CLOTH, 'tube'); k.limb([s * 0.15, 0.34, 0.02], [s * 0.16, 0.07, 0.03 + f], [0.025, 0.05], red, 1, CLOTH, 'block'); });
    hinge(k, [0, 0.34, 0], [hot * 0.36 + min(0, hit) * 0.24 - hurt * 0.12, sin(t * 0.45) * 0.08, sin(t * 0.7) * 0.02], () => {
      k.limb([0, 0.28, 0], [0, 0.44, 0], [0.4, 0.27], skin, 0.9, CLOTH, 'cone'); k.limb([0, 0.34, 0], [0, 0.7 + br, 0], [0.35, 0.24], skin, 1, CLOTH, 'tube'); k.limb([0, 0.68, 0], [0, 0.735, 0], [0.42, 0.24], skin, 1.12, CLOTH, 'tube'); k.limb([0, 0.4, 0], [0, 0.435, 0], [0.38, 0.27], '#241c22', 1, CLOTH, 'tube'); k.limb([-0.03, 0.418, 0.14], [0.03, 0.418, 0.14], [0.05, 0.02], brass, 1.2, METAL, 'block');
      for (let i = 0; i < 4; i++) both(s => k.lump([s * 0.07, 0.48 + i * 0.062, 0.125], [0.036, 0.036, 0.03], brass, 1.2, METAL)); k.limb([0, 0.45, 0.115], [0, 0.72, 0.105], [0.025, 0.02], red, 1, CLOTH, 'block'); both(s => { k.limb([s * 0.13, 0.735, 0], [s * 0.26, 0.72, 0], [0.05, 0.17], brass, 1, METAL, 'block'); for (const z of [-0.05, 0, 0.05]) k.limb([s * 0.26, 0.71, z], [s * 0.27, 0.65, z], 0.022, brass, 0.9, METAL, 'tube'); });
      // The strap, the satchel, and all the tickets of those who did not get off.
      k.limb([-0.17, 0.72, 0.08], [0.17, 0.42, 0.14], [0.045, 0.02], '#7a4a2a', 1, CLOTH, 'block'); k.limb([0.23, 0.3, 0.07], [0.23, 0.44, 0.07], [0.2, 0.11], '#8a5430', 1, CLOTH, 'block'); k.limb([0.23, 0.39, 0.13], [0.23, 0.44, 0.13], [0.2, 0.02], '#a86a3c', 1.1, CLOTH, 'block'); for (let i = 0; i < 3; i++) k.limb([0.16 + i * 0.06, 0.43, 0.07], [0.15 + i * 0.07, 0.5 + (i % 2) * 0.03, 0.08], [0.05, 0.015], '#fff2d0', 1, SNOW, 'block');
      k.limb([0, 0.73, 0], [0, 0.79, 0], [0.2, 0.19], skin, 1.25, CLOTH, 'tube'); k.limb([0, 0.77, 0], [0, 0.8, 0], [0.21, 0.2], red, 1, CLOTH, 'tube');
      // Nothing. Two small lights, far inside, that have seen your ticket already.
      k.lump([0, 0.845, 0.005], [0.17, 0.12, 0.16], '#14121e', 1, CLOTH); both(s => k.eye([s * 0.04, 0.845, 0.085], 0.034 + hot * 0.012, glow));
      hinge(k, [0, 0.9, 0], [0.06 + hot * 0.1, 0, sin(t * 0.9) * 0.03], () => { k.limb([0, 0.89, 0], [0, 0.94, 0], [0.24, 0.23], '#1e2438', 1.1, CLOTH, 'tube'); k.limb([0, 0.93, 0.005], [0, 0.985, 0.01], [0.3, 0.29], skin, 1.1, CLOTH, 'tube'); k.limb([0, 0.9, 0], [0, 0.925, 0], [0.25, 0.24], brass, 1.1, METAL, 'tube'); k.limb([0, 0.89, 0.08], [0, 0.875, 0.2], [0.22, 0.025], '#14121e', 1.5, CRYSTAL, 'block'); k.lump([0, 0.95, 0.14], [0.07, 0.06, 0.03], brass, 1.3, METAL); });
      both(s => { const lift = s > 0 ? hot * 0.2 - min(0, hit) * 0.26 : 0.03, h = [s * (0.31 - hot * 0.08), 0.46 + lift + sin(t * 1.1 + s) * 0.012, 0.16 + hot * 0.3 * (s > 0 ? 1 : 0.4)]; chain(k, [[s * 0.2, 0.7, 0], [s * 0.3, 0.57 + lift * 0.4, 0.03], h], 0.11, 0.09, skin, 0.94, CLOTH); k.limb([h[0], h[1], h[2] - 0.05], [h[0], h[1], h[2] - 0.02], 0.1, brass, 1, METAL, 'tube'); k.lump(h, [0.09, 0.08, 0.09], '#f4f0e6', 1, CLOTH);
        if (s > 0) { const snap = 0.05 + abs(sin(t * 1.9)) ** 6 * 0.05 + hot * 0.06; both(q => k.limb([h[0], h[1] + q * 0.015, h[2] + 0.02], [h[0], h[1] + q * snap, h[2] + 0.19], [0.05, 0.035], '#c8d0dc', 1, METAL, 'block')); } else { k.limb([h[0], h[1] + 0.01, h[2] + 0.02], [h[0] - 0.02, h[1] + 0.12, h[2] + 0.05], [0.14, 0.015], '#fff2d0', 1.05, SNOW, 'block'); k.lump([h[0] - 0.01, h[1] + 0.08, h[2] + 0.06], [0.03, 0.03, 0.02], '#241c22', 1, CLOTH); } });
    }); for (let i = 0; i < 5; i++) { const u = (t * 0.16 + i / 5) % 1, a = i * 2.1 + t * 0.3; k.limb([cos(a) * 0.38, 0.12 + u * 0.7, sin(a) * 0.22], [cos(a) * 0.38 + 0.05, 0.14 + u * 0.7, sin(a) * 0.22], [0.035, 0.05], '#ffe8b0', 1, SNOW, 'block'); } return k.parts; },
  // The trolley with the bad wheel. It did say so.
  trolley: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, brass = '#eabc58', iron = '#565e70', cases = ['#a8643a', '#46608c', '#b8503c', '#7a8a58'];
    both(s => { const bad = s > 0, r = 0.13, z = 0.16, w = bad ? sin(t * 3.4) * 0.05 : 0; for (const q of [-1, 1]) { ring(k, [s * 0.34 + (q > 0 ? w : 0), r, q * z], r * 0.82, 0.05, iron, 1, METAL, 10, PI / 2); k.lump([s * 0.34, r, q * z], [0.07, 0.08, 0.08], brass, 1.1, METAL); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + t * (bad && q > 0 ? 0.2 : 0.7); k.limb([s * 0.34, r, q * z], [s * 0.34, r + sin(a) * r * 0.8, q * z + cos(a) * r * 0.8], 0.026, iron, 1.5, METAL, 'tube'); } } });
    hinge(k, [0, 0.16, -0.1], [hot * 0.26 + min(0, hit) * 0.24 - hurt * 0.1, sin(t * 0.7) * 0.05, sin(t * 0.8) * 0.022], () => {
      k.limb([0, 0.21, 0], [0, 0.26, 0], [0.76, 0.5], skin, 1, WOOD, 'block'); for (let i = 0; i < 5; i++) k.limb([-0.3 + i * 0.15, 0.262, 0], [-0.3 + i * 0.15, 0.27, 0], [0.12, 0.49], skin, 1.15 + (i % 2) * 0.16, WOOD, 'block'); k.limb([-0.4, 0.235, 0.26], [0.4, 0.235, 0.26], 0.05, brass, 1, METAL, 'tube');
      both(s => { k.limb([s * 0.33, 0.24, -0.24], [s * 0.33, 0.9, -0.27], 0.05, brass, 1, METAL, 'tube'); k.lump([s * 0.33, 0.92, -0.27], [0.09, 0.09, 0.09], brass, 1.2, METAL); }); for (const y of [0.5, 0.88]) k.limb([-0.33, y, -0.26], [0.33, y, -0.26], 0.042, brass, 1.05, METAL, 'tube');
      // What it carries, in order of importance: the largest underneath, the parrot on top.
      const stack = [[0, 0.27, 0.62, 0.2, 0], [0.03, 0.47, 0.54, 0.17, 1], [-0.04, 0.64, 0.44, 0.14, 2]]; for (const [x, y, w, h, c] of stack) { const sway = sin(t * 1.0 + y * 3) * 0.02 * y * 2; k.limb([x + sway, y, 0], [x + sway, y + h, 0], [w, 0.36], cases[c], 1.05, WOOD, 'block'); both(s => { k.limb([x + sway + s * w * 0.3, y, 0.185], [x + sway + s * w * 0.3, y + h, 0.185], [0.05, 0.02], cases[c], 1.6, CLOTH, 'block'); k.lump([x + sway + s * w * 0.3, y + h * 0.5, 0.2], [0.055, 0.045, 0.03], brass, 1.1, METAL); }); if (c === 2) k.limb([x + sway - 0.08, y + h * 0.3, 0.19], [x + sway + 0.02, y + h * 0.7, 0.19], [0.09, 0.02], '#f4ecd4', 1, SNOW, 'block'); }
      stare(k, [0, 0.38, 0.21], 0.13, 0.13, glow, t); both(s => k.limb([s * 0.05, 0.445 - hot * 0.02, 0.215], [s * 0.22, 0.475, 0.2], 0.036, '#4a2818', 1, WOOD, 'tube')); k.limb([-0.12, 0.295, 0.205], [0.12, 0.295 + sin(t) * 0.004, 0.205], [0.03 + hot * 0.05, 0.02], '#2a1814', 1, CLOTH, 'block');
      const cy = 0.79; k.limb([0.02, cy, 0], [0.02, cy + 0.025, 0], 0.24, brass, 0.95, METAL, 'tube'); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; k.limb([0.02 + cos(a) * 0.11, cy, sin(a) * 0.11], [0.02 + cos(a) * 0.08, cy + 0.16, sin(a) * 0.08], 0.016, brass, 1.2, METAL, 'tube'); } k.lump([0.02, cy + 0.17, 0], [0.18, 0.07, 0.18], brass, 1.15, METAL); k.lump([0.02, cy + 0.08 + abs(sin(t * 1.6)) * 0.015, 0.01], [0.09, 0.13, 0.09], '#58b070', 1.1, CLOTH); k.limb([0.02, cy + 0.1, 0.05], [0.02, cy + 0.085, 0.09], 0.035, '#f0b040', 1.1, SNOW, 'cone');
    }); return k.parts; },
  // Everything left for five minutes. They kept each other warm, then they stood up.
  luggager: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, brass = '#f0c260', tones = [skin, '#4a628c', '#b04c3c', '#768850', '#d09a50', '#6a4636'], br = sin(t * 1.0) * 0.012;
    const box = (x, y, z, w, h, d, c, lean = 0) => hinge(k, [x, y, z], [0, 0, lean + sin(t * 0.9 + x * 5 + y * 4) * 0.016], () => { k.limb([x, y, z], [x, y + h, z], [w, d], tones[c], 1, WOOD, 'block'); k.limb([x, y + h * 0.48, z], [x, y + h * 0.55, z], [w * 1.02, d * 1.02], tones[c], 0.6, WOOD, 'block'); both(s => { k.limb([x + s * w * 0.3, y, z + d * 0.51], [x + s * w * 0.3, y + h, z + d * 0.51], [w * 0.1, 0.02], tones[c], 1.55, CLOTH, 'block'); k.lump([x + s * w * 0.3, y + h * 0.52, z + d * 0.55], [w * 0.12, h * 0.16, 0.03], brass, 1.1, METAL); k.lump([x + s * w * 0.48, y + h * 0.92, z + d * 0.46], [0.045, 0.045, 0.045], brass, 1, METAL); }); });
    both(s => { const step = max(0, sin(t * 0.9 + s * 1.57)) ** 3 * 0.02; box(s * 0.19, step, 0.03, 0.27, 0.11, 0.34, s > 0 ? 5 : 3); box(s * 0.18, 0.11 + step, 0, 0.22, 0.13, 0.25, s > 0 ? 1 : 4, s * 0.05); });
    hinge(k, [0, 0.24, 0], [hot * 0.3 + min(0, hit) * 0.2 - hurt * 0.1, sin(t * 0.5) * 0.04, 0], () => {
      box(0, 0.24, 0, 0.6, 0.17, 0.34, 2, 0.02); box(-0.02, 0.41 + br * 0.4, 0, 0.68, 0.2, 0.38, 0, -0.02); box(0.03, 0.61 + br, -0.01, 0.56, 0.13, 0.32, 1, 0.03); for (const y of [0.32, 0.52]) k.limb([-0.36, y, 0.2], [0.36, y + 0.02, 0.2], [0.035, 0.025], '#8a5a34', 1, CLOTH, 'block'); k.lump([0, 0.53, 0.225], [0.1, 0.09, 0.03], brass, 1.2, METAL);
      for (const [x, y, c] of [[-0.29, 0.43, '#f4efe4'], [0.31, 0.6, '#e87a6a'], [0.18, 0.41, '#a8c8e8'], [-0.2, 0.62, '#f0c878']]) chain(k, [[x, y, 0.16], [x * 1.12, y - 0.02, 0.23], [x * 1.16 + sin(t * 1.3 + y * 9) * 0.02, y - 0.12, 0.24]], 0.085, 0.06, c, 1, CLOTH);
      // The head is a carpet bag, wide open. All its tags are hoping.
      const y = 0.75 + br; hinge(k, [0, y, 0], [hot * 0.2 + sin(t * 0.7) * 0.03, sin(t * 0.45) * 0.12, 0], () => { k.lump([0, y + 0.08, 0], [0.42, 0.2, 0.3], '#8a4a5c', 1, CLOTH); for (let i = 0; i < 6; i++) k.lump([-0.16 + i * 0.064, y + 0.06 + (i % 2) * 0.05, 0.135 - abs(i - 2.5) * 0.012], [0.05, 0.05, 0.03], i % 2 ? '#f0c878' : '#6a9a70', 1.05, CLOTH); k.limb([-0.2, y + 0.17, 0], [0.2, y + 0.17, 0], [0.045, 0.24], brass, 1, METAL, 'tube'); chain(k, [[-0.1, y + 0.18, 0], [-0.09, y + 0.26, 0], [0.09, y + 0.26, 0], [0.1, y + 0.18, 0]], 0.036, 0.036, '#5a3422', 1.1, CLOTH);
        stare(k, [0, y + 0.105, 0.155], 0.1, 0.095, glow, t); both(s => k.limb([s * 0.03, y + 0.16, 0.16], [s * 0.17, y + 0.185 - hot * 0.02, 0.14], 0.03, '#3a1c24', 1, CLOTH, 'tube')); k.limb([-0.09, y + 0.025, 0.16], [0.09, y + 0.025, 0.16], [0.03 + hot * 0.06, 0.03], '#2a1218', 1, CLOTH, 'block'); });
      both(s => { const e = [s * (0.46 - hot * 0.12), 0.35 + sin(t * 1.0 + s) * 0.02 + hot * 0.2 - min(0, hit) * 0.34, 0.14 + hot * 0.34]; chain(k, [[s * 0.33, 0.64, 0], [s * 0.45, 0.52 - min(0, hit) * 0.1, 0.05], e], 0.13, 0.11, '#7a4c30', 1, CLOTH); k.limb([s * 0.33, 0.61, 0], [s * 0.35, 0.73, 0], [0.2, 0.22], '#f0e4cc', 1, SNOW, 'tube'); k.limb([s * 0.35, 0.72, 0], [s * 0.35, 0.745, 0], [0.23, 0.25], '#d8483c', 1, SNOW, 'tube'); k.limb([e[0], e[1] - 0.13, e[2] + 0.02], [e[0], e[1] + 0.05, e[2] + 0.02], [0.22, 0.2], tones[s > 0 ? 4 : 3], 1.05, WOOD, 'block'); k.lump([e[0], e[1] - 0.03, e[2] + 0.13], [0.06, 0.05, 0.03], brass, 1.2, METAL); k.limb([e[0] + s * 0.06, e[1] - 0.01, e[2] + 0.13], [e[0] + s * 0.1, e[1] - 0.12, e[2] + 0.15], [0.07, 0.01], '#fff2d0', 1, SNOW, 'block'); });
    }); return k.parts; },
  // One stroke to give, at the very moment the carriage door opens.
  bassdrum: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, gold = '#f4c860', hide = '#f6e8cc', beat = max(0, sin(t * 2.2)) ** 12 * 0.02 + hot * 0.03, y = 0.47, r = 0.31;
    both(s => { k.lump([s * 0.15, 0.04 + max(0, sin(t * 1.1 + s * 1.57)) ** 4 * 0.02, 0.08], [0.17, 0.09, 0.27], '#241c22', 1.1, CRYSTAL); k.limb([s * 0.13, 0.22, 0], [s * 0.15, 0.06, 0.02], [0.12, 0.12], '#34466e', 1, CLOTH, 'tube'); k.limb([s * 0.19, 0.2, 0.02], [s * 0.21, 0.07, 0.04], [0.02, 0.05], gold, 1, CLOTH, 'block'); });
    hinge(k, [0, 0.18, 0], [hot * 0.26 + min(0, hit) * 0.24 - hurt * 0.12, sin(t * 0.5) * 0.06, sin(t * 0.8) * 0.025], () => {
      k.limb([0, y, -0.17], [0, y, 0.17], [r * 2, r * 2], skin, 1, WOOD, 'tube'); for (const z of [-0.17, 0.17]) { ring(k, [0, y, z], r * 1.01, 0.06, gold, 1, WOOD, 16, PI / 2); } k.limb([0, y, 0.165], [0, y, 0.185 + beat], [r * 1.86, r * 1.86], hide, 1.02, SNOW, 'tube'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, b = a + TAU / 24; k.limb([cos(a) * r * 1.03, y + sin(a) * r * 1.03, 0.16], [cos(b) * r * 1.03, y + sin(b) * r * 1.03, -0.16], 0.022, '#fff2d8', 1, CLOTH, 'tube'); k.lump([cos(a) * r * 1.06, y + sin(a) * r * 1.06, 0.17], [0.045, 0.045, 0.06], gold, 1.2, METAL); }
      // A face, worn a little pale in the middle by nine thousand rehearsals.
      const f = 0.2 + beat; k.lump([0, y - 0.02, f - 0.01], [0.24, 0.22, 0.01], '#fff8e8', 1.08, SNOW); stare(k, [0, y + 0.07, f], 0.11, 0.11, glow, t); both(s => { k.limb([s * 0.05, y + 0.155 + hot * 0.01, f], [s * 0.19, y + 0.145, f - 0.01], 0.034, '#5a2a20', 1, CLOTH, 'tube'); k.lump([s * 0.17, y - 0.03, f], [0.08, 0.05, 0.02], '#f0908a', 1, SNOW); k.limb([s * 0.01, y - 0.035, f + 0.01], [s * 0.13, y - 0.005 + sin(t) * 0.004, f], [0.05, 0.03], '#5a2a20', 1.1, CLOTH, 'cone'); }); k.lump([0, y - 0.1, f], [0.13, 0.05 + hot * 0.09, 0.02], '#3a1418', 1, CLOTH);
      const hy = y + r + 0.02; k.limb([0, hy - 0.02, 0], [0, hy + 0.1, 0], [0.25, 0.24], '#34466e', 1.1, CLOTH, 'tube'); k.limb([0, hy - 0.01, 0], [0, hy + 0.02, 0], [0.27, 0.26], gold, 1.1, METAL, 'tube'); k.limb([0, hy + 0.09, 0], [0, hy + 0.115, 0], [0.28, 0.27], gold, 1, METAL, 'tube'); k.limb([0, hy, 0.11], [0, hy - 0.015, 0.2], [0.2, 0.02], '#14121e', 1.5, CRYSTAL, 'block'); k.lump([0, hy + 0.05, 0.125], [0.07, 0.07, 0.03], gold, 1.3, METAL); chain(k, [[0, hy + 0.1, 0.06], [0, hy + 0.2, 0.05], [sin(t * 1.3) * 0.02, hy + 0.24, 0.0], [sin(t * 1.3) * 0.03, hy + 0.21, -0.06]], 0.07, 0.05, '#fff4e4', 1, SNOW);
      both(s => { const lift = s > 0 ? max(0, -hit) * 0.3 - hot * 0.1 : 0.05, h = [s * (0.44 - hot * 0.18), y + 0.08 + lift + sin(t * 1.1 + s) * 0.02, 0.16 + hot * 0.2]; chain(k, [[s * 0.28, y + 0.14, 0], [s * 0.41, y + 0.02 + lift * 0.4, 0.05], h], 0.1, 0.085, '#34466e', 1.05, CLOTH); k.lump(h, [0.1, 0.09, 0.1], '#fff8ec', 1, CLOTH); const e = [h[0] - s * 0.02 - s * hot * 0.08, h[1] + 0.17 - hot * 0.12, h[2] + 0.06 + hot * 0.1]; k.limb(h, e, 0.034, '#a86a3c', 1.1, WOOD, 'tube'); k.lump(e, [0.16, 0.16, 0.16], '#fff0d8', 1, SNOW); ring(k, e, 0.075, 0.025, '#d8483c', 1, CLOTH, 8); });
    }); return k.parts; },
  // A mayor, a sash, a speech, and everybody smiling for twenty-six years.
  welcomer: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, face = '#f2c8a0', gold = '#f4c860', leaf = '#5a9a58';
    k.limb([0, 0, 0], [0, 0.09, 0], [0.92, 0.44], '#a86a44', 1, WOOD, 'block'); k.limb([0, 0.09, 0], [0, 0.11, 0], [0.96, 0.47], '#c8443a', 1, CLOTH, 'block'); for (let i = 0; i < 9; i++) k.lump([-0.4 + i * 0.1, 0.05, 0.225], [0.09, 0.08, 0.03], i % 2 ? '#f6ecd8' : '#4a72b0', 1, CLOTH);
    const person = (x, z, base, high, coat, hair, i) => { const lean = sin(t * 0.8 + i * 1.7) * 0.03, bob = abs(sin(t * 1.0 + i)) * 0.008; hinge(k, [x, base, z], [hot * 0.24 + min(0, hit) * 0.16 - hurt * 0.12, 0, lean], () => { const y = base + bob, h = high; both(s => k.limb([x + s * h * 0.09, y, z], [x + s * h * 0.08, y + h * 0.34, z], h * 0.13, '#3a3440', 1, CLOTH, 'tube')); k.limb([x, y + h * 0.28, z], [x, y + h * 0.72, z], [h * 0.36, h * 0.25], coat, 1, CLOTH, 'tube'); const f = y + h * 0.84; k.lump([x, f, z], [h * 0.25, h * 0.26, h * 0.23], face, 1, SNOW); k.lump([x, f + h * 0.07, z - h * 0.02], [h * 0.27, h * 0.17, h * 0.24], hair, 1, CLOTH);
        both(s => { k.lump([x + s * h * 0.055, f + h * 0.01, z + h * 0.112], [h * 0.045, h * 0.05, h * 0.02], '#241a1c', 1, CRYSTAL); k.lump([x + s * h * 0.09, f - h * 0.05, z + h * 0.095], [h * 0.06, h * 0.045, h * 0.03], '#f0908a', 1, SNOW); }); k.lump([x, f - h * 0.065, z + h * 0.11], [h * 0.13, h * (0.04 + hot * 0.05), h * 0.02], '#fff8f0', 1.1, SNOW); }); };
    person(-0.34, -0.06, 0.11, 0.46, '#c8604c', '#e8e2d8', 1); person(0.34, -0.06, 0.11, 0.44, '#5a9a80', '#8a5430', 2); person(-0.25, 0.13, 0.11, 0.3, '#e8b050', '#c88a40', 3); person(0.25, 0.13, 0.11, 0.29, '#e888a0', '#3a2a24', 4);
    // The banner, on its two poles. The V has just been put back.
    both(s => { k.limb([s * 0.43, 0.1, -0.12], [s * 0.43, 0.96, -0.12], 0.035, '#a86a44', 1.1, WOOD, 'tube'); k.lump([s * 0.43, 0.97, -0.12], [0.07, 0.07, 0.07], gold, 1.2, METAL); }); for (let i = 0; i < 9; i++) { const u = i / 8, x = -0.4 + u * 0.8, sag = sin(u * PI) * 0.05, wave = sin(t * 1.3 + i * 0.8) * 0.018; k.limb([x, 0.795 - sag, -0.11 + wave], [x, 0.95 - sag, -0.11 + wave], [0.106, 0.025], '#fff6e4', 1, CLOTH, 'block'); k.limb([x, 0.835 - sag, -0.092 + wave], [x, 0.91 - sag, -0.092 + wave], [i % 3 === 1 ? 0.025 : 0.055, 0.012], i === 4 ? '#e8583c' : '#34508c', 1, CLOTH, 'block'); }
    // The mayor, in front, with the paper he no longer needs.
    hinge(k, [0, 0.11, 0.06], [hot * 0.3 + min(0, hit) * 0.18 - hurt * 0.1, sin(t * 0.4) * 0.06, sin(t * 0.7) * 0.02], () => { both(s => { k.limb([s * 0.08, 0.11, 0.06], [s * 0.075, 0.32, 0.05], 0.1, '#3a3a4a', 1, CLOTH, 'tube'); k.lump([s * 0.085, 0.13, 0.1], [0.11, 0.05, 0.17], '#1c1820', 1.2, CRYSTAL); }); k.limb([0, 0.28, 0.05], [0, 0.56, 0.04], [0.33, 0.27], skin, 1, CLOTH, 'tube'); k.lump([0, 0.37, 0.12], [0.27, 0.2, 0.17], '#f4ecdc', 1, CLOTH); k.limb([-0.15, 0.55, 0.14], [0.15, 0.32, 0.18], [0.075, 0.03], '#4a72b0', 1.1, CLOTH, 'block'); k.limb([-0.12, 0.565, 0.145], [0.17, 0.34, 0.185], [0.04, 0.035], '#fff6e8', 1, CLOTH, 'block'); k.limb([-0.09, 0.575, 0.14], [0.18, 0.37, 0.18], [0.03, 0.04], '#d8483c', 1, CLOTH, 'block');
      const f = 0.65; k.lump([0, f, 0.05], [0.2, 0.2, 0.19], face, 1.04, SNOW); stare(k, [0, f + 0.02, 0.145], 0.05, 0.05, glow, t); both(s => { k.lump([s * 0.08, f - 0.03, 0.125], [0.05, 0.04, 0.03], '#f08a84', 1, SNOW); k.limb([s * 0.005, f - 0.022, 0.155], [s * 0.085, f - 0.005, 0.135], [0.035, 0.03], '#f0ece4', 1, SNOW, 'cone'); k.lump([s * 0.095, f + 0.03, 0.03], [0.05, 0.11, 0.1], '#f0ece4', 1, SNOW); }); k.lump([0, f - 0.06, 0.14], [0.1, 0.025 + hot * 0.05, 0.03], '#fff8f0', 1.1, SNOW); k.limb([0, f + 0.08, 0.04], [0, f + 0.1, 0.04], [0.28, 0.27], '#241c26', 1.2, CLOTH, 'tube'); k.limb([0, f + 0.09, 0.04], [0, f + 0.2, 0.035], [0.18, 0.18], '#241c26', 1.1, CLOTH, 'tube'); k.limb([0, f + 0.1, 0.04], [0, f + 0.125, 0.04], [0.19, 0.19], '#c8443a', 1, CLOTH, 'tube');
      both(s => { const h = [s * (0.29 - hot * 0.1), 0.42 + sin(t * 1.0 + s) * 0.015 + hot * 0.12 - min(0, hit) * 0.28, 0.22 + hot * 0.3]; chain(k, [[s * 0.16, 0.54, 0.05], [s * 0.27, 0.43 - min(0, hit) * 0.1, 0.1], h], 0.095, 0.08, skin, 0.94, CLOTH); k.lump(h, [0.08, 0.075, 0.08], face, 1.05, SNOW); if (s > 0) { k.limb([h[0], h[1] - 0.08, h[2] + 0.02], [h[0], h[1] + 0.05, h[2] + 0.04], [0.09, 0.09], '#fff6e4', 1, SNOW, 'cone'); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.lump([h[0] + cos(a) * 0.065, h[1] + 0.1 + (i % 2) * 0.03, h[2] + 0.04 + sin(a) * 0.055], [0.08, 0.08, 0.08], ['#e8483c', '#f4c860', '#f09ab0'][i % 3], 1.05, SNOW); k.lump([h[0] + cos(a + 0.5) * 0.08, h[1] + 0.06, h[2] + 0.04 + sin(a + 0.5) * 0.07], [0.07, 0.05, 0.05], leaf, 1, GRASS); } } else k.limb([h[0], h[1] - 0.03, h[2] + 0.03], [h[0] - 0.01, h[1] + 0.16, h[2] + 0.06], [0.14, 0.015], '#fff6e0', 1.04, SNOW, 'block'); }); });
    for (let i = 0; i < 8; i++) { const u = (t * 0.13 + i / 8) % 1, a = i * 2.4; k.lump([cos(a) * 0.44, 1.0 - u * 0.95, sin(a) * 0.24 + 0.04], [0.035, 0.03, 0.03], ['#e8483c', '#f4c860', '#5a90d0'][i % 3], 1.1, SNOW); } return k.parts; },
  // The 8.12. A hundred and twenty tons, and twenty-six years of breath held out of politeness.
  locomotive: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, red = '#c8402f', brass = '#f4c45c', iron = '#2c323e', y = 0.42, r = 0.23, puff = 1 + sin(t * 1.3) * 0.02 + hot * 0.05, shove = hot * 0.12 + min(0, hit) * 0.08;
    // Six wheels, the rod that joins them, and a pilot painted red.
    both(s => { for (let i = 0; i < 3; i++) { const z = 0.16 - i * 0.24 + shove, q = 0.125; ring(k, [s * 0.27, q + 0.01, z], q * 0.88, 0.045, red, 1, METAL, 12, PI / 2); for (let j = 0; j < 5; j++) { const a = j / 5 * TAU + t * 0.25; k.limb([s * 0.27, q + 0.01, z], [s * 0.27, q + 0.01 + sin(a) * q * 0.84, z + cos(a) * q * 0.84], 0.022, red, 1.2, METAL, 'tube'); } k.lump([s * 0.29, q + 0.01, z], [0.06, 0.07, 0.07], brass, 1.1, METAL); } const a = t * 0.25, dy = sin(a) * 0.055, dz = cos(a) * 0.055; k.limb([s * 0.32, 0.135 + dy, 0.18 + dz + shove], [s * 0.32, 0.135 + dy, -0.34 + dz + shove], [0.03, 0.04], '#c8d0dc', 1.1, METAL, 'block'); k.limb([s * 0.31, 0.2, 0.3 + shove], [s * 0.31, 0.2, 0.44 + shove], 0.13, iron, 1.5, METAL, 'tube'); k.limb([s * 0.31, 0.2, 0.44 + shove], [s * 0.31, 0.2, 0.46 + shove], 0.14, brass, 1, METAL, 'tube'); });
    k.limb([0, 0.21, 0.1 + shove], [0, 0.25, 0.1 + shove], [0.66, 1.0], iron, 1.3, METAL, 'block'); k.limb([-0.35, 0.16, 0.56 + shove], [0.35, 0.16, 0.56 + shove], [0.11, 0.06], red, 1, METAL, 'block'); both(s => { k.limb([s * 0.21, 0.16, 0.58 + shove], [s * 0.21, 0.16, 0.65 + shove], 0.055, iron, 1.6, METAL, 'tube'); k.limb([s * 0.21, 0.16, 0.65 + shove], [s * 0.21, 0.16, 0.67 + shove], 0.13, '#8a94a8', 1.1, METAL, 'tube'); }); for (let i = 0; i < 7; i++) { const u = (i - 3) / 3; k.limb([u * 0.3, 0.12, 0.57 + shove], [u * 0.2, 0.015, 0.68 - abs(u) * 0.06 + shove], 0.036, red, 1.12, METAL, 'tube'); }
    hinge(k, [0, 0.24, -0.1], [hot * 0.07 - hurt * 0.05, 0, sin(t * 1.0) * 0.014], () => {
      // The boiler breathes. It has been told: five minutes.
      k.limb([0, y, -0.3 + shove], [0, y, 0.44 + shove], [r * 2 * puff, r * 2 * puff], skin, 1, METAL, 'tube'); for (const z of [-0.22, 0.02, 0.26]) k.limb([0, y, z + shove], [0, y, z + 0.03 + shove], [r * 2.06 * puff, r * 2.06 * puff], brass, 1, METAL, 'tube'); k.limb([0, y, 0.42 + shove], [0, y, 0.5 + shove], [r * 2.08, r * 2.08], iron, 1.5, METAL, 'tube'); k.limb([0, y, 0.495 + shove], [0, y, 0.52 + shove], [r * 1.72, r * 1.72], skin, 1.35, METAL, 'tube'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; k.lump([cos(a) * r * 0.95, y + sin(a) * r * 0.95, 0.51 + shove], [0.026, 0.026, 0.026], brass, 1.2, METAL); }
      // Two lamps for eyes, and a firebox glow between the teeth: it is trying very hard.
      both(s => { k.limb([s * 0.1, y + 0.05, 0.51 + shove], [s * 0.1, y + 0.05, 0.56 + shove], 0.12, brass, 1.1, METAL, 'tube'); k.eye([s * 0.1, y + 0.05, 0.565 + shove], 0.098, glow); k.lump([s * 0.1 + sin(t * 0.6) * 0.012, y + 0.045, 0.6 + shove], [0.036, 0.046, 0.02], '#1c1418', 1, CRYSTAL); k.limb([s * 0.035, y + 0.115 + hot * 0.015, 0.55 + shove], [s * 0.17, y + 0.135, 0.53 + shove], 0.034, iron, 1.2, METAL, 'tube'); k.lump([s * 0.145, y - 0.05, 0.53 + shove], [0.07, 0.05, 0.02], '#f07a5a', 1, METAL); });
      k.limb([-0.1, y - 0.1, 0.53 + shove], [0.1, y - 0.1, 0.53 + shove], [0.07 + hot * 0.06, 0.03], iron, 0.9, METAL, 'block'); for (let i = 0; i < 5; i++) k.limb([-0.08 + i * 0.04, y - 0.13, 0.545 + shove], [-0.08 + i * 0.04, y - 0.07, 0.545 + shove], [0.028, 0.02], glow, i % 2 ? 1 : 0.7, EMISSIVE, 'block'); k.lump([0, y + 0.01, 0.54 + shove], [0.07, 0.07, 0.06], brass, 1.2, METAL);
      const top = y + r; k.limb([0, top - 0.03, 0.34 + shove], [0, top + 0.17, 0.34 + shove], [0.13, 0.13], iron, 1.4, METAL, 'tube'); k.limb([0, top + 0.12, 0.34 + shove], [0, top + 0.2, 0.34 + shove], [0.21, 0.21], iron, 1.6, METAL, 'cone'); k.limb([0, top + 0.19, 0.34 + shove], [0, top + 0.215, 0.34 + shove], [0.22, 0.22], brass, 1.1, METAL, 'tube'); k.lump([0, top + 0.02, 0.1 + shove], [0.2, 0.17, 0.2], brass, 1.1, METAL); k.lump([0, top + 0.01, -0.12 + shove], [0.15, 0.13, 0.15], red, 1.05, METAL); k.limb([0.07, top, -0.02 + shove], [0.07, top + 0.12, -0.02 + shove], 0.035, brass, 1.2, METAL, 'tube'); k.lump([0.07, top + 0.13, -0.02 + shove], [0.06, 0.05, 0.06], brass, 1.3, METAL);
      k.limb([0, 0.25, -0.42 + shove], [0, 0.82, -0.42 + shove], [0.62, 0.3], skin, 1.08, METAL, 'block'); k.limb([0, 0.81, -0.42 + shove], [0, 0.86, -0.42 + shove], [0.72, 0.42], red, 0.95, METAL, 'block'); both(s => { k.limb([s * 0.19, 0.62, -0.265 + shove], [s * 0.19, 0.75, -0.265 + shove], [0.15, 0.02], '#ffd88a', 1, EMISSIVE, 'block'); k.limb([s * 0.312, 0.56, -0.42 + shove], [s * 0.312, 0.75, -0.42 + shove], [0.02, 0.18], '#ffd88a', 0.95, EMISSIVE, 'block'); k.limb([s * 0.31, 0.3, -0.42 + shove], [s * 0.31, 0.5, -0.42 + shove], [0.02, 0.24], red, 1, METAL, 'block'); k.limb([s * 0.25, y + 0.05, -0.28 + shove], [s * 0.25, y + 0.05, 0.4 + shove], 0.02, brass, 1.1, METAL, 'tube'); });
      // The number on its brow: 8.12.
      k.limb([-0.12, y + 0.2, 0.5 + shove], [0.12, y + 0.2, 0.5 + shove], [0.08, 0.03], red, 1, METAL, 'block'); for (const x of [-0.07, 0.025, 0.075]) k.limb([x, y + 0.178, 0.52 + shove], [x, y + 0.222, 0.52 + shove], [x < 0 ? 0.045 : 0.02, 0.02], '#fff2d0', 1, SNOW, 'block');
    });
    for (let i = 0; i < 9; i++) { const u = (t * 0.17 + i / 9) % 1, w = 0.1 + u * 0.26; k.lump([sin(i * 2.1 + t * 0.4) * u * 0.2, 0.84 + u * 0.36, 0.34 - u * 0.4 + shove], [w, w * 0.8, w], '#f2eef0', 0.82 + (i % 3) * 0.1, SNOW); } both(s => { for (let i = 0; i < 4; i++) { const u = (t * 0.3 + i / 4 + (s > 0 ? 0.12 : 0)) % 1; k.lump([s * (0.36 + u * 0.18), 0.1 + u * 0.08, 0.42 + shove + sin(i * 3) * 0.05], [0.1 + u * 0.12, 0.08 + u * 0.08, 0.12], '#f2eef0', 0.95, SNOW); } }); return k.parts; },
  // --- The country that whispers --------------------------------------------------------
  // A pillow, plumped for war. It once muffled a trumpet, and never quite got over it.
  pillow: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, puff = 1 + sin(t * 1.1) * 0.02 + hot * 0.08 - hurt * 0.1, blue = '#8aa6d8', rose = '#e09aa4';
    both(s => k.lump([s * 0.2, 0.05 + max(0, sin(t * 1.4 + s * 1.6)) ** 4 * 0.04, 0.06], [0.22, 0.1, 0.3], blue, 0.95, CLOTH));
    hinge(k, [0, 0.08, 0], [hot * 0.62 + min(0, hit) * 0.34 - hurt * 0.16, sin(t * 0.5) * 0.06, sin(t * 0.9) * 0.05], () => {
      // Fat in the middle, flat at the edges, and four ears of cloth.
      const y = 0.5; for (let i = 0; i < 5; i++) { const u = (i - 2) / 2, w = 0.78 - abs(u) * 0.06, d = 0.36 * sqrtOf(1 - u * u * 0.72) * puff; k.lump([0, y + u * 0.3, 0], [w, 0.34, d], skin, 1.02 - abs(u) * 0.08, CLOTH); }
      for (let i = 0; i < 5; i++) k.limb([(i - 2) * 0.13, y - 0.3, 0.13 * puff], [(i - 2) * 0.13, y - 0.12, 0.185 * puff], [0.045, 0.025], blue, 1.05, CLOTH, 'block');
      for (const [q, r] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { k.limb([q * 0.29, y + r * 0.28, 0], [q * 0.47, y + r * 0.45 + sin(t * 1.3 + q) * 0.012, 0], [0.17, 0.1], skin, 0.92, CLOTH, 'cone'); k.lump([q * 0.46, y + r * 0.44, 0], [0.09, 0.09, 0.09], blue, 1.05, CLOTH); }
      both(s => { chain(k, [[s * 0.35, y - 0.3, 0.03], [s * 0.4, y, 0.05], [s * 0.35, y + 0.3, 0.03]], 0.05, 0.05, blue, 1.1, CLOTH); }); chain(k, [[-0.33, y + 0.33, 0.03], [0, y + 0.36, 0.06], [0.33, y + 0.33, 0.03]], 0.05, 0.05, blue, 1.1, CLOTH);
      const f = 0.19 * puff; stare(k, [0, y + 0.1, f], 0.13, 0.12, glow, t); both(s => { k.limb([s * 0.05, y + 0.165 - hot * 0.02, f + 0.02], [s * 0.22, y + 0.215, f - 0.01], 0.042, '#7a6a80', 1, CLOTH, 'tube'); k.lump([s * 0.23, y + 0.01, f - 0.01], [0.13, 0.07, 0.04], rose, 1.05, SNOW); }); k.lump([0, y - 0.05, f + 0.01], [0.15, 0.05 + hot * 0.12, 0.03], '#6a4a5c', 1, CLOTH);
      // Where it was sewn up again, a little of what it is made of comes out.
      for (let i = 0; i < 4; i++) k.limb([0.2 + i * 0.03, y - 0.19 + i * 0.02, f - 0.02], [0.23 + i * 0.03, y - 0.14 + i * 0.02, f - 0.02], 0.02, rose, 0.8, CLOTH, 'tube');
      both(s => { const e = [s * (0.52 - hot * 0.2), y - 0.04 + sin(t * 1.1 + s) * 0.03 + hot * 0.16 - min(0, hit) * 0.34, 0.16 + hot * 0.34]; chain(k, [[s * 0.36, y + 0.06, 0.02], [s * 0.48, y - 0.02, 0.08], e], 0.12, 0.13, skin, 0.94, CLOTH); k.lump(e, [0.17, 0.16, 0.17], blue, 1.02, CLOTH); });
    });
    for (let i = 0; i < 7; i++) { const u = (t * 0.12 + i / 7) % 1, a = i * 2.4 + t * 0.2; k.limb([cos(a) * 0.5, 0.95 - u * 0.9, sin(a) * 0.3], [cos(a) * 0.5 + 0.07, 0.98 - u * 0.9, sin(a) * 0.3 + 0.02], [0.05, 0.03], '#ffffff', 1.05, SNOW, 'cone'); } return k.parts; },
  // A mosquito with a sock on its trunk, for the noise. It resents the sock.
  mosquito: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, hov = 0.5 + sin(t * 1.3) * 0.025 - hot * 0.06, sock = '#d8584c', cream = '#f6ecd8';
    hinge(k, [0, hov, 0], [hot * 0.5 + min(0, hit) * 0.4 - hurt * 0.2, sin(t * 0.6) * 0.08, sin(t * 0.9) * 0.05], () => {
      k.lump([0, hov, 0], [0.24, 0.24, 0.26], skin, 1, SOIL); k.lump([0, hov + 0.07, -0.02], [0.2, 0.13, 0.2], skin, 1.35, SOIL);
      // The belly hangs behind, striped, and rounder after supper.
      for (let i = 0; i < 6; i++) k.lump([0, hov - 0.03 - i * 0.045, -0.12 - i * 0.065], [0.19 - abs(i - 2) * 0.02, 0.17 - abs(i - 2) * 0.018, 0.11], i % 2 ? cream : skin, i % 2 ? 0.95 : 1.1, SOIL); k.limb([0, hov - 0.25, -0.44], [0, hov - 0.3, -0.52], 0.06, skin, 1.2, SOIL, 'cone');
      const hy = hov + 0.13, hz = 0.15; k.lump([0, hy, hz], [0.2, 0.19, 0.19], skin, 1.12, SOIL); both(s => { k.eye([s * 0.085, hy + 0.035, hz + 0.05], 0.13, glow); k.lump([s * 0.1 + sin(t * 0.6) * 0.01, hy + 0.035, hz + 0.105], [0.045, 0.055, 0.03], '#1a0c10', 1, CRYSTAL); k.limb([s * 0.03, hy + 0.105, hz + 0.09], [s * 0.15, hy + 0.13, hz + 0.05], 0.03, '#2a2434', 1, SOIL, 'tube');
        chain(k, [[s * 0.04, hy + 0.08, hz], [s * 0.1, hy + 0.2 + sin(t * 1.5 + s) * 0.01, hz + 0.03], [s * 0.2, hy + 0.27, hz + 0.08]], 0.025, 0.02, skin, 1.4, SOIL); for (let i = 0; i < 3; i++) k.limb([s * (0.1 + i * 0.03), hy + 0.2 + i * 0.022, hz + 0.03 + i * 0.015], [s * (0.15 + i * 0.03), hy + 0.17 + i * 0.022, hz + 0.05 + i * 0.015], 0.014, skin, 1.6, SOIL, 'tube'); });
      // The sock: knitted, with a toe, far too long.
      const tip = [0, hy - 0.17 + hot * 0.1, hz + 0.32 + hot * 0.12]; k.limb([0, hy - 0.03, hz + 0.08], [0, hy - 0.05, hz + 0.12], 0.13, cream, 1.05, CLOTH, 'tube'); for (let i = 0; i < 5; i++) { const at = q => [0, hy - 0.05 + (tip[1] - hy + 0.05) * q / 5, hz + 0.12 + (tip[2] - hz - 0.12) * q / 5]; k.limb(at(i), at(i + 1), 0.105 - i * 0.003, i % 2 ? cream : sock, 1, CLOTH, 'tube'); } k.lump([tip[0], tip[1] - 0.02, tip[2] + 0.02], [0.13, 0.12, 0.15], sock, 1.1, CLOTH); k.lump([tip[0], tip[1] - 0.03, tip[2] + 0.08], [0.09, 0.08, 0.06], cream, 1, CLOTH);
      // Six legs, each with its own sock too: fair is fair.
      both(s => { for (let i = 0; i < 3; i++) { const z = 0.08 - i * 0.09, sw = sin(t * 1.1 + i * 1.3 + s) * 0.025, knee = [s * (0.3 + i * 0.02), hov + 0.1 - i * 0.03, z + 0.04 - i * 0.07], toe = [s * (0.38 + i * 0.03) + sw, 0.13, z + 0.08 - i * 0.12 + hot * 0.12]; k.limb([s * 0.08, hov - 0.05, z], knee, 0.035, skin, 1.2, SOIL, 'tube'); k.limb(knee, toe, 0.028, skin, 1.3, SOIL, 'tube'); k.limb([toe[0] - s * 0.015, toe[1] + 0.08, toe[2]], toe, 0.06, i % 2 ? sock : cream, 1, CLOTH, 'tube'); k.lump([toe[0], toe[1] - 0.02, toe[2] + 0.025], [0.07, 0.055, 0.1], i % 2 ? sock : cream, 1.05, CLOTH); }
        // The wings beat slowly, so as not to hum.
        const w = 0.3 + sin(t * 2.4) * 0.28 + hot * 0.4; for (let i = 0; i < 4; i++) k.limb([s * (0.07 + i * 0.13), hov + 0.13 + w * i * 0.1, -0.06 - i * 0.03], [s * (0.2 + i * 0.13), hov + 0.13 + w * (i + 1) * 0.1, -0.09 - i * 0.03], [0.2 - abs(i - 1.6) * 0.035, 0.016], '#c8dcf4', 1 + (i % 2) * 0.14, CRYSTAL, 'block'); });
    }); return k.parts; },
  // It used to throw a pinch. It delivers in fifty-kilo sacks now, and its back hurts.
  sandman: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, night = '#4a5690', star = '#ffe08a', face = '#e8c89a', br = sin(t * 1.0) * 0.008;
    both(s => { k.lump([s * 0.12, 0.04, 0.07 + s * hot * 0.04], [0.16, 0.09, 0.26], '#a85a68', 1, CLOTH); k.lump([s * 0.12, 0.085, 0.18], [0.08, 0.08, 0.08], '#fff2e0', 1, SNOW); k.limb([s * 0.1, 0.3, 0], [s * 0.12, 0.07, 0.02], 0.14, night, 0.85, CLOTH, 'tube'); });
    hinge(k, [0, 0.26, 0], [0.12 + hot * 0.3 + min(0, hit) * 0.3 - hurt * 0.14, sin(t * 0.45) * 0.06, sin(t * 0.8) * 0.025], () => {
      k.limb([0, 0.2, 0], [0, 0.42, 0], [0.46, 0.36], night, 0.9, CLOTH, 'cone'); k.lump([0, 0.43, 0.03], [0.42, 0.32, 0.36], night, 1, CLOTH); k.limb([0, 0.44, 0], [0, 0.66 + br, 0], [0.38, 0.27], night, 1.08, CLOTH, 'tube'); k.limb([0, 0.4, 0], [0, 0.43, 0], [0.42, 0.37], '#e8b85a', 1, CLOTH, 'tube');
      for (const [x, y, z] of [[-0.12, 0.52, 0.17], [0.1, 0.33, 0.2], [0.13, 0.57, 0.14], [-0.15, 0.32, 0.17], [0, 0.47, 0.2]]) { k.lump([x, y, z], [0.05, 0.02, 0.02], star, 1.2, SNOW); k.lump([x, y, z], [0.02, 0.05, 0.02], star, 1.2, SNOW); }
      // The sack: patched, stamped, and leaking from the bottom corner.
      const sx = 0.05, sy = 0.62 + br; k.lump([sx, sy, -0.21], [0.5, 0.42, 0.34], skin, 1, CLOTH); k.lump([sx + 0.03, sy - 0.13, -0.22], [0.54, 0.26, 0.36], skin, 0.9, CLOTH); k.limb([sx, sy + 0.18, -0.19], [sx - 0.02, sy + 0.24, -0.16], 0.13, '#8a5a34', 1, CLOTH, 'tube'); k.limb([sx - 0.02, sy + 0.23, -0.16], [sx - 0.06, sy + 0.32, -0.15], [0.2, 0.16], skin, 1.1, CLOTH, 'cone'); k.limb([sx + 0.17, sy - 0.02, -0.06], [sx + 0.27, sy + 0.06, -0.1], [0.12, 0.02], '#c87a5a', 1, CLOTH, 'block');
      for (let i = 0; i < 8; i++) { const u = (t * 0.45 + i / 8) % 1; k.lump([sx + 0.27 + sin(i) * 0.015, sy - 0.2 - u * 0.38, -0.24], [0.035, 0.05, 0.035], '#ffe2a0', 1.1, SNOW); }
      const y = 0.8 + br; hinge(k, [0, y - 0.08, 0.04], [hot * 0.12, sin(t * 0.5) * 0.1, sin(t * 0.8) * 0.05], () => {
        k.lump([0, y, 0.06], [0.24, 0.23, 0.22], face, 1, SNOW); stare(k, [0, y + 0.03, 0.165], 0.055, 0.062, glow, t); both(s => { k.limb([s * 0.02, y + 0.075, 0.165], [s * 0.1, y + 0.085 - hot * 0.02, 0.145], [0.035, 0.03], '#fff4e2', 1, SNOW, 'cone'); k.lump([s * 0.055, y - 0.012, 0.17], [0.07, 0.025, 0.02], '#a87a8a', 1, SNOW); k.lump([s * 0.125, y, 0.05], [0.05, 0.08, 0.05], face, 1.05, SNOW); }); k.lump([0, y - 0.015, 0.19], [0.07, 0.07, 0.07], '#e08a78', 1, SNOW);
        for (let i = 0; i < 7; i++) k.limb([(i - 3) * 0.032, y - 0.05, 0.15 - abs(i - 3) * 0.012], [(i - 3) * 0.028 + sin(t * 0.9 + i) * 0.006, y - 0.24 + abs(i - 3) * 0.03, 0.17], [0.05, 0.05], '#fff2dc', 0.92 + (i % 2) * 0.12, SNOW, 'cone'); k.lump([0, y - 0.06, 0.18], [0.07, 0.02 + hot * 0.05, 0.02], '#7a3a40', 1, CLOTH);
        k.limb([0, y + 0.09, 0.05], [0, y + 0.13, 0.045], [0.27, 0.26], '#fff2e0', 1, SNOW, 'tube'); chain(k, [[0, y + 0.13, 0.04], [0.04, y + 0.22, 0], [0.15, y + 0.23, -0.02], [0.23 + sin(t) * 0.01, y + 0.12, 0]], 0.22, 0.07, night, 1.2, CLOTH); k.lump([0.235 + sin(t) * 0.012, y + 0.08, 0], [0.09, 0.09, 0.09], '#fff2e0', 1.05, SNOW); });
      both(s => { const left = s < 0, e = left ? [-0.18, 0.72 + br, -0.02] : [0.32 - hot * 0.12, 0.42 + sin(t * 1.1) * 0.02 - min(0, hit) * 0.34 + hot * 0.16, 0.18 + hot * 0.28]; chain(k, [[s * 0.18, 0.62, 0.02], [s * 0.29, left ? 0.55 : 0.5, 0.1], e], 0.13, 0.1, night, 1.02, CLOTH); k.lump(e, [0.1, 0.09, 0.1], face, 1.05, SNOW); if (!left) { k.lump([e[0], e[1] + 0.05, e[2] + 0.02], [0.1, 0.07, 0.1], '#ffe2a0', 1.1, SNOW); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * 0.4; k.lump([e[0] + cos(a) * (0.09 + hot * 0.16), e[1] + 0.12 + sin(t * 1.2 + i) * 0.03, e[2] + 0.04 + sin(a) * (0.07 + hot * 0.2)], [0.03, 0.03, 0.03], star, 1.2, SNOW); } } });
    }); for (let i = 0; i < 4; i++) k.lump([0.3 - i * 0.03, 0.02 + i * 0.022, -0.22], [0.3 - i * 0.065, 0.045, 0.24 - i * 0.05], '#ffe2a0', 0.94 + i * 0.05, SNOW); return k.parts; },
  // Arms out, eyes shut, slippers on. It was meant to hibernate.
  sleepbear: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, pale = '#d8b48a', sh = '#7a98d0', white = '#f6f0e4', br = sin(t * 0.8) * 0.012;
    both(s => { const st = max(0, sin(t * 0.9 + s * 1.57)) ** 3 * 0.03; k.limb([s * 0.13, 0.3, 0], [s * 0.15, 0.07 + st, 0.02], 0.2, skin, 0.9, SOIL, 'tube'); k.lump([s * 0.15, 0.045 + st, 0.08], [0.21, 0.1, 0.3], '#d87a86', 1, CLOTH); k.lump([s * 0.15, 0.1 + st, 0.2], [0.1, 0.09, 0.09], skin, 0.8, SOIL); both(q => { k.lump([s * 0.15 + q * 0.05, 0.15 + st, 0.19], [0.05, 0.11, 0.04], '#e89aa4', 1, CLOTH); }); });
    hinge(k, [0, 0.24, 0], [hot * 0.3 + min(0, hit) * 0.2 - hurt * 0.12, sin(t * 0.35) * 0.1, sin(t * 0.7) * 0.06], () => {
      // A nightshirt that stops being long enough somewhere around the belly.
      k.lump([0, 0.36, 0], [0.5, 0.36, 0.42], skin, 1, SOIL); k.lump([0, 0.33, 0.1], [0.36, 0.28, 0.28], pale, 1, SOIL); k.limb([0, 0.38, 0], [0, 0.68 + br, 0], [0.5, 0.41], sh, 1, CLOTH, 'tube'); k.limb([0, 0.35, 0], [0, 0.4, 0], [0.54, 0.44], sh, 0.84, CLOTH, 'tube'); for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.42; k.limb([sin(a) * 0.255, 0.38, cos(a) * 0.21], [sin(a) * 0.255, 0.67 + br, cos(a) * 0.205], [0.035, 0.02], white, 1, CLOTH, 'block'); } for (let i = 0; i < 3; i++) k.lump([0, 0.46 + i * 0.075, 0.215], [0.04, 0.04, 0.025], '#f0c060', 1.1, CRYSTAL); both(s => k.limb([0, 0.68 + br, 0.17], [s * 0.15, 0.64 + br, 0.17], [0.09, 0.03], white, 1.05, CLOTH, 'cone'));
      const y = 0.79 + br; hinge(k, [0, y - 0.08, 0], [0.1 + sin(t * 0.8) * 0.05 + hot * 0.1, 0, sin(t * 0.55) * 0.12], () => {
        k.lump([0, y, 0.02], [0.35, 0.29, 0.29], skin, 1.06, SOIL); k.lump([0, y - 0.045, 0.15], [0.2, 0.15, 0.17], pale, 1.05, SOIL); k.lump([0, y - 0.005, 0.235], [0.075, 0.055, 0.05], '#2a1a1c', 1, CRYSTAL); both(s => { k.lump([s * 0.15, y + 0.12, 0], [0.12, 0.12, 0.08], skin, 1.1, SOIL); k.lump([s * 0.15, y + 0.12, 0.03], [0.065, 0.065, 0.04], pale, 0.95, SOIL);
          // Shut. One of them opens a little when it strikes.
          k.lump([s * 0.08, y + 0.045, 0.14], [0.095, 0.07, 0.05], skin, 1.3, SOIL); k.limb([s * 0.04, y + 0.035, 0.168], [s * 0.125, y + 0.035, 0.155], [0.022, 0.02], '#2a1a1c', 1, CLOTH, 'block'); if (hot > 0.1 && s > 0) k.eye([s * 0.08, y + 0.045, 0.165], 0.07 * hot, glow); });
        k.lump([0, y - 0.09, 0.215], [0.07, 0.035 + hot * 0.07 + max(0, sin(t * 0.8)) * 0.02, 0.03], '#5a2a30', 1, CLOTH); const z = (sin(t * 0.8) + 1) * 0.5; k.lump([0.05, y - 0.03, 0.27], [0.03 + z * 0.075, 0.03 + z * 0.075, 0.03 + z * 0.075], '#c8e4ff', 1.15, CRYSTAL);
        k.limb([0, y + 0.1, 0], [0, y + 0.145, 0], [0.3, 0.26], white, 1, SNOW, 'tube'); chain(k, [[0, y + 0.14, 0], [-0.04, y + 0.24, -0.02], [-0.18, y + 0.24, -0.02], [-0.27, y + 0.1 + sin(t * 0.9) * 0.015, 0]], 0.25, 0.08, sh, 1.05, CLOTH); k.lump([-0.28, y + 0.06 + sin(t * 0.9) * 0.018, 0], [0.1, 0.1, 0.1], white, 1.05, SNOW); });
      both(s => { const drop = min(0, hit), e = [s * (0.2 - hot * 0.06), 0.62 + sin(t * 0.8 + s * 0.6) * 0.025 - drop * 0.24 - hot * 0.12, 0.44 + hot * 0.18 + drop * 0.2]; chain(k, [[s * 0.23, 0.63, 0.02], [s * 0.27, 0.61, 0.2], e], 0.17, 0.14, sh, 0.95, CLOTH); k.limb([e[0], e[1], e[2] - 0.06], [e[0], e[1], e[2] - 0.02], 0.17, white, 1, CLOTH, 'tube'); k.lump(e, [0.15, 0.11, 0.17], skin, 1.05, SOIL); for (let i = 0; i < 4; i++) k.limb([e[0] + (i - 1.5) * 0.035, e[1] - 0.01, e[2] + 0.07], [e[0] + (i - 1.5) * 0.04, e[1] - 0.045 - hot * 0.03, e[2] + 0.12], 0.025, '#f6ead0', 1, METAL, 'cone'); });
    }); for (let i = 0; i < 3; i++) { const u = (t * 0.14 + i / 3) % 1, w = 0.05 + u * 0.05, x = 0.26 + u * 0.12, y = 0.86 + u * 0.24, z = 0.12; k.limb([x - w, y + w, z], [x + w, y + w, z], [0.025, 0.02], '#dce8ff', 1.1, SNOW, 'block'); k.limb([x + w, y + w, z], [x - w, y - w, z], 0.025, '#dce8ff', 1.1, SNOW, 'tube'); k.limb([x - w, y - w, z], [x + w, y - w, z], [0.025, 0.02], '#dce8ff', 1.1, SNOW, 'block'); } return k.parts; },
  // Twelve years of sleep on the edge of one bed. It began as a feather.
  leadsleep: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, quilt = ['#8a9ac8', '#c8a0b8', '#e0d0c0', '#8fb0a8'], lead = '#5a6278', br = sin(t * 0.6) * 0.012;
    // The end of the bed it sits on, bent in the middle by now.
    both(s => { k.limb([s * 0.52, 0, -0.16], [s * 0.52, 0.34, -0.16], 0.07, '#e8bc5c', 1, METAL, 'tube'); k.lump([s * 0.52, 0.36, -0.16], [0.11, 0.11, 0.11], '#f8d47a', 1.15, METAL); }); for (let i = 0; i < 6; i++) { const u = (i - 2.5) / 2.5; k.limb([u * 0.5 - 0.1, 0.15 + u * u * 0.06, -0.1], [u * 0.5 + 0.1, 0.15 + u * u * 0.06, -0.1], [0.14, 0.52], '#f2e8dc', 0.94 + (i % 2) * 0.08, CLOTH, 'block'); }
    hinge(k, [0, 0.12, 0], [hot * 0.26 + min(0, hit) * 0.12 - hurt * 0.07, sin(t * 0.3) * 0.04, sin(t * 0.5) * 0.02], () => {
      // Shoulders like a hill, a quilt over them, and nothing at all of a neck.
      for (const [y, w, d, v] of [[0.22, 0.96, 0.6, 0.82], [0.36, 0.92, 0.58, 0.92], [0.5, 0.82, 0.52, 1], [0.63, 0.66, 0.44, 1.08]]) k.lump([0, y + br * y * 2, 0], [w, 0.3, d], skin, v, STONE);
      for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.5 + PI, y = 0.24 + r * 0.115, w = 0.49 - r * 0.045, d = 0.33 - r * 0.026; k.limb([sin(a) * w, y + br, cos(a) * d], [sin(a) * w * 0.95, y + 0.115 + br, cos(a) * d * 0.95], [0.19, 0.04], quilt[(i + r) % 4], 0.96 + ((i + r) % 2) * 0.12, CLOTH, 'block'); }
      both(s => { chain(k, [[s * 0.42, 0.18, 0.16], [s * 0.4, 0.42, 0.18], [s * 0.26, 0.66, 0.15], [s * 0.07, 0.7, 0.2]], 0.13, 0.1, '#f4ecdf', 1, CLOTH); }); k.lump([0, 0.69, 0.22], [0.11, 0.09, 0.07], '#e09aa8', 1.05, CLOTH); both(s => k.limb([0, 0.69, 0.22], [s * 0.12, 0.66 + s * 0.01, 0.22], [0.09, 0.04], '#e09aa8', 1, CLOTH, 'cone'));
      // The seams of the lead, with a little of the night still warm inside.
      for (const [a, b] of [[[-0.2, 0.5, 0.25], [-0.08, 0.4, 0.29]], [[-0.08, 0.4, 0.29], [-0.14, 0.28, 0.3]], [[0.18, 0.46, 0.27], [0.24, 0.32, 0.28]], [[0.04, 0.33, 0.3], [0.1, 0.22, 0.31]]]) k.limb(a, b, 0.022, glow, 0.7, EMISSIVE, 'tube');
      const y = 0.83 + br * 2; hinge(k, [0, y - 0.1, 0.04], [0.14 + sin(t * 0.6) * 0.05 + hot * 0.16, 0, sin(t * 0.35) * 0.05], () => {
        k.lump([0, y, 0.06], [0.4, 0.3, 0.34], skin, 1.14, STONE); both(s => { k.lump([s * 0.095, y + 0.02, 0.2], [0.14, 0.11, 0.08], lead, 1, STONE); k.eye([s * 0.095, y + 0.008, 0.232], 0.07 + hot * 0.03, glow); k.lump([s * 0.095, y + 0.05 - hot * 0.012, 0.225], [0.15, 0.075, 0.08], skin, 1.25, STONE); k.lump([s * 0.1, y - 0.055, 0.21], [0.1, 0.04, 0.05], lead, 0.85, STONE); }); k.lump([0, y - 0.03, 0.235], [0.075, 0.07, 0.06], skin, 1.3, STONE); k.lump([0, y - 0.095, 0.21], [0.1, 0.025 + hot * 0.07 + max(0, sin(t * 0.6)) * 0.03, 0.04], '#2c3042', 1, CLOTH);
        // A pillow for a hat. Somebody has been lying on it for twelve years.
        for (const u of [-1, 0, 1]) k.lump([u * 0.14, y + 0.15 - abs(u) * 0.012, 0.03], [0.24, 0.13, 0.32], '#fbf4ea', 1 - abs(u) * 0.05, CLOTH); both(s => { k.limb([s * 0.22, y + 0.14, 0.12], [s * 0.31, y + 0.12, 0.17], 0.07, '#fbf4ea', 0.95, CLOTH, 'cone'); k.limb([s * 0.22, y + 0.14, -0.08], [s * 0.31, y + 0.12, -0.12], 0.07, '#fbf4ea', 0.9, CLOTH, 'cone'); }); k.limb([-0.22, y + 0.12, 0.19], [0.22, y + 0.12, 0.19], 0.03, '#e09aa8', 1, CLOTH, 'tube'); });
      both(s => { const e = [s * (0.4 - hot * 0.16), 0.17 + hot * 0.24 - min(0, hit) * 0.44, 0.3 + hot * 0.2]; chain(k, [[s * 0.36, 0.58, 0.02], [s * 0.48, 0.38 - min(0, hit) * 0.18, 0.14], e], 0.25, 0.2, skin, 0.96, STONE); k.lump(e, [0.24, 0.19, 0.24], skin, 1.14, STONE); for (let i = 0; i < 3; i++) k.lump([e[0] + (i - 1) * 0.07, e[1] - 0.03, e[2] + 0.1], [0.075, 0.1, 0.09], skin, 1.24, STONE); });
    }); both(s => { k.lump([s * 0.24, 0.07, 0.3], [0.27, 0.15, 0.32], lead, 1.2, STONE); k.lump([s * 0.24, 0.1, 0.24], [0.29, 0.13, 0.2], '#d8a0b0', 1, CLOTH); });
    for (let i = 0; i < 8; i++) { const u = (t * 0.07 + i / 8) % 1, a = i * 2.4 + t * 0.12; k.lump([cos(a) * 0.56, 0.12 + u * 0.92, sin(a) * 0.36], [0.03, 0.03, 0.03], glow, 1 - u * 0.4, EMISSIVE); } return k.parts; },
  // Seven o'clock, twelve years ago. A scarf round its bells, and it rings inwards.
  alarmclock: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, brass = '#f4c860', shake = sin(t * 9) * (0.006 + hot * 0.012), y = 0.46, r = 0.29, scarf = '#6a92c8';
    both(s => { k.limb([s * 0.15, y - 0.2, 0], [s * 0.25, 0.07, 0.02], 0.08, brass, 1, METAL, 'tube'); k.lump([s * 0.26, 0.05 + max(0, sin(t * 1.6 + s * 1.57)) ** 4 * 0.03, 0.05], [0.17, 0.1, 0.24], brass, 1.12, METAL); });
    hinge(k, [0, 0.14, 0], [hot * 0.3 + min(0, hit) * 0.26 - hurt * 0.14, sin(t * 0.5) * 0.07, sin(t * 1.2) * 0.03], () => {
      k.limb([shake, y, -0.15], [shake, y, 0.13], [r * 2, r * 2], skin, 1, METAL, 'tube'); ring(k, [shake, y, 0.13], r * 0.98, 0.07, brass, 1.08, METAL, 16, PI / 2); k.limb([shake, y, 0.12], [shake, y, 0.145], [r * 1.72, r * 1.72], '#fff6e0', 1.02, SNOW, 'tube');
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; k.lump([shake + sin(a) * r * 0.7, y + cos(a) * r * 0.7, 0.155], i % 3 ? [0.026, 0.026, 0.02] : [0.045, 0.045, 0.02], '#4a3038', 1, METAL); }
      // One minute to seven, still. The two hands do for a moustache.
      stare(k, [shake, y + 0.06, 0.16], 0.09, 0.105, glow, t); both(s => k.limb([shake + s * 0.03, y + 0.135 + hot * 0.012, 0.165], [shake + s * 0.15, y + 0.15 - hot * 0.02, 0.155], 0.032, '#4a3038', 1, METAL, 'tube')); k.limb([shake, y - 0.03, 0.17], [shake - 0.12, y - 0.115, 0.165], [0.045, 0.02], '#4a3038', 1, METAL, 'cone'); k.limb([shake, y - 0.03, 0.172], [shake + 0.02, y + 0.16, 0.165], [0.026, 0.015], '#c84a40', 1, METAL, 'cone'); k.lump([shake, y - 0.03, 0.175], [0.055, 0.055, 0.03], brass, 1.2, METAL); k.lump([shake, y - 0.13, 0.16], [0.12, 0.03 + hot * 0.07, 0.02], '#8a3a40', 1, CLOTH);
      // Two bells, a hammer between them, and the scarf that keeps them apart.
      both(s => { const bx = s * 0.18 + shake * 2; k.limb([s * 0.13, y + 0.23, 0], [bx, y + 0.31, 0], 0.05, brass, 0.9, METAL, 'tube'); k.lump([bx, y + 0.36, 0], [0.25, 0.19, 0.24], brass, 1.08, METAL); k.lump([bx + s * 0.02, y + 0.45, 0], [0.06, 0.06, 0.06], brass, 1.3, METAL); });
      const wag = sin(t * 7) * (0.02 + hot * 0.06); k.limb([0, y + 0.26, 0], [wag, y + 0.42, 0], 0.03, '#8a94a8', 1, METAL, 'tube'); k.lump([wag, y + 0.43, 0], [0.09, 0.08, 0.08], skin, 1.2, METAL);
      for (let i = 0; i < 9; i++) { const u = (i - 4) / 4; k.limb([(u - 0.13) * 0.32, y + 0.335 + (i % 2) * 0.02, 0.1 - u * u * 0.04], [(u + 0.13) * 0.32, y + 0.345 + (i % 2) * 0.02, 0.1 - u * u * 0.04], [0.1, 0.08], i % 2 ? '#f4ead8' : scarf, 1, CLOTH, 'block'); } k.lump([0.06, y + 0.33, 0.15], [0.12, 0.12, 0.08], scarf, 1.1, CLOTH); chain(k, [[0.07, y + 0.3, 0.15], [0.12, y + 0.2, 0.19], [0.13 + sin(t * 1.1) * 0.02, y + 0.09, 0.18]], 0.09, 0.1, scarf, 0.95, CLOTH); for (let i = 0; i < 4; i++) k.limb([0.09 + i * 0.03 + sin(t * 1.1) * 0.02, y + 0.09, 0.18], [0.085 + i * 0.034 + sin(t * 1.1) * 0.024, y + 0.04, 0.18], 0.016, '#f4ead8', 1, CLOTH, 'tube');
      both(s => { const e = [s * (0.46 - hot * 0.16), y - 0.06 + sin(t * 1.3 + s) * 0.03 + hot * 0.16 - min(0, hit) * 0.34, 0.16 + hot * 0.3]; chain(k, [[s * 0.29, y + 0.04, 0], [s * 0.43, y - 0.04 - min(0, hit) * 0.1, 0.06], e], 0.055, 0.055, '#8a94a8', 1.1, METAL); k.lump(e, [0.12, 0.11, 0.12], '#fff6ea', 1, CLOTH); k.limb([e[0] - s * 0.04, e[1] + 0.02, e[2]], [e[0] - s * 0.09, e[1] + 0.05, e[2] + 0.02], 0.04, '#fff6ea', 1, CLOTH, 'tube'); });
      // The key turns in its back.
      const a = t * 0.8; k.limb([0, y, -0.15], [0, y, -0.25], 0.04, brass, 1, METAL, 'tube'); both(s => k.lump([cos(a) * s * 0.08, y + sin(a) * s * 0.08, -0.26], [0.11, 0.11, 0.04], brass, 1.15, METAL));
    }); return k.parts; },
  // A plate, a quarrel, three trumpets and a dog, shut in together for twelve years.
  racket: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, brass = '#f4c45a', copper = skin, tin = '#a8b4c8', red = '#d8503f', beat = max(0, sin(t * 2)) ** 8;
    both(s => { const st = max(0, sin(t * 1.0 + s * 1.57)) ** 3 * 0.03; k.limb([s * 0.17, 0.02 + st, 0.03], [s * 0.17, 0.17 + st, 0.03], [0.27, 0.27], s > 0 ? copper : tin, 1, METAL, 'tube'); k.limb([s * 0.17, 0.16 + st, 0.03], [s * 0.17, 0.185 + st, 0.03], [0.3, 0.3], s > 0 ? copper : tin, 1.35, METAL, 'tube'); k.limb([s * 0.28, 0.12 + st, 0.03], [s * 0.42, 0.13 + st, 0.05], 0.04, '#4a3a34', 1, WOOD, 'tube'); k.limb([s * 0.16, 0.18 + st, 0.02], [s * 0.14, 0.3, 0], 0.13, '#8a6a50', 1, WOOD, 'tube'); });
    hinge(k, [0, 0.26, 0], [hot * 0.3 + min(0, hit) * 0.2 - hurt * 0.12, sin(t * 0.5) * 0.06, sin(t * 0.9) * 0.03], () => {
      // The belly is a drum, the chest a door that was slammed, the shoulders two lids.
      k.limb([0, 0.27, 0], [0, 0.49, 0], [0.54, 0.42], red, 1, WOOD, 'tube'); for (const y of [0.27, 0.48]) k.limb([0, y, 0], [0, y + 0.03, 0], [0.58, 0.46], brass, 1.05, METAL, 'tube'); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, b = a + TAU / 20; k.limb([sin(a) * 0.28, 0.29, cos(a) * 0.22], [sin(b) * 0.28, 0.49, cos(b) * 0.22], 0.02, '#fff0d4', 1, CLOTH, 'tube'); }
      k.limb([0, 0.49, 0], [0, 0.73, 0], [0.46, 0.26], '#7a5238', 1, WOOD, 'block'); both(s => k.limb([s * 0.11, 0.52, 0.135], [s * 0.11, 0.7, 0.135], [0.16, 0.02], '#9a6c48', 1.1, WOOD, 'block')); k.lump([0.19, 0.6, 0.15], [0.05, 0.05, 0.05], brass, 1.2, METAL); k.limb([-0.05, 0.56, 0.15], [0.07, 0.68, 0.15], 0.018, '#3a241c', 1, CLOTH, 'tube');
      both(s => { k.lump([s * 0.3, 0.73, 0], [0.32, 0.1, 0.32], s > 0 ? tin : copper, 1.15, METAL); k.lump([s * 0.3, 0.79, 0], [0.07, 0.07, 0.07], '#3a2c30', 1, WOOD); });
      // The mouth is a gramophone, and the whole of it is open.
      const y = 0.82, z = 0.05; hinge(k, [0, y - 0.06, 0], [sin(t * 0.8) * 0.05 + hot * 0.14, sin(t * 0.45) * 0.12, sin(t * 1.1) * 0.03], () => {
        k.lump([0, y + 0.02, -0.02], [0.3, 0.22, 0.26], copper, 1.1, METAL); const wide = 0.15 + beat * 0.012 + hot * 0.05; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, b = a + TAU / 12, c = i % 2 ? brass : '#ffdc8a'; k.limb([cos(a) * 0.06, y - 0.05 + sin(a) * 0.05, z + 0.08], [cos(a) * wide, y - 0.05 + sin(a) * wide * 0.72, z + 0.2], [0.09, 0.03], c, 1, METAL, 'block'); k.limb([cos(a) * wide, y - 0.05 + sin(a) * wide * 0.72, z + 0.2], [cos(b) * wide, y - 0.05 + sin(b) * wide * 0.72, z + 0.2], 0.035, brass, 1.25, METAL, 'tube'); } k.lump([0, y - 0.05, z + 0.12], [0.16, 0.12, 0.06], '#3a1418', 1, CLOTH); k.lump([0, y - 0.09, z + 0.15], [0.09, 0.04, 0.06], red, 1.1, SNOW);
        stare(k, [0, y + 0.1, 0.11], 0.09, 0.1, glow, t); both(s => k.limb([s * 0.02, y + 0.15 - hot * 0.02, 0.13], [s * 0.17, y + 0.19, 0.1], 0.04, '#4a2a24', 1, METAL, 'tube'));
        // Three trumpets for hair. They have never agreed.
        for (const [x, l, i] of [[-0.12, 0.16, 0], [0.01, 0.22, 1], [0.14, 0.15, 2]]) { const q = x + sin(t * 1.3 + i * 2) * 0.015, top = y + 0.13 + l; k.limb([x * 0.6, y + 0.1, -0.03], [q * 1.4, top, -0.05], 0.04, brass, 1.05, METAL, 'tube'); k.limb([q * 1.45, top + 0.05, -0.05], [q * 1.38, top - 0.05, -0.05], [0.15, 0.15], brass, 1.2, METAL, 'cone'); k.limb([q * 1.45, top + 0.045, -0.05], [q * 1.46, top + 0.055, -0.05], [0.14, 0.14], '#5a3018', 1, CLOTH, 'tube'); } });
      // A cymbal in each hand, and a small bell round the wrist.
      both(s => { const clash = s * (0.44 - hot * 0.3) , e = [clash, 0.5 + sin(t * 1.0 + s) * 0.02 + hot * 0.12 - min(0, hit) * 0.4, 0.22 + hot * 0.24]; chain(k, [[s * 0.33, 0.68, 0], [s * 0.45, 0.5 - min(0, hit) * 0.16, 0.08], e], 0.12, 0.1, '#8a6a50', 1, WOOD); k.lump(e, [0.12, 0.11, 0.12], '#fff2e2', 1, CLOTH); k.limb([e[0] - s * 0.05, e[1], e[2] + 0.02], [e[0] - s * 0.075, e[1], e[2] + 0.02], [0.32, 0.32], brass, 1.1, METAL, 'tube'); k.lump([e[0] - s * 0.03, e[1], e[2] + 0.02], [0.08, 0.12, 0.12], brass, 1.3, METAL); k.lump([e[0] + s * 0.03, e[1] - 0.09, e[2] - 0.04], [0.07, 0.08, 0.07], tin, 1.2, METAL); });
      // The dog looks out of the drum, and gives its opinion.
      const b = max(0, sin(t * 2 + 1)) ** 10 * 0.03; k.lump([0.2, 0.52 + b, 0.2], [0.14, 0.12, 0.14], '#c89a68', 1, SOIL); k.lump([0.2, 0.505 + b, 0.27], [0.07, 0.06, 0.08], '#f4e2c4', 1, SOIL); k.lump([0.2, 0.52 + b, 0.31], [0.03, 0.025, 0.025], '#1c1418', 1, CRYSTAL); both(s => { k.lump([0.2 + s * 0.035, 0.55 + b, 0.262], [0.022, 0.026, 0.02], '#1c1418', 1, CRYSTAL); k.limb([0.2 + s * 0.055, 0.57 + b, 0.2], [0.2 + s * 0.085, 0.5 + b, 0.22], [0.045, 0.03], '#7a4a30', 1, SOIL, 'tube'); });
    });
    // What it is made of, on its way out: the noise itself, in rings.
    for (let i = 0; i < 3; i++) { const u = (t * 0.35 + i / 3) % 1; ring(k, [0, 0.77, 0.3 + u * 0.3], 0.13 + u * 0.24, 0.022 * (1 - u * 0.6), glow, 1 - u * 0.5, EMISSIVE, 14, PI / 2); } return k.parts; },
  // Four million jumps. Somebody dropped off before the end, and left it in the air.
  countsheep: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, dark = '#4a4258', up = 0.09 + abs(sin(t * 0.9)) * 0.05 + hot * 0.06;
    // Its fence comes with it. One never knows.
    both(s => { k.limb([s * 0.5, 0, 0.12], [s * 0.5, 0.34, 0.12], [0.075, 0.075], '#c89668', 1, WOOD, 'block'); k.limb([s * 0.5, 0.33, 0.12], [s * 0.5, 0.39, 0.12], [0.08, 0.08], '#c89668', 1.15, WOOD, 'cone'); }); for (const y of [0.13, 0.25]) k.limb([-0.56, y, 0.13], [0.56, y + 0.012, 0.13], [0.055, 0.04], '#dcae80', 1, WOOD, 'block');
    hinge(k, [0, 0.4 + up, 0], [hot * 0.36 + min(0, hit) * 0.3 - hurt * 0.14, sin(t * 0.4) * 0.05, sin(t * 0.7) * 0.04], () => {
      both(s => { for (const [z, f] of [[0.2, 1], [-0.24, -1]]) { const w = sin(t * 0.9 + z * 4) * 0.02; k.limb([s * 0.14, 0.32 + up, z * 0.8], [s * 0.15, 0.16 + up, z + f * (0.06 + hot * 0.06) + w], 0.075, dark, 1, SOIL, 'tube'); k.lump([s * 0.15, 0.135 + up, z + f * (0.075 + hot * 0.06) + w], [0.1, 0.075, 0.12], '#2a2434', 1.1, METAL); } });
      // The wool, in curls, brushed by twelve years of being counted.
      k.lump([0, 0.47 + up, -0.03], [0.54, 0.44, 0.62], skin, 0.96, SNOW); for (let i = 0; i < 26; i++) { const u = (i + 0.5) / 26, a = i * 2.4, ph = 1 - u * 1.6, rr = sqrtOf(1 - ph * ph); k.lump([cos(a) * rr * 0.27, 0.47 + up + ph * 0.22 + sin(t * 0.8 + i) * 0.004, -0.03 + sin(a) * rr * 0.31], [0.19, 0.17, 0.19], skin, 0.93 + (i % 3) * 0.08, SNOW); } k.lump([0, 0.5 + up, -0.36], [0.13, 0.15, 0.12], skin, 1.1, SNOW);
      // The number, on a cloth. It has been rubbed out.
      k.limb([-0.17, 0.53 + up, 0.262], [0.17, 0.53 + up, 0.262], [0.19, 0.03], '#fffaf0', 1, CLOTH, 'block'); for (const x of [-0.1, 0, 0.1]) { k.limb([x - 0.03, 0.5 + up, 0.285], [x + 0.03, 0.56 + up, 0.285], 0.02, x ? '#c8b8b8' : '#d8584c', 1, CLOTH, 'tube'); }
      const y = 0.72 + up, z = 0.28; hinge(k, [0, y - 0.08, z - 0.1], [sin(t * 0.7) * 0.06 + hot * 0.2, sin(t * 0.45) * 0.14, sin(t * 0.8) * 0.06], () => {
        k.limb([0, y - 0.13, z - 0.12], [0, y, z - 0.02], 0.2, skin, 0.95, SNOW, 'tube'); k.lump([0, y, z], [0.21, 0.23, 0.23], dark, 1.05, SOIL); k.lump([0, y - 0.06, z + 0.09], [0.15, 0.13, 0.13], dark, 1.35, SOIL); both(s => { k.eye([s * 0.075, y + 0.04, z + 0.09], 0.085, glow); k.lump([s * 0.075 + sin(t * 0.6) * 0.012, y + 0.035, z + 0.125], [0.034, 0.042, 0.02], '#181420', 1, CRYSTAL); k.lump([s * 0.075, y + 0.075, z + 0.09], [0.1, 0.045, 0.08], dark, 1.5, SOIL); k.limb([s * 0.09, y + 0.05, z - 0.02], [s * 0.25, y - 0.01 + sin(t * 1.2 + s) * 0.015, z], [0.09, 0.05], dark, 1.2, SOIL, 'cone'); k.lump([s * 0.03, y - 0.045, z + 0.155], [0.02, 0.02, 0.015], '#181420', 1, CRYSTAL);
          // Horns curled like two full stops.
          for (let i = 0; i < 7; i++) { const a = i / 7 * 5.2 + 1.4, b = (i + 1) / 7 * 5.2 + 1.4, q = 0.1 - i * 0.009; k.limb([s * (0.13 + i * 0.012), y + 0.05 + sin(a) * q, z - 0.03 + cos(a) * q], [s * (0.142 + i * 0.012), y + 0.05 + sin(b) * (q - 0.009), z - 0.03 + cos(b) * (q - 0.009)], 0.07 - i * 0.006, '#e8c890', 1 + (i % 2) * 0.16, SOIL, 'tube'); } });
        k.limb([-0.04, y - 0.1, z + 0.15], [0.04, y - 0.1, z + 0.15], [0.02 + hot * 0.06, 0.02], '#181420', 1, CLOTH, 'block'); for (const [x, q, d] of [[-0.07, 0.13, -0.01], [0.06, 0.14, 0], [0, 0.17, -0.03], [0, 0.12, 0.04]]) k.lump([x, y + q, z + d], [0.14, 0.12, 0.14], skin, 1.08, SNOW); });
    });
    // The numbers it tried on, going round.
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + t * 0.25, x = cos(a) * 0.5, z = sin(a) * 0.36, y = 0.9 + sin(t * 0.8 + i * 2) * 0.05; k.limb([x, y - 0.045, z], [x, y + 0.045, z], [0.028, 0.02], glow, 1, EMISSIVE, 'block'); if (i % 2) k.limb([x + 0.05, y - 0.045, z], [x + 0.05, y + 0.045, z], [0.028, 0.02], glow, 1, EMISSIVE, 'block'); } return k.parts; },
  // Every hush said over a cradle, one on top of the other. A finger, and behind it a mouth.
  greathush: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, pale = '#c8d0f0', deep = '#343a60', face = '#e6e4f2', br = sin(t * 0.6) * 0.01;
    // A dressing gown that never touches the floor: it would rustle.
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, w = sin(t * 0.8 + i * 1.3) * 0.02; k.limb([sin(a) * 0.17, 0.42, cos(a) * 0.14], [sin(a) * (0.32 + w), 0.05 + (i % 2) * 0.03, cos(a) * (0.26 + w)], [0.19, 0.06], i % 2 ? skin : deep, i % 2 ? 1 : 1.35, CLOTH, 'block'); }
    hinge(k, [0, 0.34, 0], [0.05 + hot * 0.24 + min(0, hit) * 0.18 - hurt * 0.12, sin(t * 0.4) * 0.06, sin(t * 0.55) * 0.03], () => {
      k.limb([0, 0.34, 0], [0, 0.66 + br, 0], [0.4, 0.29], skin, 1.05, CLOTH, 'tube'); k.limb([0, 0.42, 0], [0, 0.46, 0], [0.43, 0.32], pale, 0.9, CLOTH, 'tube'); chain(k, [[0.05, 0.43, 0.16], [0.08, 0.33, 0.18], [0.07 + sin(t) * 0.01, 0.23, 0.19]], 0.04, 0.03, pale, 1, CLOTH); k.lump([0.07 + sin(t) * 0.01, 0.2, 0.19], [0.06, 0.09, 0.06], pale, 1.1, CLOTH); both(s => chain(k, [[s * 0.03, 0.46, 0.155], [s * 0.1, 0.6, 0.14], [s * 0.14, 0.71, 0.08]], 0.08, 0.1, pale, 1, CLOTH));
      k.lump([0, 0.67 + br, 0], [0.52, 0.17, 0.3], skin, 1.15, CLOTH);
      // Letters all over the cloth: a c, an h, a u, a t, whispered so often they stayed.
      for (const [x, y, v] of [[-0.13, 0.54, 0], [0.12, 0.56, 1], [-0.12, 0.38, 2], [0.13, 0.38, 0]]) { k.limb([x - 0.025, y - 0.03, 0.15], [x - 0.025, y + 0.03, 0.15], [0.018, 0.012], glow, 0.8, EMISSIVE, 'block'); if (v) k.limb([x - 0.025, y + (v === 1 ? 0 : -0.028), 0.15], [x + 0.03, y + (v === 1 ? 0 : -0.028), 0.15], [0.016, 0.012], glow, 0.8, EMISSIVE, 'block'); }
      const y = 0.84 + br * 2; hinge(k, [0, y - 0.1, 0], [0.1 + hot * 0.14, 0, sin(t * 0.5) * 0.06], () => {
        k.limb([0, y - 0.15, 0], [0, y - 0.05, 0], 0.13, face, 0.85, SNOW, 'tube'); k.lump([0, y, 0.01], [0.29, 0.33, 0.27], face, 1, SNOW); k.lump([0, y - 0.08, 0.03], [0.22, 0.18, 0.22], face, 0.96, SNOW); both(s => { k.lump([s * 0.07, y + 0.035, 0.115], [0.1, 0.075, 0.05], deep, 1.2, CLOTH); k.eye([s * 0.07, y + 0.032, 0.138], 0.062 + hot * 0.02, glow); k.limb([s * 0.02, y + 0.095 + hot * 0.01, 0.135], [s * 0.125, y + 0.115 - hot * 0.02, 0.1], 0.026, deep, 1.1, CLOTH, 'tube'); k.lump([s * 0.14, y, 0], [0.05, 0.09, 0.07], face, 0.94, SNOW); }); k.limb([0, y + 0.04, 0.13], [0, y - 0.03, 0.17], [0.045, 0.05], face, 1.06, SNOW, 'cone'); k.lump([0, y - 0.09, 0.135], [0.06, 0.028 + hot * 0.06, 0.03], '#8a4a6a', 1, SNOW);
        // Curlers and a net: it was woken once, and never forgave.
        for (let i = 0; i < 6; i++) { const a = (i - 2.5) * 0.5; k.limb([sin(a) * 0.13 - 0.03, y + 0.13 + cos(a) * 0.045, 0.05], [sin(a) * 0.13 + 0.03, y + 0.13 + cos(a) * 0.045, 0.05], 0.075, i % 2 ? '#e0a0b8' : pale, 1.05, CLOTH, 'tube'); k.limb([sin(a) * 0.14 - 0.03, y + 0.1 + cos(a) * 0.045, -0.07], [sin(a) * 0.14 + 0.03, y + 0.1 + cos(a) * 0.045, -0.07], 0.08, i % 2 ? pale : '#e0a0b8', 0.95, CLOTH, 'tube'); } });
      // One hand is for the finger. It is held before the mouth, and it is as long as a branch.
      const lift = min(0, hit), f = [0.0 + hot * 0.04, y - 0.16 - lift * 0.12, 0.29 + hot * 0.24]; chain(k, [[0.24, 0.66, 0.02], [0.35, 0.55 - lift * 0.1, 0.16], f], 0.13, 0.09, skin, 1, CLOTH); k.limb([f[0] + 0.05, f[1] - 0.03, f[2] - 0.03], [f[0] + 0.02, f[1], f[2]], 0.13, pale, 1, CLOTH, 'tube'); k.lump(f, [0.115, 0.1, 0.09], face, 1.05, SNOW); chain(k, [[f[0] - 0.01, f[1] + 0.03, f[2]], [f[0] - 0.012, f[1] + 0.1, f[2] - 0.01 + hot * 0.04], [f[0] - 0.012, f[1] + 0.175, f[2] - 0.03 + hot * 0.1]], 0.05, 0.036, face, 1.1, SNOW); for (let i = 0; i < 3; i++) k.lump([f[0] + 0.02 + i * 0.025, f[1] + 0.01 - i * 0.02, f[2] + 0.04], [0.04, 0.045, 0.045], face, 0.98, SNOW);
      const e = [-0.34 + hot * 0.12, 0.48 + sin(t * 0.8) * 0.025 + hot * 0.12 - lift * 0.3, 0.2 + hot * 0.22]; chain(k, [[-0.24, 0.66, 0.02], [-0.37, 0.55, 0.08], e], 0.13, 0.09, skin, 1, CLOTH); k.limb([e[0], e[1], e[2] - 0.05], [e[0], e[1], e[2] - 0.01], 0.13, pale, 1, CLOTH, 'tube'); k.lump(e, [0.1, 0.05, 0.12], face, 1.05, SNOW); for (let i = 0; i < 4; i++) k.limb([e[0] + (i - 1.5) * 0.028, e[1], e[2] + 0.05], [e[0] + (i - 1.5) * 0.04, e[1] - 0.012 + sin(t * 1.1 + i) * 0.008, e[2] + 0.14], 0.026, face, 1.08, SNOW, 'tube');
    });
    for (let i = 0; i < 9; i++) { const u = (t * 0.09 + i / 9) % 1, a = i * 2.4 + t * 0.15; k.lump([cos(a) * 0.46, 1.02 - u * 0.98, sin(a) * 0.32], [0.035, 0.035, 0.035], '#f4f6ff', 1.05, SNOW); } return k.parts; },
  // --- The country that goes backwards ----------------------------------------------------
  // A boomerang thrown in anger. It came back, it stands on its two tips, and it wants a name.
  boomerang: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, dark = '#7a3a24', pale = '#f4d8a0', blue = '#5aa0dc', y = 0.84 + sin(t * 1.2) * 0.012 - hurt * 0.08;
    hinge(k, [0, 0.1, 0], [hot * 0.5 + min(0, hit) * 0.36 - hurt * 0.18, sin(t * 0.5) * 0.09 + hot * 0.5, sin(t * 0.9) * 0.035], () => {
      // Two arms, six lengths each, banded with paint; the edge is thinner than the back.
      both(s => { const at = q => [s * (0.05 + q * 0.42 + sin(q * PI) * 0.05), y - q * q * 0.3 - q * 0.48, sin(q * 3 + t * 0.7) * 0.012]; for (let i = 0; i < 6; i++) { const c = i === 2 ? blue : i === 4 ? pale : skin; k.limb(at(i / 6), at((i + 1.12) / 6), [0.27 - i * 0.018, 0.13 - i * 0.008], c, 0.94 + (i % 2) * 0.1, WOOD, 'tube'); k.limb([at(i / 6)[0] - s * 0.09, at(i / 6)[1] - 0.05, 0.05], [at((i + 1) / 6)[0] - s * 0.09, at((i + 1) / 6)[1] - 0.05, 0.05], 0.05, dark, 1, WOOD, 'tube'); } for (const q of [0.38, 0.72]) for (const u of [-1, 0, 1]) k.lump([at(q)[0] + u * 0.06, at(q)[1] + u * s * 0.03, 0.075], [0.035, 0.035, 0.03], pale, 1.1, SNOW); });
      k.lump([0, y + 0.02, 0], [0.34, 0.26, 0.17], skin, 1.08, WOOD); k.lump([0, y + 0.1, -0.01], [0.22, 0.12, 0.13], dark, 1.1, WOOD);
      // A face at the bend, and a bump: it met somebody on the way back.
      stare(k, [0, y + 0.015, 0.09], 0.085, 0.105, glow, t); both(s => k.limb([s * 0.02, y + 0.065 - hot * 0.02, 0.125], [s * 0.155, y + 0.115, 0.1], 0.04, '#3a1c14', 1, WOOD, 'tube')); k.limb([-0.07, y - 0.085, 0.09], [0.07, y - 0.075 - hot * 0.03, 0.09], [0.035 + hot * 0.05, 0.03], '#3a1c14', 1, WOOD, 'tube'); for (const q of [-1, 0, 1]) k.limb([q * 0.045, y - 0.07, 0.11], [q * 0.045, y - 0.1, 0.11], 0.026, '#fff4dc', 1, SNOW, 'cone');
      k.lump([0.1, y + 0.17, 0.02], [0.1, 0.09, 0.09], '#e8788a', 1.05, CLOTH); k.limb([0.05, y + 0.17, 0.065], [0.15, y + 0.19, 0.065], [0.04, 0.02], '#fff0d8', 1, SNOW, 'block'); k.limb([0.09, y + 0.14, 0.07], [0.11, y + 0.22, 0.07], [0.04, 0.02], '#fff0d8', 1, SNOW, 'block');
      both(s => { const e = [s * (0.42 - hot * 0.12), 0.56 + sin(t * 1.3 + s) * 0.03 + hot * 0.2 - min(0, hit) * 0.3, 0.16 + hot * 0.34]; k.limb([s * 0.26, y - 0.24, 0.05], e, 0.05, dark, 1.1, WOOD, 'tube'); k.lump(e, [0.13, 0.12, 0.12], pale, 1.02, CLOTH); });
    });
    // The road it drew in the air, still turning.
    for (let i = 0; i < 9; i++) { const a = t * 0.8 + i * 0.26, r = 0.56; k.limb([cos(a) * r, 0.42 + sin(a * 0.5) * 0.14, sin(a) * r * 0.6 - 0.1], [cos(a + 0.2) * r, 0.42 + sin((a + 0.2) * 0.5) * 0.14, sin(a + 0.2) * r * 0.6 - 0.1], [0.02 + i * 0.004, 0.014], i % 2 ? '#fff2cc' : blue, 0.9, CRYSTAL, 'tube'); } return k.parts; },
  // A crayfish as big as a calf. Walking backwards was her idea.
  crayfish: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, dark = '#8a2430', pale = '#ffb890', y = 0.34 + sin(t * 1.3) * 0.012 - hurt * 0.06, z = hot * 0.1 + min(0, hit) * 0.1;
    // The tail comes up behind, six rings and a fan, like a hand about to slap.
    const ring6 = i => { const u = i / 6, a = u * 1.9 + sin(t * 0.9) * 0.05 * u; return [sin(t * 0.7 + i) * 0.012, y + 0.02 + sin(a) * 0.36 * u * 1.3, z - 0.2 - u * 0.44 + u * u * 0.2]; }; for (let i = 0; i < 6; i++) { k.limb(ring6(i), ring6(i + 1), [0.4 - i * 0.034, 0.28 - i * 0.022], skin, 0.9 + (i % 2) * 0.18, SOIL, 'tube'); const a = ring6(i); both(s => k.limb([a[0] + s * (0.19 - i * 0.015), a[1] - 0.03, a[2]], [a[0] + s * (0.27 - i * 0.015), a[1] - 0.09, a[2] - 0.03], 0.05, dark, 1.1, SOIL, 'cone')); }
    const tip = ring6(6); for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.42; k.limb(tip, [tip[0] + sin(a) * 0.27, tip[1] + 0.09 + cos(a) * 0.17, tip[2] + 0.02 + sin(t * 1.1 + i) * 0.015], [0.15, 0.05], i % 2 ? pale : skin, 1.04, SOIL, 'tube'); }
    k.lump([0, y + 0.03, z], [0.46, 0.34, 0.54], skin, 1, SOIL); k.lump([0, y + 0.13, z - 0.02], [0.34, 0.2, 0.44], skin, 1.22, SOIL); k.lump([0, y - 0.07, z + 0.04], [0.4, 0.18, 0.44], pale, 0.95, SOIL); k.limb([0, y + 0.2, z + 0.06], [0, y + 0.12, z + 0.4], 0.12, skin, 1.12, SOIL, 'cone'); for (const [x, q] of [[-0.12, 0], [0.12, -0.04], [0, -0.14]]) k.lump([x, y + 0.2, z + q], [0.06, 0.05, 0.06], pale, 1.05, SOIL);
    both(s => {
      // Eyes on stalks, one brow each: she takes it personally.
      const e = [s * 0.13, y + 0.31 + sin(t * 1.1 + s) * 0.01, z + 0.2]; k.limb([s * 0.1, y + 0.14, z + 0.16], e, 0.06, skin, 1.1, SOIL, 'tube'); k.eye(e, 0.13, glow); k.lump([e[0] + sin(t * 0.6) * 0.012, e[1], e[2] + 0.055], [0.05, 0.065, 0.035], '#200a10', 1, CRYSTAL); k.limb([e[0] - s * 0.06, e[1] + 0.05, e[2] + 0.04], [e[0] + s * 0.06, e[1] + 0.085, e[2] + 0.02], 0.035, dark, 1, SOIL, 'tube');
      chain(k, [[s * 0.07, y + 0.05, z + 0.32], [s * 0.3, y + 0.36, z + 0.42 + sin(t * 0.8 + s) * 0.03], [s * 0.52, y + 0.5 + sin(t * 1.2 + s) * 0.04, z + 0.2]], 0.032, 0.016, dark, 1.3, SOIL);
      for (let i = 0; i < 4; i++) { const zz = z + 0.14 - i * 0.12, sw = sin(t * 1.4 + i * 1.6 + s) * 0.03; chain(k, [[s * 0.17, y - 0.05, zz], [s * (0.38 + i * 0.015), y + 0.05, zz - 0.02 + sw], [s * (0.47 + i * 0.02), 0.03 + max(0, sw) * 0.8, zz - 0.05 + sw]], 0.06, 0.035, i % 2 ? skin : dark, 1.12, SOIL); }
      // The great claws: two fingers that shut with the blow.
      const open = 0.1 + sin(t * 1.5 + s) * 0.02 - min(0, hit) * 0.1 - hot * 0.07, w = [s * (0.4 - hot * 0.14), y + 0.2 + hot * 0.12 - min(0, hit) * 0.22 + sin(t + s) * 0.015, z + 0.36 + hot * 0.3]; chain(k, [[s * 0.18, y + 0.02, z + 0.18], [s * 0.42, y + 0.02, z + 0.2], w], 0.12, 0.13, skin, 0.94, SOIL); k.lump(w, [0.24, 0.22, 0.2], skin, 1.12, SOIL); k.limb([w[0] + s * 0.05, w[1] + 0.03, w[2] + 0.03], [w[0] + s * (0.03 + open), w[1] + 0.27, w[2] + 0.1], [0.15, 0.12], skin, 1.06, SOIL, 'cone'); k.limb([w[0] - s * 0.05, w[1] + 0.03, w[2] + 0.03], [w[0] - s * open, w[1] + 0.22, w[2] + 0.11], [0.11, 0.1], pale, 1, SOIL, 'cone'); });
    k.lump([0, y - 0.02, z + 0.34], [0.12, 0.08, 0.08], dark, 1, SOIL); return k.parts; },
  // A parcel nobody wanted, nine years on the road. Something inside went off.
  parcel: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, dark = '#7a5230', string = '#f0dcb0', red = '#d8483c', y = 0.5, open = 0.12 + sin(t * 1.1) * 0.03 + hot * 0.4 - min(0, hit) * 0.16;
    both(s => { foot(k, s, 0.18, 0.08, 0.17, dark, t, SOIL); k.limb([s * 0.16, 0.24, 0], [s * 0.18, 0.08, 0.02], 0.1, dark, 1.2, SOIL, 'tube'); });
    hinge(k, [0, 0.12, 0], [hot * 0.34 + min(0, hit) * 0.26 - hurt * 0.16, sin(t * 0.5) * 0.07, sin(t * 0.9) * 0.04], () => {
      k.limb([0, 0.18, 0], [0, 0.8, 0], [0.74, 0.54], skin, 1, SOIL, 'block'); both(s => { k.limb([s * 0.35, 0.18, 0.26], [s * 0.35, 0.8, 0.26], [0.06, 0.06], skin, 0.78, SOIL, 'block'); k.limb([s * 0.375, 0.24, 0], [s * 0.375, 0.74, 0], [0.02, 0.46], skin, 0.86, SOIL, 'block'); }); k.lump([0.2, 0.27, 0.27], [0.24, 0.14, 0.05], dark, 1.2, SOIL);
      // String, twice round, and a knot that was never undone.
      for (const o of [-0.17, 0.17]) k.limb([o, 0.17, 0], [o, 0.82, 0], [0.045, 0.57], string, 1, CLOTH, 'block'); k.limb([-0.39, y - 0.08, 0], [0.39, y - 0.08, 0], [0.045, 0.57], string, 0.94, CLOTH, 'block');
      // Torn at the front: two eyes, in the dark, that have seen every counter in the world.
      k.lump([0, y + 0.13, 0.262], [0.5, 0.21, 0.06], '#1c1210', 1, SOIL); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.limb([cos(a) * 0.2, y + 0.13 + sin(a) * 0.08, 0.275], [cos(a) * 0.28, y + 0.13 + sin(a) * 0.13, 0.32], [0.09, 0.02], skin, 1.24, SOIL, 'cone'); } stare(k, [0, y + 0.13, 0.285], 0.105, 0.115, glow, t);
      // Stamps upon stamps; a round postmark; "retour", in red, three times.
      for (const [x, yy, c, r] of [[-0.27, 0.68, '#5a9ad8', 0], [-0.17, 0.72, '#f0c860', 0.1], [0.28, 0.66, '#d8788c', -0.1], [-0.28, 0.3, '#7ab088', 0.1]]) { k.limb([x, yy - 0.055, 0.285], [x + r * 0.1, yy + 0.055, 0.285], [0.1, 0.02], '#fff6e4', 1, SNOW, 'block'); k.limb([x, yy - 0.035, 0.298], [x + r * 0.1, yy + 0.035, 0.298], [0.065, 0.015], c, 1.05, SNOW, 'block'); } k.limb([-0.12, 0.27, 0.285], [0.16, 0.33, 0.285], [0.075, 0.02], red, 1.05, SOIL, 'block'); for (let i = 0; i < 5; i++) k.limb([-0.08 + i * 0.05, 0.262 + i * 0.011, 0.3], [-0.08 + i * 0.05, 0.31 + i * 0.011, 0.3], [0.02, 0.012], '#fff0dc', 1, SNOW, 'block');
      // Four flaps on top, and what lives under them.
      both(s => hinge(k, [s * 0.36, 0.8, 0], [0, 0, -s * (open + 0.3)], () => { k.limb([s * 0.36, 0.81, 0], [s * 0.02, 0.81, 0], [0.5, 0.04], skin, 1.18, SOIL, 'block'); k.limb([s * 0.03, 0.835, 0], [s * 0.35, 0.835, 0], [0.09, 0.02], '#f4e4b8', 1, CLOTH, 'block'); })); for (let i = 0; i < 5; i++) { const a = i * 1.26 + t * 0.3; k.limb([cos(a) * 0.07, 0.76, sin(a) * 0.06], [cos(a) * (0.13 + open * 0.2), 0.9 + open * 0.26 + sin(t * 1.4 + i) * 0.02, sin(a) * 0.12 + 0.03], [0.05, 0.05], i % 2 ? '#8ac07a' : '#6a9a80', 1.1, CLOTH, 'cone'); }
      both(s => { const e = [s * (0.54 - hot * 0.2), y - 0.1 + sin(t * 1.2 + s) * 0.03 + hot * 0.18 - min(0, hit) * 0.36, 0.14 + hot * 0.4]; chain(k, [[s * 0.36, y, 0.02], [s * 0.5, y - 0.08, 0.05], e], 0.085, 0.075, dark, 1.15, SOIL); k.lump(e, [0.16, 0.14, 0.14], string, 1.02, CLOTH); k.limb([e[0] - 0.07, e[1] + 0.02, e[2] + 0.02], [e[0] + 0.07, e[1] + 0.02, e[2] + 0.02], 0.03, red, 1, CLOTH, 'tube'); });
      const s = sin(t * 1.3) * 0.05; k.limb([0.39, 0.72, 0.16], [0.46 + s, 0.6, 0.22], 0.018, string, 0.9, CLOTH, 'tube'); k.limb([0.46 + s, 0.61, 0.22], [0.5 + s, 0.44, 0.24], [0.13, 0.025], '#fff2d4', 1, SNOW, 'block'); }); return k.parts; },
  // Pain perdu: a loaf nobody came for. It took its bundle and went to look for them.
  lostloaf: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, crumb = '#fbe6b4', dark = '#9a5a24', cloth = '#d84a5c', y = 0.54;
    both(s => { foot(k, s, 0.16, 0.08, 0.17, dark, t, WOOD); chain(k, [[s * 0.14, 0.32, 0], [s * 0.19, 0.2, 0.03], [s * 0.16, 0.08, 0.02]], 0.1, 0.08, skin, 0.9, WOOD); });
    hinge(k, [0, 0.24, 0], [hot * 0.5 + min(0, hit) * 0.34 - hurt * 0.16, sin(t * 0.5) * 0.07, sin(t * 0.85) * 0.045], () => {
      // A country loaf: a dark foot, a gold back, four slashes, and flour in the slashes.
      for (let i = 0; i < 5; i++) { const u = (i - 2) / 2; k.lump([0, y + u * 0.21, 0], [0.76 * sqrtOf(1 - u * u * 0.56), 0.26, 0.54 * sqrtOf(1 - u * u * 0.6)], i ? skin : dark, 0.92 + i * 0.06, SOIL); }
      for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 0.16; chain(k, [[x - 0.05, y + 0.29 - abs(i - 1.5) * 0.045, 0.16], [x, y + 0.34 - abs(i - 1.5) * 0.045, 0.02], [x + 0.05, y + 0.29 - abs(i - 1.5) * 0.045, -0.13]], 0.085, 0.07, crumb, 1.05, SNOW); k.limb([x - 0.06, y + 0.25 - abs(i - 1.5) * 0.045, 0.2], [x - 0.01, y + 0.33 - abs(i - 1.5) * 0.045, 0.06], 0.035, dark, 1, SOIL, 'tube'); }
      const f = 0.25; stare(k, [0, y + 0.1, f], 0.12, 0.115, glow, t); both(s => { k.limb([s * 0.06, y + 0.2 + hot * 0.01, f + 0.01], [s * 0.2, y + 0.165 - hot * 0.02, f - 0.01], 0.04, dark, 0.8, SOIL, 'tube'); k.lump([s * 0.24, y + 0.0, f - 0.03], [0.11, 0.07, 0.04], '#f08a5c', 1, SOIL); });
      // A mouth with a crust round it; a corner of it was tasted.
      k.lump([0, y - 0.06, f + 0.01], [0.3, 0.12 + hot * 0.1, 0.06], dark, 0.7, SOIL); k.lump([0, y - 0.065, f + 0.025], [0.24, 0.07 + hot * 0.1, 0.05], '#4a2014', 1, SOIL); for (let i = 0; i < 5; i++) k.limb([(i - 2) * 0.047, y - 0.02, f + 0.045], [(i - 2) * 0.047, y - 0.06, f + 0.045], 0.036, crumb, 1.05, SNOW, 'cone'); for (const [x, yy] of [[0.31, 0.7], [0.35, 0.62], [0.27, 0.76]]) k.lump([x, yy, 0.1], [0.13, 0.12, 0.15], crumb, 1.04, SNOW);
      // Breadstick arms: one for the way ahead, one for the bundle.
      const e = [-0.5 + hot * 0.24, y + 0.0 + hot * 0.2 - min(0, hit) * 0.34 + sin(t * 1.2) * 0.02, 0.16 + hot * 0.42]; chain(k, [[-0.33, y + 0.05, 0.04], [-0.47, y - 0.06, 0.1], e], 0.095, 0.085, skin, 1.08, SOIL); k.lump(e, [0.15, 0.14, 0.14], skin, 1.2, SOIL); chain(k, [[0.33, y + 0.05, 0.02], [0.47, y + 0.02, 0.08], [0.42, y + 0.2, 0.14]], 0.095, 0.085, skin, 1.08, SOIL); k.lump([0.42, y + 0.2, 0.14], [0.14, 0.14, 0.14], skin, 1.2, SOIL);
      const w = sin(t * 0.9) * 0.03; k.limb([0.36, y + 0.12, 0.24], [0.52, y + 0.42, -0.26], 0.045, '#7a4a2c', 1.1, WOOD, 'tube'); k.lump([0.53 + w, y + 0.3, -0.27], [0.27, 0.25, 0.25], cloth, 1, CLOTH); k.lump([0.53 + w * 0.6, y + 0.43, -0.27], [0.12, 0.08, 0.12], cloth, 1.25, CLOTH); for (const [a, b] of [[0.05, 0.12], [-0.07, 0.1], [0.02, -0.12]]) k.lump([0.53 + w + a, y + 0.3 + b * 0.4, -0.27 + 0.11], [0.05, 0.05, 0.04], '#fff0e0', 1.05, SNOW); both(s => k.limb([0.53 + w, y + 0.42, -0.27], [0.53 + w + s * 0.12, y + 0.5, -0.25], [0.07, 0.03], cloth, 1.2, CLOTH, 'cone')); });
    for (let i = 0; i < 5; i++) { const u = (t * 0.14 + i / 5) % 1; k.lump([cos(i * 2.3) * 0.34, 0.5 - u * 0.48, 0.2 + sin(i * 2.3) * 0.1], [0.035, 0.03, 0.035], i % 2 ? crumb : skin, 1.05, SNOW); } return k.parts; },
  // The Last Word: five of them, in a bubble gone black. Every night it is swallowed, every
  // morning it is a little bigger. It has to have the end of every sentence.
  lastword: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, rim = '#8a7896', red = '#ff6a58', y = 0.62 + sin(t * 0.8) * 0.012;
    // The tail of the bubble is all it stands on: it points at whoever said it.
    chain(k, [[-0.1, 0.36, 0], [-0.2 + sin(t * 0.6) * 0.02, 0.2, 0.03], [-0.13, 0.03, 0.08]], 0.32, 0.07, skin, 0.92, SOIL); chain(k, [[-0.03, 0.34, 0.06], [-0.11 + sin(t * 0.6) * 0.02, 0.19, 0.09], [-0.12, 0.03, 0.11]], 0.06, 0.035, rim, 1, SOIL);
    hinge(k, [0, 0.34, 0], [hot * 0.36 + min(0, hit) * 0.26 - hurt * 0.12, sin(t * 0.4) * 0.05, sin(t * 0.7) * 0.03], () => {
      for (let i = 0; i < 5; i++) { const u = (i - 2) / 2; k.lump([0, y + u * 0.235, 0], [1.02 * sqrtOf(1 - u * u * 0.42), 0.27, 0.36 * sqrtOf(1 - u * u * 0.5)], skin, 0.94 + (i % 2) * 0.1, SOIL); } both(s => k.lump([s * 0.36, y, 0], [0.34, 0.5, 0.3], skin, 0.98, SOIL));
      // Its outline, drawn by somebody who pressed hard.
      for (let i = 0; i < 18; i++) { const at = q => { const a = q / 18 * TAU, c = cos(a), s = sin(a); return [sign(c) * abs(c) ** 0.72 * 0.55, y + sign(s) * abs(s) ** 0.78 * 0.345 + sin(q * 2.7 + t * 0.9) * 0.006, 0.06]; }; k.limb(at(i), at(i + 1), 0.05, rim, 1 + (i % 2) * 0.16, SOIL, 'tube'); }
      // Five words, in capitals, burning slowly. One is longer than it should be.
      const f = 0.17; for (const [row, words] of [[0, [[-0.31, 0.12], [-0.13, 0.13], [0.06, 0.16], [0.28, 0.15]]], [1, [[-0.23, 0.2], [0.12, 0.34]]]]) for (const [x, w] of words) { const yy = y - 0.1 - row * 0.085, n = max(2, Math.round(w / 0.05)); for (let i = 0; i < n; i++) { const xx = x + (i - (n - 1) / 2) * 0.05; k.limb([xx - 0.011, yy - 0.026, f], [xx - 0.011, yy + 0.026, f], [0.016, 0.012], glow, 0.95, EMISSIVE, 'block'); if ((i + row) % 3) k.limb([xx - 0.013, yy + (i % 2 ? 0.02 : -0.02), f], [xx + 0.018, yy + (i % 2 ? 0.02 : -0.02), f], [0.014, 0.012], glow, 0.95, EMISSIVE, 'block'); } }
      // Two eyes of ember, brows like a slammed book, and a mouth that is a full stop.
      const ey = y + 0.12; both(s => { k.lump([s * 0.17, ey, f - 0.02], [0.24, 0.16, 0.06], '#160e18', 1, SOIL); k.eye([s * 0.17, ey - 0.005, f + 0.02], 0.12 + hot * 0.03, glow); k.lump([s * 0.17 + sin(t * 0.6) * 0.014, ey - 0.01, f + 0.066], [0.045, 0.07, 0.03], '#2a0c10', 1, CRYSTAL); k.limb([s * 0.05, ey + 0.05 - hot * 0.02, f + 0.03], [s * 0.31, ey + 0.13, f], 0.06, rim, 1.25, SOIL, 'tube'); }); k.lump([0, y + 0.01, f + 0.02], [0.09, 0.08 + hot * 0.12, 0.06], red, 1, SOIL);
      // An exclamation mark for a crest, one for each year it was taken back.
      for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.15, yy = y + 0.33 - abs(i - 2) * 0.025, h = 0.17 - abs(i - 2) * 0.025; k.lump([x, yy + 0.02, 0], [0.055, 0.055, 0.055], red, 1, SOIL); k.limb([x, yy + 0.06, 0], [x * 1.1, yy + 0.06 + h + sin(t * 1.3 + i) * 0.008, -0.01], [0.075, 0.06], i % 2 ? red : rim, 1.12, SOIL, 'block'); }
      // Arms of dried ink, with quotation marks for hands: they close on what you say.
      both(s => { const e = [s * (0.66 - hot * 0.26), y - 0.06 + sin(t * 0.9 + s) * 0.025 + hot * 0.14 - min(0, hit) * 0.34, 0.18 + hot * 0.4]; chain(k, [[s * 0.48, y + 0.06, 0.02], [s * 0.64, y - 0.08, 0.06], e], 0.13, 0.1, skin, 1.08, SOIL); for (const q of [0, 1]) { const o = [e[0] + s * (q * 0.11 - 0.04), e[1], e[2] + q * 0.02]; k.lump(o, [0.12, 0.13, 0.12], rim, 1.05, SOIL); k.limb([o[0], o[1] - 0.03, o[2] + 0.03], [o[0] - s * 0.05, o[1] - 0.18, o[2] + 0.08 + hot * 0.04], 0.075, red, 1, SOIL, 'cone'); } }); });
    // Crumbs of letters rise back into it.
    for (let i = 0; i < 7; i++) { const u = (t * 0.1 + i / 7) % 1, a = i * 2.5 + t * 0.12, r = 0.62 - u * 0.34; k.limb([cos(a) * r - 0.02, u * 0.6, sin(a) * r * 0.6 + 0.1], [cos(a) * r + 0.03, u * 0.6 + 0.03, sin(a) * r * 0.6 + 0.1], [0.028, 0.02], i % 2 ? glow : rim, 1, i % 2 ? EMISSIVE : SOIL, 'block'); } return k.parts; },
  // The kneading trough: once in it, one is in it for years. The dough has taken the oars.
  trough: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, dough = '#f8e6bc', dark = '#6a3c22', rise = sin(t * 0.9) * 0.02 - hurt * 0.06;
    hinge(k, [0, 0.06, 0], [hot * 0.3 + min(0, hit) * 0.24 - hurt * 0.12, sin(t * 0.5) * 0.05, sin(t * 0.8) * 0.03], () => {
      for (const s of [-1, 1]) for (const q of [-1, 1]) { k.limb([s * 0.32, 0.32, q * 0.12], [s * 0.42, 0.03, q * 0.2], 0.085, dark, 1.05, WOOD, 'tube'); k.lump([s * 0.42, 0.03, q * 0.2], [0.13, 0.06, 0.15], dark, 0.85, WOOD); }
      for (let i = 0; i < 4; i++) { const y = 0.28 + i * 0.075, w = 0.42 + i * 0.03, d = 0.17 + i * 0.028; both(q => k.limb([-w, y, q * d], [w, y, q * d], [0.075, 0.05], skin, 0.88 + (i % 2) * 0.2, WOOD, 'tube')); both(s => k.limb([s * w, y, -d], [s * w, y, d], [0.05, 0.075], skin, 0.98 + (i % 2) * 0.14, WOOD, 'tube')); } k.limb([0, 0.25, 0], [0, 0.31, 0], [0.82, 0.32], dark, 1, WOOD, 'block'); both(s => { for (const y of [0.32, 0.47]) k.lump([s * 0.38, y, 0.22 + (y - 0.3) * 0.36], [0.05, 0.05, 0.03], '#f0c870', 1, METAL); });
      // What is in it rises, sinks, and looks at you with great weariness.
      for (let i = 0; i < 5; i++) k.lump([(i - 2) * 0.17, 0.54 + rise * (1 + i % 2), 0], [0.27, 0.26 + (i % 2) * 0.03, 0.42], dough, 0.94 + (i % 2) * 0.06, CLOTH); k.lump([0, 0.7 + rise * 1.6, 0.0], [0.52, 0.4, 0.4], dough, 1.02, CLOTH); k.lump([0.03, 0.85 + rise * 2, -0.01], [0.34, 0.24, 0.28], dough, 1.08, CLOTH); k.lump([0.08, 0.96 + rise * 2.4, -0.01], [0.15, 0.13, 0.14], dough, 1.12, CLOTH);
      const y = 0.73 + rise * 1.6; stare(k, [0, y + 0.04, 0.18], 0.105, 0.105, glow, t); both(s => { k.lump([s * 0.105, y + 0.09 - hot * 0.02, 0.19], [0.15, 0.07, 0.08], dough, 0.86, CLOTH); k.lump([s * 0.105, y - 0.025, 0.19], [0.13, 0.035, 0.05], '#d8b08a', 1, CLOTH); }); k.lump([0, y - 0.09, 0.19], [0.15, 0.06 + hot * 0.12, 0.05], '#7a4a34', 1, CLOTH);
      both(s => { const e = [s * (0.5 - hot * 0.18), 0.44 + hot * 0.22 - min(0, hit) * 0.44 + sin(t * 1.1 + s) * 0.02, 0.3 + hot * 0.3]; chain(k, [[s * 0.24, 0.72 + rise, 0.06], [s * 0.47, 0.72 + sin(t * 0.9 + s) * 0.02, 0.12], e], 0.16, 0.15, dough, 0.96, CLOTH); k.lump(e, [0.23, 0.2, 0.2], dough, 1.06, CLOTH); for (let i = 0; i < 3; i++) k.lump([e[0] + (i - 1) * 0.065, e[1] - 0.03, e[2] + 0.09], [0.07, 0.09, 0.08], dough, 0.92, CLOTH); });
      for (const [x, z] of [[-0.3, 0.2], [0.33, 0.18]]) { const d = 0.09 + sin(t * 0.7 + x * 5) * 0.03; k.limb([x, 0.56, z], [x, 0.44 - d, z + 0.09], 0.09, dough, 0.92, CLOTH, 'tube'); k.lump([x, 0.43 - d, z + 0.09], [0.1, 0.1, 0.09], dough, 1, CLOTH); } }); return k.parts; },
  // The Chief Leaven: a hundred years of bread came out of its crock. It made itself a hat.
  leaven: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, pot = '#a8583c', band = '#5a90c8', dark = '#8a6a48', br = sin(t * 0.7) * 0.016, puff = 1 + br * 2 + hot * 0.06 - hurt * 0.08;
    // The crock, glazed, with its two ears and a crack: it has been too small for years.
    for (let i = 0; i < 5; i++) k.limb([0, 0.02 + i * 0.066, 0], [0, 0.02 + (i + 1.08) * 0.066, 0], [0.6 + sin((i + 0.6) / 5 * PI) * 0.16, 0.5 + sin((i + 0.6) / 5 * PI) * 0.14], i === 3 ? band : pot, 0.9 + (i % 2) * 0.12, SOIL, 'tube'); ring(k, [0, 0.36, 0], 0.32, 0.07, pot, 1.25, SOIL, 12); both(s => chain(k, [[s * 0.35, 0.29, 0], [s * 0.47, 0.25, 0], [s * 0.45, 0.14, 0], [s * 0.36, 0.12, 0]], 0.06, 0.06, pot, 1.15, SOIL)); chain(k, [[0.1, 0.34, 0.31], [0.15, 0.24, 0.35], [0.08, 0.16, 0.35], [0.13, 0.05, 0.31]], 0.03, 0.02, '#3a1c14', 1, SOIL);
    hinge(k, [0, 0.34, 0], [hot * 0.3 + min(0, hit) * 0.24 - hurt * 0.14, sin(t * 0.4) * 0.05, sin(t * 0.6) * 0.04], () => {
      // It overflows: folds over the rim, then a belly, then a head without a neck.
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.2, d = 0.05 + (i % 3) * 0.05 + sin(t * 0.6 + i) * 0.012; k.limb([cos(a) * 0.3, 0.42, sin(a) * 0.26], [cos(a) * 0.38, 0.35 - d, sin(a) * 0.33], [0.19, 0.16], skin, 0.88 + (i % 2) * 0.08, CLOTH, 'tube'); k.lump([cos(a) * 0.38, 0.34 - d, sin(a) * 0.33], [0.18, 0.15, 0.16], skin, 0.96, CLOTH); }
      k.lump([0, 0.48, 0], [0.86 * puff, 0.34, 0.64 * puff], skin, 0.96, CLOTH); k.lump([0.01, 0.62 + br, 0.01], [0.76 * puff, 0.36, 0.58 * puff], skin, 1.02, CLOTH); k.lump([0, 0.77 + br * 2, 0], [0.56, 0.3, 0.46], skin, 1.06, CLOTH);
      // Bubbles that swell, and think better of it.
      for (let i = 0; i < 8; i++) { const a = i * 0.8 - 2.6, u = 0.5 + 0.5 * sin(t * 0.8 + i * 1.9), r = 0.05 + u * 0.035; k.lump([sin(a) * 0.36, 0.5 + (i % 3) * 0.08 + br, 0.12 + cos(a) * 0.18], [r * 1.6, r * 1.5, r], skin, 1.14, CLOTH); k.lump([sin(a) * 0.36, 0.505 + (i % 3) * 0.08 + br, 0.12 + cos(a) * 0.18 + r * 0.4], [r * 0.7, r * 0.6, r * 0.4], dark, 1.1, CLOTH); }
      const y = 0.72 + br * 1.6, f = 0.22; stare(k, [0, y + 0.03, f], 0.12, 0.12, glow, t); both(s => { k.lump([s * 0.12, y + 0.095 - hot * 0.025, f + 0.01], [0.19, 0.075, 0.08], skin, 0.84, CLOTH); k.lump([s * 0.25, y - 0.04, f - 0.05], [0.15, 0.12, 0.08], '#f4b08a', 1, CLOTH); chain(k, [[s * 0.01, y - 0.075, f + 0.07], [s * 0.1, y - 0.1 - hot * 0.01, f + 0.07], [s * 0.2, y - 0.065 + sin(t * 1.1) * 0.01, f + 0.04], [s * 0.26, y - 0.02, f + 0.02]], 0.06, 0.03, '#fffaf0', 1.05, SNOW); }); k.lump([0, y - 0.04, f + 0.05], [0.1, 0.08, 0.08], skin, 0.95, CLOTH); k.lump([0, y - 0.14, f + 0.03], [0.17, 0.05 + hot * 0.12, 0.05], '#7a4630', 1, CLOTH);
      // The hat: he voted for himself.
      hinge(k, [0, 0.88, 0], [0.06, 0, 0.1 + sin(t * 0.9) * 0.03], () => { const h = 0.9 + br * 2; k.limb([0, h - 0.02, 0], [0, h + 0.09, 0], [0.4, 0.38], '#fff8ec', 0.96, SNOW, 'tube'); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; k.limb([cos(a) * 0.185, h + 0.0, sin(a) * 0.175], [cos(a) * 0.195, h + 0.09, sin(a) * 0.185], 0.028, '#d8cdbc', 1, SNOW, 'tube'); k.lump([cos(a) * 0.15, h + 0.15, sin(a) * 0.14], [0.23, 0.2, 0.21], '#fff8ec', 1.02 - (i % 2) * 0.07, SNOW); } k.lump([0, h + 0.2, 0], [0.34, 0.19, 0.32], '#fff8ec', 1.05, SNOW); });
      const lift = min(0, hit), e = [0.6 - hot * 0.24, 0.5 + hot * 0.18 - lift * 0.36 + sin(t * 0.9) * 0.02, 0.22 + hot * 0.34]; chain(k, [[0.32, 0.64, 0.05], [0.55, 0.62, 0.1], e], 0.18, 0.16, skin, 0.98, CLOTH); k.lump(e, [0.22, 0.19, 0.2], skin, 1.08, CLOTH); k.limb([e[0], e[1] - 0.14, e[2] + 0.04], [e[0] + 0.02, e[1] + 0.34, e[2] + 0.12 + hot * 0.18], 0.055, '#9a6238', 1.1, WOOD, 'tube'); k.lump([e[0] + 0.02, e[1] + 0.38, e[2] + 0.13 + hot * 0.2], [0.17, 0.2, 0.08], '#9a6238', 1.3, WOOD);
      const g = [-0.58 + hot * 0.1, 0.48 + sin(t * 0.9 + 1) * 0.02 + hot * 0.08, 0.2 + hot * 0.2]; chain(k, [[-0.32, 0.64, 0.05], [-0.54, 0.62, 0.08], g], 0.18, 0.16, skin, 0.98, CLOTH); k.lump(g, [0.23, 0.2, 0.21], skin, 1.08, CLOTH); for (let i = 0; i < 3; i++) k.lump([g[0] + (i - 1) * 0.07, g[1] - 0.05, g[2] + 0.09], [0.075, 0.1, 0.08], skin, 0.94, CLOTH); }); return k.parts; },
  // A soup tureen thrown once and mended nine years running. The lid is still talking.
  tureen: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, blue = '#4a7ac0', gold = '#f0c060', crack = '#5a4a5c', open = 0.05 + max(0, sin(t * 1.2)) * 0.05 + hot * 0.34 - min(0, hit) * 0.06;
    hinge(k, [0, 0.06, 0], [hot * 0.3 + min(0, hit) * 0.26 - hurt * 0.14, sin(t * 0.5) * 0.06, sin(t * 0.85) * 0.05], () => {
      for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.78; k.limb([cos(a) * 0.17, 0.17, sin(a) * 0.15], [cos(a) * 0.28, 0.03, sin(a) * 0.24], 0.08, gold, 1, METAL, 'tube'); k.lump([cos(a) * 0.29, 0.03, sin(a) * 0.25], [0.12, 0.06, 0.13], gold, 1.15, METAL); }
      // The belly of china, two blue bands, and flowers between them.
      for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6, w = 0.44 + sin(u * PI * 0.86) * 0.5; k.limb([0, 0.13 + i * 0.066, 0], [0, 0.13 + (i + 1.1) * 0.066, 0], [w, w * 0.78], i === 1 || i === 5 ? blue : skin, 0.96 + (i % 2) * 0.05, SNOW, 'tube'); } for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.42; for (let q = 0; q < 4; q++) { const b = q * PI / 2; k.lump([sin(a) * 0.46 + cos(b) * 0.03 * cos(a), 0.34 + sin(b) * 0.032, cos(a) * 0.365], [0.05, 0.05, 0.035], i % 2 ? '#d85a70' : blue, 1.05, SNOW); } k.lump([sin(a) * 0.46, 0.34, cos(a) * 0.38], [0.035, 0.035, 0.03], gold, 1.1, SNOW); }
      // Glue, in lines. One can read the whole quarrel on it.
      for (const way of [[[-0.24, 0.5, 0.33], [-0.18, 0.41, 0.39], [-0.27, 0.32, 0.36], [-0.2, 0.2, 0.28]], [[0.2, 0.5, 0.34], [0.27, 0.42, 0.355], [0.19, 0.27, 0.36], [0.25, 0.18, 0.24]], [[-0.18, 0.41, 0.4], [0.02, 0.45, 0.41], [0.27, 0.42, 0.36]]]) chain(k, way, 0.026, 0.02, crack, 1, SOIL);
      ring(k, [0, 0.545, 0], 0.4, 0.05, gold, 1.05, METAL, 12, 0); k.lump([0, 0.53, 0], [0.72, 0.09, 0.56], '#e8904a', 1, CLOTH); for (let i = 0; i < 4; i++) k.lump([cos(i * 1.7) * 0.2, 0.57 + sin(t * 1.3 + i) * 0.006, sin(i * 1.7) * 0.16], [0.09, 0.05, 0.08], i % 2 ? '#f8d070' : '#7ab060', 1.05, CLOTH); stare(k, [0, 0.62 + open * 0.12, 0.27], 0.14, 0.115, glow, t);
      both(s => { const e = [s * (0.6 - hot * 0.2), 0.42 + hot * 0.2 - min(0, hit) * 0.36 + sin(t * 1.1 + s) * 0.02, 0.12 + hot * 0.4]; chain(k, [[s * 0.44, 0.46, 0], [s * 0.6, 0.52, 0.02], e], 0.085, 0.085, skin, 0.94, SNOW); k.lump(e, [0.15, 0.14, 0.14], gold, 1.05, METAL); });
      // The lid is hinged at the back, and it has an artichoke on top.
      hinge(k, [0, 0.6, -0.3], [-open - 0.12, 0, sin(t * 1.5) * 0.02], () => { for (let i = 0; i < 4; i++) k.limb([0, 0.64 + i * 0.045, 0], [0, 0.64 + (i + 1.1) * 0.045, 0], [0.82 * sqrtOf(1 - (i / 4.4) ** 2), 0.64 * sqrtOf(1 - (i / 4.4) ** 2)], i ? skin : blue, 0.98 + (i % 2) * 0.05, SNOW, 'tube'); chain(k, [[-0.1, 0.665, 0.32], [-0.04, 0.74, 0.27], [-0.13, 0.8, 0.17]], 0.026, 0.02, crack, 1, SOIL); k.lump([0, 0.85, 0], [0.15, 0.09, 0.15], '#7ab060', 1, CLOTH); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.limb([cos(a) * 0.04, 0.86, sin(a) * 0.04], [cos(a) * 0.08, 0.97, sin(a) * 0.08], [0.06, 0.04], '#8ac070', 1 + (i % 2) * 0.16, CLOTH, 'cone'); } for (let i = 0; i < 6; i++) k.limb([(i - 2.5) * 0.09, 0.64, 0.29 - abs(i - 2.5) * 0.02], [(i - 2.5) * 0.09, 0.59, 0.31 - abs(i - 2.5) * 0.02], 0.045, skin, 0.88, SNOW, 'cone'); });
      const l = sin(t * 0.8) * 0.04; k.limb([0.18, 0.55, 0.05], [0.4 + l, 0.9, 0.02], 0.04, gold, 1.05, METAL, 'tube'); k.lump([0.42 + l, 0.92, 0.02], [0.09, 0.07, 0.07], gold, 1.2, METAL); });
    for (let i = 0; i < 4; i++) { const u = (t * 0.13 + i / 4) % 1; k.lump([sin(t * 0.7 + i * 2) * 0.08, 0.72 + u * 0.4, 0.22 - u * 0.1], [0.1 * (1 - u) + 0.02, 0.08, 0.08], '#fff4e4', 0.95, SNOW); } return k.parts; },
  // The door that slammed at eleven minutes past three. It hopes somebody will turn round.
  slamdoor: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, frame = '#f2e0c0', dark = '#2c3c58', brass = '#f0c060', ajar = max(0.04, 0.3 + sin(t * 0.7) * 0.08 - min(0, hit) * 0.8 - hot * 0.3);
    // The frame walked off with a piece of the wall, and two roots of floorboard.
    both(s => { for (let i = 0; i < 5; i++) k.limb([s * 0.42, 0.04 + i * 0.178, 0], [s * 0.42, 0.04 + (i + 1) * 0.178, 0], [0.13, 0.2], frame, 0.9 + (i % 2) * 0.1, WOOD, 'block'); for (const [y, x, q] of [[0.2, 0.55, 0], [0.38, 0.57, 1], [0.58, 0.54, 0], [0.76, 0.56, 1]]) k.limb([s * x, y - 0.07, -0.03], [s * x, y + 0.07, -0.03], [0.16, 0.16], q ? '#c86a50' : '#e0a080', 1, STONE, 'block'); chain(k, [[s * 0.42, 0.08, 0.04], [s * 0.5, 0.05, 0.2], [s * 0.47, 0.03, 0.36 + hot * 0.06]], 0.15, 0.09, '#a8703c', 1, WOOD); });
    k.limb([-0.52, 0.95, 0], [0.52, 0.95, 0], [0.13, 0.24], frame, 1.06, WOOD, 'block'); k.limb([-0.46, 1.035, 0], [0.46, 1.035, 0], [0.05, 0.28], frame, 0.84, WOOD, 'block'); k.limb([0, 0.05, -0.11], [0, 0.9, -0.11], [0.74, 0.03], '#fff0c0', 0.9, EMISSIVE, 'block');
    // Lines in the air, from the last time.
    for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, y = 0.3 + (i >> 1) * 0.26, o = 0.66 + sin(t * 1.1 + i) * 0.03 + hot * 0.06; k.limb([s * o, y, 0.05], [s * (o + 0.12), y + (y - 0.56) * 0.24, 0.05], [0.035, 0.02], '#ffe6b0', 1, CRYSTAL, 'cone'); }
    // The leaf turns on its hinges; planks, two panes for eyes, a slot for a mouth.
    hinge(k, [-0.36, 0.5, 0.05], [0, -ajar, 0], () => {
      for (let i = 0; i < 5; i++) k.limb([-0.29 + i * 0.145, 0.05, 0.05], [-0.29 + i * 0.145, 0.88, 0.05], [0.14, 0.09], skin, 0.9 + (i % 2) * 0.15, WOOD, 'block'); for (const y of [0.13, 0.47, 0.82]) k.limb([-0.35, y, 0.1], [0.35, y, 0.1], [0.09, 0.04], skin, 0.76, WOOD, 'block'); k.limb([-0.33, 0.17, 0.095], [0.31, 0.43, 0.095], [0.07, 0.03], skin, 0.72, WOOD, 'block');
      both(s => { const y = 0.65; k.limb([s * 0.155, y - 0.1, 0.1], [s * 0.155, y + 0.1, 0.1], [0.23, 0.05], frame, 1, WOOD, 'block'); k.limb([s * 0.155, y - 0.075, 0.125], [s * 0.155, y + 0.075, 0.125], [0.18, 0.03], '#26304a', 1, CRYSTAL, 'block'); k.eye([s * 0.155, y - 0.005, 0.145], 0.125 + hot * 0.02, glow); k.lump([s * 0.155 + sin(t * 0.6) * 0.02, y - 0.01, 0.19], [0.05, 0.065, 0.03], dark, 1, CRYSTAL); k.limb([s * 0.05, y + 0.095 - hot * 0.02, 0.16], [s * 0.27, y + 0.15, 0.14], 0.05, dark, 1.1, WOOD, 'tube'); });
      // A knocker for a nose; the handle nobody tried; no key, and never was one.
      k.lump([0, 0.55, 0.13], [0.09, 0.08, 0.07], brass, 1, METAL); ring(k, [0, 0.49, 0.16], 0.055, 0.028, brass, 1.15, METAL, 8, PI / 2); k.limb([-0.17, 0.33, 0.12], [0.17, 0.33, 0.12], [0.1 + hot * 0.06, 0.03], brass, 0.95, METAL, 'block'); k.limb([-0.14, 0.33, 0.14], [0.14, 0.33, 0.14], [0.05 + hot * 0.07, 0.02], '#1c1420', 1, SOIL, 'block'); for (let i = 0; i < 5; i++) k.limb([(i - 2) * 0.055, 0.355 + hot * 0.03, 0.155], [(i - 2) * 0.055, 0.325 + hot * 0.02, 0.155], 0.032, '#fff2d8', 1, SNOW, 'cone'); k.lump([0.3, 0.46, 0.15], [0.1, 0.1, 0.1], brass, 1.2, METAL); k.lump([0.3, 0.37, 0.115], [0.05, 0.07, 0.03], '#1c1420', 1, SOIL);
      k.limb([-0.06, 0.79, 0.13], [0.06, 0.79, 0.13], 0.03, brass, 1, METAL, 'tube'); both(s => { k.lump([s * 0.05, 0.75, 0.17], [0.1, 0.05, 0.09], s < 0 ? '#5a90d0' : '#d8586a', 1.05, CLOTH); }); for (const y of [0.2, 0.74]) k.limb([-0.38, y, 0.12], [-0.12, y, 0.12], [0.05, 0.02], '#4a4a5c', 1.1, METAL, 'block'); });
    // Arms of moulding: they reach for whoever is leaving.
    both(s => { const e = [s * (0.66 - hot * 0.28), 0.36 + hot * 0.2 - min(0, hit) * 0.3 + sin(t * 0.9 + s) * 0.03, 0.3 + hot * 0.36]; chain(k, [[s * 0.48, 0.66, 0.05], [s * 0.7, 0.56, 0.12], e], 0.11, 0.1, frame, 0.92, WOOD); k.lump(e, [0.16, 0.14, 0.15], frame, 1.05, WOOD); for (let i = 0; i < 3; i++) k.limb([e[0] + (i - 1) * 0.05, e[1] - 0.02, e[2] + 0.05], [e[0] + (i - 1) * 0.075, e[1] - 0.09, e[2] + 0.13], 0.045, brass, 1, METAL, 'cone'); }); return k.parts; },
  // --- The country that keeps everything for later -------------------------------------
  // A dust sheet that got up. Two holes for eyes, a knot on top, and one chair leg that shows.
  dustsheet: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, fold = '#c8b89c', leg = '#9a6238';
    foot(k, -1, 0.2, 0.06, 0.15, leg, t); k.limb([0.22, 0.3, 0.02], [0.22, 0.02, 0.06], [0.08, 0.08], leg, 1, WOOD, 'tube'); k.lump([0.22, 0.03, 0.07], [0.13, 0.07, 0.15], leg, 1.2, WOOD);
    hinge(k, [0, 0.14, 0], [hot * 0.4 + min(0, hit) * 0.3 - hurt * 0.12, sin(t * 0.5) * 0.07, sin(t * 0.8) * 0.045], () => {
      // Four tiers of cloth, the hem in scallops that swing one after the other.
      for (let i = 0; i < 4; i++) { const w = 0.82 - i * 0.14, y = 0.2 + i * 0.165; k.lump([0, y + sin(t * 1.2 + i) * 0.006, 0], [w, 0.24, w * 0.7], skin, 0.93 + i * 0.045, CLOTH); }
      for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; k.lump([cos(a) * 0.37, 0.1 + max(0, sin(t * 1.4 + i)) * 0.03, sin(a) * 0.27], [0.19, 0.19, 0.17], skin, i % 2 ? 0.86 : 0.98, CLOTH); }
      for (let i = 0; i < 6; i++) { const a = (i - 2.5) * 0.42; k.limb([sin(a) * 0.2, 0.68, cos(a) * 0.19], [sin(a) * 0.38, 0.14, cos(a) * 0.29], [0.035, 0.03], fold, 0.95, CLOTH, 'tube'); }
      k.lump([0, 0.86, 0], [0.36, 0.3, 0.32], skin, 1.08, CLOTH); k.lump([0.02, 1.02, -0.01], [0.13, 0.12, 0.12], skin, 1.14, CLOTH); both(s => k.limb([s * 0.02, 1.03, -0.01], [s * 0.15, 1.1 + sin(t * 1.5 + s) * 0.015, -0.04], [0.09, 0.03], skin, 1.1, CLOTH, 'cone'));
      // Two holes, and something warm behind them.
      both(s => k.lump([s * 0.1, 0.83, 0.155], [0.13, 0.16, 0.05], '#2c2030', 1, SOIL)); stare(k, [0, 0.83, 0.175], 0.1, 0.085, glow, t, '#30182a'); k.lump([0, 0.69, 0.19], [0.1, 0.05 + hot * 0.14, 0.05], '#2c2030', 1, SOIL);
      // Arms under the sheet: two bunches of cloth that reach.
      both(s => { const e = [s * (0.56 - hot * 0.2), 0.46 + hot * 0.26 - min(0, hit) * 0.3 + sin(t * 0.9 + s) * 0.025, 0.14 + hot * 0.4]; chain(k, [[s * 0.28, 0.62, 0.04], [s * 0.48, 0.55, 0.08], e], 0.17, 0.13, skin, 0.96, CLOTH); for (let i = 0; i < 3; i++) k.limb([e[0] + (i - 1) * 0.045, e[1], e[2]], [e[0] + (i - 1) * 0.08, e[1] - 0.16, e[2] + 0.03], [0.09, 0.05], skin, 0.9 + i * 0.07, CLOTH, 'cone'); });
      k.lump([0.17, 0.4, 0.3], [0.15, 0.15, 0.05], '#d8586a', 1, CLOTH); k.lump([0.17, 0.4, 0.33], [0.06, 0.06, 0.03], '#fff0c8', 1, CLOTH); });
    return k.parts; },
  // A teacup of the best set, on its saucer, with a gold rim and a thin crack it dares not widen.
  teacup: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, gold = '#f0c060', blue = '#5a80c8', rose = '#d86a80', crack = '#6a5a6a';
    both(s => { foot(k, s, 0.16, 0.08, 0.13, gold, t, METAL); k.limb([s * 0.15, 0.24, 0.02], [s * 0.16, 0.08, 0.06], 0.07, skin, 0.9, SNOW, 'tube'); });
    hinge(k, [0, 0.2, 0], [hot * 0.36 + min(0, hit) * 0.3 - hurt * 0.14, sin(t * 0.55) * 0.08, sin(t * 0.9) * 0.05], () => {
      // Saucer for a skirt, then the cup, flaring.
      k.limb([0, 0.22, 0], [0, 0.27, 0], [0.82, 0.66], skin, 0.9, SNOW, 'tube'); ring(k, [0, 0.27, 0], 0.4, 0.04, gold, 1.05, METAL, 14, 0);
      for (let i = 0; i < 5; i++) { const w = 0.36 + i * 0.085; k.limb([0, 0.27 + i * 0.092, 0], [0, 0.27 + (i + 1.12) * 0.092, 0], [w, w * 0.82], i === 3 ? blue : skin, 0.95 + (i % 2) * 0.06, SNOW, 'tube'); }
      ring(k, [0, 0.755, 0], 0.36, 0.055, gold, 1.15, METAL, 14, 0); k.lump([0, 0.73, 0], [0.62, 0.08, 0.5], '#b86a34', 1, CLOTH);
      for (let i = 0; i < 6; i++) { const a = (i - 2.5) * 0.46; for (let q = 0; q < 4; q++) { const b = q * PI / 2; k.lump([sin(a) * 0.31 + cos(b) * 0.032 * cos(a), 0.45 + sin(b) * 0.032, cos(a) * 0.255 + 0.01], [0.045, 0.045, 0.03], rose, 1.05, SNOW); } k.lump([sin(a) * 0.31, 0.45, cos(a) * 0.27 + 0.01], [0.03, 0.03, 0.025], gold, 1.1, SNOW); }
      chain(k, [[0.16, 0.74, 0.27], [0.21, 0.64, 0.29], [0.13, 0.55, 0.28]], 0.022, 0.016, crack, 1, SOIL);
      // One ear, curled, and one only: the right way to hold it.
      chain(k, [[0.37, 0.69, 0], [0.55, 0.68, 0], [0.58, 0.5, 0], [0.42, 0.43, 0], [0.32, 0.44, 0]], 0.075, 0.07, skin, 1.02, SNOW); k.lump([0.55, 0.68, 0], [0.11, 0.11, 0.11], gold, 1.1, METAL);
      stare(k, [0, 0.6 + hot * 0.02, 0.27], 0.1, 0.09, glow, t); both(s => { k.lump([s * 0.19, 0.55, 0.25], [0.09, 0.06, 0.04], '#f0a0a0', 1, SNOW); k.limb([s * 0.05, 0.68 - hot * 0.02, 0.3], [s * 0.17, 0.7 + hot * 0.025, 0.28], 0.025, crack, 1, SOIL, 'tube'); }); k.lump([0, 0.545, 0.28], [0.08, 0.035 + hot * 0.1, 0.04], '#8a4050', 1, SOIL);
      both(s => { const e = [s * (0.6 - hot * 0.18), 0.44 + hot * 0.24 - min(0, hit) * 0.32 + sin(t * 1.1 + s) * 0.025, 0.22 + hot * 0.36]; chain(k, [[s * 0.3, 0.42, 0.12], [s * 0.5, 0.36, 0.18], e], 0.065, 0.06, gold, 1, METAL); k.lump(e, [0.13, 0.11, 0.12], skin, 1.08, SNOW); k.limb([e[0], e[1], e[2]], [e[0] + s * 0.02, e[1] + 0.28, e[2] + 0.05], 0.03, '#d8dce8', 1.1, METAL, 'tube'); k.lump([e[0] + s * 0.02, e[1] + 0.31, e[2] + 0.055], [0.09, 0.11, 0.05], '#d8dce8', 1.2, METAL); }); });
    for (let i = 0; i < 4; i++) { const u = (t * 0.16 + i / 4) % 1; k.lump([sin(t * 0.8 + i * 2) * 0.1, 0.82 + u * 0.34, 0.02], [0.09 * (1 - u) + 0.02, 0.08, 0.07], '#fff4e4', 0.95, SNOW); } return k.parts; },
  // A cork under pressure: kept in the neck seven years, and it can hardly wait.
  cork: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, wire = '#c8ccd8', foil = '#e8b84c', green = '#3a7a58', shake = sin(t * 8) * (0.004 + hot * 0.014);
    both(s => { foot(k, s, 0.16, 0.08, 0.17, green, t, WOOD); k.limb([s * 0.14, 0.3, 0], [s * 0.16, 0.08, 0.03], 0.09, green, 1.1, CLOTH, 'tube'); });
    hinge(k, [0, 0.26, 0], [hot * 0.46 + min(0, hit) * 0.36 - hurt * 0.14, sin(t * 0.6) * 0.06 + shake, sin(t * 0.9) * 0.035], () => {
      // Narrow in the neck, wide above: a mushroom of bark.
      for (let i = 0; i < 4; i++) k.limb([shake, 0.28 + i * 0.08, 0], [shake, 0.28 + (i + 1.12) * 0.08, 0], [0.38 + i * 0.012, 0.32], skin, 0.86 + (i % 2) * 0.1, WOOD, 'tube');
      for (let i = 0; i < 4; i++) { const w = [0.5, 0.64, 0.66, 0.46][i]; k.limb([shake, 0.6 + i * 0.085, 0], [shake, 0.6 + (i + 1.12) * 0.085, 0], [w, w * 0.8], skin, 1 + i * 0.05, WOOD, 'tube'); } k.lump([shake, 0.95, 0], [0.44, 0.14, 0.36], skin, 1.16, WOOD);
      for (let i = 0; i < 12; i++) { const a = i * 2.4, y = 0.34 + (i % 6) * 0.1, r = y > 0.6 ? 0.3 : 0.19; k.lump([cos(a) * r, y, sin(a) * r * 0.8], [0.05, 0.035, 0.05], '#8a5a38', 1, WOOD); }
      // The wire cage it has bent, and a ring of gold foil round its middle.
      ring(k, [shake, 0.58, 0], 0.27, 0.075, foil, 1.05, METAL, 14, 0); for (const s of [-1, 1]) { chain(k, [[s * 0.23, 0.58, 0.14], [s * 0.3, 0.86, 0.13], [s * 0.1, 1.04, 0.05], [0, 1.02, 0]], 0.028, 0.022, wire, 1.2, METAL); chain(k, [[s * 0.23, 0.58, -0.14], [s * 0.3, 0.86, -0.13], [s * 0.1, 1.04, -0.05]], 0.028, 0.022, wire, 1, METAL); }
      stare(k, [shake, 0.77, 0.27], 0.12, 0.11, glow, t); both(s => k.limb([s * 0.04, 0.855 - hot * 0.02, 0.3], [s * 0.21, 0.9 + hot * 0.03, 0.25], 0.045, '#6a3c22', 1, WOOD, 'tube')); k.lump([shake, 0.66, 0.28], [0.17, 0.045 + hot * 0.11, 0.05], '#5a2418', 1, SOIL); for (let i = 0; i < 4; i++) k.limb([(i - 1.5) * 0.04, 0.678, 0.305], [(i - 1.5) * 0.04, 0.652, 0.305], 0.03, '#fff2d8', 1, SNOW, 'cone');
      both(s => { const e = [s * (0.55 - hot * 0.2), 0.42 + hot * 0.3 - min(0, hit) * 0.32 + sin(t * 1.1 + s) * 0.025, 0.14 + hot * 0.36]; chain(k, [[s * 0.2, 0.5, 0.04], [s * 0.42, 0.4, 0.1], e], 0.09, 0.08, green, 1.15, CLOTH); k.lump(e, [0.14, 0.13, 0.13], skin, 1.12, WOOD); }); });
    // Bubbles that will not be kept either.
    for (let i = 0; i < 7; i++) { const u = 0.5 - 0.5 * cos(t * (0.7 + hot) + i * 0.9), r = 0.04 + (i % 3) * 0.018; k.lump([cos(i * 2.2) * (0.3 + u * 0.16), 0.3 + u * 0.8, sin(i * 2.2) * 0.2 + 0.05], [r, r, r], '#fff6d0', 1.1, CRYSTAL); } return k.parts; },
  // A shoe that was never worn: the pair is elsewhere. It shines enough to see oneself in.
  shoe: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, lace = '#f4ecd8', sole = '#e0b070', gold = '#f0c060', hop = max(0, sin(t * 1.3)) ** 6 * 0.06;
    hinge(k, [0, 0.08, 0.1], [-hot * 0.3 + min(0, hit) * 0.2 - hurt * 0.1, sin(t * 0.5) * 0.08, sin(t * 0.8) * 0.04], () => {
      // Seen from the front: a round toe, a high back, a heel.
      k.lump([0, 0.14 + hop, 0.2], [0.56, 0.3, 0.46], skin, 1.04, METAL); k.lump([0, 0.12 + hop, 0.36], [0.44, 0.22, 0.26], skin, 1.16, METAL); k.lump([0, 0.28 + hop, -0.02], [0.6, 0.42, 0.44], skin, 0.98, METAL); k.lump([0, 0.48 + hop, -0.14], [0.54, 0.46, 0.34], skin, 0.9, METAL); k.lump([0, 0.68 + hop, -0.17], [0.46, 0.3, 0.28], skin, 0.96, METAL);
      k.limb([0, 0.045 + hop, 0.46], [0, 0.045 + hop, -0.3], [0.54, 0.07], sole, 1, WOOD, 'block'); k.lump([0, 0.07 + hop, -0.24], [0.4, 0.14, 0.18], sole, 0.8, WOOD);
      ring(k, [0, 0.8 + hop, -0.16], 0.2, 0.06, gold, 1, METAL, 12, 0); k.lump([0, 0.8 + hop, -0.16], [0.34, 0.07, 0.22], '#2c1420', 1, SOIL);
      // The tongue, and laces done up in a bow that nobody will undo.
      k.lump([0, 0.64 + hop, 0.04], [0.24, 0.34, 0.1], skin, 1.3, CLOTH); for (let i = 0; i < 3; i++) both(s => k.limb([s * 0.12, 0.54 + i * 0.075 + hop, 0.09 - i * 0.02], [-s * 0.12, 0.6 + i * 0.075 + hop, 0.07 - i * 0.02], 0.033, lace, 1, CLOTH, 'tube'));
      both(s => { chain(k, [[0, 0.78 + hop, 0.08], [s * 0.19, 0.9 + hop + sin(t * 1.5 + s) * 0.012, 0.09], [s * 0.21, 0.76 + hop, 0.11], [0, 0.78 + hop, 0.1]], 0.04, 0.035, lace, 1.05, CLOTH); chain(k, [[0, 0.78 + hop, 0.1], [s * 0.09, 0.64 + hop, 0.2], [s * 0.14, 0.5 + hop, 0.25]], 0.035, 0.028, lace, 0.95, CLOTH); });
      // It looks out from the toe, and it has a very good opinion of its shine.
      stare(k, [0, 0.33 + hop, 0.3], 0.13, 0.11, glow, t); both(s => k.limb([s * 0.05, 0.42 + hop - hot * 0.02, 0.34], [s * 0.22, 0.43 + hop + hot * 0.03, 0.29], 0.035, '#2c1420', 1, SOIL, 'tube')); k.lump([0, 0.19 + hop, 0.455], [0.2, 0.04 + hot * 0.11, 0.05], '#2c1420', 1, SOIL); for (let i = 0; i < 4; i++) k.limb([(i - 1.5) * 0.047, 0.21 + hop, 0.485], [(i - 1.5) * 0.047, 0.175 + hop, 0.485], 0.032, lace, 1, SNOW, 'cone');
      k.lump([0.17, 0.2 + hop, 0.4], [0.09, 0.05, 0.05], '#fff0f0', 1.3, CRYSTAL); k.lump([-0.22, 0.48 + hop, 0.05], [0.05, 0.14, 0.05], '#fff0f0', 1.2, CRYSTAL); });
    return k.parts; },
  // The Great Occasion: the ball that never began. A yellow gown with nobody in it, a crown of
  // candles not lit, and a calendar with every day crossed out but one.
  occasion: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, rose = '#e86a8c', plum = '#8a5aa8', sheet = '#efe4cc', br = sin(t * 0.7) * 0.012;
    hinge(k, [0, 0.04, 0], [hot * 0.22 + min(0, hit) * 0.18 - hurt * 0.1, sin(t * 0.35) * 0.06, sin(t * 0.6) * 0.025], () => {
      // A skirt in five flounces, each edged, turning very slowly, as for a waltz.
      for (let i = 0; i < 5; i++) { const w = 1.04 - i * 0.14, y = 0.09 + i * 0.1; k.lump([0, y, 0], [w, 0.17, w * 0.62], skin, 0.9 + i * 0.05, CLOTH); for (let j = 0; j < 14; j++) { const a = j / 14 * TAU + t * 0.09 * (i % 2 ? 1 : -1) + i * 0.3; k.lump([cos(a) * w * 0.48, y - 0.05 + sin(t * 1.1 + j + i) * 0.008, sin(a) * w * 0.3], [0.11, 0.08, 0.09], i % 2 ? rose : skin, 1.08, CLOTH); } }
      // Bodice, sash, and a heart-shaped hollow where someone would be.
      k.lump([0, 0.62 + br, 0], [0.42, 0.3, 0.3], skin, 1.06, CLOTH); k.lump([0, 0.72 + br, 0], [0.5, 0.2, 0.3], skin, 1.1, CLOTH); ring(k, [0, 0.54 + br, 0], 0.2, 0.065, plum, 1.05, CLOTH, 14, 0); both(s => chain(k, [[0.02, 0.55, 0.17], [s * 0.11 + 0.02, 0.38, 0.29], [s * 0.19, 0.2 + sin(t * 0.9 + s) * 0.02, 0.36]], 0.07, 0.05, plum, 1.1, CLOTH));
      k.lump([0, 0.68 + br, 0.145], [0.18, 0.17, 0.05], '#2c1c34', 1, SOIL); k.eye([0, 0.68 + br, 0.175], 0.1 + hot * 0.04, glow);
      // No head: a neck of light, two eyes where a face should be, and a veil from the crown.
      both(s => k.lump([s * 0.24, 0.8 + br, 0], [0.24, 0.17, 0.24], skin, 0.98, CLOTH)); stare(k, [0, 0.93 + br, 0.08], 0.085, 0.09, glow, t, '#6a3040'); k.lump([0, 0.93 + br, -0.02], [0.3, 0.24, 0.16], '#3a2440', 1, SOIL);
      for (let i = 0; i < 9; i++) { const a = PI * (0.12 + i * 0.095), x = cos(a) * 0.3; chain(k, [[x * 0.6, 1.07 + br, -0.05], [x * 1.25, 0.82, -0.12], [x * 1.7 + sin(t * 0.8 + i) * 0.02, 0.46, -0.2]], 0.09, 0.06, sheet, 0.95 + (i % 2) * 0.1, CLOTH); }
      // The crown: seven candles, none lit, the eighth burning.
      ring(k, [0, 1.07 + br, 0], 0.19, 0.055, '#f0c060', 1.1, METAL, 14, 0); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, x = cos(a) * 0.18, z = sin(a) * 0.14; k.limb([x, 1.08 + br, z], [x, 1.19 + br - (i % 3) * 0.012, z], 0.035, i % 2 ? '#fff6e8' : rose, 1.05, SNOW, 'tube'); k.lump([x, 1.2 + br - (i % 3) * 0.012, z], [0.02, 0.02, 0.02], '#4a3a40', 1, SOIL); } k.limb([0, 1.08 + br, 0.02], [0, 1.27 + br, 0.02], 0.05, '#fff6e8', 1.1, SNOW, 'tube'); k.lump([0, 1.32 + br + sin(t * 5) * 0.004, 0.02], [0.05, 0.1, 0.05], glow, 1.2, EMISSIVE);
      // Long gloves that hold out a dance card, and refuse to let it be signed.
      const lift = min(0, hit), e = [-0.62 + hot * 0.26, 0.56 + hot * 0.2 - lift * 0.3 + sin(t * 0.7) * 0.025, 0.26 + hot * 0.36]; chain(k, [[-0.3, 0.76 + br, 0.03], [-0.55, 0.64, 0.1], e], 0.11, 0.09, '#fff8ee', 1, CLOTH); k.lump(e, [0.14, 0.13, 0.13], '#fff8ee', 1.08, CLOTH);
      const g = [0.62 - hot * 0.26, 0.64 + hot * 0.18 - lift * 0.3 + sin(t * 0.7 + 2) * 0.025, 0.24 + hot * 0.36]; chain(k, [[0.3, 0.76 + br, 0.03], [0.55, 0.62, 0.1], g], 0.11, 0.09, '#fff8ee', 1, CLOTH); k.lump(g, [0.14, 0.13, 0.13], '#fff8ee', 1.08, CLOTH);
      k.limb([g[0] + 0.02, g[1] - 0.04, g[2] + 0.07], [g[0] + 0.02, g[1] + 0.2, g[2] + 0.09], [0.24, 0.03], '#fff2c8', 1.05, SNOW, 'block'); for (let i = 0; i < 4; i++) k.limb([g[0] - 0.06, g[1] + 0.15 - i * 0.042, g[2] + 0.11], [g[0] + 0.09, g[1] + 0.15 - i * 0.042, g[2] + 0.11], [0.012, 0.008], rose, 1, SOIL, 'tube');
      chain(k, [[e[0], e[1] + 0.02, e[2] + 0.06], [e[0] - 0.08, e[1] + 0.2, e[2] + 0.08], [e[0] - 0.02, e[1] + 0.34, e[2] + 0.05]], 0.035, 0.03, '#f0c060', 1.1, METAL); k.lump([e[0] - 0.02, e[1] + 0.38, e[2] + 0.05], [0.15, 0.1, 0.1], rose, 1.1, CLOTH); });
    for (let i = 0; i < 9; i++) { const u = (t * 0.08 + i / 9) % 1, a = i * 2.3 + t * 0.2; k.lump([cos(a) * (0.55 + (i % 3) * 0.08), 1.25 - u * 1.2, sin(a) * 0.35], [0.03, 0.045, 0.012], i % 3 ? rose : '#f0c060', 1.1, CLOTH); } return k.parts; },
  // The fitting dummy of the dressmaker: pins in the shoulder, tape round the neck.
  fitting: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, brass = '#e8b850', wood = '#8a5430', tape = '#f8e070';
    for (const [x, z] of [[-0.24, 0.16], [0.24, 0.16], [0, -0.24]]) { chain(k, [[0, 0.3, 0], [x * 0.7, 0.17, z * 0.7], [x, 0.03, z]], 0.075, 0.065, wood, 1, WOOD); k.lump([x, 0.03, z], [0.11, 0.06, 0.11], brass, 1, METAL); }
    hinge(k, [0, 0.3, 0], [hot * 0.36 + min(0, hit) * 0.28 - hurt * 0.14, sin(t * 0.5) * 0.09, sin(t * 0.85) * 0.035], () => {
      k.limb([0, 0.28, 0], [0, 0.46, 0], 0.09, wood, 1.1, WOOD, 'tube'); ring(k, [0, 0.46, 0], 0.17, 0.045, brass, 1.1, METAL, 12, 0);
      // Hips, waist, chest, shoulders: stuffed linen with a seam down the middle.
      for (const [y, w, h] of [[0.53, 0.42, 0.18], [0.64, 0.3, 0.16], [0.76, 0.4, 0.22], [0.88, 0.52, 0.18]]) k.lump([0, y, 0], [w, h, w * 0.66], skin, 0.98 + (y > 0.7 ? 0.06 : 0), CLOTH);
      for (let i = 0; i < 8; i++) k.lump([0, 0.5 + i * 0.058, i < 2 ? 0.13 : i < 4 ? 0.1 : 0.14 + (i > 5 ? 0.02 : 0)], [0.024, 0.03, 0.025], '#8a5a3a', 1, CLOTH);
      k.limb([0, 0.94, 0], [0, 1.02, 0], 0.13, skin, 0.92, CLOTH, 'tube'); k.lump([0, 1.05, 0], [0.17, 0.07, 0.15], wood, 1.3, WOOD); k.lump([0, 1.11, 0], [0.08, 0.09, 0.08], brass, 1.2, METAL);
      // A tape measure for a scarf, both ends marked.
      for (const s of [-1, 1]) chain(k, [[0, 0.99, 0.09], [s * 0.14, 0.93, 0.19], [s * 0.15, 0.7, 0.21], [s * 0.2 + sin(t * 1.1 + s) * 0.015, 0.48, 0.24]], 0.055, 0.045, tape, 1, CLOTH); for (let i = 0; i < 6; i++) k.lump([0.15, 0.89 - i * 0.07, 0.235], [0.045, 0.01, 0.01], '#4a3a30', 1, SOIL);
      // Pins stuck in the shoulder, with heads of every colour.
      for (let i = 0; i < 7; i++) { const x = -0.14 - (i % 4) * 0.04, y = 0.94 + (i % 3) * 0.02, z = (i % 3 - 1) * 0.07; k.limb([x, y - 0.03, z], [x - 0.02, y + 0.07, z], 0.012, '#d8dce8', 1.2, METAL, 'tube'); k.lump([x - 0.02, y + 0.08, z], [0.035, 0.035, 0.035], ['#e8586a', '#6ab0f0', '#8ad080'][i % 3], 1.15, CRYSTAL); }
      stare(k, [0, 0.82, 0.17], 0.09, 0.085, glow, t); both(s => k.limb([s * 0.03, 0.88 - hot * 0.015, 0.2], [s * 0.16, 0.9 + hot * 0.025, 0.17], 0.028, '#6a3c22', 1, SOIL, 'tube')); k.lump([0, 0.72, 0.17], [0.09, 0.025 + hot * 0.09, 0.035], '#6a2c28', 1, SOIL);
      // Two thin arms of jointed wood, one with the shears, one with the pincushion.
      const lift = min(0, hit), e = [0.55 - hot * 0.22, 0.58 + hot * 0.24 - lift * 0.34 + sin(t * 0.9) * 0.02, 0.2 + hot * 0.34]; chain(k, [[0.25, 0.88, 0], [0.45, 0.72, 0.04], e], 0.07, 0.06, wood, 1.15, WOOD); k.lump(e, [0.11, 0.1, 0.1], wood, 1.3, WOOD);
      for (const s of [-1, 1]) { k.limb(e, [e[0] + s * 0.1 * (1 - hot), e[1] + 0.34, e[2] + 0.07], [0.045, 0.025], '#dce4f4', 1.1, METAL, 'cone'); ring(k, [e[0] - s * 0.06, e[1] - 0.09, e[2]], 0.055, 0.024, brass, 1.1, METAL, 8, PI / 2); }
      const g = [-0.55 + hot * 0.1, 0.56 + sin(t * 0.9 + 1) * 0.02 + hot * 0.14, 0.2 + hot * 0.24]; chain(k, [[-0.25, 0.88, 0], [-0.45, 0.72, 0.04], g], 0.07, 0.06, wood, 1.15, WOOD); k.lump(g, [0.17, 0.12, 0.15], '#d85a68', 1, CLOTH); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; k.limb([g[0] + cos(a) * 0.04, g[1] + 0.04, g[2] + sin(a) * 0.035], [g[0] + cos(a) * 0.07, g[1] + 0.13, g[2] + sin(a) * 0.06], 0.012, '#d8dce8', 1.2, METAL, 'tube'); } });
    return k.parts; },
  // The wedding chest: linen folded for children who came and went, a lid that will not be told.
  hopechest: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, dark = '#7a4a2c', brass = '#f0c260', linen = '#f6efdc', open = 0.12 + max(0, sin(t * 0.8)) ** 6 * 0.1 + hot * 0.42 - min(0, hit) * 0.08;
    both(s => { foot(k, s, 0.32, 0.16, 0.19, dark, t); foot(k, s, 0.34, -0.18, 0.17, dark, t + 2); });
    hinge(k, [0, 0.12, 0], [hot * 0.24 + min(0, hit) * 0.22 - hurt * 0.1, sin(t * 0.45) * 0.06, sin(t * 0.75) * 0.03], () => {
      // Body of carved wood, two bands of brass, and hearts cut into the front.
      k.limb([0, 0.1, 0], [0, 0.52, 0], [0.96, 0.56], skin, 0.96, WOOD, 'block'); k.limb([0, 0.1, 0], [0, 0.16, 0], [1.02, 0.62], dark, 1, WOOD, 'block'); k.limb([0, 0.48, 0], [0, 0.54, 0], [1.02, 0.62], dark, 1.15, WOOD, 'block');
      for (const s of [-1, 1]) { k.limb([s * 0.34, 0.12, 0.29], [s * 0.34, 0.52, 0.29], [0.09, 0.03], brass, 1, METAL, 'block'); for (const q of [-1, 1]) k.lump([s * 0.19 + q * 0.035, 0.36, 0.29], [0.085, 0.09, 0.035], '#e0586a', 1, CLOTH); k.limb([s * 0.19, 0.36, 0.29], [s * 0.19, 0.27, 0.29], [0.1, 0.03], '#e0586a', 1, CLOTH, 'cone'); }
      // Linen pressing out of the gap, embroidered, lavender tucked in.
      for (let i = 0; i < 5; i++) k.lump([(i - 2) * 0.17, 0.56 + (i % 2) * 0.02, 0.02], [0.24, 0.1, 0.46], linen, 0.94 + (i % 2) * 0.08, CLOTH); for (const s of [-1, 1]) { chain(k, [[s * 0.3, 0.56, 0.2], [s * 0.34, 0.46, 0.32], [s * 0.37 + sin(t * 1.1 + s) * 0.012, 0.28, 0.34]], 0.13, 0.08, linen, 1.05, CLOTH); k.lump([s * 0.36, 0.36, 0.385], [0.05, 0.05, 0.02], '#7a80d0', 1, CLOTH); }
      for (let i = 0; i < 3; i++) { k.limb([-0.06 + i * 0.06, 0.58, 0.22], [-0.1 + i * 0.1, 0.72, 0.26], 0.018, '#7a9a58', 1, GRASS, 'tube'); for (let j = 0; j < 3; j++) k.lump([-0.09 + i * 0.09, 0.68 + j * 0.026, 0.255], [0.035, 0.028, 0.035], '#9a80d8', 1.1, CLOTH); }
      // Eyes in the dark under the lid.
      k.limb([0, 0.54, -0.02], [0, 0.68 + open * 0.2, -0.02], [0.8, 0.4], '#24141c', 1, SOIL, 'block'); stare(k, [0, 0.64 + open * 0.14, 0.21], 0.17, 0.12, glow, t);
      // The lid, rounded, hinged at the back, with a brass lock that has no key.
      hinge(k, [0, 0.56, -0.3], [-open, 0, sin(t * 1.3) * 0.012], () => { for (let i = 0; i < 4; i++) k.limb([0, 0.7 + i * 0.05, 0], [0, 0.7 + (i + 1.12) * 0.05, 0], [1.02 - i * 0.07, 0.62 - i * 0.12], i === 1 ? dark : skin, 1.02 + i * 0.05, WOOD, 'block'); for (const s of [-1, 1]) k.limb([s * 0.34, 0.7, 0.32], [s * 0.34, 0.9, 0.18], [0.09, 0.035], brass, 1, METAL, 'block'); k.lump([0, 0.74, 0.335], [0.15, 0.17, 0.05], brass, 1.15, METAL); k.lump([0, 0.73, 0.365], [0.045, 0.075, 0.02], '#1c1018', 1, SOIL); for (let i = 0; i < 7; i++) k.lump([(i - 3) * 0.12, 0.93, 0.02], [0.05, 0.04, 0.05], brass, 1.2, METAL); });
      both(s => { const e = [s * (0.72 - hot * 0.28), 0.4 + hot * 0.24 - min(0, hit) * 0.3 + sin(t * 0.9 + s) * 0.025, 0.2 + hot * 0.4]; chain(k, [[s * 0.48, 0.42, 0.06], [s * 0.66, 0.34, 0.12], e], 0.14, 0.11, linen, 0.96, CLOTH); k.lump(e, [0.18, 0.15, 0.16], linen, 1.08, CLOTH); }); });
    return k.parts; },
  // The head waiter: a tail coat, white gloves, a tray with nothing on it for seven years.
  butler: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, white = '#fbf6ea', face = '#e8c4a0', silver = '#d8dce8', red = '#c8384c';
    both(s => { foot(k, s, 0.12, 0.08, 0.15, '#201c28', t, METAL); k.limb([s * 0.1, 0.46, 0], [s * 0.12, 0.08, 0.02], 0.1, skin, 0.86, CLOTH, 'tube'); });
    hinge(k, [0, 0.46, 0], [hot * 0.3 + min(0, hit) * 0.26 - hurt * 0.14 + sin(t * 0.45) * 0.035, sin(t * 0.55) * 0.06, sin(t * 0.8) * 0.02], () => {
      // The tails, the coat, the shirt front, the bow.
      both(s => chain(k, [[s * 0.1, 0.52, -0.08], [s * 0.16, 0.34, -0.13], [s * 0.2 + sin(t * 0.9 + s) * 0.015, 0.14, -0.15]], 0.14, 0.05, skin, 0.92, CLOTH));
      k.lump([0, 0.58, 0], [0.36, 0.24, 0.24], skin, 1, CLOTH); k.lump([0, 0.74, 0], [0.48, 0.3, 0.27], skin, 1.06, CLOTH); k.lump([0, 0.7, 0.1], [0.18, 0.32, 0.1], white, 0.98, CLOTH); for (let i = 0; i < 3; i++) k.lump([0, 0.62 + i * 0.075, 0.156], [0.026, 0.026, 0.02], '#2c2430', 1, METAL);
      both(s => { chain(k, [[s * 0.05, 0.87, 0.12], [s * 0.13, 0.72, 0.145], [s * 0.06, 0.56, 0.14]], 0.055, 0.045, skin, 1.35, CLOTH); k.limb([0, 0.86, 0.165], [s * 0.1, 0.875, 0.155], [0.05, 0.03], red, 1, CLOTH, 'cone'); }); k.lump([0, 0.862, 0.17], [0.038, 0.038, 0.03], red, 1.2, CLOTH); k.lump([-0.15, 0.78, 0.13], [0.055, 0.055, 0.03], '#f8a8b8', 1, CLOTH);
      // A head held very high, hair parted, a thin moustache.
      k.lump([0, 1.02, 0.01], [0.29, 0.3, 0.27], face, 1, SOIL); k.lump([0, 1.14, -0.02], [0.31, 0.14, 0.29], '#241c24', 1, SOIL); k.limb([0.05, 1.2, 0.06], [0.05, 1.19, -0.1], 0.014, '#8a6a60', 1, SOIL, 'tube'); stare(k, [0, 1.04, 0.135], 0.064, 0.062, glow, t);
      both(s => { k.limb([s * 0.02, 1.085 + hot * 0.015, 0.15], [s * 0.11, 1.105 + hot * 0.03, 0.13], 0.02, '#241c24', 1, SOIL, 'tube'); chain(k, [[s * 0.01, 0.955, 0.155], [s * 0.07, 0.95, 0.155], [s * 0.115, 0.98 + sin(t * 1.3) * 0.004, 0.13]], 0.024, 0.014, '#241c24', 1, SOIL); }); k.lump([0, 1.0, 0.15], [0.045, 0.07, 0.05], face, 0.9, SOIL); k.lump([0, 0.93, 0.13], [0.07, 0.02 + hot * 0.07, 0.03], '#8a3a40', 1, SOIL);
      // The tray held up in one white glove; a napkin over the other arm.
      const lift = min(0, hit), e = [0.5 - hot * 0.18, 0.82 + hot * 0.14 - lift * 0.34 + sin(t * 0.9) * 0.012, 0.14 + hot * 0.4]; chain(k, [[0.24, 0.82, 0], [0.42, 0.68, 0.06], e], 0.095, 0.08, skin, 1.08, CLOTH); k.lump(e, [0.12, 0.1, 0.11], white, 1.05, CLOTH);
      k.limb([e[0], e[1] + 0.06, e[2]], [e[0], e[1] + 0.085, e[2]], [0.48, 0.34], silver, 1.1, METAL, 'tube'); ring(k, [e[0], e[1] + 0.09, e[2]], 0.23, 0.025, silver, 1.25, METAL, 12, 0); for (let i = 0; i < 4; i++) k.lump([e[0], e[1] + 0.12 + i * 0.045, e[2]], [0.27 - i * 0.06, 0.06, 0.21 - i * 0.045], silver, 1 + i * 0.07, METAL); k.lump([e[0], e[1] + 0.31, e[2]], [0.05, 0.05, 0.05], '#f0c060', 1.1, METAL);
      const g = [-0.4 + hot * 0.08, 0.62 + sin(t * 0.9 + 1) * 0.012 + hot * 0.14, 0.24 + hot * 0.2]; chain(k, [[-0.24, 0.82, 0], [-0.4, 0.66, 0.08], g], 0.095, 0.08, skin, 1.08, CLOTH); k.lump(g, [0.12, 0.1, 0.11], white, 1.05, CLOTH); k.limb([g[0] - 0.02, g[1] + 0.02, g[2] + 0.02], [g[0] - 0.02, g[1] - 0.24, g[2] + 0.04], [0.17, 0.035], white, 0.96, SNOW, 'block'); k.limb([g[0] - 0.02, g[1] - 0.18, g[2] + 0.062], [g[0] - 0.02, g[1] - 0.2, g[2] + 0.062], [0.17, 0.008], red, 1, CLOTH, 'block'); });
    return k.parts; },
  // The wedding cake of seven floors, one for every year. It leans, and it knows it.
  tiered: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, cream = '#fff8ec', pink = '#f08aa0', gold = '#f0c060', green = '#7ab060', sway = sin(t * 0.8) * 0.022 + hot * 0.05;
    k.limb([0, 0.02, 0], [0, 0.08, 0], [1.02, 0.74], '#d8dce8', 1, METAL, 'tube'); ring(k, [0, 0.08, 0], 0.5, 0.045, gold, 1.05, METAL, 16, 0);
    // Seven tiers, each a little off from the one under it.
    for (let i = 0; i < 7; i++) { const w = 0.84 - i * 0.095, y = 0.09 + i * 0.138, x = sin(i * 1.7) * 0.022 + sway * i * 0.55 + (hurt ? sin(i * 9) * hurt * 0.03 : 0); k.limb([x, y, 0], [x, y + 0.118, 0], [w, w * 0.76], i % 2 ? skin : '#f8c8b0', 1, SNOW, 'tube'); k.limb([x, y + 0.11, 0], [x, y + 0.142, 0], [w * 1.04, w * 0.8], cream, 1.06, SNOW, 'tube');
      for (let j = 0; j < 9; j++) { const a = (j - 4) * 0.34; k.lump([x + sin(a) * w * 0.505, y + 0.095 - (j % 2) * 0.022, cos(a) * w * 0.385], [0.055, 0.065, 0.045], cream, 1.08, SNOW); if (j % 2 === i % 2) k.lump([x + sin(a) * w * 0.51, y + 0.045, cos(a) * w * 0.39], [0.042, 0.042, 0.035], i % 3 ? pink : green, 1.1, CRYSTAL); } }
    // A face on the third floor, very dignified, on the verge.
    const fy = 0.45, fx = sin(3.4) * 0.022 + sway * 1.4; stare(k, [fx, fy + 0.03, 0.245], 0.11, 0.1, glow, t); both(s => { k.lump([fx + s * 0.21, fy - 0.03, 0.22], [0.09, 0.06, 0.04], pink, 1, SNOW); k.limb([fx + s * 0.04, fy + 0.1 + hot * 0.015, 0.27], [fx + s * 0.18, fy + 0.11 - hot * 0.03, 0.25], 0.028, '#8a5a4a', 1, SOIL, 'tube'); }); k.lump([fx, fy - 0.055, 0.27], [0.11, 0.035 + hot * 0.1, 0.045], '#8a3048', 1, SOIL);
    // The two figurines on top, under one umbrella of sugar.
    const tx = sin(6 * 1.7) * 0.022 + sway * 3.6, ty = 1.06; for (const s of [-1, 1]) { k.limb([tx + s * 0.055, ty, 0], [tx + s * 0.055, ty + 0.12, 0], [0.075, 0.065], s < 0 ? '#2c2a3c' : cream, 1, SNOW, 'cone'); k.lump([tx + s * 0.055, ty + 0.14, 0], [0.055, 0.055, 0.055], '#e8c4a0', 1, SNOW); }
    k.limb([tx, ty, -0.04], [tx, ty + 0.25, -0.04], 0.015, gold, 1, METAL, 'tube'); k.lump([tx, ty + 0.27, -0.02], [0.24, 0.07, 0.19], pink, 1.1, CLOTH);
    // Candles on every floor, not one lit; arms of icing sleeve with a cake server and a fork.
    for (let i = 0; i < 5; i++) { const y = 0.22 + i * 0.138, s = i % 2 ? 1 : -1, x = s * (0.3 - i * 0.04) + sway * i * 0.5; k.limb([x, y, 0.2 - i * 0.02], [x, y + 0.1, 0.2 - i * 0.02], 0.026, i % 2 ? gold : pink, 1.1, CRYSTAL, 'tube'); }
    both(s => { const e = [s * (0.7 - hot * 0.3), 0.4 + hot * 0.3 - min(0, hit) * 0.3 + sin(t * 1.0 + s) * 0.025, 0.18 + hot * 0.4]; chain(k, [[s * 0.38 + sway, 0.36, 0.04], [s * 0.6, 0.28, 0.1], e], 0.12, 0.1, cream, 1, SNOW); k.lump(e, [0.16, 0.14, 0.15], cream, 1.1, SNOW); k.limb(e, [e[0] + s * 0.03, e[1] + 0.3, e[2] + 0.06], 0.035, '#d8dce8', 1.2, METAL, 'tube'); if (s > 0) k.lump([e[0] + 0.04, e[1] + 0.37, e[2] + 0.07], [0.14, 0.17, 0.04], '#d8dce8', 1.25, METAL); else for (let i = 0; i < 3; i++) k.limb([e[0] - 0.03 + (i - 1) * 0.04, e[1] + 0.29, e[2] + 0.06], [e[0] - 0.03 + (i - 1) * 0.04, e[1] + 0.43, e[2] + 0.07], 0.022, '#d8dce8', 1.25, METAL, 'cone'); });
    for (let i = 0; i < 5; i++) { const u = 0.5 - 0.5 * cos(t * 0.5 + i * 1.3); k.lump([cos(i * 2.4) * (0.4 + u * 0.1), 0.9 - u * 0.82, sin(i * 2.4) * 0.3 + 0.1], [0.04, 0.035, 0.04], i % 2 ? cream : pink, 1.05, SNOW); } return k.parts; },
  // --- The country that knows everything ------------------------------------------------
  // A luggage label that flew off: a parchment card with clipped corners, its red string, stilts.
  flytag: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, ink = '#4a3450', red = '#d84a3c', edge = '#c89858', flap = sin(t * 2.1) * 0.03;
    both(s => { foot(k, s, 0.15, 0.06, 0.13, ink, t, WOOD); k.limb([s * 0.13, 0.32, 0], [s * 0.15, 0.07, 0.04], 0.045, ink, 1, WOOD, 'tube'); });
    hinge(k, [0, 0.3, 0], [hot * 0.4 + min(0, hit) * 0.32 - hurt * 0.14, sin(t * 0.6) * 0.14, sin(t * 1.1) * 0.06], () => {
      k.limb([0, 0.28, 0], [0, 0.82, 0], [0.62, 0.09], skin, 1, SOIL, 'block'); k.limb([0, 0.82, 0], [0, 0.93, 0], [0.44, 0.085], skin, 1.06, SOIL, 'block'); k.limb([0, 0.93, 0], [0, 1.0, 0], [0.26, 0.08], skin, 1.1, SOIL, 'block');
      for (const y of [0.29, 0.81]) k.limb([-0.31, y, 0.05], [0.31, y, 0.05], [0.03, 0.02], edge, 1, SOIL, 'block');
      ring(k, [0, 0.93, 0.05], 0.045, 0.024, '#e8b84c', 1.1, METAL, 8, PI / 2);
      chain(k, [[0, 0.95, 0.06], [-0.2, 1.14 + flap, 0.02], [-0.36, 1.02, 0.04], [-0.42, 0.8 + flap, 0.1]], 0.028, 0.024, red, 1, CLOTH);
      // Three lines of writing, the last one crossed out.
      for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) k.limb([-0.22 + j * 0.08, 0.44 - i * 0.055 + (j % 2) * 0.006, 0.052], [-0.17 + j * 0.08, 0.44 - i * 0.055, 0.052], [0.02, 0.012], ink, 1.1, SOIL, 'block');
      k.limb([-0.24, 0.33, 0.066], [0.24, 0.345, 0.066], [0.024, 0.01], red, 1, CLOTH, 'block');
      stare(k, [0, 0.68 + hot * 0.02, 0.07], 0.12, 0.11, glow, t); both(s => k.limb([s * 0.05, 0.77 - hot * 0.03, 0.08], [s * 0.2, 0.79 + hot * 0.02, 0.08], 0.034, ink, 1, SOIL, 'tube')); k.lump([0, 0.56, 0.06], [0.16, 0.035 + hot * 0.12, 0.04], ink, 0.8, SOIL);
      // Two strings for arms, a wax seal in each.
      both(s => { const e = [s * (0.6 - hot * 0.2), 0.46 + hot * 0.3 - min(0, hit) * 0.3 + sin(t * 1.3 + s) * 0.04, 0.16 + hot * 0.38]; chain(k, [[s * 0.3, 0.56, 0.03], [s * 0.48, 0.42, 0.08], e], 0.035, 0.03, red, 1.05, CLOTH); k.lump(e, [0.15, 0.15, 0.07], red, 1.15, SNOW); k.lump([e[0], e[1], e[2] + 0.04], [0.06, 0.06, 0.03], '#fff0c8', 1, SNOW); });
    });
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + t * 0.4; k.lump([cos(a) * 0.52, 0.62 + sin(a * 2 + i) * 0.34, sin(a) * 0.25 - 0.05], [0.09, 0.055, 0.02], '#fff6de', 1.05, SNOW); } return k.parts; },
  // An owl that passed every examination, then sat them again: round glasses, a square cap.
  scholowl: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, cream = '#f4e2bc', dark = '#5a3a2c', gold = '#f0c060', cap = '#34285a', beak = '#f0a040', br = sin(t * 1.1) * 0.012;
    both(s => { foot(k, s, 0.15, 0.1, 0.15, beak, t, WOOD); for (let i = 0; i < 3; i++) k.limb([s * 0.15, 0.08, 0.1], [s * 0.15 + (i - 1) * 0.06, 0.02, 0.2], [0.035, 0.03], beak, 0.9, WOOD, 'cone'); });
    hinge(k, [0, 0.14, 0], [hot * 0.34 + min(0, hit) * 0.3 - hurt * 0.12, sin(t * 0.45) * 0.1, sin(t * 0.8) * 0.045], () => {
      k.lump([0, 0.38, 0], [0.66, 0.6 + br, 0.5], skin, 0.95, CLOTH); k.lump([0, 0.36, 0.13], [0.44, 0.46, 0.3], cream, 1, SNOW);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) k.limb([(j - 1) * 0.1 + (i % 2) * 0.03, 0.47 - i * 0.07, 0.28], [(j - 1) * 0.1 + (i % 2) * 0.03, 0.43 - i * 0.07, 0.285], 0.034, skin, 0.9, CLOTH, 'cone');
      k.lump([0, 0.75 + br, 0.02], [0.7, 0.46, 0.5], skin, 1.05, CLOTH); both(s => k.limb([s * 0.22, 0.9, 0], [s * 0.38, 1.1 + hot * 0.04, -0.02], [0.14, 0.08], skin, 1.12, CLOTH, 'cone'));
      both(s => { k.lump([s * 0.155, 0.76 + br, 0.23], [0.29, 0.29, 0.1], cream, 1.06, SNOW); ring(k, [s * 0.155, 0.76 + br, 0.3], 0.135, 0.028, gold, 1.15, METAL, 12, PI / 2); });
      k.limb([-0.03, 0.77 + br, 0.31], [0.03, 0.77 + br, 0.31], 0.024, gold, 1.1, METAL, 'tube'); stare(k, [0, 0.755 + br, 0.28], 0.155, 0.13, glow, t);
      k.limb([0, 0.72 + br, 0.3], [0, 0.6 + br - hot * 0.03, 0.34], [0.1, 0.07], beak, 1.05, WOOD, 'cone');
      both(s => k.limb([s * 0.06, 0.915 - hot * 0.04 + br, 0.27], [s * 0.27, 0.93 + hot * 0.04 + br, 0.23], 0.04, dark, 1, CLOTH, 'tube'));
      // The square cap, askew, its tassel swinging.
      k.limb([0.02, 0.96 + br, -0.02], [0.03, 1.05 + br, -0.02], [0.3, 0.26], cap, 1, CLOTH, 'tube'); k.limb([0.03, 1.05 + br, -0.02], [0.03, 1.09 + br, -0.02], [0.52, 0.44], cap, 1.2, CLOTH, 'block'); k.lump([0.03, 1.11 + br, -0.02], [0.07, 0.04, 0.07], gold, 1.1, METAL);
      chain(k, [[0.03, 1.1 + br, -0.02], [0.27, 1.07 + br, 0.12], [0.3 + sin(t * 1.6) * 0.03, 0.9, 0.17]], 0.02, 0.018, gold, 1.05, CLOTH); k.lump([0.3 + sin(t * 1.6) * 0.03, 0.87, 0.17], [0.07, 0.1, 0.06], gold, 1, CLOTH);
      // Wings that open when it has an objection; a book under one of them.
      both(s => { const lift = hot * 0.5 - min(0, hit) * 0.35 + sin(t * 1.2 + s) * 0.02; for (let i = 0; i < 4; i++) k.limb([s * 0.28, 0.55 - i * 0.035, 0.02 - i * 0.02], [s * (0.44 + lift * 0.5 + i * 0.015), 0.16 + lift * 0.9 + i * 0.07, 0.07 + hot * 0.22], [0.13, 0.06], skin, 0.84 + i * 0.07, CLOTH, 'cone'); });
      k.limb([-0.4, 0.3, 0.2], [-0.4, 0.5, 0.2], [0.16, 0.08], '#c85040', 1, CLOTH, 'block'); k.limb([-0.4, 0.31, 0.245], [-0.4, 0.49, 0.245], [0.12, 0.01], '#fff0d0', 1, SNOW, 'block');
    });
    return k.parts; },
  // A globe that will tell you the name of every town, and already has.
  chatglobe: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, land = '#7ab45c', sand = '#e8c478', brass = '#e8b450', wood = '#8a5a3a', talk = abs(sin(t * 5)) * 0.03;
    both(s => { foot(k, s, 0.2, 0.08, 0.16, wood, t, WOOD); k.limb([s * 0.06, 0.24, 0], [s * 0.2, 0.07, 0.04], 0.075, wood, 1, WOOD, 'tube'); });
    k.limb([0, 0.22, 0], [0, 0.3, 0], [0.16, 0.16], brass, 1, METAL, 'tube');
    hinge(k, [0, 0.3, 0], [hot * 0.3 + min(0, hit) * 0.3 - hurt * 0.14, sin(t * 0.5) * 0.16, 0.06 + sin(t * 0.8) * 0.03], () => {
      k.lump([0, 0.66, 0], [0.7, 0.7, 0.66], skin, 1, SNOW);
      for (const [x, y, z, w, h, c] of [[-0.2, 0.82, 0.2, 0.2, 0.14, land], [0.24, 0.88, 0.1, 0.16, 0.12, sand], [0.27, 0.56, 0.17, 0.14, 0.22, land], [-0.3, 0.56, 0.08, 0.12, 0.18, sand], [-0.04, 0.96, 0.05, 0.22, 0.08, land], [0.06, 0.38, 0.17, 0.2, 0.08, sand], [-0.18, 0.7, -0.27, 0.24, 0.2, land]]) k.lump([x, y, z], [w, h, 0.12], c, 1, GRASS);
      // The brass meridian, and the knobs at its two ends.
      for (let i = 0; i < 18; i++) { const a = -PI / 2 + i / 18 * PI, b = -PI / 2 + (i + 1) / 18 * PI; k.limb([cos(a) * 0.42, 0.66 + sin(a) * 0.42, -0.02], [cos(b) * 0.42, 0.66 + sin(b) * 0.42, -0.02], 0.035, brass, 1.1, METAL, 'tube'); }
      for (const y of [0.24, 1.08]) k.lump([0, y, -0.02], [0.1, 0.1, 0.1], brass, 1.2, METAL);
      stare(k, [0, 0.74 + hot * 0.015, 0.33], 0.12, 0.11, glow, t); both(s => { k.lump([s * 0.22, 0.65, 0.3], [0.09, 0.055, 0.04], '#f09080', 1, SNOW); k.limb([s * 0.04, 0.845, 0.35], [s * 0.2, 0.86 + hot * 0.03, 0.31], 0.032, '#3a2a40', 1, SOIL, 'tube'); });
      // A mouth that never quite shuts.
      k.lump([0, 0.56, 0.335], [0.22, 0.07 + talk + hot * 0.1, 0.06], '#3a1c28', 1, SOIL); k.lump([0, 0.545 - talk * 0.4 - hot * 0.03, 0.365], [0.12, 0.035, 0.03], '#e86a70', 1, CLOTH);
      both(s => { const e = [s * (0.66 - hot * 0.2), 0.52 + hot * 0.34 - min(0, hit) * 0.3 + sin(t * 1.4 + s * 2) * 0.05, 0.2 + hot * 0.34]; chain(k, [[s * 0.33, 0.55, 0.05], [s * 0.5, 0.44, 0.1], e], 0.07, 0.06, brass, 1, METAL); k.lump(e, [0.14, 0.13, 0.12], '#fff4e0', 1.05, SNOW); k.limb(e, [e[0] + s * 0.03, e[1] + 0.13, e[2] + 0.02], 0.04, '#fff4e0', 1.05, SNOW, 'tube'); });
    });
    // Names of towns that keep coming out of it.
    for (let i = 0; i < 6; i++) { const u = 0.5 - 0.5 * cos(t * 1.2 + i * 1.05); k.lump([0.34 + u * 0.3 * (i % 2 ? 1 : -1.9), 0.62 + u * 0.55, 0.3], [0.1 * (1 - u) + 0.02, 0.035, 0.02], '#fff6de', 1, SNOW); } return k.parts; },
  // The finger raised before anybody else: it left its owner, who was too slow.
  upfinger: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, seam = '#c8b49c', cuff = '#3a5a90', button = '#f0c060', wag = sin(t * 2.4) * 0.03 * (1 + hot * 2);
    both(s => { foot(k, s, 0.14, 0.07, 0.15, '#4a2c30', t, WOOD); k.limb([s * 0.12, 0.2, 0], [s * 0.14, 0.07, 0.04], 0.07, '#4a2c30', 1.2, CLOTH, 'tube'); });
    hinge(k, [0, 0.18, 0], [hot * 0.3 + min(0, hit) * 0.3 - hurt * 0.14, sin(t * 0.55) * 0.09, sin(t * 0.9) * 0.04], () => {
      k.limb([0, 0.15, 0], [0, 0.29, 0], [0.38, 0.32], cuff, 1, CLOTH, 'tube'); ring(k, [0, 0.29, 0], 0.18, 0.04, '#fff6e4', 1, SNOW, 12, 0); k.lump([0, 0.22, 0.17], [0.07, 0.07, 0.04], button, 1.2, METAL);
      k.lump([0, 0.5, 0], [0.56, 0.46, 0.36], skin, 1, SNOW);
      // The raised one, tall as the rest together.
      chain(k, [[-0.14, 0.62, 0], [-0.16 + wag, 0.92, 0.01], [-0.16 + wag * 2, 1.2 + hot * 0.04, 0.02]], 0.15, 0.13, skin, 1.05, SNOW); k.lump([-0.16 + wag * 2, 1.21 + hot * 0.04, 0.02], [0.14, 0.15, 0.13], skin, 1.12, SNOW);
      // The three others, folded down, and the thumb across.
      for (let i = 0; i < 3; i++) { const x = i * 0.115; chain(k, [[x, 0.66 - i * 0.03, 0.02], [x + 0.01, 0.75 - i * 0.035, 0.12], [x, 0.63 - i * 0.03, 0.2]], 0.1, 0.09, skin, 0.94 + i * 0.03, SNOW); }
      chain(k, [[-0.26, 0.45, 0.06], [-0.3, 0.56, 0.17], [-0.12, 0.6, 0.23]], 0.11, 0.09, skin, 0.98, SNOW);
      for (let i = 0; i < 3; i++) k.limb([-0.1 + i * 0.09, 0.31, 0.15], [-0.14 + i * 0.1, 0.4, 0.18], 0.016, seam, 0.9, CLOTH, 'tube');
      stare(k, [0.02, 0.52 + hot * 0.02, 0.19], 0.105, 0.095, glow, t); both(s => k.limb([0.02 + s * 0.04, 0.615 - hot * 0.03, 0.21], [0.02 + s * 0.18, 0.625 + hot * 0.03, 0.2], 0.032, '#4a2c30', 1, SOIL, 'tube')); k.lump([0.02, 0.41, 0.19], [0.13, 0.03 + hot * 0.1, 0.04], '#6a2c34', 1, SOIL);
      both(s => { const e = [s * (0.56 - hot * 0.18), 0.34 + hot * 0.28 - min(0, hit) * 0.3 + sin(t * 1.2 + s) * 0.03, 0.18 + hot * 0.36]; chain(k, [[s * 0.2, 0.25, 0.06], [s * 0.42, 0.22, 0.12], e], 0.08, 0.07, cuff, 1.2, CLOTH); k.lump(e, [0.14, 0.13, 0.12], skin, 1.08, SNOW); });
    });
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + t; k.lump([-0.16 + cos(a) * 0.16, 1.36 + sin(a * 2) * 0.03, sin(a) * 0.12], [0.035, 0.05, 0.035], '#ffd060', 1.1, CRYSTAL); } return k.parts; },
  // The Answer to Everything: every dictionary of the country, one on the other, a face in the
  // middle volume and ribbons to keep its places.
  allanswer: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, page = '#fff0cc', gold = '#f0c050', ink = '#2c1c34', br = sin(t * 0.7) * 0.01;
    const volume = (y, w, h, d, x, hex) => { k.limb([x, y, 0], [x, y + h, 0], [w, d], hex, 1, CLOTH, 'block'); k.limb([x + 0.015, y + h * 0.18, 0.02], [x + 0.015, y + h * 0.82, 0.02], [w * 0.95, d + 0.005], page, 1, SNOW, 'block'); for (const f of [0.04, 0.9]) k.limb([x, y + h * f, 0.004], [x, y + h * (f + 0.06), 0.004], [w * 1.03, d + 0.025], gold, 1, METAL, 'block'); };
    both(s => foot(k, s, 0.26, 0.1, 0.22, ink, t, WOOD));
    hinge(k, [0, 0.06, 0], [hot * 0.18 + min(0, hit) * 0.16 - hurt * 0.1, sin(t * 0.35) * 0.06, sin(t * 0.55) * 0.02], () => {
      volume(0.08, 0.82, 0.17, 0.46, 0.02, '#4a6aa8'); volume(0.25, 0.7, 0.14, 0.42, -0.04, '#6a9450');
      // The middle volume holds the face.
      k.limb([0, 0.39, 0], [0, 0.8 + br, 0], [0.74, 0.44], skin, 1, CLOTH, 'block'); for (const s of [-1, 1]) k.limb([s * 0.34, 0.4, 0.015], [s * 0.34, 0.79 + br, 0.015], [0.05, 0.45], gold, 1.05, METAL, 'block');
      stare(k, [0, 0.65 + br + hot * 0.015, 0.25], 0.15, 0.13, glow, t); ring(k, [0.15, 0.65 + br, 0.31], 0.1, 0.022, gold, 1.2, METAL, 12, PI / 2); chain(k, [[0.25, 0.63, 0.31], [0.32, 0.5, 0.28], [0.3, 0.41, 0.25]], 0.012, 0.012, gold, 1, METAL);
      both(s => k.limb([s * 0.05, 0.755 - hot * 0.035 + br, 0.26], [s * 0.25, 0.775 + hot * 0.035 + br, 0.255], 0.048, ink, 1, SOIL, 'tube'));
      k.lump([0, 0.49, 0.23], [0.28, 0.045 + hot * 0.14, 0.06], ink, 0.8, SOIL); for (let i = 0; i < 5; i++) k.limb([(i - 2) * 0.05, 0.515 + hot * 0.06, 0.25], [(i - 2) * 0.05, 0.49 + hot * 0.06, 0.25], 0.03, page, 1, SNOW, 'cone');
      volume(0.8 + br, 0.62, 0.13, 0.4, 0.05, '#8a5aa8'); volume(0.93 + br, 0.5, 0.11, 0.36, -0.03, '#e0a030');
      // A crown of exclamation marks: it is sure of each one.
      for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.11, up = 1.12 + br + (2 - abs(i - 2)) * 0.04 + sin(t * 2 + i) * 0.012; k.limb([x, up, 0], [x * 1.18, up + 0.17 + hot * 0.03, 0], [0.035, 0.035], gold, 1.15, METAL, 'tube'); k.lump([x, up - 0.035, 0], [0.042, 0.042, 0.042], gold, 1.2, CRYSTAL); }
      // Bookmarks for arms, and an open volume in each hand.
      both(s => { const e = [s * (0.78 - hot * 0.26), 0.52 + hot * 0.26 - min(0, hit) * 0.26 + sin(t * 0.9 + s) * 0.03, 0.2 + hot * 0.4]; chain(k, [[s * 0.36, 0.7, 0.05], [s * 0.62, 0.68, 0.1], e], 0.09, 0.07, s < 0 ? '#d8453c' : '#3a78b8', 1, CLOTH);
        for (const q of [-1, 1]) { k.limb(e, [e[0] + q * 0.15, e[1] + 0.07, e[2] + 0.02], [0.03, 0.22], page, 1, SNOW, 'block'); k.limb([e[0], e[1] - 0.02, e[2]], [e[0] + q * 0.16, e[1] + 0.05, e[2] + 0.02], [0.02, 0.24], skin, 0.9, CLOTH, 'block'); } });
      for (const [x, c] of [[-0.2, '#d8453c'], [0.08, '#3a78b8'], [0.24, '#58a060']]) chain(k, [[x, 0.42, 0.23], [x + sin(t + x * 9) * 0.03, 0.25, 0.28], [x + sin(t * 1.2 + x * 7) * 0.05, 0.06, 0.3]], 0.05, 0.035, c, 1.1, CLOTH);
    });
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t * 0.5; k.lump([cos(a) * 0.72, 0.2 + (i % 3) * 0.34 + sin(t + i) * 0.05, sin(a) * 0.42], [0.1, 0.07, 0.02], page, 1.05, SNOW); } return k.parts; },
  // The head of the office: he knows where everything is filed, his own mother under M.
  bureaucrat: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, face = '#f0caa0', dark = '#28283a', white = '#fff6e4', gold = '#f0c060', visor = '#58b880', wood = '#9a6a40', red = '#b8403c';
    both(s => { foot(k, s, 0.12, 0.08, 0.15, dark, t, WOOD); k.limb([s * 0.1, 0.44, 0], [s * 0.12, 0.08, 0.03], 0.11, dark, 1.3, CLOTH, 'tube'); });
    hinge(k, [0, 0.42, 0], [hot * 0.3 + min(0, hit) * 0.28 - hurt * 0.14, sin(t * 0.4) * 0.07, sin(t * 0.8) * 0.02], () => {
      k.limb([0, 0.4, 0], [0, 0.84, 0], [0.38, 0.26], skin, 1, CLOTH, 'taper'); k.limb([0, 0.58, 0.14], [0, 0.82, 0.13], [0.14, 0.03], white, 1, SNOW, 'block'); k.limb([0, 0.6, 0.165], [0, 0.78, 0.155], [0.045, 0.02], red, 1, CLOTH, 'block');
      for (let i = 0; i < 3; i++) k.lump([0.11, 0.48 + i * 0.08, 0.15], [0.04, 0.04, 0.03], gold, 1.2, METAL);
      k.lump([0, 0.99, 0.01], [0.28, 0.3, 0.27], face, 1, SNOW); k.lump([0, 1.12, -0.03], [0.3, 0.14, 0.27], dark, 1.1, CLOTH);
      k.limb([-0.17, 1.08, 0.13], [0.17, 1.08, 0.13], [0.03, 0.13], visor, 1.1, CRYSTAL, 'block');
      stare(k, [0, 1.005, 0.135], 0.065, 0.055, glow, t); both(s => ring(k, [s * 0.065, 1.005, 0.17], 0.055, 0.012, gold, 1.1, METAL, 8, PI / 2)); k.lump([0, 0.945, 0.15], [0.05, 0.07, 0.05], face, 0.92, SNOW); k.lump([0, 0.9, 0.135], [0.09, 0.015 + hot * 0.06, 0.03], '#8a3c44', 1, SOIL); both(s => k.limb([0, 0.925, 0.155], [s * 0.1, 0.915, 0.13], [0.03, 0.02], '#8a7a6a', 1, CLOTH, 'cone'));
      // A drawer of files under one arm, the stamp in the other hand.
      k.limb([-0.38, 0.5, 0.16], [-0.38, 0.68, 0.16], [0.28, 0.2], wood, 1, WOOD, 'block'); for (let i = 0; i < 6; i++) k.limb([-0.49 + i * 0.045, 0.66, 0.15], [-0.49 + i * 0.045, 0.76 + (i % 2) * 0.03, 0.15], [0.02, 0.15], i % 2 ? white : '#e8c060', 1, SNOW, 'block'); k.lump([-0.38, 0.59, 0.27], [0.08, 0.03, 0.03], gold, 1.1, METAL);
      chain(k, [[-0.19, 0.78, 0], [-0.36, 0.66, 0.02], [-0.34, 0.54, 0.2]], 0.09, 0.07, skin, 0.9, CLOTH);
      const e = [0.44 - hot * 0.14, 0.6 + hot * 0.44 - min(0, hit) * 0.3 + sin(t * 1.1) * 0.02, 0.2 + hot * 0.2];
      chain(k, [[0.19, 0.78, 0], [0.4, 0.66, 0.06], e], 0.09, 0.07, skin, 0.9, CLOTH); k.lump(e, [0.1, 0.1, 0.1], face, 1, SNOW);
      k.limb(e, [e[0], e[1] + 0.1, e[2]], 0.06, wood, 1.1, WOOD, 'tube'); k.limb([e[0], e[1] - 0.14, e[2]], [e[0], e[1] - 0.06, e[2]], [0.18, 0.13], wood, 0.9, WOOD, 'block'); k.limb([e[0], e[1] - 0.17, e[2]], [e[0], e[1] - 0.14, e[2]], [0.19, 0.14], red, 1, CLOTH, 'block');
    });
    return k.parts; },
  // The great labelling press: nobody has had to pull its lever for nine years.
  labeller: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, iron = '#40404e', brass = '#e8b450', page = '#fff2d4', ink = '#241828', red = '#d84a3c', clack = abs(sin(t * 1.8)) ** 5 * 0.05;
    both(s => { k.limb([s * 0.4, 0.02, 0.02], [s * 0.32, 0.34, 0], [0.2, 0.24], iron, 1.1, METAL, 'block'); k.lump([s * 0.42, 0.04, 0.08], [0.24, 0.08, 0.3], brass, 0.9, METAL); });
    hinge(k, [0, 0.3, 0], [hot * 0.2 + min(0, hit) * 0.18 - hurt * 0.1, sin(t * 0.3) * 0.05, sin(t * 3.6) * 0.004], () => {
      k.limb([0, 0.3, 0], [0, 0.48, 0], [0.86, 0.5], skin, 0.9, METAL, 'block');
      both(s => k.limb([s * 0.37, 0.46, -0.04], [s * 0.34, 1.02, -0.04], [0.13, 0.2], skin, 1, METAL, 'block'));
      for (const [y, z] of [[0.54, 0.14], [0.56, -0.1]]) { k.limb([-0.36, y, z], [0.36, y, z], [0.14, 0.14], ink, 1.2, METAL, 'tube'); both(s => k.lump([s * 0.42, y, z], [0.1, 0.13, 0.13], brass, 1.1, METAL)); }
      k.limb([-0.44, 1.02 - clack, 0], [0.44, 1.02 - clack, 0], [0.26, 0.36], skin, 1.08, METAL, 'block'); for (let i = 0; i < 6; i++) k.lump([-0.34 + i * 0.136, 1.02 - clack, 0.2], [0.035, 0.035, 0.03], brass, 1.2, METAL);
      stare(k, [0, 1.05 - clack, 0.21], 0.14, 0.13, glow, t, ink); both(s => k.limb([s * 0.06, 1.16 - clack - hot * 0.04, 0.2], [s * 0.26, 1.17 - clack + hot * 0.03, 0.18], 0.05, ink, 1, METAL, 'tube'));
      // The platen, and the sheet that comes out of it like a tongue.
      k.limb([0, 0.9 - clack * 2 - hot * 0.1, 0.04], [0, 0.72 - clack * 2 - hot * 0.14, 0.04], [0.12, 0.12], brass, 1, METAL, 'tube'); k.limb([-0.28, 0.7 - clack * 2 - hot * 0.14, 0.04], [0.28, 0.7 - clack * 2 - hot * 0.14, 0.04], [0.09, 0.3], iron, 1.3, METAL, 'block');
      chain(k, [[0, 0.5, 0.2], [0, 0.4, 0.42 + hot * 0.1], [sin(t) * 0.03, 0.2 - hot * 0.04, 0.5 + hot * 0.14], [sin(t * 1.3) * 0.06, 0.06, 0.62 + hot * 0.16]], 0.3, 0.26, page, 1, SNOW);
      for (let i = 0; i < 3; i++) k.limb([-0.1, 0.33 - i * 0.07, 0.6 + i * 0.03], [0.1, 0.33 - i * 0.07, 0.6 + i * 0.03], [0.022, 0.012], i === 1 ? red : ink, 1, CLOTH, 'block');
      const pull = sin(t * 1.8) * 0.12 + hot * 0.3; chain(k, [[0.42, 0.7, -0.05], [0.66, 0.84 - pull, 0.05], [0.74, 1.12 - pull * 1.6, 0.14]], 0.07, 0.06, brass, 1, METAL); k.lump([0.74, 1.14 - pull * 1.6, 0.14], [0.17, 0.17, 0.17], red, 1.1, SNOW);
      const e = [-0.7 + hot * 0.2, 0.62 + hot * 0.36 - min(0, hit) * 0.3, 0.16 + hot * 0.34]; chain(k, [[-0.42, 0.72, -0.02], [-0.62, 0.84, 0.04], e], 0.08, 0.07, iron, 1.3, METAL); k.limb([e[0], e[1] - 0.17, e[2]], [e[0], e[1] - 0.02, e[2]], [0.2, 0.2], '#9a6a40', 1, WOOD, 'tube'); k.limb([e[0], e[1] - 0.2, e[2]], [e[0], e[1] - 0.17, e[2]], [0.22, 0.22], red, 1, CLOTH, 'tube');
    });
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t * 0.5; k.lump([cos(a) * 0.72, 0.5 + sin(a * 2 + i) * 0.38, sin(a) * 0.32 + 0.1], [0.11, 0.07, 0.025], page, 1.05, SNOW); } return k.parts; },
  // The astronomer who has foreseen every eclipse, and has no reason left to stay up.
  stargazer: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, face = '#f0caa0', beard = '#f4f0e8', gold = '#ffd870', brass = '#e8b450', lining = '#7a58b0';
    hinge(k, [0, 0.04, 0], [hot * 0.26 + min(0, hit) * 0.24 - hurt * 0.12, sin(t * 0.38) * 0.08, sin(t * 0.7) * 0.03], () => {
      for (let i = 0; i < 5; i++) { const w = 0.74 - i * 0.09, y = 0.04 + i * 0.15; k.limb([0, y, 0], [0, y + 0.17, 0], [w, w * 0.72], skin, 0.9 + i * 0.05, CLOTH, 'tube'); }
      ring(k, [0, 0.07, 0], 0.37, 0.045, gold, 1.05, METAL, 16, 0);
      for (let i = 0; i < 14; i++) { const a = i * 1.9, y = 0.14 + (i % 5) * 0.12, r = 0.36 - (i % 5) * 0.042; k.lump([sin(a) * r, y, cos(a) * r * 0.74], [0.045, 0.045, 0.03], gold, 1.2, CRYSTAL); }
      k.lump([0, 0.93, 0.02], [0.3, 0.28, 0.28], face, 1, SNOW);
      chain(k, [[0, 0.86, 0.13], [sin(t * 0.9) * 0.02, 0.66, 0.24], [sin(t * 0.9) * 0.04, 0.42, 0.27]], 0.24, 0.1, beard, 1, SNOW); both(s => k.limb([0, 0.88, 0.17], [s * 0.16, 0.83, 0.15], [0.07, 0.05], beard, 1.08, SNOW, 'cone'));
      stare(k, [0, 0.955, 0.14], 0.07, 0.06, glow, t); both(s => k.limb([s * 0.02, 1.01 - hot * 0.02, 0.16], [s * 0.14, 1.02 + hot * 0.02, 0.14], [0.05, 0.03], beard, 1.1, SNOW, 'cone')); k.lump([0, 0.91, 0.17], [0.06, 0.06, 0.06], face, 0.9, SNOW);
      k.limb([0, 1.03, 0], [0, 1.07, 0], [0.54, 0.48], skin, 1.1, CLOTH, 'tube'); ring(k, [0, 1.075, 0], 0.19, 0.04, gold, 1, METAL, 12, 0);
      k.limb([0, 1.06, 0], [0.02, 1.34, -0.02], [0.32, 0.3], skin, 1, CLOTH, 'cone'); k.limb([0.02, 1.27, -0.02], [0.14 + sin(t) * 0.02, 1.44, -0.03], [0.11, 0.1], skin, 1.1, CLOTH, 'cone');
      k.lump([0.03, 1.18, 0.12], [0.08, 0.09, 0.04], gold, 1.3, CRYSTAL); k.lump([0.06, 1.2, 0.135], [0.055, 0.065, 0.03], skin, 1, CLOTH);
      // Wide sleeves; a spyglass in one hand.
      both(s => { const up = s > 0 ? hot * 0.36 : hot * 0.18, e = [s * (0.56 - hot * 0.14), 0.52 + up - min(0, hit) * 0.3 + sin(t * 1.1 + s) * 0.025, 0.2 + hot * 0.3]; chain(k, [[s * 0.2, 0.72, 0], [s * 0.4, 0.6, 0.06], e], 0.14, 0.19, skin, 0.95, CLOTH); k.lump([e[0], e[1], e[2] + 0.03], [0.1, 0.1, 0.09], face, 1, SNOW); ring(k, e, 0.09, 0.03, lining, 1.1, CLOTH, 8, PI / 2);
        if (s > 0) { k.limb([e[0], e[1], e[2] + 0.04], [e[0] + 0.07, e[1] + 0.13, e[2] + 0.17], 0.09, brass, 1, METAL, 'tube'); k.limb([e[0] + 0.07, e[1] + 0.13, e[2] + 0.17], [e[0] + 0.12, e[1] + 0.22, e[2] + 0.26], 0.115, brass, 1.1, METAL, 'tube'); k.lump([e[0] + 0.12, e[1] + 0.22, e[2] + 0.27], [0.1, 0.1, 0.04], '#cfe8ff', 1.2, CRYSTAL); } });
    });
    return k.parts; },
  // The glass that saw everything: so far that it went all round and caught sight of its own back.
  greatscope: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, brass = '#e8b450', dark = '#4a3424', night = '#4a3a78', lens = '#bfe0ff', lid = sin(t * 0.5) * 0.04;
    for (const [x, z] of [[-0.44, 0.16], [0.44, 0.16], [0, -0.4]]) { k.limb([x * 0.14, 0.56, z * 0.1], [x, 0.06, z], [0.1, 0.1], dark, 1.1, WOOD, 'tube'); k.lump([x, 0.05, z], [0.15, 0.1, 0.17], brass, 1, METAL); }
    k.lump([0, 0.57, 0], [0.26, 0.18, 0.24], brass, 1.1, METAL);
    hinge(k, [0, 0.62, 0], [-0.12 + hot * 0.3 + min(0, hit) * 0.25 - hurt * 0.12 + sin(t * 0.45) * 0.05, sin(t * 0.33) * 0.14, 0], () => {
      // The tube: wider at every section, towards whoever looks.
      for (const [z0, z1, w, c] of [[-0.56, -0.36, 0.24, brass], [-0.36, -0.12, 0.36, skin], [-0.12, 0.12, 0.48, night], [0.12, 0.4, 0.6, skin]]) k.limb([0, 0.9 + z0 * 0.2, z0], [0, 0.9 + z1 * 0.2, z1], [w, w], c, 1, METAL, 'tube');
      for (const [z, r] of [[-0.36, 0.17], [-0.12, 0.23], [0.12, 0.29], [0.4, 0.33]]) ring(k, [0, 0.9 + z * 0.2, z], r, 0.05, brass, 1.15, METAL, 16, PI / 2);
      k.lump([0, 0.9 - 0.56 * 0.2, -0.6], [0.14, 0.14, 0.12], dark, 1, CRYSTAL);
      // The great lens, which is its one eye.
      k.lump([0, 0.98, 0.42], [0.58, 0.58, 0.1], lens, 1, CRYSTAL); k.eye([0, 0.98, 0.46], 0.3 + hot * 0.06, glow); k.lump([sin(t * 0.5) * 0.05, 0.98 + cos(t * 0.37) * 0.03, 0.57], [0.13, 0.15, 0.05], '#141c34', 1, CRYSTAL); k.lump([0.09, 1.08, 0.58], [0.06, 0.06, 0.03], '#ffffff', 1.4, CRYSTAL);
      chain(k, [[-0.32, 1.14, 0.43], [-0.17, 1.28 + lid + hot * 0.05, 0.46], [0.17, 1.28 + lid + hot * 0.05, 0.46], [0.32, 1.14, 0.43]], 0.09, 0.08, night, 1.1, METAL);
      both(s => { k.limb([s * 0.12, 1.2, -0.1], [s * 0.15, 1.24, 0.18], 0.08, brass, 1.1, METAL, 'tube'); k.lump([s * 0.15, 1.24, 0.2], [0.08, 0.08, 0.04], lens, 1.2, CRYSTAL); ring(k, [s * 0.28, 0.88, -0.1], 0.1, 0.03, brass, 1.2, METAL, 10, PI / 2); });
    });
    both(s => { const e = [s * (0.74 - hot * 0.24), 0.48 + hot * 0.36 - min(0, hit) * 0.28 + sin(t * 1.0 + s) * 0.03, 0.2 + hot * 0.4]; chain(k, [[s * 0.2, 0.6, 0.02], [s * 0.52, 0.5, 0.08], e], 0.07, 0.06, brass, 1, METAL); k.lump(e, [0.16, 0.16, 0.14], dark, 1.1, WOOD); for (let i = 0; i < 3; i++) k.limb(e, [e[0] + (i - 1) * 0.08, e[1] - 0.12, e[2] + 0.08], 0.04, brass, 1.15, METAL, 'cone'); });
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * 0.3; k.lump([cos(a) * 0.78, 0.84 + sin(a * 3 + t) * 0.14 + sin(a) * 0.2, sin(a) * 0.36 - 0.1], [0.05, 0.05, 0.05], '#ffe890', 1.2, CRYSTAL); } return k.parts; },
  // --- The country where everybody wins --------------------------------------------------------
  // A show rosette that has walked off its marrow, on its two ribbon tails.
  hoprosette: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, cream = '#fff0cc', gold = '#f8c850', ink = '#3a1c24', tail = '#b83c40', up = abs(sin(t * 2)) * 0.06;
    both(s => { const f = [s * (0.2 + hot * 0.06), 0.07, 0.08]; chain(k, [[s * 0.12, 0.4 + up, 0], [s * 0.24, 0.24 + up * 0.5, -0.02], f], 0.13, 0.1, tail, 1, CLOTH); k.lump([f[0], 0.04, 0.12], [0.17, 0.07, 0.22], tail, 0.8, CLOTH); });
    hinge(k, [0, 0.42, 0], [hot * 0.36 + min(0, hit) * 0.3 - hurt * 0.12, sin(t * 0.7) * 0.12, sin(t * 1.3) * 0.07], () => {
      for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = 0.33 + hot * 0.03; k.lump([cos(a) * r, 0.7 + up + sin(a) * r, -0.04], [0.21, 0.21, 0.09], skin, i % 2 ? 1.14 : 0.92, CLOTH); }
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.26; k.lump([cos(a) * 0.23, 0.7 + up + sin(a) * 0.23, 0.02], [0.13, 0.13, 0.08], gold, i % 2 ? 1.1 : 0.9, METAL); }
      k.lump([0, 0.7 + up, 0.05], [0.46, 0.46, 0.1], cream, 1, SNOW);
      stare(k, [0, 0.76 + up, 0.12], 0.095, 0.11, glow, t); both(s => k.limb([s * 0.04, 0.85 + up - hot * 0.04, 0.13], [s * 0.17, 0.86 + up + hot * 0.03, 0.12], 0.028, ink, 1, SOIL, 'tube'));
      chain(k, [[-0.1, 0.62 + up, 0.12], [0, 0.585 + up - hot * 0.05, 0.13], [0.1, 0.62 + up, 0.12]], 0.03, 0.028, ink, 1, SOIL);
      both(s => { const e = [s * (0.56 - hot * 0.18), 0.62 + up + hot * 0.24 - min(0, hit) * 0.24 + sin(t * 1.6 + s) * 0.05, 0.1 + hot * 0.36]; chain(k, [[s * 0.34, 0.68 + up, 0], [s * 0.48, 0.55 + up, 0.04], e], 0.06, 0.05, tail, 1.1, CLOTH); k.lump(e, [0.13, 0.13, 0.1], cream, 1.05, SNOW); });
    });
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + t * 0.5; k.lump([cos(a) * 0.6, 0.72 + sin(a * 3 + i) * 0.3, sin(a) * 0.24 - 0.08], [0.055, 0.04, 0.02], ['#ffd060', '#7ab45c', '#f06858'][i % 3], 1.1, CLOTH); } return k.parts; },
  // The pawn that gets home first. Its arms went up before it set off.
  proudpawn: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, deep = '#b87830', leaf = '#6a9a48', ink = '#3a2418', br = sin(t * 1.2) * 0.012;
    k.lump([0, 0.07, 0], [0.68, 0.14, 0.62], deep, 1, WOOD); k.lump([0, 0.16, 0], [0.56, 0.11, 0.52], skin, 0.96, WOOD);
    hinge(k, [0, 0.18, 0], [hot * 0.34 + min(0, hit) * 0.3 - hurt * 0.14, sin(t * 0.5) * 0.14, sin(t * 0.9) * 0.05], () => {
      k.lump([0, 0.28, 0], [0.46, 0.24, 0.44], skin, 0.92, WOOD); k.lump([0, 0.42, 0], [0.34, 0.26, 0.32], skin, 1, WOOD); k.lump([0, 0.56, 0], [0.26, 0.22, 0.24], skin, 1.04, WOOD);
      k.lump([0, 0.66, 0], [0.42, 0.09, 0.4], deep, 1.1, WOOD); k.lump([0, 0.87 + br, 0], [0.46, 0.42, 0.42], skin, 1.1, WOOD);
      stare(k, [0, 0.9 + br, 0.18], 0.095, 0.1, glow, t); both(s => k.limb([s * 0.03, 1.0 + br + hot * 0.0, 0.2], [s * 0.17, 0.985 + br + hot * 0.04, 0.18], 0.03, ink, 1, SOIL, 'tube'));
      chain(k, [[-0.11, 0.8 + br, 0.19], [0, 0.765 + br - hot * 0.04, 0.215], [0.11, 0.8 + br, 0.19]], 0.032, 0.03, ink, 1, SOIL);
      for (let i = 0; i < 9; i++) { const a = -0.25 + i / 8 * 3.64; k.limb([cos(a) * 0.25, 0.93 + br + sin(a) * 0.22, 0], [cos(a) * 0.33, 0.95 + br + sin(a) * 0.3, 0.02], [0.08, 0.05], leaf, i % 2 ? 1.15 : 0.9, GRASS, 'cone'); }
      // Both arms in the air, fists shut on a victory.
      both(s => { const e = [s * (0.52 - hot * 0.16), 0.9 + sin(t * 3 + s) * 0.04 - hot * 0.3 - min(0, hit) * 0.14, 0.08 + hot * 0.4]; chain(k, [[s * 0.16, 0.54, 0.02], [s * 0.42, 0.58, 0.05], e], 0.1, 0.085, deep, 1.05, WOOD); k.lump(e, [0.17, 0.17, 0.15], skin, 1.12, WOOD); });
    });
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - t * 0.6; k.lump([cos(a) * 0.62, 1.04 + sin(a * 2 + i * 2) * 0.16, sin(a) * 0.3 - 0.06], [0.05, 0.05, 0.03], ['#f06858', '#fff0cc', '#7ab45c'][i % 3], 1.15, CLOTH); } return k.parts; },
  // A die that only ever falls on six, and is sick of being congratulated.
  sixdie: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, pip = '#3a1c2c', edge = '#e8c8a0', red = '#d8483c', br = sin(t * 1.3) * 0.012;
    both(s => { foot(k, s, 0.19, 0.08, 0.17, pip, t, WOOD); k.limb([s * 0.17, 0.24, 0], [s * 0.19, 0.07, 0.04], 0.065, pip, 1, WOOD, 'tube'); });
    hinge(k, [0, 0.22, 0], [hot * 0.3 + min(0, hit) * 0.34 - hurt * 0.14, sin(t * 0.55) * 0.16 + 0.12, sin(t * 0.85) * 0.06], () => {
      k.limb([0, 0.22 + br, 0], [0, 0.9 + br, 0], [0.66, 0.6], skin, 1, SNOW, 'block'); k.limb([0, 0.9 + br, 0], [0, 0.94 + br, 0], [0.62, 0.56], edge, 1.06, SNOW, 'block'); k.limb([0, 0.19 + br, 0], [0, 0.23 + br, 0], [0.62, 0.56], edge, 0.9, SNOW, 'block');
      stare(k, [0, 0.7 + br, 0.31], 0.14, 0.14, glow, t); both(s => k.limb([s * 0.04, 0.8 + br - hot * 0.05, 0.33], [s * 0.25, 0.83 + br + hot * 0.04, 0.32], 0.04, pip, 1, SOIL, 'tube'));
      for (let i = 0; i < 6; i++) { const u = (i % 3 - 1) * 0.16, v = i < 3 ? 0.48 : 0.35; k.lump([u, v + br - abs(i % 3 - 1) * (-0.02) - (i < 3 ? 0 : hot * 0.04), 0.315], [0.11, 0.09, 0.05], red, 1, CRYSTAL); }
      both(s => { for (let i = 0; i < 3; i++) k.lump([s * 0.335, 0.4 + i * 0.18 + br, (i - 1) * 0.16 * s], [0.04, 0.11, 0.11], pip, 1, SOIL); });
      for (let i = 0; i < 4; i++) k.lump([(i % 2 ? 0.15 : -0.15), 0.945 + br, (i < 2 ? 0.14 : -0.14)], [0.12, 0.04, 0.12], pip, 1, SOIL);
      both(s => { const e = [s * (0.6 - hot * 0.2), 0.42 + hot * 0.32 - min(0, hit) * 0.28 + sin(t * 1.2 + s) * 0.04, 0.14 + hot * 0.4]; chain(k, [[s * 0.33, 0.55, 0.06], [s * 0.5, 0.4, 0.1], e], 0.065, 0.055, pip, 1.1, WOOD); k.lump(e, [0.17, 0.16, 0.14], '#fff8ea', 1.08, SNOW); });
    });
    return k.parts; },
  // A cup of warm lemonade, poured for every winner in the country. It will not empty.
  brimcup: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, deep = '#b88430', wood = '#8a5634', juice = '#f8e070', foam = '#fffbe8', ink = '#402818';
    k.limb([0, 0.02, 0], [0, 0.15, 0], [0.46, 0.4], wood, 1, WOOD, 'block'); k.lump([0, 0.085, 0.205], [0.24, 0.07, 0.03], foam, 1, SNOW);
    hinge(k, [0, 0.16, 0], [hot * 0.34 + min(0, hit) * 0.3 - hurt * 0.14, sin(t * 0.6) * 0.12, sin(t * 1.4) * 0.06 + hit * 0.05], () => {
      k.limb([0, 0.15, 0], [0, 0.34, 0], 0.11, deep, 1, METAL, 'tube'); k.lump([0, 0.24, 0], [0.2, 0.11, 0.2], skin, 1.1, METAL);
      k.lump([0, 0.5, 0], [0.62, 0.42, 0.52], skin, 0.94, METAL); k.limb([0, 0.5, 0], [0, 0.92, 0], [0.62, 0.52], skin, 1.02, METAL, 'tube'); k.limb([0, 0.91, 0], [0, 0.97, 0], [0.72, 0.6], skin, 1.2, METAL, 'tube');
      k.limb([0, 0.95, 0], [0, 0.99, 0], [0.6, 0.5], juice, 1.1, CRYSTAL, 'tube');
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.lump([cos(a) * 0.26, 1.0 + sin(t * 2.2 + i * 1.7) * 0.028 + hot * 0.06, sin(a) * 0.21], [0.13, 0.09, 0.12], foam, 1.05, SNOW); }
      both(s => { k.lump([s * 0.31, 0.86, 0.12], [0.07, 0.12, 0.07], juice, 1, CRYSTAL); k.lump([s * 0.31, 0.74 + sin(t * 1.5 + s) * 0.04, 0.17], [0.055, 0.075, 0.055], juice, 1.1, CRYSTAL); });
      stare(k, [0, 0.72, 0.26], 0.13, 0.12, glow, t); both(s => k.limb([s * 0.05, 0.83 - hot * 0.04, 0.27], [s * 0.22, 0.815 + hot * 0.04, 0.25], 0.032, ink, 1, SOIL, 'tube'));
      chain(k, [[-0.1, 0.56, 0.27], [0, 0.585 + hot * 0.0, 0.28], [0.1, 0.56, 0.27]], 0.03, 0.028, ink, 1, SOIL); k.lump([0, 0.55 - hot * 0.03, 0.27], [0.11, 0.02 + hot * 0.1, 0.03], ink, 0.8, SOIL);
      // Its handles serve as arms.
      both(s => { const e = [s * (0.62 - hot * 0.2), 0.48 + hot * 0.34 - min(0, hit) * 0.26, 0.04 + hot * 0.42]; chain(k, [[s * 0.3, 0.84, 0], [s * 0.54, 0.8, 0.02], e], 0.075, 0.065, deep, 1.1, METAL); k.lump(e, [0.15, 0.15, 0.13], skin, 1.14, METAL); });
    });
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + t * 0.8; k.lump([cos(a) * 0.56, 1.1 + sin(a * 2 + i) * 0.1, sin(a) * 0.24], [0.05, 0.07, 0.05], juice, 1.2, CRYSTAL); } return k.parts; },
  // Every medal, cup and first prize in the country, piled up under one sash.
  bigwinner: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, gold = '#f8c850', silver = '#dce4ec', bronze = '#c88850', cream = '#fff0cc', leaf = '#6a9a48', ink = '#3a1420', blue = '#3c70b8', br = sin(t * 0.9) * 0.014;
    both(s => { const x = s * 0.24; k.lump([x, 0.05, 0.02], [0.34, 0.1, 0.34], bronze, 1, METAL); k.limb([x, 0.08, 0], [x, 0.2, 0], 0.09, gold, 0.9, METAL, 'tube'); k.lump([x, 0.29, 0], [0.3, 0.2, 0.3], gold, 1, METAL); });
    hinge(k, [0, 0.34, 0], [hot * 0.24 + min(0, hit) * 0.24 - hurt * 0.1, sin(t * 0.4) * 0.09, sin(t * 0.65) * 0.035], () => {
      k.lump([0, 0.62 + br, 0], [0.82, 0.62, 0.56], skin, 0.96, CLOTH); k.lump([0, 0.42 + br, 0], [0.7, 0.24, 0.52], skin, 0.84, CLOTH);
      // The sash across, and a clutch of medals on their ribbons.
      for (let i = 0; i < 11; i++) { const u = i / 10; k.lump([-0.34 + u * 0.68, 0.84 - u * 0.42 + br, 0.27 - abs(u - 0.5) * 0.14], [0.13, 0.11, 0.05], cream, i % 2 ? 1.06 : 0.96, SNOW); }
      for (const [x, y, c] of [[-0.24, 0.55, gold], [-0.08, 0.48, silver], [0.22, 0.72, bronze], [0.28, 0.54, gold], [-0.3, 0.72, silver]]) { k.limb([x, y + 0.11 + br, 0.27], [x + sin(t + x * 9) * 0.008, y + 0.02 + br, 0.3], [0.045, 0.02], blue, 1, CLOTH, 'block'); k.lump([x, y - 0.02 + br, 0.31], [0.11, 0.11, 0.04], c, 1.15, METAL); }
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; k.lump([0.16 + cos(a) * 0.075, 0.6 + br + sin(a) * 0.075, 0.31], [0.055, 0.055, 0.03], '#e8584c', i % 2 ? 1.15 : 0.9, CLOTH); } k.lump([0.16, 0.6 + br, 0.34], [0.07, 0.07, 0.03], gold, 1.1, METAL);
      // The head: a golden ball with a laurel nobody has to earn.
      k.lump([0, 1.08 + br, 0.02], [0.46, 0.4, 0.4], gold, 1.04, METAL); stare(k, [0, 1.11 + br, 0.2], 0.1, 0.11, glow, t); both(s => k.limb([s * 0.03, 1.2 + br - hot * 0.05, 0.21], [s * 0.19, 1.22 + br + hot * 0.03, 0.19], 0.034, ink, 1, SOIL, 'tube'));
      chain(k, [[-0.11, 1.0 + br, 0.2], [0, 0.97 + br - hot * 0.05, 0.22], [0.11, 1.0 + br, 0.2]], 0.032, 0.03, ink, 1, SOIL);
      for (let i = 0; i < 11; i++) { const a = -0.3 + i / 10 * 3.74; k.limb([cos(a) * 0.26, 1.12 + br + sin(a) * 0.22, 0], [cos(a) * 0.37, 1.14 + br + sin(a) * 0.33, 0.02], [0.09, 0.055], leaf, i % 2 ? 1.2 : 0.92, GRASS, 'cone'); }
      k.limb([0, 1.33 + br, 0], [0, 1.42 + br, 0], 0.07, gold, 1, METAL, 'tube'); k.lump([0, 1.48 + br, 0], [0.22, 0.14, 0.2], gold, 1.14, METAL);
      // Arms of ribbon, a cup held high in one hand, a bouquet of rosettes in the other.
      both(s => { const e = [s * (0.8 - hot * 0.22), 0.7 + (s > 0 ? 0.24 : 0) - min(0, hit) * 0.2 - hot * 0.14 + sin(t * 1.1 + s) * 0.03, 0.12 + hot * 0.44]; chain(k, [[s * 0.38, 0.78 + br, 0], [s * 0.64, 0.62, 0.05], e], 0.11, 0.085, skin, 1.08, CLOTH); k.lump(e, [0.18, 0.17, 0.15], cream, 1.05, SNOW);
        if (s > 0) { k.limb(e, [e[0], e[1] + 0.14, e[2]], 0.05, gold, 1, METAL, 'tube'); k.lump([e[0], e[1] + 0.25, e[2]], [0.26, 0.22, 0.22], gold, 1.18, METAL); }
        else for (let i = 0; i < 3; i++) k.lump([e[0] + (i - 1) * 0.11, e[1] + 0.14 + (i === 1 ? 0.08 : 0), e[2] + 0.03], [0.14, 0.14, 0.07], [blue, '#e8584c', leaf][i], 1.12, CLOTH); });
    });
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t * 0.3; k.lump([cos(a) * 0.86, 0.94 + sin(a * 3 + t) * 0.16 + sin(a) * 0.22, sin(a) * 0.34 - 0.1], [0.055, 0.045, 0.03], [gold, '#e8584c', cream][i % 3], 1.2, CLOTH); } return shrunk(k.parts, 0.9); },
  // The timekeeper: a stopwatch on two thin legs, a whistle in one hand.
  timekeeper: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, face = '#fff4d8', ink = '#3a2030', red = '#d8483c', deep = '#8a5a30', tick = sin(t * 4) > 0.9 ? 0.012 : 0;
    both(s => { foot(k, s, 0.19, 0.08, 0.18, ink, t, WOOD); chain(k, [[s * 0.13, 0.36, 0], [s * 0.18, 0.2, 0.05], [s * 0.19, 0.07, 0.03]], 0.06, 0.05, deep, 1, METAL); });
    hinge(k, [0, 0.34, 0], [hot * 0.3 + min(0, hit) * 0.3 - hurt * 0.12, sin(t * 0.45) * 0.12, sin(t * 0.75) * 0.04], () => {
      const y = 0.74 + tick; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; k.lump([cos(a) * 0.38, y + sin(a) * 0.38, 0], [0.15, 0.15, 0.24], skin, i % 2 ? 1.1 : 0.94, METAL); }
      k.lump([0, y, -0.02], [0.7, 0.7, 0.18], skin, 0.84, METAL); k.lump([0, y, 0.07], [0.62, 0.62, 0.08], face, 1, SNOW);
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; k.limb([cos(a) * 0.245, y + sin(a) * 0.245, 0.12], [cos(a) * 0.29, y + sin(a) * 0.29, 0.12], 0.028, ink, 1, SOIL, 'tube'); }
      const long = PI / 2 - t * 1.4, short = PI / 2 - t * 0.2; k.limb([0, y - 0.05, 0.14], [cos(long) * 0.22, y - 0.05 + sin(long) * 0.22, 0.14], 0.026, red, 1.1, CLOTH, 'tube'); k.limb([0, y - 0.05, 0.135], [cos(short) * 0.13, y - 0.05 + sin(short) * 0.13, 0.135], 0.035, ink, 1, SOIL, 'tube'); k.lump([0, y - 0.05, 0.16], [0.07, 0.07, 0.04], deep, 1.1, METAL);
      stare(k, [0, y + 0.1, 0.14], 0.11, 0.1, glow, t); both(s => k.limb([s * 0.04, y + 0.19 - hot * 0.05, 0.16], [s * 0.19, y + 0.215 + hot * 0.03, 0.14], 0.03, ink, 1, SOIL, 'tube'));
      // The crown button, the side button, the loop to hang it by.
      k.limb([0, y + 0.4, 0], [0, y + 0.5, 0], 0.09, deep, 1, METAL, 'tube'); k.lump([0, y + 0.54 - tick * 3, 0], [0.22, 0.1, 0.16], red, 1.1, CLOTH); ring(k, [0, y + 0.66, 0], 0.09, 0.035, skin, 1.2, METAL, 10, PI / 2); k.limb([0.3, y + 0.28, 0], [0.4, y + 0.38, 0], 0.08, deep, 1.1, METAL, 'tube');
      both(s => { const e = [s * (0.66 - hot * 0.2), y - 0.2 + (s > 0 ? hot * 0.36 + 0.14 : 0) - min(0, hit) * 0.26, 0.14 + hot * 0.4]; chain(k, [[s * 0.38, y - 0.04, 0], [s * 0.58, y - 0.24, 0.06], e], 0.06, 0.05, deep, 1.05, METAL); k.lump(e, [0.13, 0.13, 0.11], face, 1.02, SNOW);
        if (s > 0) { k.lump([e[0] + 0.02, e[1] + 0.1, e[2] + 0.02], [0.13, 0.1, 0.09], '#dce4ec', 1.15, METAL); k.limb([e[0] + 0.07, e[1] + 0.1, e[2] + 0.02], [e[0] + 0.18, e[1] + 0.11, e[2] + 0.02], 0.045, '#dce4ec', 1, METAL, 'tube'); } });
    });
    return shrunk(k.parts, 0.94); },
  // One cup melted out of all the others: it has been given to everybody and remembers every name.
  cupgiant: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, silver = '#dce4ec', bronze = '#c88850', deep = '#a87428', juice = '#f8e070', paper = '#fff4d8', ink = '#3a2414';
    k.limb([0, 0.0, 0], [0, 0.14, 0], [0.86, 0.66], '#7a4a2c', 1, WOOD, 'block'); k.lump([0, 0.07, 0.335], [0.4, 0.08, 0.03], paper, 1, SNOW);
    hinge(k, [0, 0.16, 0], [hot * 0.24 + min(0, hit) * 0.24 - hurt * 0.1, sin(t * 0.4) * 0.08, sin(t * 0.7) * 0.035 + hit * 0.04], () => {
      k.limb([0, 0.14, 0], [0, 0.4, 0], 0.22, deep, 1, METAL, 'tube'); k.lump([0, 0.27, 0], [0.38, 0.17, 0.34], skin, 1.1, METAL);
      k.lump([0, 0.62, 0], [0.92, 0.54, 0.7], skin, 0.9, METAL); k.limb([0, 0.62, 0], [0, 1.14, 0], [0.92, 0.7], skin, 1, METAL, 'tube'); k.limb([0, 1.13, 0], [0, 1.21, 0], [1.04, 0.8], skin, 1.2, METAL, 'tube'); k.limb([0, 1.19, 0], [0, 1.23, 0], [0.88, 0.66], juice, 1.1, CRYSTAL, 'tube');
      // Other cups, half melted into its sides.
      for (const [x, y, z, c] of [[-0.36, 0.56, 0.24, silver], [0.34, 0.5, 0.26, bronze], [0.4, 0.86, 0.2, silver], [-0.42, 0.84, 0.16, bronze], [0.02, 0.44, 0.36, silver]]) { k.lump([x, y, z], [0.19, 0.15, 0.14], c, 1.04, METAL); k.limb([x, y - 0.13, z], [x, y - 0.06, z], 0.05, c, 0.9, METAL, 'tube'); k.lump([x, y - 0.14, z], [0.12, 0.045, 0.1], c, 0.94, METAL); }
      for (let i = 0; i < 7; i++) { const u = (i - 3) * 0.15; k.lump([u, 1.3 + (i % 2) * 0.05 + sin(t * 1.8 + i) * 0.012, 0.12 - abs(u) * 0.2], [0.13, 0.12, 0.11], i % 2 ? silver : skin, 1.15, METAL); }
      stare(k, [0, 0.9, 0.37], 0.18, 0.17, glow, t); both(s => k.limb([s * 0.06, 1.06 - hot * 0.07, 0.39], [s * 0.34, 1.03 + hot * 0.05, 0.34], 0.055, ink, 1, SOIL, 'tube'));
      k.lump([0, 0.7 - hot * 0.03, 0.37], [0.28 - hot * 0.06, 0.035 + hot * 0.16, 0.05], ink, 0.8, SOIL); both(s => k.limb([s * 0.13, 0.705, 0.39], [s * 0.21, 0.74, 0.37], 0.035, ink, 1, SOIL, 'tube'));
      both(s => { k.lump([s * 0.48, 1.08, 0.14], [0.1, 0.17, 0.1], juice, 1, CRYSTAL); k.lump([s * 0.47, 0.9 + sin(t * 1.3 + s) * 0.05, 0.22], [0.08, 0.11, 0.08], juice, 1.1, CRYSTAL);
        const e = [s * (0.94 - hot * 0.3), 0.54 + hot * 0.44 - min(0, hit) * 0.3, 0.06 + hot * 0.5]; chain(k, [[s * 0.46, 1.04, 0], [s * 0.82, 0.98, 0.02], e], 0.12, 0.1, deep, 1.1, METAL); k.lump(e, [0.26, 0.26, 0.22], skin, 1.14, METAL); });
    });
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 0.28; k.lump([cos(a) * 0.98, 1.0 + sin(a * 3 + t) * 0.18 + sin(a) * 0.2, sin(a) * 0.38 - 0.1], [0.07, 0.05, 0.02], paper, 1.1, SNOW); } return k.parts; },
  // The gaoler of square fifty-two: nobody has stayed in his cell for six years.
  jailer: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, coat = '#6a4a58', brass = '#f0c060', cream = '#f8e4c0', ink = '#2c1a20', hair = '#e8e0d0', br = sin(t) * 0.014;
    both(s => { foot(k, s, 0.2, 0.08, 0.22, ink, t, WOOD); k.limb([s * 0.17, 0.34, 0], [s * 0.2, 0.09, 0.02], 0.14, coat, 0.8, CLOTH, 'tube'); });
    hinge(k, [0, 0.32, 0], [hot * 0.3 + min(0, hit) * 0.28 - hurt * 0.12, sin(t * 0.4) * 0.11, sin(t * 0.7) * 0.035], () => {
      k.lump([0, 0.56 + br, 0], [0.76, 0.56, 0.52], coat, 1, CLOTH); k.lump([0, 0.74 + br, 0], [0.66, 0.32, 0.46], coat, 1.1, CLOTH);
      k.limb([-0.37, 0.42 + br, 0.18], [0.37, 0.42 + br, 0.18], [0.09, 0.1], ink, 1.1, SOIL, 'block'); k.lump([0, 0.42 + br, 0.27], [0.13, 0.11, 0.04], brass, 1.15, METAL);
      for (let i = 0; i < 3; i++) both(s => k.lump([s * 0.1, 0.54 + i * 0.12 + br, 0.275 - i * 0.012], [0.055, 0.055, 0.035], brass, 1.1, METAL));
      k.lump([0, 1.02 + br, 0.03], [0.44, 0.4, 0.38], skin, 1.25, SNOW); stare(k, [0, 1.06 + br, 0.19], 0.095, 0.1, glow, t);
      both(s => { k.limb([s * 0.03, 1.15 + br - hot * 0.05, 0.21], [s * 0.18, 1.16 + br + hot * 0.03, 0.18], 0.036, hair, 0.9, SNOW, 'tube'); chain(k, [[0, 0.975 + br, 0.23], [s * 0.13, 0.95 + br, 0.22], [s * 0.24, 1.0 + br, 0.16]], 0.075, 0.04, hair, 1.05, SNOW); });
      k.lump([0, 1.0 + br, 0.24], [0.11, 0.1, 0.09], cream, 1, SNOW);
      k.limb([0, 1.2 + br, 0], [0, 1.34 + br, 0], [0.42, 0.38], coat, 0.9, CLOTH, 'tube'); k.limb([0, 1.19 + br, 0.14], [0, 1.2 + br, 0.3], [0.34, 0.035], ink, 1, SOIL, 'block'); k.lump([0, 1.28 + br, 0.2], [0.1, 0.09, 0.04], brass, 1.15, METAL);
      // A ring of keys that no longer open anything, and a staff.
      both(s => { const e = [s * (0.62 - hot * 0.2), 0.48 + hot * 0.34 - min(0, hit) * 0.26 + (s < 0 ? 0.04 : 0), 0.14 + hot * 0.4]; chain(k, [[s * 0.36, 0.74 + br, 0], [s * 0.56, 0.56, 0.05], e], 0.12, 0.09, coat, 1.05, CLOTH); k.lump(e, [0.15, 0.15, 0.13], skin, 1.3, SNOW);
        if (s < 0) { const sway = sin(t * 1.8) * 0.04; ring(k, [e[0] + sway, e[1] - 0.16, e[2] + 0.02], 0.11, 0.03, brass, 1.1, METAL, 10, PI / 2); for (let i = 0; i < 3; i++) { const x = e[0] + sway + (i - 1) * 0.08; k.limb([x, e[1] - 0.26, e[2] + 0.03], [x, e[1] - 0.42 + (i % 2) * 0.04, e[2] + 0.03], 0.03, brass, 1.2, METAL, 'tube'); k.lump([x + 0.025, e[1] - 0.4 + (i % 2) * 0.04, e[2] + 0.03], [0.06, 0.04, 0.03], brass, 1, METAL); } }
        else { k.limb([e[0], 0.22, e[2]], [e[0], 1.24, e[2]], 0.055, '#8a5a38', 1, WOOD, 'tube'); k.lump([e[0], 1.3, e[2]], [0.14, 0.14, 0.14], brass, 1.12, METAL); } });
    });
    return k.parts; },
  // The golden goose of the last square, hemmed in by the eggs of six years of victories.
  goldgoose: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, pale = '#fff0b0', deep = '#c8902c', beak = '#f08838', straw = '#d8a848', ink = '#3a2008', br = sin(t * 1.0) * 0.014;
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.35; k.lump([cos(a) * 0.62, 0.09, sin(a) * 0.4], [0.17, 0.2, 0.16], i % 3 ? skin : pale, i % 2 ? 1.12 : 0.96, METAL); }
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; k.limb([cos(a) * 0.5, 0.03, sin(a) * 0.34], [cos(a + 0.62) * 0.66, 0.07, sin(a + 0.62) * 0.46], 0.035, straw, i % 2 ? 1.1 : 0.85, SOIL, 'tube'); }
    both(s => { k.limb([s * 0.17, 0.3, 0.02], [s * 0.2, 0.08, 0.14], 0.07, beak, 0.9, WOOD, 'tube'); for (let i = 0; i < 3; i++) k.limb([s * 0.2, 0.06, 0.16], [s * 0.2 + (i - 1) * 0.09, 0.02, 0.32], [0.05, 0.035], beak, 1.05, WOOD, 'cone'); });
    hinge(k, [0, 0.3, 0], [hot * 0.22 + min(0, hit) * 0.26 - hurt * 0.1, sin(t * 0.4) * 0.1, sin(t * 0.7) * 0.03], () => {
      k.lump([0, 0.52 + br, -0.06], [0.82, 0.54, 0.66], skin, 1, METAL); k.lump([0, 0.46 + br, 0.12], [0.6, 0.42, 0.44], pale, 1.02, SNOW);
      for (let i = 0; i < 5; i++) k.limb([(i - 2) * 0.09, 0.6, -0.3], [(i - 2) * 0.17, 0.82 - abs(i - 2) * 0.06 + hot * 0.06, -0.52], [0.12, 0.05], skin, i % 2 ? 1.18 : 0.9, METAL, 'cone');
      // The long neck, drawn back before it strikes.
      const head = [sin(t * 0.55) * 0.05, 1.28 + br - hot * 0.22 - min(0, hit) * 0.12, 0.16 + hot * 0.44 + min(0, hit) * 0.2];
      chain(k, [[0, 0.66 + br, 0.16], [0, 0.86, 0.36], [0, 1.08, 0.24], [head[0], head[1] - 0.06, head[2] - 0.03]], 0.27, 0.17, skin, 1.06, METAL);
      k.lump(head, [0.32, 0.28, 0.32], skin, 1.14, METAL); stare(k, [head[0], head[1] + 0.05, head[2] + 0.14], 0.085, 0.09, glow, t); both(s => k.limb([head[0] + s * 0.02, head[1] + 0.13 - hot * 0.05, head[2] + 0.16], [head[0] + s * 0.16, head[1] + 0.15 + hot * 0.03, head[2] + 0.11], 0.028, ink, 1, SOIL, 'tube'));
      k.limb([head[0], head[1] - 0.02, head[2] + 0.13], [head[0], head[1] - 0.07, head[2] + 0.36], [0.17, 0.08], beak, 1.1, WOOD, 'cone'); k.limb([head[0], head[1] - 0.09, head[2] + 0.12], [head[0], head[1] - 0.14 - hot * 0.08, head[2] + 0.3], [0.13, 0.05], beak, 0.85, WOOD, 'cone');
      // A little crown, won without asking.
      for (let i = 0; i < 3; i++) k.limb([head[0] + (i - 1) * 0.07, head[1] + 0.13, head[2]], [head[0] + (i - 1) * 0.1, head[1] + 0.25 + (i === 1 ? 0.05 : 0), head[2]], [0.06, 0.05], '#e8584c', 1.1, CRYSTAL, 'cone');
      both(s => { const lift = hot * 0.6 - min(0, hit) * 0.3 + sin(t * 1.3) * 0.03; for (let i = 0; i < 5; i++) k.limb([s * 0.34, 0.66 - i * 0.03 + br, -0.04 - i * 0.045], [s * (0.62 + lift * 0.4 + i * 0.03), 0.36 + lift * 0.9 + i * 0.05, -0.12 - i * 0.07 + hot * 0.3], [0.16, 0.055], skin, 0.84 + i * 0.07, METAL, 'cone'); });
    });
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * 0.35; k.lump([cos(a) * 0.86, 0.9 + sin(a * 2 + t) * 0.2 + sin(a) * 0.18, sin(a) * 0.34 - 0.08], [0.045, 0.045, 0.045], pale, 1.25, CRYSTAL); } return shrunk(k.parts, 0.85); },
  // --- The country where everyone agrees --------------------------------------------
  // The dog of the back window, grown: its head rides on a spring and says yes.
  nodder: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, deep = '#8a5a3a', pale = '#f4dcb4', ink = '#2a1810', wire = '#c8ccd8', red = '#c85040';
    both(s => { foot(k, s, 0.27, 0.34, 0.2, pale, t, SOIL); k.limb([s * 0.22, 0.36, 0.14], [s * 0.26, 0.1, 0.3], [0.17, 0.15], skin, 0.92, SOIL, 'tube'); k.lump([s * 0.34, 0.24, -0.2], [0.3, 0.36, 0.46], skin, 0.88, SOIL); });
    k.lump([0, 0.46, -0.04], [0.62, 0.52, 0.66], skin, 1, SOIL); k.lump([0, 0.42, 0.2], [0.4, 0.4, 0.2], pale, 1.02, SOIL);
    k.limb([0, 0.46, -0.34], [sin(t * 2.2) * 0.14, 0.72, -0.52], [0.12, 0.07], deep, 1, SOIL, 'cone');
    ring(k, [0, 0.66, 0.06], 0.17, 0.06, red, 1.1, CLOTH, 12, PI / 2); k.lump([0, 0.62, 0.25], [0.09, 0.09, 0.05], '#ffd860', 1.2, METAL);
    // The spring, and the head at the end of it, which nods and nods.
    const nod = sin(t * 2.6) * 0.07 + hot * 0.12 + min(0, hit) * 0.14 - hurt * 0.06, lift = sin(t * 2.6 + 0.9) * 0.025;
    for (let i = 0; i < 5; i++) ring(k, [0, 0.72 + i * (0.052 + lift * 0.2), 0.06 + i * nod * 0.3], 0.12 - i * 0.004, 0.035, wire, 1.1, METAL, 9, PI / 2);
    hinge(k, [0, 0.98 + lift, 0.06 + nod], [nod * 2.4, sin(t * 0.5) * 0.08, 0], () => {
      const y = 1.12 + lift; k.lump([0, y, 0.1 + nod], [0.56, 0.44, 0.46], skin, 1.08, SOIL); k.lump([0, y - 0.09, 0.34 + nod], [0.3, 0.2, 0.26], pale, 1.06, SOIL);
      k.lump([0, y - 0.04, 0.48 + nod], [0.11, 0.08, 0.08], ink, 1, SOIL); k.limb([-0.09, y - 0.16 - hot * 0.05, 0.42 + nod], [0.09, y - 0.16 - hot * 0.05, 0.42 + nod], 0.028 + hot * 0.05, ink, 1, SOIL, 'tube');
      stare(k, [0, y + 0.07, 0.31 + nod], 0.12, 0.11, glow, t);
      both(s => { k.lump([s * 0.3, y - 0.04, 0.04 + nod], [0.14, 0.4, 0.22], deep, 1, SOIL); k.limb([s * 0.06, y + 0.17, 0.31 + nod], [s * 0.19, y + 0.18 - hot * 0.05, 0.28 + nod], 0.03, ink, 1, SOIL, 'tube'); });
    });
    return shrunk(k.parts, 0.95); },
  // A cock come down off its steeple, the four winds still bolted under its feet.
  vanecock: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, iron = '#4a3c42', brass = '#f0c060', red = '#d8503c', ink = '#1c1014';
    both(s => { k.limb([s * 0.6, 0.06, 0], [-s * 0.02, 0.06, 0], 0.045, iron, 1.1, METAL, 'tube'); k.limb([0, 0.06, s * 0.46], [0, 0.06, -s * 0.02], 0.045, iron, 1.1, METAL, 'tube'); k.lump([s * 0.63, 0.08, 0], [0.11, 0.11, 0.11], brass, 1, METAL); k.lump([0, 0.08, s * 0.49], [0.11, 0.11, 0.11], brass, 1, METAL);
      k.limb([s * 0.13, 0.42, 0], [s * 0.15, 0.09, 0.04], 0.065, brass, 0.95, METAL, 'tube'); for (let i = 0; i < 3; i++) k.limb([s * 0.15, 0.09, 0.04], [s * 0.15 + (i - 1) * 0.1, 0.05, 0.2], [0.05, 0.03], brass, 1.1, METAL, 'cone'); });
    // It turns towards whoever speaks.
    hinge(k, [0, 0.4, 0], [hot * 0.26 + min(0, hit) * 0.3 - hurt * 0.1, sin(t * 0.8) * 0.3, sin(t * 1.3) * 0.02], () => {
      k.lump([0, 0.6, -0.04], [0.56, 0.48, 0.7], skin, 1, METAL); k.lump([0, 0.56, 0.2], [0.42, 0.4, 0.34], skin, 1.16, METAL);
      for (let i = 0; i < 6; i++) { const u = i / 5; chain(k, [[0, 0.66, -0.3], [(u - 0.5) * 0.34, 0.92 + sin(u * PI) * 0.16, -0.52 - u * 0.06], [(u - 0.5) * 0.56, 0.84 - u * 0.36 + sin(t * 1.6 + i) * 0.02, -0.74 - u * 0.04]], 0.09, 0.035, i % 2 ? skin : iron, 1.2 - u * 0.3, METAL); }
      chain(k, [[0, 0.68, 0.24], [0, 0.88, 0.34], [0, 1.06, 0.32]], 0.24, 0.17, skin, 1.08, METAL);
      const head = [0, 1.14 - min(0, hit) * 0.08, 0.36 + hot * 0.24];
      k.lump(head, [0.34, 0.3, 0.32], skin, 1.14, METAL); stare(k, [head[0], head[1] + 0.03, head[2] + 0.14], 0.09, 0.095, glow, t);
      k.limb([0, head[1] - 0.03, head[2] + 0.13], [0, head[1] - 0.07, head[2] + 0.34], [0.15, 0.08], brass, 1.15, METAL, 'cone'); k.limb([0, head[1] - 0.09, head[2] + 0.12], [0, head[1] - 0.14 - hot * 0.07, head[2] + 0.27], [0.11, 0.05], brass, 0.85, METAL, 'cone');
      for (let i = 0; i < 4; i++) k.lump([0, head[1] + 0.17 + sin(i / 3 * PI) * 0.08, head[2] + 0.13 - i * 0.09], [0.07, 0.14, 0.11], red, 1.1, CLOTH);
      both(s => k.lump([s * 0.06, head[1] - 0.16, head[2] + 0.11], [0.07, 0.13, 0.07], red, 0.95, CLOTH));
      both(s => { const lift = hot * 0.5 - min(0, hit) * 0.3 + sin(t * 1.5) * 0.03; for (let i = 0; i < 4; i++) k.limb([s * 0.24, 0.68 - i * 0.04, 0.02 - i * 0.06], [s * (0.42 + lift * 0.4 + i * 0.03), 0.42 + lift * 0.9 + i * 0.03, -0.14 - i * 0.09], [0.14, 0.05], i % 2 ? iron : skin, 1.1 - i * 0.06, METAL, 'cone'); });
    });
    return shrunk(k.parts, 0.93); },
  // The office stamp that approved everything: it hops, and leaves its yes behind.
  okstamp: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, wood = '#a86c3c', dark = '#5a3420', brass = '#f0c060', cream = '#f8e8c8', ink = '#7a1c28';
    const hop = max(0, sin(t * 2.2)) * 0.1 + hot * 0.22 - max(0, -hit) * 0.04;
    // What it has approved lies on the floor: three sheets with a red mark on each.
    for (const [x, z, a] of [[-0.62, 0.3, 0.3], [0.58, 0.36, -0.4], [0.16, -0.46, 0.8]]) { k.limb([x - cos(a) * 0.14, 0.012, z - sin(a) * 0.14], [x + cos(a) * 0.14, 0.012, z + sin(a) * 0.14], [0.22, 0.012], cream, 1.05, SNOW, 'block'); k.lump([x, 0.026, z], [0.13, 0.014, 0.09], ink, 1.4, CLOTH); }
    hinge(k, [0, 0.2, 0], [hot * 0.34 + min(0, hit) * 0.3 - hurt * 0.14, sin(t * 0.55) * 0.14, sin(t * 2.2) * 0.05], () => {
      const y = 0.1 + hop; k.limb([-0.4, y + 0.06, 0], [0.4, y + 0.06, 0], [0.48, 0.12], ink, 1.1, CLOTH, 'block'); k.limb([-0.43, y + 0.28, 0], [0.43, y + 0.28, 0], [0.54, 0.34], skin, 1, WOOD, 'block');
      k.limb([-0.45, y + 0.47, 0], [0.45, y + 0.47, 0], [0.57, 0.06], brass, 1.1, METAL, 'block');
      stare(k, [0, y + 0.32, 0.29], 0.17, 0.14, glow, t); k.limb([-0.14, y + 0.17 - hot * 0.02, 0.29], [0.14, y + 0.17 - hot * 0.02, 0.29], 0.035 + hot * 0.06, dark, 1, SOIL, 'tube');
      both(s => k.limb([s * 0.07, y + 0.45 - hot * 0.05, 0.3], [s * 0.27, y + 0.44 + hot * 0.02, 0.29], 0.035, dark, 1, SOIL, 'tube'));
      // The turned handle, and the knob a thousand palms have polished.
      k.limb([0, y + 0.48, 0], [0, y + 0.6, 0], 0.34, wood, 0.95, WOOD, 'tube'); k.limb([0, y + 0.6, 0], [0, y + 0.84, 0], 0.17, wood, 1.1, WOOD, 'tube'); ring(k, [0, y + 0.66, 0], 0.11, 0.035, brass, 1.15, METAL, 10, PI / 2);
      k.lump([0, y + 0.94, 0], [0.42, 0.34, 0.4], wood, 1.18, WOOD); k.lump([-0.07, y + 1.02, 0.14], [0.11, 0.08, 0.05], cream, 1.1, SNOW);
      both(s => { const e = [s * (0.66 - hot * 0.2), y + 0.2 + hot * 0.34 - min(0, hit) * 0.3 + sin(t * 1.3 + s) * 0.03, 0.14 + hot * 0.34]; chain(k, [[s * 0.42, y + 0.34, 0], [s * 0.57, y + 0.36, 0.04], e], 0.09, 0.06, dark, 1.1, WOOD); k.lump(e, [0.14, 0.14, 0.12], cream, 1, SNOW); });
    });
    return shrunk(k.parts, 0.92); },
  // The cushion that keeps the shape of whoever last sat on it, and has none left of its own.
  softcushion: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, pale = '#f4d8e0', gold = '#f0c860', ink = '#2c1020';
    const puff = sin(t * 1.3) * 0.02 + hot * 0.08 - max(0, -hit) * 0.02;
    both(s => foot(k, s, 0.2, 0.16, 0.17, ink, t, SOIL));
    hinge(k, [0, 0.14, 0], [hot * 0.28 + min(0, hit) * 0.3 - hurt * 0.12, sin(t * 0.45) * 0.1, sin(t * 0.9) * 0.06], () => {
      k.lump([0, 0.54, 0], [1.0, 0.72 + puff, 0.56 + puff], skin, 1, CLOTH);
      // Four corners pulled out, a tassel at each.
      for (const [u, v] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const x = u * 0.46, y = 0.54 + v * 0.33; k.limb([u * 0.26, 0.54 + v * 0.18, 0], [x * 1.1, y + v * 0.04, 0], [0.26, 0.09], skin, 1.08, CLOTH, 'cone');
        for (let i = 0; i < 3; i++) k.limb([x * 1.1, y + v * 0.04, 0], [x * 1.1 + u * 0.05 + (i - 1) * 0.045, y + v * 0.04 - 0.16 + sin(t * 2 + i + u) * 0.015, 0.02], 0.028, gold, 1.1, CLOTH, 'tube'); }
      // The dent somebody left, and the button at the bottom of it.
      ring(k, [0, 0.54, 0.29], 0.3, 0.05, skin, 0.72, CLOTH, 16, PI / 2); k.lump([0, 0.54, 0.27], [0.52, 0.42, 0.06], skin, 0.9, CLOTH);
      stare(k, [0, 0.62, 0.31], 0.11, 0.11, glow, t); both(s => k.limb([s * 0.05, 0.73 - hot * 0.05, 0.33], [s * 0.19, 0.7 + hot * 0.02, 0.32], 0.03, ink, 1, SOIL, 'tube'));
      k.limb([-0.08, 0.45, 0.33], [0.08, 0.45 + hot * 0.03, 0.33], 0.03 + hot * 0.05, ink, 1, SOIL, 'tube'); k.lump([0, 0.36, 0.32], [0.09, 0.09, 0.05], pale, 1.1, SNOW);
    });
    return k.parts; },
  // A great wooden head in an armchair, and all round it the hands that applaud.
  grandoui: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, plush = '#8a3c4c', wood = '#8a5a34', pale = '#f8e4c0', brass = '#ffd060', ink = '#2a1410', wire = '#c8ccd8';
    both(s => { for (const z of [0.3, -0.3]) k.limb([s * 0.46, 0.18, z], [s * 0.52, 0.02, z * 1.14], 0.09, wood, 0.85, WOOD, 'tube'); k.lump([s * 0.56, 0.42, 0.02], [0.2, 0.26, 0.66], plush, 1.1, CLOTH); k.limb([s * 0.56, 0.54, -0.28], [s * 0.56, 0.54, 0.36], 0.11, brass, 1, METAL, 'tube'); });
    k.lump([0, 0.3, 0], [0.98, 0.3, 0.7], plush, 0.92, CLOTH); k.lump([0, 0.72, -0.3], [0.96, 0.9, 0.22], plush, 0.84, CLOTH);
    const nod = sin(t * 1.9) * 0.08 + hot * 0.14 + min(0, hit) * 0.16 - hurt * 0.08;
    for (let i = 0; i < 4; i++) ring(k, [0, 0.46 + i * 0.055, 0.02 + i * nod * 0.3], 0.22, 0.05, wire, 1.1, METAL, 11, PI / 2);
    hinge(k, [0, 0.66, 0.02 + nod], [nod * 2, sin(t * 0.35) * 0.06, 0], () => {
      k.lump([0, 0.96, 0.02 + nod], [0.76, 0.66, 0.6], skin, 1, WOOD); k.lump([0, 0.82, 0.14 + nod], [0.62, 0.34, 0.48], skin, 1.08, WOOD);
      stare(k, [0, 1.04, 0.31 + nod], 0.16, 0.14, glow, t); both(s => { k.limb([s * 0.07, 1.2 - hot * 0.07, 0.33 + nod], [s * 0.29, 1.2 + hot * 0.03, 0.27 + nod], 0.045, ink, 1, SOIL, 'tube'); k.lump([s * 0.24, 0.89, 0.34 + nod], [0.13, 0.11, 0.07], '#e88070', 1.1, CLOTH); });
      k.lump([0, 0.95, 0.34 + nod], [0.13, 0.15, 0.13], skin, 0.9, WOOD);
      // A smile wide as a drawer.
      chain(k, [[-0.2, 0.83, 0.34 + nod], [-0.1, 0.76 - hot * 0.06, 0.38 + nod], [0.1, 0.76 - hot * 0.06, 0.38 + nod], [0.2, 0.83, 0.34 + nod]], 0.035, 0.035, ink, 1, SOIL);
      // A paper crown that says the same word on every point.
      for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.13; k.limb([x, 1.25, 0.05 + nod], [x * 1.2, 1.4 - abs(i - 2) * 0.025, 0.05 + nod], [0.11, 0.08], brass, 1.15, METAL, 'cone'); }
    });
    // Pairs of gloved hands clapping, out of time with one another.
    for (let i = 0; i < 6; i++) { const side = i % 2 ? 1 : -1, row = i >> 1, x = side * (0.86 + (row === 1 ? 0.1 : 0)), y = 0.3 + row * 0.38, gap = 0.035 + max(0, sin(t * 3.2 + i * 1.7)) * 0.08;
      for (const s of [-1, 1]) { k.lump([x + s * gap, y, 0.12], [0.08, 0.17, 0.13], pale, 1.05, SNOW); k.limb([x + s * gap, y - 0.07, 0.11], [x + s * (gap + 0.06), y - 0.19, 0.08], 0.065, plush, 1.25, CLOTH, 'tube'); } }
    return shrunk(k.parts, 0.88); },
  // The clerk: he has written "adopted" for eight years and reread nothing.
  clerk: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, black = '#2e2430', pale = '#f4dcc0', paper = '#fff4dc', ink = '#1c1220', quill = '#f8f4ea';
    both(s => { foot(k, s, 0.15, 0.08, 0.17, ink, t, SOIL); });
    hinge(k, [0, 0.2, 0], [hot * 0.3 + min(0, hit) * 0.3 - hurt * 0.14 + 0.06, sin(t * 0.4) * 0.09, sin(t * 0.7) * 0.03], () => {
      k.limb([0, 0.08, 0], [0, 0.58, 0], [0.58, 0.46], black, 1.2, CLOTH, 'tube'); k.lump([0, 0.66, 0], [0.54, 0.34, 0.4], skin, 1, CLOTH);
      for (const s of [-1, 1]) k.limb([s * 0.02, 0.76, 0.22], [s * 0.1, 0.5, 0.26], [0.1, 0.03], paper, 1.05, SNOW, 'block');
      k.lump([0, 0.98, 0.04], [0.4, 0.4, 0.36], pale, 1.1, SNOW); stare(k, [0, 0.99, 0.2], 0.09, 0.085, glow, t);
      // Round glasses, a green eyeshade, a mouth that says nothing of its own.
      both(s => ring(k, [s * 0.09, 0.99, 0.24], 0.075, 0.016, '#f0c860', 1.2, METAL, 10, PI / 2)); k.limb([-0.02, 0.99, 0.25], [0.02, 0.99, 0.25], 0.016, '#f0c860', 1.2, METAL, 'tube');
      k.limb([-0.22, 1.11, 0.2], [0.22, 1.11, 0.2], [0.14, 0.035], '#5a9870', 1.15, CLOTH, 'block'); k.lump([0, 1.18, -0.02], [0.4, 0.18, 0.34], black, 1, CLOTH);
      k.limb([-0.06, 0.87, 0.22], [0.06, 0.87, 0.22], 0.024, ink, 1, SOIL, 'tube');
      // The great register held open, and the quill going over it.
      both(s => k.limb([s * 0.015, 0.5, 0.36], [s * 0.34, 0.55, 0.34], [0.3, 0.05], paper, 1.05, SNOW, 'block')); k.limb([-0.36, 0.47, 0.34], [0.36, 0.47, 0.34], [0.32, 0.035], '#7a3c34', 1, WOOD, 'block');
      for (let i = 0; i < 4; i++) both(s => k.limb([s * 0.07, 0.535 + i * 0.004, 0.27 + i * 0.055], [s * 0.28, 0.57 + i * 0.004, 0.27 + i * 0.055], 0.018, ink, 1.3, SOIL, 'tube'));
      const write = [0.2 + sin(t * 5) * 0.05 - hot * 0.1, 0.62 + hot * 0.3 - min(0, hit) * 0.2, 0.42 + hot * 0.24];
      chain(k, [[0.26, 0.72, 0], [0.46, 0.6, 0.14], write], 0.11, 0.08, black, 1.3, CLOTH); k.lump(write, [0.11, 0.11, 0.1], pale, 1.15, SNOW);
      k.limb(write, [write[0] + 0.18, write[1] + 0.36, write[2] - 0.06], [0.1, 0.03], quill, 1.1, SNOW, 'cone');
      chain(k, [[-0.26, 0.72, 0], [-0.46, 0.54, 0.14], [-0.36, 0.49, 0.34]], 0.11, 0.08, black, 1.3, CLOTH); k.lump([-0.36, 0.49, 0.36], [0.11, 0.1, 0.1], pale, 1.15, SNOW);
    });
    // Loose sheets that circle him, all stamped.
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + t * 0.5, x = cos(a) * 0.72, y = 0.86 + sin(a * 2 + t) * 0.12, z = sin(a) * 0.3 - 0.06; k.limb([x, y - 0.09, z], [x, y + 0.09, z], [0.14, 0.02], paper, 1.1, SNOW, 'block'); k.lump([x, y, z + 0.02], [0.06, 0.05, 0.02], '#c83c40', 1.2, CLOTH); }
    return k.parts; },
  // The president for life: a very large man who has not been allowed to get up.
  chairman: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, plush = '#4a5c48', wood = '#8a5a34', pale = '#f4d8bc', brass = '#ffd060', ink = '#2a1418', cream = '#f8ecd4', br = sin(t * 0.9) * 0.014;
    // The chair, with a back higher than he is.
    both(s => { k.limb([s * 0.6, 0.02, -0.24], [s * 0.6, 1.24, -0.3], 0.11, wood, 1, WOOD, 'tube'); k.lump([s * 0.6, 1.32, -0.3], [0.17, 0.17, 0.17], brass, 1.1, METAL); k.limb([s * 0.6, 0.02, 0.34], [s * 0.6, 0.48, 0.34], 0.11, wood, 0.9, WOOD, 'tube'); k.limb([s * 0.6, 0.5, -0.28], [s * 0.6, 0.5, 0.4], 0.13, wood, 1.15, WOOD, 'tube'); });
    k.lump([0, 0.82, -0.34], [1.04, 0.96, 0.18], plush, 0.9, CLOTH); k.lump([0, 0.3, 0.02], [1.06, 0.22, 0.66], plush, 1, CLOTH);
    both(s => { k.lump([s * 0.22, 0.34, 0.34], [0.34, 0.24, 0.44], ink, 1.5, CLOTH); foot(k, s, 0.26, 0.54, 0.2, ink, t, SOIL); k.limb([s * 0.25, 0.3, 0.5], [s * 0.26, 0.1, 0.54], 0.14, ink, 1.4, CLOTH, 'tube'); });
    hinge(k, [0, 0.4, 0], [hot * 0.26 + min(0, hit) * 0.24 - hurt * 0.12, sin(t * 0.3) * 0.07, sin(t * 0.55) * 0.025], () => {
      k.lump([0, 0.66 + br, 0], [0.82, 0.6, 0.58], skin, 1, CLOTH); k.lump([0, 0.6 + br, 0.18], [0.4, 0.46, 0.26], cream, 1, SNOW);
      for (let i = 0; i < 3; i++) k.lump([0, 0.46 + i * 0.12 + br, 0.32], [0.05, 0.05, 0.03], brass, 1.2, METAL);
      // The chain of office.
      chain(k, [[-0.3, 0.88 + br, 0.24], [-0.14, 0.68 + br, 0.33], [0, 0.62 + br, 0.34], [0.14, 0.68 + br, 0.33], [0.3, 0.88 + br, 0.24]], 0.055, 0.055, brass, 1.1, METAL); k.lump([0, 0.58 + br, 0.37], [0.15, 0.15, 0.06], brass, 1.25, METAL);
      k.lump([0, 1.08 + br, 0.04], [0.48, 0.42, 0.4], pale, 1.1, SNOW); stare(k, [0, 1.12 + br, 0.23], 0.1, 0.085, glow, t);
      both(s => { k.limb([s * 0.04, 1.2 + br - hot * 0.05, 0.25], [s * 0.19, 1.19 + br + hot * 0.03, 0.22], 0.038, '#d8d0c8', 0.95, SNOW, 'tube'); chain(k, [[0, 1.02 + br, 0.27], [s * 0.14, 0.99 + br, 0.25], [s * 0.25, 1.06 + br, 0.18]], 0.085, 0.04, '#e8e0d8', 1.05, SNOW); });
      k.lump([0, 1.06 + br, 0.27], [0.12, 0.11, 0.1], pale, 0.95, SNOW); k.limb([-0.06, 0.95 + br, 0.23], [0.06, 0.95 + br, 0.23], 0.03, ink, 1, SOIL, 'tube');
      k.limb([0, 1.26 + br, 0], [0, 1.44 + br, 0], [0.36, 0.34], ink, 1.4, CLOTH, 'tube'); k.limb([0, 1.26 + br, 0], [0, 1.29 + br, 0], 0.52, ink, 1.2, CLOTH, 'tube'); k.limb([0, 1.31 + br, 0], [0, 1.34 + br, 0], 0.38, plush, 1.6, CLOTH, 'tube');
      // The bell in one hand; the other still raised, to vote.
      const bell = [0.7 - hot * 0.2, 0.62 + hot * 0.3 - min(0, hit) * 0.22, 0.2 + hot * 0.36]; chain(k, [[0.4, 0.82 + br, 0], [0.62, 0.68, 0.08], bell], 0.14, 0.1, skin, 1.08, CLOTH); k.lump(bell, [0.13, 0.13, 0.12], pale, 1.15, SNOW);
      const swing = sin(t * 2.4) * 0.05; k.limb([bell[0] + swing * 0.4, bell[1] - 0.03, bell[2] + 0.04], [bell[0] + swing, bell[1] - 0.2, bell[2] + 0.06], [0.2, 0.06], brass, 1.15, METAL, 'cone'); k.lump([bell[0] + swing * 1.4, bell[1] - 0.23, bell[2] + 0.06], [0.05, 0.05, 0.05], ink, 1, METAL);
      const up = [-0.66, 1.1 + sin(t * 1.1) * 0.03 - hot * 0.2, 0.12 + hot * 0.3]; chain(k, [[-0.4, 0.82 + br, 0], [-0.64, 0.82, 0.08], up], 0.14, 0.1, skin, 1.08, CLOTH); k.lump(up, [0.14, 0.17, 0.1], pale, 1.15, SNOW);
    });
    return shrunk(k.parts, 0.86); },
  // The cooper: he hoops the barrels so that no refusal gets out.
  cooper: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, leather = '#8a5a34', pale = '#f0ceaa', iron = '#8a8c9c', wood = '#b8824c', ink = '#2a1810', hair = '#c86c38', br = sin(t) * 0.014;
    both(s => { foot(k, s, 0.22, 0.09, 0.24, ink, t, WOOD); k.limb([s * 0.19, 0.36, 0], [s * 0.22, 0.1, 0.03], 0.18, '#5a4a54', 1, CLOTH, 'tube'); });
    hinge(k, [0, 0.34, 0], [hot * 0.3 + min(0, hit) * 0.3 - hurt * 0.12, sin(t * 0.45) * 0.11, sin(t * 0.8) * 0.035], () => {
      k.lump([0, 0.64 + br, 0], [0.76, 0.6, 0.5], skin, 1, CLOTH); k.limb([0, 0.34 + br, 0.25], [0, 0.72 + br, 0.27], [0.5, 0.05], leather, 1.1, SOIL, 'block'); both(s => k.limb([s * 0.2, 0.72 + br, 0.26], [s * 0.3, 0.92 + br, 0.08], 0.06, leather, 0.9, SOIL, 'tube'));
      k.lump([0, 1.04 + br, 0.04], [0.42, 0.38, 0.38], pale, 1.15, SNOW); stare(k, [0, 1.09 + br, 0.22], 0.095, 0.09, glow, t);
      both(s => k.limb([s * 0.03, 1.18 + br - hot * 0.06, 0.23], [s * 0.18, 1.16 + br + hot * 0.04, 0.2], 0.045, hair, 1, SOIL, 'tube'));
      k.lump([0, 1.02 + br, 0.25], [0.11, 0.1, 0.09], pale, 0.95, SNOW); for (let i = 0; i < 7; i++) { const a = PI * 0.12 + i / 6 * PI * 0.76; k.lump([cos(a) * 0.17, 0.98 + br - sin(a) * 0.13, 0.19], [0.11, 0.13, 0.09], hair, i % 2 ? 1.12 : 0.92, SOIL); }
      k.lump([0, 1.24 + br, 0], [0.42, 0.16, 0.38], '#5a4a54', 1.1, CLOTH);
      // A hoop over one arm, a mallet in the other fist.
      const hand = [-0.66 + hot * 0.2, 0.52 + hot * 0.3 - min(0, hit) * 0.24, 0.18 + hot * 0.4]; chain(k, [[-0.37, 0.84 + br, 0], [-0.6, 0.64, 0.08], hand], 0.15, 0.11, skin, 1.08, CLOTH); k.lump(hand, [0.16, 0.16, 0.14], pale, 1.15, SNOW);
      ring(k, [hand[0] - 0.02, hand[1] - 0.1, hand[2] + 0.06], 0.24, 0.05, iron, 1.15, METAL, 16, PI / 2);
      const fist = [0.66 - hot * 0.18, 0.58 + hot * 0.44 - min(0, hit) * 0.3, 0.18 + hot * 0.34]; chain(k, [[0.37, 0.84 + br, 0], [0.62, 0.68, 0.08], fist], 0.15, 0.11, skin, 1.08, CLOTH); k.lump(fist, [0.16, 0.16, 0.14], pale, 1.15, SNOW);
      k.limb(fist, [fist[0], fist[1] + 0.36, fist[2]], 0.065, leather, 1.2, WOOD, 'tube'); k.limb([fist[0] - 0.17, fist[1] + 0.42, fist[2]], [fist[0] + 0.17, fist[1] + 0.42, fist[2]], 0.21, wood, 1.1, WOOD, 'tube');
    });
    return shrunk(k.parts, 0.93); },
  // Eight years of refusals pressed into one barrel, arms folded so tight it cannot undo them.
  bignon: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, wood = '#9a6840', dark = '#6a4428', iron = '#4c4450', pale = '#e8dcf4', ink = '#201030', cork = '#c89a60';
    both(s => foot(k, s, 0.3, 0.14, 0.27, ink, t, WOOD));
    hinge(k, [0, 0.22, 0], [hot * 0.24 + min(0, hit) * 0.26 - hurt * 0.1, sin(t * 0.35) * 0.08, sin(t * 0.9) * 0.028 + sin(t * 9) * hot * 0.03], () => {
      for (const [y, r] of [[0.28, 0.82], [0.46, 0.94], [0.66, 1.0], [0.86, 0.96], [1.04, 0.84]]) k.lump([0, y, 0], [r, 0.26, r * 0.72], wood, y > 0.6 ? 1.08 : 0.94, WOOD);
      for (let i = -3; i <= 3; i++) k.limb([i * 0.12, 0.24, 0.36 - abs(i) * 0.035], [i * 0.12, 1.08, 0.36 - abs(i) * 0.035], 0.018, dark, 0.9, WOOD, 'tube');
      for (const [y, r] of [[0.34, 0.45], [0.98, 0.46]]) ring(k, [0, y, 0], r, 0.065, iron, 1.2, METAL, 24);
      k.lump([0, 1.19, 0], [0.62, 0.13, 0.46], dark, 1.1, WOOD); k.limb([0.14, 1.2, 0.08], [0.14, 1.34 + hot * 0.04, 0.08], [0.17, 0.13], cork, 1.15, WOOD, 'tube');
      // A scowl that is mostly for show.
      stare(k, [0, 0.88, 0.37], 0.17, 0.13, glow, t); both(s => k.limb([s * 0.05, 0.98 - hot * 0.05, 0.42], [s * 0.3, 1.08 + hot * 0.03, 0.34], 0.065, ink, 1, SOIL, 'tube'));
      chain(k, [[-0.14, 0.7, 0.4], [0, 0.75 + hot * 0.02, 0.43], [0.14, 0.7, 0.4]], 0.04, 0.04, ink, 1, SOIL);
      // The folded arms, one over the other.
      chain(k, [[-0.46, 0.66, 0.1], [-0.46, 0.46, 0.4], [0.26, 0.54, 0.46]], 0.16, 0.12, dark, 1.3, WOOD); chain(k, [[0.46, 0.64, 0.1], [0.46, 0.4, 0.42], [-0.26, 0.48, 0.5]], 0.16, 0.12, dark, 1.15, WOOD);
      k.lump([0.3, 0.56, 0.47], [0.15, 0.13, 0.11], cork, 1.2, WOOD); k.lump([-0.3, 0.49, 0.51], [0.15, 0.13, 0.11], cork, 1.2, WOOD);
    });
    // Little noes that have slipped out, each with a shake of the head.
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * 0.4, x = cos(a) * 0.9 + sin(t * 5 + i) * 0.025, y = 0.56 + sin(a * 2 + t * 0.7) * 0.32, z = sin(a) * 0.34 - 0.04;
      k.lump([x, y, z], [0.15, 0.15, 0.14], pale, 1.15, CRYSTAL); both(s => k.lump([x + s * 0.035, y + 0.015, z + 0.07], [0.03, 0.04, 0.02], ink, 1, SOIL)); }
    return shrunk(k.parts, 0.88); },
  // --- The country where nothing breaks --------------------------------------------
  // A blue plate gone about on its edge: it has been dropped a thousand times and is as new.
  bouncer: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, blue = '#4a78b0', white = '#f8f6ee', ink = '#1c2438', gold = '#f0c860';
    const hop = max(0, sin(t * 2.4)) * 0.09 + hot * 0.2;
    both(s => { const y = 0.05 + hop * 0.4; k.limb([s * 0.18, 0.3 + hop, 0], [s * 0.24, y, 0.04], 0.06, ink, 1.2, CLOTH, 'tube'); k.lump([s * 0.26, y, 0.1], [0.2, 0.1, 0.26], blue, 1, SOIL); });
    hinge(k, [0, 0.3 + hop, 0], [hot * 0.3 + min(0, hit) * 0.34 - hurt * 0.14, sin(t * 0.7) * 0.22, sin(t * 2.4) * 0.09], () => {
      const y = 0.76 + hop; k.lump([0, y, -0.02], [1.0, 0.98, 0.2], skin, 0.96, SNOW); k.lump([0, y, 0.05], [0.78, 0.76, 0.14], white, 1.05, SNOW);
      ring(k, [0, y, 0.1], 0.44, 0.045, blue, 1.1, METAL, 26, PI / 2); ring(k, [0, y, 0.12], 0.34, 0.022, blue, 1.2, METAL, 20, PI / 2);
      for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + 0.3; k.lump([cos(a) * 0.39, y + sin(a) * 0.39, 0.13], [0.07, 0.07, 0.04], i % 2 ? blue : gold, 1.1, METAL); }
      stare(k, [0, y + 0.08, 0.14], 0.12, 0.11, glow, t); both(s => { k.limb([s * 0.05, y + 0.21 - hot * 0.06, 0.16], [s * 0.2, y + 0.19 + hot * 0.03, 0.15], 0.03, ink, 1, SOIL, 'tube'); k.lump([s * 0.19, y - 0.06, 0.14], [0.09, 0.07, 0.04], '#e89090', 1.1, CLOTH); });
      chain(k, [[-0.1, y - 0.12, 0.15], [0, y - 0.15 - hot * 0.05, 0.16], [0.1, y - 0.12, 0.15]], 0.028, 0.028, ink, 1, SOIL);
      both(s => { const e = [s * (0.62 - hot * 0.14), y - 0.14 + hot * 0.34 + sin(t * 2.4 + s) * 0.04 - min(0, hit) * 0.3, 0.1 + hot * 0.3]; chain(k, [[s * 0.44, y - 0.06, 0], [s * 0.56, y - 0.18, 0.04], e], 0.05, 0.04, ink, 1.2, CLOTH); k.lump(e, [0.13, 0.13, 0.12], white, 1, SNOW); });
    });
    return shrunk(k.parts, 0.9); },
  // A walnut as big as a barrel, banded with iron for good measure, and very bored inside.
  ironnut: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, deep = '#6a4424', pale = '#d8ac70', iron = '#7a7484', ink = '#1c1008';
    both(s => foot(k, s, 0.26, 0.2, 0.2, deep, t, SOIL));
    hinge(k, [0, 0.16, 0], [hot * 0.32 + min(0, hit) * 0.28 - hurt * 0.1, sin(t * 0.4) * 0.12, sin(t * 1.1) * 0.05 + hot * 0.04], () => {
      const y = 0.64; both(s => k.lump([s * 0.18, y, 0], [0.62, 0.92, 0.78], skin, s > 0 ? 1.04 : 0.94, WOOD));
      for (let i = 0; i < 9; i++) { const a = i / 8 * PI - PI / 2; k.lump([0, y + sin(a) * 0.46, cos(a) * 0.39], [0.075, 0.13, 0.075], deep, 1.1, WOOD); }
      for (const [x, v, z] of [[-0.34, 0.24, 0.26], [0.36, 0.2, 0.28], [-0.3, -0.24, 0.3], [0.32, -0.26, 0.28], [-0.44, 0, 0.14], [0.45, 0.02, 0.12]]) chain(k, [[x - 0.08, y + v, z], [x, y + v + 0.07, z + 0.05], [x + 0.08, y + v, z]], 0.035, 0.035, pale, 0.9, WOOD);
      for (const v of [0.26, -0.24]) ring(k, [0, y + v, 0], 0.46, 0.045, iron, 1.1, METAL, 28, 0);
      stare(k, [0, y + 0.08, 0.43], 0.16, 0.11, glow, t); both(s => k.limb([s * 0.06, y + 0.19 - hot * 0.05, 0.45], [s * 0.27, y + 0.23 + hot * 0.04, 0.4], 0.038, ink, 1, SOIL, 'tube'));
      k.limb([-0.14, y - 0.09, 0.44], [0.14, y - 0.09 - hot * 0.02, 0.44], 0.035 + hot * 0.06, ink, 1, SOIL, 'tube');
      both(s => { const e = [s * (0.74 - hot * 0.22), y - 0.18 + hot * 0.42 - min(0, hit) * 0.34 + sin(t * 1.3 + s) * 0.03, 0.14 + hot * 0.36]; chain(k, [[s * 0.44, y - 0.02, 0], [s * 0.64, y - 0.06, 0.04], e], 0.08, 0.07, deep, 1.1, WOOD); k.lump(e, [0.2, 0.2, 0.19], pale, 0.96, WOOD); });
      k.limb([0, y + 0.46, 0], [0.04, y + 0.62, -0.02], [0.07, 0.04], deep, 1, WOOD, 'cone'); k.lump([0.14, y + 0.58, -0.02], [0.22, 0.05, 0.14], '#7a9c48', 1.2, SOIL);
    });
    return shrunk(k.parts, 0.92); },
  // A pillow that keeps watch: a saucepan for a helmet, a feather duster for a pike.
  pillowguard: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, pale = '#f8f0dc', belt = '#7a4c2c', iron = '#8c8c9c', brass = '#f0c860', ink = '#241810', red = '#b85040';
    const puff = sin(t * 1.4) * 0.02;
    both(s => foot(k, s, 0.2, 0.12, 0.18, belt, t, SOIL));
    hinge(k, [0, 0.14, 0], [hot * 0.3 + min(0, hit) * 0.3 - hurt * 0.12, sin(t * 0.5) * 0.14, sin(t * 1.2) * 0.04], () => {
      k.lump([0, 0.5, 0], [0.72 + puff, 0.8, 0.44 + puff], skin, 1, CLOTH); k.lump([0, 0.52, 0.06], [0.54, 0.66, 0.38], pale, 1, SNOW);
      for (const [u, v] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) k.limb([u * 0.22, 0.5 + v * 0.24, 0], [u * 0.42, 0.5 + v * 0.44, 0], [0.2, 0.06], skin, 1.1, CLOTH, 'cone');
      ring(k, [0, 0.34, 0.02], 0.33, 0.05, belt, 1, CLOTH, 22, 0); k.lump([0, 0.34, 0.28], [0.13, 0.11, 0.05], brass, 1.2, METAL);
      stare(k, [0, 0.67, 0.25], 0.12, 0.1, glow, t); both(s => k.limb([s * 0.04, 0.77 - hot * 0.04, 0.28], [s * 0.19, 0.8 + hot * 0.03, 0.26], 0.034, ink, 1, SOIL, 'tube'));
      k.limb([-0.11, 0.54, 0.27], [0.11, 0.54, 0.27], 0.03 + hot * 0.05, ink, 1, SOIL, 'tube'); both(s => k.limb([s * 0.02, 0.57, 0.28], [s * 0.19, 0.53, 0.27], [0.08, 0.04], belt, 1.2, SOIL, 'cone'));
      // The saucepan, handle to the side.
      k.limb([0, 0.9, 0], [0, 1.1, 0], 0.46, iron, 1.1, METAL, 'tube'); ring(k, [0, 0.91, 0], 0.25, 0.03, iron, 1.4, METAL, 16, 0); k.limb([0.22, 1.0, 0], [0.56, 1.02, 0], 0.07, iron, 0.9, METAL, 'tube');
      const lift = hot * 0.18 - min(0, hit) * 0.14;
      chain(k, [[0.32, 0.56, 0.02], [0.5, 0.46, 0.14], [0.56, 0.5 + lift, 0.24]], 0.08, 0.06, skin, 1.1, CLOTH);
      k.limb([0.56, 0.12 + lift, 0.24], [0.58, 0.94 + lift, 0.3 + hot * 0.3], 0.045, belt, 1, WOOD, 'tube');
      for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; k.limb([0.58, 0.92 + lift, 0.3 + hot * 0.3], [0.58 + cos(a) * 0.14, 1.09 + lift + sin(a) * 0.07, 0.3 + hot * 0.34 + sin(a * 2 + t * 3) * 0.02], [0.08, 0.02], i % 3 ? pale : red, 1.1, CLOTH, 'cone'); }
      chain(k, [[-0.32, 0.56, 0.02], [-0.5, 0.42, 0.1], [-0.46, 0.3, 0.26]], 0.08, 0.06, skin, 1.1, CLOTH);
    });
    return shrunk(k.parts, 0.9); },
  // An egg kept warm too long: arms folded, an opinion on everything, not one word of it said.
  stubbornegg: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, cup = '#4a84a0', brass = '#f0c860', ink = '#2a1c14', pink = '#e89484';
    k.limb([0, 0.02, 0], [0, 0.1, 0], 0.6, cup, 0.9, SNOW, 'tube'); k.limb([0, 0.08, 0], [0, 0.22, 0], 0.26, cup, 1.1, SNOW, 'tube'); ring(k, [0, 0.11, 0], 0.3, 0.025, brass, 1.2, METAL, 18, 0);
    hinge(k, [0, 0.26, 0], [hot * 0.3 + min(0, hit) * 0.32 - hurt * 0.1, sin(t * 0.6) * 0.12, sin(t * 1.7) * 0.07 + hurt * 0.14], () => {
      k.lump([0, 0.38, 0], [0.74, 0.34, 0.68], cup, 1, SNOW); ring(k, [0, 0.46, 0], 0.37, 0.035, brass, 1.2, METAL, 24, 0);
      const y = 0.66 + hot * 0.06; k.lump([0, y, 0], [0.66, 0.62, 0.6], skin, 0.98, SNOW); k.lump([0, y + 0.18, 0], [0.54, 0.56, 0.5], skin, 1.06, SNOW);
      for (const [x, v] of [[-0.18, 0.32], [0.22, 0.24], [-0.24, 0.02], [0.26, -0.02]]) k.lump([x, y + v, 0.24], [0.045, 0.045, 0.03], '#c8945c', 1, SOIL);
      stare(k, [0, y + 0.14, 0.28], 0.12, 0.1, glow, t); both(s => k.limb([s * 0.03, y + 0.21 - hot * 0.04, 0.31], [s * 0.2, y + 0.27 + hot * 0.03, 0.28], 0.038, ink, 1, SOIL, 'tube'));
      chain(k, [[-0.09, y - 0.02, 0.3], [0, y + 0.01 + hot * 0.02, 0.32], [0.09, y - 0.02, 0.3]], 0.026, 0.026, ink, 1, SOIL);
      both(s => chain(k, [[s * 0.31, y + 0.02, 0.06], [s * 0.3, y - 0.14, 0.28], [-s * 0.12, y - 0.12 + (s > 0 ? 0.04 : 0) + hot * 0.14, 0.34 + hot * 0.14]], 0.065, 0.05, pink, 1, SOIL));
    });
    return k.parts; },
  // The egg as big as a chapel, bandaged all round so that nothing may happen to it.
  bigshell: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, band = '#f8ecd8', tick = '#4a8490', red = '#c8604c', ink = '#2a1c14', yolk = '#ffc040';
    for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2 + 0.2; k.lump([cos(a) * 0.6, 0.1, sin(a) * 0.5], [0.34, 0.2, 0.3], i % 3 === 0 ? tick : i % 3 === 1 ? red : band, 1, CLOTH); }
    hinge(k, [0, 0.14, 0], [hot * 0.2 + min(0, hit) * 0.22 - hurt * 0.08, sin(t * 0.3) * 0.08, sin(t * 1.5) * 0.04 + hurt * 0.1], () => {
      const b = sin(t * 1.2) * 0.012; k.lump([0, 0.56, 0], [1.14 + b, 0.9, 1.0 + b], skin, 0.98, SNOW); k.lump([0, 0.86, 0], [0.9, 0.82, 0.8], skin, 1.05, SNOW);
      for (const [y, r, a] of [[0.4, 0.55, 0.1], [0.66, 0.565, -0.08], [1.1, 0.36, 0.14]]) hinge(k, [0, y, 0], [0, 0, a], () => ring(k, [0, y, 0], r, 0.06, band, 1.1, CLOTH, 34, 0));
      // A crack that wants to open, and the light behind it.
      chain(k, [[-0.3, 0.98, 0.36], [-0.14, 0.9 - hot * 0.04, 0.45], [-0.03, 1.02, 0.4], [0.1, 0.9 - hot * 0.05, 0.45], [0.28, 0.99, 0.36]], 0.026 + hot * 0.04, 0.026 + hot * 0.04, hot > 0.3 ? yolk : ink, hot > 0.3 ? 1.7 : 1, hot > 0.3 ? METAL : SOIL);
      stare(k, [0, 0.81, 0.47], 0.19, 0.15, glow, t); both(s => { k.limb([s * 0.08, 0.95 - hot * 0.03, 0.45], [s * 0.3, 0.88 + hot * 0.06, 0.4], 0.04, ink, 1, SOIL, 'tube'); k.lump([s * 0.34, 0.68, 0.44], [0.13, 0.1, 0.06], '#e89484', 1.1, CLOTH); });
      chain(k, [[-0.1, 0.56, 0.52], [0, 0.59 + hot * 0.02, 0.53], [0.1, 0.56, 0.52]], 0.032 + hot * 0.04, 0.032, ink, 1, SOIL);
      both(s => k.lump([s * 0.58, 0.5 + sin(t * 1.4 + s) * 0.02 + hot * 0.2, 0.2 + hot * 0.2], [0.2, 0.28, 0.2], band, 1.05, CLOTH));
    });
    return shrunk(k.parts, 0.96); },
  // The keeper of the egg cups: a hundred to a row, none used for eight years, all polished.
  hatcher: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, linen = '#f4ead4', pale = '#f0ccaa', brass = '#f0c860', ink = '#241810', blue = '#4a84a0';
    both(s => foot(k, s, 0.18, 0.14, 0.18, ink, t, SOIL));
    hinge(k, [0, 0.14, 0], [hot * 0.24 + min(0, hit) * 0.26 - hurt * 0.1, sin(t * 0.45) * 0.1, 0], () => {
      k.lump([0, 0.44, 0], [0.62, 0.62, 0.44], skin, 1, CLOTH); k.lump([0, 0.38, 0.17], [0.42, 0.52, 0.16], linen, 1, SNOW); ring(k, [0, 0.54, 0], 0.29, 0.03, ink, 1.2, CLOTH, 18, 0);
      k.lump([0, 0.92, 0.04], [0.36, 0.36, 0.34], pale, 1, SOIL); stare(k, [0, 0.95, 0.19], 0.075, 0.075, glow, t);
      both(s => { ring(k, [s * 0.085, 0.95, 0.22], 0.062, 0.012, brass, 1.3, METAL, 12, PI / 2); k.limb([s * 0.02, 0.85, 0.2], [s * 0.19, 0.8 - hot * 0.02, 0.18], [0.1, 0.04], linen, 1.1, SNOW, 'cone'); });
      k.lump([0, 1.09, 0], [0.4, 0.2, 0.38], linen, 1.05, SNOW); k.lump([0, 1.17, -0.02], [0.3, 0.16, 0.3], linen, 1.1, SNOW);
      // The tray of egg cups on one arm, the little spoon in the other hand.
      const lift = hot * 0.26 - min(0, hit) * 0.2;
      chain(k, [[-0.28, 0.66, 0], [-0.46, 0.52, 0.14], [-0.44, 0.56, 0.34]], 0.09, 0.06, skin, 1.1, CLOTH);
      k.limb([-0.7, 0.6, 0.36], [-0.2, 0.6, 0.36], [0.3, 0.05], '#8a5a34', 1, WOOD, 'block');
      for (let i = 0; i < 3; i++) { const x = -0.6 + i * 0.16; k.limb([x, 0.62, 0.36], [x, 0.74, 0.36], 0.09, blue, 1.1, SNOW, 'tube'); k.lump([x, 0.78, 0.36], [0.09, 0.11, 0.09], linen, 1.1, SNOW); }
      chain(k, [[0.28, 0.66, 0], [0.5, 0.56 + lift, 0.16], [0.48, 0.68 + lift, 0.32]], 0.09, 0.06, skin, 1.1, CLOTH);
      k.limb([0.48, 0.64 + lift, 0.32], [0.52, 1.02 + lift, 0.4 + hot * 0.24], 0.035, brass, 1.2, METAL, 'tube'); k.lump([0.53, 1.08 + lift, 0.41 + hot * 0.26], [0.13, 0.17, 0.07], brass, 1.2, METAL);
    });
    return shrunk(k.parts, 0.92); },
  // The hen who has sat for eight years on the same eggs and has not forgotten what she waits for.
  broodhen: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, straw = '#e0b450', egg = '#f8ecd4', red = '#d0483c', gold = '#f0c050', ink = '#1c100c', pale = '#f0c8a0';
    for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2; k.limb([cos(a) * 0.5, 0.05 + (i % 3) * 0.045, sin(a) * 0.42], [cos(a + 0.7) * 0.72, 0.09 + (i % 2) * 0.07, sin(a + 0.7) * 0.6], 0.05, straw, 0.86 + (i % 4) * 0.1, SOIL, 'tube'); }
    for (const [x, z] of [[-0.46, 0.42], [-0.22, 0.52], [0.26, 0.5], [0.48, 0.38]]) k.lump([x, 0.14, z], [0.17, 0.2, 0.17], egg, 1.05, SNOW);
    hinge(k, [0, 0.2, 0], [hot * 0.22 + min(0, hit) * 0.26 - hurt * 0.1, sin(t * 0.35) * 0.07, 0], () => {
      const b = sin(t * 1.3) * 0.015, up = hot * 0.14; k.lump([0, 0.45 + up, -0.06], [0.96 + b, 0.58, 0.82 + b], skin, 1, SOIL); k.lump([0, 0.44 + up, 0.18], [0.66, 0.46, 0.44], pale, 0.96, SOIL);
      for (let i = 0; i < 7; i++) { const u = i / 6; chain(k, [[0, 0.56 + up, -0.36], [(u - 0.5) * 0.5, 0.82 + sin(u * PI) * 0.16, -0.54], [(u - 0.5) * 0.8, 0.74 - u * 0.1 + sin(t * 1.4 + i) * 0.02, -0.74]], 0.11, 0.045, i % 2 ? skin : '#7a3c24', 1.1, SOIL); }
      both(s => { const w = hot * 0.5 - min(0, hit) * 0.3; for (let i = 0; i < 4; i++) k.limb([s * 0.36, 0.56 + up - i * 0.05, 0.08 - i * 0.07], [s * (0.55 + w * 0.3 + i * 0.02), 0.34 + up + w * 0.7 + i * 0.02, -0.2 - i * 0.1], [0.19, 0.06], i % 2 ? '#8a4428' : skin, 1.14 - i * 0.07, SOIL, 'cone'); });
      chain(k, [[0, 0.62 + up, 0.2], [0, 0.82 + up, 0.26], [0, 0.96 + up, 0.24]], 0.22, 0.17, skin, 1.08, SOIL);
      const head = [0, 1.03 + up - min(0, hit) * 0.06, 0.29 + hot * 0.18]; k.lump(head, [0.36, 0.32, 0.34], skin, 1.12, SOIL); stare(k, [0, head[1] + 0.03, head[2] + 0.15], 0.095, 0.095, glow, t);
      both(s => ring(k, [s * 0.11, head[1] + 0.03, head[2] + 0.18], 0.078, 0.012, gold, 1.3, METAL, 14, PI / 2)); k.limb([-0.035, head[1] + 0.04, head[2] + 0.19], [0.035, head[1] + 0.04, head[2] + 0.19], 0.016, gold, 1.2, METAL, 'tube');
      k.limb([0, head[1] - 0.04, head[2] + 0.13], [0, head[1] - 0.09, head[2] + 0.33], [0.14, 0.07], gold, 1.15, METAL, 'cone');
      for (let i = 0; i < 4; i++) k.lump([0, head[1] + 0.17 + sin(i / 3 * PI) * 0.07, head[2] + 0.11 - i * 0.08], [0.08, 0.15, 0.1], red, 1.1, CLOTH);
      both(s => k.lump([s * 0.06, head[1] - 0.17, head[2] + 0.11], [0.08, 0.14, 0.07], red, 0.95, CLOTH));
    });
    return shrunk(k.parts, 0.9); },
  // The one who carries the sobs down in a jug, and has not spilt a drop, and wishes he had.
  bonesetter: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, leather = '#6a4c3c', pale = '#eccaa8', clay = '#c87850', water = '#a8e0f8', ink = '#14202c', grey = '#c8ccd4';
    both(s => { k.limb([s * 0.15, 0.36, 0], [s * 0.19, 0.08, 0.02], 0.12, ink, 1.4, CLOTH, 'tube'); foot(k, s, 0.2, 0.16, 0.19, leather, t, SOIL); });
    hinge(k, [0, 0.34, 0], [0.12 + hot * 0.26 + min(0, hit) * 0.26 - hurt * 0.1, sin(t * 0.4) * 0.09, sin(t * 0.8) * 0.02], () => {
      k.lump([0, 0.62, 0], [0.62, 0.56, 0.44], skin, 1, CLOTH); k.lump([0, 0.55, 0.18], [0.4, 0.4, 0.14], leather, 1, SOIL);
      k.lump([0, 1.0, 0.08], [0.34, 0.34, 0.32], pale, 1, SOIL); stare(k, [0, 1.01, 0.22], 0.07, 0.07, glow, t);
      both(s => { k.limb([s * 0.03, 1.09, 0.22], [s * 0.15, 1.05 + hot * 0.03, 0.2], 0.028, grey, 1.1, SOIL, 'tube'); k.limb([s * 0.02, 0.93, 0.23], [s * 0.19, 0.84, 0.18], [0.09, 0.03], grey, 1.1, SOIL, 'cone'); });
      k.lump([0, 1.17, 0.03], [0.46, 0.11, 0.44], ink, 1.5, CLOTH); k.lump([0, 1.22, 0.01], [0.28, 0.13, 0.28], ink, 1.7, CLOTH);
      // The jug on the shoulder, tipped a little more when he strikes.
      const tip = hot * 0.6 - min(0, hit) * 0.3; hinge(k, [0.44, 0.9, 0], [tip, 0, -0.18], () => {
        k.lump([0.46, 0.96, 0], [0.46, 0.5, 0.44], clay, 1, SOIL); k.limb([0.46, 1.16, 0], [0.46, 1.34, 0], 0.2, clay, 1.12, SOIL, 'tube'); ring(k, [0.46, 1.33, 0], 0.11, 0.028, clay, 1.3, SOIL, 12, 0); ring(k, [0.46, 0.96, 0], 0.235, 0.022, water, 1.2, METAL, 16, 0);
        k.lump([0.46, 1.36, 0], [0.15, 0.06, 0.15], water, 1.6, METAL);
      });
      chain(k, [[0.28, 0.82, 0], [0.56, 0.74, 0.14], [0.5, 0.82, 0.2]], 0.09, 0.06, skin, 1.1, CLOTH);
      chain(k, [[-0.28, 0.82, 0], [-0.48, 0.62, 0.08 + hot * 0.2], [-0.4, 0.46 + hot * 0.3, 0.24 + hot * 0.3]], 0.09, 0.06, skin, 1.1, CLOTH); k.lump([-0.4, 0.46 + hot * 0.3, 0.24 + hot * 0.3], [0.14, 0.14, 0.13], pale, 1, SOIL);
    });
    return shrunk(k.parts, 0.88); },
  // Eight years of salt water pressed into one ball, with a throat in the middle.
  heldsob: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, pale = '#d8f4ff', deep = '#2c5478', rope = '#c8a064', ink = '#0c1c30';
    ring(k, [0, 0.04, 0], 0.5, 0.035, pale, 0.9, METAL, 30, 0); ring(k, [0, 0.03, 0], 0.66 + sin(t * 1.8) * 0.02, 0.022, skin, 1.1, METAL, 36, 0);
    const shake = sin(t * 9) * 0.012 * (1 + hot * 3);
    hinge(k, [0, 0.1, 0], [hot * 0.24 + min(0, hit) * 0.26 - hurt * 0.1, sin(t * 0.3) * 0.08, shake * 2 + hurt * 0.1], () => {
      k.lump([shake, 0.56, 0], [1.08, 0.96, 0.94], skin, 1, METAL); k.lump([shake * 0.6, 0.9, 0], [0.7, 0.62, 0.62], skin, 1.1, METAL); k.limb([shake, 1.1, 0], [shake * 2, 1.34, -0.04], [0.36, 0.03], skin, 1.18, METAL, 'cone');
      for (const [x, y] of [[-0.3, 0.92], [-0.38, 0.74], [-0.22, 1.02]]) k.lump([x, y, 0.3], [0.1, 0.13, 0.06], pale, 1.3, METAL);
      for (const [y, r, a] of [[0.36, 0.52, 0.2], [0.72, 0.52, -0.24]]) hinge(k, [0, y, 0], [0, 0, a], () => ring(k, [0, y, 0], r, 0.04, rope, 1.1, CLOTH, 34, 0));
      stare(k, [0, 0.8, 0.46], 0.18, 0.13, glow, t); both(s => k.limb([s * 0.07, 0.96 + hot * 0.02, 0.45], [s * 0.3, 0.86 - hot * 0.02, 0.4], 0.04, ink, 1, SOIL, 'tube'));
      // The mouth, held shut for as long as it can.
      chain(k, [[-0.19, 0.5, 0.47], [-0.09, 0.55 + hot * 0.04, 0.49], [0, 0.5 - hot * 0.12, 0.5], [0.09, 0.55 + hot * 0.04, 0.49], [0.19, 0.5, 0.47]], 0.035 + hot * 0.05, 0.035, ink, 1, SOIL);
      both(s => { const fall = (t * 0.5 + (s > 0 ? 0.5 : 0)) % 1; k.lump([s * 0.24, 0.74 - fall * 0.5, 0.5], [0.09, 0.14, 0.08], pale, 1.5, METAL); k.lump([s * 0.56, 0.48 + hot * 0.22, 0.16 + hot * 0.2], [0.24, 0.3, 0.24], deep, 1.2, METAL); });
    });
    return shrunk(k.parts, 0.92); },
  // --- The country wide open -------------------------------------------------------
  // A door off its hinges, out looking for a wall. Its letter slot does for a mouth.
  doorwalker: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, frame = '#f2ead8', ink = '#18202c', brass = '#f0c860', boot = '#5a3c28';
    const step = sin(t * 2) * 0.09;
    both(s => { k.limb([s * 0.17, 0.36, 0], [s * 0.19, 0.08, s * step], 0.09, ink, 1.4, CLOTH, 'tube'); k.lump([s * 0.2, 0.08, 0.05 + s * step], [0.2, 0.13, 0.3], boot, 1, SOIL); });
    hinge(k, [0, 0.36, 0], [hot * 0.34 + min(0, hit) * 0.3 - hurt * 0.12, sin(t * 0.8) * 0.26, sin(t * 2) * 0.07], () => {
      k.lump([0, 0.9, 0], [0.66, 1.08, 0.12], skin, 1, WOOD, 'block');
      for (const [y, h] of [[0.6, 0.36], [1.12, 0.46]]) { k.lump([0, y, 0.07], [0.48, h, 0.03], skin, 0.74, WOOD, 'block'); k.lump([0, y, 0.09], [0.36, h - 0.12, 0.02], skin, 1.12, WOOD, 'block'); }
      both(s => k.lump([s * 0.36, 0.9, -0.01], [0.07, 1.14, 0.16], frame, 0.96, WOOD, 'block')); k.lump([0, 1.48, -0.01], [0.82, 0.09, 0.18], frame, 1.05, WOOD, 'block');
      stare(k, [0, 1.2, 0.13], 0.11, 0.1, glow, t); both(s => k.limb([s * 0.04, 1.31 - hot * 0.05, 0.14], [s * 0.2, 1.32 + hot * 0.04, 0.13], 0.032, ink, 1, SOIL, 'tube'));
      k.lump([0.22, 0.86, 0.13], [0.12, 0.12, 0.1], brass, 1.2, METAL);
      k.lump([0, 0.78, 0.11], [0.3, 0.09 + hot * 0.14, 0.04], brass, 1, METAL, 'block'); k.lump([0, 0.78, 0.14], [0.23, 0.04 + hot * 0.11, 0.02], ink, 1, SOIL, 'block');
      both(s => { ring(k, [s * 0.34, 1.26, 0.07], 0.035, 0.022, brass, 1.3, METAL, 7, PI / 2); const e = [s * (0.66 - hot * 0.2), 0.72 + hot * 0.4 - min(0, hit) * 0.3 + sin(t * 2 + s * 2) * 0.05, 0.1 + hot * 0.36]; chain(k, [[s * 0.38, 0.9, 0], [s * 0.54, 0.76, 0.06], e], 0.05, 0.04, ink, 1.3, CLOTH); k.lump(e, [0.13, 0.13, 0.12], frame, 1, SOIL); });
    });
    return shrunk(k.parts, 0.9); },
  // A gust that has run off with a curtain, and is very proud of it.
  draughtling: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, fold = '#a8c8e0', trim = '#d8604c', ink = '#1c2c40', brass = '#f0c860';
    for (let i = 0; i < 3; i++) ring(k, [sin(t * 3 + i * 2) * 0.05, 0.06 + i * 0.13, 0], 0.2 + i * 0.1 + sin(t * 4 + i) * 0.02, 0.028, i % 2 ? fold : skin, 1.1, SNOW, 18, 0);
    hinge(k, [0, 0.34, 0], [hot * 0.32 + min(0, hit) * 0.3 - hurt * 0.12, sin(t * 0.9) * 0.3, sin(t * 2.2) * 0.1], () => {
      for (let i = 0; i < 11; i++) { const a = i / 11 * PI * 2, w = sin(t * 3 + i * 1.4) * 0.07; k.limb([cos(a) * 0.15, 1.08, sin(a) * 0.13], [cos(a) * (0.44 + w) + w, 0.34 + (i % 3) * 0.07, sin(a) * (0.36 + w)], [0.19, 0.11], i % 2 ? skin : fold, 1.04, CLOTH); }
      k.lump([0, 1.02, 0], [0.54, 0.5, 0.46], skin, 1.08, SNOW); k.lump([0, 1.28, -0.02], [0.3, 0.26, 0.28], skin, 1.14, SNOW);
      k.lump([0, 0.98, 0.2], [0.36, 0.24, 0.12], ink, 1.2, SOIL); stare(k, [0, 1.01, 0.28], 0.09, 0.08, glow, t);
      k.lump([0, 0.86 - hot * 0.04, 0.24], [0.1 + hot * 0.1, 0.06 + hot * 0.14, 0.06], ink, 1, SOIL);
      // The curtain rod still threaded through, rings and all, and the red tie-back streaming.
      k.limb([-0.66, 0.8 + sin(t * 1.3) * 0.03, 0.2], [0.66, 0.92 - sin(t * 1.3) * 0.03, 0.2], 0.04, brass, 1.1, METAL, 'tube'); both(s => k.lump([s * 0.68, 0.86 + s * 0.06, 0.2], [0.11, 0.11, 0.1], brass, 1.3, METAL));
      for (let i = -2; i <= 2; i++) ring(k, [i * 0.22, 0.86 + i * 0.022, 0.2], 0.055, 0.018, brass, 1.4, METAL, 8, 0);
      const w = hot * 0.3; chain(k, [[0.28, 0.82, 0.16], [0.56 + w, 0.62 + sin(t * 5) * 0.07, 0.1], [0.8 + w, 0.72 + sin(t * 5 + 1) * 0.1, 0], [1.0 + w, 0.64 + sin(t * 5 + 2) * 0.12, -0.08]], 0.07, 0.035, trim, 1.1, CLOTH);
    });
    return shrunk(k.parts, 0.86); },
  // A saucepan lid that has not found its saucepan for five years, and hops after every one it sees.
  lidhopper: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, rim = '#d8dce4', knob = '#4a3428', ink = '#20140e', pink = '#f0a090';
    const hop = abs(sin(t * 2.6)) * 0.12 + hot * 0.22;
    both(s => { k.limb([s * 0.16, 0.34 + hop, 0], [s * 0.24, 0.07 + hop * 0.4, 0.05], 0.06, ink, 1.3, CLOTH, 'tube'); k.lump([s * 0.26, 0.07 + hop * 0.4, 0.11], [0.2, 0.11, 0.26], knob, 1, SOIL); });
    hinge(k, [0, 0.4 + hop, 0], [hot * 0.42 + min(0, hit) * 0.34 - hurt * 0.14, sin(t * 0.8) * 0.2, sin(t * 2.6) * 0.1 + hurt * 0.12], () => {
      const y = 0.66 + hop; ring(k, [0, y - 0.14, 0], 0.54, 0.055, rim, 1.1, METAL, 34, 0); k.lump([0, y - 0.05, 0], [1.06, 0.3, 0.94], rim, 0.9, METAL);
      k.lump([0, y + 0.07, 0], [0.88, 0.46, 0.78], skin, 1, METAL); k.lump([0, y + 0.2, 0], [0.6, 0.34, 0.54], skin, 1.1, METAL);
      k.limb([0, y + 0.34, 0], [0, y + 0.44, 0], 0.1, rim, 1.2, METAL, 'tube'); k.lump([0, y + 0.5, 0], [0.25, 0.17, 0.23], knob, 1.1, WOOD);
      for (const [x, v] of [[-0.24, 0.24], [-0.31, 0.14]]) k.lump([x, y + v, 0.3], [0.07, 0.1, 0.04], '#fff4e8', 1.2, METAL);
      stare(k, [0, y + 0.08, 0.41], 0.14, 0.11, glow, t); both(s => { k.limb([s * 0.05, y + 0.19 - hot * 0.04, 0.42], [s * 0.24, y + 0.21 + hot * 0.05, 0.37], 0.035, ink, 1, SOIL, 'tube'); k.lump([s * 0.3, y - 0.04, 0.39], [0.11, 0.08, 0.05], pink, 1.1, CLOTH); });
      k.lump([0, y - 0.07 - hot * 0.02, 0.45], [0.2, 0.05 + hot * 0.14, 0.06], ink, 1, SOIL);
    });
    return shrunk(k.parts, 0.9); },
  // A travelling trunk left gaping: a summer dress for a tongue, and a smell of lavender.
  gapingtrunk: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, iron = '#6c6470', brass = '#f0c860', linen = '#f8f4e8', dress = '#8cc0f0', ink = '#20120c', sprig = '#a880d0';
    both(s => { for (const z of [-0.2, 0.24]) foot(k, s, 0.36, z, 0.19, ink, t + z * 6, SOIL); });
    hinge(k, [0, 0.14, 0], [min(0, hit) * 0.18 - hurt * 0.08, sin(t * 0.4) * 0.14, sin(t * 1.3) * 0.03 + hot * 0.03], () => {
      k.lump([0, 0.36, 0], [0.96, 0.42, 0.62], skin, 0.96, WOOD, 'block'); both(s => k.lump([s * 0.3, 0.36, 0.32], [0.1, 0.44, 0.03], iron, 1.1, METAL, 'block')); k.lump([0, 0.5, 0.33], [0.16, 0.14, 0.04], brass, 1.2, METAL, 'block');
      k.lump([0, 0.56, 0.02], [0.86, 0.1, 0.52], ink, 1.2, SOIL, 'block');
      for (let i = 0; i < 6; i++) k.limb([-0.37 + i * 0.148, 0.56, 0.3], [-0.37 + i * 0.148, 0.68, 0.3], [0.11, 0.06], linen, 1.1, SNOW, 'cone');
      // The lid thrown back, with the eyes set in its lining.
      const open = sin(t * 1.5) * 0.04 + hot * 0.22; hinge(k, [0, 0.57, -0.3], [-0.28 - open, 0, 0], () => {
        k.lump([0, 0.92, -0.3], [0.98, 0.68, 0.12], skin, 1.08, WOOD, 'block'); k.lump([0, 0.92, -0.23], [0.82, 0.54, 0.03], '#c8605c', 1, CLOTH, 'block');
        both(s => k.lump([s * 0.3, 0.92, -0.37], [0.1, 0.7, 0.03], iron, 1.1, METAL, 'block'));
        stare(k, [0, 1.0, -0.17], 0.16, 0.13, glow, t); both(s => k.limb([s * 0.06, 1.14 - hot * 0.05, -0.18], [s * 0.3, 1.16 + hot * 0.05, -0.19], 0.04, ink, 1, SOIL, 'tube'));
        for (let i = 0; i < 4; i++) k.limb([-0.28 + i * 0.187, 1.25, -0.22], [-0.28 + i * 0.187, 1.12, -0.19], [0.1, 0.05], linen, 1.1, SNOW, 'cone');
      });
      chain(k, [[0.02, 0.6, 0.16], [0.06, 0.6, 0.4], [0.1 + sin(t * 1.8) * 0.03, 0.34, 0.48], [0.14 + sin(t * 1.8) * 0.07, 0.12 + hot * 0.14, 0.56 + hot * 0.2]], 0.24, 0.14, dress, 1, CLOTH);
      for (let i = 0; i < 4; i++) k.lump([-0.34 + i * 0.05, 0.68 + i * 0.05, 0.06 - i * 0.04], [0.06, 0.09, 0.06], sprig, 1.2, SOIL);
    });
    return shrunk(k.parts, 0.92); },
  // The great door on the coast: it has banged for five years and no longer knows which way shuts.
  greatdoor: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, stone = '#e8e0cc', brass = '#f0c860', ink = '#101828', light = '#ffe8a8';
    k.lump([0, 0.05, 0.1], [1.5, 0.1, 0.62], stone, 0.82, STONE, 'block'); k.lump([0, 0.12, 0.02], [1.28, 0.08, 0.44], stone, 0.94, STONE, 'block');
    const swing = sin(t * 1.1) * 0.22 + 0.16 + hot * 0.5 - hurt * 0.2;
    hinge(k, [0, 0.16, 0], [min(0, hit) * 0.1 - hurt * 0.05, sin(t * 0.25) * 0.06, sin(t * 0.7) * 0.012 + hurt * 0.04], () => {
      both(s => k.lump([s * 0.66, 0.92, -0.05], [0.16, 1.52, 0.26], stone, 0.96, STONE, 'block'));
      k.lump([0, 1.72, -0.05], [1.56, 0.16, 0.3], stone, 1.04, STONE, 'block'); for (let i = 0; i < 7; i++) { const u = (i - 3) / 3; k.lump([u * 0.52, 1.84 + (1 - u * u) * 0.14, -0.05], [0.24, 0.14, 0.24], stone, 0.9 + (i % 2) * 0.14, STONE); }
      // What is behind: a warm light, as from a house with somebody sitting up.
      k.lump([0, 0.9, -0.14], [1.14, 1.46, 0.04], light, 1, EMISSIVE, 'block');
      both(s => hinge(k, [s * 0.57, 0.16, 0], [0, s * swing, 0], () => {
        k.lump([s * 0.29, 0.9, 0], [0.55, 1.46, 0.1], skin, s > 0 ? 1.04 : 0.94, WOOD, 'block');
        for (const [y, h] of [[0.5, 0.5], [1.34, 0.42]]) { k.lump([s * 0.29, y, 0.06], [0.39, h, 0.03], skin, 0.72, WOOD, 'block'); k.lump([s * 0.29, y, 0.08], [0.29, h - 0.12, 0.02], skin, 1.12, WOOD, 'block'); }
        for (const y of [0.3, 0.92, 1.52]) k.lump([s * 0.44, y, 0.08], [0.24, 0.05, 0.04], brass, 1.1, METAL, 'block');
        stare(k, [s * 0.29, 1.36, 0.11], 0.001, 0.13, glow, t);
        k.limb([s * 0.14, 1.52 - hot * 0.07, 0.13], [s * 0.45, 1.5 + hot * 0.07, 0.12], 0.045, ink, 1, SOIL, 'tube');
      }));
      // The knocker, shaped like a hand, hanging where the two leaves meet.
      const knock = max(0, sin(t * 3)) * 0.08 + hot * 0.14;
      k.lump([0, 1.02, 0.16], [0.19, 0.19, 0.08], brass, 1.3, METAL); ring(k, [0, 0.9 + knock * 0.4, 0.2 + knock], 0.12, 0.035, brass, 1.2, METAL, 18, PI / 2); k.lump([0, 0.78 + knock * 0.4, 0.22 + knock], [0.13, 0.1, 0.09], brass, 1, METAL);
      chain(k, [[-0.22, 0.62 - hot * 0.02, 0.1], [0, 0.58 - hot * 0.12, 0.13], [0.22, 0.62 - hot * 0.02, 0.1]], 0.036 + hot * 0.05, 0.036, ink, 1, SOIL);
    });
    return shrunk(k.parts, 0.69); },
  // A doorman with no door, holding its handle still, and saluting whoever goes by.
  porter: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, pale = '#f0ccaa', brass = '#f0c860', ink = '#14141e', red = '#c04c40', grey = '#d0d4dc';
    both(s => { k.limb([s * 0.14, 0.36, 0], [s * 0.17, 0.08, 0.02], 0.13, ink, 1.6, CLOTH, 'tube'); foot(k, s, 0.18, 0.14, 0.18, ink, t, SOIL); });
    hinge(k, [0, 0.32, 0], [hot * 0.22 + min(0, hit) * 0.26 - hurt * 0.1, sin(t * 0.45) * 0.1, 0], () => {
      for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; k.limb([cos(a) * 0.16, 0.74, sin(a) * 0.13], [cos(a) * 0.3, 0.32, sin(a) * 0.24], [0.2, 0.12], skin, 0.9 + (i % 2) * 0.12, CLOTH); }
      k.lump([0, 0.72, 0], [0.54, 0.58, 0.4], skin, 1.04, CLOTH); ring(k, [0, 0.54, 0], 0.27, 0.028, red, 1.1, CLOTH, 20, 0);
      for (const y of [0.86, 0.72, 0.6]) both(s => k.lump([s * 0.09, y, 0.21], [0.06, 0.06, 0.04], brass, 1.3, METAL));
      both(s => ring(k, [s * 0.3, 0.94, 0], 0.07, 0.035, brass, 1.2, METAL, 10, 0));
      k.lump([0, 1.15, 0.04], [0.36, 0.36, 0.34], pale, 1, SOIL); stare(k, [0, 1.19, 0.19], 0.075, 0.07, glow, t);
      both(s => k.limb([s * 0.02, 1.08, 0.22], [s * 0.21, 1.04 - hot * 0.02, 0.18], [0.11, 0.04], grey, 1.1, SNOW, 'cone'));
      k.limb([0, 1.28, 0.02], [0, 1.46, 0.02], 0.34, skin, 0.86, CLOTH, 'tube'); ring(k, [0, 1.3, 0.02], 0.18, 0.028, brass, 1.2, METAL, 16, 0); k.lump([0, 1.29, 0.17], [0.34, 0.05, 0.2], ink, 1.8, METAL); k.lump([0, 1.4, 0.2], [0.09, 0.09, 0.04], brass, 1.4, METAL);
      // The handle of the door that is not there, and the salute.
      const lift = hot * 0.34 - min(0, hit) * 0.26;
      chain(k, [[0.28, 0.9, 0], [0.5, 0.68 + lift, 0.16], [0.46, 0.72 + lift, 0.38 + hot * 0.14]], 0.1, 0.065, skin, 1.1, CLOTH);
      k.limb([0.46, 0.72 + lift, 0.38 + hot * 0.14], [0.6, 0.72 + lift, 0.44 + hot * 0.16], 0.05, brass, 1.2, METAL, 'tube'); k.lump([0.65, 0.72 + lift, 0.45 + hot * 0.17], [0.17, 0.17, 0.15], brass, 1.3, METAL); k.lump([0.46, 0.72 + lift, 0.38 + hot * 0.14], [0.13, 0.13, 0.12], '#fcf8f0', 1, SNOW);
      chain(k, [[-0.28, 0.9, 0], [-0.54, 0.94, 0.1], [-0.3, 1.22 + sin(t * 1.4) * 0.02, 0.22]], 0.1, 0.065, skin, 1.1, CLOTH); k.lump([-0.28, 1.24 + sin(t * 1.4) * 0.02, 0.23], [0.13, 0.11, 0.12], '#fcf8f0', 1, SNOW);
    });
    return shrunk(k.parts, 0.9); },
  // The great draught, wearing every shirt and stocking of the county.
  bigdraught: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, sky = '#a8cce8', ink = '#1c3048', washing = ['#d8604c', '#4a80c0', '#f0b848', '#78a870', '#fcf8ee', '#b880c0'];
    for (let i = 0; i < 9; i++) { const r = 0.14 + i * 0.075 + sin(t * 3 + i) * 0.02; ring(k, [sin(t * 2 + i * 0.7) * 0.07, 0.06 + i * 0.13, cos(t * 2 + i * 0.7) * 0.05], r, 0.035 + i * 0.004, i % 2 ? sky : skin, 1.04, SNOW, 14 + i * 2, 0); }
    hinge(k, [0, 0.4, 0], [hot * 0.2 + min(0, hit) * 0.22 - hurt * 0.08, sin(t * 0.3) * 0.08, sin(t * 1.4) * 0.04 + hurt * 0.1], () => {
      k.lump([0, 0.98, 0], [0.86, 0.7, 0.7], skin, 1.02, SNOW); k.lump([0, 1.26, -0.04], [0.62, 0.5, 0.52], skin, 1.1, SNOW); both(s => k.lump([s * 0.34, 0.84, 0.22], [0.34, 0.28, 0.28], skin, 0.96, SNOW));
      stare(k, [0, 1.13, 0.35], 0.16, 0.13, glow, t); both(s => k.limb([s * 0.06, 1.23 - hot * 0.04, 0.37], [s * 0.3, 1.33 + hot * 0.04, 0.3], 0.042, ink, 1, SOIL, 'tube'));
      ring(k, [0, 0.89, 0.37], 0.08 + hot * 0.07, 0.032, ink, 1, SOIL, 16, PI / 2); k.lump([0, 0.89, 0.34], [0.14 + hot * 0.12, 0.14 + hot * 0.12, 0.05], ink, 1.2, SOIL);
      if (hot > 0.25) for (let i = 1; i < 4; i++) ring(k, [0, 0.89, 0.37 + i * 0.17], 0.09 + i * 0.07, 0.02, sky, 1.2, SNOW, 12 + i * 3, PI / 2);
    });
    // Everything it has taken off the lines, going round and round.
    for (let i = 0; i < 11; i++) { const a = t * 1.3 + i / 11 * PI * 2, r = 0.66 + (i % 3) * 0.11, y = 0.26 + (i % 5) * 0.23 + sin(t * 2.4 + i) * 0.05, c = washing[i % 6], at = [cos(a) * r, y, sin(a) * r * 0.72];
      if (i % 3 === 0) { k.lump(at, [0.22, 0.24, 0.05], c, 1, CLOTH, 'block'); for (const s of [-1, 1]) k.lump([at[0] + s * 0.14, y + 0.07, at[2]], [0.11, 0.09, 0.04], c, 1.08, CLOTH, 'block'); }
      else if (i % 3 === 1) { k.lump(at, [0.08, 0.2, 0.06], c, 1, CLOTH, 'block'); k.lump([at[0] + 0.05, y - 0.11, at[2]], [0.16, 0.08, 0.06], c, 0.9, CLOTH, 'block'); }
      else k.lump(at, [0.3, 0.14, 0.05], c, 1.05, SNOW, 'block'); }
    return shrunk(k.parts, 0.86); },
  // Five years with one ear to an open door: it has grown to the size of a hand.
  lookout: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, pale = '#ecc4a0', wool = '#3c6488', tin = '#c8ccd4', ink = '#20140e', flame = '#ffd060', grey = '#d8d8dc';
    both(s => { k.limb([s * 0.14, 0.34, 0], [s * 0.2, 0.08, 0.03], 0.12, ink, 1.6, CLOTH, 'tube'); foot(k, s, 0.21, 0.17, 0.19, '#6a4830', t, SOIL); });
    hinge(k, [0, 0.3, 0], [0.16 + hot * 0.24 + min(0, hit) * 0.24 - hurt * 0.1, sin(t * 0.3) * 0.1, -0.08 + sin(t * 0.7) * 0.02], () => {
      k.lump([0, 0.6, 0], [0.6, 0.66, 0.46], skin, 1, CLOTH); k.lump([0, 0.46, 0.02], [0.68, 0.34, 0.52], skin, 0.86, CLOTH);
      ring(k, [0, 0.88, 0.02], 0.2, 0.07, wool, 1.1, CLOTH, 16, 0); chain(k, [[0.1, 0.88, 0.2], [0.18, 0.66, 0.27], [0.2 + sin(t * 1.6) * 0.04, 0.38, 0.3]], 0.11, 0.08, wool, 1.14, CLOTH);
      k.lump([0, 1.05, 0.07], [0.36, 0.34, 0.34], pale, 1, SOIL); stare(k, [-0.02, 1.08, 0.22], 0.07, 0.065, glow, t);
      both(s => k.limb([s * 0.02, 1.16, 0.23], [s * 0.15, 1.15 + hot * 0.03, 0.2], 0.026, grey, 1.1, SOIL, 'tube')); k.limb([-0.09, 0.96, 0.23], [0.09, 0.96 - hot * 0.02, 0.23], 0.028 + hot * 0.04, ink, 1, SOIL, 'tube');
      // The listening ear, out to one side.
      k.lump([-0.27, 1.08, 0.08], [0.16, 0.32, 0.11], pale, 0.96, SOIL); k.lump([-0.3, 1.08, 0.13], [0.07, 0.18, 0.05], '#c8806c', 1, SOIL);
      chain(k, [[0.02, 1.2, 0.02], [0.18, 1.36, -0.02], [0.38, 1.22 + sin(t * 1.2) * 0.03, -0.04]], 0.24, 0.09, wool, 0.9, CLOTH); k.lump([0.42, 1.18 + sin(t * 1.2) * 0.03, -0.04], [0.11, 0.11, 0.1], grey, 1.1, SNOW);
      chain(k, [[-0.28, 0.8, 0], [-0.52, 0.82, 0.14], [-0.4, 1.0, 0.2]], 0.085, 0.06, skin, 1.12, CLOTH);
      // The tin hand with its candle, that has not gone out once.
      const lift = hot * 0.3 - min(0, hit) * 0.24; chain(k, [[0.28, 0.8, 0], [0.52, 0.62 + lift, 0.18], [0.54, 0.66 + lift, 0.42 + hot * 0.2]], 0.085, 0.06, skin, 1.12, CLOTH);
      k.lump([0.54, 0.68 + lift, 0.44 + hot * 0.2], [0.22, 0.09, 0.2], tin, 1, METAL); k.limb([0.54, 0.72 + lift, 0.44 + hot * 0.2], [0.54, 0.92 + lift, 0.44 + hot * 0.2], 0.075, '#fcf4e0', 1, SNOW, 'tube');
      k.fire([0.54, 0.92 + lift, 0.44 + hot * 0.2], [0.13 + hot * 0.14, 0.2 + hot * 0.24, 0.13 + hot * 0.14], flame, 1.2, 0.08);
    });
    return shrunk(k.parts, 0.9); },
  // One single slam, as big as a barn, that has never been allowed to finish.
  bang: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, deep = '#8a3428', gold = '#ffd060', pale = '#fff0d0', ink = '#24100c', wood = '#a46c3c';
    ring(k, [0, 0.04, 0], 0.52, 0.04, deep, 1.2, METAL, 30, 0);
    for (let i = 0; i < 3; i++) { const f = (t * 0.7 + i / 3) % 1; ring(k, [0, 0.96, -0.2], 0.52 + f * 0.38, 0.05 * (1 - f) + 0.008, f < 0.5 ? gold : pale, 1.15, METAL, 36, PI / 2); }
    const shake = sin(t * 13) * 0.016 * (1 + hot * 3);
    hinge(k, [0, 0.1, 0], [hot * 0.2 + min(0, hit) * 0.24 - hurt * 0.1, sin(t * 0.4) * 0.07, shake + hurt * 0.12], () => {
      const y = 0.96;
      for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2, r = 0.62 + (i % 2) * 0.2 + sin(t * 6 + i * 2) * 0.04 + hot * 0.14; k.limb([cos(a) * 0.3, y + sin(a) * 0.3, -0.02], [cos(a) * r, y + sin(a) * r * 0.94, -0.06], [i % 2 ? 0.2 : 0.3, 0.16], i % 2 ? gold : skin, 1.05, METAL, 'cone'); }
      k.lump([shake, y, 0], [0.94, 0.92, 0.66], skin, 1, METAL); k.lump([shake, y + 0.04, 0.12], [0.7, 0.66, 0.46], skin, 1.14, METAL);
      stare(k, [0, y + 0.14, 0.36], 0.17, 0.15, glow, t); both(s => k.limb([s * 0.05, y + 0.22 - hot * 0.03, 0.4], [s * 0.34, y + 0.38 + hot * 0.04, 0.3], 0.065, ink, 1, SOIL, 'tube'));
      k.lump([0, y - 0.16, 0.34], [0.42 + hot * 0.1, 0.24 + hot * 0.14, 0.12], ink, 1, SOIL);
      for (let i = -2; i <= 2; i++) k.limb([i * 0.075, y - 0.06 + hot * 0.07, 0.4], [i * 0.075, y - 0.12 + hot * 0.07, 0.42], [0.06, 0.03], pale, 1.2, SNOW, 'cone');
      // Splinters of the door frame, thrown up and never come down.
      for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + t * 0.5, c = [cos(a) * 0.86, y + 0.1 + sin(a * 2) * 0.3, sin(a) * 0.4]; k.limb(c, [c[0] + cos(a * 3) * 0.14, c[1] + 0.14, c[2]], [0.07, 0.03], wood, 1.1, WOOD, 'block'); }
    });
    return shrunk(k.parts, 0.69); },
  // --- The country where nothing is rubbed out --------------------------------------
  // A scribble that climbed out of a copybook and runs about on its own loops.
  scrawl: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, chalk = '#f4f4ee', ink = '#141c30', red = '#d85040';
    const step = sin(t * 5) * 0.12;
    both(s => { chain(k, [[s * 0.18, 0.4, 0], [s * 0.3, 0.2, s * step * 0.6], [s * 0.22, 0.05, s * step]], 0.045, 0.04, ink, 1.4, CLOTH); chain(k, [[s * 0.22, 0.05, s * step], [s * 0.38, 0.05, 0.08 + s * step]], 0.04, 0.03, ink, 1.4, CLOTH); });
    hinge(k, [0, 0.4, 0], [hot * 0.36 + min(0, hit) * 0.3 - hurt * 0.14, sin(t * 0.9) * 0.3, sin(t * 2.4) * 0.1], () => {
      // Loop over loop, each at its own slant, as a pen goes when it is bored.
      for (let i = 0; i < 7; i++) { const a = i * 0.9 + sin(t * 2 + i) * 0.14, r = 0.26 + (i % 3) * 0.07 + hot * 0.04; ring(k, [sin(i * 2.4) * 0.07, 0.82 + cos(i * 1.7) * 0.09, cos(i * 3.1) * 0.05], r, 0.026, i % 3 === 2 ? chalk : skin, 1.1, i % 3 === 2 ? SNOW : CLOTH, 18, a); }
      k.lump([0, 0.84, 0.04], [0.44, 0.36, 0.3], skin, 0.72, CLOTH);
      stare(k, [0, 0.9, 0.24], 0.13, 0.12, glow, t); both(s => k.limb([s * 0.04, 1.03 - hot * 0.06, 0.28], [s * 0.26, 1.05 + hot * 0.05, 0.24], 0.04, ink, 1, SOIL, 'tube'));
      k.limb([-0.14, 0.72, 0.28], [0, 0.66 - hot * 0.08, 0.3], 0.035 + hot * 0.04, chalk, 1.2, SNOW, 'tube'); k.limb([0, 0.66 - hot * 0.08, 0.3], [0.14, 0.74, 0.28], 0.035 + hot * 0.04, chalk, 1.2, SNOW, 'tube');
      // Its own tail, not finished, and the red correction somebody made.
      chain(k, [[0.28, 0.66, -0.1], [0.56, 0.52, -0.12], [0.72, 0.74 + sin(t * 4) * 0.08, -0.1], [0.56, 0.92, -0.14], [0.84, 1.04 + sin(t * 4 + 1) * 0.08, -0.1]], 0.04, 0.02, skin, 1.2, CLOTH);
      k.limb([-0.3, 1.14, 0.16], [0.02, 1.36 + hot * 0.04, 0.16], 0.042, red, 1.2, CLOTH, 'tube'); k.limb([0.02, 1.14, 0.16], [-0.3, 1.36 + hot * 0.04, 0.16], 0.042, red, 1.2, CLOTH, 'tube');
    });
    return shrunk(k.parts, 0.9); },
  // Jam, three years old, that has had time to develop a character.
  stainling: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, cloth = '#f4efe2', dark = '#5c1c30', ink = '#2c0c18', shine = '#ffd0dc';
    k.lump([0, 0.03, 0], [1.3, 0.05, 0.96], cloth, 1, SNOW);
    for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2, r = 0.44 + (i % 3) * 0.1 + sin(t * 1.3 + i) * 0.02; k.lump([cos(a) * r, 0.07, sin(a) * r * 0.74], [0.24 - (i % 3) * 0.04, 0.06, 0.2], skin, 0.86, SOIL); }
    const breathe = sin(t * 1.8) * 0.03;
    hinge(k, [0, 0.1, 0], [hot * 0.3 + min(0, hit) * 0.28 - hurt * 0.12, sin(t * 0.7) * 0.2, sin(t * 1.4) * 0.05 + hurt * 0.1], () => {
      k.lump([0, 0.34, 0], [0.92 + breathe, 0.56, 0.7], skin, 0.9, SOIL); k.lump([0, 0.68, 0], [0.66 - breathe, 0.56, 0.52], skin, 1, SOIL); k.lump([0, 0.98 + breathe, 0], [0.42, 0.4, 0.38], skin, 1.08, SOIL);
      k.limb([0, 1.12, 0], [sin(t * 2) * 0.08, 1.38 + hot * 0.06, 0], [0.17, 0.05], skin, 1.12, SOIL); k.lump([sin(t * 2) * 0.09, 1.42 + hot * 0.06, 0], [0.11, 0.13, 0.11], skin, 1.2, CRYSTAL);
      stare(k, [0, 0.82, 0.27], 0.13, 0.12, glow, t); both(s => k.limb([s * 0.03, 0.91 - hot * 0.05, 0.31], [s * 0.25, 0.97 + hot * 0.04, 0.27], 0.05, ink, 1, SOIL, 'tube'));
      k.lump([0, 0.6, 0.3], [0.24 + hot * 0.16, 0.07 + hot * 0.16, 0.08], ink, 1, SOIL);
      k.lump([-0.18, 1.04, 0.14], [0.08, 0.13, 0.05], shine, 1.2, EMISSIVE);
      both(s => { const reach = hot * 0.3, e = [s * (0.66 - reach * 0.4), 0.46 + hot * 0.34 + sin(t * 2 + s) * 0.05, 0.14 + reach]; chain(k, [[s * 0.36, 0.56, 0], [s * 0.54, 0.6, 0.06], e], 0.1, 0.06, skin, 1, SOIL); k.lump(e, [0.17, 0.15, 0.15], skin, 1.1, SOIL); k.limb(e, [e[0], e[1] - 0.2 - sin(t * 3 + s) * 0.04, e[2]], [0.06, 0.02], dark, 1.3, CRYSTAL, 'cone'); });
    });
    return shrunk(k.parts, 0.92); },
  // Small, bent, and holding a sentence said one Tuesday in March.
  grudge: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, deep = '#40345c', paper = '#f4ecd4', ink = '#1c1428', boot = '#54382c';
    both(s => k.lump([s * 0.2, 0.07, 0.1], [0.22, 0.14, 0.34], boot, 1, SOIL));
    hinge(k, [0, 0.14, 0], [0.14 + hot * 0.28 + min(0, hit) * 0.26 - hurt * 0.14, sin(t * 0.5) * 0.24, sin(t * 1.1) * 0.03 + hurt * 0.08], () => {
      k.lump([0, 0.42, -0.04], [0.82, 0.66, 0.66], deep, 1.1, CLOTH); k.lump([0, 0.72, -0.16], [0.72, 0.6, 0.56], skin, 0.9, CLOTH); k.lump([0, 0.94, -0.22], [0.5, 0.36, 0.42], skin, 1, CLOTH);
      k.lump([0, 1.02, 0.1], [0.48, 0.44, 0.44], skin, 1.12, SOIL); k.limb([0, 1.2, -0.06], [0, 1.4, -0.34], [0.3, 0.05], deep, 1.3, CLOTH);
      stare(k, [0, 1.04, 0.31], 0.1, 0.09, glow, t); both(s => k.limb([s * 0.02, 1.09 - hot * 0.04, 0.35], [s * 0.21, 1.18 + hot * 0.05, 0.3], 0.055, deep, 0.8, SOIL, 'tube'));
      k.limb([-0.11, 0.87, 0.31], [0, 0.91 + hot * 0.04, 0.34], 0.03, ink, 1, SOIL, 'tube'); k.limb([0, 0.91 + hot * 0.04, 0.34], [0.11, 0.87, 0.31], 0.03, ink, 1, SOIL, 'tube');
      // The paper, held tight, and lifted to be read out when the time comes.
      const up = hot * 0.34;
      k.lump([0, 0.56 + up, 0.36], [0.5, 0.42, 0.05], paper, 1.04, SNOW, 'block'); for (let i = 0; i < 4; i++) k.lump([-0.03 + (i % 2) * 0.06, 0.7 - i * 0.08 + up, 0.4], [0.34 - (i % 3) * 0.06, 0.025, 0.02], ink, 1.3, SOIL, 'block');
      both(s => { chain(k, [[s * 0.38, 0.74, -0.06], [s * 0.48, 0.52 + up * 0.5, 0.18], [s * 0.26, 0.5 + up, 0.4]], 0.08, 0.055, skin, 0.86, CLOTH); k.lump([s * 0.26, 0.5 + up, 0.42], [0.12, 0.13, 0.09], paper, 0.8, SOIL); });
    });
    return shrunk(k.parts, 0.92); },
  // A tune nobody can get rid of. In the end it grew legs.
  earworm: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, band = '#8c5020', note = '#fff0c0', ink = '#2c1808', pink = '#f08c70';
    for (let i = 5; i >= 1; i--) { const x = -i * 0.17 + 0.34, z = -i * 0.13 + 0.2, y = 0.26 + sin(t * 3 - i * 1.1) * 0.05;
      k.lump([x, y, z], [0.42 - i * 0.035, 0.4 - i * 0.035, 0.36], i % 2 ? skin : band, 1.04, SOIL); both(s => k.limb([x + s * 0.11, y - 0.12, z], [x + s * 0.17, 0.03, z + 0.04], 0.04, ink, 1.3, CLOTH, 'tube')); }
    hinge(k, [0.26, 0.3, 0.16], [hot * 0.4 + min(0, hit) * 0.3 - hurt * 0.14, sin(t * 0.8) * 0.3, sin(t * 3) * 0.09], () => {
      k.lump([0.28, 0.52, 0.22], [0.42, 0.46, 0.38], band, 1.1, SOIL); k.lump([0.28, 0.86, 0.24], [0.56, 0.52, 0.48], skin, 1.1, SOIL);
      stare(k, [0.28, 0.93, 0.47], 0.12, 0.11, glow, t);
      k.lump([0.28, 0.73, 0.47], [0.16 + hot * 0.14, 0.11 + hot * 0.18, 0.08], ink, 1, SOIL); both(s => k.lump([0.28 + s * 0.2, 0.8, 0.43], [0.11, 0.07, 0.04], pink, 1.1, SOIL));
      both(s => { const tip = [0.28 + s * 0.3, 1.3 + sin(t * 4 + s) * 0.04, 0.16]; chain(k, [[0.28 + s * 0.12, 1.08, 0.22], [0.28 + s * 0.2, 1.24, 0.2], tip], 0.032, 0.03, ink, 1.2, CLOTH); k.lump(tip, [0.13, 0.13, 0.11], note, 1.1, EMISSIVE); });
    });
    // The notes that go round it, the same four, over and over.
    for (let i = 0; i < 4; i++) { const a = t * 1.4 + i * PI / 2, c = [cos(a) * 0.78, 0.9 + sin(t * 2 + i) * 0.14, sin(a) * 0.5];
      k.lump(c, [0.14 + hot * 0.05, 0.1, 0.09], note, 1.05, EMISSIVE); k.limb([c[0] + 0.06, c[1], c[2]], [c[0] + 0.06, c[1] + 0.26, c[2]], 0.022, note, 1, EMISSIVE, 'tube'); k.limb([c[0] + 0.06, c[1] + 0.26, c[2]], [c[0] + 0.17, c[1] + 0.18, c[2]], 0.035, note, 1, EMISSIVE, 'tube'); }
    return shrunk(k.parts, 0.88); },
  // A slate as tall as a barn, with everything said for four years written on it, twice over.
  greatslate: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, frame = '#b4804c', chalk = '#f4f6f0', blue = '#a8d0f4', rose = '#f4b0b0', ink = '#101820', board = '#243438';
    both(s => { k.limb([s * 0.6, 0.34, -0.02], [s * 0.72, 0.04, 0.1], 0.13, frame, 0.8, WOOD, 'tube'); k.lump([s * 0.74, 0.05, 0.16], [0.3, 0.1, 0.4], frame, 0.9, WOOD); });
    hinge(k, [0, 0.34, 0], [hot * 0.24 + min(0, hit) * 0.14 - hurt * 0.08, sin(t * 0.3) * 0.08, sin(t * 0.7) * 0.02 + hurt * 0.05], () => {
      k.lump([0, 1.06, -0.04], [1.64, 1.46, 0.1], skin, 0.9, STONE, 'block'); k.lump([0, 1.06, 0.02], [1.48, 1.3, 0.04], board, 1, STONE, 'block');
      both(s => k.lump([s * 0.8, 1.06, 0], [0.14, 1.56, 0.16], frame, 1.04, WOOD, 'block')); for (const y of [0.34, 1.8]) k.lump([0, y, 0], [1.74, 0.13, 0.18], frame, y > 1 ? 1.1 : 0.94, WOOD, 'block');
      // Line upon line, and over the lines, more lines.
      for (let r = 0; r < 9; r++) for (let i = 0; i < 4; i++) { const w = 0.14 + ((r * 7 + i * 5) % 4) * 0.045, x = -0.5 + i * 0.34 + ((r * 3 + i) % 3) * 0.04; if (r > 1 && r < 7 && i > 0 && i < 3) continue; k.lump([x, 0.52 + r * 0.14, 0.055], [w, 0.028, 0.012], (r + i) % 5 === 0 ? blue : (r + i) % 7 === 0 ? rose : chalk, 0.92, SNOW, 'block'); }
      for (let i = 0; i < 5; i++) k.limb([0.3 + i * 0.075, 0.5, 0.075], [0.3 + i * 0.075, 0.72, 0.075], 0.022, chalk, 1.1, SNOW, 'tube'); k.limb([0.25, 0.54, 0.09], [0.66, 0.68, 0.09], 0.024, rose, 1.1, SNOW, 'tube');
      // A face drawn in chalk, the way a child draws somebody cross.
      both(s => { ring(k, [s * 0.3, 1.32, 0.09], 0.17, 0.035, chalk, 1.15, SNOW, 20, PI / 2); k.limb([s * 0.07, 1.5 - hot * 0.09, 0.1], [s * 0.54, 1.58 + hot * 0.07, 0.1], 0.055, chalk, 1.15, SNOW, 'tube'); });
      stare(k, [0, 1.32, 0.11], 0.3, 0.14, glow, t);
      k.limb([-0.34, 0.86, 0.1], [0, 0.98 + hot * 0.06, 0.1], 0.04 + hot * 0.05, chalk, 1.2, SNOW, 'tube'); k.limb([0, 0.98 + hot * 0.06, 0.1], [0.34, 0.86, 0.1], 0.04 + hot * 0.05, chalk, 1.2, SNOW, 'tube');
      // Two long arms of frame wood: a chalk in one hand, a sponge that does nothing in the other.
      both(s => { const e = [s * (1.14 - hot * 0.34), 0.84 + hot * 0.5 + sin(t * 1.4 + s) * 0.06, 0.1 + hot * 0.34]; chain(k, [[s * 0.84, 1.12, 0], [s * 1.1, 0.96, 0.04], e], 0.08, 0.055, frame, 0.9, WOOD);
        if (s > 0) k.limb(e, [e[0] - 0.1, e[1] + 0.3, e[2] + 0.1], 0.085, chalk, 1.2, SNOW, 'tube'); else k.lump(e, [0.3, 0.18, 0.2], '#e0b048', 1, CLOTH, 'block'); });
      // The top is full too, so it writes over the frame.
      for (let i = 0; i < 6; i++) k.lump([-0.6 + i * 0.24, 1.87 + (i % 2) * 0.03, 0.1], [0.13, 0.03, 0.02], i % 2 ? chalk : blue, 1, SNOW, 'block');
    });
    return shrunk(k.parts, 0.69); },
  // Tall, thin, a ruler under the arm, and every whisper of four years tallied on the coat.
  monitor: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, deep = '#2c3040', chalk = '#f0f2ea', pale = '#e8c4a4', iron = '#b8bcc8', ink = '#10101c';
    both(s => { k.limb([s * 0.13, 0.5, 0], [s * 0.15, 0.08, 0.02], 0.085, ink, 1.4, CLOTH, 'tube'); k.lump([s * 0.16, 0.06, 0.09], [0.18, 0.12, 0.34], deep, 0.8, SOIL); });
    hinge(k, [0, 0.46, 0], [hot * 0.3 + min(0, hit) * 0.24 - hurt * 0.1, sin(t * 0.6) * 0.3, sin(t * 1.2) * 0.025 + hurt * 0.08], () => {
      k.limb([0, 0.44, 0], [0, 1.24, 0], [0.64, 0.42], skin, 1.05, CLOTH); k.lump([0, 1.2, 0], [0.56, 0.3, 0.36], skin, 1.14, CLOTH);
      for (let g = 0; g < 6; g++) { const x = -0.18 + (g % 2) * 0.3, y = 0.98 - Math.floor(g / 2) * 0.18, z = 0.23 + Math.floor(g / 2) * 0.035; for (let i = 0; i < 4; i++) k.limb([x + i * 0.035 - 0.05, y, z], [x + i * 0.035 - 0.05, y + 0.1, z], 0.014, chalk, 1.1, SNOW, 'tube'); k.limb([x - 0.08, y + 0.02, z + 0.012], [x + 0.08, y + 0.08, z + 0.012], 0.014, chalk, 1.1, SNOW, 'tube'); }
      k.lump([0, 1.48, 0.02], [0.34, 0.38, 0.32], pale, 1, SOIL); k.lump([0, 1.67, -0.02], [0.38, 0.14, 0.36], deep, 0.8, CLOTH);
      stare(k, [0, 1.5, 0.17], 0.08, 0.065, glow, t); both(s => ring(k, [s * 0.085, 1.5, 0.2], 0.072, 0.016, iron, 1.3, METAL, 12, PI / 2));
      both(s => k.limb([s * 0.02, 1.56 - hot * 0.04, 0.19], [s * 0.17, 1.6 + hot * 0.04, 0.17], 0.028, ink, 1, SOIL, 'tube'));
      k.lump([0, 1.39, 0.17], [0.13, 0.025 + hot * 0.08, 0.03], ink, 1, SOIL, 'block');
      // One hand points, the other holds the iron ruler like a sword.
      chain(k, [[-0.3, 1.22, 0], [-0.52, 0.98, 0.1], [-0.52 + hot * 0.18, 1.06 + hot * 0.3, 0.36]], 0.07, 0.045, skin, 0.9, CLOTH);
      k.lump([-0.52 + hot * 0.18, 1.09 + hot * 0.3, 0.4], [0.1, 0.09, 0.13], pale, 1, SOIL);
      const hand = [0.52 - hot * 0.1, 0.86 + hot * 0.56, 0.2 + hot * 0.2]; chain(k, [[0.3, 1.22, 0], [0.54, 0.98, 0.04], hand], 0.07, 0.045, skin, 0.9, CLOTH); k.lump(hand, [0.11, 0.11, 0.11], pale, 1, SOIL);
      k.limb([hand[0], hand[1] - 0.3, hand[2]], [hand[0] + 0.12, hand[1] + 0.62, hand[2] + 0.04], [0.07, 0.07], iron, 1.15, METAL, 'block');
    });
    return shrunk(k.parts, 0.74); },
  // Every inkwell of the school in one puddle, which has stood up.
  bigblot: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, deep = '#1c1c50', white = '#f4f0e0', gleam = '#9ca8f4', pink = '#e8a0b0', ink = '#08081c';
    k.lump([0, 0.03, 0], [1.9, 0.06, 1.3], deep, 1.3, CRYSTAL);
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, r = 0.82 + (i % 3) * 0.13; k.lump([cos(a) * r, 0.06, sin(a) * r * 0.7], [0.2 - (i % 3) * 0.04, 0.07, 0.17], skin, 0.8, CRYSTAL); }
    const breathe = sin(t * 1.3) * 0.035;
    hinge(k, [0, 0.1, 0], [hot * 0.26 + min(0, hit) * 0.2 - hurt * 0.1, sin(t * 0.45) * 0.14, sin(t * 0.9) * 0.035 + hurt * 0.08], () => {
      k.lump([0, 0.42, 0], [1.4 + breathe, 0.74, 0.96], skin, 0.86, CRYSTAL); k.lump([0, 0.92, 0], [1.02 - breathe, 0.78, 0.78], skin, 1, CRYSTAL); k.lump([0, 1.36 + breathe, 0], [0.66, 0.56, 0.56], skin, 1.1, CRYSTAL);
      for (const [x, y, w] of [[-0.7, 0.86, 0.34], [0.68, 1.1, 0.3], [-0.42, 1.4, 0.26], [0.3, 1.62, 0.2]]) k.lump([x, y + sin(t * 1.6 + x * 5) * 0.03, -0.06], [w, w, w * 0.9], skin, 0.92, CRYSTAL);
      stare(k, [0, 1.28, 0.3], 0.2, 0.17, glow, t); both(s => k.limb([s * 0.05, 1.42 - hot * 0.08, 0.34], [s * 0.4, 1.5 + hot * 0.07, 0.28], 0.075, ink, 1, SOIL, 'tube'));
      k.lump([0, 0.94, 0.4], [0.56 + hot * 0.2, 0.14 + hot * 0.28, 0.12], ink, 1, SOIL); k.lump([0, 0.88 - hot * 0.08, 0.46], [0.24, 0.08, 0.06], pink, 0.9, SOIL);
      k.lump([-0.3, 1.5, 0.24], [0.1, 0.18, 0.06], gleam, 1.1, EMISSIVE);
      // Quills, blotting paper and somebody's homework, stuck in it for good.
      for (const [a, b] of [[[0.2, 1.5, -0.1], [0.62, 1.96, -0.2]], [[-0.16, 1.55, -0.1], [-0.4, 2.0, -0.12]], [[0.5, 1.02, -0.1], [1.02, 1.42, -0.16]]]) { k.limb(a, b, [0.04, 0.02], white, 1, SNOW, 'tube'); for (let i = 1; i < 5; i++) { const at = a.map((v, n) => v + (b[n] - v) * (0.4 + i * 0.13)); k.lump(at, [0.2 - i * 0.025, 0.07, 0.03], white, 0.9, SNOW); } }
      k.lump([0.3, 0.6, 0.47], [0.34, 0.26, 0.04], white, 0.94, SNOW, 'block'); for (let i = 0; i < 3; i++) k.lump([0.3, 0.66 - i * 0.06, 0.5], [0.22, 0.02, 0.01], ink, 1.2, SOIL, 'block');
      k.lump([-0.42, 0.46, 0.44], [0.28, 0.2, 0.04], pink, 1, SNOW, 'block');
      both(s => { const e = [s * (1.14 - hot * 0.3), 0.6 + hot * 0.6 + sin(t * 1.5 + s) * 0.06, 0.16 + hot * 0.34]; chain(k, [[s * 0.62, 0.86, 0], [s * 0.94, 0.9, 0.06], e], 0.17, 0.1, skin, 0.96, CRYSTAL); for (let i = -1; i <= 1; i++) k.limb(e, [e[0] + s * 0.14, e[1] - 0.12 + i * 0.09, e[2] + 0.08], [0.09, 0.03], deep, 1.4, CRYSTAL); });
    });
    return shrunk(k.parts, 0.66); },
  // A washing bat grown as tall as a man, which has beaten one cloth for four years.
  battledore: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, grip = '#8c5c38', pale = '#d8ac78', foam = '#f4f8fc', ink = '#24140c', blue = '#6c9cd0';
    const hop = abs(sin(t * 2.2)) * 0.06 + hot * 0.16;
    both(s => { k.limb([s * 0.14, 0.42 + hop, 0], [s * 0.2, 0.07, 0.04], 0.07, grip, 0.8, WOOD, 'tube'); k.lump([s * 0.22, 0.06, 0.1], [0.2, 0.11, 0.3], ink, 1.4, SOIL); });
    hinge(k, [0, 0.42 + hop, 0], [hot * 0.46 + min(0, hit) * 0.3 - hurt * 0.14, sin(t * 0.7) * 0.22, sin(t * 2.2) * 0.05 + hurt * 0.1], () => {
      const y = hop;
      k.limb([0, 0.42 + y, 0], [0, 0.72 + y, 0], [0.17, 0.2], grip, 1.05, WOOD, 'tube'); for (let i = 0; i < 3; i++) ring(k, [0, 0.46 + y + i * 0.08, 0], 0.1, 0.022, blue, 1.1, CLOTH, 14, 0);
      k.lump([0, 1.2 + y, 0], [0.82, 1.02, 0.2], skin, 1, WOOD, 'block'); k.lump([0, 1.72 + y, 0], [0.76, 0.2, 0.2], skin, 1.08, WOOD); k.lump([0, 0.72 + y, 0], [0.6, 0.18, 0.2], skin, 0.9, WOOD);
      for (let i = -2; i <= 2; i++) k.lump([i * 0.15, 1.2 + y, 0.105], [0.022, 0.94, 0.01], grip, 0.9, WOOD, 'block');
      stare(k, [0, 1.42 + y, 0.13], 0.17, 0.13, glow, t); both(s => k.limb([s * 0.05, 1.52 + y - hot * 0.07, 0.16], [s * 0.34, 1.6 + y + hot * 0.06, 0.14], 0.055, ink, 1, SOIL, 'tube'));
      k.lump([0, 1.12 + y, 0.12], [0.3 + hot * 0.1, 0.07 + hot * 0.16, 0.04], ink, 1, SOIL, 'block');
      // Foam that never goes down, sleeves of it.
      for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2, r = 0.34 + (i % 3) * 0.05; k.lump([cos(a) * r, 0.76 + y + sin(a) * 0.08 + sin(t * 2 + i) * 0.02, 0.1 + sin(a) * 0.08], [0.15 - (i % 3) * 0.025, 0.14, 0.13], foam, 1, SNOW); }
      both(s => { const e = [s * (0.72 - hot * 0.22), 0.94 + y + hot * 0.52 + sin(t * 2.2 + s) * 0.06, 0.12 + hot * 0.3]; chain(k, [[s * 0.42, 1.14 + y, 0], [s * 0.64, 1.02 + y, 0.06], e], 0.07, 0.05, grip, 1, WOOD); k.lump(e, [0.15, 0.14, 0.14], pale, 1.1, WOOD); });
    });
    return shrunk(k.parts, 0.73); },
  // The oldest stain in the canton: a wine ring from before the wish, sitting on a folded paper.
  oldring: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, linen = '#ece4d4', wine = '#6c2440', brown = '#a86c48', paper = '#fbf6e4', ink = '#2c0c18';
    k.lump([0, 0.03, 0], [1.7, 0.06, 1.1], linen, 1, SNOW);
    ring(k, [0, 0.08, 0.02], 0.74, 0.05, wine, 1.1, SOIL, 34, 0); ring(k, [0, 0.085, 0.02], 0.52, 0.03, brown, 1.1, SOIL, 30, 0);
    const breathe = sin(t * 1.1) * 0.025;
    hinge(k, [0, 0.1, 0], [hot * 0.24 + min(0, hit) * 0.2 - hurt * 0.1, sin(t * 0.35) * 0.18, sin(t * 0.8) * 0.04 + hurt * 0.08], () => {
      // Ring within ring, standing up like a great round window.
      ring(k, [0, 1.06, 0], 0.82 + breathe, 0.12, skin, 1, SOIL, 46, PI / 2); ring(k, [0.04, 1.04, 0.03], 0.66 - breathe, 0.06, wine, 1.2, SOIL, 40, PI / 2); ring(k, [-0.05, 1.08, -0.02], 0.94 + breathe, 0.035, brown, 1.1, SOIL, 46, PI / 2);
      k.lump([0, 1.06, -0.12], [1.28, 1.28, 0.08], linen, 0.82, SNOW);
      for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + 0.3, r = 0.96 + (i % 2) * 0.1; k.lump([cos(a) * r, 1.06 + sin(a) * r * 0.86, 0.02], [0.14 - (i % 3) * 0.025, 0.13, 0.1], i % 2 ? skin : wine, 1.1, SOIL); }
      for (let i = 0; i < 4; i++) { const x = -0.45 + i * 0.3, long = 0.18 + (i % 2) * 0.14 + sin(t * 2 + i) * 0.04; k.limb([x, 0.4 + abs(x) * 0.5, 0.04], [x, 0.4 + abs(x) * 0.5 - long, 0.04], [0.09, 0.03], skin, 1.15, CRYSTAL, 'cone'); }
      stare(k, [0, 1.3, 0.1], 0.23, 0.17, glow, t); both(s => k.limb([s * 0.07, 1.45 - hot * 0.08, 0.14], [s * 0.44, 1.56 + hot * 0.06, 0.1], 0.07, wine, 0.8, SOIL, 'tube'));
      k.lump([0, 0.98, 0.06], [0.36 + hot * 0.24, 0.08 + hot * 0.24, 0.1], ink, 1, SOIL);
      // The note it sits on, folded in two, and the arms that keep it.
      k.lump([0, 0.62, 0.16 + hot * 0.06], [0.44, 0.3, 0.05], paper, 1.1, SNOW, 'block'); k.lump([0, 0.62, 0.2 + hot * 0.06], [0.015, 0.3, 0.01], brown, 1, SOIL, 'block'); for (let i = 0; i < 3; i++) k.lump([0.1, 0.69 - i * 0.07, 0.2 + hot * 0.06], [0.15, 0.018, 0.01], ink, 1.3, SOIL, 'block');
      both(s => { const e = [s * 0.26, 0.6 + hot * 0.3 * (s > 0 ? 0 : 1), 0.22 + hot * 0.14]; chain(k, [[s * 0.82, 0.96, 0], [s * 0.74, 0.62, 0.18], e], 0.1, 0.055, skin, 0.94, SOIL); k.lump(e, [0.14, 0.13, 0.11], wine, 1.2, SOIL); });
    });
    return shrunk(k.parts, 0.64); },
  // Four mouths on one head, each with its own opinion of how you look. They all talk at once.
  fourmouths: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, deep = '#6c2430', lip = '#f08080', tooth = '#fff8ec', ink = '#240c10';
    both(s => { k.limb([s * 0.2, 0.3, 0], [s * 0.28, 0.06, 0.08], 0.09, deep, 1, CLOTH, 'tube'); k.lump([s * 0.3, 0.05, 0.14], [0.22, 0.1, 0.3], ink, 1.4, SOIL); });
    hinge(k, [0, 0.3, 0], [hot * 0.2 + min(0, hit) * 0.2 - hurt * 0.1, sin(t * 0.4) * 0.14, sin(t * 0.9) * 0.04 + hurt * 0.08], () => {
      k.lump([0, 0.86, -0.02], [1.16, 1.12, 0.94], skin, 1, CLOTH);
      stare(k, [0, 1.02, 0.44], 0.14, 0.12, glow, t);
      both(s => k.limb([s * 0.04, 1.13, 0.49], [s * 0.27, 1.19 + hot * 0.05, 0.45], 0.045, deep, 0.9, SOIL, 'tube'));
      [[0, 0.56, 0.34, 0], [0, 1.31, 0.2, 1.7], [-0.4, 0.86, 0.2, 3.1], [0.4, 0.86, 0.2, 4.4]].forEach(([x, y, w, phase], i) => {
        const open = 0.05 + max(0, sin(t * (4 + i) + phase)) * 0.07 + hot * 0.08, z = 0.47 - abs(x) * 0.28 - (i === 1 ? 0.14 : 0);
        k.lump([x, y, z], [w || 0.2, open + 0.08, 0.1], lip, 1, SOIL); k.lump([x, y, z + 0.04], [(w || 0.2) * 0.72, open, 0.07], ink, 1, SOIL);
        k.lump([x, y + open * 0.34, z + 0.07], [(w || 0.2) * 0.5, 0.035, 0.03], tooth, 1.1, SNOW, 'block'); });
      // A single curl on top, which also has something to add.
      k.limb([0, 1.4, -0.02], [0.1 + sin(t * 1.3) * 0.04, 1.62, 0.06], 0.05, deep, 1.1, CLOTH);
    });
    return shrunk(k.parts, 0.86); },
  // A tongue that got loose and drags about everywhere, keeping nothing.
  bigtongue: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, deep = '#8c2c48', pale = '#f4a8b8', ink = '#28080c', tooth = '#fff8ec';
    // The mouth it escaped from, still hanging on at the bottom.
    ring(k, [0, 0.1, -0.1], 0.42, 0.13, deep, 1.2, SOIL, 14);
    for (let i = 0; i < 6; i++) k.lump([-0.3 + i * 0.12, 0.2, 0.2 - abs(i - 2.5) * 0.05], [0.09, 0.11, 0.07], tooth, 1.1, SNOW, 'block');
    const n = 8, at = i => { const x = i / n; return [sin(x * 4 + t * 1.6) * 0.22 * x, 0.12 + x * (1.16 - hot * 0.22) - x * x * 0.14, -0.14 + sin(x * PI) * -0.2 + x * x * (0.46 + hot * 0.34 + min(0, hit) * 0.3) - hurt * x * 0.2]; };
    for (let i = 0; i < n; i++) { const w = 0.56 - i * 0.026; k.limb(at(i), at(i + 1), [w, 0.2], skin, 0.94 + (i % 2) * 0.1, SOIL, 'tube'); k.lump(at(i + 1), [w, 0.22, 0.22], skin, 1, SOIL); }
    for (let i = 1; i < n; i++) k.lump([at(i)[0], at(i)[1], at(i)[2] + 0.12], [0.035, 0.13, 0.03], deep, 1, SOIL);
    const [x, y, z] = at(n);
    k.lump([x, y + 0.08, z + 0.02], [0.46, 0.36, 0.26], skin, 1.1, SOIL);
    stare(k, [x, y + 0.14, z + 0.14], 0.1, 0.1, glow, t);
    both(s => k.limb([x + s * 0.02, y + 0.21, z + 0.18], [x + s * 0.2, y + 0.27 + hot * 0.04, z + 0.15], 0.04, ink, 1, SOIL, 'tube'));
    k.lump([x, y - 0.02, z + 0.17], [0.2, 0.05 + hot * 0.08, 0.04], ink, 1, SOIL); k.lump([x + 0.05, y - 0.09 - hot * 0.04, z + 0.18], [0.09, 0.13, 0.05], pale, 1.05, SOIL);
    return shrunk(k.parts, 0.9); },
  // A paving stone dropped into the middle of a conversation. It brought its puddle with it.
  cobble: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, water = '#60a8e0', moss = '#5c9448', ink = '#141820', foam = '#e4f4ff';
    for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; k.lump([cos(a) * (0.66 + (i % 3) * 0.07), 0.03, sin(a) * (0.48 + (i % 2) * 0.06)], [0.4, 0.06, 0.3], water, i % 2 ? 1.1 : 0.94, CRYSTAL); }
    const lift = max(0, sin(t * 1.3)) ** 6 * 0.08 + hot * 0.22;
    hinge(k, [0, 0.1, 0], [min(0, hit) * 0.18 - hurt * 0.12 + hot * 0.12, sin(t * 0.35) * 0.1, sin(t * 0.8) * 0.02 + hurt * 0.07], () => {
      k.lump([0, 0.64, 0], [1.06, 1.02, 0.8], skin, 1, STONE, 'block'); k.lump([0, 1.17, -0.02], [0.9, 0.12, 0.66], skin, 1.16, STONE, 'block');
      k.lump([-0.5, 0.94, 0.1], [0.2, 0.3, 0.5], skin, 0.82, STONE, 'block'); k.lump([0.48, 0.3, -0.06], [0.22, 0.28, 0.6], skin, 0.86, STONE, 'block');
      for (const [x, y] of [[-0.24, 1.24], [-0.1, 1.26], [0.3, 1.23]]) k.lump([x, y, 0.1], [0.22, 0.09, 0.26], moss, 1, GRASS);
      // Cracks, and under a heavy brow two small eyes.
      k.limb([0.36, 1.1, 0.41], [0.22, 0.86, 0.42], 0.02, ink, 1.6, STONE, 'tube'); k.limb([0.22, 0.86, 0.42], [0.34, 0.68, 0.42], 0.02, ink, 1.6, STONE, 'tube');
      k.lump([0, 0.86, 0.43], [0.72, 0.13, 0.1], skin, 0.7, STONE, 'block');
      stare(k, [0, 0.74, 0.43], 0.17, 0.12, glow, t);
      k.limb([-0.22, 0.42, 0.42], [0, 0.48 + hot * 0.05, 0.43], 0.04 + hot * 0.03, ink, 1.2, STONE, 'tube'); k.limb([0, 0.48 + hot * 0.05, 0.43], [0.22, 0.42, 0.42], 0.04 + hot * 0.03, ink, 1.2, STONE, 'tube');
    }, [0, lift, 0]);
    // What it splashes.
    if (hot > 0.1 || p.hurt) for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; k.lump([cos(a) * 0.82, 0.14 + (i % 3) * 0.14, sin(a) * 0.6], [0.09, 0.13, 0.09], foam, 1.1, CRYSTAL); }
    return shrunk(k.parts, 0.9); },
  // It used to stand behind the kind words. There are none left to hide behind, and it is furious.
  hindthought: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, deep = '#2c2040', paper = '#f8f0e0', wood = '#8c6038', rose = '#e87890', ink = '#140c20';
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; k.limb([cos(a) * 0.12, 0.42, sin(a) * 0.1 - 0.06], [cos(a) * 0.34 + sin(t * 1.4 + i) * 0.04, 0.04, sin(a) * 0.3 - 0.06], [0.2, 0.2], skin, 0.7 + (i % 2) * 0.12, CLOTH); }
    hinge(k, [0, 0.36, 0], [hot * 0.3 + min(0, hit) * 0.2 - hurt * 0.14, sin(t * 0.55) * 0.22, sin(t * 1.0) * 0.04], () => {
      k.lump([0, 0.62, -0.08], [0.54, 0.66, 0.44], skin, 0.95, CLOTH); k.lump([0, 1.08, 0], [0.52, 0.48, 0.46], skin, 1.12, CLOTH);
      k.limb([0, 1.28, -0.04], [-0.16, 1.52, -0.14], 0.12, skin, 0.86, CLOTH); k.limb([0.1, 1.26, -0.06], [0.3, 1.44, -0.2], 0.09, skin, 0.8, CLOTH);
      stare(k, [0, 1.1, 0.21], 0.11, 0.11, glow, t);
      both(s => k.limb([s * 0.02, 1.15 - hot * 0.02, 0.26], [s * 0.22, 1.25 + hot * 0.05, 0.2], 0.05, ink, 1, SOIL, 'tube'));
      for (let i = 0; i < 5; i++) k.lump([-0.12 + i * 0.06, 0.95 + (i % 2) * 0.035, 0.22], [0.06, 0.05, 0.03], paper, 1, SNOW, 'block');
      both(s => chain(k, [[s * 0.24, 0.8, -0.02], [s * 0.46, 0.62, 0.14], [s * 0.34, 0.74 + (s > 0 ? hot * 0.3 : 0), 0.34]], 0.09, 0.055, skin, 0.9, CLOTH));
      // In one hand, the smiling mask on its stick, which no longer covers anything.
      const drop = 0.1 + sin(t * 1.2) * 0.02;
      k.limb([0.34, 0.74 + hot * 0.3, 0.36], [0.46, 0.34 + hot * 0.3, 0.4], 0.035, wood, 1, WOOD, 'tube');
      k.lump([0.52, 0.34 - drop + hot * 0.3, 0.42], [0.34, 0.38, 0.06], paper, 1.04, SNOW); both(s => k.lump([0.52 + s * 0.08, 0.39 - drop + hot * 0.3, 0.46], [0.06, 0.035, 0.02], deep, 1, SOIL));
      k.limb([0.43, 0.3 - drop + hot * 0.3, 0.46], [0.52, 0.24 - drop + hot * 0.3, 0.47], 0.025, rose, 1, SOIL, 'tube'); k.limb([0.52, 0.24 - drop + hot * 0.3, 0.47], [0.61, 0.3 - drop + hot * 0.3, 0.46], 0.025, rose, 1, SOIL, 'tube');
    });
    return shrunk(k.parts, 0.92); },
  // A cheval glass as tall as a barn. It turns a little on its two feet, to get you better.
  psyche: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, dark = '#7c5830', glass = '#a8d8f8', shine = '#f8fcff', gold = '#f4cc60', ink = '#182438';
    both(s => { k.limb([s * 0.82, 0.06, 0.34], [s * 0.82, 0.3, 0], 0.11, dark, 1, WOOD, 'tube'); k.limb([s * 0.82, 0.06, -0.34], [s * 0.82, 0.3, 0], 0.11, dark, 0.94, WOOD, 'tube'); k.limb([s * 0.82, 0.2, 0], [s * 0.82, 1.28, 0], 0.12, skin, 1, WOOD, 'tube'); k.lump([s * 0.82, 1.36, 0], [0.2, 0.2, 0.2], gold, 1.1, METAL); });
    hinge(k, [0, 1.16, 0], [-0.06 + hot * 0.24 + min(0, hit) * 0.14 - hurt * 0.1, sin(t * 0.45) * 0.22, hurt * 0.1], () => {
      for (let i = 0; i < 22; i++) { const [a, b] = [i / 22 * TAU, (i + 1) / 22 * TAU]; k.limb([cos(a) * 0.7, 1.1 + sin(a) * 0.96, 0], [cos(b) * 0.7, 1.1 + sin(b) * 0.96, 0], 0.13, skin, i % 2 ? 1.12 : 0.96, WOOD, 'tube'); }
      for (let r = 0; r < 9; r++) { const y = 0.34 + r * 0.19, wide = 1.3 * sqrtOf(1 - ((y - 1.1) / 0.94) ** 2); k.lump([0, y, -0.02], [wide, 0.22, 0.06], glass, 0.92 + (r % 3) * 0.08, CRYSTAL, 'block'); }
      k.limb([-0.42, 0.64, 0.04], [-0.1, 1.72, 0.04], [0.09, 0.02], shine, 1.15, CRYSTAL, 'block'); k.limb([0.18, 0.5, 0.04], [0.36, 1.1, 0.04], [0.05, 0.02], shine, 1.1, CRYSTAL, 'block');
      // Whoever it looks at, as they are: a pale face in the glass, unkind about nothing.
      both(s => k.lump([s * 0.2, 1.34, 0.05], [0.26, 0.14, 0.03], ink, 1.3, CRYSTAL));
      stare(k, [0, 1.34, 0.09], 0.2, 0.1, glow, t);
      k.limb([-0.2, 0.86 - hot * 0.03, 0.06], [0.2, 0.86 + hot * 0.04, 0.06], 0.035 + hot * 0.06, ink, 1.3, CRYSTAL, 'tube');
      for (const [x, y] of [[0, 2.14], [-0.2, 2.06], [0.2, 2.06]]) k.lump([x, y, 0], [0.2, 0.2, 0.14], gold, x ? 1 : 1.14, METAL);
    });
    return shrunk(k.parts, 0.6); },
  // Two ear trumpets, an apron, and nothing she can keep to herself.
  concierge: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, apron = '#f4ecdc', pale = '#ecc4a0', hair = '#a8a4ac', brass = '#e8b44c', ink = '#24101c', slipper = '#c0485c', straw = '#e0b850';
    both(s => k.lump([s * 0.18, 0.06, 0.14], [0.22, 0.12, 0.34], slipper, 1, CLOTH));
    hinge(k, [0, 0.12, 0], [hot * 0.18 + min(0, hit) * 0.2 - hurt * 0.1, sin(t * 0.6) * 0.3, sin(t * 1.2) * 0.02], () => {
      k.limb([0, 0.1, 0], [0, 0.78, 0], [0.86, 0.66], skin, 0.9, CLOTH); k.lump([0, 0.82, 0], [0.62, 0.46, 0.5], skin, 1.05, CLOTH);
      k.lump([0, 0.5, 0.33], [0.46, 0.66, 0.08], apron, 1, CLOTH, 'block'); k.lump([0.1, 0.44, 0.39], [0.16, 0.14, 0.03], apron, 0.84, CLOTH, 'block');
      k.lump([0, 1.18, 0.04], [0.46, 0.44, 0.4], pale, 1, SOIL); k.lump([0, 1.36, -0.04], [0.5, 0.24, 0.44], hair, 1, CLOTH); k.lump([0, 1.52, -0.08], [0.24, 0.22, 0.24], hair, 1.12, CLOTH);
      stare(k, [0, 1.21, 0.23], 0.09, 0.07, glow, t);
      k.lump([0, 1.12, 0.26], [0.09, 0.13, 0.1], pale, 0.86, SOIL); k.lump([0, 1.01 - hot * 0.02, 0.23], [0.17, 0.05 + abs(sin(t * 5)) * 0.04 + hot * 0.05, 0.05], ink, 1.2, SOIL);
      both(s => { const e = [s * 0.62, 1.34 + sin(t * 0.9 + s) * 0.05, 0.06]; k.limb([s * 0.22, 1.2, 0], e, 0.07, brass, 1, METAL, 'tube'); k.lump([e[0] + s * 0.07, e[1] + 0.02, e[2]], [0.26, 0.3, 0.26], brass, 1.14, METAL); k.lump([e[0] + s * 0.14, e[1] + 0.02, e[2] + 0.1], [0.12, 0.16, 0.08], ink, 1.4, METAL); });
      both(s => chain(k, [[s * 0.3, 0.92, 0], [s * 0.54, 0.68, 0.12], [s * 0.4, 0.56 + (s > 0 ? hot * 0.4 : 0), 0.34]], 0.1, 0.06, skin, 0.96, CLOTH));
      // The broom, which does the talking when she raises it.
      k.limb([0.42, 0.16 + hot * 0.5, 0.36], [0.38, 1.04 + hot * 0.4, 0.38], 0.045, '#8c5c34', 1, WOOD, 'tube');
      for (let i = 0; i < 6; i++) k.limb([0.42, 0.22 + hot * 0.5, 0.36], [0.28 + i * 0.056, 0.02 + hot * 0.5, 0.38 + (i % 2) * 0.05], 0.04, straw, 0.94 + (i % 3) * 0.08, GRASS);
    });
    return shrunk(k.parts, 0.82); },
  // A parrot as tall as a chimney. It repeats what you said yesterday, in your own voice.
  tattler: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, belly = '#d8e058', red = '#e8484c', blue = '#4878d8', bill = '#f4b848', dark = '#54443c', white = '#fcf8ec', brick = '#a8584c', ink = '#10180c';
    k.lump([0, 0.2, -0.02], [0.8, 0.4, 0.62], brick, 1, STONE, 'block'); k.lump([0, 0.43, -0.02], [0.96, 0.09, 0.76], brick, 1.2, STONE, 'block');
    both(s => { k.lump([s * 0.2, 0.52, 0.18], [0.2, 0.12, 0.28], dark, 1, SOIL); for (let i = 0; i < 3; i++) k.limb([s * (0.14 + i * 0.06), 0.52, 0.3], [s * (0.14 + i * 0.06), 0.4, 0.4], 0.045, dark, 0.9, SOIL); });
    // The long tail hangs behind the chimney.
    for (let i = 0; i < 5; i++) k.limb([(i - 2) * 0.09, 0.72, -0.34], [(i - 2) * 0.2 + sin(t * 0.8 + i) * 0.05, 0.1, -0.66 - abs(i - 2) * 0.03], [0.13, 0.05], [blue, red, skin, red, blue][i], 0.96, CLOTH);
    hinge(k, [0, 0.56, 0], [hot * 0.3 + min(0, hit) * 0.18 - hurt * 0.12, sin(t * 0.5) * 0.18, sin(t * 0.9) * 0.05], () => {
      k.lump([0, 0.98, -0.04], [0.86, 0.96, 0.7], skin, 1, CLOTH); k.lump([0, 0.9, 0.2], [0.56, 0.72, 0.34], belly, 1.05, CLOTH);
      k.lump([0, 1.58, 0.06], [0.66, 0.6, 0.56], skin, 1.12, CLOTH);
      for (let i = 0; i < 5; i++) k.limb([(i - 2) * 0.07, 1.82, 0], [(i - 2) * 0.2 + sin(t * 2 + i) * 0.04, 2.2 - abs(i - 2) * 0.09 + hot * 0.14, -0.12], [0.1, 0.05], i % 2 ? bill : red, 1, CLOTH);
      both(s => { k.lump([s * 0.19, 1.66, 0.28], [0.25, 0.27, 0.12], white, 1, SNOW); k.lump([s * 0.19, 1.66, 0.35], [0.12, 0.13, 0.05], glow, 1.1, EMISSIVE); k.lump([s * 0.19 + sin(t * 0.7) * 0.015, 1.66, 0.38], [0.05, 0.07, 0.03], ink, 1, CRYSTAL); });
      // The beak, never quite shut.
      const gape = 0.04 + max(0, sin(t * 4.2)) * 0.06 + hot * 0.16 - min(0, hit) * 0.06;
      k.limb([0, 1.6, 0.32], [0, 1.52, 0.6], [0.3, 0.2], bill, 1.05, STONE, 'tube'); k.limb([0, 1.52, 0.6], [0, 1.3, 0.62], [0.2, 0.12], bill, 1.12, STONE);
      k.limb([0, 1.38 - gape, 0.3], [0, 1.32 - gape, 0.5], [0.22, 0.09], dark, 1.1, STONE);
      // Wings, lifted when it has a really good one to tell.
      both(s => { const tip = [s * (0.92 + hot * 0.22), 0.62 + hot * 0.8 + sin(t * 1.6) * 0.04, -0.04]; chain(k, [[s * 0.4, 1.2, -0.02], [s * 0.72, 1.0 + hot * 0.44, 0.04], tip], 0.24, 0.1, skin, 0.84, CLOTH);
        for (let i = 0; i < 4; i++) k.limb([s * (0.5 + i * 0.12), 1.08 - i * 0.1 + hot * (0.2 + i * 0.16), 0.02], [s * (0.66 + i * 0.14), 0.62 - i * 0.06 + hot * (0.3 + i * 0.18), 0.06], [0.11, 0.04], i % 2 ? blue : red, 1, CLOTH); });
    });
    return shrunk(k.parts, 0.6); },
  // A precision balance the height of a man. It weighs every word, and then says it anyway.
  truthscale: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, dark = '#7c5c28', pale = '#f8ecc4', stone = '#94908c', red = '#c8404c', ink = '#201408';
    k.lump([0, 0.09, 0], [0.94, 0.18, 0.62], stone, 1, STONE, 'block'); k.lump([0, 0.22, 0], [0.62, 0.12, 0.44], dark, 1, METAL, 'block');
    k.limb([0, 0.24, 0], [0, 1.42, 0], 0.17, skin, 1, METAL, 'tube');
    k.lump([0, 0.92, 0.08], [0.52, 0.52, 0.16], pale, 1, METAL); ring(k, [0, 0.92, 0.16], 0.27, 0.05, dark, 1.1, METAL, 16, PI / 2);
    stare(k, [0, 0.99, 0.17], 0.09, 0.08, glow, t);
    k.limb([-0.11, 0.8, 0.19], [0.11, 0.8 + hot * 0.03, 0.19], 0.028 + hot * 0.04, ink, 1.2, METAL, 'tube');
    // The beam leans toward whatever weighs more, and what weighs more is always the truth.
    const lean = sin(t * 1.7) * 0.11 + hot * 0.3 - min(0, hit) * 0.3 + hurt * 0.26;
    const end = s => [s * 0.82 * cos(lean), 1.46 + s * 0.82 * sin(lean), 0];
    k.limb(end(-1), end(1), 0.09, skin, 1.14, METAL, 'tube'); k.lump([0, 1.46, 0], [0.22, 0.22, 0.2], dark, 1.1, METAL);
    k.limb([0, 1.48, 0.1], [-sin(lean) * 0.34, 1.48 + cos(lean) * 0.34, 0.1], [0.05, 0.03], red, 1.1, METAL);
    both(s => { const [x, y] = end(s), low = y - 0.56; for (const dx of [-0.19, 0.19]) k.limb([x, y, 0], [x + dx, low, 0], 0.018, dark, 1.3, METAL, 'tube');
      k.lump([x, low - 0.02, 0], [0.5, 0.09, 0.42], skin, 0.94, METAL);
      if (s < 0) k.lump([x, low + 0.1, 0], [0.22, 0.18, 0.2], stone, 0.9, STONE, 'block'); else { k.lump([x, low + 0.08, 0], [0.24, 0.13, 0.06], pale, 1.1, SNOW, 'block'); k.lump([x, low + 0.08, 0.04], [0.16, 0.025, 0.01], ink, 1, SOIL, 'block'); } });
    return shrunk(k.parts, 0.74); },
  // The biggest truth in the county, which nobody could ever swallow. It sits on a blank page.
  bigpill: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, rose = '#f0a8b4', page = '#fbf8ee', seam = '#b89890', shine = '#ffffff', ink = '#2c1418', almond = '#c89060';
    k.lump([0.06, 0.02, 0.06], [1.9, 0.04, 1.5], page, 1.05, SNOW, 'block'); for (let i = 0; i < 3; i++) k.lump([-0.5 + i * 0.26, 0.05, 0.72], [0.2, 0.015, 0.05], ink, 1.4, SOIL, 'block');
    const squash = sin(t * 1.3) * 0.025 + hot * 0.08 - min(0, hit) * -0.1, lift = hot * 0.2 + max(0, sin(t * 0.9)) ** 8 * 0.05;
    hinge(k, [0, 0.1, 0], [hot * 0.14 + min(0, hit) * 0.16 - hurt * 0.1, sin(t * 0.3) * 0.1, sin(t * 0.7) * 0.03 + hurt * 0.1], () => {
      k.lump([0, 0.82, 0], [1.56 + squash, 1.5 - squash, 1.14], skin, 1, SNOW); k.lump([0, 1.34, -0.04], [1.34, 0.6, 1.06], '#e0546c', 1, SNOW); k.lump([-0.34, 1.42, 0.36], [0.34, 0.24, 0.24], shine, 1.1, SNOW);
      // The seam where it will split.
      for (let i = 0; i < 9; i++) { const [a, b] = [0.3 + i * 0.28, 0.3 + (i + 1) * 0.28]; k.limb([0.14 + (i % 2) * 0.06, 0.82 - cos(a) * 0.72, sin(a) * 0.58], [0.14 + ((i + 1) % 2) * 0.06, 0.82 - cos(b) * 0.72, sin(b) * 0.58], 0.025, seam, 1, SOIL, 'tube'); }
      if (hurt) k.lump([0.16, 0.9, 0.46], [0.1, 0.64, 0.14], almond, 1, SOIL);
      both(s => { k.lump([s * 0.3, 0.94, 0.54], [0.24, 0.2, 0.08], page, 0.9, SNOW); k.limb([s * 0.06, 1.05 - hot * 0.04, 0.6], [s * 0.5, 1.17 + hot * 0.06, 0.48], 0.07, ink, 1.2, SOIL, 'tube'); });
      stare(k, [0, 0.93, 0.57], 0.3, 0.12, glow, t);
      k.limb([-0.3, 0.46, 0.55], [0, 0.56 + hot * 0.04, 0.6], 0.045 + hot * 0.05, ink, 1.2, SOIL, 'tube'); k.limb([0, 0.56 + hot * 0.04, 0.6], [0.3, 0.46, 0.55], 0.045 + hot * 0.05, ink, 1.2, SOIL, 'tube');
      both(s => k.lump([s * 0.52, 0.66, 0.42], [0.22, 0.16, 0.14], rose, 1, SNOW));
    }, [0, lift, 0]);
    return shrunk(k.parts, 0.72); },
  // A bundle of rags with two buttons that do not match. Nobody knows what it is, and neither does it.
  whatsit: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, deep = '#5c3868', patch = '#e8c070', rust = '#c86858', ink = '#1c0c24', thread = '#f4ecf8';
    both(s => { k.limb([s * 0.24, 0.3, 0], [s * 0.3 + sin(t * 1.7 + s) * 0.04, 0.06, 0.1], 0.1, deep, 1, CLOTH, 'tube'); k.lump([s * 0.32, 0.05, 0.16], [0.24, 0.11, 0.32], ink, 1.5, SOIL); });
    hinge(k, [0, 0.3, 0], [hot * 0.22 + min(0, hit) * 0.18 - hurt * 0.12, sin(t * 0.5) * 0.18, sin(t * 1.7) * 0.05 + hurt * 0.1], () => {
      k.lump([0, 0.74, 0], [1.04, 0.92, 0.82], skin, 1, CLOTH); k.lump([-0.28, 0.98, 0.04], [0.56, 0.5, 0.52], skin, 1.12, CLOTH); k.lump([0.3, 0.56, 0.08], [0.6, 0.56, 0.6], skin, 0.86, CLOTH);
      k.lump([0.26, 1.0, 0.3], [0.34, 0.3, 0.1], patch, 1, CLOTH, 'block'); k.lump([-0.3, 0.5, 0.36], [0.32, 0.26, 0.08], rust, 1, CLOTH, 'block');
      for (let i = 0; i < 4; i++) k.lump([0.12 + i * 0.09, 1.16, 0.33], [0.03, 0.09, 0.02], thread, 1, CLOTH, 'block');
      // One button large and pale, one small and red.
      k.lump([-0.18, 0.86, 0.42], [0.3, 0.3, 0.08], thread, 1.1, SNOW); k.lump([-0.18, 0.86, 0.47], [0.11, 0.11, 0.04], glow, 1.2, SOIL);
      for (const [x, y] of [[-0.23, 0.9], [-0.13, 0.82]]) k.lump([x, y, 0.49], [0.04, 0.04, 0.02], ink, 1.4, SOIL);
      k.lump([0.2, 0.84, 0.43], [0.18, 0.18, 0.07], rust, 1.15, SOIL); k.lump([0.2, 0.84, 0.48], [0.08, 0.08, 0.04], glow, 1.3, SOIL);
      k.limb([-0.22, 0.6, 0.4], [0.18, 0.62 + hot * 0.12, 0.4], 0.03 + hot * 0.05, ink, 1.4, SOIL, 'tube');
      // The knot on top, with two ends that will not lie down.
      k.lump([0, 1.24, -0.02], [0.28, 0.18, 0.26], deep, 1.1, CLOTH);
      both(s => k.limb([0, 1.28, -0.02], [s * 0.2 + sin(t * 1.7 + s * 2) * 0.09, 1.5 - (s > 0 ? 0.08 : 0), 0.02], [0.1, 0.03], patch, 1, CLOTH));
    });
    return shrunk(k.parts, 0.9); },
  // Forgotten things stacked up and standing out of politeness: a boot, a pot, a mill, a hat.
  thingum: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, leather = '#6c4028', tin = '#a8b8cc', cream = '#f8eed8', wood = '#8c5c34', red = '#c04c44', ink = '#201008';
    k.lump([0.02, 0.17, 0.04], [0.54, 0.34, 0.7], leather, 1, SOIL, 'block'); k.lump([0.02, 0.06, 0.3], [0.58, 0.12, 0.34], ink, 1.6, SOIL, 'block'); k.lump([-0.04, 0.38, -0.12], [0.4, 0.22, 0.34], leather, 1.2, SOIL);
    const sway = (n) => sin(t * 1.7 + n * 1.3) * 0.035 * n + hot * 0.04 * n - hurt * 0.07 * n;
    // The pot, which looks at you.
    const x1 = sway(1);
    k.lump([x1, 0.66, 0.02], [0.72, 0.46, 0.6], skin, 1, SOIL); k.lump([x1, 0.9, 0.02], [0.44, 0.08, 0.38], skin, 1.25, SOIL, 'disc');
    k.limb([x1 + 0.3, 0.62, 0.06], [x1 + 0.6, 0.82 + hot * 0.08, 0.1], 0.07, skin, 1.1, SOIL, 'tube');
    ring(k, [x1 - 0.4, 0.66, 0], 0.16, 0.045, skin, 0.86, SOIL, 9, PI / 2);
    stare(k, [x1, 0.7, 0.33], 0.13, 0.1, glow, t);
    k.limb([x1 - 0.12, 0.54, 0.31], [x1 + 0.12, 0.54 + hot * 0.06, 0.31], 0.025 + hot * 0.04, ink, 1.4, SOIL, 'tube');
    // The coffee mill, turning its handle for nobody.
    const x2 = sway(2);
    k.lump([x2, 1.08, -0.01], [0.4, 0.32, 0.4], wood, 1, WOOD, 'block'); k.lump([x2, 1.27, -0.01], [0.32, 0.07, 0.32], tin, 1.1, METAL, 'disc');
    k.limb([x2, 1.3, 0], [x2 + cos(t * 2.1) * 0.22, 1.33, sin(t * 2.1) * 0.22], 0.03, tin, 1, METAL, 'tube'); k.lump([x2 + cos(t * 2.1) * 0.24, 1.37, sin(t * 2.1) * 0.24], [0.09, 0.09, 0.09], ink, 1.8, WOOD);
    k.lump([x2 + 0.02, 1.06, 0.22], [0.2, 0.09, 0.04], cream, 1, SNOW, 'block');
    // And on top of it all, a hat.
    const x3 = sway(3);
    k.lump([x3, 1.42, 0], [0.62, 0.05, 0.54], red, 0.9, CLOTH, 'disc'); k.lump([x3, 1.54, 0], [0.34, 0.24, 0.32], red, 1.08, CLOTH); k.lump([x3, 1.49, 0], [0.37, 0.06, 0.35], cream, 1, CLOTH, 'disc');
    return shrunk(k.parts, 0.8); },
  // A small contraption on three legs with a crank. What is it for? Something, surely.
  gadget: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, brass = '#d0a850', iron = '#54606c', red = '#cc5848', ink = '#101820', white = '#f4f8fc';
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5, step = max(0, sin(t * 2.3 + i * 2.1)) * 0.08; k.limb([cos(a) * 0.24, 0.6, sin(a) * 0.2], [cos(a) * 0.6, 0.06 + step, sin(a) * 0.5], 0.065, iron, 1, METAL, 'tube'); k.lump([cos(a) * 0.62, 0.05 + step, sin(a) * 0.52], [0.18, 0.1, 0.18], iron, 0.8, METAL); }
    hinge(k, [0, 0.62, 0], [hot * 0.2 + min(0, hit) * 0.16 - hurt * 0.1, sin(t * 0.7) * 0.25, hurt * 0.14], () => {
      k.lump([0, 0.86, 0], [0.86, 0.56, 0.66], skin, 1, METAL); for (const y of [0.68, 1.04]) k.lump([0, y, 0], [0.9, 0.08, 0.7], brass, 1, METAL, 'disc');
      k.lump([-0.06, 0.88, 0.34], [0.44, 0.44, 0.1], brass, 1.1, METAL); k.lump([-0.06, 0.88, 0.39], [0.32, 0.32, 0.08], white, 1, CRYSTAL);
      stare(k, [-0.06 + sin(t * 1.1) * 0.05, 0.88, 0.43], 0.001, 0.16, glow, t);
      for (let i = 0; i < 3; i++) k.lump([0.26, 1.0 - i * 0.12, 0.3], [0.07, 0.07, 0.04], i ? red : brass, 1.2, METAL);
      const turn = t * (1.7 + hot * 6), cx = 0.46;
      ring(k, [cx, 0.84, 0], 0.17, 0.035, brass, 1.1, METAL, 10, PI / 2);
      k.limb([cx, 0.84, 0], [cx + 0.14, 0.84 + sin(turn) * 0.2, cos(turn) * 0.2], 0.035, iron, 1.2, METAL, 'tube'); k.lump([cx + 0.18, 0.84 + sin(turn) * 0.2, cos(turn) * 0.2], [0.11, 0.11, 0.11], red, 1.1, METAL);
      k.limb([-0.14, 1.12, -0.06], [-0.22, 1.38, -0.08], 0.07, iron, 1.1, METAL, 'tube'); k.lump([-0.24, 1.44, -0.08], [0.34, 0.12, 0.3], brass, 1, METAL, 'disc');
      k.limb([0.14, 1.12, 0], [0.24, 1.32, 0.04], 0.03, iron, 1, METAL, 'tube'); k.lump([0.26, 1.36 + sin(t * 3.4) * 0.03, 0.05], [0.12, 0.12, 0.12], red, 1.2, METAL);
      if (hot > 0.1) for (let i = 0; i < 4; i++) k.lump([-0.3 + i * 0.09, 1.52 + (i % 2) * 0.08, -0.08], [0.1, 0.1, 0.08], white, 1, SNOW);
    });
    return shrunk(k.parts, 0.84); },
  // A walking sheet with a blank name tag hanging from one side. It is waiting to be written on.
  whatsername: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, shade = '#a8a0c0', tag = '#fff8e4', cord = '#c86c5c', ink = '#241c34';
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; k.lump([cos(a) * (0.42 + sin(t * 1.7 + i) * 0.04), 0.16 + sin(t * 1.7 + i * 1.3) * 0.05, sin(a) * 0.34], [0.3, 0.32, 0.26], i % 2 ? shade : skin, 1, SNOW); }
    hinge(k, [0, 0.2, 0], [hot * 0.3 + min(0, hit) * 0.18 - hurt * 0.14, sin(t * 0.55) * 0.18, sin(t * 0.9) * 0.06 + hurt * 0.08], () => {
      k.lump([0, 0.54, 0], [0.78, 0.72, 0.62], skin, 0.96, SNOW); k.lump([0, 0.94, 0.01], [0.66, 0.62, 0.54], skin, 1.06, SNOW); k.lump([0, 1.22, 0], [0.52, 0.4, 0.44], skin, 1.12, SNOW);
      for (let i = -1; i < 2; i++) k.limb([i * 0.22, 0.24, 0.3], [i * 0.14, 0.96, 0.27], 0.04, shade, 1, SNOW, 'tube');
      stare(k, [0, 1.12, 0.22], 0.14, 0.11, glow, t);
      k.lump([0, 0.9, 0.29], [0.12, 0.1 + hot * 0.14, 0.04], ink, 1.3, SOIL);
      both(s => k.limb([s * 0.34, 0.86, 0], [s * 0.62, 0.66 + hot * 0.34 + sin(t * 1.7 + s) * 0.05, 0.12], [0.2, 0.1], skin, 0.92, SNOW));
      // The tag, on its red cord.
      const sway = sin(t * 2.0) * 0.07;
      k.limb([0.22, 1.28, 0.1], [0.52 + sway, 1.06, 0.2], 0.018, cord, 1, CLOTH, 'tube');
      k.lump([0.56 + sway * 1.2, 0.93, 0.22], [0.3, 0.24, 0.04], tag, 1, SNOW, 'block'); k.lump([0.47 + sway * 1.2, 1.01, 0.25], [0.05, 0.05, 0.02], cord, 1, METAL);
      for (let i = 0; i < 2; i++) k.lump([0.58 + sway * 1.2, 0.91 - i * 0.07, 0.25], [0.2, 0.012, 0.01], shade, 1, SOIL, 'block');
    });
    return shrunk(k.parts, 0.9); },
  // A seated giant made rather like everybody: no word said on its hill comes out right.
  nobodyknows: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, deep = '#3c2c64', mist = '#b0a0dc', tag = '#fff6dc', ink = '#140c28', gold = '#f0c868';
    both(s => { k.lump([s * 0.56, 0.22, 0.26], [0.66, 0.42, 0.74], deep, 1, CLOTH); k.lump([s * 0.62, 0.1, 0.7], [0.3, 0.2, 0.36], skin, 1.1, CLOTH); });
    hinge(k, [0, 0.36, 0], [hot * 0.2 + min(0, hit) * 0.14 - hurt * 0.1, sin(t * 0.4) * 0.16, sin(t * 0.7) * 0.03 + hurt * 0.07], () => {
      k.lump([0, 0.82, -0.1], [1.32, 1.0, 0.94], skin, 0.94, CLOTH); k.lump([0, 1.14, -0.06], [1.04, 0.62, 0.74], skin, 1.06, CLOTH);
      k.lump([0, 1.56, 0.02], [0.8, 0.66, 0.66], mist, 1, SNOW);
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + sin(t * 0.6) * 0.3; k.lump([cos(a) * 0.4, 1.58 + sin(a) * 0.34, -0.06], [0.3, 0.26, 0.24], mist, 0.86 + (i % 2) * 0.2, SNOW); }
      // Its eyes never look at the same thing twice.
      const gaze = sin(t * 0.9) * 0.07;
      both(s => { k.lump([s * 0.19, 1.62, 0.33], [0.24, 0.18, 0.08], tag, 1.05, SNOW); k.lump([s * 0.19 + gaze, 1.62 + s * gaze * 0.4, 0.38], [0.09, 0.09, 0.05], ink, 1.3, SOIL); k.lump([s * 0.19 + gaze + 0.02, 1.65, 0.41], [0.035, 0.035, 0.02], glow, 1.3, SOIL); });
      k.limb([-0.16, 1.4 - hot * 0.04, 0.33], [0.02, 1.43 + hot * 0.03, 0.35], 0.035 + hot * 0.05, ink, 1.4, SOIL, 'tube'); k.limb([0.02, 1.43 + hot * 0.03, 0.35], [0.17, 1.38, 0.33], 0.035 + hot * 0.05, ink, 1.4, SOIL, 'tube');
      // A curl of question on top.
      chain(k, [[0, 1.9, 0], [0.2, 2.1, 0.02], [0.06, 2.28, 0.02], [-0.14, 2.18 + sin(t * 1.7) * 0.05, 0.02]], 0.1, 0.06, mist, 1.1, SNOW);
      both(s => { chain(k, [[s * 0.56, 1.14, 0], [s * 0.94, 0.82, 0.14], [s * 0.78, 0.66 + (s > 0 ? hot * 0.5 : 0), 0.52]], 0.19, 0.12, skin, 1, CLOTH); k.lump([s * 0.76, 0.64 + (s > 0 ? hot * 0.52 : 0), 0.6], [0.26, 0.2, 0.24], mist, 1.1, SNOW); });
      k.lump([0, 0.94, 0.38], [0.5, 0.06, 0.04], gold, 1, METAL, 'block');
    });
    // Blank labels drifting round it, waiting.
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * 0.35; const x = cos(a) * 1.3, z = sin(a) * 0.7, y = 0.9 + (i % 3) * 0.44 + sin(t * 1.7 + i) * 0.08; k.lump([x, y, z], [0.26, 0.18, 0.03], tag, 1, SNOW, 'block'); k.lump([x, y - 0.02, z + 0.02], [0.16, 0.014, 0.01], deep, 1.4, SOIL, 'block'); }
    return shrunk(k.parts, 0.58); },
  // A stamp as tall as a man, looking for the name to stamp and never finding it.
  rubberstamp: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, wood = '#8c5830', light = '#c89058', brass = '#e0b860', red = '#d03c3c', ink = '#1c0c0c', pale = '#f8e8dc';
    const hop = max(0, sin(t * 2.0)) * 0.1 + hot * 0.24;
    // The mark it leaves on the floor.
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; k.lump([cos(a) * 0.62, 0.02, sin(a) * 0.46], [0.2, 0.03, 0.14], red, 0.86 + (i % 2) * 0.2, SOIL); }
    hinge(k, [0, 0.1, 0], [hot * 0.22 + min(0, hit) * 0.16 - hurt * 0.1, sin(t * 0.5) * 0.14, sin(t * 1.0) * 0.04 + hurt * 0.1], () => {
      k.lump([0, 0.17, 0], [1.14, 0.2, 0.84], red, 1, SOIL, 'block'); k.lump([0, 0.36, 0], [1.2, 0.22, 0.9], wood, 1, WOOD, 'block'); k.lump([0, 0.54, 0], [1.0, 0.18, 0.74], light, 1, WOOD, 'block');
      k.lump([0, 0.39, 0.46], [0.7, 0.1, 0.03], brass, 1, METAL, 'block');
      k.lump([0, 0.74, 0], [0.5, 0.26, 0.46], skin, 1, WOOD); k.limb([0, 0.82, 0], [0, 1.14, 0], 0.15, skin, 1.1, WOOD, 'tube'); k.lump([0, 0.98, 0], [0.4, 0.07, 0.36], brass, 1.1, METAL, 'disc');
      k.lump([0, 1.34, 0], [0.62, 0.52, 0.56], skin, 1.16, WOOD);
      stare(k, [0, 1.38, 0.27], 0.13, 0.11, glow, t);
      both(s => k.limb([s * 0.04, 1.47, 0.3], [s * 0.24, 1.54 + hot * 0.05, 0.23], 0.04, ink, 1.4, SOIL, 'tube'));
      k.limb([-0.12, 1.2, 0.27], [0.12, 1.2 + hot * 0.05, 0.27], 0.028 + hot * 0.04, ink, 1.4, SOIL, 'tube');
      both(s => { chain(k, [[s * 0.5, 0.5, 0], [s * 0.82, 0.68, 0.14], [s * 0.76, 0.96 + (s > 0 ? hot * 0.34 : 0), 0.3]], 0.085, 0.06, wood, 0.9, WOOD); k.lump([s * 0.75, 1.0 + (s > 0 ? hot * 0.34 : 0), 0.33], [0.2, 0.18, 0.18], pale, 1, SOIL); });
    }, [0, hop, 0]);
    return shrunk(k.parts, 0.74); },
  // Ledgers stacked into a clerk, a dry quill in one hand and a pair of round glasses.
  registrar: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, leather = '#7c3440', page = '#f8f0dc', brass = '#e0bc64', quill = '#eceef8', ink = '#101428', flesh = '#e8c8a8';
    both(s => { k.limb([s * 0.22, 0.5, 0], [s * 0.28, 0.06, 0.06], 0.11, ink, 1.8, CLOTH, 'tube'); k.lump([s * 0.3, 0.06, 0.16], [0.24, 0.12, 0.38], ink, 1.3, SOIL); });
    hinge(k, [0, 0.46, 0], [hot * 0.18 + min(0, hit) * 0.14 - hurt * 0.1, sin(t * 0.45) * 0.14, hurt * 0.1 + sin(t * 0.8) * 0.02], () => {
      const tones = [skin, leather, skin, leather, skin];
      for (let i = 0; i < 5; i++) { const y = 0.56 + i * 0.165, x = sin(i * 2.3) * 0.05 + sin(t * 1.7 + i) * 0.012 * i, w = 0.9 - i * 0.05;
        k.lump([x, y, 0], [w, 0.15, 0.56], tones[i], 1, CLOTH, 'block'); k.lump([x + 0.02, y, 0.29], [w * 0.86, 0.09, 0.02], page, 0.92 + (i % 2) * 0.1, SNOW, 'block'); }
      // The head, with its glasses and three hairs.
      const nod = sin(t * 1.1) * 0.03;
      k.lump([0, 1.54 + nod, 0.02], [0.56, 0.56, 0.5], flesh, 1, SOIL);
      both(s => { ring(k, [s * 0.14, 1.57 + nod, 0.29], 0.11, 0.022, brass, 1, METAL, 10, PI / 2); k.lump([s * 0.14, 1.57 + nod, 0.29], [0.07, 0.07, 0.04], ink, 1.2, SOIL); k.lump([s * 0.14 + 0.02, 1.59 + nod, 0.32], [0.025, 0.025, 0.02], glow, 1.3, SOIL); });
      k.limb([-0.04, 1.58 + nod, 0.3], [0.04, 1.58 + nod, 0.3], 0.016, brass, 1, METAL, 'tube');
      k.limb([-0.11, 1.38 + nod - hot * 0.02, 0.26], [0.11, 1.38 + nod - hot * 0.02, 0.26], 0.025 + hot * 0.05, ink, 1.4, SOIL, 'tube');
      for (let i = -1; i < 2; i++) k.limb([i * 0.09, 1.8 + nod, 0], [i * 0.14 + sin(t * 1.7 + i) * 0.04, 1.96 + nod, 0.02], 0.016, ink, 1.8, SOIL, 'tube');
      // One arm holds the open register, the other the quill.
      chain(k, [[-0.42, 1.14, 0], [-0.76, 0.86, 0.18], [-0.56, 0.8, 0.46]], 0.11, 0.08, skin, 0.9, CLOTH);
      both(s => k.lump([-0.5 + s * 0.15, 0.82, 0.54], [0.3, 0.04, 0.38], page, s > 0 ? 1 : 0.9, SNOW, 'block'));
      const lift = hot * 0.42;
      chain(k, [[0.42, 1.14, 0], [0.82, 0.96, 0.12], [0.74, 1.12 + lift, 0.36]], 0.11, 0.08, skin, 0.9, CLOTH);
      k.limb([0.74, 1.08 + lift, 0.42], [0.96, 1.66 + lift, 0.3], 0.022, ink, 1.6, SOIL, 'tube'); k.limb([0.84, 1.34 + lift, 0.37], [0.98, 1.72 + lift, 0.29], [0.14, 0.03], quill, 1, SNOW);
    });
    return shrunk(k.parts, 0.66); },
  // A long thin man hanging from his rope, mouth open on a sound that does not come.
  bellman: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, black = '#241c30', rope = '#d8b878', red = '#cc4c48', flesh = '#d8c0b0', brass = '#e8c060', ink = '#140c18';
    both(s => { k.limb([s * 0.14, 0.54, 0], [s * 0.2 + sin(t * 1.3 + s) * 0.03, 0.06, 0.06], 0.085, black, 1.3, CLOTH, 'tube'); k.lump([s * 0.22, 0.05, 0.15], [0.2, 0.1, 0.34], black, 1, SOIL); });
    const pull = sin(t * 1.7) * 0.09 - hot * 0.2;
    k.limb([0.04, 2.1, 0.4], [0.04, 0.2 + max(0, pull), 0.44], 0.04, rope, 1, SOIL, 'tube');
    for (let i = 0; i < 3; i++) k.lump([0.04, 0.6 + i * 0.11 + pull, 0.43], [0.13, 0.09, 0.13], i % 2 ? rope : red, 1, SOIL);
    hinge(k, [0, 0.5, 0], [hot * 0.3 + min(0, hit) * 0.16 - hurt * 0.14, sin(t * 0.5) * 0.14, sin(t * 0.9) * 0.05 + hurt * 0.1], () => {
      k.lump([0, 0.86, 0], [0.5, 0.82, 0.38], skin, 1, CLOTH); k.lump([0, 1.18, 0], [0.62, 0.22, 0.42], skin, 1.15, CLOTH);
      for (let i = 0; i < 4; i++) k.lump([0, 0.66 + i * 0.14, 0.21], [0.05, 0.05, 0.03], brass, 1.1, METAL);
      k.lump([0, 1.48, 0.02], [0.4, 0.52, 0.38], flesh, 1, SOIL);
      stare(k, [0, 1.56, 0.19], 0.09, 0.085, glow, t);
      k.lump([0, 1.35, 0.2], [0.13, 0.13 + hot * 0.1 + abs(pull) * 0.25, 0.04], ink, 1.3, SOIL);
      k.lump([0, 1.73, 0], [0.46, 0.14, 0.42], black, 1.2, CLOTH, 'disc'); chain(k, [[0, 1.74, 0], [0.16, 1.92, 0], [0.34, 1.9, 0.02]], 0.14, 0.04, black, 1.2, CLOTH);
      k.lump([0.37, 1.84 + sin(t * 3.1) * 0.03, 0.02], [0.13, 0.13, 0.13], brass, 1, METAL);
      both(s => { chain(k, [[s * 0.3, 1.16, 0], [s * 0.46, 0.96 + pull, 0.22], [s * 0.1 + 0.02, 1.0 + pull + s * 0.08, 0.42]], 0.08, 0.055, skin, 0.9, CLOTH); k.lump([0.04 + s * 0.04, 1.0 + pull + s * 0.09, 0.46], [0.14, 0.12, 0.13], flesh, 1.1, SOIL); });
    });
    return shrunk(k.parts, 0.7); },
  // A bell as tall as a house with not one word cast in it. It has waited eleven years.
  namelessbell: (skin, glow, p) => { const k = kit(), { t = 0 } = p, hit = p.hit || 0, hot = clampHit(p), hurt = p.hurt || 0, wood = '#6c4428', pale = '#e8cc88', dark = '#5c4424', iron = '#48505c', ink = '#1c1008', white = '#fff4d8';
    both(s => { k.limb([s * 1.0, 0.04, 0.18], [s * 0.82, 2.14, 0], 0.11, wood, 1, WOOD, 'tube'); k.limb([s * 1.0, 0.04, -0.3], [s * 0.82, 2.14, 0], 0.11, wood, 0.86, WOOD, 'tube'); });
    k.limb([-0.96, 2.14, 0], [0.96, 2.14, 0], 0.13, wood, 1.1, WOOD, 'tube');
    const swing = sin(t * 1.7) * 0.12 + hot * 0.34 + min(0, hit) * 0.2 - hurt * 0.2;
    hinge(k, [0, 2.1, 0], [-hot * 0.22, sin(t * 0.3) * 0.1, swing], () => {
      k.lump([0, 1.94, 0], [0.2, 0.24, 0.2], iron, 1, METAL, 'block');
      k.lump([0, 1.66, 0], [0.82, 0.5, 0.78], skin, 1.1, METAL); k.lump([0, 1.3, 0], [0.98, 0.66, 0.92], skin, 1, METAL, 'tube'); k.lump([0, 0.92, 0], [1.14, 0.28, 1.06], skin, 0.95, METAL, 'tube');
      k.lump([0, 0.76, 0], [1.46, 0.14, 1.34], skin, 1.18, METAL, 'disc'); k.lump([0, 1.52, 0], [1.04, 0.07, 0.98], pale, 1, METAL, 'disc'); k.lump([0, 1.02, 0], [1.2, 0.07, 1.12], dark, 1.2, METAL, 'disc');
      // The band where a name should be, left smooth and bright.
      k.lump([0, 1.64, 0.4], [0.5, 0.13, 0.05], white, 1, METAL, 'block');
      stare(k, [0, 1.36, 0.46], 0.2, 0.13, glow, t);
      both(s => k.limb([s * 0.06, 1.46, 0.5], [s * 0.32, 1.55 + hot * 0.04, 0.44], 0.045, ink, 1.4, METAL, 'tube'));
      k.lump([0, 1.12, 0.49], [0.3 + hot * 0.1, 0.12 + hot * 0.18, 0.06], ink, 1.3, METAL);
      // The clapper, which finds nothing to say either.
      const tongue = sin(t * 1.7 + 1.4) * 0.3;
      k.limb([0, 0.96, 0], [tongue, 0.52, 0.06], 0.05, iron, 1, METAL, 'tube'); k.lump([tongue * 1.1, 0.46, 0.07], [0.27, 0.27, 0.27], iron, 1.15, METAL);
    });
    if (hot > 0.1 || p.hurt) for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const a = i / 6 * PI - PI / 2, far = 1.05 + r * 0.24; both(s => k.lump([s * cos(a) * far, 1.0 + sin(a) * far * 0.6, 0.2], [0.07, 0.11, 0.05], white, 1, CRYSTAL)); }
    return shrunk(k.parts, 0.58); },
};
// Those whose whole face is on one side: a fight shows them three quarters on.
export const FACED = new Set(['whatsit', 'thingum', 'gadget', 'whatsername', 'nobodyknows', 'rubberstamp', 'registrar', 'bellman', 'namelessbell', 'fourmouths', 'bigtongue', 'cobble', 'hindthought', 'psyche', 'concierge', 'tattler', 'truthscale', 'bigpill', 'scrawl', 'stainling', 'grudge', 'earworm', 'greatslate', 'monitor', 'bigblot', 'battledore', 'oldring', 'doorwalker', 'draughtling', 'lidhopper', 'gapingtrunk', 'greatdoor', 'porter', 'bigdraught', 'lookout', 'bang', 'bouncer', 'ironnut', 'pillowguard', 'stubbornegg', 'bigshell', 'hatcher', 'broodhen', 'bonesetter', 'heldsob', 'nodder', 'vanecock', 'okstamp', 'softcushion', 'grandoui', 'clerk', 'chairman', 'cooper', 'bignon', 'hoprosette', 'proudpawn', 'sixdie', 'brimcup', 'bigwinner', 'timekeeper', 'cupgiant', 'jailer', 'goldgoose', 'scissors', 'pincushion', 'mannequin', 'machine', 'blot', 'scribble', 'octopus', 'index', 'cutlery', 'pudding', 'cake', 'snowman', 'stump', 'toadstool', 'bellows', 'clock', 'book', 'wave', 'falsedoor', 'fallencloud', 'straystairs', 'tryhouse', 'coatrack', 'firsttry', 'sulkstar', 'comet', 'oldmoon', 'moonbearer', 'stepladder', 'stamp', 'hoosheet', 'sneakbox', 'shoecurtain', 'hideout', 'broomer', 'underbed', 'trunkjaw', 'nevergift', 'snapcase', 'brolly', 'waver', 'ticketman', 'trolley', 'luggager', 'bassdrum', 'welcomer', 'locomotive', 'pillow', 'sandman', 'sleepbear', 'leadsleep', 'alarmclock', 'racket', 'greathush', 'boomerang', 'crayfish', 'parcel', 'lostloaf', 'lastword', 'trough', 'leaven', 'tureen', 'slamdoor', 'dustsheet', 'teacup', 'cork', 'shoe', 'occasion', 'fitting', 'hopechest', 'butler', 'tiered', 'flytag', 'scholowl', 'chatglobe', 'upfinger', 'allanswer', 'bureaucrat', 'labeller', 'stargazer', 'greatscope']);
