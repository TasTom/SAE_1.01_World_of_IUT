// The next step of the long quests of the inn, for the journal.
import { HOUSE_BY_ID } from './orders.mjs';
import { orderOpen } from './rules.mjs';
import { RENDRE_QUESTS } from './tales-rendre.mjs';
import { GARDER_QUESTS } from './tales-garder.mjs';
import { SOUFFLE_QUESTS } from './tales-souffle.mjs';
import { QUATRE_NAME, QUATRE_QUESTS } from './tales-quatre.mjs';

export const HOUSE_TALES = { rendre: { name: 'Rendu à domicile', steps: RENDRE_QUESTS }, garder: { name: 'L\'inventaire du soir', steps: GARDER_QUESTS }, souffle: { name: 'La lampe de la fenêtre', steps: SOUFFLE_QUESTS } };
/** The step to come, taken up or not; null once the tale is told. `shut`: the rank still wanted. */
export function houseStep(game, id) {
  const { name, steps } = HOUSE_TALES[id], quest = steps.find(one => !game.townQuests.completed.includes(one.id)); if (!quest) return null;
  return { quest, name, step: quest.tale, of: steps.length, shut: orderOpen(game, quest) ? 0 : quest.order.rank };
}
/** What the journal says of a tale of the inn that waits, or null. */
export function ordersNext(game) {
  const { accepted, completed } = game.townQuests, last = QUATRE_QUESTS.find(one => !completed.includes(one.id));
  if (last && !accepted.includes(last.id) && orderOpen(game, last)) return { name: QUATRE_NAME, step: last.tale, of: QUATRE_QUESTS.length, where: last.where };
  const { id } = game.orders, next = id && houseStep(game, id); if (!next || accepted.includes(next.quest.id)) return null;
  return { name: next.name, step: next.step, of: next.of, where: next.shut ? `Au rang ${next.shut} : ${HOUSE_BY_ID[id].ranks[next.shut - 1]}.` : next.quest.where };
}
/** Whose tune is played here: the house's own; in the yard, that of one's house, or all four once they eat together. */
export function houseTune(game) {
  const room = { 'ordre.rendeurs': 'rendre', 'ordre.gardeurs': 'garder', 'ordre.souffleurs': 'souffle', 'ordre.milieu': 'quatre' }[game.area];
  return room || (game.area === 'ordre.cour' ? (game.townQuests.completed.includes('quatre.tale3') ? 'quatre' : game.orders.id) : null);
}
