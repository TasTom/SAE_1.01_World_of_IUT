// "Chacun son nom": Violette looks at a present and waits to be told who brought it. The traveller touches the
// person, she says the name. Fourteen guests, in a fixed order; a mistake costs nothing but the laugh.
import { GUESTS, ORDER } from '../fete.mjs';

const PRE = 'fete.pre.invite-';
const DONE = ['Elle a dit les quatorze noms. Il y a eu un silence, très long, puis tout le monde s\'est mis à dire le sien et à se répondre, en même temps.',
  'Violette reste debout au bout de la nappe. Elle les regarde les uns après les autres. "Vous êtes venus", dit-elle. Elle le redit, pour voir si c\'est toujours vrai.'];

export default {
  quest: 'fete.tale17', area: 'fete.pre',
  begin: () => ({ got: 0 }),
  touch(state, id) {
    const who = id.startsWith(PRE) ? GUESTS.findIndex(one => one.key === id.slice(PRE.length)) : -1;
    if (who < 0 || state.got >= ORDER.length) return null;
    const wanted = ORDER[state.got];
    if (who !== wanted) return { log: ORDER.indexOf(who) < state.got ? `${GUESTS[who].name} a déjà été appelé. Violette regarde son paquet.` : `"Moi, c'est ${GUESTS[who].name}", dit-on gentiment. Violette regarde à nouveau le paquet.` };
    state.got += 1;
    if (state.got < ORDER.length) return { text: [GUESTS[who].called] };
    return { done: true, text: [GUESTS[who].called, ...DONE] };
  },
  choose: () => null,
  hud(state) {
    const of = ORDER.length, got = state.got;
    return { word: `${got} sur ${of}`, lit: got, of, alert: false, text: got < of ? `Violette regarde : ${GUESTS[ORDER[got]].present}.` : 'Tout le monde a son nom.' };
  },
  // Whoever has been called stands a little differently in the list: the name says so.
  entities: (state, list) => list.map(one => (one.id.startsWith(PRE) && ORDER.indexOf(GUESTS.findIndex(g => g.key === one.id.slice(PRE.length))) < state.got ? { ...one, name: one.name + ', appelé' } : one)),
  valid: state => Object.keys(state).join() === 'got' && Number.isInteger(state.got) && state.got >= 0 && state.got < ORDER.length,
};
