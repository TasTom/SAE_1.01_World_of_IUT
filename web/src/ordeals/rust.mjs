// The sorting of the leaves (rust.tale3): ten written leaves in four heaps, five baskets, three stones.
// One leaf at a time. The wind comes back every so many steps and takes the last leaf laid down,
// unless a stone holds it. The writing says whose it is; what is written often says the contrary.
const GUST = 40, GUSTS = 12, STONES = 3;
const HEAPS = { 'rust.tale-heap-sign': 'près de la pancarte', 'rust.tale-heap-bank': 'du talus', 'rust.tale-heap-middle': 'du milieu', 'rust.tale-heap-road': 'du bord de la route' };
const BASKETS = {
  'rust.tale-basket-toinette': { to: 'Toinette', seen: "Le panier de Toinette. Son nom est écrit dessus. Le point, derrière, a percé l'osier." },
  'rust.tale-basket-ursule': { to: 'Ursule', seen: "Le panier d'Ursule. L'anse colle, et elle garde la trace d'un pouce rose." },
  'rust.tale-basket-firmin': { to: 'Firmin', seen: "Le panier de Firmin. Un crayon pend à une ficelle. Sur l'étiquette, les lettres sont couchées." },
  'rust.tale-basket-evariste': { to: 'Évariste', seen: "Le panier d'Évariste. On a collé l'étiquette avec de la cire." },
  'rust.tale-basket-leopold': { to: 'Léopold', seen: "Le panier de Léopold. L'étiquette est vide. Il faut la retourner pour lire son nom." },
};
const T = 'rust.tale-basket-toinette', U = 'rust.tale-basket-ursule', F = 'rust.tale-basket-firmin', E = 'rust.tale-basket-evariste', L = 'rust.tale-basket-leopold';
const [H1, H2, H3, H4] = Object.keys(HEAPS);
// name: how one calls it. seen: the hand and the stains. read: the words. hint: said when it is in the wrong basket.
const LEAVES = {
  lampes: { of: E, heap: H1, name: "la feuille aux sept lampes", seen: "Une goutte de cire a séché sur le coin.", read: "\"Sept lampes. J'ai recompté : sept. Et si j'en oubliais une, qui le verrait ?\"", hint: "Celle des sept lampes : tout le monde peut compter. Regardez plutôt ce qui a coulé dans le coin." },
  nom: { of: T, heap: H1, name: "la feuille du nom", seen: "Après chaque phrase, le point a fait un trou bien rond.", read: "\"Oui. Et tu gardes ton nom. C'est le mien qui change.\"", hint: "Celle du nom : passez le doigt sur les points. Quelqu'un appuie très fort." },
  pots: { of: U, heap: H1, name: "la feuille des neuf pots", seen: "Elle colle aux doigts. Elle voudrait rester.", read: "\"Neuf pots. Non, huit. On m'en a mangé un.\"", hint: "Celle des neuf pots : ce n'est pas le compte qui importe, c'est qu'elle colle." },
  tarte: { of: F, heap: H2, name: "la feuille de la tarte", seen: "Toutes les lettres sont couchées du même côté, comme de l'herbe.", read: "\"Une tarte à la fenêtre. Douze parts. Onze.\"", hint: "Celle de la tarte : ne regardez pas la tarte. Regardez de quel côté tombent les lettres." },
  echelle: { of: L, heap: H2, name: "la feuille de l'échelle", seen: "Devant, il n'y a rien. C'est écrit au dos.", read: "\"Il y a une échelle chez Évariste. Elle serait bien ici, ce soir. Je la rapporterai.\"", hint: "Celle de l'échelle : elle parle d'Évariste, elle n'est pas de lui. Il aurait écrit devant." },
  heure: { of: E, heap: H3, name: "la feuille de l'heure", seen: "Le bord est roussi, et cela sent la mèche.", read: "\"Il est quelle heure, quand il fait orange toute la journée ?\"", hint: "Celle de l'heure : sentez-la. On a écrit cela tout près d'une flamme." },
  pommes: { of: U, heap: H3, name: "la feuille des pommes", seen: "Un pouce rose est imprimé dans la marge.", read: "\"Pommes, quinze livres. Sucre, autant. Patience, le double.\"", hint: "Celle des pommes : beaucoup de gens parlent de pommes. Une seule a le pouce rose." },
  elle: { of: T, heap: H3, name: "la feuille qui dit oui", seen: "Les points ont traversé. On voit le jour au travers.", read: "\"Oui. Ça ne lui enlève rien, à elle. Elle, c'est elle.\"", hint: "Celle qui dit oui : regardez le jour au travers. Il passe par les points." },
  coccinelle: { of: F, heap: H4, name: "la feuille de la coccinelle", seen: "Les lettres ont pris le vent. Elles dorment sur le côté.", read: "\"Coccinelle. Sept points. Recomptée : sept.\"", hint: "Celle de la coccinelle : les lettres dorment. Qui écrit debout, contre le vent ?" },
  crochet: { of: L, heap: H4, name: "la vieille feuille", seen: "Elle est toute petite, et repliée cent fois. C'était écrit au dos, très gros.", read: "Il n'y a plus de phrase. L'encre a été bue. Tout au bout, il reste un crochet, et un point dessous.", hint: "La vieille feuille : elle est vide devant, comme une autre que vous avez déjà lue." },
};
const IDS = Object.keys(LEAVES), PLACES = [...Object.keys(HEAPS), ...Object.keys(BASKETS)], FALL = Object.keys(HEAPS);
const has = (table, id) => Object.hasOwn(table, id), whole = (v, low, high) => Number.isInteger(v) && v >= low && v <= high, capital = text => text[0].toUpperCase() + text.slice(1);
const inside = (state, place) => IDS.filter(id => state.at[id] === place), plural = (n, word) => `${n || 'aucune'} ${word}${n > 1 ? 's' : ''}`;
const fallsTo = (state, id, heap) => { state.at[id] = heap; state.order = state.order.filter(one => one !== id); state.stones = state.stones.filter(one => one !== id); };
const lines = id => [LEAVES[id].seen, LEAVES[id].read];

function lookIn(state, heap, at = 0) {
  const there = inside(state, heap), id = there[at % there.length];
  return { text: [there.length > 1 ? `Il y a ${there.length} feuilles écrites dans ce tas. Vous en tirez une.` : "Il reste une feuille écrite dans ce tas.", ...lines(id)],
    choices: [{ label: "L'emporter", pick: 'take:' + id }, ...(there.length > 1 ? [{ label: "En tirer une autre", pick: 'look:' + (at + 1) % there.length }] : []), { label: "La laisser", pick: 'leave' }] };
}
// Everything is laid down: either it is right, or the wrong ones go back, and one learns why.
function judge(state, ctx) {
  const wrong = IDS.filter(id => state.at[id] !== LEAVES[id].of);
  if (!wrong.length) return { done: true, text: ["Dix feuilles, cinq paniers. Le vent arrive, il fait le tour, il soulève un coin ici et là. Puis il s'en va, un peu vexé.", "Léopold n'a pas bougé. Il regarde le panier de Toinette, et puis le sien. Il voudrait vous dire quelque chose. Allez le voir."] };
  wrong.forEach((id, i) => fallsTo(state, id, FALL[(ctx.steps + i) % FALL.length]));
  return { log: `Le tri des feuilles : ${plural(wrong.length, 'feuille')} à reprendre.`, text: [wrong.length > 1 ? `Les dix feuilles sont posées. ${wrong.length} d'entre elles se retournent dans leur panier, comme des gens qui se sont trompés de lit. Elles repartent dans les tas.` : "Les dix feuilles sont posées. Une seule se retourne dans son panier, comme quelqu'un qui s'est trompé de lit. Elle repart dans un tas.", ...wrong.slice(0, 2).map(id => LEAVES[id].hint)] };
}

export default {
  quest: 'rust.tale3', area: 'rust.wild',
  begin: ctx => ({ hand: null, at: Object.fromEntries(IDS.map(id => [id, LEAVES[id].heap])), order: [], stones: [], left: STONES, gusts: 0, next: ctx.steps + GUST, told: false, blown: null }),

  touch(state, id) {
    const held = state.hand;
    if (has(HEAPS, id)) {
      if (held) return { text: [`Vous avez déjà ${LEAVES[held].name} à la main. Une seule à la fois : la forêt est susceptible.`, ...lines(held)], choices: [{ label: "La remettre dans ce tas", pick: 'drop' }, { label: "La garder", pick: 'leave' }] };
      return inside(state, id).length ? lookIn(state, id) : { text: ["Plus rien d'écrit, dans ce tas. Seulement des feuilles honnêtes."] };
    }
    if (!has(BASKETS, id)) return null;
    const there = inside(state, id), { seen } = BASKETS[id];
    if (held) return { text: [seen, `Vous tenez ${LEAVES[held].name}.`, ...lines(held)], choices: [{ label: "La poser ici", pick: 'lay' }, ...(state.left ? [{ label: `La poser, avec une pierre dessus (${plural(state.left, 'pierre')})`, pick: 'hold' }] : []), { label: "La garder", pick: 'leave' }] };
    return { text: [seen, there.length ? `Dedans : ${there.map(one => LEAVES[one].name + (state.stones.includes(one) ? ', sous une pierre' : '')).join(' ; ')}.` : "Il est vide. Rapportez une feuille d'un des tas."],
      choices: there.length ? [...there.map(one => ({ label: `Reprendre ${LEAVES[one].name}${state.stones.includes(one) ? ' (la pierre sera perdue)' : ''}`, pick: 'back:' + one })), { label: "Ne rien toucher", pick: 'leave' }] : [] };
  },

  choose(state, id, pick, ctx) {
    const [act, what] = String(pick).split(':'), held = state.hand;
    if (act === 'look' && has(HEAPS, id) && inside(state, id).length) return lookIn(state, id, Number(what) || 0);
    if (act === 'take' && !held && has(HEAPS, id) && state.at[what] === id) { state.hand = what; state.at[what] = 'hand'; return { log: `Vous emportez ${LEAVES[what].name}.` }; }
    if (act === 'drop' && held && has(HEAPS, id)) { state.at[held] = id; state.hand = null; return { log: `Vous remettez ${LEAVES[held].name} dans le tas.` }; }
    if (act === 'back' && !held && has(BASKETS, id) && state.at[what] === id) { fallsTo(state, what, 'hand'); state.hand = what; return { log: `Vous reprenez ${LEAVES[what].name}.` }; }
    if ((act === 'lay' || act === 'hold') && held && has(BASKETS, id) && (act === 'lay' || state.left)) {
      state.at[held] = id; state.hand = null; state.order.push(held);
      if (act === 'hold') { state.stones.push(held); state.left--; }
      return state.order.length === IDS.length ? judge(state, ctx) : { log: `${capital(LEAVES[held].name)} : chez ${BASKETS[id].to}${act === 'hold' ? ', sous une pierre' : ''}.` };
    }
    return null;
  },

  step(state, ctx) {
    if (ctx.steps < state.next) return null;
    state.gusts++; state.next = ctx.steps + GUST; state.blown = null;
    if (state.gusts >= GUSTS) return { over: true, text: ["Le douzième coup de vent ne choisit pas. Il prend tout : les feuilles, un panier, et le chapeau de quelqu'un.", "Léopold remet déjà les tas en place. Il a l'habitude. \"Ce n'est rien. Ça retombe toujours.\" Parlez-lui pour recommencer. Un conseil : gardez les pierres pour les feuilles posées juste avant le vent."] };
    const last = state.order.at(-1);
    if (!last) return { log: "Le vent passe. Il n'y avait rien à prendre." };
    if (state.stones.includes(last)) return { log: `Le vent soulève ${LEAVES[last].name}. La pierre tient.` };
    const heap = FALL[(ctx.steps + state.gusts) % FALL.length]; fallsTo(state, last, heap); state.blown = last;
    const said = { log: `Le vent reprend ${LEAVES[last].name}. Elle est dans le tas ${HEAPS[heap]}.` };
    if (!state.told) { state.told = true; said.text = [`Le vent passe entre les paniers, et reprend ${LEAVES[last].name}, la dernière que vous aviez posée. Elle retombe dans le tas ${HEAPS[heap]}.`, `Il reviendra tous les ${GUST} pas, et il prendra toujours la dernière. Une pierre l'en empêche. Celle que vous tenez à la main ne risque rien.`]; }
    return said;
  },

  hud(state, ctx) {
    const left = Math.max(0, state.next - ctx.steps), near = left <= 9, fresh = left > GUST - 14 && HEAPS[state.at[state.blown]];
    return { word: near ? 'Le vent !' : 'Le tri', lit: state.order.length, of: IDS.length, alert: near,
      text: `${fresh ? `Le vent a remis ${LEAVES[state.blown].name} dans le tas ${fresh}.` : state.hand ? `En main : ${LEAVES[state.hand].name}.` : 'Mains vides.'} Vent dans ${left} pas (${state.gusts + 1}/${GUSTS}). Pierres : ${state.left}.` };
  },

  // The leaf in hand follows just above the traveller, out of the way of what can be touched.
  entities: (state, list, { hero }) => list.filter(e => e.id !== 'rust.tale-leaf' || state.hand).map(e => (e.id === 'rust.tale-leaf' ? { ...e, x: hero.x, y: hero.y - 1.3, walks: true } : e)),

  valid(state) {
    if (!state || typeof state !== 'object' || Object.keys(state).sort().join() !== 'at,blown,gusts,hand,left,next,order,stones,told') return false;
    const { at, order, stones, hand, blown, left } = state;
    if (!at || typeof at !== 'object' || Object.keys(at).length !== IDS.length || !IDS.every(id => has(at, id) && (at[id] === 'hand' ? hand === id : PLACES.includes(at[id])))) return false;
    if (!(hand === null || typeof hand === 'string' && has(LEAVES, hand) && at[hand] === 'hand') || !(blown === null || typeof blown === 'string' && has(LEAVES, blown))) return false;
    const laid = IDS.filter(id => has(BASKETS, at[id]));
    return Array.isArray(order) && order.length < IDS.length && order.length === laid.length && new Set(order).size === order.length && order.every(id => laid.includes(id))
      && Array.isArray(stones) && new Set(stones).size === stones.length && stones.every(id => order.includes(id))
      && whole(left, 0, STONES) && stones.length + left <= STONES && whole(state.gusts, 0, GUSTS - 1) && whole(state.next, 0, 2147483647) && typeof state.told === 'boolean';
  },
};
