// The timetable. The small clock of the statue goes back ten minutes at a time, as far as twenty
// past three, and the square takes the places it had then. A note pinned to Isidore's basket goes
// from hand to hand: whoever holds it gives it to the first person they touch. It must be against
// Rosalie at ten past four. One minute out of six will do, and it can be read on the square.
const TIMES = ['3 h 20', '3 h 30', '3 h 40', '3 h 50', '4 h 00', '4 h 10'], LAST = 5;
// Where people stand. A corner has two places, side by side. `west`: against Isidore. `east`: against Rosalie.
const SPOTS = { west: [[82, 64]], east: [[109, 74]], street: [[97, 66], [98, 66]], foot: [[93, 74], [94, 74]], shutters: [[100, 75], [101, 75]], pump: [[104, 70], [105, 70]], bakery: [[89, 72]], near: [[106, 73]] };
const ROUTES = {
  kid: ['west', 'shutters', 'east', 'foot', 'pump', 'west'],
  bread: ['street', 'west', 'street', 'shutters', 'bakery', 'pump'],
  sweep: ['foot', 'shutters', 'street', 'foot', 'west', 'near'],
  nurse: ['east', 'pump', 'west', 'shutters', 'pump', 'east'],
  dog: ['pump', 'east', 'bakery', 'west', 'shutters', 'bakery'],
};
const WHO = Object.keys(ROUTES), STATUE = 'hour.tale-statue', BASKET = 'hour.tale-basket', idOf = who => 'hour.tale-' + who, whoIs = id => WHO.find(who => idOf(who) === id);
const NAMES = { kid: 'l\'enfant au cerceau', bread: 'la porteuse de pain', sweep: 'le ramoneur', nurse: 'la nourrice', dog: 'le chien' };
const AT = { west: 'contre Isidore', pump: 'près de la pompe, à l\'est de la statue', bakery: 'derrière le fournil, à l\'ouest de la statue', near: 'à cinq pas de Rosalie' };

const SEEN = {
  kid: ['Le cerceau tourne autour d\'Isidore, qui n\'a encore tricoté que deux rangs. "C\'est pour quoi faire ?"', 'L\'enfant et le ramoneur se serrent la main. Elles sont toutes les deux noires, maintenant.', 'L\'enfant est tout seul contre Rosalie, le nez en l\'air, sous les deux glaces. Il y a une goutte. Elle ne tombe pas.', 'L\'enfant est sur les épaules du ramoneur, pour voir l\'heure de plus près. Il se tient à ses oreilles.', 'L\'enfant pousse le landau avec la nourrice. Chacun son côté. Cela va moins droit.', 'L\'enfant tire Isidore par la manche. La question est restée en l\'air. C\'est sûrement : "C\'est encore long ?"'],
  bread: ['Elle compte ses pains au milieu de la grand-rue, toute seule. Treize. Elle recompte.', 'Elle est penchée contre Isidore, sur le tricot. Ses lèvres disent : "Une maille à l\'endroit."', 'Elle vend un pain au ramoneur. La pièce est encore entre leurs deux mains.', 'Elle tend un croûton à la nourrice, pour le bébé. Leurs doigts se touchent.', 'Elle est à la porte de derrière du fournil, pour la deuxième fournée. Elle la pousse du pied. Il n\'y a personne pour la lui tenir.', 'Elle est assise près de la pompe, sa planche vide sur les genoux. Elle a enlevé un soulier. Elle n\'attend plus personne.'],
  sweep: ['Il est assis tout seul au pied de la statue, son hérisson sur les genoux. Il attend d\'avoir envie de travailler.', 'Il serre la main de l\'enfant, très sérieusement, comme entre collègues.', 'Il achète un pain à la porteuse. Il tient la pièce par le bord, pour ne pas la salir.', 'Il porte l\'enfant sur ses épaules. Deux petites mains lui tiennent les oreilles.', 'Il s\'est arrêté contre Isidore, et il touche la laine du bout du doigt. Il y a une maille noire, depuis.', 'Il marche vers Rosalie, tout seul. Il lui reste cinq pas. Il a l\'air de vouloir une glace.'],
  nurse: ['Elle s\'est arrêtée contre Rosalie, qui paie ses deux glaces. Le bébé est pour la fraise.', 'Elle est toute seule à la pompe. Elle rince un hochet.', 'Elle demande à Isidore si cette laine-là gratte. Le bébé a attrapé le bout du fil.', 'Elle prend un croûton des mains de la porteuse de pain. C\'est pour le bébé, qui n\'a pas de dents.', 'Elle a laissé un côté du landau à l\'enfant. Elle garde l\'autre, par prudence.', 'Elle est tout contre Rosalie. Dans le landau, le bébé regarde les deux glaces. Il n\'a pas cligné des yeux depuis vingt ans.'],
  dog: ['Il boit à la pompe, tout seul. On ne sait pas qui a pompé.', 'Il est assis contre Rosalie. Il regarde la fraise, puis Rosalie, puis la vanille.', 'Il sort du fournil avec une saucisse. On ne vend pas de saucisses, au fournil.', 'Il est contre Isidore, la saucisse en travers de la gueule. Il cherche du papier pour l\'emballer.', 'Il gratte entre deux pavés, tout seul. Il a quelque chose à cacher.', 'Il est couché sur un petit tas de terre, derrière le fournil, l\'air de rien.'],
};
const TAKES = {
  kid: 'L\'enfant décroche le mot, le lit à l\'envers, et part en courant derrière son cerceau.', bread: 'La porteuse de pain se redresse, voit le mot, et le glisse entre deux pains.', nurse: 'La nourrice pose le mot sur la couverture, à côté du hochet.',
  dog: 'Le chien prend le mot, très délicatement, et l\'enroule autour de la saucisse.', sweep: 'Le ramoneur essuie ses doigts, prend le mot, et le range sous son chapeau.',
};
const GIVES = {
  'kid>sweep': 'L\'enfant serre la main du ramoneur. Le mot change de main, et devient un peu gris.', 'sweep>bread': 'Le ramoneur paie son pain. Il donne la pièce, et le mot avec.', 'bread>nurse': 'La porteuse de pain le donne à la nourrice, avec le croûton.', 'nurse>kid': 'Un côté du landau pour l\'enfant, et le mot avec. La nourrice est contente d\'avoir une main libre.',
  'bread>sweep': 'La porteuse de pain rend la monnaie au ramoneur. Le mot est dans la monnaie.', 'sweep>kid': 'Un coin de papier dépasse du chapeau du ramoneur. L\'enfant, sur ses épaules, le tire. C\'est plus fort que tout.', 'kid>nurse': 'Il faut deux mains pour pousser un landau. L\'enfant donne le mot à la nourrice.', 'nurse>bread': 'La nourrice prend le croûton. Elle donne le mot en échange, pour être polie.',
};
// Only these two are ever alone with it before ten past four.
const KEEPS = {
  bread: 'La porteuse de pain est toute seule. Le mot reste avec elle.', dog: 'Le chien est tout seul, et il tient à le rester.',
};
const FAILS = {
  kid: ['L\'enfant rapporte le mot. À Isidore. Il a fait tout le tour de la place, par cinq mains. L\'enfant est très fier.', 'À 3 h 40, l\'enfant était contre Rosalie. Mais à 3 h 30, le mot était déjà parti dans une poignée de main.'],
  bread: ['Plus personne ne passe. La journée de la porteuse de pain est finie, et celle du mot aussi.', 'Après 3 h 50, elle ne touche plus personne. Celle qui finit contre Rosalie, ce n\'est pas elle.'],
  dog: ['Le chien ne donne rien à personne. Il a caché la saucisse, avec son emballage.', 'Isidore avait un doute, à propos du chien. Il ne faut pas qu\'il passe le premier.'],
  sweep: ['Le ramoneur marche vers Rosalie, le mot sous son chapeau. Il lui manque cinq pas. À quatre heures vingt, il y était.', 'Il n\'y a pas eu de quatre heures vingt. Le mot est parti trop tard.'],
};

const spotOf = (who, time) => ROUTES[who][time];
const beside = (spot, time, not) => WHO.find(who => who !== not && spotOf(who, time) === spot);
/** Whose hands the note goes through when it leaves at `start`: one name for each time, until `until`. */
function hands(start, until = LAST) {
  const held = [beside('west', start)];
  for (let time = start + 1; time <= until; time++) { const last = held.at(-1), met = last === 'dog' ? null : beside(spotOf(last, time), time, last); held.push(met && met !== 'dog' ? met : last); }
  return held;
}
const upper = text => text[0].toUpperCase() + text.slice(1);
const NEXT = [{ label: 'Dix minutes plus tard', pick: 'then' }];
// One look at the square while the note travels.
function onTheWay(state) {
  const { start, time } = state, held = hands(start, time), who = held.at(-1), before = held.at(-2);
  return { text: [`${TIMES[time]}.`, time === start ? TAKES[who] : before !== who ? GIVES[before + '>' + who] : KEEPS[who]], choices: NEXT };
}
// The panel hides the square: the statue, who stands higher, says who touches whom in the middle of it.
const MIDDLE = { street: 'dans la grand-rue', foot: 'au pied de la statue', shutters: 'contre les volets', pump: 'à la pompe', bakery: 'derrière le fournil', near: 'à cinq pas de Rosalie' };
const between = time => Object.keys(MIDDLE).map(spot => [spot, WHO.filter(who => spotOf(who, time) === spot)]).filter(([, there]) => there.length)
  .map(([spot, there]) => `${there.map(who => NAMES[who]).join(' et ')}, ${there.length > 1 ? 'ensemble' : 'sans personne'}, ${MIDDLE[spot]}`).join(' ; ');
function dial(state) {
  const { time } = state, tell = (spot, name) => { const who = beside(spot, time); return who ? `contre ${name}, ${NAMES[who]}` : `contre ${name}, personne`; };
  return { text: [time === LAST ? `${TIMES[time]}. L'aiguille n'ira pas plus loin. Après, il n'y a rien. Pas encore.` : time ? `${TIMES[time]}. Clac. Toute la place a changé de pied.` : `${TIMES[time]}. Clac. L'aiguille bute. Avant, elle ne se souvient plus.`,
    `D'ici, on voit jusqu'aux deux bouts : à l'ouest, ${tell('west', 'Isidore')} ; à l'est, ${tell('east', 'Rosalie')}. Et entre les deux : ${between(time)}.`],
  choices: [...(time ? [{ label: 'Reculer de dix minutes', pick: 'back' }] : []), ...(time < LAST ? [{ label: 'Avancer de dix minutes', pick: 'on' }] : [])] };
}

export default {
  quest: 'hour.tale4', area: 'hour.wild',
  // `held`: who kept the note, or 'you'. `start`: when it left, while it is on its way.
  begin: () => ({ time: LAST, held: 'you', start: null }),
  touch(state, id) {
    if (state.start !== null) return onTheWay(state);
    const { time, held } = state, who = whoIs(id);
    if (id === STATUE) return held === 'you' ? dial(state) : { text: ['Vous posez la main sur l\'aiguille, et vous la retirez.', `Le mot traîne encore dans une poche. Si vous remontez le temps, il remontera avec. Allez d'abord le reprendre : ${NAMES[held]}, ${AT[spotOf(held, LAST)]}.`] };
    if (id === BASKET) {
      if (held !== 'you') return { text: [`L'épingle est là. Le mot, non. Il est resté avec ${NAMES[held]}, ${AT[spotOf(held, LAST)]}.`] };
      const first = beside('west', time);
      if (time === LAST) return { text: [`Il est ${TIMES[time]}. ${upper(NAMES[first])} est là, mais après quatre heures dix, plus personne ne bouge. Le mot n'irait nulle part.`, 'Il faut d\'abord reculer l\'horloge de la statue, à l\'est.'] };
      return { text: [`Il est ${TIMES[time]}. Contre Isidore, il y a ${NAMES[first]}. Le mot partira par là.`, 'Une fois épinglé, il ne vous écoutera plus. Vous avez bien regardé qui touche qui ?'], choices: [{ label: `Épingler le mot, à ${TIMES[time]}`, pick: 'pin' }] };
    }
    if (!who) return null;
    if (held === who) { state.held = 'you'; return { text: [SEEN[who][time], who === 'dog' ? 'Vous creusez. Le chien regarde ailleurs. Le mot sent la saucisse, mais il se lit encore.' : `Vous reprenez le mot, avec beaucoup d'excuses. Un coin est corné.`, 'L\'horloge de la statue est toujours à 4 h 10. Reculez-la, et regardez bien avant de recommencer.'], log: 'Le mot d\'Isidore est de nouveau dans votre poche.' }; }
    return { text: [`${TIMES[time]}. ${SEEN[who][time]}`] };
  },
  choose(state, id, pick) {
    if (state.start !== null) {
      if (pick !== 'then') return onTheWay(state);
      if (state.time < LAST) state.time++;
      const who = hands(state.start, state.time).at(-1);
      if (state.time < LAST) return onTheWay(state);
      if (spotOf(who, LAST) === 'east') return { done: true, text: ['4 h 10. La nourrice s\'arrête tout contre Rosalie, et lui tend le mot. Rosalie a une glace dans chaque main.', 'Alors la nourrice le lui glisse dans la poche, et lui dit quelque chose. Rosalie regarde le grand cadran. Elle n\'a pas entendu.', 'Tout s\'arrête, comme d\'habitude. Le mot est dans cette poche depuis vingt ans. Il faudrait le lui dire.'] };
      const from = state.start;
      state.held = who; state.start = null;
      return { text: [`${TIMES[LAST]}.`, ...FAILS[who], `Allez reprendre le mot : ${NAMES[who]}, ${AT[spotOf(who, LAST)]}. Puis revenez à l'horloge.`], log: `Le mot est parti à ${TIMES[from]}, et n'est pas arrivé.` };
    }
    if (id === STATUE && state.held === 'you' && (pick === 'back' && state.time || pick === 'on' && state.time < LAST)) { state.time += pick === 'back' ? -1 : 1; return dial(state); }
    if (id === BASKET && pick === 'pin' && state.held === 'you' && state.time < LAST) { state.start = state.time; return onTheWay(state); }
    return null;
  },
  // Whoever walks away while the note travels is told the rest.
  step: state => (state.start === null ? null : onTheWay(state)),
  hud: state => ({ word: TIMES[state.time], text: state.start !== null ? 'Le mot passe de main en main.' : state.held === 'you' ? 'Le mot est dans votre poche.' : `Le mot est chez ${NAMES[state.held]}, ${AT[spotOf(state.held, LAST)]}.`, lit: state.time + 1, of: TIMES.length }),
  entities: (state, list) => list.map(e => {
    const who = whoIs(e.id); if (!who) return e;
    const spot = spotOf(who, state.time), place = SPOTS[spot].length > 1 ? WHO.filter(one => spotOf(one, state.time) === spot).indexOf(who) : 0;
    const [x, y] = SPOTS[spot][place]; return { ...e, x, y, walks: true };
  }),
  valid(state) {
    if (!state || Object.keys(state).sort().join() !== 'held,start,time') return false;
    const { time, held, start } = state, whole = (v, most) => Number.isInteger(v) && v >= 0 && v <= most;
    if (!whole(time, LAST)) return false;
    if (start !== null) return whole(start, LAST - 1) && held === 'you' && time >= start && time < LAST;
    return held === 'you' || time === LAST && Object.hasOwn(FAILS, held);
  },
};
