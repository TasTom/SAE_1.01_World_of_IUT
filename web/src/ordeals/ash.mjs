// The weighing: a "no" lies on the left pan, and may only leave against its exact weight.
// Five things around it, whose weights are never told: they are found by weighing.
// The way out: the feather and the hollow ball on the right, and the horseshoe on the LEFT, next to the "no".
// The tempting way: horseshoe alone, a grain short; add the small ball, a grain too much; and so on for ever.
const SPOT = 'ash.tale-w-', NO = 6, TURNS = 12;
const WEIGHT = { ball: 2, shoe: 5, keys: 7, feather: 9, oath: 14 };
const NAME = { ball: 'le boulet', shoe: 'le fer à cheval', keys: 'le trousseau', feather: 'la plume', oath: 'le serment brisé' };
const ALL = Object.keys(WEIGHT), SIDES = { 'ash.tale-pan-left': 'left', 'ash.tale-pan-right': 'right' }, WAY = { left: 'gauche', right: 'droite' };
const known = name => Object.hasOwn(WEIGHT, name);
const cap = text => text[0].toUpperCase() + text.slice(1);
const list = names => names.map(name => NAME[name]).join(', ').replace(/, ([^,]*)$/, ' et $1');
const sum = names => names.reduce((total, name) => total + WEIGHT[name], 0);
/** From -2 (all the way left) to 2 (all the way right); 1 is a single grain; 0 is level. */
const leanOf = (left, right) => Math.max(-2, Math.min(2, sum(right) - sum(left) - NO));
const told = lean => (lean ? `penche à ${lean < 0 ? 'gauche' : 'droite'}, ${Math.abs(lean) === 1 ? 'à peine' : 'franchement'}` : 'est à plat');
const pans = ([left, right]) => `${left.length ? `Avec le non : ${list(left)}. ` : ''}À droite : ${right.length ? list(right) : 'rien'}.`;

const WON = ["Le fléau remonte, hésite, et s'arrête. À plat. Le greffier ne respire plus.",
  "\"Une lettre jamais écrite, et un service qui ne pesait presque rien\", lit-il. \"De l'autre côté, un non, et un rendez-vous manqué.\" Il relève la tête. \"Je ne savais pas que cela s'additionnait.\"",
  "Vous prenez le non entre deux doigts. Il est froid. Il se laisse faire, mais il tient à ce que cela se sache. Anselme voudra le voir."];
const LOST = ["Douze pesées. Le fléau tremble, et le greffier pose la main dessus pour le calmer. \"Article 9 bis : la balance a droit à une pause. Moi aussi.\"",
  "Le non glisse du plateau et rentre au baquet tout seul. Floc. Anselme donnera un autre départ. Les objets, eux, pèseront toujours pareil : ce que vous avez appris reste vrai.",
  "\"Le règlement ne dit pas de quel côté on pose les choses\", ajoute le greffier en regardant ailleurs. \"Je dis cela pour parler.\""];

/** After each change: level is won; the twelfth weighing that is not level is the last. */
function settle(state, words, weighed) {
  state.lean = leanOf(state.left, state.right);
  if (weighed) state.notes.push(state.left.join('+') + '|' + state.right.join('+'));
  const log = `${words} Le fléau ${told(state.lean)}.`;
  if (!state.lean) return { text: WON, log, done: true };
  if (state.notes.length >= TURNS) return { text: LOST, log, over: true };
  return { log };
}
const read = note => note.split('|').map(part => (part ? part.split('+') : []));
function foot(state) {
  const lines = state.notes.map((note, i) => { const both = read(note); return `${i + 1}. ${pans(both)} Elle ${told(leanOf(...both))}.`; }), left = TURNS - state.notes.length, choices = [];
  if (state.held) choices.push({ label: 'Reposer ' + NAME[state.held], pick: 'drop' });
  if (state.left.length + state.right.length) choices.push({ label: 'Tout enlever des plateaux', pick: 'clear' });
  return { text: [lines.length ? 'Le greffier vous montre sa page. Il a tout noté, même les hésitations.' : '"Rien pour l\'instant", dit le greffier, la plume en l\'air. "Portez un objet sur un plateau, et je note."', ...lines,
    left > 1 ? `Encore ${left} pesées.` : 'Encore une pesée, et c\'est fini.'], choices: choices.length ? [...choices, { label: 'Continuer', pick: 'stay' }] : [] };
}

export default {
  quest: 'ash.tale3', area: 'ash.wild',
  begin: () => ({ held: null, left: [], right: [], lean: -2, notes: [] }),
  touch(state, id) {
    const name = id.startsWith(SPOT) ? id.slice(SPOT.length) : null, side = SIDES[id];
    if (known(name)) {
      if (state.left.includes(name) || state.right.includes(name)) return null;
      const before = state.held; state.held = name;
      return { log: `${before && before !== name ? `Vous reposez ${NAME[before]}. ` : ''}Vous portez ${NAME[name]}.` };
    }
    if (side && state.held) { const name = state.held; state[side].push(name); state.held = null; return settle(state, `${cap(NAME[name])}, à ${WAY[side]}.`, true); }
    if (side) {
      const there = state[side], first = side === 'left' ? 'Le non est assis au milieu du plateau. Vous essayez de le pousser. Il ne veut pas.' : there.length ? `Sur le plateau de droite : ${list(there)}.` : 'Le plateau de droite est vide.';
      return { text: [first, there.length ? 'Reprendre un objet ne coûte pas de pesée.' : 'Prenez d\'abord un des objets posés autour de la balance, puis revenez ici.'],
        choices: there.length ? [...there.map(name => ({ label: 'Reprendre ' + NAME[name], pick: name })), { label: 'Laisser en place', pick: 'stay' }] : [] };
    }
    return id === 'ash.tale-scale' ? foot(state) : null;
  },
  choose(state, id, pick) {
    if (id === 'ash.tale-scale') {
      if (pick === 'drop' && state.held) { const name = state.held; state.held = null; return { log: `Vous reposez ${NAME[name]}.` }; }
      if (pick === 'clear') { state.left = []; state.right = []; return settle(state, 'Les objets retournent à leur place.'); }
      return null;
    }
    const there = state[SIDES[id]], at = there ? there.indexOf(pick) : -1;
    if (at < 0 || state.held) return null;
    there.splice(at, 1); state.held = pick;
    return settle(state, `Vous reprenez ${NAME[pick]}.`);
  },
  hud(state) {
    const left = TURNS - state.notes.length, word = cap(told(state.lean)) + '.';
    return { word, text: state.held ? `En main : ${NAME[state.held]}. À poser sur un plateau, à gauche ou à droite.` : left === 1 ? 'Dernière pesée. Le greffier a tout noté, au pied de la balance.' : 'Prenez un objet, ou reprenez-en un sur un plateau.', lit: left, of: TURNS, alert: left <= 3 };
  },
  // What is carried or weighed is no longer on the ground; the pans show the rest.
  entities: (state, there) => { const away = [state.held, ...state.left, ...state.right].filter(Boolean).map(name => SPOT + name); return away.length ? there.filter(e => !away.includes(e.id)) : there; },
  valid(state) {
    const { held, left, right, lean, notes } = state, only = names => Array.isArray(names) && names.every(known);
    if (Object.keys(state).sort().join() !== 'held,lean,left,notes,right' || !(held === null || typeof held === 'string' && known(held)) || !only(left) || !only(right)) return false;
    const used = [...left, ...right, ...(held ? [held] : [])];
    if (new Set(used).size !== used.length || lean !== leanOf(left, right) || !lean) return false;
    return Array.isArray(notes) && notes.length < TURNS && notes.every(note => {
      if (typeof note !== 'string' || !/^[a-z+]*\|[a-z+]*$/.test(note)) return false;
      const both = read(note), all = both.flat(); return all.length > 0 && all.length <= ALL.length && all.every(known) && new Set(all).size === all.length && leanOf(...both) !== 0;
    });
  },
};
