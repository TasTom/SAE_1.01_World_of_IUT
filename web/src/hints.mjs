// Advice given once, at the moment it is useful. A hint stays while its reason
// lasts, then is learned for good. [X] is a key; `touch` replaces it on a phone.
import { ITEMS, WORLD } from './world.mjs';
import { HOME } from './home.mjs';
import { REGIONS } from './campaign-content.mjs';
import { fireReady, hallStep } from './table.mjs';
import { EVENINGS, EVENING_OF } from './evenings.mjs';
import { stats, combatEnemy, foePlan, potionInfo, sparkCost, powerOf, elementOfFoe, beastState, wornItems, glassOf } from './engine.mjs';
import { knownTechniques } from './techniques.mjs';
import { treeLeft, giftsLeft } from './paths.mjs';
import { ELEMENTS } from './elements.mjs';
import { TRADES, COUNTRIES, ORDER_COST } from './trades.mjs';
import { SETS, setsWorn, heldOf } from './sets.mjs';

// Two pieces that go together, and nothing that does is worn yet.
const scattered = game => SETS.some(set => heldOf(set, game.bag).length > 1) && !setsWorn(wornItems(game)).some(one => one.count > 1);

const wild = game => !WORLD[game.area]?.safe;
// An arm kept for the set it belongs to is a choice, not an oversight.
const chosen = (game, kind) => setsWorn(wornItems(game)).some(({ set, count }) => count > 1 && set.pieces.includes(game.player[kind]));
const better = game => Object.keys(game.bag).some(id => game.bag[id] > 0 && ['weapon', 'armor'].includes(ITEMS[id]?.kind) && !chosen(game, ITEMS[id].kind)
  && powerOf(game, id) > powerOf(game, game.player[ITEMS[id].kind]));

export const HINTS = [
  { id: 'walk', when: g => g.steps < 5 && !g.flags.metMira, text: 'Marchez avec [Z] [Q] [S] [D] ou les flèches. Deux touches ensemble : en diagonale.', touch: 'La croix, en bas à gauche, vous fait marcher.' },
  { id: 'talk', when: g => g.area !== 'prelude' && !g.flags.metMira, text: 'Un "!" flotte au-dessus de Mira : approchez-vous, puis [E].', touch: 'Un "!" flotte au-dessus de Mira : approchez-vous, puis touchez Agir.' },
  { id: 'gear', when: g => better(g), text: 'Vous portez moins bien que ce que contient votre sac : [I] pour vous équiper.', touch: 'Vous portez moins bien que ce que contient votre sac. Ouvrez [I], en bas.' },
  { id: 'set', when: g => scattered(g), text: 'Deux objets de votre sac vont ensemble : [I], puis Panoplies. Portés tous les deux, ils donnent davantage.', touch: 'Deux objets de votre sac vont ensemble : ouvrez [I], en bas, puis Panoplies.' },
  { id: 'road', when: g => g.flags.metMira && g.area === 'village' && !g.visited.includes('forest'), text: '[J] garde vos quêtes, [M] montre la carte. La forêt commence à l\'est du village.', touch: 'Vos quêtes et l\'atlas sont dans la barre du bas. La forêt commence à l\'est du village.' },
  { id: 'foes', when: g => g.area === 'forest' && !g.defeated.length, text: 'Un nom rouge est hostile, son niveau est écrit à côté. Commencez par les loups de niveau 1.' },
  { id: 'intent', fight: true, when: g => g.ui.turn === 1, text: 'La ligne dorée annonce son prochain coup, et ce qu\'il vous coûtera. Il ne ment jamais.' },
  { id: 'several', fight: true, when: g => !!g.ui.foes, text: 'Ils sont plusieurs : [←] et [→], ou un clic, pour choisir qui frapper. Le garde du corps prend la moitié des coups des autres : lui d\'abord, ou un sort de groupe.', touch: 'Ils sont plusieurs : touchez celui que vous visez. Le garde du corps prend la moitié des coups des autres.' },
  { id: 'pane', fight: true, when: g => !!glassOf(g), text: 'Il est sous verre : un seul coup ne lui prend qu\'une part de sa vie. Les très grands coups fendent le verre ; brûlures et plaies passent dessous.' },
  { id: 'heavy', fight: true, when: g => ['heavy', 'crush'].includes(foePlan(g)), text: 'Voilà un coup lourd : c\'est le moment de Garde [3].' },
  { id: 'ember', fight: true, when: g => g.player.mana < sparkCost(g), text: 'Plus d\'aura. Garde [3] vous en rend, Lame [1] n\'en demande pas.' },
  { id: 'flask', fight: true, when: g => g.player.hp < stats(g).maxHp * 0.45 && potionInfo(g).count > 0, text: 'Soin [4] boit une fiole, trois au plus par combat. Le tour adverse vient quand même.' },
  { id: 'half', fight: true, when: g => combatEnemy(g).boss && g.ui.hp > combatEnemy(g).hp / 2, text: 'Un gardien change souvent de rythme à la moitié de sa vie. Gardez une fiole pour ce moment.' },
  { id: 'wounds', when: g => wild(g) && g.player.hp < stats(g).maxHp * 0.5, text: 'Un feu de camp soigne tout, sans rien demander. Sinon, [H] boit une fiole.', touch: 'Un feu de camp soigne tout, sans rien demander. Sinon, il y a les fioles du [I].' },
  { id: 'technique', when: g => knownTechniques(g).length > 0 && !g.techniques.ready.length, text: 'Vous connaissez une technique : au calme, [T] pour l\'emporter en combat.', touch: 'Vous connaissez une technique : ouvrez [T], en bas, pour l\'emporter en combat.' },
  { id: 'ready', fight: true, when: g => g.techniques.ready.length > 0, text: 'Vos techniques sont sous les actions, à partir de [6]. Elles coûtent de l\'aura, puis se reposent.', touch: 'Vos techniques sont sous les actions. Elles coûtent de l\'aura, puis se reposent.' },
  { id: 'way', when: g => !g.path && !!WORLD[g.area]?.safe && g.player.level > 2, text: 'Vous n\'avez pas de voie. [X] en montre six : des sorts, des affinités, un arbre à monter. La première est offerte.', touch: 'Vous n\'avez pas de voie. Ouvrez [X], en bas : six voies, et la première est offerte.' },
  { id: 'point', when: g => !!g.path && (treeLeft(g) > 0 || giftsLeft(g) > 1), text: 'Un niveau donne des points. [X] pour les placer dans votre arbre et vos affinités.', touch: 'Un niveau donne des points. Ouvrez [X], en bas, pour les placer.' },
  { id: 'element', fight: true, when: g => !!g.path && g.ui.turn > 1 && ELEMENTS[elementOfFoe(g)], text: 'Chaque créature craint un élément, écrit sous sa vie. Une flèche marque les sorts qui le visent.' },
  { id: 'beast', fight: true, when: g => beastState(g)?.wait === 0 && g.ui.turn > 1, text: 'Votre compagnon peut se battre : [B] pour l\'envoyer. Cela ne prend pas de tour.', touch: 'Votre compagnon peut se battre : touchez son nom. Cela ne prend pas de tour.' },
  { id: 'crop', when: g => g.player.level > 1 && !g.trades.xp.cueillette && !g.trades.xp.mine && COUNTRIES.some(land => land.wild === g.area), text: 'Ce qui brille au sol se récolte en passant dessus. Vous en apprendrez deux métiers : [Y] les montre tous.', touch: 'Ce qui brille au sol se récolte en passant dessus. Vous en apprendrez deux métiers : ouvrez [Y], en bas.' },
  { id: 'bench', when: g => !!WORLD[g.area]?.safe && !TRADES.some(trade => !trade.gather && g.trades.xp[trade.id]) && COUNTRIES.some(land => g.area === (land.rank ? land.id + '.town' : 'village') && (g.bag[land.rank ? land.material : land.fine.id] || 0) >= ORDER_COST), text: 'Vous avez de quoi travailler : l\'atelier a un établi. Une commande apprend un métier, et paie un peu.' },
  { id: 'home', when: g => g.flags.ending && g.area === 'village' && !g.visited.includes(HOME), text: 'Mira vous a donné une clé : la petite maison, porte de droite, à côté de chez Lys.' },
  { id: 'renown', when: g => !!WORLD[g.area]?.safe && g.deeds.length > 2, text: '[K] garde vos exploits, votre titre, et les pages d\'histoire que vous avez trouvées.' },
  { id: 'brazier', when: g => g.area === 'crossroads' && !g.table.fires.length && REGIONS.some(r => fireReady(g, r.id)), text: 'Un "!" sur un brasero : son pays est sauvé, il attend une braise. Il y en a un par route.' },
  { id: 'sitter', when: g => !!hallStep(WORLD[g.area] || {}, g) && !g.table.guests.length, text: 'Quelqu\'un est assis près d\'une vitrine. Trois phrases, une seule le fait se lever. On peut se tromper.' },
  { id: 'glass', when: g => !!WORLD[g.area]?.court && WORLD[g.area].court <= EVENINGS.length && g.looted.includes(g.area + '.eclat-2') && !g.visited.some(id => EVENING_OF[id]), text: 'Une glace dorée s\'est mise à luire, près de l\'éclat brisé. Elle mène au soir d\'avant. Ce qu\'on en rapporte trouble le reflet.' },
  { id: 'notice', when: g => !!WORLD[g.area]?.safe && g.player.level > 1 && !g.strays.home.length && (WORLD[g.area].crew || []).some(e => e.type === 'straynotice'), text: 'Un avis de recherche est affiché en ville. Il dit où chercher, et surtout comment se présenter.' },
  { id: 'company', when: g => g.strays.home.length > 0 && !g.strays.friend && !!WORLD[g.area]?.safe, text: 'Une bête rentrée chez elle peut vous suivre : [C], en bas de la page. Une seule à la fois.', touch: 'Une bête rentrée chez elle peut vous suivre : ouvrez Tenue, en bas de la page. Une seule à la fois.' },
];
export const HINT_IDS = new Set(HINTS.map(hint => hint.id));

// The one hint to show now. `teaching` lives in memory only; what is learned is saved.
// Advice nobody follows does not nag: it leaves with the place, or after a walk.
const PATIENCE = 120;
export function hintFor(game) {
  const fight = game.ui?.kind === 'combat', teaching = game.teaching ||= {};
  if (game.ui && !fight) return null;
  // The fight is over: what it was teaching is learned.
  if (!fight && teaching.fight) learn(game, 'fight');
  const slot = fight ? 'fight' : 'calm', now = teaching[slot], hint = HINTS.find(h => h.id === now?.id);
  if (hint) {
    const tired = !fight && hint.id !== 'talk' && (game.area !== now.area || game.steps - now.steps > PATIENCE);
    if (hint.when(game) && !tired) return hint;
    learn(game, slot);
  }
  const next = HINTS.find(h => !!h.fight === fight && !game.hints.includes(h.id) && h.when(game)) || null;
  teaching[slot] = next && { id: next.id, area: game.area, steps: game.steps };
  return next;
}
function learn(game, slot) {
  const { id } = game.teaching[slot];
  if (!game.hints.includes(id)) game.hints.push(id);
  game.teaching[slot] = null;
}
