// "Poser une rue": six front doors, nine plots on a beach, and what each neighbour wants of the others. A door
// is carried on the back, one at a time, and put down or swapped. A lantern is lit over whoever is happy.
// What is wanted depends on what was decided at sea; every way was tried (tests/ordeal-large.test.mjs).
import { DOORS, PLOTS, RACK, doorName, happy, wayOf } from '../large.mjs';

const PRE = 'large.greve.', wayFrom = bits => ({ keep: !!(bits & 1), boat: !!(bits & 2), stays: !!(bits & 4) }), bitsOf = ({ keep, boat, stays }) => (keep ? 1 : 0) + (boat ? 2 : 0) + (stays ? 4 : 0);
// In their own words, the first time their door is lifted.
const SAID = {
  pelagie: ({ keep }) => (keep ? `"Au bord de l'eau", dit Pélagie. "Le dimanche, je prends la barque. Et je veux qu'on voie ma lampe en revenant."` : `"Au milieu", dit Pélagie. "Au rang du milieu, avec au moins deux voisins contre moi. J'ai assez compté de loin."`),
  honore: () => `"Le plus loin possible de Pélagie", dit Honoré. "Plus loin que tous les autres. Ce n'est pas contre elle. C'est ma dernière lettre de la tournée. Je veux avoir à marcher."`,
  albertine: ({ stays }) => (stays ? `Honoré déroule le paillasson. "Elle a dit : tout à l'est, là où le jour commence", dit-il. "Même si elle n'est pas là. Surtout si elle n'est pas là."` : `"Tout à l'est", dit Albertine. "Le jour commence par là, et mon pain aussi."`),
  philemon: ({ stays }) => (stays ? `"Contre la place d'Albertine", dit Philémon. "Je me suis plaint de l'odeur pendant onze ans. Je voudrais être le premier à la sentir, si elle passe."` : `"Pas au bord de l'eau, la craie prend l'humidité", dit Philémon. "Et pas à côté d'Albertine. On ne peut pas enseigner les fractions dans une odeur de brioche."`),
  josse: () => `"Contre la dune", dit Josse. "Au dernier rang. S'il y en avait un autre derrière, je prendrais l'autre."`,
  colline: ({ boat }) => (boat ? `"Au rang de l'eau", dit Colline. "J'ai un bateau à surveiller. Il est petit. Il pourrait avoir peur."` : `"Une porte à gauche, une porte à droite", dit Colline. "Juste contre. Pour le dimanche. On me l'a dit."`),
};
// The same in a few words, for the gauge.
const WISH = {
  pelagie: ({ keep }) => (keep ? `Pélagie : au rang de l'eau.` : `Pélagie : au rang du milieu, avec deux voisins contre elle.`), honore: () => `Honoré : plus loin de Pélagie que toutes les autres portes.`,
  albertine: ({ stays }) => (stays ? `Le paillasson : tout à l'est.` : `Albertine : tout à l'est.`), philemon: ({ stays }) => (stays ? `Philémon : à côté du paillasson d'Albertine.` : `Philémon : ni au rang de l'eau, ni à côté d'Albertine.`),
  josse: () => `Josse : au rang de la dune.`, colline: ({ boat }) => (boat ? `Colline : au rang de l'eau.` : `Colline : une porte à gauche, une porte à droite.`),
};
const DONE = [`La sixième lanterne s'allume. Personne ne bouge. Personne n'ose.`, `"C'est droit ?" demande Pélagie. Ce n'est pas droit du tout. Tout le monde dit que c'est très droit.`,
  `Alors chacun ouvre sa porte, entre, et la referme. On les voit très bien, de l'autre côté. Ils sont debout dans le sable, et ils ont l'air d'écouter.`, `Au bout d'un moment, une porte se rouvre. C'est Colline. "Je voulais juste vérifier que vous étiez encore là", dit-elle.`];

const at = state => DOORS.map((_, i) => state.plots.indexOf(i));
/** Who is happy where they are now, one answer for each door. */
export const content = state => { const now = at(state), way = wayFrom(state.way); return DOORS.map(who => happy(who, now, way)); };
const lift = (state, who, said) => { state.held = who; const fresh = !(state.met >> who & 1); state.met |= 1 << who; return fresh ? { text: [SAID[DOORS[who]](wayFrom(state.way))] } : said; };

export default {
  quest: 'large.tale9', area: 'large.greve',
  begin: ctx => ({ plots: PLOTS.map(() => -1), held: -1, met: 0, way: bitsOf(wayOf(ctx.chose)) }),
  touch(state, id) {
    const key = id.startsWith(PRE) ? id.slice(PRE.length) : '', name = who => doorName(DOORS[who], !!(state.way & 4));
    if (key.startsWith('porte-')) {
      const who = DOORS.indexOf(key.slice(6)); if (who < 0 || state.held === who || state.plots.includes(who)) return null;
      // A second one is not lifted: the first is laid back where it came from.
      const back = state.held; return lift(state, who, { log: back < 0 ? `${name(who)} est sur votre dos.` : `Vous reposez l'autre, et vous prenez : ${name(who)}.` });
    }
    const plot = key.startsWith('place-') ? Number(key.slice(6)) : -1; if (!Number.isInteger(plot) || plot < 0 || plot >= PLOTS.length) return null;
    const there = state.plots[plot], held = state.held;
    if (held < 0 && there < 0) return { log: `Un emplacement libre, au rang ${['de la dune', 'du milieu', "de l'eau"][Math.floor(plot / 3)]}.` };
    if (held < 0) { state.plots[plot] = -1; return lift(state, there, { log: `${name(there)} est sur votre dos.` }); }
    state.plots[plot] = held; state.held = -1;
    if (there >= 0) return lift(state, there, { log: `Vous posez l'une, et vous prenez l'autre : ${name(there)}.` });
    if (content(state).every(Boolean)) return { done: true, text: DONE };
    return { log: content(state)[held] ? `${name(held)} : la lanterne s'allume.` : `${name(held)} : la lanterne reste éteinte.` };
  },
  choose: () => null,
  hud(state) {
    const glad = content(state), way = wayFrom(state.way), lit = glad.filter(Boolean).length, sad = state.held >= 0 ? state.held : DOORS.findIndex((_, i) => state.plots.includes(i) && !glad[i]);
    return { word: `${lit} sur 6`, lit, of: 6, alert: false, text: sad >= 0 ? WISH[DOORS[sad]](way) : lit ? 'Il reste des portes couchées sur le sable.' : 'Les portes sont couchées près du ponton. Prenez-en une.' };
  },
  // A door leaves the sand once it is taken; a plot bears the name of what stands on it; and one is carried.
  entities(state, list, ctx) {
    const stays = !!(state.way & 4), away = who => state.held === who || state.plots.includes(who);
    const seen = list.filter(e => !(e.id.startsWith(PRE + 'porte-') && away(DOORS.indexOf(e.id.slice(PRE.length + 6)))))
      .map(e => { const there = e.id.startsWith(PRE + 'place-') ? state.plots[Number(e.id.slice(PRE.length + 6))] : -1; return there >= 0 ? { ...e, name: doorName(DOORS[there], stays) } : e; });
    return state.held < 0 ? seen : [...seen, { id: PRE + 'portee', x: ctx.hero.x, y: ctx.hero.y, type: 'notice', glyph: '+', name: doorName(DOORS[state.held], stays), look: 'large-portee', text: [], walks: true, passing: true }];
  },
  valid(state) {
    const whole = (n, low, high) => Number.isInteger(n) && n >= low && n <= high;
    if (Object.keys(state).sort().join() !== 'held,met,plots,way' || !Array.isArray(state.plots) || state.plots.length !== PLOTS.length || !whole(state.held, -1, 5) || !whole(state.met, 0, 63) || !whole(state.way, 0, 7)) return false;
    const used = [...state.plots, state.held].filter(n => n !== -1); return state.plots.every(n => whole(n, -1, 5)) && new Set(used).size === used.length && used.every(n => state.met >> n & 1);
  },
};
/** Where a door waits before it is taken, for the tests. */
export const rackOf = who => RACK[DOORS.indexOf(who)];
