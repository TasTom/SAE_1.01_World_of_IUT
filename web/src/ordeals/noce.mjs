// "Où l'on se croise": two processions on the same roads, one stride for each stride of the traveller, and
// four signs that say the same thing to everybody. So they follow each other for ever, unless a sign turns
// between the one and the other. Face to face, not one behind the other.
import { ROUND, SIGNS, TURN, onRoad } from '../noces.mjs';

const { left, bottom } = ROUND, TAIL = 7;
const signAt = ([x, y]) => SIGNS.findIndex(sign => sign.at[0] === x && sign.at[1] === y);
const same = (a, b) => a[0] === b[0] && a[1] === b[1], back = way => (way + 2) % 4;
const open = ([x, y], way) => onRoad(x + TURN[way][0], y + TURN[way][1]);

/** Which way a procession leaves the cell it stands on. Nobody turns round: it would not be polite. */
export function leaves(at, way, signs, stray = false) {
  const n = signAt(at), ways = [0, 1, 2, 3].filter(one => one !== back(way) && open(at, one));
  if (n < 0 || ways.length < 2) return ways.includes(way) ? way : ways[0];
  const told = ways.includes(signs[n]) ? signs[n] : ways.includes(way) ? way : ways[0];
  return stray ? ways.find(one => one !== told) : told;
}
const go = (one, signs, stray) => { const way = leaves(one.at, one.way, signs, stray); return { at: [one.at[0] + TURN[way][0], one.at[1] + TURN[way][1]], way, tail: [one.at, ...one.tail].slice(0, TAIL) }; };
/** One stride for each. Returns what happened: 'met', 'after-you', 'stray', or nothing. */
export function advance(state) {
  const stray = state.quirk && state.turned > 0 && signAt(state.her.at) >= 0, her = go(state.her, state.signs, stray), him = go(state.him, state.signs);
  if (stray) state.quirk = false;
  const cross = same(her.at, state.him.at) && same(him.at, state.her.at), on = same(her.at, him.at);
  if (cross || on && her.way === back(him.way)) { if (!cross) { state.her = her; state.him = him; } return 'met'; }
  state.her = her; if (on) return 'after-you'; // At a crossing, from two sides: he lets her go first.
  state.him = him; return stray ? 'stray' : null;
}
/** Whether they will meet if nobody touches anything: in how many strides, or 0. */
export function ahead(state, most = 200) {
  const next = structuredClone(state); next.quirk = false;
  for (let i = 1; i <= most; i++) if (advance(next) === 'met') return i;
  return 0;
}
// Twelve strides apart on the low road, she at the corner: whatever the signs say, if it is the same thing to
// both, they never meet (artifacts/dev/noce-phase.mjs tried every setting).
const GAP = 12, behind = x => Array.from({ length: TAIL }, (_, i) => [x + i + 1, bottom]);

const DONE = [`Ils arrivent l'un en face de l'autre. Les deux noces s'arrêtent. Il y a un pas entre elles.`, `Le violon se tait. Une poule traverse. Personne ne sait qui doit parler.`, `"Bonjour", dit Aurélien. "Bonjour", dit Blandine.`,
  `Ils ne disent rien d'autre. Ils se regardent comme on relit une lettre. Puis Blandine regarde ses pieds, et lui les siens. Ils se sont arrêtés, tous les quatre.`];
const POLITE = `Les deux noces arrivent ensemble au croisement, de deux côtés. "Après vous", dit Aurélien, à une robe qu'il ne voit que de dos.`;
const ONE_MORE = `"Encore un virage", dit Séraphin, et il prend de l'autre côté, sans regarder le panneau. "C'est plus joli." C'était le dernier, promis.`;

export default {
  quest: 'noce.tale10', area: 'noce.pre',
  begin: ctx => ({ her: { at: [left, bottom], way: 0, tail: behind(left) }, him: { at: [left + GAP, bottom], way: 3, tail: behind(left + GAP) }, signs: SIGNS.map(sign => sign.first), last: ctx.steps, turned: 0, quirk: ctx.chose?.['noce.tale7'] === 'keep', polite: false }),
  touch(state, id) {
    const n = SIGNS.findIndex(sign => sign.id === id); if (n < 0) return null;
    const { ways } = SIGNS[n]; state.signs[n] = ways[(ways.indexOf(state.signs[n]) + 1) % ways.length]; state.turned = Math.min(999, state.turned + 1);
    return { log: `Le panneau indique ${['le nord', "l'est", 'le sud', "l'ouest"][state.signs[n]]}.` };
  },
  choose: () => null,
  step(state, ctx) {
    let said = null;
    for (; state.last < ctx.steps; state.last++) {
      const happened = advance(state); if (happened === 'met') return { done: true, text: DONE };
      if (happened === 'stray') said = { log: ONE_MORE }; if (happened === 'after-you' && !state.polite) { state.polite = true; said = { log: POLITE }; }
    }
    return said;
  },
  hud(state) {
    const strides = ahead(state);
    return { word: strides ? 'Ils vont se croiser.' : 'Il la suit.', lit: strides ? 1 : 0, of: 1, alert: false,
      text: strides ? 'Continuez de marcher, et ne touchez plus à rien.' : state.turned < 2 ? 'Les panneaux sont au milieu. Laissez passer l\'une, tournez, laissez venir l\'autre.' : 'Tant qu\'un panneau leur dit la même chose, ils prennent le même chemin.' };
  },
  // Each walks in file, and the white thing behind her lies on the road.
  entities(state, list) {
    const row = (one, who) => who.map(([key, n], i) => ({ key, at: i ? one.tail[n - 1] : one.at })).filter(({ at }) => at);
    const somebody = ({ key, at: [x, y] }, name) => ({ id: 'noce.pre.marche-' + key, x, y, type: 'townsfolk', glyph: 'N', name, like: key, art: 'hero', walks: true, passing: true });
    const names = { blandine: 'Blandine, mariée', seraphin: 'Séraphin, père de la mariée', amedee: 'Amédée, violoneux', aurelien: 'Aurélien, marié', eustache: 'Eustache, garçon d\'honneur', joachim: 'Joachim, porteur de plats' };
    return [...list, ...row(state.her, [['amedee', 0], ['blandine', 2], ['seraphin', 4]]).map(one => somebody(one, names[one.key])), ...row(state.him, [['aurelien', 0], ['eustache', 2], ['joachim', 4]]).map(one => somebody(one, names[one.key]))];
  },
  valid(state) {
    const whole = (n, low, high) => Number.isInteger(n) && n >= low && n <= high, cell = at => Array.isArray(at) && at.length === 2 && at.every(Number.isInteger) && onRoad(...at);
    const party = one => !!one && Object.keys(one).sort().join() === 'at,tail,way' && cell(one.at) && whole(one.way, 0, 3) && Array.isArray(one.tail) && one.tail.length <= TAIL && one.tail.every(cell);
    return Object.keys(state).sort().join() === 'her,him,last,polite,quirk,signs,turned' && party(state.her) && party(state.him) && typeof state.quirk === 'boolean' && typeof state.polite === 'boolean'
      && whole(state.last, 0, 1e9) && whole(state.turned, 0, 999) && Array.isArray(state.signs) && state.signs.length === SIGNS.length && state.signs.every((way, i) => SIGNS[i].ways.includes(way));
  },
};
