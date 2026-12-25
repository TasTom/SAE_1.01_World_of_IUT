// The trial of the plates (veil.tale3): five echoes took one word each of a winter evening.
// They light up one after the other as the traveller walks; then the traveller touches them
// in the same order. Three words, four, five; the last time the mist gives the last word first.
const KEYS = ['bonne', 'nuit', 'nora', 'cest', 'moi'], WORDS = ['Bonne', 'nuit', 'Nora', 'c\'est', 'moi'], COLORS = ['dorée', 'bleue', 'rose', 'verte', 'violette'];
// Two ways to say each sentence; which one is told by the steps at which the trial began.
const ROUNDS = [
  [{ line: [3, 4, 2], said: '"C\'est moi, Nora."' }, { line: [4, 3, 2], said: '"Moi, c\'est Nora."' }],
  [{ line: [0, 1, 3, 2], said: '"Bonne nuit. C\'est Nora."' }, { line: [3, 2, 0, 1], said: '"C\'est Nora. Bonne nuit."' }],
  [{ line: [0, 1, 2, 3, 4], said: '"Bonne nuit, Nora. C\'est moi."' }, { line: [2, 3, 4, 0, 1], said: '"Nora, c\'est moi. Bonne nuit."' }],
];
// The state: `lit` holds the plates that shine, the one that speaks or those already put back in order.
// Steps: from one word to the next, how long a plate stays lit, before the first word, before they repeat.
const PACE = 5, LIT = 4, PAUSE = 2, PATIENCE = 45, CHANCES = 3;
const spoken = state => ROUNDS[state.round][state.pick >> state.round & 1];
const heard = state => (state.round === 2 ? spoken(state).line.toReversed() : spoken(state).line);
const word = i => WORDS[i][0].toUpperCase() + WORDS[i].slice(1);
const listen = (state, steps) => Object.assign(state, { turn: 'listen', lit: [], from: steps + PAUSE });
const whole = (value, low, high) => Number.isInteger(value) && value >= low && value <= high;
const NEXT = [
  said => [`${said} Une voix d'enfant, très bien élevée. Elle a dû le dire au milieu du pont, en se tenant à la rambarde.`, 'Fulbert ne bouge plus. "Encore. Quatre mots, cette fois. Marchez."'],
  said => [`${said} Puis les plaques gardent aussi le silence d'après : celui de quelqu'un qui attend une réponse.`, 'Sous les planches, il y a vingt ans, un jeune homme se racle la gorge.',
    '"Voilà la brume", dit Fulbert. "Cinq mots, et elle rend le dernier en premier. Écoutez, puis remettez la phrase à l\'endroit : le dernier mot entendu, touchez-le d\'abord."'],
  said => [`${said} C'est une grosse voix de pont, creuse, très vieille, avec un tout jeune homme dedans.`, 'Et la petite voix, tout au bout, qui oublie d\'être polie : "OH !" Puis des pas qui courent, et qui s\'arrêtent, et qui sautent sur place.',
    'Les cinq plaques s\'éteignent ensemble. Fulbert cherche son chiffon. Il l\'a dans la main.'],
];

export default {
  quest: 'veil.tale3', area: 'veil.wild',
  begin: ctx => listen({ round: 0, pick: ctx.steps % 8, left: CHANCES }, ctx.steps),
  step(state, ctx) {
    if (state.from > ctx.steps + PAUSE) state.from = ctx.steps;
    const gone = ctx.steps - state.from;
    if (state.turn === 'answer') { if (gone <= PATIENCE) return null; listen(state, ctx.steps); return { log: 'Vous tardez. Les plaques répètent, par politesse.' }; }
    if (gone < 0) return null;
    const line = heard(state), n = Math.floor(gone / PACE);
    if (n >= line.length) { Object.assign(state, { turn: 'answer', lit: [], from: ctx.steps }); return { log: 'Les plaques se taisent. À vous.' }; }
    state.lit = gone % PACE < LIT ? [line[n]] : [];
    return null;
  },
  touch(state, id, ctx) {
    const i = KEYS.indexOf(id.replace('veil.tale-plate-', '')), { line, said } = spoken(state), given = state.lit.length;
    if (i < 0) return null;
    if (state.turn === 'listen') return { log: 'Elles n\'ont pas fini. Marchez, et écoutez jusqu\'au bout.' };
    if (state.lit.includes(i)) return { log: `La plaque ${COLORS[i]} a déjà dit son mot.` };
    if (i !== line[given]) {
      state.left--;
      const why = given ? `Après "${WORDS[line[given - 1]]}", ce n'était pas "${WORDS[i]}".` : state.round === 2 && i === heard(state)[0] ? `"${word(i)}" est le premier mot que la brume a rendu : c'est donc le dernier de la phrase. Il faut commencer par l'autre bout.` : `La phrase ne commence pas par "${WORDS[i]}".`;
      if (!state.left) return { text: [`${why} Les cinq plaques se tournent vers le mur, l'une après l'autre.`, '"Elles boudent", dit Fulbert. "Ce n\'est pas contre vous. Elles ont vingt ans de sommeil en retard. Redites-moi quand vous voulez, je les réveillerai."'], over: true };
      listen(state, ctx.steps);
      return { text: [`${why} Les cinq se mettent à parler en même temps, puis se taisent, gênées.`, `Marchez : elles vont redire la même phrase, depuis le début. ${state.left === 1 ? 'La prochaine erreur sera de trop.' : 'Il vous reste une erreur.'}`] };
    }
    state.lit.push(i); state.from = ctx.steps;
    if (state.lit.length < line.length) return { log: `"${word(i)}", dit la plaque ${COLORS[i]}.` };
    const text = NEXT[state.round](said);
    if (state.round === 2) return { text, done: true };
    state.round++; listen(state, ctx.steps);
    return { text };
  },
  choose: () => null,
  hud(state) {
    const { length } = spoken(state).line, alert = state.left === 1;
    if (state.turn === 'answer') return { word: 'À vous.', text: state.round === 2 ? 'Remettez la phrase à l\'endroit : le dernier mot entendu, d\'abord.' : 'Touchez les plaques dans le même ordre.', lit: state.lit.length, of: length, alert };
    if (!state.lit.length) return { word: 'Écoutez.', text: state.round === 2 ? 'Marchez : elles parlent. La brume rend le dernier mot en premier.' : 'Marchez : les plaques parlent au rythme de vos pas.', lit: 0, of: length, alert };
    return { word: `"${word(state.lit[0])}"`, text: `dit la plaque ${COLORS[state.lit[0]]}.`, lit: heard(state).indexOf(state.lit[0]) + 1, of: length, alert };
  },
  valid(state) {
    if (Object.keys(state).sort().join() !== 'from,left,lit,pick,round,turn') return false;
    if (!whole(state.round, 0, 2) || !whole(state.pick, 0, 7) || !whole(state.left, 1, CHANCES) || !whole(state.from, 0, 2147483647) || !Array.isArray(state.lit)) return false;
    const { line } = spoken(state);
    if (state.turn === 'answer') return state.lit.length < line.length && state.lit.every((one, i) => one === line[i]);
    return state.turn === 'listen' && state.lit.length < 2 && state.lit.every(one => line.includes(one));
  },
};
