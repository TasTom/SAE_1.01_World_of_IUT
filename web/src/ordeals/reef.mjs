// "La marée fantôme": the tide of one evening comes and goes over a corner of the seabed, counted in
// the steps of the traveller. The prints are heard when it is out, the shells open when it is in. The
// way and the wreck stay dry; whoever is caught in between goes back to the last step to empty their boots.
export const LOW = 26, HIGH = 18, TIDES = 4, ROUND = LOW + HIGH;
const PRINTS = ['reef.tale-print1', 'reef.tale-print2', 'reef.tale-print3'], SHELLS = ['reef.tale-shell1', 'reef.tale-shell2', 'reef.tale-shell3'], ALL = [...PRINTS, ...SHELLS], STEP = 'reef.tale-step';
// The ways of the zone that cross it (regions/reef.mjs, `ways` and `decks`), with their half-width, and the wreck.
const WAYS = [[1.5, [[1, 30], [20, 32], [40, 42], [58, 54]]], [0.9, [[20, 32], [22, 42], [20, 52]]], [1, [[40, 42], [36, 64]]]], WRECK = [20, 52, 10, 3.6], EDGE = 0.8;
export const POOLS = [[22, 34, 40, 57], [39, 44, 50, 59]];

const farFrom = (x, y, [ax, ay], [bx, by]) => { const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2))); return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)); };
/** Whether the ghost water covers this spot when it is in. */
export function drowned(x, y) {
  if (y < 32 + (x - 20) * 0.5 || !POOLS.some(([left, top, right, bottom]) => x >= left && x <= right && y >= top && y <= bottom)) return false;
  if (((x - WRECK[0]) / (WRECK[2] + EDGE)) ** 2 + ((y - WRECK[1]) / (WRECK[3] + EDGE)) ** 2 <= 1) return false;
  return !WAYS.some(([wide, line]) => line.slice(1).some((to, i) => farFrom(x, y, line[i], to) <= wide + EDGE));
}
/** Where the tide is: in or out, for how many steps more, and which one it is. */
export function tide(state, steps) {
  const gone = Math.max(0, steps - state.from), turn = gone % ROUND, high = turn >= LOW;
  return { high, left: (high ? ROUND : LOW) - turn, count: Math.floor(gone / ROUND) + 1, over: gone >= TIDES * ROUND };
}

// A step is a tile: what counts is the tile one stands on, not the last inch of the boot.
const inWater = ({ x, y }) => drowned(Math.round(x), Math.round(y));
const steps = n => `${n} pas`, ORDINAL = ['première', 'deuxième', 'troisième', 'quatrième et dernière'];
const FOUND = {
  'reef.tale-print1': 'Deux petits pieds nus, les orteils vers le quai. Elle s\'était retournée. "Tu tiens ?" demande le sable, tout bas.',
  'reef.tale-print2': 'Les talons sont enfoncés. Elle avait de l\'eau jusqu\'à la taille. "Tu tiens toujours ?"',
  'reef.tale-print3': 'Il n\'y a plus que la pointe des pieds. Un pas encore, et elle nageait. "Tu tiens, hein ?"',
  'reef.tale-shell1': 'Le coquillage s\'ouvre. "Je te tiens !" C\'est une voix d\'homme, toute proche. Il sourit, cela s\'entend.',
  'reef.tale-shell2': 'Le coquillage s\'ouvre. "Je te tiens, va !" Derrière la voix, une manivelle tourne à vide.',
  'reef.tale-shell3': 'Le coquillage s\'ouvre. "JE TE TIENS !" C\'est crié de très loin, à pleins poumons, par quelqu\'un qui n\'a rien dans les mains.',
};
const SOAKED = [
  'L\'eau monte. Elle avait prévenu, pourtant. Elle est pâle, froide, polie, et elle vous remplit les deux bottes.',
  'L\'eau remonte. Un poisson transparent sort de votre botte gauche, regarde autour de lui, et y retourne.',
  'Un coup de sifflet, sur le quai. "On ne reste pas au milieu !" Vous étiez au milieu. Vos bottes le savent.',
];
const DRY = 'Pour ne pas être pris, il faut être sur le chemin ou sur l\'épave quand elle arrive. Retournez vider vos bottes à la dernière marche, au bout du quai.';
const left = (state, ids) => ids.filter(id => !state.got.includes(id)).length;
function remaining(state) {
  const prints = left(state, PRINTS), shells = left(state, SHELLS);
  return 'Il reste ' + [prints && `${prints} empreinte${prints > 1 ? 's' : ''}, à marée basse`, shells && `${shells} coquillage${shells > 1 ? 's' : ''}, à marée haute`].filter(Boolean).join(', et ') + '.';
}
const now = at => `Marée ${at.high ? 'haute' : 'basse'}, encore ${steps(at.left)}.`;
const LOST = ['La quatrième marée se retire, et elle remporte vos morceaux. Sans rancune. On ne lui a demandé que de garder.', 'Malo peut la siffler de nouveau. Tant que vous ne marchez pas, l\'eau ne bouge pas : prenez le temps de regarder où sont les choses. Une empreinte au milieu du sable, puis vite au sec. Et gardez la marée haute pour un coquillage.'];

export default {
  quest: 'reef.tale4', area: 'reef.wild',
  begin: ctx => ({ from: ctx.steps, got: [], wet: false, falls: 0 }),
  touch(state, id, ctx) {
    const at = tide(state, ctx.steps);
    if (at.over) return { text: LOST, over: true };
    if (id === STEP) {
      if (state.wet) { state.wet = false; return { text: ['Vous videz vos bottes sur la dernière marche. Il en sort beaucoup d\'eau, et une crevette transparente qui vous salue.', `${remaining(state)} ${now(at)}`] }; }
      return { text: ['La marche est creusée au milieu, par des gens qui attendaient. D\'ici, on voit presque tout.', `${remaining(state)} ${now(at)}`] };
    }
    if (!ALL.includes(id)) return { text: ['L\'anneau de cuivre glisse le long du piquet. Quand il arrive en haut, l\'eau arrive aussi.', `${now(at)} C'est la ${ORDINAL[at.count - 1]}. ${remaining(state)}`] };
    const shell = SHELLS.includes(id);
    if (state.got.includes(id)) return { text: [shell ? 'Celui-ci a déjà répondu. Il se repose.' : 'Celle-ci a déjà posé sa question. Le sable s\'est lissé.', remaining(state)] };
    if (state.wet) return { text: [shell ? 'Vos bottes font floc. Le coquillage se referme, vexé.' : 'Vos bottes font floc. On n\'entend rien d\'autre.', 'Allez d\'abord les vider à la dernière marche, au bout du quai.'] };
    if (shell && !at.high) return { text: ['Le coquillage est fermé. Vous frappez. On ne répond pas à quelqu\'un qui a les pieds secs.', `Il ne s'ouvre qu'à marée haute, dans ${steps(at.left)}. Il y a peut-être une empreinte à écouter d'ici là.`] };
    if (!shell && at.high) return { text: ['L\'eau pâle est passée dessus. On devine deux pieds. On n\'entend rien.', `L'eau se retire dans ${steps(at.left)}.`] };
    state.got.push(id);
    if (state.got.length === ALL.length) return { done: true, text: [FOUND[id], 'Trois questions, trois réponses. L\'eau pâle hésite autour de vos bottes, comme quelqu\'un qui a fini son service et qui n\'ose pas partir.', 'Au bout du quai, un coup de tampon. La marée s\'en va, pour de bon. Rapportez le tout à Malo.'] };
    return { text: [FOUND[id], `${state.got.length} sur ${ALL.length}. ${now(at)}`], log: `${state.got.length} morceau${state.got.length > 1 ? 'x' : ''} sur ${ALL.length}.` };
  },
  choose: () => null,
  step(state, ctx) {
    const at = tide(state, ctx.steps);
    if (at.over) return { text: LOST, over: true };
    if (state.wet) {
      const step = ctx.place(STEP);
      if (Math.hypot(ctx.hero.x - step.x, ctx.hero.y - step.y) > 1.7) return null;
      state.wet = false;
      return { log: 'Vous videz vos bottes sur la dernière marche. Il en sort une crevette transparente, qui vous salue.' };
    }
    if (!at.high || !inWater(ctx.hero)) return null;
    state.wet = true; state.falls++;
    return { text: [SOAKED[(state.falls - 1) % SOAKED.length], DRY] };
  },
  hud(state, ctx) {
    const at = tide(state, ctx.steps), wading = inWater(ctx.hero);
    if (at.over) return null;
    const text = state.wet ? 'Allez les vider à la dernière marche, au bout du quai.'
      : `encore ${steps(at.left)}, ${at.count} sur ${TIDES}. ${at.high ? 'Les coquillages sont ouverts. Restez au sec.' : wading && at.left <= 8 ? 'Au sec, vite : le chemin, ou l\'épave.' : 'Les empreintes parlent.'}`;
    return { word: state.wet ? 'Bottes pleines.' : at.high ? 'Marée haute,' : 'Marée basse,', text, lit: state.got.length, of: ALL.length, alert: state.wet || !at.high && wading && at.left <= 8 };
  },
  // Crabs do not care for that water: they wait elsewhere until it is over.
  entities: (state, list) => list.filter(e => e.type !== 'enemy' || e.x > 56 || e.y > 60),
  valid: state => Object.keys(state).sort().join() === 'falls,from,got,wet' && Number.isInteger(state.from) && state.from >= 0 && typeof state.wet === 'boolean'
    && Number.isInteger(state.falls) && state.falls >= 0 && state.falls <= 999 && Array.isArray(state.got) && state.got.length < ALL.length && state.got.every((id, i) => ALL.includes(id) && state.got.indexOf(id) === i),
};
