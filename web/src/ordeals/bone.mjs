// The skeleton of Tibia: ten bones in the grass, six hooks on a sheet, four bones too many.
// Nothing is refused: what is assembled gets up, and shows by itself what is wrong with it.
// State: { on: { place: bone }, held: [bones], falls }.
const PLACES = {
  tete: ['La tête', "À la tête", "Il fonce droit devant lui, dans le cadre, puis dans Gaétan. À la place de la tête, # : cela n'a jamais vu personne."],
  dos: ['Le dos', "Au dos", "Il se plie en deux, comme une lettre. À la place du dos, # : cela ne tient rien."],
  poitrine: ['La poitrine', "À la poitrine", "Il respire, et cela siffle de partout. À la place de la poitrine, # : on n'y logerait pas un cœur."],
  avant: ['Les pattes de devant', "Aux pattes de devant", "L'arrière s'en va, l'avant reste couché. Devant, # : cela ne sait pas se lever."],
  arriere: ['Les pattes de derrière', "Aux pattes de derrière", "Il s'assoit. Il ne l'avait pas prévu. Derrière, # : cela ne le porte pas."],
  queue: ['La queue', "À la queue", "Il est content, et cela ne se voit nulle part. À la place de la queue, # : cela ne remue pas."],
};
const BONES = {
  crane: ['le crâne long', "Un crâne long comme une pantoufle. Il est presque tout en nez. À gauche, les dents sont usées, à force de porter toujours la même chose."],
  echine: ['les vingt vertèbres', "Vingt vertèbres en file. C'est long comme un banc. On pourrait s'y asseoir à trois."],
  cotes: ['les côtes en tonneau', "Des côtes larges et basses, en tonneau. Il y avait de la place pour un grand cœur, et pour le souper des autres."],
  avant: ['les pattes torses', "Deux pattes courtes, épaisses, un peu tordues. Les pieds partent en dehors, comme ceux d'un danseur. Les griffes sont limées : cela a beaucoup creusé."],
  arriere: ['les pattes à talon', "Deux pattes courtes, avec un genou et un talon. Elles ont l'habitude de s'asseoir."],
  queue: ['les osselets en sabre', "Dix-huit osselets, du plus gros au plus petit, courbés comme un sabre. Le premier est poli comme une charnière : cela a énormément servi."],
  chat: ['le crâne rond', "Un crâne rond comme une pomme, deux orbites immenses, quatre petites dents en aiguille. Il a l'air de vous juger."],
  brechet: ['la poitrine à quille', "Une poitrine étroite, avec une quille dessous, comme une barque. Elle ne pèse presque rien."],
  ailes: ['les os creux', "Deux os longs, fins, et creux. Vous soufflez dedans : cela fait une note."],
  lievre: ['les pattes en ressort', "Deux pattes immenses, pliées en trois. Vous en lâchez une : elle fait un bond d'un pas."],
};
// What was his: the bone of each place.
const HIS = { tete: 'crane', dos: 'echine', poitrine: 'cotes', avant: 'avant', arriere: 'arriere', queue: 'queue' };
// What goes wrong in its own way: 'place:bone'.
const ODD = {
  'tete:chat': "Il s'étire, il vous regarde, et il regarde ailleurs. Le crâne rond ne va se promener avec personne. Le reste du corps insiste, et le crâne rond s'assoit.",
  'tete:queue': "La tête remue. Elle est très contente. Elle ne sait rien faire d'autre : ce sont les osselets en sabre.",
  'tete:lievre': "Il a deux grandes oreilles, toutes droites, avec un pied au bout. Ce sont les pattes en ressort. Elles frappent le sol, et il tombe dessus.",
  'dos:queue': "Le dos remue. Tout ce qui est accroché dessus remue aussi. Personne ne tient : ce sont les osselets en sabre.",
  'poitrine:brechet': "Il veut aboyer. Cela fait \"cot\". Il en est mortifié. Cela vient de la poitrine à quille.",
  'avant:ailes': "Il court, il bat des pattes de devant, il s'élève d'un empan. Il n'avait rien demandé. Il retombe sur le menton : ce sont les os creux.",
  'arriere:ailes': "Il court, et son derrière s'envole. Il se regarde passer. Ce sont les os creux.",
  'avant:lievre': "Il fait un pas derrière et un bond devant. Il se retrouve debout, très surpris, et il tombe sur le dos : ce sont les pattes en ressort.",
  'arriere:lievre': "Il fait un pas devant et un bond derrière. L'arrière arrive avant l'avant, et le double : ce sont les pattes en ressort.",
  'avant:arriere': "Il s'assoit par-devant. Il a l'air de saluer. Ce sont les pattes à talon.",
  'arriere:avant': "Derrière, il creuse. Il s'enfonce dans la terre à reculons, avec beaucoup d'énergie : ce sont les pattes torses.",
  'queue:crane': "Il se retourne pour voir sa queue. Sa queue le regarde. C'est le crâne long.",
  'queue:chat': "Il se retourne pour voir sa queue. Sa queue le juge. C'est le crâne rond.",
  'queue:echine': "Sa queue est si longue qu'elle passe devant lui. Il la suit. Il tourne en rond : ce sont les vingt vertèbres.",
};
// Four ways of calling that are not the right one: who answers, and what is seen when nobody does.
const CALLS = {
  minou: ["\"Minou, minou...\"", { chat: "Au deuxième \"minou\", le crâne rond se tourne vers vous, puis se détourne. Tout le reste a l'air de ne pas connaître ce mot." }, "Rien. Un os craque, quelque part. On dirait un soupir."],
  grain: ["Secouer une poignée de grain", { brechet: "À chaque grain qui tombe, la poitrine à quille picore dans le vide. Rien d'autre n'a faim de cela.", ailes: "À chaque grain qui tombe, les os creux battent un petit coup. Rien d'autre n'a faim de cela." }, "Rien ne bouge. Gaétan mange un grain, par nervosité."],
  promener: ["\"On va se promener ?\""],
  pied: ["\"Au pied !\"", { queue: "Les osselets en sabre battent deux fois. Le reste ne bouge pas. Il a très bien entendu. Il est du genre têtu." }, "Rien ne bouge. On sent bien, pourtant, que quelqu'un a entendu."],
  mains: ["Frapper dans ses mains", { lievre: "Vous frappez. Les pattes en ressort partent au triple galop, toutes seules. Elles reviennent au bout d'un moment, l'air de rien." }, "Rien ne bouge, sauf Gaétan."],
};
const MANY = ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six'];
const FALLS = 4, HANDS = 2, SHEET = 'bone.tale-cadre', GRASS = 'bone.tale-os-';
const places = Object.keys(PLACES), name = bone => BONES[bone][0], has = (table, key) => Object.hasOwn(table, key);
const full = state => places.every(place => state.on[place]), hung = state => places.filter(place => state.on[place]);
const list = names => (names.length > 1 ? names.slice(0, -1).join(', ') + ' et ' + names.at(-1) : names[0]);

/** What is seen on the sheet, and what can be done there. */
function sheet(state, first = []) {
  const on = hung(state), empty = places.filter(place => !state.on[place]);
  const text = [...first];
  text.push(on.length ? 'Au drap. ' + on.map(place => `${PLACES[place][0]} : ${name(state.on[place])}.`).join(' ') : 'Six crochets, et rien dessus. Gaétan a écrit les places à la craie : la tête, le dos, la poitrine, les pattes de devant, celles de derrière, la queue.');
  if (!empty.length && !first.length) text.push('Les six crochets sont pris. Il reste à trouver comment l\'appeler.');
  else if (!state.held.length) text.push(`Il manque ${empty.length > 1 ? MANY[empty.length] + ' morceaux' : 'un morceau'}. Les autres os sont dans l'herbe, autour.`);
  return { text, choices: [
    ...(full(state) ? [{ label: 'L\'appeler', pick: 'call' }] : []),
    ...state.held.map(bone => ({ label: `Accrocher ${name(bone)}`, pick: 'hang:' + bone })),
    ...(on.length && state.held.length < HANDS ? [{ label: 'Décrocher un os', pick: 'unhook' }] : []),
  ] };
}
/** It hears the word, and gets up as it was put together. */
function rise(state) {
  const wrong = places.filter(place => state.on[place] !== HIS[place]);
  if (!wrong.length) return { done: true, text: [
    "\"On va se promener ?\" Vous n'avez pas fini la phrase. Tout se décroche en même temps, et cela retombe sur quatre toutes petites pattes. C'est un chien. Un basset. Il est très long, et il est très pressé.",
    "Il s'étire devant, il s'étire derrière, et il remue la queue, avec un bruit de castagnettes. Il lui manque les oreilles. Cela ne se garde pas, les oreilles. On voit très bien où elles étaient.",
    "Il va gratter au pied d'une côte, revient, et pose une chaussure d'enfant devant Gaétan. Puis il regarde vers l'ouest, il fait trois pas, et il attend."] };
  state.falls++;
  const seen = ["\"On va se promener ?\" Tout se décroche d'un coup, et cela se lève.", ...wrong.slice(0, 2).map(place => ODD[place + ':' + state.on[place]] || PLACES[place][2].replace('#', name(state.on[place])))];
  if (state.falls >= FALLS) return { over: true, text: [...seen, 'C\'est la quatrième chute. Gaétan se précipite pour aider, et marche sur le drap. Les dix os repartent dans l\'herbe.', 'Il s\'excuse déjà. Retournez le voir : il donnera un autre départ.'] };
  const left = FALLS - state.falls;
  return sheet(state, [...seen, `Tout retombe. Vous raccrochez les six os comme ils étaient. ${wrong.length > 1 ? `Il y en a ${MANY[wrong.length]} qui ne vont pas` : 'Un seul ne va pas'}. ${left > 1 ? `Encore ${MANY[left]} chutes` : 'Encore une chute'}, et Gaétan voudra aider.`]);
}

export default {
  quest: 'bone.tale3', area: 'bone.wild',
  begin: () => ({ on: {}, held: [], falls: 0 }),
  touch(state, id) {
    if (id === SHEET) return sheet(state);
    const bone = id.startsWith(GRASS) ? id.slice(GRASS.length) : ''; if (!has(BONES, bone)) return null;
    const free = state.held.length < HANDS;
    return { text: [BONES[bone][1], ...(free ? [] : [`Vous avez déjà ${list(state.held.map(name))}, un par main.`])],
      choices: [...(free ? [{ label: `Prendre ${name(bone)}`, pick: 'take' }] : state.held.map(other => ({ label: `Le prendre, et reposer ${name(other)}`, pick: 'swap:' + other }))), { label: 'Laisser', pick: 'leave' }] };
  },
  choose(state, id, pick) {
    const [what, one, two] = String(pick).split(':');
    if (id !== SHEET) {
      const bone = id.slice(GRASS.length); if (!has(BONES, bone) || state.held.includes(bone) || places.some(place => state.on[place] === bone)) return null;
      if (what === 'swap' && state.held.includes(one)) state.held = state.held.filter(other => other !== one);
      else if (what !== 'take' || state.held.length >= HANDS) return null;
      state.held.push(bone); return { log: `En main : ${list(state.held.map(name))}.` };
    }
    if (what === 'hang' && state.held.includes(one)) {
      if (!has(PLACES, two || '')) return { text: [BONES[one][1], 'Où l\'accrochez-vous ?'],
        choices: places.map(place => ({ label: PLACES[place][1] + (state.on[place] ? `, contre ${name(state.on[place])}` : ''), pick: `hang:${one}:${place}` })) };
      // A place already taken gives back what hung there.
      const before = state.on[two]; state.held = state.held.filter(bone => bone !== one); if (before) state.held.push(before); state.on[two] = one;
      return sheet(state);
    }
    if (what === 'unhook' && state.held.length < HANDS) {
      if (!state.on[one]) return { text: ['Lequel décrochez-vous ?'], choices: hung(state).map(place => ({ label: `${PLACES[place][0]} : ${name(state.on[place])}`, pick: 'unhook:' + place })) };
      state.held.push(state.on[one]); delete state.on[one]; return sheet(state);
    }
    if (what === 'call' && full(state)) {
      if (one === 'promener') return rise(state);
      if (!has(CALLS, one || '')) return { text: ['Le drap remue un peu. Il n\'y a pas de vent.', 'Qu\'est-ce qui le ferait se lever ? Tout dépend de ce que c\'est.'], choices: Object.entries(CALLS).map(([call, [label]]) => ({ label, pick: 'call:' + call })) };
      const [, answers, silence] = CALLS[one], heard = places.map(place => answers[state.on[place]]).filter(Boolean);
      return sheet(state, heard.length ? heard : [silence]);
    }
    return null;
  },
  hud: state => ({ word: 'En main :', text: state.held.length ? list(state.held.map(name)) + (full(state) ? '. Le drap est complet.' : '.') : full(state) ? 'rien. Le drap est complet : appelez.' : 'rien. Cherchez dans l\'herbe, autour du drap.', lit: hung(state).length, of: places.length }),
  // What is carried or hung is no longer in the grass.
  entities(state, there) {
    const gone = new Set([...state.held, ...Object.values(state.on)].map(bone => GRASS + bone));
    return there.filter(e => !gone.has(e.id));
  },
  valid(state) {
    if (Object.keys(state).sort().join() !== 'falls,held,on' || !Array.isArray(state.held) || state.held.length > HANDS || !state.on || typeof state.on !== 'object' || Array.isArray(state.on)) return false;
    const used = [...state.held, ...Object.values(state.on)];
    return Object.keys(state.on).every(place => has(PLACES, place)) && used.every(bone => typeof bone === 'string' && has(BONES, bone)) && new Set(used).size === used.length && Number.isInteger(state.falls) && state.falls >= 0 && state.falls < FALLS;
  },
};
