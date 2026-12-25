// "La nuit d'Ysée": six piglets to walk into a pen, by standing where they do not want to be.
// They run from whoever comes near, keep together, and stop when left alone. The field is
// plain ground (checked by tests/ordeal-gold.test.mjs): x 56 to 86, y 57 to 65; the pen is
// fenced on three sides and open to the east.
const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const START = [[73, 64], [75, 63], [79, 59], [84, 64], [70, 58], [85, 59]];
const FIELD = { left: 56.2, right: 86, top: 57.4, bottom: 65.4 }, HOME = [78, 62];
// Inside, the rows where they lie down; before it, the gap they are led to.
const PEN = { left: 56.6, right: 61.3, top: 61.6, bottom: 65.4 }, GAP = [62, 63.6], REST = [[58, 62.6], [59.4, 62.6], [60.8, 62.6], [58, 64.6], [59.4, 64.6], [60.8, 64.6]];
const FEAR = 3.4, CLOSE = 0.95, CRIES = 4, BACK = 30;
const two = v => Math.round(v * 100) / 100, far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const inside = state => state.pigs.filter(pig => pig[2] === 1).length;
const open = (x, y, ctx) => x >= FIELD.left && x <= FIELD.right && y >= FIELD.top && y <= FIELD.bottom && ctx.free(Math.round(x), Math.round(y));

/** Goes that way, or slides along what is in the way. Says how far it went. */
function trot(pig, dx, dy, pace, ctx) {
  const long = Math.hypot(dx, dy); if (long < 1e-6) return 0;
  const ux = dx / long * pace, uy = dy / long * pace;
  for (const [x, y] of [[ux, uy], [ux, 0], [0, uy]]) if (Math.hypot(x, y) > pace * 0.25 && open(pig[0] + x, pig[1] + y, ctx)) { pig[0] = two(pig[0] + x); pig[1] = two(pig[1] + y); return Math.hypot(x, y); }
  return 0;
}

export default {
  quest: 'gold.tale3', area: 'gold.wild',
  // A piglet: [x, y, mood]. 0 is free, 1 is home, more is a fright: so many strides back to the others.
  begin: () => ({ pigs: START.map(([x, y]) => [x, y, 0]), cries: 0 }),

  step(state, ctx) {
    const { pigs } = state, hero = [ctx.hero.x, ctx.hero.y], free = pigs.filter(pig => pig[2] !== 1);
    if (free.every(pig => far(pig, hero) > 9)) return null;
    let cried = null;
    for (const [i, pig] of pigs.entries()) {
      if (pig[2] === 1) { const [x, y] = REST[i], d = far(pig, REST[i]); if (d > 0.05) { const k = Math.min(1, 0.09 / d); pig[0] = two(pig[0] + (x - pig[0]) * k); pig[1] = two(pig[1] + (y - pig[1]) * k); } continue; }
      const others = free.filter(one => one !== pig && one[2] === 0), near = others.filter(one => far(one, pig) < 9), flock = near.length ? near : null;
      const heart = flock ? [flock.reduce((sum, one) => sum + one[0], 0) / flock.length, flock.reduce((sum, one) => sum + one[1], 0) / flock.length] : null;
      if (pig[2] > 1) {
        // Frightened: back to the others, or to the middle of the field, over anything.
        const goal = others.length ? others.reduce((best, one) => (far(one, pig) < far(best, pig) ? one : best)) : HOME, d = far(pig, goal);
        if (d > 1.3) { pig[0] = two(pig[0] + (goal[0] - pig[0]) / d * 0.17); pig[1] = two(pig[1] + (goal[1] - pig[1]) / d * 0.17); }
        if (pig[2] > 2 || open(pig[0], pig[1], ctx)) pig[2] = pig[2] === 2 ? 0 : pig[2] - 1;
        continue;
      }
      const d = far(pig, hero);
      if (d < CLOSE) { pig[2] = BACK; state.cries++; cried = DAYS[i]; continue; }
      if (d < FEAR) {
        let dx = (pig[0] - hero[0]) / d, dy = (pig[1] - hero[1]) / d;
        if (heart) { const h = far(heart, pig); if (h > 1) { const pull = 0.4 * Math.min(1, h / 3) / h; dx += (heart[0] - pig[0]) * pull; dy += (heart[1] - pig[1]) * pull; } }
        for (const one of near) { const gap = far(one, pig); if (gap < 0.95 && gap > 0.01) { dx += (pig[0] - one[0]) / gap * 0.6; dy += (pig[1] - one[1]) / gap * 0.6; } }
        // They know very well where the straw is, once they are before it.
        const g = far(GAP, pig); if (g < 3 && pig[0] > 60.8) { dx += (GAP[0] - 1.5 - pig[0]) / g * 1.1; dy += (GAP[1] - pig[1]) / g * 1.1; }
        trot(pig, dx, dy, d < 1.8 ? 0.125 : 0.03 + 0.08 * (FEAR - d) / 1.6, ctx);
      } else if (heart && d < 8 && far(heart, pig) > 2.4) trot(pig, heart[0] - pig[0], heart[1] - pig[1], 0.03, ctx);
      if (pig[0] > PEN.left && pig[0] < PEN.right && pig[1] > PEN.top && pig[1] < PEN.bottom) pig[2] = 1;
    }
    if (cried && state.cries >= CRIES) return { over: true, text: [`${cried} pousse un cri à fendre une meule. Contre la barrière, Ysée sursaute. "Pardon ! Pardon, j'arrive !" Elle dort encore, et elle court déjà.`,
      'En trois minutes, les six cochons sont rentrés. Elle les ressort un par un, en s\'excusant : elle avait oublié de balayer. Puis elle se rendort debout.', 'Il ne fallait pas les serrer de si près. Ferréol donnera un autre départ.'] };
    if (cried) return { log: `${cried} crie, et file retrouver les autres. ${state.cries === CRIES - 1 ? 'Encore un cri, et Ysée se réveille.' : 'Ysée a bougé.'}` };
    return inside(state) === pigs.length ? { done: true, text: ['Le dernier porcelet passe la barrière, avec l\'air d\'en avoir eu l\'idée. Ils se couchent en rang, du lundi au samedi.', 'Ysée n\'a pas bougé. Elle ronfle un peu. Ferréol lève les deux bras, au nord, sans faire de bruit.'] } : null;
  },
  // At arm's length, a piglet only stares.
  touch: (state, id) => ({ log: `${DAYS[+id.at(-1) - 1]} vous regarde de travers. On ne le portera pas.` }),
  choose: () => null,

  hud(state, ctx) {
    const hero = [ctx.hero.x, ctx.hero.y], loose = state.pigs.filter(pig => pig[2] === 0), lit = inside(state), tight = loose.some(pig => far(pig, hero) < 1.6);
    const cries = state.cries ? `${state.cries} cri${state.cries > 1 ? 's' : ''} sur ${CRIES}.` : 'Pas un cri.', last = state.pigs.findIndex(pig => pig[2] !== 1);
    return { word: `Rentrés : ${lit} sur ${DAYS.length}.`, lit, of: DAYS.length, alert: tight,
      text: `${cries} ${tight ? 'Trop près : écartez-vous.' : lit === DAYS.length - 1 ? `Il manque ${DAYS[last]}.` : 'Passez derrière eux. L\'enclos s\'ouvre à l\'est.'}` };
  },
  // They look where they run; the scarecrow next to the field lets them play.
  entities: (state, list, ctx) => list.filter(e => e.id !== 'gold.roam0-3').map(e => {
    const i = e.id.startsWith('gold.tale-pig-') ? +e.id.at(-1) - 1 : -1; if (i < 0) return e;
    const [x, y, mood] = state.pigs[i], dx = x - ctx.hero.x, dy = y - ctx.hero.y;
    return { ...e, x, y, walks: true, ...(mood === 0 && Math.hypot(dx, dy) < FEAR ? { turn: Math.atan2(dx, dy) } : mood === 1 ? { turn: 0 } : {}) };
  }),
  valid: state => Array.isArray(state.pigs) && state.pigs.length === DAYS.length && Number.isInteger(state.cries) && state.cries >= 0 && state.cries < CRIES && Object.keys(state).length === 2
    && state.pigs.every(pig => Array.isArray(pig) && pig.length === 3 && Number.isFinite(pig[0]) && Number.isFinite(pig[1]) && pig[0] >= 50 && pig[0] <= 88 && pig[1] >= 55 && pig[1] <= 68 && Number.isInteger(pig[2]) && pig[2] >= 0 && pig[2] <= BACK)
    && state.pigs.some(pig => pig[2] !== 1),
};
