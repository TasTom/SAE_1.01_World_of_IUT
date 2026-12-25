// "Quelqu'un pour le reflet": the traveller has no reflection, so they take the place of one. On the
// other bank Alban does what they do, the other way round, and stops where he would touch water or a
// wall. That is how the two get out of step, and back. Both on the pale slabs at once: the road goes on.
import { STAGES, LEFT, RIGHT, WIDE, HIGH, GATE, slab } from '../act.mjs';

const start = n => [RIGHT + STAGES[n].him, STAGES[n].top + HIGH - 1];
/** Whether Alban can stand there: his bank, dry. */
export const dry = (n, x, y) => { const row = STAGES[n].his[y - STAGES[n].top]; return !!row && x >= RIGHT && x < RIGHT + WIDE && row[x - RIGHT] !== '~' && row[x - RIGHT] !== '#'; };
const on = (rows, left, top, [x, y]) => { const [sx, sy] = slab(rows); return Math.max(Math.abs(x - left - sx), Math.abs(y - top - sy)) <= 1; };
const within = (n, [x, y]) => x >= LEFT && x < LEFT + WIDE && y >= STAGES[n].top && y < STAGES[n].top + HIGH;
const both = state => { const { mine, his, top } = STAGES[state.stage]; return [state.was && on(mine, LEFT, top, state.was), on(his, RIGHT, top, state.him)]; };
const SAID = [
  ['Vous posez le pied sur la dalle en même temps que lui. Sous vos semelles, l\'eau se tait, et un morceau de route remonte.', '"Ah", dit Alban, de l\'autre côté. "Il y avait un poirier, ici. On s\'arrêtait. Il disait qu\'il était fatigué, et c\'était pour les poires."'],
  ['Deux pas ensemble, sur deux rives. La route se recoud.', '"Ici, il fallait le porter", dit Alban. Il a mis les bras en rond, sans s\'en apercevoir. "Il faisait semblant de dormir. Il riait dans mon cou."'],
];
const DONE = ['Le dernier pas, vous le faites tous les deux. L\'eau tremble, et pendant une seconde vous voyez ce qu\'il voit : une rue, une lampe, une porte basse.', '"C\'était là", dit Alban. "C\'était là tout le temps."', 'Quand l\'eau redevient calme, il n\'est plus en face. Il est parti devant. Il court presque. La rue est ouverte, au nord : allez le retrouver devant la petite maison.'];
const SHY = 'De l\'autre côté, Alban s\'arrête devant une flaque, et ferme les yeux. Vous, vous avancez.';

export default {
  quest: 'act.tale4', area: 'act.road',
  begin: () => ({ stage: 0, him: start(0), was: null, shy: false }),
  touch: state => ({ text: [`Il reste ${STAGES.length - state.stage} passage${STAGES.length - state.stage > 1 ? 's' : ''}. Alban attend que vous bougiez pour bouger.`, 'Pour reprendre un passage du début, revenez sur le pas étroit qui y mène.'] }),
  choose: () => null,
  step(state, ctx) {
    const cell = [Math.round(ctx.hero.x), Math.round(ctx.hero.y)], n = state.stage;
    // Out of the passage: he goes back to where he waits.
    if (!within(n, cell)) { if (state.was) { state.was = null; state.him = start(n); } return null; }
    if (!state.was) { state.was = cell; return null; }
    const dx = Math.sign(cell[0] - state.was[0]), dy = Math.sign(cell[1] - state.was[1]); if (!dx && !dy) return null;
    state.was = cell; let [x, y] = state.him, halted = false;
    if (dx) { if (dry(n, x - dx, y)) x -= dx; else halted = true; }
    if (dy) { if (dry(n, x, y + dy)) y += dy; else halted = true; }
    state.him = [x, y];
    if (both(state).every(Boolean)) {
      if (n === STAGES.length - 1) return { done: true, text: DONE };
      state.stage = n + 1; state.was = null; state.him = start(n + 1);
      return { text: SAID[n], log: `La route avance : ${n + 1} passage${n ? 's' : ''} sur ${STAGES.length}.` };
    }
    if (halted && !state.shy) { state.shy = true; return { log: SHY }; }
    return null;
  },
  hud(state) {
    const [me, him] = both(state);
    return { word: `Passage ${state.stage + 1} sur ${STAGES.length}.`, lit: state.stage, of: STAGES.length, alert: false,
      text: !state.was ? 'Entrez : Alban fera comme vous, à l\'envers.' : me && !him ? 'Vous y êtes, pas lui. Une flaque l\'arrête, un buisson vous arrête.' : him && !me ? 'Il est sur sa dalle, vous non.' : 'Tous les deux sur les dalles claires, en même temps.' };
  },
  // The stretches of road already walked together are whole again.
  entities: (state, list) => list.filter(e => !(e.type === 'gate' && e.stage < state.stage)).map(e => (e.id === 'act.tale-alban' ? { ...e, x: state.him[0], y: state.him[1], walks: true } : e)),
  valid: state => Object.keys(state).sort().join() === 'him,shy,stage,was' && Number.isInteger(state.stage) && state.stage >= 0 && state.stage < STAGES.length && typeof state.shy === 'boolean'
    && Array.isArray(state.him) && state.him.length === 2 && dry(state.stage, ...state.him) && (state.was === null || Array.isArray(state.was) && state.was.length === 2 && state.was.every(Number.isInteger) && within(state.stage, state.was)),
};
export { GATE };
