// "Le changement à vue": between two acts, in the dark, three painted boxes to push onto their marks. A
// box moves one cell away from whoever leans on it, and never comes back by itself. A box has four faces:
// where one act ends, the next begins, with the same boxes turned a quarter. A whistle puts the act back.
import { ACTS, CRATES, STAGE, box, onStage } from '../confins.mjs';

const { left, top, w, h } = STAGE, LEAN = 8, LAST = ACTS.length - 1, WHISTLE = 'confins.scene.sifflet';
export const WAYS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const same = (a, b) => a[0] === b[0] && a[1] === b[1], marks = state => ACTS[state.act].at;
const free = (state, [x, y]) => x >= 0 && y >= 0 && x < w && y < h && !CRATES.some(one => same(one, [x, y])) && !state.at.some(one => same(one, [x, y]));
const away = ([x, y], hero) => [x + left - hero.x, y + top - hero.y];
// A box that is put back where somebody stands waits for them to step aside, at the end of its rope.
const over = (cell, hero) => { const [dx, dy] = away(cell, hero); return Math.abs(dx) < 0.79 && Math.abs(dy) < 0.79; };
export const placed = state => state.at.filter((cell, n) => same(cell, marks(state)[n])).length;

/** The box somebody at `hero` leans on when they head along (ux, uy), and which way: [n, way], or null. */
export function leant(state, hero, [ux, uy]) {
  const way = WAYS.findIndex(([i, j]) => ux * i + uy * j > 0.85); if (way < 0) return null;
  const [i, j] = WAYS[way], n = state.at.findIndex(cell => { const [dx, dy] = away(cell, hero), far = dx * i + dy * j, side = Math.abs(dx * j) + Math.abs(dy * i); return !over(cell, hero) && far > 0.7 && far < 0.92 && side < 0.45; });
  return n < 0 ? null : [n, way];
}
/** One push. False when something is in the way. */
export function push(state, n, way) {
  const to = [state.at[n][0] + WAYS[way][0], state.at[n][1] + WAYS[way][1]]; if (!free(state, to)) return false;
  state.at[n] = to; state.pushes = Math.min(9999, state.pushes + 1); return true;
}

const TOLD = [null,
  [`Placide rallume. C'est un port. Il y a une barque, un phare, et la lune est à peu près où il faut.`, `On répète l'acte deux. Hilarion vend la clef pour un sac d'or. "Hou", dit la malle, tout bas, par habitude.`, `Noir. "La forêt", souffle Placide. "Les mêmes boîtes, un quart de tour."`],
  [`Placide rallume. C'est une forêt. Le hibou est tout près du sapin. Il a l'air d'être venu exprès.`, `On répète l'acte quatre. Olympe chasse Hilarion entre une souche et trois caisses. Au bout de deux tours, on ne sait plus très bien qui chasse l'autre.`, `Noir. Personne ne dit rien. Après, d'habitude, il y a un sifflet, et le rideau. "La cuisine", souffle Placide. Sa voix a un peu bougé.`],
  [`Vous poussez la table d'un dernier pas. Elle s'arrête sur sa marque avec un petit bruit de bois. On dirait que quelqu'un pose un bol.`, `Vous attendez le sifflet. Il ne vient pas. Le rideau reste ouvert.`, `Derrière vous, la malle renifle. "C'est la fenêtre qui n'y est pas", dit-elle. "Mais c'est chez nous."`]];
// The last box to reach its mark is not always the table.
const LAST_WORD = [TOLD[3][0], `Vous poussez le fourneau d'un dernier pas. Il s'arrête sur sa marque. Il est peint, et pourtant, on tend les mains.`, `Vous poussez la porte d'un dernier pas. Elle s'arrête sur sa marque. Tout le monde a envie de s'essuyer les pieds.`];
const STUCK = `La boîte ne bouge pas. Il y a quelque chose derrière.`, BACK = `Un coup de sifflet, bien rond. Dans le noir, trois boîtes reviennent à leur place, toutes seules. Placide a rougi.`;

function arrived(state, n) {
  if (placed(state) < 3) return null;
  if (state.act === LAST) return { done: true, text: [LAST_WORD[n], ...TOLD[LAST].slice(1)] };
  const text = TOLD[state.act]; Object.assign(state, { act: state.act + 1, lean: 0, on: null }); return { text };
}
const back = state => { state.at = ACTS[state.act - 1].at.map(cell => [...cell]); Object.assign(state, { lean: 0, on: null, whistles: Math.min(999, state.whistles + 1) }); return { log: BACK }; };

export default {
  quest: 'confins.tale10', area: 'confins.scene',
  begin: () => ({ act: 1, at: ACTS[0].at.map(cell => [...cell]), lean: 0, on: null, pushes: 0, whistles: 0 }),
  // One leans on a box to push it. [E] only tells what it is, and lets one whistle from where one stands.
  touch(state, id) {
    if (id === WHISTLE) return back(state);
    const n = [0, 1, 2].find(one => id === 'confins.scene.boite-' + one); if (n === undefined) return null;
    const face = ACTS[state.act].faces[n];
    return { text: [`${face}, ${/^(Une|La) /.test(face) ? 'peinte' : 'peint'} sur une grande boîte à roulettes. ${same(state.at[n], marks(state)[n]) ? 'La marque est juste dessous.' : 'Sa marque est ailleurs, par terre, de la même couleur.'}`, `Appuyez dessus en marchant pour pousser la boîte.`], choices: [{ label: `Siffler : reprendre au début de l'acte`, pick: 'whistle' }] };
  },
  choose: (state, id, pick) => (pick === 'whistle' ? back(state) : null),
  step(state, ctx, heading) {
    const found = heading && leant(state, ctx.hero, heading); if (!found) { state.lean = 0; state.on = null; return null; }
    const on = found.join(); state.lean = state.on === on ? state.lean + 1 : 1; state.on = on; if (state.lean !== LEAN) { state.lean = Math.min(state.lean, LEAN + 1); return null; }
    if (!push(state, ...found)) return { log: STUCK }; // Said once, until one leans elsewhere.
    state.lean = 0; state.on = null; return arrived(state, found[0]);
  },
  hud: state => ({ word: `Changement : ${ACTS[state.act].name}`, lit: placed(state), of: 3, alert: false, text: placed(state) ? 'Une boîte sur sa marque peut encore gêner les autres.' : 'Poussez chaque boîte sur la marque de sa couleur. Coincé : le sifflet, à l\'ouest.' }),
  entities(state, list, ctx) {
    const painted = { id: 'confins.scene.marques', x: 28, y: 8, type: 'notice', look: 'confins-marques', name: 'Les marques', glyph: '.', text: [], passing: true, marks: marks(state).map(onStage) };
    return [...list.filter(e => !e.id.startsWith('confins.scene.palais-')), painted, ...state.at.map((cell, n) => box(n, state.act, cell, { trial: 'confins.tale10', walks: true, set: same(cell, marks(state)[n]) })).filter((_, n) => !over(state.at[n], ctx.hero))];
  },
  valid(state) {
    const whole = (n, low, high) => Number.isInteger(n) && n >= low && n <= high;
    return Object.keys(state).sort().join() === 'act,at,lean,on,pushes,whistles' && whole(state.act, 1, LAST) && whole(state.lean, 0, LEAN + 1) && whole(state.pushes, 0, 9999) && whole(state.whistles, 0, 999)
      && (state.on === null || /^[0-2],[0-3]$/.test(state.on)) && Array.isArray(state.at) && state.at.length === 3
      && state.at.every((cell, n) => Array.isArray(cell) && cell.length === 2 && whole(cell[0], 0, w - 1) && whole(cell[1], 0, h - 1) && !CRATES.some(one => same(one, cell)) && !state.at.some((one, i) => i < n && same(one, cell)));
  },
};
