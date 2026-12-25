// Le fil de lumière: whoever has spores under the feet leaves a thread of light behind. Five
// sleepers to wake, then the hollow in the middle, without ever crossing the thread, before the
// soles go dark. The trail is one string, four letters a tile, so that a save stays small.
const LIGHT = 165, FRESH = 3, NEAR = 1.5, SQUARES = 11, WIDE = 188, HIGH = 122;
const SLEEPERS = [
  ['spore.tale-cap-traversin', 'Traversin s\'allume, et s\'étire en longueur.'],
  ['spore.tale-cap-couette', 'Couette s\'allume, et en met partout.'],
  ['spore.tale-cap-oreiller', 'Oreiller s\'allume, du côté frais.'],
  ['spore.tale-cap-edredon', 'Édredon s\'allume, énorme et content.'],
  ['spore.tale-cap-polochon', 'Polochon s\'allume. Il n\'est pas content.'],
];
const DEN = 'spore.tale-den', COUNT = ['aucun', 'un', 'deux', 'trois', 'quatre', 'cinq'];
const two = n => n.toString(36).padStart(2, '0'), key = (x, y) => two(x) + two(y), at = cell => [parseInt(cell.slice(0, 2), 36), parseInt(cell.slice(2), 36)];
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), spot = (ctx, id) => { const e = ctx.place(id); return [e.x, e.y]; };
const left = state => LIGHT - state.trail.length / 4;
/** How many tiles ago the thread passed here: 0 for the last one laid, -1 for never. */
function ago(state, cell) {
  for (let i = state.trail.length - 4; i >= 0; i -= 4) if (state.trail.slice(i, i + 4) === cell) return (state.trail.length - 4 - i) / 4;
  return -1;
}
const old = (state, cell) => ago(state, cell) >= FRESH;
const AGAIN = 'Prudence a encore des spores. Retournez la voir pour un autre départ.';
const lost = lines => ({ text: [...lines, AGAIN], over: true });
const won = () => ({ done: true, text: [
  'Vous nouez le fil à l\'entrée du trou. Dedans, des dizaines de veilleuses se rallument, une par une, comme on fait passer un mot.',
  'Tout au fond, il y a deux yeux ronds. Quelque chose claque des dents, puis s\'arrête, pour écouter si vous claquez aussi.',
  'Cela file entre vos jambes, et se cache derrière une pierre beaucoup trop petite. Prudence voudra savoir.'] });
function wake(state, n) {
  state.woken += n; const more = SLEEPERS.length - state.woken.length;
  return { log: `${SLEEPERS[n][1]} ${more ? `Encore ${COUNT[more]}.` : 'Au trou, maintenant.'}` };
}
const asleep = state => SLEEPERS.map(([id], n) => [id, n]).filter(([, n]) => !state.woken.includes(n));
const POINTS = ['à l\'est', 'au sud-est', 'au sud', 'au sud-ouest', 'à l\'ouest', 'au nord-ouest', 'au nord', 'au nord-est'];
const towards = (from, to) => POINTS[(Math.round(Math.atan2(to[1] - from[1], to[0] - from[0]) / (Math.PI / 4)) + 8) % 8];

export default {
  quest: 'spore.tale3', area: 'spore.wild',
  begin: () => ({ trail: '', at: '', woken: '' }),
  touch(state, id) {
    const n = SLEEPERS.findIndex(([one]) => one === id);
    if (n >= 0) return state.woken.includes(n) ? {} : wake(state, n);
    if (id !== DEN) return null;
    const more = asleep(state).length; if (!more) return won();
    return { text: ['Il fait trop noir, là-dedans. Quelque chose vous demande de partir, puis de rester.', `Réveillez d'abord les dormeurs. Il en reste ${COUNT[more]}. Le trou vient en dernier.`] };
  },
  choose: () => null,
  step(state, ctx) {
    const x = Math.round(ctx.hero.x), y = Math.round(ctx.hero.y), cell = key(x, y);
    if (cell === state.at) return null;
    const before = state.at && at(state.at), last = state.trail && at(state.trail.slice(-4)); state.at = cell;
    if (last && far(last, [x, y]) > 6) return lost(['Le fil n\'aime pas les raccourcis. Il s\'est cassé derrière vous.']);
    // Slipping between two tiles, corner to corner, is crossing too.
    const slipped = before && before[0] !== x && before[1] !== y && old(state, key(before[0], y)) && old(state, key(x, before[1]));
    if (slipped || old(state, cell)) return lost(['Votre pied se pose sur sa propre lumière. Le fil se croit arrivé. Il s\'éteint d\'un bout à l\'autre, très content de lui.', `${state.woken ? 'Les dormeurs se rendorment. ' : ''}Faites le grand tour, et gardez le trou du milieu pour la fin.`]);
    if (ago(state, cell) < 0) state.trail += cell;
    const near = id => far(spot(ctx, id), [x, y]) <= NEAR, found = asleep(state).find(([id]) => near(id));
    if (found) return wake(state, found[1]);
    if (state.woken.length === SLEEPERS.length && near(DEN)) return won();
    if (left(state) <= 0) return lost(['Vos semelles s\'éteignent. Un pas de plus, et vous ne voyez plus vos pieds.', `Il restait ${asleep(state).length ? `${COUNT[asleep(state).length]} à réveiller` : 'le trou, tout au bout'}. Le dormeur le plus proche n'est pas toujours le bon.`]);
    return null;
  },
  hud(state, ctx) {
    const hero = [ctx.hero.x, ctx.hero.y], light = left(state), rest = asleep(state).map(([id]) => spot(ctx, id)).sort((a, b) => far(a, hero) - far(b, hero)), goal = rest[0] || spot(ctx, DEN);
    let close = false;
    for (let i = 0; i < state.trail.length - FRESH * 4 - 4 && !close; i += 4) close = far(at(state.trail.slice(i, i + 4)), hero) < 1.8;
    const where = towards(hero, goal), short = light <= 25;
    return { word: `${light} pas de lumière.`, of: SQUARES, lit: Math.ceil(light / LIGHT * SQUARES), alert: close || short,
      text: `${rest.length ? `${rest.length > 1 ? `${rest.length} dormeurs. Le plus proche` : 'Le dernier dormeur'} est ${where}.` : `Le trou est ${where}.`}${close ? ' Votre fil est tout près.' : ''}` };
  },
  entities(state, list, ctx) {
    const lit = new Set([...state.woken].map(n => SLEEPERS[n][0])), x = Math.round(ctx.hero.x), y = Math.round(ctx.hero.y);
    // What prowls does not walk on wet light. The thread is one thing, held out of reach: it is only looked at.
    return [...list.filter(e => !(e.type === 'enemy' && e.x > 82 && e.x < 146 && e.y < 38)).map(e => (lit.has(e.id) ? { ...e, lit: true } : e)),
      ...(state.trail ? [{ id: 'spore.tale-thread', type: 'notice', look: 'spore-thread', name: 'Votre fil', glyph: '.', x, y: y + (y > 8 ? -6 : 6), trail: state.trail, text: [] }] : [])];
  },
  valid(state) {
    if (Object.keys(state).sort().join() !== 'at,trail,woken' || ![state.at, state.trail, state.woken].every(one => typeof one === 'string')) return false;
    if (!/^([0-9a-z]{4})*$/.test(state.trail) || state.trail.length > LIGHT * 4 || !/^([0-9a-z]{4})?$/.test(state.at) || !/^[0-4]{0,5}$/.test(state.woken)) return false;
    const cells = state.trail.match(/.{4}/g) || [], inside = cell => { const [x, y] = at(cell); return x < WIDE && y < HIGH; };
    return new Set(state.woken).size === state.woken.length && new Set(cells).size === cells.length && cells.every(inside) && (!state.at ? !cells.length : inside(state.at) && cells.length > 0);
  },
};
