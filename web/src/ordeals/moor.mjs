// The trial of the tale of the moor: six pierced stones, and a wind that must go through all of them.
// A touch turns a stone by a quarter; its rope turns the one it is tied to. Nobody pulls the two in the
// middle, so whoever begins with them never undoes anything. From any state, 18 quarters are enough.
// Directions: 0 north, 1 east, 2 south, 3 west.
export const STONES = ['moor.tale-stone1', 'moor.tale-stone2', 'moor.tale-stone3', 'moor.tale-stone4', 'moor.tale-stone5', 'moor.tale-stone6'];
export const GOAL = [1, 2, 1, 0, 1, 2];
export const PULLS = [null, 0, 1, 4, 5, null];
export const BREATH = 24;
const GUST = 'moor.tale-gust', END = 'moor.tale-end', NEAR = 2;
const WAY = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const TO = ['au nord', "à l'est", 'au sud', "à l'ouest"], ON = ['le nord', "l'est", 'le sud', "l'ouest"];
const COUNT = ['un caillou', 'deux cailloux', 'trois cailloux', 'quatre cailloux', 'cinq cailloux', 'six cailloux'];
// What was said to people who left, one after the other.
const SAID = ['"Couvre-toi."', '"Tu as pris du pain ?"', '"Regarde où tu mets les pieds."', '"Écris. Même trois mots."', '"On te garde ta place."', 'rien. Un blanc, de la longueur d\'un mot.'];

/** How many stones the wind goes through before it is lost. */
export const reachOf = turns => { const lost = turns.findIndex((dir, i) => dir !== GOAL[i]); return lost < 0 ? GOAL.length : lost; };
const turned = (turns, i, times = 1) => { for (const one of [i, PULLS[i]]) if (one !== null) turns[one] = (turns[one] + times) % 4; };
const next = i => (i < 5 ? 'la pierre à ' + COUNT[i + 1] : 'le foyer');
const say = i => 'Pierre à ' + COUNT[i] + ' : ' + SAID[i];

/** A disorder that asks for nine to thirteen quarters, never the same twice in a row. */
export function tangle(steps) {
  let seed = (steps * 73 + 41) % 1009;
  const roll = () => { seed = (seed * 157 + 89) % 1009; return seed; };
  for (let k = 0; k < 60; k++) {
    const turns = [...GOAL]; let sum = 0;
    for (let i = 0; i < 6; i++) { const times = 1 + roll() % 3; sum += times; turned(turns, i, times); }
    if (sum >= 9 && sum <= 13 && reachOf(turns) === 0 && turns.filter((dir, i) => dir !== GOAL[i]).length >= 4) return turns;
  }
  return [3, 0, 3, 2, 0, 0];
}

const lostIn = turns => { const i = reachOf(turns); return `Le vent sort de la pierre à ${COUNT[i]} par ${ON[turns[i]]}, et s'y perd. ${i < 5 ? 'La' : 'Le'} ${next(i).slice(3)} est ${TO[GOAL[i]]}.`; };

export default {
  quest: 'moor.tale3', area: 'moor.wild',
  begin: ctx => ({ turns: tangle(ctx.steps), left: BREATH, at: null }),

  touch(state, id) {
    const i = STONES.indexOf(id);
    if (state.at !== null) return i < 0 ? { text: ['Le tourbillon tire sur votre manche. Il connaît le chemin, maintenant.', 'Suivez-le, de la première pierre au foyer.'] } : {};
    if (i < 0) return { text: ['Le tourbillon fait trois tours sur lui-même. Il a l\'air de quelqu\'un qui est entré dans la mauvaise tente.', lostIn(state.turns)] };
    const before = reachOf(state.turns), tied = PULLS[i];
    turned(state.turns, i); state.left--;
    const now = reachOf(state.turns);
    if (now === 6) {
      state.at = 0;
      return { log: 'Le vent passe les six pierres.', text: ['Le vent entre par la première pierre et ressort par la dernière. Cela fait une seule note, très basse. Au bout du chemin, Goulven dresse une oreille.',
        'Une route qui sonne, il faut la marcher une fois, pour montrer que c\'en est une. Rejoignez la pierre à un caillou, à l\'ouest, et suivez le tourbillon jusqu\'au foyer.'] };
    }
    if (state.left <= 0) return { over: true, text: ['La pierre tourne, et rien ne bouge. L\'herbe se redresse. Le vent est tombé. Il fait cela quand on hésite trop.',
      'Goulven sait le faire revenir : il suffit de lui redemander. Un conseil, en attendant : les deux pierres du milieu, personne ne les tire. Commencez par elles, et n\'y revenez plus.'] };
    return { log: `La pierre à ${COUNT[i]} regarde ${TO[state.turns[i]]}.${tied === null ? '' : ` Sa corde tire celle à ${COUNT[tied]} : ${TO[state.turns[tied]]}.`}${now > before ? ' Le vent va plus loin.' : now < before ? ' Le vent recule.' : ''}` };
  },

  choose: () => null,

  // Once in line, the sound is followed on foot, stone after stone, to the empty hearth.
  step(state, ctx) {
    if (state.at === null) return null;
    const goal = ctx.place(STONES[state.at] || END);
    if (!goal || Math.hypot(goal.x - ctx.hero.x, goal.y - ctx.hero.y) > NEAR) return null;
    state.at++;
    if (state.at <= 6) return { log: say(state.at - 1) };
    return { done: true, text: ['Vous arrivez au foyer, et la note arrive avec vous. Cinq pierres ont dit quelque chose. La sixième a laissé un blanc, de la longueur d\'un mot. Quelqu\'un n\'a pas dit le sien.',
      'Derrière vous, on marche dans la bruyère. C\'est un pas décidé, un peu usé. Il passe la première pierre, puis la deuxième. Il ne fait pas demi-tour.'] };
  },

  hud(state) {
    if (state.at !== null) return { word: 'La note', text: state.at ? 'Suivez le tourbillon jusqu\'au foyer.' : 'Rejoignez la pierre à un caillou, à l\'ouest, puis suivez le tourbillon.', lit: state.at, of: 6 };
    const reach = reachOf(state.turns);
    return { word: 'Le vent', text: `${reach ? `Il se perd à la pierre à ${COUNT[reach]}.` : 'Il se perd dès la première pierre.'} Encore ${state.left} quart${state.left > 1 ? 's' : ''} de tour.`, lit: reach, of: 6, alert: state.left <= 5 };
  },

  // The whirl of grass stands where the wind is lost; later it goes ahead of the traveller.
  entities(state, list, ctx) {
    return list.map(e => {
      if (e.id !== GUST) return e;
      if (state.at === null) {
        const i = reachOf(state.turns), stone = ctx.place(STONES[i]), [a, b] = WAY[state.turns[i]], far = ctx.free(stone.x + a * 2, stone.y + b * 2) ? 2 : 1.4;
        return { ...e, x: stone.x + a * far, y: stone.y + b * far, walks: true };
      }
      // On the way to stone `at`, a little ahead, and never on the traveller.
      const goal = ctx.place(STONES[state.at] || END), dx = goal.x - ctx.hero.x, dy = goal.y - ctx.hero.y, far = Math.hypot(dx, dy) || 1;
      return { ...e, x: ctx.hero.x + dx / far * 2.4, y: ctx.hero.y + dy / far * 2.4, walks: true };
    });
  },

  valid(state) {
    if (Object.keys(state).sort().join() !== 'at,left,turns' || !Array.isArray(state.turns) || state.turns.length !== 6 || !state.turns.every(dir => Number.isInteger(dir) && dir >= 0 && dir <= 3)) return false;
    if (!Number.isInteger(state.left) || state.left < 0 || state.left > BREATH) return false;
    return reachOf(state.turns) === 6 ? Number.isInteger(state.at) && state.at >= 0 && state.at <= 6 && state.left < BREATH : state.at === null && state.left > 0;
  },
};
